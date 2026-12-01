'use strict';
// Copied only into the opt-in trial artifact, never the default closed release.
const {createHash}=require('node:crypto'),{PROJECT,APP,UUID,fixtures}=require('./storage-cases.cjs');
const {settingsCheck,runtimeCheck,createHandler}=require('./policy.cjs'),{identity,fail,operation,parseBackup}=require('./contract.cjs'),{createMediaService}=require('./media.cjs');
const hash=s=>createHash('sha256').update(s).digest('hex');
function validate(s,env,version=process.versions.node,ms=Date.now()){
 runtimeCheck(env,s,version);settingsCheck(s);const t=s.trial,ids=String(env.FULLHOUSE_STAGING_TEST_UIDS||'').split(',');
 if(s.remoteEnabled!==true||env.FULLHOUSE_REMOTE_STAGING_ENABLED!=='1'||!t||t.version!==1||!UUID.test(t.id)||env.FULLHOUSE_STORAGE_TRIAL_ID!==t.id||!Number.isSafeInteger(t.createdAtMs)||!Number.isSafeInteger(t.expiresAtMs)||t.expiresAtMs-t.createdAtMs!==7200000||ms<t.createdAtMs||ms>=t.expiresAtMs||ids.length!==2||new Set(ids).size!==2||ids.some(u=>!/^[-_A-Za-z0-9]{1,128}$/.test(u))||!Array.isArray(t.uidHashes)||t.uidHashes.length!==2||ids.some((u,i)=>hash(u)!==t.uidHashes[i]))throw Error('Ensayo inactivo, vencido o fuera de las dos identidades autorizadas.');
 return ids;
}
function authorize(request,s,env,version,ms){
 let ids;try{ids=validate(s,env,version,ms);}catch{fail('unavailable','El ensayo está cerrado o vencido.');}
 const uid=identity(request.auth);if(request.app?.appId!==APP||request.app.alreadyConsumed)fail('permission-denied','App Check no autorizado.');
 if(!ids.includes(uid))fail('permission-denied','Cuenta fuera de las dos identidades del ensayo.');return uid;
}
function controls(c,a,s,slot,write,ms){
 const t=s.trial;
 if(ms>=t.expiresAtMs||!c.exists||!a.exists)fail('permission-denied','Control de ensayo no disponible.');
 const root=c.data(),access=a.data();
 if(root.trialId!==t.id||root.expiresAtMs!==t.expiresAtMs||JSON.stringify(root.uidHashes)!==JSON.stringify(t.uidHashes)||access.trialId!==t.id||access.slot!==slot||root.enabled!==true||access.enabled!==true)fail('permission-denied','Acceso de ensayo cerrado o incompatible.');
 if(write&&root.writesEnabled!==true)fail('unavailable','Escrituras cerradas; conserva candidato y recibo.');
}
function createTrialHandler({db,bucket,now,settings,env,version='22.0.0',clock=Date.now,fault}){
 return async request=>{
  const uid=authorize(request,settings,env,version,clock()),ids=validate(settings,env,version,clock()),slot=ids.indexOf(uid)===0?'A':'B',fixture=fixtures(settings.trial.id,slot);
  if(Buffer.byteLength(JSON.stringify(request.data)??'')>16384)fail('resource-exhausted','El ensayo admite solicitudes sintéticas pequeñas, hasta 16 KiB.');
  const control=db.doc('stagingControl/remoteV1'),access=db.doc('stagingAccess/'+uid);
  const guarded=write=>({doc:key=>db.doc(key),runTransaction:fn=>db.runTransaction(async tx=>{
   // Participates in the DATA commit as well as admission/reservations: pause
   // conflicts with an in-flight publication and prevents a later commit.
   const [c,a]=await tx.getAll(control,access);controls(c,a,settings,slot,write,clock());return fn(tx);
  })});
  const original=createMediaService({db:guarded(true),bucket,now,clock,trialUids:ids,fault});
  const known=r=>{if(r&&(!Object.values(fixture.ids).includes(r.revisionId)||!Object.values(fixture.backups).includes(r.backup)))fail('data-loss','Hay datos ajenos al corpus del ensayo; no se reemplazarán.');return r;};
  const service={read:async(auth,cmd)=>known(await original.read(auth,cmd)),inspect:async(auth,cmd)=>{const r=await original.inspect(auth,cmd);if(r&&(!Object.values(fixture.ids).includes(r.operationId)||!Object.values(fixture.backups).some(raw=>hash(raw)===r.backupHash)))fail('data-loss','Recibo ajeno al corpus; requiere revisión.');return r;},
   save:async(auth,cmd)=>{
    operation(cmd,'save');const raw=JSON.stringify(parseBackup(cmd.backup));
    if(!Object.values(fixture.backups).includes(raw))fail('permission-denied','Este ensayo solo acepta el corpus sintético fijado.');
    if(!Object.values(fixture.ids).includes(cmd.operationId))fail('permission-denied','Operación fuera de las identidades del ensayo.');known(await original.read(auth,{revisionId:null}));return original.save(auth,cmd);
   },restore:async(auth,cmd)=>{
    operation(cmd,'restore');if(cmd.operationId!==fixture.ids.restore||cmd.restoreRevision!==fixture.ids.first)fail('permission-denied','Restauración fuera del ensayo fijado.');known(await original.read(auth,{revisionId:null}));known(await original.read(auth,{revisionId:cmd.restoreRevision}));return original.restore(auth,cmd);
   }};
  return createHandler({db:guarded(false),service,settings,env,clock})(request);
 };
}
module.exports={validate,authorize,controls,createTrialHandler};
