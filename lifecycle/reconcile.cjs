'use strict';
// A retired payload cannot be confirmed from metadata alone: the caller supplies
// the exact durable v1 candidate, including photos. No upload/publication occurs.
const {identity,fields,isId,packBackup,hash,fail}=require('../remote/contract.cjs'),{stateHash}=require('./archive.cjs'),{portable}=require('./pages.cjs');
function createReconcile({db}){return {async verify(auth,p){
 const uid=identity(auth);fields(p,['operationId','baseRevision','backup','kind','restoreRevision']);
 if(!isId(p.operationId)||!(p.baseRevision===null||isId(p.baseRevision))||!['save','restore'].includes(p.kind)||(p.kind==='save'?p.restoreRevision!==null:!isId(p.restoreRevision)))fail('invalid-argument','Candidato incompatible.');
 const [proof,op,rev]=await Promise.all(['lifecycleRetired','operations','revisions'].map(col=>db.doc(`users/${uid}/${col}/${p.operationId}`).get()));
 if(!proof.exists||proof.data().state!=='retired'||!op.exists||!rev.exists)fail('failed-precondition','No hay retirada confirmada que permita esta conciliación.');
 const r=rev.data(),o=op.data(),expected=stateHash({revision:portable(r),operation:portable(o)});if(proof.data().metadataHash!==expected||r.uid!==uid||o.uid!==uid||r.revisionId!==p.operationId||o.revisionId!==p.operationId)fail('data-loss','Prueba/recibo cambiaron.');
 const packed=packBackup(p.backup),requestHash=hash(JSON.stringify({uid,kind:p.kind,operationId:p.operationId,baseRevision:p.baseRevision,backupHash:packed.backupHash,restoredFrom:p.restoreRevision}));
 if(requestHash!==o.requestHash||o.requestHash!==r.requestHash||r.backupHash!==packed.backupHash||r.snapshotHash!==packed.snapshotHash||r.snapshotBytes!==packed.snapshot.length||r.photoCount!==packed.photos.size)fail('already-exists','El candidato no es el comando confirmado. Conserva ambos originales.');
 return {operationId:o.operationId,revisionId:o.revisionId,sequence:o.sequence,baseRevision:o.baseRevision,backupHash:packed.backupHash};
}};}
module.exports={createReconcile};
