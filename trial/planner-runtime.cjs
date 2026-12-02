'use strict';
// Reuses v1 media, CAS, receipts, admission and transactional trial controls.
const fixed=require('./fixed-trial-runtime.cjs'),{createHandler}=require('./policy.cjs'),{createMediaService}=require('./media.cjs'),{fail,operation,parseBackup}=require('./contract.cjs');
function validate(s,...args){const ids=fixed.validate(s,...args);if(s.trial.mode!=='planner-v1'||s.trial.acceptance!==undefined&&JSON.stringify(s.trial.acceptance)!==JSON.stringify({backupBytes:65536,photoBytes:4096,references:16}))throw Error('Perfil de planificador no autorizado.');return ids;}
function authorize(request,s,env,version,ms){try{validate(s,env,version,ms);}catch{fail('unavailable','Ensayo del planificador cerrado o vencido.');}return fixed.authorize(request,s,env,version,ms);}
function createTrialHandler({db,bucket,now,settings,env,version='22.0.0',clock=Date.now,fault}){
 return async request=>{
  const uid=authorize(request,settings,env,version,clock()),ids=validate(settings,env,version,clock()),slot=ids.indexOf(uid)===0?'A':'B';
  if(Buffer.byteLength(JSON.stringify(request.data)??'')>512*1024)fail('resource-exhausted','Solicitud de ensayo demasiado grande. Conserva el candidato.');
  const control=db.doc('stagingControl/remoteV1'),access=db.doc('stagingAccess/'+uid);
  const guarded=write=>({doc:key=>db.doc(key),runTransaction:fn=>db.runTransaction(async tx=>{fixed.controls(...await tx.getAll(control,access),settings,slot,write,clock());return fn(tx);})});
  const original=createMediaService({db:guarded(true),bucket,now,clock,trialUids:ids,fault});
  const bounded=backup=>{if(Buffer.byteLength(backup)>(settings.trial.acceptance?.backupBytes??256*1024))fail('resource-exhausted','El respaldo supera el límite del ensayo.');if(settings.trial.acceptance){const data=parseBackup(backup),photos=Object.values(data.logs).flatMap(l=>l.evidences||[]);if(photos.length>16||photos.some(p=>Buffer.byteLength(p.src)>4096))fail('resource-exhausted','El ensayo solo admite fuentes pequeñas y referencias acotadas.');}return backup;};
  const service={read:async(auth,cmd)=>{const r=await original.read(auth,cmd);if(r)bounded(r.backup);return r;},inspect:original.inspect,
   save:async(auth,cmd)=>{operation(cmd,'save');bounded(JSON.stringify(parseBackup(cmd.backup)));return original.save(auth,cmd);},
   restore:async(auth,cmd)=>{operation(cmd,'restore');const revision=await original.read(auth,{revisionId:cmd.restoreRevision});if(!revision)fail('not-found','No existe esa revisión propia.');bounded(revision.backup);return original.restore(auth,cmd);}
  };
  return createHandler({db:guarded(false),service,settings,env,clock})(request);
 };
}
module.exports={validate,authorize,createTrialHandler};
