'use strict';
// Offline by default. All mutations require a separate action, exact plan/release
// hashes and owner confirmation of synthetic-only policy. No IAM/API/rules changes.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),B=require('./build-private-beta.cjs'),base=require('./private-beta-release.cjs'),O=require('./storage-trial-observe.cjs'),old=require('./storage-trial-ops.cjs'),{hash}=require('./storage-trial-release.cjs'),{canonical}=require('./remote-staging-recovery.cjs');
const ACTIONS=['inspect-base','deploy','inspect','initialize','admissions','admit','revoke','open-read','open-write','pause-admissions','pause','close','rollback','inspect-closed'];
function prepare(options={}){return B.prepare({candidate:true,out:path.join(B.ROOT,'dist-private-beta-candidate'),...options});}
function authorize(action,r,env,version){
 if(!ACTIONS.includes(action)||version.split('.')[0]!=='22'||env.FULLHOUSE_AUTHORIZE_PRIVATE_BETA!=='fullhouse-staging:'+action||env.FULLHOUSE_APPROVED_BETA_PLAN!==r.plan.planHash||env.FULLHOUSE_APPROVED_BETA_RELEASE!==(action==='rollback'||action==='inspect-closed'?base.HASH:r.plan.releaseHash))throw Error('Falta consentimiento independiente, hashes completos o Node22.');
 if(env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||Object.keys(env).some(k=>env[k]&&(/EMULATOR|FIREBASE_DEBUG|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_AUTH_|CLOUDSDK_CORE_LOG_HTTP/.test(k))))throw Error('Entorno de emulación/credenciales/depuración incompatible.');
 if(!['inspect-base','inspect','inspect-closed','pause','close','revoke','rollback'].includes(action)&&env.FULLHOUSE_BETA_SYNTHETIC_POLICY_APPROVED!=='1')throw Error('Valores propuestos pendientes de aprobación; solo ensayo sintético, no usuarios externos.');
}
async function act(action,r,{env=process.env,version=process.versions.node,operator=old.operator,portsFor=old.portsFor,inspect=O.inspect,execute=(a,o)=>execFileSync('gcloud',a,o),fresh=()=>prepare(),command=null,baseline=base}={}){
 authorize(action,r,env,version);if(action==='deploy'&&r.beta.deploymentAuthorized!==true)throw Error('El perfil de despliegue está cerrado.');if(canonical(fresh().plan)!==canonical(r.plan))throw Error('El plan cambió.');
 const {token,opts}=operator(env,execute),ports=portsFor(token);try{
  const db=ports.db,A=require(path.join(r.plan.artifact,'beta-admin.cjs')),root=db.doc('privateBeta/control'),legacy=db.doc('stagingControl/remoteV1'),l=await legacy.get(),prior=await root.get(),stateHash=A.stateHash(prior.exists?prior.data():null);
  if(!l.exists||l.data().trialId!==A.PREVIOUS||l.data().enabled!==false||l.data().writesEnabled!==false)throw Error('El ensayo anterior debe permanecer cerrado, sin reset.');
  if(action==='inspect-base'||action==='deploy'){baseline.assertBaseline(await inspect(token,baseline.closed()));if(prior.exists&&(prior.data().enabled||prior.data().writesEnabled||prior.data().admissionsEnabled))throw Error('Cerrar la beta antes de desplegar.');}
  if(action==='inspect-base')return {status:'beta-base-verified',verified:true,stateHash,base:baseline.IDENTITY,trialClosed:true,existingPhotoAndUsagePreserved:true};
  if(action==='rollback'||action==='inspect-closed'){
   if(prior.exists&&(prior.data().enabled||prior.data().writesEnabled||prior.data().admissionsEnabled))throw Error('Cerrar datos y admisiones antes de rollback.');
   const closed=baseline.closed();if(action==='rollback'){require('./approved-closed-release.cjs').assertVerified(await inspect(token,r));}if(action==='rollback')execute(closed.plan.args,{...opts,timeout:1200000,maxBuffer:8*1024*1024});const observed=require('./approved-closed-release.cjs').assertVerified(await inspect(token,closed));return {status:'beta-closed-observed',...observed,releaseHash:baseline.HASH};
  }
  if(action==='deploy'){execute(r.plan.args,{...opts,timeout:1200000,maxBuffer:8*1024*1024});}
  if(action==='deploy'||action==='inspect'){const observed=require('./approved-closed-release.cjs').assertVerified(await inspect(token,r));if(A.stateHash((await root.get()).data()??null)!==stateHash)throw Error('Controles cambiaron durante inspección.');return {status:'beta-release-verified',...observed,releaseHash:r.plan.releaseHash,stateHash};}
  if(!['pause','close','revoke'].includes(action))require('./approved-closed-release.cjs').assertVerified(await inspect(token,r));
  if(env.FULLHOUSE_APPROVED_BETA_STATE!==stateHash)throw Error('Confirmar hash del estado actual, sin reintentar automáticamente.');
  if(action==='admissions'){await A.admissions(db,r.beta,stateHash);}
  else {if(!command)throw Error('Falta comando privado con identidad estable.');A.commandCheck(command);if(command.action!==action||env.FULLHOUSE_APPROVED_BETA_COMMAND!==hash(canonical(command)))throw Error('Comando distinto de acción/hash aprobados.');await A.change(db,command,r.beta,stateHash);}
  const after=await root.get();return {status:'beta-control-confirmed',action,stateHash:A.stateHash(after.data()),enabled:after.data().enabled,writesEnabled:after.data().writesEnabled,admissionsEnabled:after.data().admissionsEnabled,admitted:after.data().admitted,usagePreserved:true};
 }catch{throw Error('STOPPED: la operación podría existir. Conservar estado/recibos y artefacto; no hay reintento, rollback ni borrado automáticos.');}finally{await ports.close();}
}
module.exports={ACTIONS,prepare,authorize,act};
if(require.main===module)(async()=>{const args=process.argv.slice(2),r=prepare();if(!args.length||args.length===1&&args[0]==='--plan')return console.log(JSON.stringify(r.plan,null,2));if(args.length!==1||!args[0].startsWith('--'))throw Error('Una acción fija por invocación.');const action=args[0].slice(2),file=path.join(B.ROOT,'staging/private-beta-command.local.json');let command=null;if(fs.existsSync(file)){const st=fs.lstatSync(file);if(st.isSymbolicLink()||!st.isFile()||st.size>2048)throw Error('Archivo privado incompatible.');command=JSON.parse(fs.readFileSync(file,'utf8'));}console.log(JSON.stringify(await act(action,r,{command}),null,2));})().catch(e=>{console.error(e.message);process.exitCode=2;});
