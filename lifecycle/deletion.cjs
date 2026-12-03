'use strict';
// Explicit single-owner erasure. No scan across UIDs and no background sweeper.
const {identity,isId,hash,fail}=require('../remote/contract.cjs'),{stateHash}=require('./archive.cjs');
function createDeletion({db,bucket,authAdmin,clock=Date.now,lifecycle,fault=async()=>{}}){
 const own=auth=>{const uid=identity(auth),t=auth.token.auth_time;if(!Number.isSafeInteger(t)||t*1000>clock()||clock()-t*1000>300000)fail('unauthenticated','Reautentica la cuenta en los últimos cinco minutos.');return uid;};
 const roots=uid=>[`users/${uid}`,`privateBetaMembers/${uid}`,`privateBetaUsage/${uid}`,`billingEntitlements/${uid}`,`stagingAccess/${uid}`,`lifecycleCapacity/uid_${hash(uid)}`];
 async function documents(uid){const result=[];async function visit(doc){const s=await doc.get();if(s.exists){result.push({path:doc.path,hash:stateHash(s.data())});if(result.length>2000)fail('resource-exhausted','Inventario de eliminación incompleto.');}for(const col of await doc.listCollections()){const children=await lifecycle.collection(col.path);for(const child of children)await visit(child.ref);}}for(const path of roots(uid))await visit(db.doc(path));return result.sort((a,b)=>a.path.localeCompare(b.path));}
 async function request(auth,{operationId,consent,exportOffered,exportDecision}){
  const uid=own(auth);if(!isId(operationId)||consent!=='DELETE_MY_ACCOUNT'||exportOffered!==true||!['downloaded','declined'].includes(exportDecision))fail('invalid-argument','Confirma eliminación y la opción de exportación.');
  const r=db.doc('lifecycleDeletionRequests/'+operationId),value={version:1,uid,operationId,kind:'delete-account',exportDecision,requestedAtMs:clock()};
  await db.runTransaction(async tx=>{const [old,member]=await tx.getAll(r,db.doc('privateBetaMembers/'+uid));if(!member.exists||!member.data().synthetic)fail('permission-denied','Solo cuentas de ensayo admitidas.');if(old.exists){if(old.data().uid!==uid||old.data().exportDecision!==exportDecision)fail('already-exists','ID utilizado por otra solicitud.');return;}tx.create(r,value);});return {status:'deletion-request-recorded',operationId,exportOffered:true};
 }
 async function prepare(auth,operationId){const uid=own(auth);if(!isId(operationId))fail('invalid-argument','ID inválido.');const request=await db.doc('lifecycleDeletionRequests/'+operationId).get();if(!request.exists||request.data().uid!==uid)fail('permission-denied','Solicitud de otra cuenta o ausente.');
  const inventory=await lifecycle.inventory(uid),docs=await documents(uid),root=await db.doc('privateBeta/control').get(),member=await db.doc('privateBetaMembers/'+uid).get(),account=await authAdmin.getUser(uid);
  if(account.uid!==uid||!member.exists||member.data().synthetic!==true)fail('permission-denied','Cuenta no sintética o identidad distinta.');
  const credit=await db.doc('lifecycleCapacity/uid_'+hash(uid)).get();
  const plan={reservedBytes:inventory.reservedBytes??0,priorCredit:credit.exists?credit.data().releasedBytes:0,version:1,kind:'delete-account',uid,operationId,headHash:stateHash(inventory.head),objects:inventory.objects,documents:docs,rootHash:stateHash(root.data()),member:member.data(),createdAtMs:clock(),authCreatedAt:account.metadata?.creationTime??null,scope:'server-known-data-auth-and-admission; local-copies-and-exports-not-remotely-erasable'};plan.planHash=stateHash(plan);return plan;
 }
 async function execute(plan,approval){
  lifecycle.verifyPlan(plan);lifecycle.authorize(approval,plan,true);if(plan.kind!=='delete-account')fail('invalid-argument','Plan de otro tipo.');
  const job=db.doc('lifecycleDeletionJobs/'+plan.operationId),old=await job.get();let state=old.data();if(state&&state.planHash!==plan.planHash)fail('already-exists','ID de eliminación utilizado.');if(state?.complete)return {status:'uid-deletion-confirmed',complete:true,retained:'minimal-hashed-UID-tombstone-and-erasure-proof'};
  if(!state){const actualAccount=await authAdmin.getUser(plan.uid);if((actualAccount.metadata?.creationTime??null)!==plan.authCreatedAt)fail('failed-precondition','La identidad Auth fue sustituida.');await lifecycle.lock(plan);
   const docs=await documents(plan.uid);const planned=plan.documents.map(r=>r.path),actual=docs.filter(r=>r.path!==`users/${plan.uid}/lifecycle/lock`);if(stateHash(actual)!==stateHash(plan.documents)||stateHash(await lifecycle.objects(plan.uid))!==stateHash(plan.objects))fail('failed-precondition','Inventario cambió; no se elimina.');
   await db.runTransaction(async tx=>{const [r,m]=await tx.getAll(db.doc('privateBeta/control'),db.doc('privateBetaMembers/'+plan.uid));if(stateHash(r.data())!==plan.rootHash||stateHash(m.data())!==stateHash(plan.member))fail('failed-precondition','Admisión/control cambió.');tx.set(lifecycle.tomb(plan.uid),{version:1,operationHash:hash(plan.operationId),state:'deleting'});tx.set(db.doc('privateBetaMembers/'+plan.uid),{...m.data(),enabled:false});tx.create(job,{planHash:plan.planHash,uidHash:hash(plan.uid),objects:[],documents:[],complete:false});});state={objects:[],documents:[]};
  }
  // Tombstone and maintenance lock prevent new requests/publications. A live
  // request lease blocks lock acquisition; no time-based assumption of rollback.
  await fault('access-revoked');
  for(const row of plan.objects){if(state.objects.includes(row.name))continue;const f=bucket.file(row.name);try{const [m]=await f.getMetadata();if(String(m.generation)!==row.generation)fail('failed-precondition','Objeto cambió; detener eliminación.');await f.delete({ifGenerationMatch:row.generation});}catch(e){if(e.code!==404)throw e;}try{await f.getMetadata();fail('unavailable','El objeto sigue visible.');}catch(e){if(e.code!==404)throw e;}state.objects.push(row.name);await job.set({planHash:plan.planHash,uidHash:hash(plan.uid),...state,complete:false});await fault('deletion-object');}
  for(const row of [...plan.documents].sort((a,b)=>b.path.length-a.path.length)){if(state.documents.includes(row.path)||row.path===`privateBetaMembers/${plan.uid}`)continue;
   await db.runTransaction(async tx=>{const r=db.doc(row.path),s=await tx.get(r);if(s.exists&&stateHash(s.data())!==row.hash)fail('failed-precondition','Documento cambió, conservar y detener.');tx.delete(r);});state.documents.push(row.path);await job.set({planHash:plan.planHash,uidHash:hash(plan.uid),...state,complete:false});await fault('deletion-document');
  }
  if((await lifecycle.objects(plan.uid)).length)fail('failed-precondition','Aparecieron objetos adicionales. No se declara eliminación completa.');
  // Auth deletion is last; never substitute it for data erasure.
  try{await authAdmin.revokeRefreshTokens(plan.uid);}catch(e){if(e.code!=='auth/user-not-found')throw e;}try{await authAdmin.deleteUser(plan.uid);}catch(e){if(e.code!=='auth/user-not-found')throw e;}
  try{await authAdmin.getUser(plan.uid);fail('unavailable','Auth aún existe.');}catch(e){if(e.code!=='auth/user-not-found')throw e;}
  const remaining=(await documents(plan.uid)).filter(r=>!r.path.endsWith('/lifecycle/lock')&&r.path!==`privateBetaMembers/${plan.uid}`);if(remaining.length)fail('failed-precondition','Quedan documentos: no se libera cupo.');
  await db.runTransaction(async tx=>{const root=db.doc('privateBeta/control'),member=db.doc('privateBetaMembers/'+plan.uid),global=db.doc('lifecycleGlobal/capacity'),[r,m,j,g]=await tx.getAll(root,member,job,global);if(j.data()?.complete)return;if(!m.exists||m.data().admissionId!==plan.member.admissionId||m.data().enabled!==false||r.data().admitted<1)fail('data-loss','No se puede reconciliar la admisión.');
   const allocation=r.data().allocatedBytes/r.data().admitted;if(!Number.isSafeInteger(allocation))fail('data-loss','Reserva global inválida.');const freed=Math.min(plan.objects.reduce((n,o)=>n+o.size,0),Math.max(0,plan.reservedBytes-plan.priorCredit)),released=(g.exists?g.data().releasedBytes:0)+freed;if(!Number.isSafeInteger(released)||released<0||released>r.data().usage.reservedBytes)fail('data-loss','Capacidad global no reconciliable.');tx.set(global,{releasedBytes:released});tx.set(root,{...r.data(),admitted:r.data().admitted-1,allocatedBytes:r.data().allocatedBytes-allocation});tx.delete(member);tx.set(lifecycle.tomb(plan.uid),{version:1,operationHash:hash(plan.operationId),state:'deleted'});tx.set(job,{planHash:plan.planHash,uidHash:hash(plan.uid),complete:true,verifiedAtMs:clock()});tx.delete(db.doc('lifecycleDeletionRequests/'+plan.operationId));});
  await lifecycle.release(plan.uid,plan.operationId);return {status:'uid-deletion-confirmed',complete:true,localCopies:'other-devices-offline-and-exported-files-require-owner-cleanup',softDelete:'provider-retention-may-remain-billable'};
 }
 return {request,prepare,execute,documents};
}
module.exports={createDeletion};
