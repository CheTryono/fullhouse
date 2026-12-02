'use strict';
// Only --plan is implicit. No creation of accounts/resources, IAM or deletion.
const fs=require('node:fs'),{execFileSync}=require('node:child_process'),P=require('./premium-trial-plan.cjs'),R=require('./storage-trial-release.cjs'),C=require('./premium-trial-controls.cjs'),T=require('./storage-trial-controls.cjs'),O=require('./storage-trial-observe.cjs'),old=require('./storage-trial-ops.cjs'),g=require('./remote-staging-gcloud.cjs');
function gate(action,hash,env,version){if(version.split('.')[0]!=='22'||env.FULLHOUSE_AUTHORIZE_PREMIUM_TRIAL!=='fullhouse-staging:'+action||env[action==='inventory'?'FULLHOUSE_APPROVED_PREMIUM_INVENTORY':'FULLHOUSE_APPROVED_PREMIUM_PLAN']!==hash)throw Error('Faltan Node22 y consentimiento/hash independiente.');g.closed(undefined,undefined,env);if(env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1')throw Error('Entorno inseguro.');}
async function act(action,c,release,{env=process.env,version=process.versions.node,execute=(a,o)=>execFileSync('gcloud',a,o),operator=old.operator,portsFor=old.portsFor,inspect=O.inspect,clock=Date.now}={}){
 if(!['inventory','transition','deploy','inspect','grant','revoke','open-read','open-write','pause','close','rollback','verify-closed'].includes(action))throw Error('Acción no autorizada.');P.config(c);const ip=P.inventoryPlan(c);gate(action,action==='inventory'?ip.inventoryHash:release?.plan.planHash,env,version);
 if(action!=='inventory'&&release.plan.profile!=='premium-acceptance-v1')throw Error('Perfil incompatible.');
 if(['deploy','rollback'].includes(action)&&env.FULLHOUSE_APPROVED_PREMIUM_RELEASE!==(action==='deploy'?release.plan.releaseHash:old.closedRelease().plan.releaseHash))throw Error('Falta aprobar SHA256 de release.');
 if(['deploy','rollback'].includes(action)&&old.closedRelease().plan.historicalReadOnly)throw Error('Primero aprobar, publicar y fijar una nueva base cerrada corregida; la base histórica no se redespliega.');
 if(!['inventory','pause','close','revoke','rollback','verify-closed','inspect'].includes(action))R.configCheck(P.base(c),clock());
 const {token,opts}=operator(env,execute);let ports;const closed=()=>old.closedRelease();
 const before=async()=>{const r=await inspect(token,closed());if(!r.verified||Object.entries(P.CLOSED).some(([k,v])=>r[k]!==v))throw Error('La identidad cerrada difiere de PR43.');return r;};
 try{
  if(action==='verify-closed')return {status:'closed-release-observed',...await inspect(token,closed())};
  ports=portsFor(token);
  if(action==='inventory'){await before();return {kind:'premium-inventory-v1',inventoryHash:ip.inventoryHash,observedAtMs:clock(),...await C.inspect(ports.db,c,clock())};}
  if(action==='transition'){await before();if(clock()-release.plan.acceptance.inventoryObservedAtMs>15*60*1000)throw Error('Inventario obsoleto.');return await C.transition(ports.db,c,release.plan.acceptance.stateHash);}
  if(action==='revoke')return await C.grant(ports.db,c,true);
  if(['pause','close'].includes(action))return await T.transition(ports.db,c,action);
  if(action==='inspect')return {status:'planner-observed',releaseHash:release.plan.releaseHash,controls:await T.state(ports.db,c),...await inspect(token,release)};
  if(['deploy','rollback'].includes(action)){
   const state=await T.state(ports.db,c);if(state.enabled||state.writesEnabled||state.accounts.some(x=>x.enabled))throw Error('Primero cerrar controles.');
   if(action==='deploy')await before();else{await C.grantClosed(ports.db,c);if(!(await inspect(token,release)).verified)throw Error('No reemplazar una release desconocida.');}
   const target=action==='deploy'?release:closed();execute(target.plan.args.filter(a=>a!=='--allow-unauthenticated'),{...opts,timeout:1200000,maxBuffer:8*1024*1024});const result=await inspect(token,target);if(!result.verified)throw Error('Deploy incierto; inspeccionar, sin reintento ni eliminación.');return {status:action+'-verified',releaseHash:target.plan.releaseHash,...result};
  }
  if(!(await inspect(token,release)).verified)throw Error('Release no verificada; no abrir ni conceder grant.');
  if(action==='grant')return await C.grant(ports.db,c);
  return await T.transition(ports.db,c,action);
 }finally{await ports?.close();}
}
module.exports={gate,act};
if(require.main===module)(async()=>{
 const args=process.argv.slice(2);if(args.length>1)throw Error('Solo una acción fija.');const action=(args[0]||'--plan').replace(/^--/,'');
 if(action==='plan'&&!fs.existsSync(P.CONFIG))return console.log(JSON.stringify({mode:'PLAN_ONLY_NO_NETWORK',project:'fullhouse-staging',config:'staging/premium-trial.local.json',accounts:2,grant:'One staging-owner only after consent; third account outside allowlist is not created by this runner.',first:'Prepare private config, inspect inventory under independent read-only consent before accepting release plan.',defaultRemoteEnabled:false},null,2));
 const c=P.config(P.load(P.CONFIG));if(action==='plan'&&!fs.existsSync(P.INVENTORY))return console.log(JSON.stringify(P.inventoryPlan(c),null,2));
 const release=action==='inventory'?null:P.prepare(c,P.load(P.INVENTORY),{allowStale:action!=='plan'});
 if(action==='plan')return console.log(JSON.stringify(release.plan,null,2));const result=await act(action,c,release);
 if(action==='inventory'&&result.canStart){const raw=JSON.stringify(result,null,2)+'\n';if(fs.existsSync(P.INVENTORY)&&fs.readFileSync(P.INVENTORY,'utf8')!==raw)throw Error('Inventario previo conservado; revisar archivo antes de sustituirlo.');if(!fs.existsSync(P.INVENTORY))fs.writeFileSync(P.INVENTORY,raw,{mode:0o600,flag:'wx'});}
 console.log(JSON.stringify({...result,planHash:release?.plan.planHash,trialId:c.trialId,expiresAtMs:c.expiresAtMs},null,2));if(result.canStart===false||result.verified===false)process.exitCode=2;
})().catch(()=>{console.error('STOPPED: conservar inventario, plan, pendientes y datos. No reintentar operaciones inciertas, resetear cuotas ni modificar derechos ajenos.');process.exitCode=2;});
