'use strict';
const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {setup,fixture}=require('./helpers/deployed-release.cjs'),x=setup(),probe=require(path.join(x.dir,'scripts/probe-remote-staging-negative.cjs'));
after(()=>fs.rmSync(x.dir,{recursive:true,force:true}));
const p=probe.plan(),env={FULLHOUSE_AUTHORIZE_NEGATIVE_PROBE:'fullhouse-staging',FULLHOUSE_APPROVED_NEGATIVE_PLAN:p.planHash};
function evidence(){
 const e=fixture(x),old=e.revision.metadata.name;e.fn.url=probe.ENDPOINT;e.fn.serviceConfig.revision=probe.REVISION;e.revision.metadata.name=probe.REVISION;
 e.service.status.latestReadyRevisionName=probe.REVISION;e.service.status.latestCreatedRevisionName=probe.REVISION;e.service.status.traffic[0].revisionName=probe.REVISION;
 e.revision.status.imageDigest=e.revision.status.imageDigest.replace('sha256:'+'a'.repeat(64),probe.DIGEST);e.revision.spec.containers[0].image=e.revision.status.imageDigest;
 return {function:e.fn,service:e.service,revision:e.revision};
}
function harness({data=evidence(),post,changeAfter}={}){
 const calls=[];let posts=0;const map=new Map(Object.entries(probe.METADATA).map(([key,url])=>[url,key]));
 const fetcher=async(url,opts)=>{
  calls.push({url,opts});assert.equal(opts.redirect,'error');assert.equal(opts.credentials,'omit');
  if(opts.method==='GET'){
   assert.equal(opts.headers.Authorization,'Bearer OPERATOR_ONLY_SYNTHETIC');assert(map.has(url));
   const current=posts&&changeAfter?changeAfter(data):data;return new Response(JSON.stringify(current[map.get(url)]),{headers:{'content-type':'application/json'}});
  }
  assert.equal(opts.method,'POST');assert.equal(url,probe.assess(data).endpoint);assert(!Object.values(opts.headers).some(v=>v.includes('OPERATOR_ONLY_SYNTHETIC')));
  assert(Buffer.byteLength(opts.body)<=probe.LIMITS.requestBytes);assert(!/"(?:save|restore)"/.test(opts.body));
  const c=probe.cases()[posts++];if(post)return post(c,posts);
  return new Response(JSON.stringify({error:{status:c.rpc,message:'SECRET_NOT_PRINTED_RESPONSE'}}),{status:c.http,headers:{'content-type':'application/json','x-cloud-trace-context':'a'.repeat(32)+'/1;o=1'}});
 };
 const execute=args=>JSON.stringify(args[0]==='version'?{'Google Cloud SDK':'592.0.0'}:{});
 return {calls,options:{env,nodeVersion:'22.23.5',execute,getToken:()=> 'OPERATOR_ONLY_SYNTHETIC',fetcher}};
}
test('plan/default CLI are offline, deterministic, token-free and limited to five fixed rejections',()=>{
 assert.equal(p.mode,'PLAN_ONLY_NO_NETWORK');assert.equal(p.cases.length,5);assert.equal(probe.plan().planHash,p.planHash);assert.equal(p.releaseHash,x.local.releaseHash);
 assert.equal(probe.rejection,undefined,'No unguarded request helper is exposed');
 assert(p.cases.every(c=>c.method==='POST'&&c.contentType==='application/json'&&c.requestBytes<=512));
 const guard=path.join(x.dir,'no-network.cjs');fs.writeFileSync(guard,"global.fetch=()=>{throw Error('network forbidden');};require('node:child_process').execFileSync=()=>{throw Error('CLI forbidden');};require('node:net').Socket.prototype.connect=()=>{throw Error('socket forbidden');};");
 for(const args of [[],['--plan']]){
  const r=JSON.parse(execFileSync(process.execPath,['--require',guard,path.join(x.dir,'scripts/probe-remote-staging-negative.cjs'),...args],{env:{},encoding:'utf8'}));assert.equal(r.planHash,p.planHash);
 }
});
test('run requires separate project consent, exact plan, Node22 and a safe profile before token/network access',async()=>{
 for(const patch of [{env:{}},{env:{...env,FULLHOUSE_APPROVED_NEGATIVE_PLAN:'0'.repeat(64)}},{nodeVersion:'24.22.1'},{env:{...env,GOOGLE_APPLICATION_CREDENTIALS:'do-not-read'}},{env:{...env,NODE_OPTIONS:'--require=private'}},{execute:()=>JSON.stringify({'Google Cloud SDK':'591.0.0'})},{execute:args=>JSON.stringify(args[0]==='version'?{'Google Cloud SDK':'592.0.0'}:{auth:{impersonate_service_account:'other'}})}]){
  const h=harness();let tokens=0,requests=0;await assert.rejects(probe.run({...h.options,...patch,getToken:()=>{tokens++;return 'never';},fetcher:async()=>{requests++;throw Error('forbidden');}}));assert.equal(tokens,0);assert.equal(requests,0);
 }
});
test('authorized simulated run uses six metadata GETs and five bounded POSTs, with no operator credential forwarded',async()=>{
 const h=harness(),report=await probe.run(h.options);
 assert.equal(report.status,'negative-cases-confirmed');assert.equal(report.cases.length,5);assert.equal(h.calls.filter(c=>c.opts.method==='GET').length,6);assert.equal(h.calls.filter(c=>c.opts.method==='POST').length,5);
 assert(report.cases.every(c=>c.expected&&c.traceId==='a'.repeat(32)));assert.equal(report.after.unchanged,true);
 assert(!JSON.stringify(report).includes('OPERATOR_ONLY_SYNTHETIC'));assert(!JSON.stringify(report).includes('SECRET_NOT_PRINTED_RESPONSE'));assert.equal(report.userActivationAuthorized,false);
});
test('changed project, release, revision, image, closure, traffic or endpoint blocks before any POST',async()=>{
 const changes=[d=>d.function.name='projects/other/locations/us-central1/functions/remoteV1',d=>d.function.state='FAILED',d=>d.function.labels['fullhouse-release']='0'.repeat(32),d=>d.function.buildConfig.build+='other',d=>d.function.buildConfig.source.storageSource.bucket='foreign',d=>d.function.buildConfig.environmentVariables.GOOGLE_NODE_RUN_SCRIPTS='other',
  d=>d.function.serviceConfig.environmentVariables.FULLHOUSE_REMOTE_STAGING_ENABLED='1',d=>d.function.serviceConfig.environmentVariables.FULLHOUSE_STAGING_TEST_UIDS='someone',d=>d.revision.status.imageDigest=d.revision.status.imageDigest.replace(probe.DIGEST,'sha256:'+'b'.repeat(64)),
  d=>d.service.status.traffic.push({revisionName:'remotev1-other',percent:0}),d=>d.revision.metadata.name='remotev1-other',d=>d.function.url='https://evil.example/remoteV1',d=>d.function.url=probe.ENDPOINT+'?token=private'];
 for(const mutate of changes){const data=evidence();mutate(data);const h=harness({data}),r=await probe.run(h.options);assert.equal(r.status,'blocked');assert.equal(r.cases.length,0);assert.equal(h.calls.filter(c=>c.opts.method==='POST').length,0);}
});
test('Run fallback is permitted only when both control-plane pointers match the owned regional service URL',()=>{
 const d=evidence();delete d.function.url;d.service.status.url='https://remotev1-synthetic-uc.a.run.app';d.function.serviceConfig.uri=d.service.status.url;
 assert.equal(probe.assess(d).verified,true);d.function.url=d.service.status.url;assert.equal(probe.assess(d).verified,true);delete d.function.url;
 d.function.serviceConfig.uri='https://other-synthetic-uc.a.run.app';assert.equal(probe.assess(d).verified,false);
 d.function.serviceConfig.uri=d.service.status.url='https://remotev1-synthetic-uc.a.run.app.evil.example';assert.equal(probe.assess(d).verified,false);
});
test('unexpected success, closure-masked rejection, redirect, HTML, quota and network loss stop without retry',async()=>{
 for(const post of [()=>new Response('{"result":null}',{status:200,headers:{'content-type':'application/json'}}),()=>new Response('{"error":{"status":"UNAVAILABLE"}}',{status:503,headers:{'content-type':'application/json'}}),
  ()=>new Response('',{status:302,headers:{location:'https://evil.example'}}),()=>new Response('<html>Forbidden</html>',{status:403}),()=>new Response('{}',{status:429,headers:{'content-type':'application/json'}}),()=>{throw Error('SECRET_NETWORK_FAILURE');}]){
  const h=harness({post}),r=await probe.run(h.options);assert.equal(r.status,'blocked');assert.equal(r.cases.length,1);assert.equal(h.calls.filter(c=>c.opts.method==='POST').length,1);assert(!JSON.stringify(r).includes('SECRET_NETWORK_FAILURE'));
 }
});
test('malformed/oversized responses fail closed without echoing tokens, bodies, arbitrary errors or trace headers',async()=>{
 for(const post of [()=>new Response('SECRET_RAW_BODY',{status:401,headers:{'content-type':'application/json'}}),()=>new Response('x'.repeat(8193),{status:401,headers:{'content-type':'application/json'}}),
  ()=>new Response('{"error":{"status":"SECRET_UNKNOWN_CODE"}}',{status:401,headers:{'content-type':'application/json','x-cloud-trace-context':'SECRET_TRACE_VALUE'}})]){
  const h=harness({post}),r=await probe.run(h.options);assert.equal(r.status,'blocked');assert.equal(r.cases.length,1);assert(!JSON.stringify(r).includes('SECRET_'));
 }
});
test('metadata drift after requests is uncertain, never an automatic retry or a successful run',async()=>{
 const h=harness({changeAfter:data=>({...data,function:{...data.function,updateTime:'changed'}})}),r=await probe.run(h.options);
 assert.equal(r.status,'blocked');assert.equal(r.after.unchanged,false);assert.equal(r.cases.length,5);assert.equal(h.calls.filter(c=>c.opts.method==='POST').length,5);
});
test('cold-start replica counts and metadata resourceVersion changes are not mistaken for configuration changes',async()=>{
 const h=harness({changeAfter:data=>({...data,service:{...data.service,metadata:{...data.service.metadata,resourceVersion:'heartbeat-new'}},
  revision:{...data.revision,metadata:{...data.revision.metadata,resourceVersion:'heartbeat-new'},status:{...data.revision.status,desiredReplicas:1}}})}),r=await probe.run(h.options);
 assert.equal(r.status,'negative-cases-confirmed');assert.equal(r.after.unchanged,true);
});
test('HTTP403 metadata is unknown rather than absent, with no endpoint requests or IAM changes',async()=>{
 const h=harness();let calls=0;const r=await probe.run({...h.options,fetcher:async(url,opts)=>{calls++;assert.equal(opts.method,'GET');return new Response('SECRET_PERMISSION_BODY',{status:403});}});
 assert.equal(r.status,'blocked');assert.equal(r.cases.length,0);assert.equal(calls,3);assert(r.before.observations.every(o=>o.status==='unknown'));assert(!JSON.stringify(r).includes('SECRET_PERMISSION_BODY'));
});
test('pure policy denies missing identity, unverified email, wrong app and unauthorized UID before all data ports',async()=>{
 const {createHandler}=require(path.join(x.plan.artifact,'policy.cjs')),settings=JSON.parse(fs.readFileSync(path.join(x.dir,'remote-staging/settings.json')));let accesses=0;
 const db={get doc(){accesses++;throw Error('no DB');}},service=new Proxy({},{get(){accesses++;throw Error('no service');}}),active={...settings,remoteEnabled:true};
 const handle=createHandler({db,service,settings:active,env:{FULLHOUSE_REMOTE_STAGING_ENABLED:'1',FULLHOUSE_STAGING_TEST_UIDS:'allowed_fake'}});
 const base={auth:{uid:'allowed_fake',token:{email_verified:true}},app:{appId:settings.appId},data:{method:'read',input:{revisionId:null}}};
 for(const patch of [{auth:undefined},{auth:{uid:'allowed_fake',token:{email_verified:false}}},{app:undefined},{app:{appId:'wrong'}},{auth:{uid:'not_allowed',token:{email_verified:true}}}])await assert.rejects(handle({...base,...patch}));
 assert.equal(accesses,0);assert.equal(settings.remoteEnabled,false);
});
test('either closed flag prevents pure handler data access even when synthetic Auth/App Check are supplied',async()=>{
 const {createHandler}=require(path.join(x.plan.artifact,'policy.cjs')),settings=JSON.parse(fs.readFileSync(path.join(x.dir,'remote-staging/settings.json')));let accesses=0;
 for(const [setting,flag]of [[false,'0'],[false,'1'],[true,'0']]){
  const handle=createHandler({db:{get doc(){accesses++;throw Error('DB');}},service:{},settings:{...settings,remoteEnabled:setting},env:{FULLHOUSE_REMOTE_STAGING_ENABLED:flag,FULLHOUSE_STAGING_TEST_UIDS:''}});
  await assert.rejects(handle({auth:{uid:'fake',token:{email_verified:true}},app:{appId:settings.appId},data:{method:'read',input:{revisionId:null}}}),{code:'unavailable'});
 }
 assert.equal(accesses,0);
});
