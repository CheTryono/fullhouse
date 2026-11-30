'use strict';
// Node22 Functions Framework, synthetic SDK verification, loopback only.
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),net=require('node:net'),{spawn}=require('node:child_process');
const {setup}=require('../helpers/storage-trial.cjs');assert.equal(process.versions.node.split('.')[0],'22','Use Node22 for this runtime test.');
async function launch(t,expired=false){
 const x=setup();if(expired){const file=path.join(x.release.plan.artifact,'settings.json'),s=JSON.parse(fs.readFileSync(file));s.trial.createdAtMs=Date.now()-10800000;s.trial.expiresAtMs=s.trial.createdAtMs+7200000;fs.writeFileSync(file,JSON.stringify(s));}
 const socket=net.createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const framework=path.join(path.dirname(require.resolve('@google-cloud/functions-framework')),'main.js'),child=spawn(process.execPath,['--require',path.resolve(__dirname,'../helpers/negative-runtime-preload.cjs'),framework,'--source='+x.release.plan.artifact,'--target=remoteV1','--signature-type=http','--port='+port],{env:{...x.release.env,NODE_PATH:path.resolve(__dirname,'../../remote/node_modules'),FULLHOUSE_LOCAL_SYNTHETIC_VERIFY:'1'},stdio:['ignore','pipe','pipe','ipc']});
 const exited=new Promise(r=>{child.once('error',()=>r({failed:true}));child.once('close',()=>r({failed:true}));});let ready;const serving=new Promise(r=>{ready=r;});child.stdout.on('data',b=>{if(b.toString().includes('Serving function...'))ready({ready:true});});child.stderr.on('data',()=>{});
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null)child.kill();await exited;x.cleanup();});let timer;try{const r=await Promise.race([serving,exited,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('startup timeout')),10000);})]);assert.equal(r.ready,true);}finally{clearTimeout(timer);}
 return {request:async headers=>{const r=await fetch('http://127.0.0.1:'+port,{method:'POST',headers:{'content-type':'application/json',...headers},body:'{"data":{"method":"read","input":{"revisionId":null}}}',signal:AbortSignal.timeout(5000)});const j=await r.json();return {http:r.status,rpc:j.error?.status};},stats:()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('stats timeout')),3000);const cb=m=>{if(m?.type==='local-test-stats'){clearTimeout(timer);child.off('message',cb);resolve(m.state);}};child.on('message',cb);child.send({type:'local-test-stats'});})};
}
test('new active artifact starts without legacy project aliases; missing Auth/unlisted UID rejected before data clients',async t=>{
 const app=await launch(t),check={'X-Firebase-AppCheck':'synthetic-app-accepted'};assert.deepEqual(await app.request(check),{http:401,rpc:'UNAUTHENTICATED'});assert.deepEqual(await app.request({...check,Authorization:'Bearer synthetic-auth-accepted'}),{http:403,rpc:'PERMISSION_DENIED'});const s=await app.stats();assert.equal(s.dataClientLoads,0);assert.equal(s.outboundAttempts,0);assert.equal(s.credentialReads,0);
});
test('expired artifact still starts for recovery; requests close with 503 before any data access',async t=>{
 const app=await launch(t,true);assert.deepEqual(await app.request({'X-Firebase-AppCheck':'synthetic-app-accepted'}),{http:503,rpc:'UNAVAILABLE'});const s=await app.stats();assert.equal(s.dataClientLoads,0);assert.equal(s.outboundAttempts,0);assert.equal(s.credentialReads,0);
});
