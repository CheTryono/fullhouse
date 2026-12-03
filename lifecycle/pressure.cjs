'use strict';
const {identity,hash,fail}=require('../remote/contract.cjs');
const PRESSURE_BYTES=4*1024*1024,MAX_PUBLICATIONS=8;
function decision({gross,lastGross=0,sequence,lastSequence=0}){
 if([gross,lastGross,sequence,lastSequence].some(x=>!Number.isSafeInteger(x)||x<0)||gross<lastGross||sequence<lastSequence)fail('data-loss','Marcador de mantenimiento incompatible.');
 const bytes=gross-lastGross,publications=sequence-lastSequence;return {required:bytes>=PRESSURE_BYTES||publications>=MAX_PUBLICATIONS,bytesSinceReconcile:bytes,publicationsSinceReconcile:publications,pressureBytes:PRESSURE_BYTES,maxPublications:MAX_PUBLICATIONS,automatic:false};
}
function createPressure({db}){return {async inspect(auth){const uid=identity(auth),[u,c,h]=await Promise.all([db.doc('privateBetaUsage/'+uid).get(),db.doc('lifecycleCapacity/uid_'+hash(uid)).get(),db.doc(`users/${uid}/storage/head`).get()]);return decision({gross:u.data()?.reservedBytes??0,lastGross:c.data()?.grossAtReconcile??0,sequence:h.data()?.sequence??0,lastSequence:c.data()?.sequenceAtReconcile??0});}};}
module.exports={PRESSURE_BYTES,MAX_PUBLICATIONS,decision,createPressure};
