'use strict';
const {identity,fields,hash,operation,packBackup,fail,isId,LIMITS}=require('../remote/contract.cjs');
const {createMediaService,premium}=require('../remote-staging/media.cjs');
function preflight(method,input){
 if(method==='save'||method==='restore'){
  operation(input,method);const packed=method==='save'?packBackup(input.backup):null;
  return {id:input.operationId,bytes:packed?packed.snapshot.length+[...packed.photos.values()].reduce((n,b)=>n+b.length,0):LIMITS.backupBytes+LIMITS.snapshotBytes,fingerprint:hash(JSON.stringify({method,id:input.operationId,base:input.baseRevision,backup:packed?.backupHash??null,restore:input.restoreRevision??null}))};
 }
 const key=method==='read'?'revisionId':'operationId';fields(input,[key]);if(!(method==='read'&&input[key]===null)&&!isId(input[key]))fail('invalid-argument','Identidad incompatible.');return null;
}
const product=require('./product.cjs');
const DEFAULTS=require('./settings.json'),APP='1:664973716762:web:c8407ddc2d0dc3ef8090a3';
const ROOT='privateBeta/control',usageRef=(db,uid)=>db.doc('privateBetaUsage/'+uid),memberRef=(db,uid)=>db.doc('privateBetaMembers/'+uid);
function settingsCheck(s){
 fields(s,Object.keys(DEFAULTS));if(s.version!==1||['deploymentAuthorized','remoteEnabled','clientEnabled','externalUsersAuthorized','policyApproved'].some(k=>typeof s[k]!=='boolean')||s.externalUsersAuthorized!==false)throw Error('Beta externa no autorizada: falta eliminación efectiva y política aprobada.');
 const p=s.proposal;fields(p,Object.keys(DEFAULTS.proposal));
 for(const k of ['maxMembers','allocationBytes','globalReservedBytes','globalRpcMinute','globalRpcDay','globalDownloadDay'])if(!Number.isSafeInteger(p[k])||p[k]<1||p[k]>DEFAULTS.proposal[k])throw Error('Propuesta de beta fuera del máximo revisado.');
 for(const tier of ['free','premium','guardrails']){fields(p[tier],Object.keys(DEFAULTS.proposal[tier]));for(const [k,v]of Object.entries(p[tier]))if(!Number.isSafeInteger(v)||v<1||v>DEFAULTS.proposal[tier][k])throw Error('Cuota fuera de contrato.');}
 if(p.maxMembers*p.allocationBytes>p.globalReservedBytes||p.premium.retainedBytes>p.allocationBytes||p.free.retainedBytes>p.allocationBytes)throw Error('No hay capacidad reservada para los invitados.');return s;
}
const blank=()=>({minute:0,minuteRpc:0,day:0,dayRpc:0,dayOperations:0,dayReadBytes:0,month:0,monthOperations:0,totalOperations:0,reservedBytes:0});
function usage(value,ms){
 fields(value,Object.keys(blank()));for(const n of Object.values(value))if(!Number.isSafeInteger(n)||n<0)fail('data-loss','Uso incompleto; no se reiniciarán contadores.');
 const d=new Date(ms),month=d.getUTCFullYear()*12+d.getUTCMonth(),day=Math.floor(ms/86400000),minute=Math.floor(ms/60000);
 return {...value,minute,minuteRpc:value.minute===minute?value.minuteRpc:0,day,dayRpc:value.day===day?value.dayRpc:0,dayOperations:value.day===day?value.dayOperations:0,dayReadBytes:value.day===day?value.dayReadBytes:0,month,monthOperations:value.month===month?value.monthOperations:0};
}
function rootCheck(root,s){
 if(!root||root.version!==1||root.policyHash!==hash(JSON.stringify(s.proposal))||root.externalUsersAuthorized!==false||typeof root.enabled!=='boolean'||typeof root.writesEnabled!=='boolean'||typeof root.admissionsEnabled!=='boolean'||!Number.isSafeInteger(root.admitted)||root.admitted<0||root.admitted>s.proposal.maxMembers||!Number.isSafeInteger(root.allocatedBytes)||root.allocatedBytes!==root.admitted*s.proposal.allocationBytes)fail('failed-precondition','La beta no está preparada con esta política.');
 return root;
}
function controls(root,member,s){
 rootCheck(root,s);
 if(!root.enabled)fail('unavailable','Fullhouse está cerrado temporalmente. Conserva tus copias locales.');
 if(!member||member.version!==1||member.enabled!==true||member.synthetic!==true||!isId(member.admissionId)||!Number.isSafeInteger(member.legacyOperationsCap)||member.legacyOperationsCap<0||!Number.isSafeInteger(member.legacyBytesCap)||member.legacyBytesCap<0)fail('permission-denied','Tu cuenta no tiene una invitación activa a la beta. Contacta con soporte.');
}
function createHandler({db,bucket,now,clock=Date.now,entitlementClock=clock,settings=DEFAULTS,env={},fault,reservationFootprint,productMeasure,preferenceValidator,chargeObjectDownloads=true,commercialEntitlement,dataScope}){
 settingsCheck(settings);const p=settings.proposal;
 return async request=>{
  if(!dataScope&&(!settings.remoteEnabled||!settings.policyApproved||env.FULLHOUSE_REMOTE_STAGING_ENABLED!=='1'||env.FULLHOUSE_PRIVATE_BETA_ENABLED!=='1'))fail('unavailable','La beta privada todavía está cerrada.');
  const uid=identity(request.auth);if(request.app?.appId!==(dataScope?.appId??APP)||request.app.alreadyConsumed)fail('permission-denied','No se pudo verificar la aplicación.');
  fields(request.data,['method','input']);const {method,input}=request.data;
  if(!['status','history','save','restore','read','inspect'].includes(method)&&
   !(dataScope&&preferenceValidator&&['preferences','savePreferences'].includes(method)))fail('invalid-argument','Operación no admitida.');
  const write=method==='save'||method==='restore',ms=clock();if(!Number.isSafeInteger(ms)||ms<0||ms>8640000000000000)fail('unavailable','Reloj no verificable.');
  const rootRef=db.doc(dataScope?'aldanteStorage/control':ROOT),userRef=dataScope?db.doc('aldanteStorageUsage/'+uid):usageRef(db,uid),member=dataScope?db.doc('aldanteStorageMembers/'+uid):memberRef(db,uid),right=db.doc('billingEntitlements/'+uid);
  const check=async(tx,writing=false)=>{
   const [r,m,u,e]=await tx.getAll(rootRef,member,userRef,right);if(dataScope){
    const root=r.data(),admitted=m.data();
    if(root?.release!==dataScope.release||root?.enabled!==true||typeof root.writesEnabled!=='boolean')
     fail('unavailable','El almacenamiento comercial todavía está cerrado.');
    if(admitted?.uid!==uid||admitted?.enabled!==true||admitted?.version!==1)
     fail('permission-denied','La cuenta de Datos no está admitida.');
    if(root.policyHash!==hash(JSON.stringify(p))||!Number.isSafeInteger(root.admitted)||root.admitted<1||root.admitted>p.maxMembers)
     fail('failed-precondition','Política de almacenamiento incompatible.');
   }else controls(r.data(),m.data(),settings);
   if(!u.exists)fail('data-loss','Falta el uso de la cuenta; no se creará un saldo vacío.');
   const at=entitlementClock(),grant=e.data();
   const paid=premium(grant,uid,at,[uid])||premium(await commercialEntitlement?.read(tx,uid,at),uid,at,[uid]);
   const tier=paid?'premium':'free',limit=p[tier],q=usage(u.data(),clock()),root=r.data(),global=usage(root.usage,clock());
   if(writing&&!root.writesEnabled)fail('unavailable','Las escrituras están pausadas. Puedes consultar y exportar.');
   return {root,member:dataScope?{legacyOperationsCap:0,legacyBytesCap:0}:m.data(),q,global,tier,limit};
  };
  // Admission before parsing/hashing a large backup. Invalid authenticated calls
  // consume RPC allowance too. Unauthenticated/App Check abuse remains platform scope.
  await db.runTransaction(async tx=>{const c=await check(tx);c.q.minuteRpc++;c.q.dayRpc++;c.global.minuteRpc++;c.global.dayRpc++;
   if(c.q.minuteRpc>p.guardrails.rpcMinute||c.q.dayRpc>p.guardrails.rpcDay||c.global.minuteRpc>p.globalRpcMinute||c.global.dayRpc>p.globalRpcDay)fail('resource-exhausted','Demasiadas solicitudes. Espera antes de reintentar; tu candidato se conserva.');
   tx.set(userRef,c.q);tx.set(rootRef,{...c.root,usage:c.global});
  });
  async function downloadCharge(bytes){await db.runTransaction(async tx=>{const c=await check(tx);c.q.dayReadBytes+=bytes;c.global.dayReadBytes+=bytes;if(c.q.dayReadBytes>p.guardrails.downloadDay||c.global.dayReadBytes>p.globalDownloadDay)fail('resource-exhausted','Límite de transferencia. Tus datos no se borraron; conserva las copias y contacta con soporte.');tx.set(userRef,c.q);tx.set(rootRef,{...c.root,usage:c.global});});}
  const guardedBucket={file:name=>{const f=bucket.file(name);return {save:(...a)=>f.save(...a),getMetadata:(...a)=>f.getMetadata(...a),download:async(...a)=>{const [m]=await f.getMetadata();const n=Number(m.size);if(!Number.isSafeInteger(n)||n<0||n>LIMITS.backupBytes)fail('data-loss','Tamaño de objeto no verificable.');if(chargeObjectDownloads)await downloadCharge(n);return f.download(...a);}};}};
  const original=createMediaService({db,bucket:guardedBucket,now,clock:entitlementClock,trialUids:[uid],fault,commercialEntitlement});
  if(method==='preferences'||method==='savePreferences'){
   const writing=method==='savePreferences';
   fields(input,writing?['base','values']:[]);
   if(writing&&(!Number.isSafeInteger(input.base)||input.base<0||!preferenceValidator(input.values)))
    fail('invalid-argument','Preferencias no admitidas.');
   const ref=db.doc('users/'+uid+'/storage/preferences');
   return db.runTransaction(async tx=>{
    await check(tx,writing);
    const found=(await tx.get(ref)).data()??{revision:0,values:{}};
    if(!Number.isSafeInteger(found.revision)||found.revision<0||!preferenceValidator(found.values))
     fail('data-loss','Preferencias no verificables.');
    if(!writing)return found;
    if(found.revision!==input.base)fail('failed-precondition','Las preferencias cambiaron en otro dispositivo.');
    const next={revision:found.revision+1,values:input.values};
    tx.set(ref,next);
    return next;
   });
  }
  if(method==='status'){
   fields(input,[]);return db.runTransaction(async tx=>{const c=await check(tx);return {version:1,tier:c.tier,writesEnabled:c.root.writesEnabled,limits:c.limit,retention:{activityDays:c.limit.activityDays,enforced:false},usage:{reservedBytes:c.q.reservedBytes,totalOperations:c.q.totalOperations,dayOperations:c.q.dayOperations,monthOperations:c.q.monthOperations},legacyLimited:c.member.legacyOperationsCap>0,legacyRemaining:c.member.legacyOperationsCap>0?Math.max(0,c.member.legacyOperationsCap-c.q.totalOperations):null,effectiveRetainedBytes:Math.min(c.limit.retainedBytes,c.member.legacyBytesCap||c.limit.retainedBytes)};});
  }
  if(method==='history'){
   fields(input,['before']);if(!(input.before===null||isId(input.before)))fail('invalid-argument','Referencia de recuperación inválida.');
   let id=input.before;if(id===null){const h=await db.doc(`users/${uid}/storage/head`).get();if(h.exists&&(h.data().uid!==uid||h.data().format!==1||!isId(h.data().revisionId)))fail('data-loss','Cabeza de revisiones no verificable.');id=h.exists?h.data().revisionId:null;}
   const rows=[];for(let i=0;id&&i<20;i++){if(!isId(id)||rows.some(r=>r.revisionId===id))fail('data-loss','Cadena de revisiones no verificable.');const snap=await db.doc(`users/${uid}/revisions/${id}`).get(),v=snap.data();if(!snap.exists||v.uid!==uid||v.revisionId!==id||!(v.baseRevision===null||isId(v.baseRevision))||!Number.isSafeInteger(v.sequence)||!Number.isFinite(v.createdAt?.toMillis?.()))fail('not-found','Revisión no disponible en tu cuenta.');rows.push({revisionId:id,sequence:v.sequence,createdAtMs:v.createdAt.toMillis()});id=v.baseRevision;}
   const result={rows,next:id??null};await downloadCharge(Buffer.byteLength(JSON.stringify(result)));return result;
  }
  const reservation=preflight(method,input);if(reservation&&reservationFootprint){const bytes=await reservationFootprint(uid,method,input,reservation);if(!Number.isSafeInteger(bytes)||bytes<1||bytes>reservation.bytes)fail('data-loss','Reserva física no verificable.');reservation.bytes=bytes;reservation.accountingVersion=2;}let base,raw;
  if(write){
   // Reservation covers immutable uploads, including retry orphans. Never refund
   // or reset on failure, conflict or downgrade; identical retries reuse it.
   const reserve=db.doc(`${dataScope?"aldanteStorageUsage":"privateBetaUsage"}/${uid}/reservations/${reservation.id}`);
   await db.runTransaction(async tx=>{const c=await check(tx,true),s=await tx.get(reserve);
    if(s.exists){if(s.data().fingerprint!==reservation.fingerprint||s.data().bytes!==reservation.bytes)fail('already-exists','El ID ya pertenece a otro comando.');return;}
    c.q.dayOperations++;c.q.monthOperations++;c.q.totalOperations++;c.q.reservedBytes+=reservation.bytes;c.global.dayOperations++;c.global.totalOperations++;c.global.reservedBytes+=reservation.bytes;
    if(c.q.dayOperations>p.guardrails.operationsDay||c.global.dayOperations>p.guardrails.globalOperationsDay||c.q.reservedBytes>c.limit.retainedBytes||c.member.legacyOperationsCap>0&&c.q.totalOperations>c.member.legacyOperationsCap||c.member.legacyBytesCap>0&&c.q.reservedBytes>c.member.legacyBytesCap||c.global.reservedBytes>p.globalReservedBytes)fail('resource-exhausted','Se alcanzó una cuota de escritura. Los datos y pendientes se conservan; lectura y exportación siguen sujetas solo al límite de transferencia.');
    tx.set(userRef,c.q);tx.set(rootRef,{...c.root,usage:c.global});tx.create(reserve,reservation);
   });
   const receipt=await db.doc(`users/${uid}/operations/${input.operationId}`).get();
   if(receipt.exists)return original[method](request.auth,input);
   base=await original.read(request.auth,{revisionId:null});if((base?.revisionId??null)!==input.baseRevision)fail('failed-precondition','Otra sesión guardó cambios. Conserva el candidato.');
   raw=method==='restore'?(await original.read(request.auth,{revisionId:input.restoreRevision})).backup:input.backup;
   const candidate=product.measure(raw),before=base?product.measure(base.backup):null;
   const protectedDb={doc:key=>db.doc(key),runTransaction:fn=>db.runTransaction(async tx=>{
    const c=await check(tx,true),head=await tx.get(db.doc(`users/${uid}/storage/head`)),op=await tx.get(db.doc(`users/${uid}/operations/${input.operationId}`));
    if(!op.exists){if(c.q.dayOperations>p.guardrails.operationsDay||c.global.dayOperations>p.guardrails.globalOperationsDay||c.q.reservedBytes>c.limit.retainedBytes)fail('resource-exhausted','La cuota cambió antes de confirmar. Conserva el candidato.');if((head.exists?head.data().revisionId:null)!==input.baseRevision)fail('failed-precondition','La revisión base cambió.');const context={tier:c.tier,tx,nowMs:clock()};product.evaluate(productMeasure?await productMeasure(raw,context):candidate,productMeasure&&base?await productMeasure(base.backup,context):before,c.limit);}
    return fn(tx);
   })};
   const result=await createMediaService({db:protectedDb,bucket:guardedBucket,now,clock:entitlementClock,trialUids:[uid],fault,commercialEntitlement})[method](request.auth,input);if(!chargeObjectDownloads)await downloadCharge(Buffer.byteLength(JSON.stringify(result)));return result;
  }
  const result=await original[method](request.auth,input);
  if(method==='read')await downloadCharge(Buffer.byteLength(JSON.stringify(result)));return result;
 };
}
module.exports={ROOT,APP,blank,usage,rootCheck,controls,settingsCheck,createHandler};
