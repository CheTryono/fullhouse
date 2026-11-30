'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),g=require('./remote-staging-gcloud.cjs'),id=require('./remote-staging-build-identity.cjs'),{canonical}=require('./remote-staging-recovery.cjs'),{UUID}=require('../trial/storage-cases.cjs');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'dist-storage-trial'),CONFIG=path.join(ROOT,'staging/storage-trial.local.json');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function configCheck(c,ms=Date.now()){
 if(!c||Object.keys(c).sort().join()!==['createdAtMs','expiresAtMs','trialId','uids','version'].sort().join()||c.version!==1||!UUID.test(c.trialId)||!Array.isArray(c.uids)||c.uids.length!==2||new Set(c.uids).size!==2||c.uids.some(u=>typeof u!=='string'||!/^[-_A-Za-z0-9]{1,128}$/.test(u)||/^(PASTE|YOUR|REPLACE)/.test(u))||!Number.isSafeInteger(c.createdAtMs)||c.expiresAtMs-c.createdAtMs!==7200000||ms<c.createdAtMs||ms>=c.expiresAtMs)throw Error('Configuración privada no válida; solo dos UID existentes y una ventana de dos horas.');return c;
}
function loadConfig(file=CONFIG){const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink()||s.size>4096)throw Error('Archivo privado incompatible.');const c=JSON.parse(fs.readFileSync(file,'utf8'));return configCheck(c,c.createdAtMs);}
function prepare(c,{ms=Date.now(),out=OUT}={}){
 g.closed(undefined,undefined,{});configCheck(c,ms);
 const sources={...require('./build-remote-staging.cjs').sources,'index.cjs':'trial/storage-entry.cjs','storage-runtime.cjs':'trial/storage-runtime.cjs','storage-cases.cjs':'trial/storage-cases.cjs'};
 const settings={...require('../remote-staging/settings.json'),remoteEnabled:true,limits:{rpcPerMinute:60,rpcPerDay:120,operationsPerDay:8,operationsTotal:8,reservedBytes:48*1024*1024,downloadBytesPerDay:1024*1024},trial:{version:1,id:c.trialId,createdAtMs:c.createdAtMs,expiresAtMs:c.expiresAtMs,uidHashes:c.uids.map(hash)}};
 const env={...g.ENV,FULLHOUSE_REMOTE_STAGING_ENABLED:'1',FULLHOUSE_STAGING_TEST_UIDS:c.uids.join(','),FULLHOUSE_STORAGE_TRIAL_ID:c.trialId};
 const bytes=Object.fromEntries(Object.entries(sources).map(([name,source])=>[name,name==='settings.json'?Buffer.from(JSON.stringify(settings)+'\n'):fs.readFileSync(path.join(ROOT,source))]));
 const manifest={format:1,files:Object.fromEntries(Object.entries(bytes).map(([k,v])=>[k,hash(v)])),configuration:Object.fromEntries(['firebase.remote-staging.json','remote-staging/firestore.rules','remote/storage.rules'].map(f=>[f,hash(fs.readFileSync(path.join(ROOT,f)))]))};
 bytes['build.json']=Buffer.from(JSON.stringify(manifest,null,2)+'\n');bytes['.gcloudignore']=Buffer.from('*\n!.\n'+Object.keys(bytes).concat('.gcloudignore').map(f=>'!'+f).join('\n')+'\n');
 const files=Object.fromEntries(Object.entries(bytes).map(([k,b])=>[k,{sha256:hash(b),size:b.length}]));
 const controls=Object.fromEntries(['scripts/storage-trial-release.cjs','scripts/storage-trial-ops.cjs','scripts/storage-trial-observe.cjs','scripts/storage-trial-controls.cjs','scripts/build-storage-trial-page.cjs','scripts/probe-remote-staging-negative.cjs','scripts/remote-staging-release-shapes.cjs','scripts/remote-staging-gcloud.cjs','scripts/remote-staging-build-identity.cjs','scripts/probe-remote-staging-runtime.cjs','scripts/remote-staging-recovery.cjs','trial/storage-browser.js','trial/storage-browser.html','trial/storage-cases.cjs','trial/valid-auth-core.cjs','remote-client/staging.ts','remote-client/environment.ts','remote-client/session.ts','remote-client/durable-store.ts','package-lock.json'].map(f=>[f,hash(fs.readFileSync(path.join(ROOT,f)))]));
 const envHash=hash(canonical(env)),releaseHash=hash(canonical({files,envHash,controls,trialId:c.trialId,expiresAtMs:c.expiresAtMs}));
 const artifact=path.join(out,'release'),envFile=path.join(out,'runtime.private.json');
 const args=['functions','deploy','remoteV1',`--project=${id.PROJECT}`,`--billing-project=${id.PROJECT}`,`--region=${id.REGION}`,'--gen2','--runtime=nodejs22','--entry-point=remoteV1',`--source=${artifact}`,`--stage-bucket=${id.SOURCE_BUCKET}`,`--build-service-account=${id.BUILD_RESOURCE}`,`--docker-repository=${id.REPOSITORY}`,`--run-service-account=${id.RUNTIME}`,'--trigger-http','--memory=512Mi',`--cpu=${g.CPU}`,'--min-instances=0','--max-instances=1','--concurrency=1','--timeout=60s','--ingress-settings=all',`--env-vars-file=${envFile}`,'--set-build-env-vars=GOOGLE_NODE_RUN_SCRIPTS=',`--update-labels=deployment-callable=true,firebase-functions-codebase=remote-staging-v1,fullhouse-release=${releaseHash.slice(0,32)}`,'--quiet','--format=json'];
 const plan={mode:'PLAN_ONLY_NO_NETWORK',project:id.PROJECT,trialId:c.trialId,expiresAtMs:c.expiresAtMs,releaseHash,envHash,files,controls,artifact,envFile,args,limits:settings.limits,accounts:2,publicClientEnabled:false,sourceDefaultsClosed:true,photos:'New Free images must be denied; positive Premium/private photo persistence deferred.',writes:'Only fixed synthetic v1 corpus; no local imports. Controls initially disabled. No deletion or quota reset.'};
 plan.planHash=hash(canonical(plan));
 // No public plan contains UID values. Private bytes exist only in the ignored artifact.
 if(fs.existsSync(out)){
  for(const [name,b]of Object.entries(bytes)){const p=path.join(artifact,name);if(!fs.existsSync(p)||fs.lstatSync(p).isSymbolicLink()||!fs.readFileSync(p).equals(b))throw Error('Artefacto previo distinto: se conserva; no sobrescribir.');}
  if(fs.readdirSync(artifact).length!==Object.keys(bytes).length||!fs.readFileSync(envFile).equals(Buffer.from(canonical(env))))throw Error('Artefacto privado alterado.');
 }else{fs.mkdirSync(artifact,{recursive:true,mode:0o700});for(const [name,b]of Object.entries(bytes))fs.writeFileSync(path.join(artifact,name),b,{mode:0o600});fs.writeFileSync(envFile,canonical(env),{mode:0o600});}
 return {plan,settings,env,bytes,config:c};
}
function offline(){return {mode:'PLAN_ONLY_NO_NETWORK',project:id.PROJECT,accounts:2,defaultRemoteEnabled:false,defaultClientEnabled:false,configuration:'Prepare ignored staging/storage-trial.local.json locally; never paste UID/credentials in Git/chat/logs.',command:'node scripts/storage-trial-ops.cjs --plan',authorization:'Separate consent + exact planHash for each operational block; no automatic deploy or activation.'};}
module.exports={ROOT,OUT,CONFIG,hash,configCheck,loadConfig,prepare,offline};
