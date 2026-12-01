'use strict';
const {hash}=require('./storage-trial-release.cjs'),{canonical}=require('./remote-staging-recovery.cjs'),C=require('./storage-trial-controls.cjs');
const PREVIOUS='55c0d8f4-3906-47b4-a88c-2af7368dfef4';
function refs(db,c){return [db.doc('stagingControl/remoteV1'),...c.uids.map(u=>db.doc('stagingAccess/'+u)),...c.uids.map(u=>db.doc(`users/${u}/storage/head`))];}
function assess(s,c){
 if(s.length!==5||s.some(x=>!x.exists))throw Error('Faltan controles o cabezas; no se inicializan ni reinician.');
 const root=s[0].data(),access=s.slice(1,3).map(x=>x.data()),heads=s.slice(3).map(x=>x.data());
 const usageKeys=['minute','minuteRpc','day','dayRpc','dayOperations','totalOperations','reservedBytes','dayReadBytes'];
 if(access.some(x=>!x.usage||Object.keys(x.usage).sort().join()!==[...usageKeys].sort().join()||usageKeys.some(k=>!Number.isSafeInteger(x.usage[k])||x.usage[k]<0)))throw Error('Uso previo incompleto o inválido; no se reiniciará.');
 if(root.trialId!==PREVIOUS||root.enabled!==false||root.writesEnabled!==false||!Number.isSafeInteger(root.expiresAtMs)||JSON.stringify(root.uidHashes)!==JSON.stringify(c.uids.map(hash))||access.some((x,i)=>x.trialId!==PREVIOUS||x.slot!==(i===0?'A':'B')||x.enabled!==false||!x.usage||!Number.isSafeInteger(x.usage.totalOperations)||x.usage.totalOperations<1||x.usage.totalOperations>=24||!Number.isSafeInteger(x.usage.reservedBytes)||x.usage.reservedBytes<0||x.usage.reservedBytes>=64*1024*1024)||heads.some((x,i)=>x.uid!==c.uids[i]||x.format!==1||!/^[-_A-Za-z0-9]{16,80}$/.test(x.revisionId)||!Number.isSafeInteger(x.sequence)||x.sequence<1))throw Error('La transición requiere PR41 cerrada, los mismos dos UID, cabezas existentes y capacidad remanente.');
 const capacity=access.map((a,i)=>({slot:i?'B':'A',remainingOperations:24-a.usage.totalOperations,remainingReservedBytes:64*1024*1024-a.usage.reservedBytes})),canStart=capacity.every(a=>a.remainingOperations>=11&&a.remainingReservedBytes>=17*1024*1024+10*256*1024);
 return {capacity,canStart,stateHash:hash(canonical(s.map(x=>x.data()))),accounts:2,closed:true,usagePreserved:true,heads:heads.map(x=>({revisionId:x.revisionId,sequence:x.sequence})),previousTrialId:PREVIOUS};
}
async function inspect(db,c){return assess(await Promise.all(refs(db,c).map(r=>r.get())),c);}
async function transition(db,c,approvedStateHash){
 if(!/^[a-f0-9]{64}$/.test(approvedStateHash||''))throw Error('Falta aprobar la huella del estado previo.');
 await db.runTransaction(async tx=>{const r=refs(db,c),s=await tx.getAll(...r),result=assess(s,c);if(!result.canStart)throw Error('Capacidad insuficiente para diez cambios y una restauración. Revisar presupuesto; no resetear uso.');if(result.stateHash!==approvedStateHash)throw Error('Controles, uso o cabezas cambiaron; no se sobrescribirán.');
  tx.set(r[0],{...s[0].data(),previousTrialId:PREVIOUS,trialId:c.trialId,expiresAtMs:c.expiresAtMs,enabled:false,writesEnabled:false});
  for(let i=1;i<3;i++)tx.set(r[i],{...s[i].data(),previousTrialId:PREVIOUS,trialId:c.trialId,enabled:false});
 });return {status:'planner-controls-transitioned-disabled',...await C.state(db,c)};
}
module.exports={PREVIOUS,assess,inspect,transition};
