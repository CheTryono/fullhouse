'use strict';
const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const core=require('../trial/valid-auth-core.cjs'),probe=require('../scripts/probe-remote-staging-valid.cjs'),negative=require('../scripts/probe-remote-staging-negative.cjs');
const {setup,fixture}=require('./helpers/deployed-release.cjs'),x=setup(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-valid-test-'));
after(()=>{fs.rmSync(x.dir,{recursive:true,force:true});fs.rmSync(tmp,{recursive:true,force:true});});
const now=1806595200000,hash=probe.plan().planHash,runId='303e7ebb-8c46-40d9-8094-b73c41eec2ae',uid='synthetic_test_uid';
const ticket=()=>({kind:'closed-auth-preflight-v1',project:core.PROJECT,planHash:hash,runId,endpoint:negative.ENDPOINT,fingerprint:'a'.repeat(64),issuedAt:now,expiresAt:now+900000});
const user={uid,emailVerified:true},encode=c=>'e30.'+Buffer.from(JSON.stringify(c)).toString('base64url')+'.c3ludGhldGlj',decode=s=>Buffer.from(s,'base64url').toString();
function credentials(){const dates={iat:now/1000-10,exp:now/1000+3600};return {
 auth:{...dates,iss:'https://securetoken.google.com/'+core.PROJECT,aud:core.PROJECT,sub:uid,email_verified:true,firebase:{sign_in_provider:'password'}},
 app:{...dates,iss:'https://firebaseappcheck.googleapis.com/'+core.NUMBER,aud:['projects/'+core.PROJECT,'projects/'+core.NUMBER],sub:core.APP}};}
function browser({post,creds=credentials(),current=()=>user,t=ticket()}={}){
 let disposed=0,auths=0,apps=0;const calls=[],records=[];
 const port={current,authToken:async()=>{auths++;return encode(creds.auth);},appToken:async()=>{apps++;return encode(creds.app);},dispose:async()=>{disposed++;}};
 const request=async(url,opts)=>{calls.push({url,opts});const c=core.CASES[calls.length-1];return post?post(c,opts):new Response(JSON.stringify({error:{status:c.rpc,message:'PRIVATE_SERVER_MESSAGE'}}),{status:c.http,headers:{'content-type':'application/json'}});};
 return {calls,records,stats:()=>({disposed,auths,apps}),options:{ticket:t,planHash:hash,origin:core.ORIGINS[0],consent:true,expectedUid:uid,port,request,decode,now:()=>now,onRecord:r=>records.push(r)}};
}
function evidence(){const e=fixture(x);e.fn.url=negative.ENDPOINT;e.fn.serviceConfig.revision=negative.REVISION;e.revision.metadata.name=negative.REVISION;e.service.status.latestReadyRevisionName=negative.REVISION;e.service.status.latestCreatedRevisionName=negative.REVISION;e.service.status.traffic[0].revisionName=negative.REVISION;e.revision.status.imageDigest=e.revision.status.imageDigest.replace('sha256:'+'a'.repeat(64),negative.DIGEST);return {function:e.fn,service:e.service,revision:e.revision};}
function observer(data=evidence()){
 const calls=[];const map=new Map(Object.entries(negative.METADATA).map(([k,v])=>[v,k]));
 return {calls,options:{env:{FULLHOUSE_AUTHORIZE_VALID_PROBE:core.PROJECT,FULLHOUSE_APPROVED_VALID_PLAN:hash},mode:'before',runId,nodeVersion:'22.23.5',now:()=>now,
  execute:a=>JSON.stringify(a[0]==='version'?{'Google Cloud SDK':'592.0.0'}:{core:{project:core.PROJECT}}),getToken:()=> 'SYNTHETIC_OPERATOR_ONLY',
  fetcher:async(url,opts)=>{calls.push({url,opts});assert(map.has(url));assert.equal(opts.method,'GET');assert.equal(opts.headers.Authorization,'Bearer SYNTHETIC_OPERATOR_ONLY');return new Response(JSON.stringify(data[map.get(url)]));}}};
}
test('default and --plan are deterministic with sockets/CLI forbidden, five fixed cases and no credentials',()=>{
 const guard=path.join(tmp,'guard.cjs');fs.writeFileSync(guard,"global.fetch=()=>{throw Error('no network')};require('node:child_process').execFileSync=()=>{throw Error('no CLI')};require('node:net').Socket.prototype.connect=()=>{throw Error('no socket')};");
 for(const args of [[],['--plan']]){const p=JSON.parse(execFileSync(process.execPath,['--require',guard,path.resolve(__dirname,'../scripts/probe-remote-staging-valid.cjs'),...args],{encoding:'utf8',env:{}}));assert.equal(p.planHash,hash);assert.equal(p.cases.length,5);assert.equal(p.remoteEnabled,false);assert.equal(p.clientEnabled,false);assert(!/password|Bearer /.test(JSON.stringify(p)));}
});
test('authorized synthetic browser trial uses exact headers/endpoint/read body; only safe outcomes escape, then disposes',async()=>{
 const h=browser(),r=await core.run(h.options);assert.equal(r.status,'browser-cases-confirmed-awaiting-postflight');assert.equal(h.calls.length,5);assert.equal(h.records.length,5);core.reportCheck(r,hash,now);assert.deepEqual(h.stats(),{disposed:1,auths:1,apps:1});
 for(let i=0;i<5;i++){const {url,opts}=h.calls[i],c=core.CASES[i];assert.equal(url,negative.ENDPOINT);assert.equal(opts.body,core.BODY);assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');assert.equal(opts.cache,'no-store');assert.equal(opts.method,'POST');assert.equal('Authorization' in opts.headers,c.auth!=='missing');assert.equal('X-Firebase-AppCheck' in opts.headers,c.app!=='missing');}
 const output=JSON.stringify(r)+JSON.stringify(h.records);assert(!output.includes(encode(credentials().auth)));assert(!output.includes(encode(credentials().app)));assert(!output.includes(uid));assert(!output.includes('PRIVATE_SERVER_MESSAGE'));
});
test('wrong consent, plan, origin, endpoint, expiry or extra ticket fields stop before credentials/network',async()=>{
 for(const patch of [{consent:false},{origin:'http://localhost:5000'},{planHash:'f'.repeat(64)},{ticket:{...ticket(),project:'other'}},{ticket:{...ticket(),endpoint:'https://evil.example'}},{ticket:{...ticket(),expiresAt:now}},{ticket:{...ticket(),extra:'secret'}},{ticket:{...ticket(),issuedAt:now+100,expiresAt:now+900100}}]){const h=browser();await assert.rejects(core.run({...h.options,...patch}));assert.equal(h.calls.length,0);assert.equal(h.stats().auths,0);}
});
test('wrong UID, unverified email, wrong project/app/provider/audience and expired tokens never reach endpoint',async()=>{
 const variations=[c=>c.auth.sub='other',c=>c.auth.email_verified=false,c=>c.auth.aud='other',c=>c.auth.iss='other',c=>c.auth.firebase.sign_in_provider='custom',c=>c.auth.exp=now/1000,c=>c.app.sub='other',c=>c.app.iss='other',c=>c.app.aud=['projects/other'],c=>c.app.aud.push('projects/other'),c=>c.app.exp=now/1000];
 for(const mutate of variations){const creds=credentials();mutate(creds);const h=browser({creds}),r=await core.run(h.options);assert.equal(r.status,'stopped');assert.equal(h.calls.length,0);assert.equal(h.stats().disposed,1);}
 const h=browser({current:()=>({...user,emailVerified:false})});assert.equal((await core.run(h.options)).status,'stopped');assert.equal(h.stats().auths,0);
});
test('unexpected success, gate failure, HTML, redirect, malformed/oversized body and network loss stop at first POST',async()=>{
 for(const post of [()=>new Response('{"result":null}',{status:200,headers:{'content-type':'application/json'}}),()=>new Response('{"error":{"status":"UNAUTHENTICATED"}}',{status:401,headers:{'content-type':'application/json'}}),()=>new Response('<html>PRIVATE</html>',{status:403}),()=>new Response('',{status:302}),()=>new Response('PRIVATE_INVALID_JSON',{status:503,headers:{'content-type':'application/json'}}),()=>new Response('X'.repeat(8193),{status:503,headers:{'content-type':'application/json'}}),()=>{throw Error('PRIVATE_NETWORK_MESSAGE');}]){const h=browser({post}),r=await core.run(h.options);assert.equal(r.status,'stopped');assert.equal(h.calls.length,1);assert.equal(h.stats().disposed,1);assert(!JSON.stringify(r).includes('PRIVATE'));}
});
test('session change during token acquisition or a response stops, without a second request',async()=>{
 let selected=user;const h=browser({current:()=>selected});h.options.port.appToken=async()=>{selected={uid:'other'};return encode(credentials().app);};assert.equal((await core.run(h.options)).status,'stopped');assert.equal(h.calls.length,0);
 selected=user;const j=browser({current:()=>selected,post:c=>{selected=null;return new Response(JSON.stringify({error:{status:c.rpc}}),{status:c.http,headers:{'content-type':'application/json'}});}});assert.equal((await core.run(j.options)).status,'stopped');assert.equal(j.calls.length,1);
});
test('environment fencing rejects localhost/debug/emulator and disables only this page IndexedDB without opening/deleting origin data',()=>{
 for(const global of [{FIREBASE_APPCHECK_DEBUG_TOKEN:true},{FIREBASE_APPCHECK_DEBUG_TOKEN:false},{FIREBASE_AUTH_EMULATOR_HOST:'localhost:9099'}])assert.throws(()=>core.environment(core.ORIGINS[0],global));assert.throws(()=>core.environment('http://localhost',{}));
 const global={indexedDB:{open(){throw Error('existing data must not be touched');}}};core.environment(core.ORIGINS[0],global);assert.equal(global.indexedDB,undefined);assert.equal(Object.getOwnPropertyDescriptor(global,'indexedDB').writable,false);
});
test('metadata observation requires independent consent, exact hash, Node22 and safe CLI before any credentials',async()=>{
 for(const patch of [{env:{}},{env:{FULLHOUSE_AUTHORIZE_VALID_PROBE:core.PROJECT,FULLHOUSE_APPROVED_VALID_PLAN:'f'.repeat(64)}},{nodeVersion:'24.22.1'},{runId:'wrong'},{env:{FULLHOUSE_AUTHORIZE_VALID_PROBE:core.PROJECT,FULLHOUSE_APPROVED_VALID_PLAN:hash,GOOGLE_APPLICATION_CREDENTIALS:'never-read'}},{execute:()=>JSON.stringify({})}]){const h=observer();let count=0;await assert.rejects(probe.observe({...h.options,...patch,getToken:()=>{count++;return 'not-read';}}));assert.equal(count,0);assert.equal(h.calls.length,0);}
});
test('three preflight GETs bind the browser ticket; three postflight GETs require matching closure and a complete safe report',async()=>{
 const h=observer(),before=await probe.observe(h.options);assert.equal(before.status,'preflight-verified');assert.equal(h.calls.length,3);const b=browser({t:before.ticket}),report=await core.run(b.options);
 const after=await probe.observe({...h.options,mode:'after',report});assert.equal(after.status,'closed-auth-appcheck-confirmed');assert.equal(after.unchanged,true);assert.equal(h.calls.length,6);assert(!JSON.stringify(after).includes('SYNTHETIC_OPERATOR_ONLY'));
 const forged={...report,unexpected:'PRIVATE_TOKEN'};await assert.rejects(probe.observe({...h.options,mode:'after',report:forged}));assert.equal(h.calls.length,6);
 const objectCases={...report,cases:{...report.cases,length:5,extra:'PRIVATE_TOKEN'}};await assert.rejects(probe.observe({...h.options,mode:'after',report:objectCases}));assert.equal(h.calls.length,6);
});
test('changed closure/revision or HTTP403/404 is unverified; metadata drift after cases never becomes success',async()=>{
 for(const change of [d=>d.function.serviceConfig.environmentVariables.FULLHOUSE_REMOTE_STAGING_ENABLED='1',d=>d.service.status.latestReadyRevisionName='other']){const d=evidence();change(d);const h=observer(d),r=await probe.observe(h.options);assert.equal(r.status,'blocked');assert.equal(r.ticket,undefined);}
 for(const status of [403,404]){const h=observer(),r=await probe.observe({...h.options,fetcher:async()=>new Response('PRIVATE_BODY',{status})});assert.equal(r.status,'blocked');assert(r.observations.every(o=>o.status==='unknown'));assert(!JSON.stringify(r).includes('PRIVATE_BODY'));}
 const d=evidence(),h=observer(d),before=await probe.observe(h.options),b=browser({t:before.ticket}),report=await core.run(b.options);d.function.updateTime='changed';const r=await probe.observe({...h.options,mode:'after',report});assert.equal(r.status,'blocked');assert.equal(r.unchanged,false);
});
test('build uses only validated public config, no emulator, output not included in public/staging allowlists',async()=>{
 const config={firebase:{apiKey:'AIza'+'a'.repeat(35),projectId:core.PROJECT,appId:core.APP,authDomain:core.PROJECT+'.firebaseapp.com',storageBucket:core.PROJECT+'.firebasestorage.app',messagingSenderId:core.NUMBER}};
 const file=path.join(tmp,'config.json');fs.writeFileSync(file,JSON.stringify(config));const out=path.join(tmp,'trial');const r=await require('../scripts/build-valid-auth-trial.cjs').buildTrial({configFile:file,out});assert.equal(r.planHash,hash);assert.equal(r.deployed,false);assert.deepEqual(fs.readdirSync(out).sort(),['index.html','trial-config.js','trial.js']);
 for(const c of [{...config,emulatorUrl:'http://localhost:9099'},{firebase:{...config.firebase,projectId:'other'}},{firebase:{...config.firebase,private_key:'secret'}}])assert.throws(()=>core.publicConfig(c));
 const pages=fs.readFileSync(path.resolve(__dirname,'../.github/workflows/pages.yml'),'utf8'),staging=fs.readFileSync(path.resolve(__dirname,'../scripts/build-auth-staging.cjs'),'utf8');assert(!pages.includes('trial'));assert(!staging.includes('trial'));
 const src=fs.readFileSync(path.resolve(__dirname,'../trial/valid-auth-browser.js'),'utf8');assert(src.includes('inMemoryPersistence'));assert(src.includes('isTokenAutoRefreshEnabled:false'));assert(!/console\.|localStorage|sessionStorage|connectAuthEmulator|sendPasswordResetEmail|createUserWithEmailAndPassword/.test(src));
});
