'use strict';
// Explicit independent approvals. Default only prepares a LOCAL review plan.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{createRequire}=require('node:module');
const R=require('./storage-trial-release.cjs'),g=require('./remote-staging-gcloud.cjs'),id=require('./remote-staging-build-identity.cjs'),negative=require('./probe-remote-staging-negative.cjs'),O=require('./storage-trial-observe.cjs'),C=require('./storage-trial-controls.cjs');
function gate(action,release,env,version){
 if(version.split('.')[0]!=='22'||env.FULLHOUSE_AUTHORIZE_STORAGE_TRIAL!==id.PROJECT+':'+action||env.FULLHOUSE_APPROVED_STORAGE_PLAN!==release.plan.planHash)throw Error('Faltan Node22, consentimiento de esta acción o hash exacto.');
 g.closed(undefined,undefined,env);if(env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1')throw Error('Entorno de proceso inseguro.');
 if(['deploy','rollback'].includes(action)&&env.FULLHOUSE_APPROVED_STORAGE_RELEASE!==(action==='deploy'?release.plan.releaseHash:require('./verify-remote-staging-release.cjs').EXPECTED.releaseHash))throw Error('Falta hash de release independiente.');
}
function operator(env,execute){
 const opts={encoding:'utf8',env:{...env,CLOUDSDK_CORE_DISABLE_PROMPTS:'1',CLOUDSDK_CORE_DISABLE_USAGE_REPORTING:'1',CLOUDSDK_COMPONENT_MANAGER_DISABLE_UPDATE_CHECK:'1'},stdio:['ignore','pipe','pipe'],timeout:20000,maxBuffer:2*1024*1024};
 if(JSON.parse(execute(['version','--format=json'],opts))['Google Cloud SDK']!==g.SDK_VERSION)throw Error('SDK no revisado.');
 const cfg=JSON.parse(execute(['config','list','--format=json'],opts));if(cfg.core?.project!==id.PROJECT||Object.values(cfg.api_endpoint_overrides||{}).some(Boolean)||['credential_file_override','access_token_file','impersonate_service_account'].some(k=>cfg.auth?.[k])||[true,'true','True'].includes(cfg.core?.log_http))throw Error('Perfil CLI inseguro.');
 const token=execute(['auth','print-access-token','--quiet'],opts).trim();if(!token||/[\r\n]/.test(token))throw Error('Sin sesión operadora.');return {token,opts};
}
function portsFor(token){
 // Explicit short-lived OAuth client; no ADC fallback or runtime impersonation.
 return require('./probe-remote-staging-runtime.cjs').clients({token,expires:Date.now()+10*60*1000});
}
async function verifyUsers(c,token){
 const admin=createRequire(path.join(R.ROOT,'remote/package.json')),a=admin('firebase-admin/app'),app=a.initializeApp({projectId:id.PROJECT,credential:{getAccessToken:async()=>({access_token:token,expires_in:600})}},'storage-trial-operator');
 try{const auth=admin('firebase-admin/auth').getAuth(app);for(const uid of c.uids){const user=await auth.getUser(uid);if(user.disabled||!user.emailVerified||!user.providerData.some(p=>p.providerId==='password'))throw Error('La cuenta de ensayo no está preparada.');}}
 finally{await a.deleteApp(app);}
}
function closedRelease(){const plan=g.prepare({env:{}});g.verifyPlan(plan);if(plan.releaseHash!==require('./verify-remote-staging-release.cjs').EXPECTED.releaseHash)throw Error('Rollback no corresponde a la release cerrada aprobada.');return {plan:{...plan,files:Object.fromEntries(Object.entries(plan.hashes).map(([k,sha256])=>[k,{sha256,size:fs.statSync(path.join(plan.artifact,k)).size}]))},env:g.ENV};}
async function act(action,release,{env=process.env,nodeVersion=process.versions.node,execute=(a,o)=>execFileSync('gcloud',a,o),getOperator=operator,createPorts=portsFor,checkUsers=verifyUsers,inspect=O.inspect,fetcher=fetch}={}){
 if(!['preflight','create-controls','deploy','inspect','open-read','open-write','pause','close','rollback','verify-closed'].includes(action))throw Error('Acción fuera del plan.');
 gate(action,release,env,nodeVersion);const c=release.config;
 if(!['pause','close','rollback','verify-closed','inspect'].includes(action))R.configCheck(c);
 const {token,opts}=getOperator(env,execute);let ports;
 try{
  if(action==='preflight'){
   const before=await negative.metadata(token,fetcher);if(!before.verified)throw Error('La release cerrada difiere de la base aprobada.');
   await checkUsers(c,token);ports=createPorts(token);await C.emptyAccounts(ports,c);return {status:'preflight-empty-two-accounts',checks:before.checks,planHash:release.plan.planHash,accounts:2};
  }
  if(action==='create-controls'){
   const before=await negative.metadata(token,fetcher);if(!before.verified)throw Error('Base cerrada no verificada.');
   await checkUsers(c,token);ports=createPorts(token);return await C.createControls(ports,c);
  }
  if(action==='deploy'){
   const before=await negative.metadata(token,fetcher);if(!before.verified)throw Error('Estado cambiado: no actualizar.');
   ports=createPorts(token);const control=await C.state(ports.db,c);if(control.enabled||control.writesEnabled||control.accounts.some(a=>a.enabled))throw Error('El despliegue requiere controles desactivados.');
   // No --allow-unauthenticated and no get/setIamPolicy: preserve existing IAM.
   execute(release.plan.args,{...opts,timeout:1200000,maxBuffer:8*1024*1024});
   const observed=await inspect(token,release,fetcher);if(!observed.verified)throw Error('Deploy no confirmado; inspeccionar, sin repetir.');return {status:'trial-deployed-controls-closed',...observed};
  }
  if(action==='inspect'){ports=createPorts(token);return {status:'trial-observed',releaseHash:release.plan.releaseHash,controls:await C.state(ports.db,c),...await inspect(token,release,fetcher)};}
  if(action==='rollback'){
   ports=createPorts(token);const state=await C.state(ports.db,c);if(state.enabled||state.writesEnabled||state.accounts.some(a=>a.enabled))throw Error('Primero confirmar cierre total de controles.');
   if(!(await inspect(token,release,fetcher)).verified)throw Error('Estado de trial no verificado; no reemplazar otro recurso.');
   const closed=closedRelease();execute(closed.plan.args.filter(a=>a!=='--allow-unauthenticated'),{...opts,timeout:1200000,maxBuffer:8*1024*1024});
   const observed=await inspect(token,closed,fetcher);if(!observed.verified)throw Error('Rollback no confirmado; no reintentar.');return {status:'known-closed-release-verified',...observed};
  }
  if(action==='verify-closed'){const observed=await inspect(token,closedRelease(),fetcher);return {status:observed.verified?'known-closed-release-verified':'blocked',...observed};}
  // Closing remains available after expiry or deployment uncertainty, without
  // requiring a healthy Function. Opening always requires the exact new release.
  if(!['pause','close'].includes(action)&&!(await inspect(token,release,fetcher)).verified)throw Error('No abrir controles de una release no verificada.');
  ports=createPorts(token);return await C.transition(ports.db,c,action);
 }finally{await ports?.close();}
}
module.exports={gate,operator,portsFor,closedRelease,act};
if(require.main===module)(async()=>{
 const args=process.argv.slice(2);if(args.length>1||args[0]&&!/^--(?:plan|preflight|create-controls|deploy|inspect|open-read|open-write|pause|close|rollback|verify-closed)$/.test(args[0]))throw Error('Solo acciones fijadas; no flags libres.');
 if(!fs.existsSync(R.CONFIG)&&(!args.length||args[0]==='--plan'))return console.log(JSON.stringify(R.offline(),null,2));
 const c=R.loadConfig(),release=R.prepare(c,{ms:c.createdAtMs});
 if(!args.length||args[0]==='--plan')return console.log(JSON.stringify(release.plan,null,2));
 const result=await act(args[0].slice(2),release);console.log(JSON.stringify({...result,planHash:release.plan.planHash,trialId:c.trialId,expiresAtMs:c.expiresAtMs},null,2));if(result.verified===false||result.status==='blocked')process.exitCode=2;
})().catch(()=>{console.error('STOPPED: acción no confirmada. Pueden existir controles, objetos o deploy parcial; conservar plan/candidatos e inspeccionar. Sin reintento, borrado o cambios IAM automáticos.');process.exitCode=2;});
