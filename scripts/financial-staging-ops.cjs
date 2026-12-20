'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('./financial-staging-plan.cjs'),O=require('./financial-staging-observe.cjs'),C=require('./financial-staging-controls.cjs'),old=require('./storage-trial-ops.cjs');
const ACTIONS=['inspect-controls','initialize','open-management','open-checkout','pause','close','describe-user','describe-webhook','deploy-user','deploy-webhook','inspect-user','inspect-webhook'];
function gate(action,r,env=process.env,node=process.versions.node){
 if(!ACTIONS.includes(action)||!node.startsWith('22.')||env.FULLHOUSE_AUTHORIZE_FINANCIAL!==`fullhouse-staging:${action}`||env.FULLHOUSE_APPROVED_FINANCIAL_PLAN!==r.plan.planHash)throw Error('Faltan Node22, consentimiento independiente de la acción o hash completo.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP|STRIPE.*(?:KEY|SECRET|TOKEN)/.test(k)))throw Error('Entorno de credenciales/emulación/depuración inseguro.');
 if(['deploy-user','deploy-webhook'].includes(action)&&(env.FULLHOUSE_APPROVED_FINANCIAL_RELEASE!==r.plan.releaseHash||env.FULLHOUSE_AUTHORIZE_SECRET_MOUNTS!==(r.plan.variant==='trial'?r.plan.releaseHash:'none')))throw Error('Falta aprobación separada de release y versiones de secretos.');
 if(['initialize','open-management','open-checkout','deploy-user','deploy-webhook'].includes(action)&&(Date.now()>r.plan.expiresAtMs||Date.now()<r.plan.createdAtMs))throw Error('Ventana vencida; no reabrir. El cierre y las lecturas siguen disponibles.');
}
function assertNewUser(u,uid,c){const created=Date.parse(u?.metadata?.creationTime||'');if(u?.uid!==uid||u.disabled!==false||u.emailVerified!==true||!Array.isArray(u.providerData)||!u.providerData.some(p=>p.providerId==='password')||!Number.isFinite(created)||created<c.createdAtMs||created>Date.now()+60000)throw Error('Las cuentas de ensayo deben ser nuevas, verificadas y con metadata comprobable.');}
async function users(token,c){const{createRequire}=require('node:module'),req=createRequire(path.join(P.ROOT,'remote/package.json')),a=req('firebase-admin/app'),app=a.initializeApp({projectId:'fullhouse-staging',credential:{getAccessToken:async()=>({access_token:token,expires_in:600})}},'financial-trial-operator');try{for(const uid of c.testUIDs){const u=await req('firebase-admin/auth').getAuth(app).getUser(uid);assertNewUser(u,uid,c);}}finally{await a.deleteApp(app);}}
async function act(action,r,{env=process.env,node=process.versions.node,execute=(a,o)=>execFileSync('gcloud',a,o),operator=old.operator,portsFor=old.portsFor,describe=O.describe,inspect=O.inspect,checkUsers=users,fresh=()=>P.prepare(r.privateConfig,{out:path.dirname(r.plan.artifact),variant:r.plan.variant,legalSelection:r.legalSelection}),command=null,dirty=()=>execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:P.ROOT,encoding:'utf8'})}={}){
 gate(action,r,env,node);if(dirty().trim())throw Error('Conservar cambios y publicar el commit antes de operaciones reales.');if(P.canonical(fresh().plan)!==P.canonical(r.plan))throw Error('Fuentes, commit o plan cambiados. Generar y aprobar planes nuevos.');
 const {token,opts}=operator(env,execute),ports=portsFor(token);
 try{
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
   execute(def.args,{...opts,timeout:1200000,maxBuffer:8*1024*1024});const observed=await inspect(token,r,name);
   const runtimeVerified=observed.verified||observed.checks?.length===7&&observed.checks.filter(x=>x.name!=='transport-invoker').every(x=>x.status==='verified');if(!runtimeVerified)throw Error('Deploy no confirmado; inspeccionar, sin reintentar.');
   const after=await C.inspect(ports.db,r.privateConfig);if(after.stateHash!==before.stateHash||after.protectedHash!==before.protectedHash)throw Error('Controles o cuentas protegidas cambiaron.');return{...observed,status:observed.verified?'financial-deploy-verified':'financial-deployed-awaiting-invoker-authorization',deploymentVerified:true,readyForActivation:observed.verified,requiresSeparateInvokerAuthorization:!observed.verified,controlsUnchanged:true,protectedUnchanged:true};
  }
  if(!command||env.FULLHOUSE_APPROVED_FINANCIAL_COMMAND!==P.hash(P.canonical(command))||command.action!==action)throw Error('Comando privado, ID y hash de consentimiento requeridos.');
  if(['open-management','open-checkout'].includes(action)){for(const n of ['billingV1','billingWebhookV1'])if(!(await inspect(token,r,n)).verified)throw Error('No abrir endpoints no verificados.');if(r.plan.variant!=='trial')throw Error('Variante cerrada.');}
  if(action==='open-checkout')require('../billing/legal.cjs').approval(r.plan.settings.legal);
  if(action==='initialize')await checkUsers(token,r.privateConfig);
  const result=await C.transition(ports.db,r.privateConfig,command),after=await C.inspect(ports.db,r.privateConfig);if(after.protectedHash!==before.protectedHash)throw Error('Cuentas protegidas cambiaron durante la operación.');const matchesReceipt=after.stateHash===result.stateHash;return{...result,status:matchesReceipt?result.status:'financial-receipt-recovered-current-state-differs',verified:matchesReceipt,currentStateHash:after.stateHash,currentEnabled:after.state[0]?.enabled??false,currentCheckoutEnabled:after.state[0]?.checkoutEnabled??false,currentManagementEnabled:after.state[0]?.managementEnabled??false,currentWebhookEnabled:after.state[0]?.webhookEnabled??false,protectedUnchanged:true};
 }catch{throw Error('STOPPED: operación no confirmada; puede existir un deploy/recibo. Conservar plan/ID y consultar antes de reintentar. Sin rollback, borrado o cambios IAM automáticos.');}finally{await ports.close();}
}
module.exports={ACTIONS,gate,act,users,assertNewUser};
if(require.main===module)(async()=>{
 const args=process.argv.slice(2);let legalSelection;const selectionAt=args.indexOf('--selection');if(selectionAt!==-1){if(!args[selectionAt+1])throw Error('Selección privada requerida.');legalSelection=require('../commercial/financial-legal-v3.cjs').selection(require('../commercial/legal-publication.cjs').privateJSON(require('./legal-publication-review.cjs').privatePath(args[selectionAt+1])));args.splice(selectionAt,2);}if(args.length>2||args[1]&&args[1]!=='--closed')throw Error('Acción fija y --closed opcional; sin argumentos libres.');
 const file=P.CONFIG;if(!fs.existsSync(file)&&(!args.length||args[0]==='--plan'))return console.log(JSON.stringify({mode:'PLAN_ONLY_NO_NETWORK',configured:false,requires:'billing/financial-staging.local.json; solo identificadores/versiones, no secretos',defaultsClosed:true}));
 const r=P.prepare(P.load(),{out:path.join(P.ROOT,'dist-financial-staging'+(args[1]?'-closed':'')),variant:args[1]?'closed':'trial',legalSelection});
 if(!args.length||args[0]==='--plan')return console.log(JSON.stringify({mode:r.plan.mode,planHash:r.plan.planHash,releaseHash:r.plan.releaseHash,variant:r.plan.variant,legalReady:r.plan.legalReady,planFile:path.join(path.dirname(r.plan.artifact),'plan.private.json')}));
 const action=args[0].replace(/^--/,'');if(!ACTIONS.includes(action))throw Error('Acción desconocida.');let command=null;const commandFile=path.join(P.ROOT,'billing/financial-command.local.json');if(fs.existsSync(commandFile)){const st=fs.lstatSync(commandFile);if(!st.isFile()||st.isSymbolicLink()||st.size>2048)throw Error('Comando incompatible.');command=JSON.parse(fs.readFileSync(commandFile,'utf8'));}
 const result=await act(action,r,{command});console.log(JSON.stringify(result,null,2));if(result.verified===false)process.exitCode=2;
})().catch(e=>{console.error(e.message);process.exitCode=2;});
