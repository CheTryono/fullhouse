'use strict';
// No action by default. Exactly the existing two PR41 accounts, no resets.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const R=require('./storage-trial-release.cjs'),old=require('./storage-trial-ops.cjs'),O=require('./storage-trial-observe.cjs'),C=require('./storage-trial-controls.cjs'),P=require('./connected-planner-controls.cjs'),g=require('./remote-staging-gcloud.cjs');
const CONFIG=path.join(R.ROOT,'staging/connected-planner.local.json'),OUT=path.join(R.ROOT,'dist-connected-planner-release');
const CLOSED={revision:'remotev1-00003-nul',buildId:'85bb2dbe-bfe0-48d8-8d8a-70054e22465c',digest:'sha256:24d524d93da0935e5b054f4e8d2c22d25003280c8ecf6fe6ed7e6d31083c1a8c'};
function prepare(c=R.loadConfig(CONFIG),{out=OUT}={}){if(c.trialId===P.PREVIOUS)throw Error('El Planner necesita una identidad de ensayo nueva, sin adoptar pendientes de PR41.');return R.prepare(c,{out,ms:c.createdAtMs,profile:'planner-v1'});}
function gate(action,release,env,version){
 if(action==='rollback'&&require('./storage-trial-ops.cjs').closedRelease().plan.historicalReadOnly)throw Error('Historical vulnerable rollback retired; approve a patched closed baseline first.');
 if(version.split('.')[0]!=='22'||env.FULLHOUSE_AUTHORIZE_CONNECTED_PLANNER!=='fullhouse-staging:'+action||env.FULLHOUSE_APPROVED_CONNECTED_PLAN!==release.plan.planHash||release.plan.profile!=='planner-v1')throw Error('Faltan Node22, consentimiento por acción y plan específico.');
 g.closed(undefined,undefined,env);if(env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1')throw Error('Entorno de proceso inseguro.');
 if(['deploy','rollback'].includes(action)&&env.FULLHOUSE_APPROVED_CONNECTED_RELEASE!==(action==='deploy'?release.plan.releaseHash:old.closedRelease().plan.releaseHash))throw Error('Falta autorización de la release completa.');
}
async function act(action,release,{env=process.env,version=process.versions.node,execute=(a,o)=>execFileSync('gcloud',a,o),operator=old.operator,portsFor=old.portsFor,inspect=O.inspect,fetcher=fetch}={}){
 if(!['preflight','transition','deploy','inspect','open-read','open-write','pause','close','rollback','verify-closed'].includes(action))throw Error('Acción no disponible.');
 gate(action,release,env,version);if(!['pause','close','inspect','rollback','verify-closed'].includes(action))R.configCheck(release.config);
 const {token,opts}=operator(env,execute);let ports;
 const closed=()=>old.closedRelease(),observed=()=>inspect(token,release,fetcher);
 async function before(){const r=await inspect(token,closed(),fetcher);if(!r.verified||Object.keys(CLOSED).some(k=>r[k]!==CLOSED[k]))throw Error('La identidad cerrada actual difiere de PR41; inspeccionar sin repetir el deploy.');return r;}
 try{
  if(action==='verify-closed'){const r=await inspect(token,closed(),fetcher);return {status:r.verified?'closed-release-verified':'blocked',...r};}
  ports=portsFor(token);
  if(action==='preflight'){await before();const state=await P.inspect(ports.db,release.config);return {status:state.canStart?'existing-data-preserved-awaiting-transition':'manual-capacity-review-required',...state,planHash:release.plan.planHash};}
  if(action==='transition'){await before();return await P.transition(ports.db,release.config,env.FULLHOUSE_APPROVED_CONNECTED_STATE);}
  if(action==='inspect')return {status:'planner-observed',planHash:release.plan.planHash,releaseHash:release.plan.releaseHash,controls:await C.state(ports.db,release.config),...await observed()};
  if(['pause','close'].includes(action))return await C.transition(ports.db,release.config,action);
  if(action==='deploy'||action==='rollback'){
   const state=await C.state(ports.db,release.config);if(state.enabled||state.writesEnabled||state.accounts.some(a=>a.enabled))throw Error('Primero confirmar controles cerrados.');
   if(action==='deploy')await before();else if(!(await observed()).verified)throw Error('No se reemplazará una release desconocida.');
   const target=action==='deploy'?release:closed();execute(target.plan.args.filter(a=>a!=='--allow-unauthenticated'),{...opts,timeout:1200000,maxBuffer:8*1024*1024});
   const result=await inspect(token,target,fetcher);if(!result.verified)throw Error('Commit de despliegue incierto. Inspeccionar; no reintentar automáticamente.');return {status:action+'-verified',releaseHash:target.plan.releaseHash,...result};
  }
  if(!(await observed()).verified)throw Error('No se abrirá una release sin verificar.');return await C.transition(ports.db,release.config,action);
 }finally{await ports?.close();}
}
module.exports={CONFIG,OUT,CLOSED,prepare,gate,act};
if(require.main===module)(async()=>{
 const args=process.argv.slice(2);if(args.length>1)throw Error('Una sola acción fija.');const action=(args[0]||'--plan').replace(/^--/,'');
 if(action==='plan'&&!fs.existsSync(CONFIG))return console.log(JSON.stringify({mode:'PLAN_ONLY_NO_NETWORK',project:'fullhouse-staging',variant:'connected-planner-v1',defaultRemoteEnabled:false,defaultClientEnabled:false,config:'staging/connected-planner.local.json',previousTrial:P.PREVIOUS,authorization:'Independent plan, state and release approvals required. No account creation, reset or automatic import.'},null,2));
 const release=prepare();if(action==='plan')return console.log(JSON.stringify(release.plan,null,2));
 const result=await act(action,release);console.log(JSON.stringify({...result,planHash:release.plan.planHash,trialId:release.plan.trialId,expiresAtMs:release.plan.expiresAtMs},null,2));if(result.verified===false||result.canStart===false)process.exitCode=2;
})().catch(()=>{console.error('STOPPED: operación no confirmada. Conservar plan, pendientes y recursos; inspeccionar antes de reintentar. No hay borrado, rollback ni cambios IAM automáticos.');process.exitCode=2;});
