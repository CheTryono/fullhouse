'use strict';
// Actual Node22 Functions Framework + reviewed artifact. Only loopback requests.
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os'),net=require('node:net'),{spawn}=require('node:child_process');
const g=require('../../scripts/remote-staging-gcloud.cjs'),probe=require('../../scripts/probe-remote-staging-negative.cjs');
assert.equal(process.versions.node.split('.')[0],'22','Run local backend tests with Node22.');
const root=path.resolve(__dirname,'../..'),framework=path.join(path.dirname(require.resolve('@google-cloud/functions-framework')),'main.js');
async function launch(t,synthetic){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-negative-local-')),plan=g.prepare({out:path.join(dir,'artifact'),env:{}});g.verifyPlan(plan,{expectedOut:plan.artifact});assert.notEqual(plan.releaseHash,require('../../scripts/verify-remote-staging-release.cjs').EXPECTED.releaseHash);assert.equal(require('../../scripts/historical-closed-release.cjs').historical().plan.releaseHash,require('../../scripts/verify-remote-staging-release.cjs').EXPECTED.releaseHash);
 const reservation=net.createServer();await new Promise(r=>reservation.listen(0,'127.0.0.1',r));const port=reservation.address().port;await new Promise(r=>reservation.close(r));
 const child=spawn(process.execPath,['--require',path.join(root,'tests/helpers/negative-runtime-preload.cjs'),framework,`--source=${plan.artifact}`,'--target=remoteV1','--signature-type=http',`--port=${port}`],
  {env:{...g.ENV,NODE_PATH:path.join(root,'remote/node_modules'),FULLHOUSE_LOCAL_SYNTHETIC_VERIFY:synthetic?'1':'0'},stdio:['ignore','pipe','pipe','ipc']});
 const exit=new Promise(resolve=>{child.once('error',()=>resolve({failed:true}));child.once('close',()=>resolve({failed:true}));});
 let ready;const serving=new Promise(resolve=>{ready=resolve;});
 // Never print SDK logs, which can include rejected input in other SDK versions.
 child.stdout.on('data',b=>{if(b.toString().includes('Serving function...'))ready({serving:true});});child.stderr.on('data',()=>{});
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null)child.kill();await exit;fs.rmSync(dir,{recursive:true,force:true});});
 let timer;try{const result=await Promise.race([serving,exit,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Local startup timeout')),10000);})]);assert.equal(result.serving,true,'Local framework did not start');}finally{clearTimeout(timer);}
 return {url:`http://127.0.0.1:${port}`,stats:()=>new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>{child.off('message',receive);reject(Error('Local stats timeout'));},3000);
  function receive(message){if(message?.type==='local-test-stats'){clearTimeout(timeout);child.off('message',receive);resolve(message.state);}}
  child.on('message',receive);child.send({type:'local-test-stats'});
 })};
}
async function request(app,headers={},body=JSON.stringify({data:{method:'read',input:{revisionId:null}}})){
 const response=await fetch(app.url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body,signal:AbortSignal.timeout(5000)});
 const result=await response.json();return {http:response.status,rpc:result.error?.status};
}
function noData(s){assert.equal(s.outboundAttempts,0);assert.equal(s.dataClientLoads,0);assert.equal(s.credentialReads,0);}
test('real SDK rejects the five remote-plan inputs locally before handler/data clients, without certificate or data network calls',async t=>{
 const app=await launch(t,false);
 for(const c of probe.cases()){const r=await request(app,c.headers,c.body);assert.equal(r.http,c.http,c.id);assert.equal(r.rpc,c.rpc,c.id);}
 const s=await app.stats();noData(s);assert.equal(s.handlerCalls,0);assert(s.authVerifications>=2);assert(s.appVerifications>=2);
 // Verification may initialize an Auth/App Check Admin app: NOT a data client.
 assert(s.verificationApps>=1);
});
test('synthetic verifier outcomes isolate SDK Auth/App Check gates and expose the closed-backend masking limit',async t=>{
 const app=await launch(t,true),auth={Authorization:'Bearer synthetic-auth-accepted'},check={'X-Firebase-AppCheck':'synthetic-app-accepted'};
 assert.deepEqual(await request(app,{Authorization:'Bearer synthetic-auth-rejected',...check}),{http:401,rpc:'UNAUTHENTICATED'});
 assert.deepEqual(await request(app,auth),{http:401,rpc:'UNAUTHENTICATED'});
 assert.deepEqual(await request(app,{...auth,'X-Firebase-AppCheck':'synthetic-app-rejected'}),{http:401,rpc:'UNAUTHENTICATED'});
 let s=await app.stats();noData(s);assert.equal(s.handlerCalls,0);
 assert.deepEqual(await request(app,{...auth,...check}),{http:503,rpc:'UNAVAILABLE'});
 assert.deepEqual(await request(app,check),{http:503,rpc:'UNAVAILABLE'});
 s=await app.stats();noData(s);assert.equal(s.handlerCalls,2);
});
