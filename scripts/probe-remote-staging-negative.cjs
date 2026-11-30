'use strict';
// Default: local plan, no network/credentials. --run needs independent consent.
const fs=require('node:fs'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const g=require('./remote-staging-gcloud.cjs'),id=require('./remote-staging-build-identity.cjs');
const release=require('./verify-remote-staging-release.cjs'),shapes=require('./remote-staging-release-shapes.cjs');
const {canonical}=require('./remote-staging-recovery.cjs');
const ENDPOINT=`https://${id.REGION}-${id.PROJECT}.cloudfunctions.net/remoteV1`;
const REVISION='remotev1-00001-jul',DIGEST='sha256:cb6e3142290687ffab11088316f107ecd126f89434ad09e6b3a19755c1dc74b1';
const LIMITS=Object.freeze({cases:5,requestBytes:512,responseBytes:8192,timeoutMs:10000,metadataBytes:2*1024*1024,metadataTimeoutMs:15000});
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const owned=(part,v)=>new RegExp(`^projects/(?:${id.PROJECT}|${id.NUMBER})/locations/${id.REGION}/${part}$`).test(v||'');
const METADATA=Object.freeze({function:release.FUNCTION_URL,service:release.SERVICE_URL,revision:`${release.RUN_BASE}/revisions/${REVISION}`});
function cases(){
 const body=JSON.stringify({data:{method:'read',input:{revisionId:null}}});
 const auth={Authorization:'Bearer fullhouse-negative-invalid-auth'},app={'X-Firebase-AppCheck':'fullhouse-negative-invalid-appcheck'};
 return [
  {id:'missing-tokens',headers:{},body,http:401,rpc:'UNAUTHENTICATED'},
  {id:'invalid-auth',headers:{...auth},body,http:401,rpc:'UNAUTHENTICATED'},
  {id:'invalid-appcheck',headers:{...app},body,http:401,rpc:'UNAUTHENTICATED'},
  {id:'both-invalid',headers:{...auth,...app},body,http:401,rpc:'UNAUTHENTICATED'},
  {id:'malformed-envelope',headers:{},body:'{}',http:400,rpc:'INVALID_ARGUMENT'}
 ];
}
function plan(){
 g.closed(undefined,undefined,{});const local=release.localRelease();
 if(cases().length!==LIMITS.cases)throw Error('Cantidad de casos fuera del plan permitido.');
 const controls=Object.fromEntries(['probe-remote-staging-negative.cjs','verify-remote-staging-release.cjs','remote-staging-release-shapes.cjs','remote-staging-build-identity.cjs'].map(f=>[f,sha(fs.readFileSync(require('node:path').join(__dirname,f)))]));
 const p={mode:'PLAN_ONLY_NO_NETWORK',project:id.PROJECT,region:id.REGION,function:id.FUNCTION,node:'22',sdk:g.SDK_VERSION,
  baseline:'Owner verified PR35 / f12b138: 34 mandatory controls; dependency, not repeated here.',
  releaseHash:local.releaseHash,buildId:release.EXPECTED.buildId,revision:REVISION,imageDigest:DIGEST,
  target:ENDPOINT,targetRule:'Exact Function URL, or mutually matching Function/Run URLs of this same service; no free URL.',
  controls,limits:LIMITS,metadataRequests:'3 GET before + 3 GET after; no ZIP/build/AR/IAM audit repeated.',
  cases:cases().map(c=>({id:c.id,method:'POST',contentType:'application/json',headerNames:Object.keys(c.headers),tokens:'absent or fixed malformed synthetic strings only',body:c.body,requestBytes:Buffer.byteLength(c.body),expected:{http:c.http,rpc:c.rpc}})),
  remoteEnabled:false,clientEnabled:false,validTokensAccepted:false,
  requires:'Separate owner approval, Node22, --run, FULLHOUSE_AUTHORIZE_NEGATIVE_PROBE=fullhouse-staging and FULLHOUSE_APPROVED_NEGATIVE_PLAN=<planHash>.',
  stop:'First unexpected response, success, redirect, timeout, capacity/metadata ambiguity: stop, no retries.',
  limitsOfProof:'No-token rejection is not independent Auth proof. No remote write absence inferred from HTTP. Valid Auth/App Check and allowed UID remain untested.'};
 return {...p,planHash:sha(canonical(p))};
}
function safeRunUrl(value){
 if(typeof value!=='string')return false;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname==='/'&&
  (/^remotev1-[a-z0-9]+-uc\.a\.run\.app$/.test(u.hostname)||u.hostname===`remotev1-${id.NUMBER}.${id.REGION}.run.app`);}catch{return false;}
}
function assess(v){
 const f=v.function,s=v.service,r=v.revision,c=f?.serviceConfig,b=f?.buildConfig,checks=[];
 const check=(name,test)=>{let ok=false;try{ok=!!test();}catch{}checks.push({name,status:ok?'verified':'blocked'});};
 check('function',()=>owned('functions/remoteV1',f.name)&&f.state==='ACTIVE'&&f.environment==='GEN_2'&&!f.eventTrigger);
 check('approved-build-source',()=>owned('builds/'+release.EXPECTED.buildId,b.build)&&b.runtime==='nodejs22'&&b.entryPoint==='remoteV1'&&[id.BUILD_RESOURCE,`projects/${id.NUMBER}/serviceAccounts/${id.BUILD_EMAIL}`].includes(b.serviceAccount)&&b.dockerRepository===id.REPOSITORY&&!!release.sourceIdentity(f)&&
  b.source.storageSource.bucket===release.EXPECTED.bucket&&b.source.storageSource.object===release.EXPECTED.object&&(b.source.storageSource.generation===undefined||String(b.source.storageSource.generation)===release.EXPECTED.generation)&&canonical(b.environmentVariables)===canonical({GOOGLE_NODE_RUN_SCRIPTS:''}));
 check('release-labels',()=>f.labels['fullhouse-release']===release.EXPECTED.releaseHash.slice(0,32)&&f.labels['deployment-callable']==='true'&&f.labels['firebase-functions-codebase']==='remote-staging-v1');
 check('closed-function',()=>canonical(c.environmentVariables)===canonical(g.ENV)&&c.serviceAccountEmail===id.RUNTIME&&owned('services/remotev1',c.service)&&c.availableMemory==='512Mi'&&c.availableCpu===g.CPU&&c.maxInstanceCount===1&&(c.minInstanceCount??0)===0&&c.maxInstanceRequestConcurrency===1&&c.timeoutSeconds===60&&c.ingressSettings==='ALLOW_ALL');
 check('ready-service',()=>s.metadata.name==='remotev1'&&[id.PROJECT,id.NUMBER].includes(s.metadata.namespace)&&!!s.metadata.uid&&s.metadata.generation!==undefined&&String(s.status.observedGeneration)===String(s.metadata.generation)&&['Ready','ConfigurationsReady','RoutesReady'].every(t=>s.status.conditions.some(x=>x.type===t&&x.status==='True')));
 check('approved-revision',()=>release.selectedRevision(s)===REVISION&&s.status.latestReadyRevisionName===REVISION&&s.status.latestCreatedRevisionName===REVISION&&[REVISION,`projects/${id.PROJECT}/locations/${id.REGION}/services/remotev1/revisions/${REVISION}`,`projects/${id.NUMBER}/locations/${id.REGION}/services/remotev1/revisions/${REVISION}`].includes(c.revision)&&r.metadata.name===REVISION&&[id.PROJECT,id.NUMBER].includes(r.metadata.namespace)&&!!r.metadata.uid&&r.metadata.labels['serving.knative.dev/service']==='remotev1'&&r.metadata.generation!==undefined&&String(r.status.observedGeneration)===String(r.metadata.generation)&&r.status.conditions.some(x=>x.type==='Ready'&&x.status==='True'));
 check('approved-image',()=>release.imageIdentity(r.status.imageDigest)?.digest===DIGEST);
 check('closed-revision',()=>r.spec.containers.length===1&&r.spec.serviceAccountName===id.RUNTIME&&r.spec.containerConcurrency===1&&r.spec.timeoutSeconds===60&&!r.spec.volumes?.length&&!c.secretEnvironmentVariables?.length&&!c.secretVolumes?.length&&!c.vpcConnector&&
  ['512Mi','536870912'].includes(r.spec.containers[0].resources?.limits?.memory)&&['0.3333','333.3m'].includes(r.spec.containers[0].resources?.limits?.cpu)&&shapes.environment(r.spec.containers[0].env,g.ENV,REVISION).status==='verified');
 check('capacity',()=>shapes.scaling(s,r,c,release.selectedRevision(s)===REVISION).status==='verified');
 let endpoint=null;
 if(f?.url===ENDPOINT)endpoint=ENDPOINT;
 else if(safeRunUrl(s?.status?.url)&&c?.uri===s.status.url&&(f?.url===undefined||f.url===s.status.url))endpoint=s.status.url;
 check('control-plane-endpoint',()=>!!endpoint);
 // Exclude live replica counts/heartbeats. Compare configuration/identity only.
 const stableMeta=m=>({name:m.name,namespace:m.namespace,uid:m.uid,generation:m.generation,labels:m.labels,annotations:m.annotations});
 const fingerprint=checks.every(c=>c.status==='verified')?sha(canonical({function:{name:f.name,url:f.url,updateTime:f.updateTime,build:b,config:c,labels:f.labels},
  service:{metadata:stableMeta(s.metadata),spec:s.spec,url:s.status.url,traffic:s.status.traffic,ready:s.status.latestReadyRevisionName,created:s.status.latestCreatedRevisionName},
  revision:{metadata:stableMeta(r.metadata),spec:r.spec,image:r.status.imageDigest}})):null;
 return {verified:!!fingerprint,checks,endpoint,fingerprint};
}
async function readBody(response,max){
 const declared=response.headers.get('content-length');if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>max))throw Error('bounded-response');
 const reader=response.body.getReader(),chunks=[];let count=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;count+=value.length;if(count>max)throw Error('bounded-response');chunks.push(Buffer.from(value));}}
 finally{await reader.cancel().catch(()=>{});}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
