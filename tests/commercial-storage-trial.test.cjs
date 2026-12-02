'use strict';
const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {memoryPorts}=require('./helpers/remote.cjs'),{setup,ownedControls}=require('./helpers/storage-trial.cjs'),R=require('../scripts/storage-trial-release.cjs'),C=require('../scripts/storage-trial-controls.cjs'),ops=require('../scripts/storage-trial-ops.cjs');
const x=setup();after(x.cleanup);const f=x.fixture('A'),b=x.fixture('B');
function harness({fault,clock=()=>Date.now()}={}){const ports=memoryPorts();ownedControls(ports,x);const handle=x.runtime.createTrialHandler({...ports,settings:x.release.settings,env:x.release.env,version:'22.23.5',clock,fault});const call=(slot,method,input,patch={})=>handle({auth:x.auth(slot),app:{appId:x.release.settings.appId},data:{method,input},...patch});return {ports,call};}
const save=(fixture,key,base=null)=>({operationId:fixture.ids[key],baseRevision:base,backup:fixture.backups[key]});
test('offline default has no network/CLI and private plan contains no UID or token values',()=>{
 const guard=path.join(x.dir,'guard.cjs');fs.writeFileSync(guard,"global.fetch=()=>{throw Error('network forbidden')};require('node:child_process').execFileSync=()=>{throw Error('CLI forbidden')};require('node:net').Socket.prototype.connect=()=>{throw Error('socket forbidden')};");
 const result=JSON.parse(execFileSync(process.execPath,['--require',guard,path.resolve(__dirname,'../scripts/storage-trial-ops.cjs'),'--plan'],{encoding:'utf8',env:{}}));assert.equal(result.mode,'PLAN_ONLY_NO_NETWORK');assert.equal(result.accounts,2);
 const text=JSON.stringify(x.release.plan);for(const uid of x.config.uids)assert(!text.includes(uid));assert.equal(x.release.plan.args.some(a=>/allow-unauthenticated|set-iam-policy/.test(a)),false);assert(x.release.plan.args.includes('--build-service-account=projects/fullhouse-staging/serviceAccounts/fullhouse-remote-build@fullhouse-staging.iam.gserviceaccount.com'));
 assert.equal(require('../remote-staging/settings.json').remoteEnabled,false);assert.equal(require('../staging/remote-config.example.json').enabled,false);assert.notEqual(require('../scripts/remote-staging-gcloud.cjs').prepare({env:{}}).releaseHash,require('../scripts/verify-remote-staging-release.cjs').EXPECTED.releaseHash);assert.equal(require('../scripts/storage-trial-ops.cjs').closedRelease().plan.releaseHash,require('../scripts/verify-remote-staging-release.cjs').EXPECTED.releaseHash);
});
test('exactly two identities, private expiry, artifact mutations and independent operation/hash approvals fail closed',async()=>{
 for(const change of [c=>c.uids.push('third'),c=>c.uids[1]=c.uids[0],c=>c.expiresAtMs++,c=>c.expiresAtMs=String(c.expiresAtMs),c=>c.uids[0]='PASTE_A']){const c=structuredClone(x.config);change(c);assert.throws(()=>R.configCheck(c));}
 const env={FULLHOUSE_AUTHORIZE_STORAGE_TRIAL:'fullhouse-staging:deploy',FULLHOUSE_APPROVED_STORAGE_PLAN:x.release.plan.planHash,FULLHOUSE_APPROVED_STORAGE_RELEASE:x.release.plan.releaseHash};
 ops.gate('deploy',x.release,env,'22.23.5');for(const patch of [{FULLHOUSE_AUTHORIZE_STORAGE_TRIAL:'fullhouse-staging:open-write'},{FULLHOUSE_APPROVED_STORAGE_PLAN:'0'.repeat(64)},{FULLHOUSE_APPROVED_STORAGE_RELEASE:'0'.repeat(64)},{GOOGLE_APPLICATION_CREDENTIALS:'never-read'}])assert.throws(()=>ops.gate('deploy',x.release,{...env,...patch},'22.23.5'));
 const file=path.join(x.release.plan.artifact,'settings.json'),prior=fs.readFileSync(file);fs.appendFileSync(file,' ');assert.throws(()=>R.prepare(x.config,{out:path.dirname(x.release.plan.artifact)}));fs.writeFileSync(file,prior);
 const linkOut=path.join(x.dir,'private-link-fixture'),linked=R.prepare(x.config,{out:linkOut}),privateEnvFile=linked.plan.envFile;
 fs.renameSync(privateEnvFile,privateEnvFile+'.original');fs.symlinkSync(privateEnvFile+'.original',privateEnvFile);
 try{assert.throws(()=>R.prepare(x.config,{out:linkOut}));}finally{fs.unlinkSync(privateEnvFile);fs.renameSync(privateEnvFile+'.original',privateEnvFile);}
 let operator=0;await assert.rejects(ops.act('deploy',x.release,{env:{},nodeVersion:'22.23.5',getOperator:()=>{operator++;throw Error();}}));assert.equal(operator,0);
});
test('missing Auth, wrong app, unverified email, third UID and invalid allowlist touch no data',async()=>{
 const {ports,call}=harness();const before=JSON.stringify([...ports.docs]);
 for(const [patch,code]of [[{auth:undefined},'unauthenticated'],[{auth:{uid:x.config.uids[0],token:{email_verified:false}}},'permission-denied'],[{auth:{uid:'synthetic_third',token:{email_verified:true}}},'permission-denied'],[{app:{appId:'wrong'}},'permission-denied']])await assert.rejects(call('A','read',{revisionId:null},patch),{code});
 assert.equal(JSON.stringify([...ports.docs]),before);assert.equal(ports.objects.size,0);
 assert.throws(()=>x.runtime.validate(x.release.settings,{...x.release.env,FULLHOUSE_STAGING_TEST_UIDS:x.config.uids.concat('third').join(',')},'22.23.5'));
});
test('save/read confirm exact synthetic hashes, independent sessions see persistence, retry does not duplicate receipts',async()=>{
 const {ports,call}=harness(),cmd=save(f,'first'),receipt=await call('A','save',cmd);assert.equal(receipt.revisionId,cmd.operationId);
 assert.deepEqual(await call('A','save',cmd),receipt);assert.deepEqual(await call('A','inspect',{operationId:cmd.operationId}),receipt);
 const fresh=x.runtime.createTrialHandler({...ports,settings:x.release.settings,env:x.release.env,version:'22.23.5'}),r=await fresh({auth:x.auth('A'),app:{appId:x.release.settings.appId},data:{method:'read',input:{revisionId:null}}});assert.equal(r.backup,f.backups.first);assert.equal(r.backupHash,R.hash(f.backups.first));
 assert.equal([...ports.docs.keys()].filter(k=>k.includes('/operations/')).length,1);
 await assert.rejects(call('A','save',{...cmd,backup:f.backups.second}),{code:'already-exists'});
});
test('bidirectional isolation includes foreign revision/receipt/restore and injected owner; own head stays intact',async()=>{
 const {ports,call}=harness();await call('A','save',save(f,'first'));await call('B','save',save(b,'first'));
 for(const [slot,own,foreign]of [['A',f,b],['B',b,f]]){
  const before=await call(slot,'read',{revisionId:null});await assert.rejects(call(slot,'read',{revisionId:foreign.ids.first}),{code:'not-found'});assert.equal(await call(slot,'inspect',{operationId:foreign.ids.first}),null);
  await assert.rejects(call(slot,'restore',{operationId:own.ids.foreignrestore,baseRevision:own.ids.first,restoreRevision:foreign.ids.first}),{code:'permission-denied'});
  await assert.rejects(call(slot,'read',{revisionId:null,uid:'injected'}),{code:'invalid-argument'});assert.deepEqual(await call(slot,'read',{revisionId:null}),before);
 }
 assert.equal([...ports.docs.keys()].filter(k=>k.includes('/revisions/')).length,2);
});
test('two writers with one base commit only one; stale candidate remains unconfirmed',async()=>{
 const {call}=harness();await call('A','save',save(f,'first'));
 const results=await Promise.allSettled([call('A','save',save(f,'race1',f.ids.first)),call('A','save',save(f,'race2',f.ids.first))]);assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.find(r=>r.status==='rejected').reason.code,'failed-precondition');
 const winner=results.find(r=>r.status==='fulfilled').value.revisionId,loser=winner===f.ids.race1?f.ids.race2:f.ids.race1;assert.equal(await call('A','inspect',{operationId:loser}),null);assert.equal((await call('A','read',{revisionId:null})).revisionId,winner);
});
test('lost acknowledgement recovers exact receipt; rollback within data TX leaves no head/receipt',async()=>{
 for(const phase of ['transaction','after-commit']){
  let fail=true;const {call,ports}=harness({fault:async p=>{if(fail&&p===phase)throw Error('synthetic failure');}});
  await assert.rejects(call('A','save',save(f,'first')));fail=false;
  if(phase==='transaction'){assert.equal(ports.docs.has(`users/${x.config.uids[0]}/storage/head`),false);assert.equal(await call('A','inspect',{operationId:f.ids.first}),null);}
  const r=await call('A','save',save(f,'first'));assert.equal(r.sequence,1);assert.deepEqual(await call('A','inspect',{operationId:f.ids.first}),r);
 }
});
test('write pause fences final publication even after uploads; read/inspect remain available, closure preserves quotas/data',async()=>{
 let stop=false;const {ports,call}=harness({fault:async p=>{if(stop&&p==='before-transaction')ports.docs.get('stagingControl/remoteV1').writesEnabled=false;}});
 await call('A','save',save(f,'first'));stop=true;await assert.rejects(call('A','save',save(f,'second',f.ids.first)),{code:'unavailable'});
 assert.equal((await call('A','read',{revisionId:null})).revisionId,f.ids.first);assert.equal(await call('A','inspect',{operationId:f.ids.second}),null);assert(ports.objects.size>=2,'uploaded orphan is retained, never called a confirmed revision');
 const access='stagingAccess/'+x.config.uids[0],usage=structuredClone(ports.docs.get(access).usage);await C.transition(ports.db,x.config,'close');assert.deepEqual(ports.docs.get(access).usage,usage);
 await assert.rejects(call('A','read',{revisionId:null}),{code:'permission-denied'});assert(ports.docs.has(`users/${x.config.uids[0]}/operations/${f.ids.first}`));
});
test('restore creates a new receipt preserving later revisions; Free photo cannot change confirmed data',async()=>{
 const {ports,call}=harness();await call('A','save',save(f,'first'));await call('A','save',save(f,'second',f.ids.first));
 await assert.rejects(call('A','save',save(f,'freephoto',f.ids.second)),{code:'permission-denied'});assert.equal((await call('A','read',{revisionId:null})).revisionId,f.ids.second);
 const r=await call('A','restore',{operationId:f.ids.restore,baseRevision:f.ids.second,restoreRevision:f.ids.first});assert.equal(r.sequence,3);assert.equal((await call('A','read',{revisionId:null})).backup,f.backups.first);assert.equal((await call('A','read',{revisionId:f.ids.second})).backup,f.backups.second);
 assert.equal([...ports.objects.keys()].some(k=>k.includes('/photos/')),false);
 await assert.rejects(call('A','save',{...save(f,'race1',f.ids.restore),backup:JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{},personal:'not-allowed'})}),{code:'permission-denied'});
});
test('empty-account preflight rejects existing data, collections, objects or controls without modifying them',async()=>{
 for(const kind of ['control','document','collection','object']){
  const p=memoryPorts(),baseDoc=p.db.doc;p.db.doc=key=>({...baseDoc(key),listCollections:async()=>kind==='collection'?[{}]:[]});p.bucket.getFiles=async()=>[kind==='object'?[{}]:[]];
  if(kind==='control')p.docs.set('stagingControl/remoteV1',{enabled:false});if(kind==='document')p.docs.set('users/'+x.config.uids[0],{original:true});
  const before=JSON.stringify([...p.docs]);await assert.rejects(C.createControls(p,x.config));assert.equal(JSON.stringify([...p.docs]),before);
 }
 const p=memoryPorts(),base=p.db.doc;p.db.doc=key=>({...base(key),listCollections:async()=>[]});p.bucket.getFiles=async()=>[[]];await C.createControls(p,x.config);assert.equal((await C.state(p.db,x.config)).enabled,false);
 await C.transition(p.db,x.config,'open-read');assert.equal((await C.state(p.db,x.config)).accounts[1].enabled,false);await C.transition(p.db,x.config,'open-write');assert((await C.state(p.db,x.config)).accounts.every(a=>a.enabled));
});
test('expiry closes requests but explicit close remains possible; an owner-mismatched control is never overwritten',async()=>{
 const {ports,call}=harness({clock:()=>x.config.expiresAtMs});await assert.rejects(call('A','read',{revisionId:null}),{code:'unavailable'});await C.transition(ports.db,x.config,'close',x.config.expiresAtMs+1);
 ports.docs.get('stagingControl/remoteV1').trialId='other';const before=JSON.stringify([...ports.docs]);await assert.rejects(C.transition(ports.db,x.config,'close'));assert.equal(JSON.stringify([...ports.docs]),before);
});
test('unexpected account data appearing after preflight is never returned, adopted or overwritten by the fixed corpus',async()=>{
 const {ports,call}=harness(),foreign='unrelated_existing_revision_0001',raw=JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{original:{completed:false,checkedSteps:[],note:'Existing untouched'}}});
 await require('../remote/service.cjs').createService(ports).save(x.auth('A'),{operationId:foreign,baseRevision:null,backup:raw});
 const head=structuredClone(ports.docs.get(`users/${x.config.uids[0]}/storage/head`)),objects=[...ports.objects].map(([k,v])=>[k,R.hash(v)]);
 await assert.rejects(call('A','read',{revisionId:null}),{code:'data-loss'});await assert.rejects(call('A','save',save(f,'first',foreign)),{code:'data-loss'});
 assert.deepEqual(ports.docs.get(`users/${x.config.uids[0]}/storage/head`),head);assert.deepEqual([...ports.objects].map(([k,v])=>[k,R.hash(v)]),objects);
});
