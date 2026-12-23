'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('./financial-staging-plan.cjs'),O=require('./financial-staging-observe.cjs'),C=require('./financial-staging-controls.cjs'),old=require('./storage-trial-ops.cjs'),H=require('./financial-staging-handoff.cjs'),R=require('./inspect-financial-staging-release.cjs');
const Recovery=require('./financial-checkout-recovery.cjs');
const RECOVERY=['inspect-checkout-recovery','retire-rejected-checkout'];
const ACTIONS=['inspect-controls','inspect-handoff','inspect-receipt','handoff','initialize','open-management','open-checkout','pause','close','describe-user','describe-webhook','deploy-user','deploy-webhook','inspect-user','inspect-webhook',...RECOVERY];
function gate(action,r,env=process.env,node=process.versions.node){
 if(!ACTIONS.includes(action)||!node.startsWith('22.')||env.FULLHOUSE_AUTHORIZE_FINANCIAL!==`fullhouse-staging:${action}`||env.FULLHOUSE_APPROVED_FINANCIAL_PLAN!==r.plan.planHash)throw Error('Faltan Node22, consentimiento independiente de la acción o hash completo.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP|STRIPE.*(?:KEY|SECRET|TOKEN)/.test(k)))throw Error('Entorno de credenciales/emulación/depuración inseguro.');
 if(['deploy-user','deploy-webhook'].includes(action)&&(env.FULLHOUSE_APPROVED_FINANCIAL_RELEASE!==r.plan.releaseHash||env.FULLHOUSE_AUTHORIZE_SECRET_MOUNTS!==(r.plan.variant==='trial'?r.plan.releaseHash:'none')))throw Error('Falta aprobación separada de release y versiones de secretos.');
 const requiresWindow=['initialize','handoff','open-management','open-checkout','retire-rejected-checkout'].includes(action)||action.startsWith('deploy-')&&r.plan.variant!=='closed';
 if(requiresWindow&&(Date.now()>=r.plan.expiresAtMs||Date.now()<r.plan.createdAtMs))throw Error('Ventana vencida; no reabrir. El cierre y las lecturas siguen disponibles.');
}
function assertNewUser(u,uid,c){const created=Date.parse(u?.metadata?.creationTime||'');if(u?.uid!==uid||u.disabled!==false||u.emailVerified!==true||!Array.isArray(u.providerData)||!u.providerData.some(p=>p.providerId==='password')||!Number.isFinite(created)||created<c.createdAtMs||created>Date.now()+60000)throw Error('Las cuentas de ensayo deben ser nuevas, verificadas y con metadata comprobable.');}
async function users(token,c){const{createRequire}=require('node:module'),req=createRequire(path.join(P.ROOT,'remote/package.json')),a=req('firebase-admin/app'),app=a.initializeApp({projectId:'fullhouse-staging',credential:{getAccessToken:async()=>({access_token:token,expires_in:600})}},'financial-trial-operator');try{for(const uid of c.testUIDs){const u=await req('firebase-admin/auth').getAuth(app).getUser(uid);assertNewUser(u,uid,c);}}finally{await a.deleteApp(app);}}
async function act(action,r,{env=process.env,node=process.versions.node,execute=(a,o)=>execFileSync('gcloud',a,o),operator=old.operator,portsFor=old.portsFor,describe=O.describe,inspect=O.inspect,checkUsers=users,fresh=()=>P.verifySaved(r.plan,r.privateConfig,{out:path.dirname(r.plan.artifact),legalSelection:r.legalSelection}),command=null,original=null,dirty=()=>execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:P.ROOT,encoding:'utf8'})}={}){
 const check=()=>{gate(action,r,env,node);if(dirty().trim())throw Error('Conservar cambios y publicar el commit antes de operaciones reales.');if(P.canonical(fresh().plan)!==P.canonical(r.plan))throw Error('Plan guardado cambió.');};
 const commandApproved=()=>{if(!command||env.FULLHOUSE_APPROVED_FINANCIAL_COMMAND!==P.hash(P.canonical(command)))throw Error('Comando privado, ID y hash de consentimiento requeridos.');};
 check();
 if(['inspect-handoff','inspect-receipt','handoff','initialize','open-management','open-checkout','pause','close',...RECOVERY].includes(action))commandApproved();
 const originalHash=original?Recovery.continuation(original,r):null;
 if((original||RECOVERY.includes(action))&&(!originalHash||originalHash!==env.FULLHOUSE_APPROVED_FINANCIAL_ORIGINAL_PLAN))throw Error('Falta el plan original de FIN-02 y su hash completo aprobado.');
 if(RECOVERY.includes(action))Recovery.validate(r,command,originalHash);
 if(['inspect-handoff','handoff'].includes(action))H.validate(r.privateConfig,command);
 if(action==='handoff'&&r.plan.variant!=='trial')throw Error('El relevo requiere plan del nuevo ensayo.');
 const {token,opts}=operator(env,execute),ports=portsFor(token);
 try{
  if(action==='inspect-checkout-recovery')return await Recovery.observe(ports.db,r,command,originalHash);
  if(action==='retire-rejected-checkout'){
   const prior=await Recovery.observe(ports.db,r,command,originalHash);
   if(prior.receiptConfirmed)return {...prior,verified:prior.originalOperationRetired};
   if(!prior.eligible||prior.stateHash!==command.expectedStateHash)throw Error('Conciliación no elegible.');
   const started=Date.now();
   for(const name of ['billingV1','billingWebhookV1']){
    const verified=await inspect(token,r,name);
    if(!R.complete(verified,name)||verified.releaseHash!==r.plan.releaseHash)
     throw Error('Ambas Functions deben ejecutar la corrección verificada antes de retirar el pendiente.');
   }
   check();
   if(Date.now()-started>120000)throw Error('Inspección de Functions vencida.');
   return await Recovery.retire(ports.db,r,command,originalHash);
  }
  if(action==='inspect-handoff')return await H.observe(ports.db,r.privateConfig,command);
  if(action==='inspect-receipt')return command.action==='handoff'?await H.observe(ports.db,r.privateConfig,command):await C.receipt(ports.db,r.privateConfig,command);
  if(action==='handoff'){
   const observed=await H.observe(ports.db,r.privateConfig,command);
   if(observed.receiptConfirmed)return {...observed,verified:observed.currentMatchesReceipt};
   if(!observed.eligible||observed.stateHash!==command.expectedStateHash)throw Error('Relevo no elegible.');
   await checkUsers(token,r.privateConfig);
   check();
   const result=await H.transition(ports.db,r.privateConfig,command);
   const after=await H.observe(ports.db,r.privateConfig,command);
   const verified=after.receiptConfirmed&&after.currentMatchesReceipt;
   return {...after,status:verified?result.status:'financial-handoff-requires-review',verified,writes:result.duplicate!==true};
  }
  const before=await C.inspect(ports.db,r.privateConfig);
  if(!before.stateVerifiable)throw Error('Control de otro ensayo; no sustituirlo.');
  if(action==='inspect-controls')return{status:'financial-controls-observed',...before,state:undefined};
  const name=action.endsWith('webhook')?'billingWebhookV1':'billingV1',def=r.plan.functions.find(x=>x.name===name);
  if(action.startsWith('describe-')){const f=await describe(token,name);return{status:'financial-target-described',function:name,present:f!==null,state:f?.state||'absent-confirmed',targetHash:O.stamp(f)};}
  if(action.startsWith('inspect-'))return{status:'financial-release-observed',...await inspect(token,r,name)};
  if(action.startsWith('deploy-')){
   if(!before.closed)throw Error('Cerrar controles financieros antes de desplegar.');
   const f=await describe(token,name);if(env.FULLHOUSE_APPROVED_FINANCIAL_TARGET!==O.stamp(f))throw Error('Falta aprobación del estado actual del recurso; no reemplazar una función distinta.');
   if(f&&(f.name!==`projects/fullhouse-staging/locations/us-central1/functions/${name}`||f.environment!=='GEN_2'||!['ACTIVE','FAILED'].includes(f.state)||f.serviceConfig?.serviceAccountEmail!==def.runtime||f.buildConfig?.serviceAccount!==require('./remote-staging-build-identity.cjs').BUILD_RESOURCE))throw Error('Identidad/estado previo no verificable. No borrar ni recuperar automáticamente.');
   check();execute(def.args,{...opts,timeout:1200000,maxBuffer:8*1024*1024});const observed=await inspect(token,r,name);
   const runtimeVerified=observed.verified||observed.checks?.length===7&&observed.checks.filter(x=>x.name!=='transport-invoker').every(x=>x.status==='verified');if(!runtimeVerified)throw Error('Deploy no confirmado; inspeccionar, sin reintentar.');
   const after=await C.inspect(ports.db,r.privateConfig);if(after.stateHash!==before.stateHash||after.protectedHash!==before.protectedHash)throw Error('Controles o cuentas protegidas cambiaron.');return{...observed,status:observed.verified?'financial-deploy-verified':'financial-deployed-awaiting-invoker-authorization',deploymentVerified:true,readyForActivation:observed.verified,requiresSeparateInvokerAuthorization:!observed.verified,controlsUnchanged:true,protectedUnchanged:true};
  }
  if(command.action!==action)throw Error('Comando privado, ID y hash de consentimiento requeridos.');
  const opening=['open-management','open-checkout'].includes(action),started=Date.now();
  if(opening){
   if(r.plan.variant!=='trial')throw Error('Variante cerrada.');
   for(const n of ['billingV1','billingWebhookV1']){
    const result=await inspect(token,r,n);
    if(!R.complete(result,n)||result.releaseHash!==r.plan.releaseHash)throw Error('No abrir endpoints no verificados.');
   }
  }
  if(action==='open-checkout')require('../billing/legal.cjs').approval(r.plan.settings.legal);
  if(action==='initialize')await checkUsers(token,r.privateConfig);
  check();
  const beforeWrite=()=>{
   gate(action,r,env,node);
   if(opening&&Date.now()-started>120000)throw Error('Inspección de apertura vencida.');
  };
  const result=await C.transition(ports.db,r.privateConfig,command,{expectedProtectedHash:before.protectedHash,beforeWrite,requireScope:true}),after=await C.inspect(ports.db,r.privateConfig);if(after.protectedHash!==before.protectedHash)throw Error('Cuentas protegidas cambiaron durante la operación.');const matchesReceipt=after.stateHash===result.stateHash;return{...result,status:matchesReceipt?result.status:'financial-receipt-recovered-current-state-differs',verified:matchesReceipt,currentStateHash:after.stateHash,currentEnabled:after.state[0]?.enabled??false,currentCheckoutEnabled:after.state[0]?.checkoutEnabled??false,currentManagementEnabled:after.state[0]?.managementEnabled??false,currentWebhookEnabled:after.state[0]?.webhookEnabled??false,protectedUnchanged:true};
 }catch{throw Error('STOPPED: operación no confirmada; puede existir un deploy/recibo. Conservar plan/ID y consultar antes de reintentar. Sin rollback, borrado o cambios IAM automáticos.');}finally{await ports.close();}
}
function options(args,allowed){
 if(args.length%2)throw Error('Cada opción requiere archivo explícito.');
 const result={};
 for(let i=0;i<args.length;i+=2){
  const key=args[i],value=args[i+1];
  if(!allowed.includes(key)||Object.hasOwn(result,key)||!value||value.startsWith('--'))throw Error('Opciones incompatibles.');
  result[key]=value;
 }
 return result;
}
function savedInputs(option){
 const read=file=>require('../commercial/legal-publication.cjs').privateJSON(require('./legal-publication-review.cjs').privatePath(file));
 const selection=()=>option['--selection']?require('../commercial/financial-legal-v3.cjs').selection(read(option['--selection'])):undefined;
 const planFile=option['--saved-plan'],configFile=option['--config'];
 if(!planFile||!configFile)throw Error('Indica --saved-plan y --config explícitos.');
 const fresh=()=>P.verifySaved(read(planFile),read(configFile),{out:path.dirname(path.resolve(planFile)),legalSelection:selection()});
 return {fresh,read};
}
async function main(args){
 const [verb,...flags]=args;
 if(!verb)return {mode:'PLAN_ONLY_NO_NETWORK',writes:false,requires:'Explicit --plan or --verify-saved. Operations require the saved plan.'};
 if(verb==='--plan'){
  const closed=flags.includes('--closed'),option=options(flags.filter(v=>v!=='--closed'),['--selection','--config','--out']);
  const read=file=>require('../commercial/legal-publication.cjs').privateJSON(require('./legal-publication-review.cjs').privatePath(file));
  const legalSelection=option['--selection']?require('../commercial/financial-legal-v3.cjs').selection(read(option['--selection'])):undefined;
  const out=option['--out']?require('./legal-publication-review.cjs').privatePath(option['--out'],true):path.join(P.ROOT,'dist-financial-staging'+(closed?'-closed':''));
  const r=P.prepare(option['--config']?read(option['--config']):P.load(),{out,variant:closed?'closed':'trial',legalSelection});
  return {mode:r.plan.mode,planHash:r.plan.planHash,releaseHash:r.plan.releaseHash,variant:r.plan.variant,legalReady:r.plan.legalReady,planFile:path.join(path.dirname(r.plan.artifact),'plan.private.json')};
 }
 const action=verb.slice(2);
 if(!verb.startsWith('--')||!(verb==='--verify-saved'||ACTIONS.includes(action)))throw Error('Acción fija requerida.');
 const option=options(flags,['--saved-plan','--config','--selection','--command','--original-plan']);
 const {fresh,read}=savedInputs(option),r=fresh();
 const original=option['--original-plan']?read(option['--original-plan']):null;
 if(verb==='--verify-saved')return {mode:'PLAN_ONLY_NO_NETWORK',verified:true,writes:false,planHash:r.plan.planHash,releaseHash:r.plan.releaseHash,variant:r.plan.variant,...(original?{originalPlanHash:Recovery.continuation(original,r),sameTrial:true}: {})};
 const command=option['--command']?read(option['--command']):null;
 return act(action,r,{command,fresh,original});
}
module.exports={ACTIONS,gate,act,users,assertNewUser,main};
if(require.main===module)main(process.argv.slice(2)).then(result=>{
 console.log(JSON.stringify(result,null,2));if(result.verified===false)process.exitCode=2;
}).catch(e=>{console.error(e.message);process.exitCode=2;});