async function metadata(token,fetcher){
 const values={},observations=[];
 for(const [name,url]of Object.entries(METADATA)){
  try{const r=await fetcher(url,{method:'GET',headers:{Authorization:'Bearer '+token,'x-goog-user-project':id.PROJECT},redirect:'error',credentials:'omit',signal:AbortSignal.timeout(LIMITS.metadataTimeoutMs)});
   if(!r.ok){await r.body?.cancel().catch(()=>{});observations.push({name,http:r.status,status:'unknown'});continue;}
   values[name]=await readBody(r,LIMITS.metadataBytes);observations.push({name,http:r.status,status:'observed'});
  }catch{observations.push({name,status:'unknown'});}
 }
 return {...assess(values),observations};
}
async function rejection(endpoint,c,{fetcher=fetch,clock=Date.now}={}){
 const out={case:c.id,startedAt:new Date(clock()).toISOString(),expected:false,http:null,rpc:null,traceId:null};
 try{
  if(Buffer.byteLength(c.body)>LIMITS.requestBytes)throw Error('request-size');
  const r=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...c.headers},body:c.body,redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(LIMITS.timeoutMs)});
  out.http=r.status;const trace=r.headers.get('x-cloud-trace-context')?.match(/^([a-f0-9]{32})(?:\/[0-9]{1,20})?(?:;o=[01])?$/);out.traceId=trace?.[1]||null;
  if(!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')||'')){await r.body?.cancel().catch(()=>{});return {...out,layer:'transport-or-run-unverified',reason:'non-callable-response'};}
  const body=await readBody(r,LIMITS.responseBytes),known=['UNAUTHENTICATED','INVALID_ARGUMENT','UNAVAILABLE','PERMISSION_DENIED','RESOURCE_EXHAUSTED'];
  if(body&&typeof body==='object'&&!Array.isArray(body)&&Object.keys(body).length===1&&body.error&&known.includes(body.error.status))out.rpc=body.error.status;
  out.expected=r.status===c.http&&out.rpc===c.rpc;
  return {...out,layer:out.expected?'callable-sdk-compatible':out.rpc==='UNAVAILABLE'?'backend-closure-compatible':'unverified',reason:out.expected?'expected-rejection':'unexpected-response-stop'};
 }catch{return {...out,layer:'unverified',reason:'network-timeout-or-invalid-bounded-response-stop'};}
}
async function run({env=process.env,nodeVersion=process.versions.node,execute=(args,opts)=>execFileSync('gcloud',args,opts),getToken,fetcher=fetch,onRecord=()=>{}}={}){
 // No CLI/token/network activity before both independent approvals match.
 if(env.FULLHOUSE_AUTHORIZE_NEGATIVE_PROBE!==id.PROJECT||nodeVersion.split('.')[0]!=='22')throw Error('Falta autorización independiente o Node22.');
 g.closed(undefined,undefined,env);if(env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1')throw Error('Opciones de proceso/TLS no admitidas.');
 const p=plan();if(env.FULLHOUSE_APPROVED_NEGATIVE_PLAN!==p.planHash)throw Error('Falta hash exacto del plan revisado.');
 const opts={encoding:'utf8',env:{...env,CLOUDSDK_CORE_DISABLE_PROMPTS:'1',CLOUDSDK_CORE_DISABLE_USAGE_REPORTING:'1',CLOUDSDK_COMPONENT_MANAGER_DISABLE_UPDATE_CHECK:'1'},stdio:['ignore','pipe','pipe'],timeout:20000,maxBuffer:1024*1024};
 if(JSON.parse(execute(['version','--format=json'],opts))['Google Cloud SDK']!==g.SDK_VERSION)throw Error('SDK no revisado.');
 const cfg=JSON.parse(execute(['config','list','--format=json'],opts));
 if(Object.values(cfg.api_endpoint_overrides||{}).some(Boolean)||['credential_file_override','access_token_file','impersonate_service_account'].some(k=>cfg.auth?.[k])||[true,'true','True'].includes(cfg.core?.log_http))throw Error('Perfil CLI no permitido.');
 const token=getToken?getToken():execute(['auth','print-access-token','--quiet'],opts).trim();if(typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))throw Error('Sin sesión local autorizada.');
 const report={mode:'AUTHORIZED_NEGATIVE_PROBE',runId:crypto.randomUUID(),planHash:p.planHash,project:id.PROJECT,status:'blocked',cases:[],
  remoteEnabled:false,clientEnabled:false,userActivationAuthorized:false,
  evidenceLimits:'HTTP cannot prove absence of remote data writes or independent missing-Auth enforcement. Closed code + local spies are separate evidence.'};
 onRecord({phase:'start',runId:report.runId,planHash:p.planHash});
 const before=await metadata(token,fetcher);report.before={checks:before.checks,observations:before.observations};
 if(!before.verified){report.stop='metadata-preconditions-not-proven';return report;}
 report.endpoint=before.endpoint;
 for(const c of cases()){
  const result=await rejection(before.endpoint,c,{fetcher});report.cases.push(result);onRecord({phase:'case',runId:report.runId,...result});
  if(!result.expected){report.stop='unexpected-response-no-retry';break;}
 }
 const after=await metadata(token,fetcher);report.after={checks:after.checks,observations:after.observations,unchanged:after.verified&&before.fingerprint===after.fingerprint};
 if(!report.after.unchanged)report.stop='metadata-changed-or-unverified-no-retry';
 if(!report.stop&&report.cases.length===LIMITS.cases&&report.cases.every(c=>c.expected))report.status='negative-cases-confirmed';
 return report;
}
// Shared read-only closure observation; exporting it does not run the negative cases.
module.exports={ENDPOINT,REVISION,DIGEST,LIMITS,METADATA,cases,plan,assess,metadata,run};
if(require.main===module){(async()=>{
 const args=process.argv.slice(2);
 if(!args.length||args.length===1&&args[0]==='--plan')return console.log(JSON.stringify(plan(),null,2));
 if(args.length!==1||args[0]!=='--run')throw Error('Solo --plan o --run autorizado; sin URLs/tokens/flags libres.');
 const report=await run({onRecord:r=>console.log(JSON.stringify(r))});console.log(JSON.stringify(report,null,2));if(report.status!=='negative-cases-confirmed')process.exitCode=2;
})().catch(()=>{console.error('STOPPED: consentimiento, hash, entorno, runtime o perfil local no verificados. No reintentar automáticamente; revisar el plan.');process.exitCode=2;});}
