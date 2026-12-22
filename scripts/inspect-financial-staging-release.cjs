'use strict';
// Independent READ-ONLY readback against an explicitly selected, pinned saved plan.
// Never calls prepare()/act(), discovers private paths, or authorizes recovery/deployment.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('./financial-staging-plan.cjs'),O=require('./financial-staging-observe.cjs'),G=require('../commercial/legal-publication.cjs'),C=require('./legal-publication-review.cjs');
const EXPECTED=Object.freeze({base:'f9831804d73058841705188fea27c3400b66c3a0',planHash:'e80e8acfc67ef5892760433882d430fdcefb428ce93909e79d30e02b6ac536da',releaseHash:'6ae86475729de91b6c60e5f0d3ed82e840547e40e76ee749e8a208ea67b5c3f9'});
const CLOSED=Object.freeze({base:EXPECTED.base,planHash:'064525957643e005a67dab4dee6171ff0cc19d008d73f4ce6f37de0d8a398065',releaseHash:'fbbed741bce5d1fcb76f4e801bc570d6f1591ceb40dc1c2c1fa9badc7cd7812f',variant:'closed'});
const PLANS=Object.freeze([Object.freeze({...EXPECTED,variant:'trial'}),CLOSED]);
const OBSERVER='scripts/financial-staging-observe.cjs',RUNNER='scripts/inspect-financial-staging-release.cjs',NAMES=['billingV1','billingWebhookV1'],CHECKS=['function-build','runtime-secrets','single-ready-revision','run-capacity-env','source-bytes','image-provenance','transport-invoker'];
function freeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}
function validatePlan(plan,expected){
 // Optional anchors are for synthetic unit fixtures only; the CLI exposes no override.
 expected=expected||PLANS.find(p=>p.planHash===plan?.planHash);
 const {planHash,...body}=plan||{};
 if(!expected||planHash!==expected.planHash||plan?.releaseHash!==expected.releaseHash||P.hash(P.canonical(body))!==planHash||plan.version!==1||plan.mode!=='PLAN_ONLY_NO_NETWORK'||plan.variant!==(expected.variant||'trial')||plan.project!=='fullhouse-staging'||plan.region!=='us-central1'||plan.commit!==expected.base||!plan.sourceHashes||!plan.files||!Number.isSafeInteger(plan.createdAtMs)||!Number.isSafeInteger(plan.expiresAtMs)||plan.expiresAtMs<=plan.createdAtMs||plan.expiresAtMs-plan.createdAtMs>48*3600000||P.canonical(plan.functions?.map(f=>f.name).sort())!==P.canonical([...NAMES].sort()))throw Error('Plan guardado ajeno o alterado.');
 if(P.hash(P.canonical({files:plan.files,settings:plan.settings,config:plan.config,env:plan.env,sources:plan.sourceHashes,commit:plan.commit}))!==plan.releaseHash)throw Error('Release original no verificable.');
 if(plan.variant==='closed'&&(plan.settings?.enabled!==false||plan.settings?.clientEnabled!==false||plan.config?.secretMountAuthorized!==false||!Array.isArray(plan.config?.testUIDs)||plan.config.testUIDs.length||!plan.secretVersions||Object.keys(plan.secretVersions).length||plan.functions.some(f=>!Array.isArray(f.secrets)||f.secrets.length||!f.args?.includes('--clear-secrets')||f.args.some(a=>a.startsWith('--set-secrets=')))))throw Error('El plan cerrado debe conservar servicios deshabilitados y secretos desmontados.');
 return freeze(plan);
}
function targets(name){if(name===undefined)return [...NAMES];if(!NAMES.includes(name))throw Error('Función financiera no admitida.');return[name];}
function sourceBinding(plan,current=P.sourceHashes(),names=NAMES){
 if(!Array.isArray(names)||!names.length||names.some(n=>!NAMES.includes(n))||new Set(names).size!==names.length)throw Error('Selección de lectura incompatible.');
 const before=plan.sourceHashes,changed=Object.keys(before).filter(k=>current[k]!==before[k]),added=Object.keys(current).filter(k=>!Object.hasOwn(before,k));
 if(changed.length!==1||changed[0]!==OBSERVER||added.length!==1||added[0]!==RUNNER)throw Error('Delta de fuentes ajeno a la corrección del inspector.');
 const descriptor={format:'aldante-financial-readback-tool',version:2,project:'fullhouse-staging',base:EXPECTED.base,savedPlanHash:plan.planHash,savedReleaseHash:plan.releaseHash,variant:plan.variant,functions:[...names].sort(),sourceHashes:current,changedSources:changed,addedSources:added};
 return {toolHash:P.hash(P.canonical(descriptor)),observerHash:current[OBSERVER],changedSources:changed,addedSources:added};
}
function context(file,functionName){
 const names=targets(functionName),saved=C.privatePath(file),bytes=fs.readFileSync(saved),plan=validatePlan(G.privateJSON(saved));
 const original=execFileSync('git',['show',EXPECTED.base+':'+OBSERVER],{cwd:P.ROOT,stdio:['ignore','pipe','pipe'],maxBuffer:1024*1024});
 if(P.hash(original)!==plan.sourceHashes[OBSERVER])throw Error('Observador base distinto del plan aprobado.');
 return {saved,plan,binding:sourceBinding(plan,P.sourceHashes(),names),originalFileHash:P.hash(bytes)};
}
function gate(binding,env=process.env,node=process.versions.node){
 if(!node.startsWith('22.')||env.ALDANTE_AUTHORIZE_FINANCIAL_READBACK!=='fullhouse-staging'||env.ALDANTE_APPROVED_FINANCIAL_READBACK!==binding.toolHash)throw Error('Faltan Node22 y consentimiento independiente del nuevo inspector de solo lectura.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP|STRIPE.*(?:KEY|SECRET|TOKEN)/.test(k)))throw Error('Entorno de credenciales/depuración no admitido.');
}
function complete(result,name){return result?.function===name&&result.verified===true&&Array.isArray(result.checks)&&result.checks.length===7&&new Set(result.checks.map(x=>x.name)).size===7&&CHECKS.every(n=>result.checks.some(x=>x.name===n&&x.status==='verified'));}
async function readback(file,{functionName,env=process.env,node=process.versions.node,prepare=context,dirty=()=>execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:P.ROOT,encoding:'utf8'}),operator=require('./storage-trial-ops.cjs').operator,execute=(args,opts)=>execFileSync('gcloud',args,opts),inspect=O.inspect,fetcher=fetch}={}){
 const names=targets(functionName),c=prepare(file,functionName);gate(c.binding,env,node);if(dirty().trim())throw Error('Conservar cambios y publicar el commit antes de leer servicios reales.');
 const {token}=operator(env,execute),observations=[];
 const getOnly=(url,opts)=>{if(opts?.method!=='GET')throw Error('Solo GET de metadata y fuente aprobada.');return fetcher(url,opts);};
 for(const name of names){try{const result=await inspect(token,{plan:c.plan},name,getOnly),releaseMatches=result?.releaseHash===c.plan.releaseHash;observations.push({function:name,verified:releaseMatches&&complete(result,name),releaseMatches,checks:CHECKS.map(n=>({name:n,status:result?.checks?.find(x=>x.name===n)?.status==='verified'?'verified':'blocked'}))});}catch{observations.push({function:name,verified:false,status:'unknown-read-failed'});}}
 const after=prepare(file,functionName);if(after.originalFileHash!==c.originalFileHash||after.binding.toolHash!==c.binding.toolHash)throw Error('Plan o herramienta cambió durante la lectura; resultado no confirmado.');
 const verified=observations.length===names.length&&observations.every(x=>x.verified);
 return{status:verified?'financial-saved-release-readback-verified':'financial-saved-release-readback-blocked',verified,writes:false,planUnchanged:true,toolHash:c.binding.toolHash,savedPlanHash:c.plan.planHash,savedReleaseHash:c.plan.releaseHash,variant:c.plan.variant,functions:names,observations,window:Date.now()>=c.plan.expiresAtMs?'expired':Date.now()<c.plan.createdAtMs?'not-started':'within-original-window',windowExtended:false,activationAuthorized:false,closurePerformed:false};
}
async function run(args){
 if(!args.length)return{mode:'PLAN_ONLY_NO_NETWORK',writes:false,allowedPlans:PLANS,requires:'Explicit saved private plan and optional --function; new independent read-only tool consent per selection. No discovery, regeneration, writes or closure.'};
 if(![3,5].includes(args.length)||!['--plan','--run'].includes(args[0])||args[1]!=='--saved-plan'||args.length===5&&args[3]!=='--function')throw Error('Solo --plan/--run --saved-plan ARCHIVO_PRIVADO [--function NOMBRE]; sin acciones libres.');
 const functionName=args.length===5?args[4]:undefined;targets(functionName);
 if(args[0]==='--run')return readback(args[2],{functionName});const c=context(args[2],functionName);return{mode:'PLAN_ONLY_NO_NETWORK',...c.binding,savedPlanHash:c.plan.planHash,savedReleaseHash:c.plan.releaseHash,variant:c.plan.variant,functions:targets(functionName),writes:false,network:false,requiresIndependentReadAuthorization:true};
}
module.exports={EXPECTED,CLOSED,PLANS,targets,validatePlan,sourceBinding,gate,complete,context,readback,run};
if(require.main===module)run(process.argv.slice(2)).then(r=>{console.log(JSON.stringify(r,null,2));if(r.verified===false)process.exitCode=2;}).catch(()=>{console.error('Inspección de solo lectura detenida. Conservar plan/ventana/evidencia; no reintentar operaciones ni exponer datos privados.');process.exitCode=2;});
