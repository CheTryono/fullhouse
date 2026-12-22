'use strict';
// Independent READ-ONLY readback against the saved approved plan. Never calls prepare()/act().
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('./financial-staging-plan.cjs'),O=require('./financial-staging-observe.cjs'),G=require('../commercial/legal-publication.cjs'),C=require('./legal-publication-review.cjs');
const EXPECTED=Object.freeze({base:'f9831804d73058841705188fea27c3400b66c3a0',planHash:'e80e8acfc67ef5892760433882d430fdcefb428ce93909e79d30e02b6ac536da',releaseHash:'6ae86475729de91b6c60e5f0d3ed82e840547e40e76ee749e8a208ea67b5c3f9'});
const OBSERVER='scripts/financial-staging-observe.cjs',RUNNER='scripts/inspect-financial-staging-release.cjs',NAMES=['billingV1','billingWebhookV1'],CHECKS=['function-build','runtime-secrets','single-ready-revision','run-capacity-env','source-bytes','image-provenance','transport-invoker'];
function freeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}
function validatePlan(plan,expected=EXPECTED){
 const {planHash,...body}=plan||{};
 if(planHash!==expected.planHash||plan?.releaseHash!==expected.releaseHash||P.hash(P.canonical(body))!==planHash||plan.version!==1||plan.mode!=='PLAN_ONLY_NO_NETWORK'||plan.variant!=='trial'||plan.project!=='fullhouse-staging'||plan.region!=='us-central1'||!/^[a-f0-9]{40}$/.test(plan.commit||'')||!plan.sourceHashes||!plan.files||!Number.isSafeInteger(plan.createdAtMs)||!Number.isSafeInteger(plan.expiresAtMs)||plan.expiresAtMs<=plan.createdAtMs||plan.expiresAtMs-plan.createdAtMs>48*3600000||P.canonical(plan.functions?.map(f=>f.name).sort())!==P.canonical([...NAMES].sort()))throw Error('Plan guardado ajeno o alterado.');
 if(P.hash(P.canonical({files:plan.files,settings:plan.settings,config:plan.config,env:plan.env,sources:plan.sourceHashes,commit:plan.commit}))!==plan.releaseHash)throw Error('Release original no verificable.');
 return freeze(plan);
}
function sourceBinding(plan,current=P.sourceHashes()){
 const before=plan.sourceHashes,changed=Object.keys(before).filter(k=>current[k]!==before[k]),added=Object.keys(current).filter(k=>!Object.hasOwn(before,k));
 if(changed.length!==1||changed[0]!==OBSERVER||added.length!==1||added[0]!==RUNNER)throw Error('Delta de fuentes ajeno a la corrección del inspector.');
 const descriptor={format:'aldante-financial-readback-tool',version:1,project:'fullhouse-staging',base:EXPECTED.base,originalPlanHash:plan.planHash,originalReleaseHash:plan.releaseHash,sourceHashes:current,changedSources:changed,addedSources:added};
 return {toolHash:P.hash(P.canonical(descriptor)),observerHash:current[OBSERVER],changedSources:changed,addedSources:added};
}
function context(file){
 const saved=C.privatePath(file),bytes=fs.readFileSync(saved),plan=validatePlan(G.privateJSON(saved));
 const original=execFileSync('git',['show',EXPECTED.base+':'+OBSERVER],{cwd:P.ROOT,stdio:['ignore','pipe','pipe'],maxBuffer:1024*1024});
 if(P.hash(original)!==plan.sourceHashes[OBSERVER])throw Error('Observador base distinto del plan aprobado.');
 return {saved,plan,binding:sourceBinding(plan),originalFileHash:P.hash(bytes)};
}
function gate(binding,env=process.env,node=process.versions.node){
 if(!node.startsWith('22.')||env.ALDANTE_AUTHORIZE_FINANCIAL_READBACK!=='fullhouse-staging'||env.ALDANTE_APPROVED_FINANCIAL_READBACK!==binding.toolHash)throw Error('Faltan Node22 y consentimiento independiente del nuevo inspector de solo lectura.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP|STRIPE.*(?:KEY|SECRET|TOKEN)/.test(k)))throw Error('Entorno de credenciales/depuración no admitido.');
}
function complete(result,name){return result?.function===name&&result.verified===true&&Array.isArray(result.checks)&&result.checks.length===7&&new Set(result.checks.map(x=>x.name)).size===7&&CHECKS.every(n=>result.checks.some(x=>x.name===n&&x.status==='verified'));}
async function readback(file,{env=process.env,node=process.versions.node,prepare=context,dirty=()=>execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:P.ROOT,encoding:'utf8'}),operator=require('./storage-trial-ops.cjs').operator,execute=(args,opts)=>execFileSync('gcloud',args,opts),inspect=O.inspect,fetcher=fetch}={}){
 const c=prepare(file);gate(c.binding,env,node);if(dirty().trim())throw Error('Conservar cambios y publicar el commit antes de leer servicios reales.');
 const {token}=operator(env,execute),observations=[];
 const getOnly=(url,opts)=>{if(opts?.method!=='GET')throw Error('Solo GET de metadata y fuente aprobada.');return fetcher(url,opts);};
 for(const name of NAMES){try{const result=await inspect(token,{plan:c.plan},name,getOnly);observations.push({function:name,verified:complete(result,name),checks:CHECKS.map(n=>({name:n,status:result?.checks?.find(x=>x.name===n)?.status==='verified'?'verified':'blocked'}))});}catch{observations.push({function:name,verified:false,status:'unknown-read-failed'});}}
 const after=prepare(file);if(after.originalFileHash!==c.originalFileHash||after.binding.toolHash!==c.binding.toolHash)throw Error('Plan o herramienta cambió durante la lectura; resultado no confirmado.');
 const verified=observations.length===2&&observations.every(x=>x.verified);
 return{status:verified?'financial-saved-release-readback-verified':'financial-saved-release-readback-blocked',verified,writes:false,planUnchanged:true,toolHash:c.binding.toolHash,originalPlanHash:c.plan.planHash,originalReleaseHash:c.plan.releaseHash,observations,window:Date.now()>c.plan.expiresAtMs?'expired':Date.now()<c.plan.createdAtMs?'not-started':'within-original-window',windowExtended:false,activationAuthorized:false,closurePerformed:false};
}
async function run(args){
 if(!args.length)return{mode:'PLAN_ONLY_NO_NETWORK',writes:false,expectedPlanHash:EXPECTED.planHash,expectedReleaseHash:EXPECTED.releaseHash,requires:'Explicit saved private plan; new read-only tool consent. No configuration discovery, plan regeneration, writes or closure.'};
 if(args.length!==3||!['--plan','--run'].includes(args[0])||args[1]!=='--saved-plan')throw Error('Solo --plan/--run --saved-plan ARCHIVO_PRIVADO; sin acciones libres.');
 if(args[0]==='--run')return readback(args[2]);const c=context(args[2]);return{mode:'PLAN_ONLY_NO_NETWORK',...c.binding,originalPlanHash:c.plan.planHash,originalReleaseHash:c.plan.releaseHash,writes:false,network:false,requiresIndependentReadAuthorization:true};
}
module.exports={EXPECTED,validatePlan,sourceBinding,gate,complete,context,readback,run};
if(require.main===module)run(process.argv.slice(2)).then(r=>{console.log(JSON.stringify(r,null,2));if(r.verified===false)process.exitCode=2;}).catch(()=>{console.error('Inspección de solo lectura detenida. Conservar plan/ventana/evidencia; no reintentar operaciones ni exponer datos privados.');process.exitCode=2;});
