'use strict';
const base=require('../beta/policy.cjs'),{identity,fields,hash,fail,isId,packBackup}=require('../remote/contract.cjs'),{randomUUID}=require('node:crypto');
const {createLifecycle}=require('./service.cjs'),{createDeletion}=require('./deletion.cjs'),defaults=require('./settings.json');
function createHandler(options){
 const {db,bucket,clock=Date.now}=options,settings=options.lifecycleSettings||defaults;
 const lifecycle=createLifecycle({...options,settings}),deletion=createDeletion({...options,lifecycle});
 // Every ordinary request owns a durable lease. Maintenance never guesses that
 // a crashed request finished; unresolved leases block physical work.
 return async request=>{
  if(settings.enabled!==true||!options.settings.remoteEnabled||!options.settings.policyApproved||options.env.FULLHOUSE_LIFECYCLE_ENABLED!=='1')fail('unavailable','El ciclo de datos está cerrado.');
  const uid=identity(request.auth);if(settings.trialUidHashes.length&&!settings.trialUidHashes.includes(hash(uid)))fail('permission-denied','Cuenta fuera del ensayo D/E. No se modificaron sus datos.');if(request.app?.appId!==base.APP||request.app.alreadyConsumed)fail('permission-denied','Aplicación no verificada.');fields(request.data,['method','input']);
  const {method,input}=request.data,lease=db.doc(`users/${uid}/lifecycle/leases`),leaseId=randomUUID(),lock=db.doc(`users/${uid}/lifecycle/lock`),tomb=lifecycle.tomb(uid);
  await db.runTransaction(async tx=>{const [t,l,r,m,old]=await tx.getAll(tomb,lock,db.doc(base.ROOT),db.doc('privateBetaMembers/'+uid),lease);if(t.exists)fail('permission-denied','Cuenta eliminada o en proceso de eliminación.');if(l.exists)fail('unavailable','Mantenimiento en curso. Conserva el candidato sin enviarlo.');base.controls(r.data(),m.data(),options.settings);const active=old.exists?old.data().active:{};if(!active||Object.keys(active).length>=32)fail('resource-exhausted','Operaciones inciertas pendientes de conciliación.');tx.set(lease,{version:1,active:{...active,[leaseId]:clock()}});});
  try{
   if(['archive','archiveHistory','historySegment','verifyCandidate','pressure','requestDeletion','save','restore'].includes(method))await base.createHandler(options)({...request,data:{method:'status',input:{}}});
   if(method==='requestDeletion'){fields(input,['operationId','consent','exportOffered','exportDecision']);return deletion.request(request.auth,input);}
   if(['archive','archiveHistory','historySegment','verifyCandidate','pressure'].includes(method)){
    let result;if(method==='historySegment')result=await require('./segments.cjs').createSegments({db,reader:lifecycle.reader}).page(request.auth,input);else if(method==='verifyCandidate')result=await require('./reconcile.cjs').createReconcile({db}).verify(request.auth,input);else if(method==='pressure'){fields(input,[]);result=await require('./pressure.cjs').createPressure({db}).inspect(request.auth);}else if(method==='archive'){fields(input,['operationId']);if(!isId(input.operationId))fail('invalid-argument','ID inválido.');result=await lifecycle.readArchive(request.auth,input.operationId);}else{fields(input,[]);result=await lifecycle.history(request.auth);}
    const bytes=Buffer.byteLength(JSON.stringify(result));if(bytes>8*1024*1024)fail('resource-exhausted','Respuesta supera 8 MiB; requiere exportación por tramos. No se entrega un archivo parcial.');await db.runTransaction(async tx=>{const root=db.doc(base.ROOT),user=db.doc('privateBetaUsage/'+uid),[r,u]=await tx.getAll(root,user),global=base.usage(r.data().usage,clock()),local=base.usage(u.data(),clock());base.controls(r.data(),(await tx.get(db.doc('privateBetaMembers/'+uid))).data(),options.settings);global.dayReadBytes+=bytes;local.dayReadBytes+=bytes;if(global.dayReadBytes>options.settings.proposal.globalDownloadDay||local.dayReadBytes>options.settings.proposal.guardrails.downloadDay)fail('resource-exhausted','Transferencia excedida. El archivo se conserva.');tx.set(root,{...r.data(),usage:global});tx.set(user,local);});return result;
   }
   if(method==='save'||method==='restore'){
    const policy=await db.doc(`users/${uid}/lifecycle/policy`).get(),existing=isId(input.operationId)?await db.doc(`users/${uid}/operations/${input.operationId}`).get():null;if(policy.data()?.enforced&&!existing?.exists){
     const grant=await db.doc('billingEntitlements/'+uid).get(),tier=require('../remote-staging/media.cjs').premium(grant.data(),uid,clock(),[uid])?'premium':'free',raw=method==='save'?input.backup:(await lifecycle.reader.read(request.auth,{revisionId:input.restoreRevision})).backup;
     const check=require('./retention.cjs').compact(raw,{nowMs:clock(),zone:policy.data().zone,tier,previousTier:tier==='free'&&grant.data()?.tier==='premium'?'premium':policy.data().previousTier??null,downgradedAtMs:policy.data().downgradedAtMs??null});
     if(check.status==='eligible'&&check.removed.length){const current=await lifecycle.reader.read(request.auth,{revisionId:null});if(!current||!require('./retention.cjs').preservesExpired(raw,current.backup,{nowMs:clock(),zone:policy.data().zone,tier,previousTier:tier==='free'&&grant.data()?.tier==='premium'?'premium':policy.data().previousTier??null,downgradedAtMs:policy.data().downgradedAtMs??null}))fail('failed-precondition','El respaldo incorpora actividades fuera de ventana; conserva el archivo y recupéralo explícitamente. No se elimina historia al guardar.');}
    }
   }
   // Use the original v1 policy including App Check, quotas, media and receipts.
   // Only the effective byte budget uses separately verified reclaimed credit.
   const guardedDb={doc:path=>db.doc(path),runTransaction:fn=>db.runTransaction(async tx=>{
    const [l,t,credit,gc,m,u,res]=await tx.getAll(lock,tomb,db.doc('lifecycleCapacity/uid_'+hash(uid)),db.doc('lifecycleGlobal/capacity'),db.doc('privateBetaMembers/'+uid),db.doc('privateBetaUsage/'+uid),db.doc(`privateBetaUsage/${uid}/reservations/${isId(input.operationId)?input.operationId:'not-an-operation'}`));
    if(['save','restore'].includes(method)&&!res.exists&&m.data()?.legacyBytesCap>0){const estimate=method==='save'?packBackup(input.backup):null,cost=estimate?estimate.snapshot.length+[...estimate.photos.values()].reduce((n,b)=>n+b.length,0):17*1024*1024;if(u.data().reservedBytes+cost>m.data().legacyBytesCap)fail('resource-exhausted','Presupuesto histórico del ensayo agotado; no se reinicia con créditos.');}
    if(l.exists||t.exists)fail('unavailable','Mantenimiento iniciado; no se confirmó esta escritura. Inspecciona recibo.');
    // Historical usage is untouched in persistence. A view subtracts only
    // verified physical credit; writes convert it back to cumulative accounting.
    const user='privateBetaUsage/'+uid,root=base.ROOT,credits=credit.exists?credit.data().releasedBytes:0,global=gc.exists?gc.data().releasedBytes:0,debit=credit.exists?credit.data().debitBytes||0:0,globalDebit=gc.exists?gc.data().debitBytes||0:0;
    if(!Number.isSafeInteger(credits)||credits<0||!Number.isSafeInteger(global)||global<credits||!Number.isSafeInteger(debit)||debit<0||!Number.isSafeInteger(globalDebit)||globalDebit<debit)fail('data-loss','Crédito de capacidad no verificable.');
    const view=(ref,s)=>{if(!s.exists||![user,root].includes(ref.path))return s;const data=s.data(),q=ref.path===user?data:data.usage,c=ref.path===user?credits:global,d=ref.path===user?debit:globalDebit;if(!Number.isSafeInteger(q?.reservedBytes)||c>q.reservedBytes)fail('data-loss','Crédito supera reserva conservada.');return {exists:true,data:()=>ref.path===user?{...q,reservedBytes:q.reservedBytes-c+d}:{...data,usage:{...q,reservedBytes:q.reservedBytes-c+d}}};};
    const wrapped={get:async r=>view(r,await tx.get(r)),getAll:async(...refs)=>(await tx.getAll(...refs)).map((s,i)=>view(refs[i],s)),create:(...a)=>tx.create(...a),set:(r,value)=>{if(r.path===user)value={...value,reservedBytes:value.reservedBytes+credits-debit};else if(r.path===root)value={...value,usage:{...value.usage,reservedBytes:value.usage.reservedBytes+global-globalDebit}};tx.set(r,value);}};
    return fn(wrapped);
   })};
   async function reservationFootprint(uid,kind,command,reservation){
    const [old,member]=await Promise.all([db.doc(`privateBetaUsage/${uid}/reservations/${reservation.id}`).get(),db.doc('privateBetaMembers/'+uid).get()]);
    if(old.exists){if(old.data().fingerprint!==reservation.fingerprint)fail('already-exists','ID reservado para otro comando.');return old.data().bytes;}
    // Legacy trial ceilings remain gross; historical budgets are not renewed.
    if(member.data()?.legacyBytesCap>0)return reservation.bytes;
    const raw=kind==='save'?command.backup:(await lifecycle.reader.read(request.auth,{revisionId:command.restoreRevision})).backup,packed=packBackup(raw);let bytes=packed.snapshot.length;
    for(const [sha,body]of packed.photos){const file=bucket.file(`users/${uid}/photos/${sha}.dataurl`);try{const [m]=await file.getMetadata(),[actual]=await file.download();if(Number(m.size)!==body.length||hash(actual)!==sha)fail('data-loss','Foto existente no verificable.');}catch(e){if(e.code!==404)throw e;bytes+=body.length;}}
    return bytes;
   }
   async function productMeasure(raw,{tier,tx,nowMs}){const product=require('../beta/product.cjs'),full=product.measure(raw),policy=await tx.get(db.doc(`users/${uid}/lifecycle/policy`));if(!policy.data()?.enforced)return full;const view=require('./retention.cjs').compact(raw,{nowMs,zone:policy.data().zone,tier});return {...full,textBytes:product.measure(view.backup).textBytes};}
   const result=await base.createHandler({...options,db:guardedDb,bucket:lifecycle.archiveBucket,reservationFootprint,productMeasure,chargeObjectDownloads:!settings.wireTransferAccounting})(request);
   if(method==='status'){const notices=await db.collection(`users/${uid}/lifecycleNotices`).orderBy('notBeforeMs').limit(1).get(),notice=notices.docs[0]?.data()??null;const raw=await db.doc('privateBetaUsage/'+uid).get(),c=await db.doc('lifecycleCapacity/uid_'+hash(uid)).get(),p=await db.doc(`users/${uid}/lifecycle/policy`).get();return {...result,maintenance:await require('./pressure.cjs').createPressure({db}).inspect(request.auth),retention:{...result.retention,technicalNotice:notice,enforced:p.data()?.enforced===true,window:p.data()?.window??null,zone:p.data()?.zone??null},usage:{...result.usage,historicalReservedBytes:raw.data().reservedBytes},capacity:c.exists?{version:c.data().version||1,physicalBytes:c.data().physicalBytes??null,unresolvedReservationBytes:c.data().unresolvedReservationBytes??null,debitBytes:c.data().debitBytes||0}:null,transferAccounting:settings.wireTransferAccounting?'wire-response-proposal-v2':'conservative-v1'};}return result;
  }finally{await db.runTransaction(async tx=>{const s=await tx.get(lease);if(!s.exists||!Object.hasOwn(s.data().active,leaseId))fail('data-loss','Lease de operación no verificable.');const active={...s.data().active};delete active[leaseId];tx.set(lease,{version:1,active});});}
 };
}
module.exports={createHandler};
