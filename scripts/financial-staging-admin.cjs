'use strict';
// Independent administration of the SAVED trial. No prepare(), deploy, Stripe or direct field updates.
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const P=require('./financial-staging-plan.cjs'),C=require('./financial-staging-controls.cjs'),OPS=require('./financial-staging-ops.cjs'),R=require('./inspect-financial-staging-release.cjs'),O=require('./financial-staging-observe.cjs'),G=require('../commercial/legal-publication.cjs'),PRIVATE=require('./legal-publication-review.cjs'),OLD=require('./storage-trial-ops.cjs');
const SELF='scripts/financial-staging-admin.cjs',OBSERVER='scripts/financial-staging-observe.cjs',READER='scripts/inspect-financial-staging-release.cjs';
const PINS=Object.freeze({[OBSERVER]:'4427c69ac77f1c1e1125a0a41d0d2e71f54994f36a3e9aee2ae0f05d887cef75',[READER]:'b5cf0113366c7eca1c91232d122a59f47ac8abf1f9a7d37dc771ab3bb8c4775a'});
const ACTIONS=['open-management','open-checkout','pause','close'],SERVICES=['billingV1','billingWebhookV1'],MAX_INSPECTION_AGE_MS=120000;
const EFFECTS=Object.freeze({'open-management':'Habilita gestión, procesamiento webhook y acceso financiero de FIN-1/FIN-2. Checkout queda cerrado.','open-checkout':'Habilita Checkout, gestión, procesamiento webhook y acceso financiero de FIN-1/FIN-2.','pause':'Detiene solo Checkout; conserva gestión, webhook y accesos ya habilitados. No es cierre total.','close':'Deshabilita Checkout, gestión, procesamiento webhook y acceso financiero de FIN-1/FIN-2. Conserva datos, cuotas y recibos.'});
const hash=v=>P.hash(P.canonical(v)),same=(a,b)=>P.canonical(a)===P.canonical(b),hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v),fail=message=>{throw Error(message);};
function exact(v,keys){if(!v||Array.isArray(v)||Object.keys(v).sort().join(',')!==[...keys].sort().join(','))fail('Campos administrativos incompatibles.');}
function freeze(v){if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
function binding(plan,current=P.sourceHashes()){
 const changed=Object.keys(plan.sourceHashes).filter(k=>plan.sourceHashes[k]!==current[k]),added=Object.keys(current).filter(k=>!Object.hasOwn(plan.sourceHashes,k)).sort();
 if(!same(changed,[OBSERVER])||!same(added,[READER,SELF].sort())||Object.entries(PINS).some(([k,v])=>current[k]!==v)||plan.sourceHashes[OBSERVER]!=='3e66832469d3c0ca5cff8b888e7d0038e3ccf676ea34b87d055cf9036813e638')fail('Delta de herramienta o inspector distinto del revisado.');
 return{toolHash:hash({format:'aldante-financial-admin-tool',version:1,project:'fullhouse-staging',originalPlanHash:plan.planHash,originalReleaseHash:plan.releaseHash,originalConfigHash:plan.configHash,sourceHashes:current,changed,added}),changedSources:changed,addedSources:added};
}
function validateConfig(c,p){P.configCheck(c);if(hash(c)!==p.configHash||c.trialId!==p.trialId||c.createdAtMs!==p.createdAtMs||c.expiresAtMs!==p.expiresAtMs||!same(c.testUIDs,p.config.testUIDs)||!same(c.protectedUIDs,p.protectedUIDs)||!same(c.secretVersions,p.secretVersions)||c.stripeAccountId!==p.settings.stripeAccountId)fail('Configuración original distinta del plan guardado.');return freeze(c);}
function context(planFile,configFile){
 const savedPlan=PRIVATE.privatePath(planFile),savedConfig=PRIVATE.privatePath(configFile),plan=R.validatePlan(G.privateJSON(savedPlan)),c=validateConfig(G.privateJSON(savedConfig),plan);
 return{r:{plan,privateConfig:c},binding:binding(plan),fileHashes:[P.hash(fs.readFileSync(savedPlan)),P.hash(fs.readFileSync(savedConfig))]};
}
function unchanged(before,after){if(!same(before.fileHashes,after.fileHashes)||before.binding.toolHash!==after.binding.toolHash||before.r.plan.planHash!==after.r.plan.planHash||hash(before.r.privateConfig)!==hash(after.r.privateConfig))fail('Plan, configuración o herramienta cambiados; conservar evidencias.');}
function windowCheck(ctx,action,now=Date.now()){
 if(!Number.isSafeInteger(now))fail('Reloj no verificable.');if(action.startsWith('open-')&&(now<ctx.r.plan.createdAtMs||now>=ctx.r.plan.expiresAtMs))fail('Apertura fuera de la ventana original.');
}
function consent(ctx,action,envelope,env=process.env,node=process.versions.node){
 if(!node.startsWith('22.')||env.ALDANTE_AUTHORIZE_FINANCIAL_ADMIN!=='fullhouse-staging:'+action||env.ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL!==ctx.binding.toolHash)fail('Falta consentimiento independiente para esta operación/herramienta.');
 if(envelope&&(env.ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE!==envelope.snapshot.stateHash||env.ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND!==envelope.commandHash))fail('Faltan hashes completos de estado y comando.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP|STRIPE.*(?:KEY|SECRET|TOKEN)/.test(k)))fail('Entorno de credenciales/depuración no admitido.');
}
function dataPaths(c){return['privateBeta/control',...c.testUIDs.map(u=>'privateBetaMembers/'+u),...c.testUIDs.map(u=>'privateBetaUsage/'+u)];}
function statePaths(c){return[...C.keys(c),...dataPaths(c),...C.protectedPaths(c)];}
const value=s=>s.exists?s.data():null;
function snapshotFrom(ctx,rows,now=Date.now()){
 const c=ctx.r.privateConfig,financial=rows.slice(0,3),data=rows.slice(3,8),protectedRows=rows.slice(8),root=financial[0],members=data.slice(1,3),b=data[0];
 const financialScope=!!root&&root.version===1&&root.mode==='test'&&root.trialId===c.trialId&&root.scopeHash===hash(c.testUIDs)&&['enabled','checkoutEnabled','managementEnabled','webhookEnabled'].every(k=>typeof root[k]==='boolean')&&financial.slice(1).every(a=>a?.version===1&&a.trialId===c.trialId&&a.synthetic===true&&typeof a.enabled==='boolean');
 const dataRootValid=b?.version===1&&b.policyHash===P.hash(JSON.stringify(require('../beta/settings.json').proposal))&&['enabled','writesEnabled','admissionsEnabled','externalUsersAuthorized'].every(k=>typeof b[k]==='boolean');
 const membersValid=members.every(m=>m?.version===1&&m.synthetic===true&&m.enabled===true&&typeof m.admissionId==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(m.admissionId))&&new Set(members.map(m=>m?.admissionId)).size===2;
 const fingerprints={financialHash:hash(financial),dataHash:hash(data),protectedHash:hash(protectedRows)};
 const body={format:'aldante-financial-admin-snapshot',version:1,project:'fullhouse-staging',planHash:ctx.r.plan.planHash,configHash:ctx.r.plan.configHash,toolHash:ctx.binding.toolHash,observedAtMs:now,...fingerprints,stateHash:hash(fingerprints),financialScope,financial:root?Object.fromEntries(['enabled','checkoutEnabled','managementEnabled','webhookEnabled'].map(k=>[k,root[k]])):null,accessEnabled:financial.slice(1).map(a=>a?.enabled??null),data:{rootValid:!!dataRootValid,membersValid,admissionsClosed:dataRootValid&&b.admissionsEnabled===false,externalBlocked:dataRootValid&&b.externalUsersAuthorized===false,enabled:dataRootValid&&b.enabled===true,writesEnabled:dataRootValid&&b.writesEnabled===true,admitted:Number.isSafeInteger(b?.admitted)?b.admitted:null}};
 return freeze({...body,snapshotHash:hash(body)});
}
async function observation(ctx,db,now=Date.now(),e=null){const paths=statePaths(ctx.r.privateConfig);return db.runTransaction(async tx=>{const docs=await tx.getAll(...[...paths,...(e?[receiptPath(e)]:[])].map(k=>db.doc(k)));return{snapshot:snapshotFrom(ctx,docs.slice(0,paths.length).map(value),now),receipt:e?value(docs[paths.length]):null};},{readOnly:true});}
async function observe(ctx,db,now=Date.now()){return(await observation(ctx,db,now)).snapshot;}
function validateSnapshot(ctx,s){const{snapshotHash,...body}=s||{};if(!hex(snapshotHash)||hash(body)!==snapshotHash||s.format!=='aldante-financial-admin-snapshot'||s.version!==1||s.project!=='fullhouse-staging'||s.planHash!==ctx.r.plan.planHash||s.configHash!==ctx.r.plan.configHash||s.toolHash!==ctx.binding.toolHash||![s.financialHash,s.dataHash,s.protectedHash,s.stateHash].every(hex)||s.stateHash!==hash({financialHash:s.financialHash,dataHash:s.dataHash,protectedHash:s.protectedHash})||!Number.isSafeInteger(s.observedAtMs))fail('Snapshot ajeno o alterado.');return s;}
function actionState(action,s){
 if(!s.financialScope)fail('Controles financieros ajenos o incompletos.');
 if(action.startsWith('open-')&&(!s.data.rootValid||!s.data.membersValid||!s.data.admissionsClosed||!s.data.externalBlocked))fail('Falta ámbito de datos sintético y admisiones cerradas.');
 if(action==='open-checkout'&&(!s.data.enabled||!s.data.writesEnabled))fail('Falta apertura independiente de datos.');
 if(action==='pause'&&(!s.financial.enabled||!s.financial.managementEnabled||!s.financial.webhookEnabled||s.accessEnabled.some(v=>v!==true)))fail('Pause podría reactivar accesos; utilizar close con su autorización.');
}
function makeCommand(ctx,s,action,operationId,now=Date.now()){
 if(!ACTIONS.includes(action)||! /^[A-Za-z0-9_-]{8,128}$/.test(operationId||''))fail('Acción o ID explícito incompatible.');validateSnapshot(ctx,s);windowCheck(ctx,action,now);actionState(action,s);
 const body={format:'aldante-financial-admin-command',version:1,project:'fullhouse-staging',toolHash:ctx.binding.toolHash,planHash:ctx.r.plan.planHash,releaseHash:ctx.r.plan.releaseHash,configHash:ctx.r.plan.configHash,effect:EFFECTS[action],snapshot:s,command:{action,operationId,expectedStateHash:s.financialHash}};
 return freeze({...body,commandHash:hash(body)});
}
function validateCommand(ctx,e){
 exact(e,['format','version','project','toolHash','planHash','releaseHash','configHash','effect','snapshot','command','commandHash']);exact(e.command,['action','operationId','expectedStateHash']);validateSnapshot(ctx,e.snapshot);
 const{commandHash,...body}=e;if(e.format!=='aldante-financial-admin-command'||e.version!==1||e.project!=='fullhouse-staging'||e.toolHash!==ctx.binding.toolHash||e.planHash!==ctx.r.plan.planHash||e.releaseHash!==ctx.r.plan.releaseHash||e.configHash!==ctx.r.plan.configHash||!ACTIONS.includes(e.command.action)||e.effect!==EFFECTS[e.command.action]||! /^[A-Za-z0-9_-]{8,128}$/.test(e.command.operationId||'')||e.command.expectedStateHash!==e.snapshot.financialHash||commandHash!==hash(body))fail('Comando, estado o herramienta distintos.');return freeze(e);
}
const receiptPath=e=>'billingAdminOperations/'+e.command.operationId;
function checkedReceipt(ctx,e,row){if(!row)return null;const action=e.command.action,flags={enabled:action!=='close',checkoutEnabled:action==='open-checkout',managementEnabled:action!=='close',webhookEnabled:action!=='close'};if(row.version!==1||row.fingerprint!==hash({configHash:hash(ctx.r.privateConfig),command:e.command})||row.result?.action!==action||row.result?.status!=='financial-control-confirmed'||!hex(row.result?.stateHash)||row.result?.dataControlsChanged!==false||Object.entries(flags).some(([k,v])=>row.result[k]!==v))fail('Recibo ajeno o no verificable; no reutilizar el ID.');return row;}
function receiptReport(ctx,e,row,current){const r=checkedReceipt(ctx,e,row),matches=!!r&&current.financialHash===r.result.stateHash,protectedUnchanged=current.protectedHash===e.snapshot.protectedHash,dataSnapshotUnchanged=current.dataHash===e.snapshot.dataHash;return{status:r?'financial-admin-receipt-recovered':'financial-admin-receipt-not-found',receiptExists:!!r,receiptConfirmed:!!r,verified:!!r&&matches&&protectedUnchanged&&dataSnapshotUnchanged,currentMatchesReceipt:matches,protectedUnchanged,dataSnapshotUnchanged,current,commandHash:e.commandHash,toolHash:ctx.binding.toolHash,writes:false,newTransitionExecuted:false,receiptBindsOriginalCommandOnly:true,toolProvenanceInReceipt:false,requiresManualReview:!r||!matches||!protectedUnchanged||!dataSnapshotUnchanged};}
function safeExecute(args,opts){if(![['version','--format=json'],['config','list','--format=json'],['auth','print-access-token','--quiet']].some(a=>same(a,args)))fail('Comando CLI ajeno a autenticación/metadata.');return execFileSync('gcloud',args,opts);}
function guardedDatabase(raw,ctx,e,{clock,recheck,evidence,attempt}){
 const c=ctx.r.privateConfig,paths=statePaths(c),reads=new Set([...paths,...c.testUIDs.map(u=>'billingAccounts/'+u),receiptPath(e)]),writes=new Set([...C.keys(c),receiptPath(e)]),key=ref=>ref.key;
 const checked=k=>{if(!reads.has(k))fail('Lectura ajena al ámbito administrativo.');return raw.doc(k);};
 const db={doc:k=>{checked(k);return{key:k,get:()=>checked(k).get()};},runTransaction:fn=>raw.runTransaction(async tx=>{
  recheck();windowCheck(ctx,e.command.action,clock());const all=[...reads],snaps=await tx.getAll(...all.map(k=>checked(k))),cache=new Map(all.map((k,i)=>[k,snaps[i]])),prior=checkedReceipt(ctx,e,value(cache.get(receiptPath(e))));
  if(!prior){const current=snapshotFrom(ctx,paths.map(k=>value(cache.get(k))),clock());if(current.stateHash!==e.snapshot.stateHash)fail('Estado actual diferente del aprobado; inspeccionar sin sustituir hashes.');actionState(e.command.action,current);if(e.command.action.startsWith('open-')&&(evidence.length!==2||evidence.some(v=>clock()-v.startedAtMs<0||clock()-v.startedAtMs>MAX_INSPECTION_AGE_MS)))fail('Inspección de servicios ausente o antigua.');}
  const written=new Set(),wrapped={get:async ref=>{checked(key(ref));return cache.get(key(ref));},getAll:async(...refs)=>refs.map(ref=>{checked(key(ref));return cache.get(key(ref));}),set:(ref,data)=>{const k=key(ref);if(prior||!writes.has(k))fail('Escritura administrativa fuera de ámbito.');windowCheck(ctx,e.command.action,clock());attempt.writeAttempted=true;written.add(k);tx.set(raw.doc(k),data);}};
  const result=await fn(wrapped);recheck();windowCheck(ctx,e.command.action,clock());if(!prior&&(!same([...written].sort(),[...writes].sort())))fail('Transición incompleta; falta recibo o ámbito exacto.');return result;
 },{maxAttempts:1})};return db;
}
async function perform(kind,planFile,configFile,{commandFile,env=process.env,node=process.versions.node,load=context,clock=Date.now,dirty=()=>execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:P.ROOT,encoding:'utf8'}),operator=OLD.operator,execute=safeExecute,portsFor=OLD.portsFor,inspect=O.inspect,fetcher=fetch}={}){
 const ctx=load(planFile,configFile),e=commandFile?validateCommand(ctx,G.privateJSON(PRIVATE.privatePath(commandFile))):null,action=kind==='execute'?e?.command.action:kind;
 if(!['inspect','receipt','execute'].includes(kind)||kind!=='inspect'&&!e)fail('Operación administrativa incompatible.');consent(ctx,action,e,env,node);if(dirty().trim())fail('Publicar el commit y conservar el árbol limpio antes de operar.');if(kind==='execute')windowCheck(ctx,action,clock());
 const recheck=()=>unchanged(ctx,load(planFile,configFile)),{token,opts}=operator(env,execute),ports=portsFor(token),attempt={writeAttempted:false};
 try{
  const observed=await observation(ctx,ports.db,clock(),e),before=observed.snapshot;recheck();
  if(kind==='inspect')return{status:'financial-admin-state-observed',snapshot:before,writes:false,toolHash:ctx.binding.toolHash};
  const prior=checkedReceipt(ctx,e,observed.receipt);
  if(kind==='receipt'||prior){recheck();return receiptReport(ctx,e,prior,before);}
  if(before.stateHash!==e.snapshot.stateHash)fail('Estado distinto del aprobado.');actionState(action,before);
  const evidence=[],getOnly=(url,options)=>{if(options?.method!=='GET')fail('Solo GET del inspector de servicios.');return fetcher(url,options);};
  const correctedInspect=async(t,r,name)=>{const startedAtMs=clock(),result=await inspect(t,r,name,getOnly);if(!SERVICES.includes(name)||!R.complete(result,name))fail('Inspección incompleta o de otra función.');evidence.push({name,startedAtMs});windowCheck(ctx,action,clock());recheck();return result;};
  const db=guardedDatabase(ports.db,ctx,e,{clock,recheck,evidence,attempt}),legacyEnv={...env,FULLHOUSE_AUTHORIZE_FINANCIAL:'fullhouse-staging:'+action,FULLHOUSE_APPROVED_FINANCIAL_PLAN:ctx.r.plan.planHash,FULLHOUSE_APPROVED_FINANCIAL_COMMAND:hash(e.command)};
  const result=await OPS.act(action,ctx.r,{env:legacyEnv,node,command:e.command,dirty,fresh:()=>{recheck();return ctx.r;},operator:()=>({token,opts}),portsFor:()=>({db,close:async()=>{}}),inspect:correctedInspect,execute:()=>fail('No se permiten despliegues desde esta herramienta.')});
  recheck();const after=await observation(ctx,ports.db,clock(),e);recheck();const report=receiptReport(ctx,e,after.receipt,after.snapshot);
  const freshWrite=attempt.writeAttempted&&result.duplicate!==true;return{...report,status:!freshWrite?'financial-admin-receipt-recovered':report.verified&&result.verified!==false?'financial-admin-transition-verified':'financial-admin-transition-requires-review',verified:report.verified&&result.verified!==false,writes:freshWrite,newTransitionExecuted:freshWrite,writeAttempted:attempt.writeAttempted,servicesReinspected:evidence.map(x=>x.name),operationRepeated:false};
 }catch{return{status:'financial-admin-operation-stopped',verified:false,writes:attempt.writeAttempted?null:false,writeAttempted:attempt.writeAttempted,requiresReceiptInspection:attempt.writeAttempted,commandHash:e?.commandHash||null,toolHash:ctx.binding.toolHash,noAutomaticRetry:true};}finally{await ports.close();}
}
function save(file,value){const dest=PRIVATE.privatePath(file);fs.writeFileSync(dest,JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});}
async function run(args){
 if(!args.length)return{mode:'PLAN_ONLY_NO_NETWORK',transitionsExecuted:false,requires:'Original saved plan/config, new admin tool/state/command hashes and independent consent. No default private discovery.'};
 const verb=args[0],o={};if((args.length-1)%2)fail('Argumentos incompletos.');for(let i=1;i<args.length;i+=2){if(!['--saved-plan','--saved-config','--command','--snapshot','--action','--operation-id','--out'].includes(args[i])||o[args[i]]!==undefined)fail('Opciones incompatibles.');o[args[i]]=args[i+1];}
 const allowed={'--tool':['--saved-plan','--saved-config'],'--inspect':['--saved-plan','--saved-config','--out'],'--prepare':['--saved-plan','--saved-config','--snapshot','--action','--operation-id','--out'],'--execute':['--saved-plan','--saved-config','--command'],'--receipt':['--saved-plan','--saved-config','--command']}[verb];if(!allowed||!same(Object.keys(o).sort(),[...allowed].sort()))fail('Verbo/archivos explícitos requeridos.');
 const pf=o['--saved-plan'],cf=o['--saved-config'];if(verb==='--tool'){const ctx=context(pf,cf);return{mode:'PLAN_ONLY_NO_NETWORK',...ctx.binding,planHash:ctx.r.plan.planHash,releaseHash:ctx.r.plan.releaseHash,network:false,transitionsExecuted:false};}
 if(verb==='--prepare'){const ctx=context(pf,cf),e=makeCommand(ctx,G.privateJSON(PRIVATE.privatePath(o['--snapshot'])),o['--action'],o['--operation-id']);save(o['--out'],e);return{status:'financial-admin-command-prepared',effect:e.effect,toolHash:ctx.binding.toolHash,stateHash:e.snapshot.stateHash,commandHash:e.commandHash,network:false,transitionsExecuted:false};}
 const result=await perform(verb.slice(2),pf,cf,{commandFile:o['--command']});if(verb==='--inspect'&&result.status==='financial-admin-state-observed')save(o['--out'],result.snapshot);return result;
}
module.exports={PINS,ACTIONS,EFFECTS,binding,validateConfig,context,unchanged,consent,windowCheck,snapshotFrom,observe,observation,validateSnapshot,actionState,makeCommand,validateCommand,checkedReceipt,receiptReport,guardedDatabase,perform,run};
if(require.main===module)run(process.argv.slice(2)).then(r=>{console.log(JSON.stringify(r,null,2));if(r.verified===false)process.exitCode=2;}).catch(()=>{console.error('Administración detenida antes de confirmar. Conservar plan, comando, ID y recibos; sin reintento automático ni cambios de ventana.');process.exitCode=2;});
