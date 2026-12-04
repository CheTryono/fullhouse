'use strict';
// Opt-in lifecycle protocol. No scheduler, TTL or implicit deletion. Ports are
// supplied by the closed candidate/emulator; no credentials or network here.
const {identity,hash,isId,isHash,fail,packBackup}=require('../remote/contract.cjs');
const {createService}=require('../remote/service.cjs');
const {premium}=require('../remote-staging/media.cjs');
const {compact}=require('./retention.cjs');
const {createChunkStore}=require('./chunk-store.cjs');
const A=require('./archive.cjs'),DEFAULTS=require('./settings.json');
function createLifecycle({db,bucket,authAdmin,now,clock=Date.now,settings=DEFAULTS,fault=async()=>{}}){
 if(!Array.isArray(settings.trialUidHashes)||![0,1,2].includes(settings.trialUidHashes.length)||new Set(settings.trialUidHashes).size!==settings.trialUidHashes.length||settings.trialUidHashes.some(x=>!isHash(x)))throw Error('Alcance de ensayo incompatible.');
 if(Object.keys(settings).length!==Object.keys(DEFAULTS).length||settings.version!==1||['deploymentAuthorized','enabled','physicalDeletionAuthorized','externalUsersAuthorized','wireTransferAccounting'].some(k=>typeof settings[k]!=='boolean')||settings.externalUsersAuthorized)throw Error('Configuración de ciclo de datos incompatible.');
 for(const key of ['technicalDays','deliveryGraceDays','maxObjects','maxDocuments','maxArchiveBytes'])if(!Number.isSafeInteger(settings[key])||settings[key]<1||settings[key]>DEFAULTS[key])throw Error('Presupuesto de ciclo de datos inválido.');
 const chunks=createChunkStore({db,bucket});
 const uidCheck=uid=>{if(typeof uid!=='string'||!/^[-\w]{1,128}$/.test(uid))fail('invalid-argument','UID inválido.');return uid;};
 const ref=(uid,id)=>db.doc(`users/${uid}/lifecycle/${id}`),tomb=uid=>db.doc('deletedAccounts/'+hash(uid));
 function authorize(approval,plan,physical=false){if(!settings.enabled||approval?.planHash!==plan.planHash||approval?.operationId!==plan.operationId||approval?.consent!==true||physical&&(!settings.physicalDeletionAuthorized||approval?.physicalDeletion!==true))fail('permission-denied','Falta autorización independiente de este plan y eliminación física.');}
 async function collection(path,max=settings.maxDocuments){const s=await db.collection(path).limit(max+1).get();if(s.docs.length>max)fail('resource-exhausted','Inventario incompleto; no ejecutar.');return s.docs;}
 async function objects(uid){
  const [files,nextPage]=await bucket.getFiles({prefix:`users/${uid}/`,autoPaginate:false,maxResults:settings.maxObjects+1});
  if(nextPage||files.length>settings.maxObjects)fail('resource-exhausted','Inventario de objetos excedido.');
  const rows=[];let sum=0;for(const f of files){const [m]=await f.getMetadata(),size=Number(m.size);if(!m.generation||!Number.isSafeInteger(size)||size<0||!f.name.startsWith(`users/${uid}/`))fail('data-loss','Generación/tamaño no verificable.');sum+=size;if(sum>settings.maxArchiveBytes)fail('resource-exhausted','Inventario excede el presupuesto de bytes.');rows.push({name:f.name,generation:String(m.generation),size});}return rows.sort((a,b)=>a.name.localeCompare(b.name));
 }
 async function exact(file,sha,size){const [m]=await file.getMetadata(),[bytes]=await file.download();if(Number(m.size)!==size||bytes.length!==size||hash(bytes)!==sha)fail('data-loss','Objeto no coincide con el manifiesto.');return bytes;}
 async function archive(uid,id){const s=await ref(uid,'archive_'+id).get();if(!s.exists||s.data().state==='delivered')fail('not-found','Archivo no disponible en nube; consulta la copia exportada.');const m=s.data();if(m.operationId!==id||m.name!==`users/${uid}/archives/${id}.gz`)fail('data-loss','Ruta de archivo incompatible.');const bytes=await exact(bucket.file(m.name),m.sha256,m.bytes);return A.decode(uid,bytes,m.sha256);}
 // Fallback preserves exact old snapshots/photo bytes, including v1 inspect.
 // It is bounded and never substitutes another revision or a similar fact.
 const archiveBucket={file:name=>{const f=bucket.file(name),revisionMatch=/^users\/([-\w]{1,128})\/revisions\/([A-Za-z0-9_-]{16,80})\.json$/.exec(name),retained=async()=>{if(revisionMatch&&(await db.doc(`users/${revisionMatch[1]}/lifecycleRetired/${revisionMatch[2]}`).get()).exists)fail('failed-precondition','Revisión técnica retirada mediante custodia aprobada. Conserva tu candidato o archivo para verificarlo explícitamente.');},match=/^users\/([-\w]{1,128})\//.exec(name);async function fallback(){if(!match)fail('permission-denied','Ruta ajena.');const descriptor=await chunks.descriptor(match[1],name);if(descriptor){const bytes=await chunks.read(match[1],name);return {...descriptor,body:bytes.toString('base64')};}const candidates=await collection(`users/${match[1]}/lifecycle`);for(const s of candidates){const m=s.data();if(m.kind==='archive'&&m.state!=='delivered'&&m.names.includes(name)){const v=await archive(match[1],m.operationId),e=v.entries.find(e=>e.name===name);if(!e)fail('data-loss','Índice de archivo inconsistente.');return e;}}fail('failed-precondition','Revisión retirada de nube tras entrega explícita. Conserva candidato y consulta su archivo local; no se confirma un recibo sin sus bytes.');}
  return {save:(...a)=>f.save(...a),getMetadata:async()=>{await retained();try{return await f.getMetadata();}catch(e){if(e.code!==404)throw e;const v=await fallback();return [{size:String(v.size),generation:v.generation}];}},download:async()=>{await retained();try{return await f.download();}catch(e){if(e.code!==404)throw e;return [Buffer.from((await fallback()).body,'base64')];}}};}};
 const reader=createService({db,bucket:archiveBucket,now});
 async function inventory(uid){uidCheck(uid);const h=await db.doc(`users/${uid}/storage/head`).get(),revisions=await collection(`users/${uid}/revisions`),ops=await collection(`users/${uid}/operations`),items=await objects(uid),u=await db.doc('privateBetaUsage/'+uid).get();
  return {uid,head:h.exists?h.data():null,revisions:revisions.map(s=>({id:s.id,...s.data(),createdAtMs:s.data().createdAt?.toMillis?.()})),operations:ops.map(s=>s.id),objects:items,physicalBytes:items.reduce((n,r)=>n+r.size,0),reservedBytes:u.exists?u.data().reservedBytes:null};
 }
 async function lock(plan){
  await db.runTransaction(async tx=>{const r=ref(plan.uid,'lock'),[s,h,t]=await tx.getAll(r,db.doc(`users/${plan.uid}/storage/head`),tomb(plan.uid));
   if(t.exists&&plan.kind!=='delete-account')fail('permission-denied','Cuenta eliminada o en eliminación.');
   if(s.exists&&s.data().operationId!==plan.operationId)fail('failed-precondition','Otra operación de mantenimiento está pendiente.');
   if(!s.exists&&A.stateHash(h.exists?h.data():null)!==plan.headHash)fail('failed-precondition','La cabeza cambió; prepara otro plan sin borrar.');
   const leases=await tx.get(ref(plan.uid,'leases'));if(leases.exists&&Object.keys(leases.data().active||{}).length)fail('failed-precondition','Hay operaciones en curso o inciertas. No caducan por reloj; conciliar explícitamente.');
   if(!s.exists)tx.create(r,{operationId:plan.operationId,planHash:plan.planHash,kind:plan.kind});else if(s.data().planHash!==plan.planHash)fail('already-exists','ID usado por otro plan.');
  });
 }
 async function release(uid,operationId){await db.runTransaction(async tx=>{const r=ref(uid,'lock'),s=await tx.get(r);if(s.exists&&s.data().operationId===operationId)tx.delete(r);});}
 async function prepare(auth,{operationId,baseRevision}){
  const uid=identity(auth),ms=clock();if(!isId(operationId))fail('invalid-argument','Operación inválida.');
  const used=await db.doc(`users/${uid}/operations/${operationId}`).get(),reserved=await db.doc(`privateBetaUsage/${uid}/reservations/${operationId}`).get();if(used.exists||reserved.exists)fail('already-exists','ID ya reservado: conserva el plan original.');
  const inv=await inventory(uid);if(inv.head?.revisionId!==baseRevision)fail('failed-precondition','Base obsoleta.');
  const p=await ref(uid,'policy').get();if(!p.exists||p.data().approved!==true||p.data().version!==1)fail('failed-precondition','Aprueba primero zona/custodia/retención; no se modifica la cuenta.');
  const grant=await db.doc('billingEntitlements/'+uid).get(),tier=premium(grant.data(),uid,ms,[uid])?'premium':'free';
  const current=await reader.read(auth,{revisionId:baseRevision}),policy=p.data(),retained=compact(current.backup,{nowMs:ms,zone:policy.zone,tier,previousTier:tier==='free'&&grant.data()?.tier==='premium'?'premium':policy.previousTier??null,downgradedAtMs:policy.downgradedAtMs??null});
  if(retained.status!=='eligible')fail('failed-precondition',retained.reason);
  const plan={version:1,kind:'compact',uid,operationId,baseRevision,headHash:A.stateHash(inv.head),inventoryHash:A.stateHash(inv),policyHash:A.stateHash(policy),entitlementHash:A.stateHash(grant.exists?grant.data():null),tier,createdAtMs:ms,graceUntilMs:ms+settings.deliveryGraceDays*86400000,window:{day:retained.day,cutoff:retained.cutoff,zone:retained.zone,days:retained.days},compactBackup:retained.backup,removed:retained.removed,objects:inv.objects};plan.planHash=A.stateHash(plan);return plan;
 }
 function verifyPlan(plan){const {planHash,...value}=plan;if(!isHash(planHash)||A.stateHash(value)!==planHash||!isId(plan.operationId)||!['compact','delete-account'].includes(plan.kind))fail('invalid-argument','Plan alterado.');uidCheck(plan.uid);
  if(!Array.isArray(plan.objects)||plan.objects.length>settings.maxObjects||new Set(plan.objects.map(x=>x.name)).size!==plan.objects.length||plan.objects.some(x=>typeof x.name!=='string'||!x.name.startsWith(`users/${plan.uid}/`)||x.name.includes('..')||!/^\d+$/.test(x.generation)||!Number.isSafeInteger(x.size)||x.size<0))fail('invalid-argument','Manifiesto fuera del UID o ambiguo.');
  if(plan.kind==='delete-account'){const roots=[`users/${plan.uid}`,`privateBetaMembers/${plan.uid}`,`privateBetaUsage/${plan.uid}`,`billingEntitlements/${plan.uid}`,`stagingAccess/${plan.uid}`,`lifecycleCapacity/uid_${hash(plan.uid)}`];if(!Array.isArray(plan.documents)||plan.documents.length>settings.maxDocuments||new Set(plan.documents.map(x=>x.path)).size!==plan.documents.length||plan.documents.some(x=>!isHash(x.hash)||typeof x.path!=='string'||x.path.includes('..')||!roots.some(r=>x.path===r||x.path.startsWith(r+'/'))))fail('invalid-argument','Documento ajeno al UID o manifiesto ambiguo.');}
 }
 async function execute(plan,approval){
  verifyPlan(plan);authorize(approval,plan,true);if(plan.kind!=='compact')fail('invalid-argument','Tipo de plan incorrecto.');
  const job=ref(plan.uid,'archive_'+plan.operationId),prior=await job.get();let m=prior.data();
  if(m?.planHash===plan.planHash&&m.state==='compacted'){const receipt=await reader.inspect({uid:plan.uid,token:{email_verified:true}},{operationId:plan.operationId});await release(plan.uid,plan.operationId);return {status:'compaction-confirmed',receipt,reclaimedLiveBytes:m.reclaimed,archiveBytes:m.bytes,creditedBytes:m.creditedBytes,softDeleteCostNotMeasured:true};}
  await lock(plan);
  if(m&&m.planHash!==plan.planHash)fail('already-exists','ID de compactación utilizado.');
  if(!m){
   const inv=await inventory(plan.uid),p=await ref(plan.uid,'policy').get(),grant=await db.doc('billingEntitlements/'+plan.uid).get();
   if(A.stateHash(inv)!==plan.inventoryHash||A.stateHash(p.data())!==plan.policyHash||A.stateHash(grant.exists?grant.data():null)!==plan.entitlementHash||(premium(grant.data(),plan.uid,clock(),[plan.uid])?'premium':'free')!==plan.tier)fail('failed-precondition','Inventario, política o derecho cambió. No se borró.');
   const source=await reader.read({uid:plan.uid,token:{email_verified:true}},{revisionId:plan.baseRevision}),computed=compact(source.backup,{nowMs:plan.createdAtMs,zone:p.data().zone,tier:plan.tier,previousTier:plan.tier==='free'&&grant.data()?.tier==='premium'?'premium':p.data().previousTier??null,downgradedAtMs:p.data().downgradedAtMs??null});if(computed.status!=='eligible'||computed.backup!==plan.compactBackup||A.stateHash(computed.removed)!==A.stateHash(plan.removed))fail('invalid-argument','Delta no equivale a la retención aprobada; no se publica.');
   const entries=[];for(const row of plan.objects){if(row.name.includes('/archives/'))continue;const f=bucket.file(row.name),[meta]=await f.getMetadata();if(String(meta.generation)!==row.generation)fail('failed-precondition','Generación distinta.');const [bytes]=await f.download();if(bytes.length!==row.size)fail('data-loss','Tamaño distinto.');entries.push({...row,bytes});}
   const revisions=[];for(const r of inv.revisions){const value=await reader.read({uid:plan.uid,token:{email_verified:true}},{revisionId:r.id});revisions.push(value);}
   const encoded=A.encode(plan.uid,entries,revisions),name=`users/${plan.uid}/archives/${plan.operationId}.gz`,f=bucket.file(name);
   try{await f.save(encoded.bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'application/gzip',cacheControl:'private,no-store'}});}catch(e){if(e.code!==412&&e.code!==409)throw e;}
   const bytes=await exact(f,encoded.sha256,encoded.size);A.decode(plan.uid,bytes,encoded.sha256);
   m={version:1,kind:'archive',operationId:plan.operationId,planHash:plan.planHash,name,sha256:encoded.sha256,bytes:encoded.size,names:entries.map(r=>r.name),state:'verified',removed:[],reclaimed:0,graceUntilMs:plan.graceUntilMs};await job.create(m);
  }
  await fault('archive-verified');
  // New head is one ordinary v1 publication, no changes to recipe IDs or progress.
  const command={operationId:plan.operationId,baseRevision:plan.baseRevision,backup:plan.compactBackup};const result=await reader.save({uid:plan.uid,token:{email_verified:true}},command);await fault('head-confirmed');
  const live=packBackup(plan.compactBackup),protectedNames=new Set([`users/${plan.uid}/revisions/${plan.operationId}.json`,...[...live.photos.keys()].map(sha=>`users/${plan.uid}/photos/${sha}.dataurl`)]);
  // Checkpoints <7 days and explicit pins retain their physical objects. Archive
  // fallback keeps older receipts exact until delivery is explicitly authorized.
  const revs=await collection(`users/${plan.uid}/revisions`),pins=await collection(`users/${plan.uid}/lifecyclePins`);
  for(const p of pins){if(!isId(p.data().revisionId))fail('data-loss','Pin inválido.');const r=await reader.read({uid:plan.uid,token:{email_verified:true}},{revisionId:p.data().revisionId});const packed=packBackup(r.backup);protectedNames.add(`users/${plan.uid}/revisions/${r.revisionId}.json`);for(const sha of packed.photos.keys())protectedNames.add(`users/${plan.uid}/photos/${sha}.dataurl`);}
  const checkpoints=new Map();for(const r of revs){const ms=r.data().createdAt.toMillis();if(ms>plan.createdAtMs-settings.technicalDays*86400000){const day=Math.floor(ms/86400000),old=checkpoints.get(day);if(!old||old.data().sequence<r.data().sequence)checkpoints.set(day,r);}}
  for(const r of checkpoints.values()){protectedNames.add(`users/${plan.uid}/revisions/${r.id}.json`);const value=await reader.read({uid:plan.uid,token:{email_verified:true}},{revisionId:r.id});for(const sha of packBackup(value.backup).photos.keys())protectedNames.add(`users/${plan.uid}/photos/${sha}.dataurl`);}
  const pinHash=A.stateHash(pins.map(p=>({id:p.id,data:p.data()})));
  for(const row of plan.objects){const headNow=await reader.read({uid:plan.uid,token:{email_verified:true}},{revisionId:null}),pinsNow=await collection(`users/${plan.uid}/lifecyclePins`),rightNow=await db.doc('billingEntitlements/'+plan.uid).get();if(A.stateHash(rightNow.exists?rightNow.data():null)!==plan.entitlementHash||headNow?.revisionId!==result.revisionId||headNow.backupHash!==result.backupHash||A.stateHash(pinsNow.map(p=>({id:p.id,data:p.data()})))!==pinHash)fail('failed-precondition','Cabeza o referencias cambiaron; detener eliminación.');if(protectedNames.has(row.name)||m.removed.includes(row.name)||row.name.includes('/archives/'))continue;
   const f=bucket.file(row.name);try{const [meta]=await f.getMetadata();if(String(meta.generation)!==row.generation)fail('failed-precondition','Generación cambió: detener eliminación.');await bucket.file(row.name,{preconditionOpts:{ifGenerationMatch:row.generation}}).delete();}catch(e){if(e.code!==404)throw e;}
   try{await f.getMetadata();fail('unavailable','Objeto aún visible; no se acredita capacidad.');}catch(e){if(e.code!==404)throw e;}
   m={...m,removed:[...m.removed,row.name],reclaimed:m.reclaimed+row.size};await job.set(m);await fault('object-removed');
  }
  // Credit is a separate cumulative ledger; historical usage/reservations stay.
  const newHeadBytes=live.snapshot.length+[...live.photos.entries()].filter(([sha])=>!plan.objects.some(r=>r.name===`users/${plan.uid}/photos/${sha}.dataurl`)).reduce((n,[,bytes])=>n+bytes.length,0);
  const credit=Math.max(0,m.reclaimed-m.bytes-newHeadBytes);await db.runTransaction(async tx=>{const r=db.doc('lifecycleCapacity/uid_'+hash(plan.uid)),global=db.doc('lifecycleGlobal/capacity'),[old,g,user]=await tx.getAll(r,global,db.doc('privateBetaUsage/'+plan.uid)),v=old.exists?old.data():{releasedBytes:0,operations:{}},gv=g.exists?g.data():{releasedBytes:0};if(!Number.isSafeInteger(user.data()?.reservedBytes)||!Number.isSafeInteger(v.releasedBytes)||!Number.isSafeInteger(gv.releasedBytes))fail('data-loss','Reserva o crédito no verificable.');if(Object.hasOwn(v.operations,plan.operationId)&&v.operations[plan.operationId]!==credit)fail('data-loss','Crédito de operación incompatible.');if(!Object.hasOwn(v.operations,plan.operationId)){if(v.releasedBytes+credit>user.data().reservedBytes)fail('data-loss','Crédito supera la reserva comprobada; conciliar sin reinicios.');tx.set(r,{releasedBytes:v.releasedBytes+credit,operations:{...v.operations,[plan.operationId]:credit}});tx.set(global,{releasedBytes:gv.releasedBytes+credit});}});
  await db.runTransaction(async tx=>{const policyRef=ref(plan.uid,'policy'),policyNow=await tx.get(policyRef);if(!policyNow.exists||A.stateHash(policyNow.data())!==plan.policyHash)fail('failed-precondition','Política cambió durante compactación; conserva el bloqueo y concilia.');tx.set(policyRef,{...policyNow.data(),enforced:true,lastCompactId:plan.operationId,window:plan.window});tx.set(job,{...m,state:'compacted',receipt:result,creditedBytes:credit});});await release(plan.uid,plan.operationId);return {status:'compaction-confirmed',receipt:result,reclaimedLiveBytes:m.reclaimed,archiveBytes:m.bytes,creditedBytes:credit,softDeleteCostNotMeasured:true};
 }
 async function readArchive(auth,id){const uid=identity(auth);if(!isId(id))fail('invalid-argument','Archivo inválido.');const v=await archive(uid,id);return A.portable(v.revisions);}
 // Last-copy removal remains blocked until custody and offline recovery have
 // an independently approved contract. A download is not evidence of custody.
 async function deliver(plan,approval){verifyPlan(plan);authorize(approval,plan,true);fail('failed-precondition','Retirada de la última copia bloqueada: falta política aprobada de custodia y recuperación de candidatos de otros dispositivos. El archivo sigue recuperable.');}
 async function history(auth){const uid=identity(auth),revisions=await collection(`users/${uid}/revisions`,500),sources=[],gaps=[];let bytes=0;
  for(const r of revisions){try{const value=await reader.read(auth,{revisionId:r.id});bytes+=Buffer.byteLength(value.backup);if(bytes>settings.maxArchiveBytes)fail('resource-exhausted','Archivo disponible supera 32 MiB; se requiere paginación por tramos. No se devuelve una historia parcial como completa.');sources.push(value);}catch(e){if(e.code!=='failed-precondition')throw e;gaps.push(r.id);}}
  return {...A.portable(sources),gaps};
 }

 return {inventory,prepare,execute,readArchive,history,deliver,archiveBucket,reader,lock,release,collection,objects,tomb,verifyPlan,authorize};
}
module.exports={createLifecycle};
