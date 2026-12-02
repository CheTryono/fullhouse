'use strict';
const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {setup}=require('./helpers/connected-planner.cjs'),{memoryPorts}=require('./helpers/remote.cjs'),{app,emptyData,routine,event,DAY}=require('./helpers/app.cjs'),{load,plannerPort,localStore}=require('./helpers/remote-client.cjs'),{IDBFactory}=require('fake-indexeddb');
const P=require('../scripts/connected-planner-ops.cjs'),C=require('../scripts/connected-planner-controls.cjs'),T=require('../scripts/storage-trial-controls.cjs'),R=require('../scripts/storage-trial-release.cjs');
const {stagingWorkspace}=load('staging.ts'),x=setup();after(x.cleanup);
const raw=text=>JSON.stringify({...emptyData(),dayReviews:{[DAY]:{note:text,closedAt:DAY+'T00:00:00Z'}}});
function harness(fault){const ports=memoryPorts();x.owned(ports);const handler=x.runtime.createTrialHandler({...ports,settings:x.release.settings,env:x.release.env,version:'22.23.5',fault});const call=(slot,method,input,patch={})=>handler({auth:{uid:x.config.uids[slot],token:{email_verified:true}},app:{appId:x.release.settings.appId},data:{method,input},...patch});return {ports,call};}
const save=(operationId,backup,baseRevision=null)=>({operationId,backup,baseRevision});
test('offline plan, explicit dedicated build identities, closed defaults and unchanged approved rollback bytes',()=>{
 const guard=path.join(x.dir,'guard.cjs');fs.writeFileSync(guard,"global.fetch=()=>{throw Error('network forbidden')};require('node:child_process').execFileSync=()=>{throw Error('CLI forbidden')};");
 const endpoint=require('../trial/valid-auth-core.cjs').endpoint;assert.equal(endpoint('https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'),true);assert.equal(endpoint('https://remotev1-664973716762.us-central1.run.app/'),true);for(const url of ['https://another-project.example/remoteV1','http://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1','https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1?debug=1'])assert.equal(endpoint(url),false);
 const result=JSON.parse(execFileSync(process.execPath,['--require',guard,'scripts/connected-planner-ops.cjs','--plan'],{encoding:'utf8',env:{},cwd:path.resolve(__dirname,'..')}));assert.equal(result.mode,'PLAN_ONLY_NO_NETWORK');
 for(const uid of x.config.uids)assert(!JSON.stringify(x.release.plan).includes(uid));
 assert.equal(x.release.plan.profile,'planner-v1');assert(x.release.plan.args.includes('--runtime=nodejs22'));assert(x.release.plan.args.includes('--build-service-account=projects/fullhouse-staging/serviceAccounts/fullhouse-remote-build@fullhouse-staging.iam.gserviceaccount.com'));
 assert(!x.release.plan.args.some(a=>a.includes('allow-unauthenticated')));assert.equal(require('../remote-staging/settings.json').remoteEnabled,false);assert.equal(require('../staging/remote-config.example.json').enabled,false);
 assert.equal(require('../scripts/storage-trial-ops.cjs').closedRelease().plan.releaseHash,'1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af');
});
test('independent action/plan/release consent fails before credentials; no reuse of PR41 trial identity',async()=>{
 assert.throws(()=>P.prepare({...x.config,trialId:C.PREVIOUS},{out:path.join(x.dir,'bad')}));
 let operator=0;await assert.rejects(P.act('deploy',x.release,{version:'22.23.5',env:{},operator:()=>{operator++;throw Error();}}));assert.equal(operator,0);
 const env={FULLHOUSE_AUTHORIZE_CONNECTED_PLANNER:'fullhouse-staging:deploy',FULLHOUSE_APPROVED_CONNECTED_PLAN:x.release.plan.planHash,FULLHOUSE_APPROVED_CONNECTED_RELEASE:x.release.plan.releaseHash};P.gate('deploy',x.release,env,'22.23.5');
 for(const patch of [{FULLHOUSE_APPROVED_CONNECTED_PLAN:'0'.repeat(64)},{FULLHOUSE_APPROVED_CONNECTED_RELEASE:'0'.repeat(64)},{FULLHOUSE_AUTHORIZE_CONNECTED_PLANNER:'fullhouse-staging:transition'},{GOOGLE_APPLICATION_CREDENTIALS:'not-read'}])assert.throws(()=>P.gate('deploy',x.release,{...env,...patch},'22.23.5'));
});
function prior(){const p=memoryPorts();x.owned(p);const r=p.docs.get('stagingControl/remoteV1');Object.assign(r,{trialId:C.PREVIOUS,enabled:false,writesEnabled:false});x.config.uids.forEach((uid,i)=>{p.docs.set('stagingAccess/'+uid,{trialId:C.PREVIOUS,slot:i?'B':'A',enabled:false,usage:{minute:1,minuteRpc:1,day:1,dayRpc:9,dayOperations:3,totalOperations:3,reservedBytes:400,dayReadBytes:800},extra:'retained'});p.docs.set(`users/${uid}/storage/head`,{uid,revisionId:'old_confirmed_revision_'+i,sequence:3,format:1});p.docs.set(`users/${uid}/revisions/old`,{untouched:true});});return p;}
test('control transition requires exact prior closed state, preserves usage, existing heads and revisions',async()=>{
 const p=prior(),before=structuredClone([...p.docs]),result=await C.inspect(p.db,x.config);assert(result.stateHash);await assert.rejects(C.transition(p.db,x.config,'0'.repeat(64)));assert.deepEqual([...p.docs],before);
 await C.transition(p.db,x.config,result.stateHash);for(const [key,data]of before)if(key.startsWith('users/'))assert.deepEqual(p.docs.get(key),data);else if(key.startsWith('stagingAccess/')){assert.deepEqual(p.docs.get(key).usage,data.usage);assert.equal(p.docs.get(key).extra,'retained');assert.equal(p.docs.get(key).enabled,false);}
 assert.equal(p.docs.get('stagingControl/remoteV1').trialId,x.config.trialId);await assert.rejects(C.transition(p.db,x.config,result.stateHash));
});
test('unknown account, active controls, changed usage/head and absent metadata cannot be transitioned',async()=>{
 for(const mutation of [p=>p.docs.get('stagingControl/remoteV1').enabled=true,p=>p.docs.get('stagingControl/remoteV1').uidHashes.reverse(),p=>p.docs.get('stagingAccess/'+x.config.uids[0]).usage.totalOperations=24,p=>p.docs.delete(`users/${x.config.uids[0]}/storage/head`)]){const p=prior();mutation(p);const before=structuredClone([...p.docs]);await assert.rejects(C.inspect(p.db,x.config));assert.deepEqual([...p.docs],before);}
 const p=prior(),before=await C.inspect(p.db,x.config);p.docs.get('stagingAccess/'+x.config.uids[0]).usage.dayRpc++;await assert.rejects(C.transition(p.db,x.config,before.stateHash));
 const full=prior();full.docs.get('stagingAccess/'+x.config.uids[0]).usage.reservedBytes=47*1024*1024;const limited=await C.inspect(full.db,x.config);assert.equal(limited.canStart,false);const preserved=structuredClone([...full.docs]);await assert.rejects(C.transition(full.db,x.config,limited.stateHash));assert.deepEqual([...full.docs],preserved);
});
test('operational runner pins current PR41 closure, keeps transition/deploy/open separate, and never retries a failure',async()=>{
 const p=prior(),expected=await C.inspect(p.db,x.config),calls=[];
 let drift=false,denied=false,fail=false,closedPorts=0;
 const options=action=>({version:'22.23.5',env:{FULLHOUSE_AUTHORIZE_CONNECTED_PLANNER:'fullhouse-staging:'+action,FULLHOUSE_APPROVED_CONNECTED_PLAN:x.release.plan.planHash,FULLHOUSE_APPROVED_CONNECTED_RELEASE:action==='rollback'?require('../scripts/storage-trial-ops.cjs').closedRelease().plan.releaseHash:x.release.plan.releaseHash,FULLHOUSE_APPROVED_CONNECTED_STATE:expected.stateHash},operator:()=>({token:'synthetic',opts:{}}),portsFor:()=>({...p,close:async()=>{closedPorts++;}}),inspect:async(_token,target)=>{if(denied)throw Error('permission denied');return {verified:true,...P.CLOSED,revision:drift?'unexpected-revision':P.CLOSED.revision,checks:Array.from({length:7},()=>({status:'verified'}))};},execute:args=>{calls.push(args);if(fail)throw Error('uncertain deployment');return '{}';}});
 assert.equal((await P.act('preflight',x.release,options('preflight'))).stateHash,expected.stateHash);drift=true;await assert.rejects(P.act('transition',x.release,options('transition')));drift=false;denied=true;await assert.rejects(P.act('transition',x.release,options('transition')));denied=false;assert.equal(calls.length,0);
 await P.act('transition',x.release,options('transition'));assert.equal(p.docs.get('stagingControl/remoteV1').enabled,false);
 fail=true;await assert.rejects(P.act('deploy',x.release,options('deploy')));assert.equal(calls.length,1);assert.equal(p.docs.get('stagingControl/remoteV1').enabled,false);fail=false;
 assert.equal((await P.act('deploy',x.release,options('deploy'))).status,'deploy-verified');assert.equal(calls.length,2);assert(calls.every(a=>a.includes('--build-service-account=projects/fullhouse-staging/serviceAccounts/fullhouse-remote-build@fullhouse-staging.iam.gserviceaccount.com')));
 await P.act('open-write',x.release,options('open-write'));assert.equal(p.docs.get('stagingControl/remoteV1').writesEnabled,true);await assert.rejects(P.act('rollback',x.release,options('rollback')));assert.equal(calls.length,2);
 await P.act('close',x.release,options('close'));await assert.rejects(P.act('rollback',x.release,options('rollback')),/Historical vulnerable rollback retired/);assert.equal(calls.length,2);assert(closedPorts>=7);
});
test('actual arbitrary v1 edits, retry/receipt and restore preserve old heads and backup hashes',async()=>{
 const {call}=harness(),first='connected_first_revision',second='connected_second_revision',restore='connected_restore_revision';
 const a=await call(0,'save',save(first,raw('first'))),b=await call(0,'save',save(second,raw('edited'),first));assert.equal(b.sequence,2);assert.deepEqual(await call(0,'save',save(second,raw('edited'),first)),b);
 assert.deepEqual(await call(0,'inspect',{operationId:first}),a);assert.equal((await call(0,'read',{revisionId:first})).backupHash,R.hash(raw('first')));
 const restored=await call(0,'restore',{operationId:restore,baseRevision:second,restoreRevision:first});assert.equal(restored.sequence,3);assert.equal((await call(0,'read',{revisionId:null})).backup,raw('first'));assert.equal((await call(0,'read',{revisionId:second})).backup,raw('edited'));
});
test('two users, missing Auth, unverified account, App Check, owner injection and third UID fail independently',async()=>{
 const {call,ports}=harness();await call(0,'save',save('connected_private_A',raw('A')));await call(1,'save',save('connected_private_B',raw('B')));
 for(const [patch,code]of [[{auth:undefined},'unauthenticated'],[{auth:{uid:'third',token:{email_verified:true}}},'permission-denied'],[{auth:{uid:x.config.uids[0],token:{email_verified:false}}},'permission-denied'],[{app:{appId:'wrong-app'}},'permission-denied']])await assert.rejects(call(0,'read',{revisionId:null},patch),{code});
 for(const i of [0,1]){await assert.rejects(call(i,'read',{revisionId:i?'connected_private_A':'connected_private_B'}),{code:'not-found'});await assert.rejects(call(i,'read',{revisionId:null,uid:'injected'}),{code:'invalid-argument'});}
 assert.equal([...ports.docs.keys()].filter(k=>k.includes('/operations/')).length,2);
});
test('concurrent edits conflict, lost acknowledgement is idempotent, pause fences data TX and closure retains state',async()=>{
 let phase='';const {call,ports}=harness(async p=>{if(phase==='ack'&&p==='after-commit')throw Error('lost ack');if(phase==='pause'&&p==='before-transaction')ports.docs.get('stagingControl/remoteV1').writesEnabled=false;});
 phase='ack';const command=save('connected_lost_ack',raw('first'));await assert.rejects(call(0,'save',command));assert(await call(0,'inspect',{operationId:command.operationId}));phase='';await call(0,'save',command);
 const writes=await Promise.allSettled([call(0,'save',save('connected_race_1',raw('one'),command.operationId)),call(0,'save',save('connected_race_2',raw('two'),command.operationId))]);assert.equal(writes.filter(x=>x.status==='fulfilled').length,1);assert.equal(writes.find(x=>x.status==='rejected').reason.code,'failed-precondition');
 const before=await call(0,'read',{revisionId:null});phase='pause';await assert.rejects(call(0,'save',save('connected_paused_write',raw('pause'),before.revisionId)),{code:'unavailable'});assert.deepEqual(await call(0,'read',{revisionId:null}),before);
 const usage=structuredClone(ports.docs.get('stagingAccess/'+x.config.uids[0]).usage);await T.transition(ports.db,x.config,'close');assert.deepEqual(ports.docs.get('stagingAccess/'+x.config.uids[0]).usage,usage);await assert.rejects(call(0,'read',{revisionId:null}),{code:'permission-denied'});
});
test('Free denial, text size and lifetime limits preserve confirmed data',async()=>{
 const {call,ports}=harness();const first='connected_base_revision';await call(0,'save',save(first,raw('first')));
 const photo=JSON.parse(require('../trial/storage-cases.cjs').fixtures(x.config.trialId,'A').backups.freephoto);
 await assert.rejects(call(0,'save',save('connected_forbidden_photo',JSON.stringify(photo),first)),{code:'permission-denied'});await assert.rejects(call(0,'save',save('connected_large_write',raw('x'.repeat(256*1024)),first)),{code:'resource-exhausted'});assert.equal((await call(0,'read',{revisionId:null})).revisionId,first);
 const expired=x.runtime.createTrialHandler({...ports,settings:x.release.settings,env:x.release.env,clock:()=>x.config.expiresAtMs,version:'22.23.5'});await assert.rejects(expired({auth:{uid:x.config.uids[0],token:{email_verified:true}},app:{appId:x.release.settings.appId},data:{method:'read',input:{revisionId:null}}}),{code:'unavailable'});
});
const config={projectId:'fullhouse-staging',appId:'1:664973716762:web:c8407ddc2d0dc3ef8090a3',authDomain:'fullhouse-staging.firebaseapp.com',storageBucket:'fullhouse-staging.firebasestorage.app',enabled:true,appCheckSiteKey:'synthetic-key'};
function user(uid){return {uid,emailVerified:true,getIdTokenResult:async()=>({token:'synthetic-auth',claims:{aud:config.projectId,iss:'https://securetoken.google.com/'+config.projectId,sub:uid}})};}
test('durable connected scope survives reopen and rejects PR41/ordinary/other-account journals including missing scope',async()=>{
 const db=new IDBFactory(),request=async()=>new Response(JSON.stringify({result:null}));let current=user('A');const make=(trial,connected)=>stagingWorkspace(config,'https://fullhouse-staging.web.app',current.uid,()=>current,async()=> 'synthetic-app',db,request,trial,connected);
 const old=await make({id:x.config.trialId,makeId:()=> 'stable_previous_trial_op'},false);await old.session.open();old.session.stage(raw('prior'));await old.session.retry();const previous=old.session.exportPending();
 const a=await make(undefined,true);await a.session.open();assert.equal(a.session.pending,null);await assert.rejects(a.session.recoverPacket(previous,true));a.session.stage(raw('pending'));await a.session.retry();const packet=a.session.exportPending(),op=a.session.pending.operationId;a.store.close();const next=await make(undefined,true);await next.session.open();assert.equal(next.session.pending.operationId,op);
 const missing=JSON.parse(packet);delete missing.scope;next.store.close();const own=await stagingWorkspace(config,'https://fullhouse-staging.web.app','A',()=>current,async()=> 'app',new IDBFactory(),request,undefined,true);await own.session.open();await assert.rejects(own.session.recoverPacket(JSON.stringify(missing),true));own.store.close();current=user('B');const b=await make(undefined,true);await b.session.open();await assert.rejects(b.session.recoverPacket(packet,true));await assert.rejects(b.session.recoverPacket(JSON.stringify(missing),true));assert.equal(b.session.pending,null);old.store.close();b.store.close();
});
test('delayed credentials/session change never mounts another account or accepts its response',async()=>{
 const factory=new IDBFactory();let current=user('A'),release;const workspace=await stagingWorkspace(config,'https://fullhouse-staging.web.app','A',()=>current,async()=> 'app',factory,()=>new Promise(r=>{release=r;}),undefined,true);const open=workspace.session.open();while(!release)await new Promise(r=>setImmediate(r));current=user('B');release(new Response(JSON.stringify({result:{revisionId:'connected_late_revision',backup:raw('A'),backupHash:R.hash(raw('A'))}})));await open;assert.equal(workspace.session.ready,false);assert.equal(workspace.session.confirmed,null);workspace.store.close();
});
test('real Planner methods retain historical guardrails and stage only through the shared pending port',async()=>{
 const {RemoteSession}=load('session.ts'),store=localStore(),session=new RemoteSession('demo_A',store,{read:async()=>null,inspect:async()=>null,save:async()=>{throw Error('offline');},restore:async()=>{throw Error();}},()=>true);await session.open();
 const data={...emptyData(),routines:[routine()],events:[event()],logs:{['event@'+DAY]:{completed:true,checkedSteps:['step'],note:'original'}}};session.confirmed={revisionId:'confirmed_planner_baseline',backup:JSON.stringify(data),backupHash:R.hash(JSON.stringify(data))};
 const h=app({workspace:plannerPort(session,store,()=>true,()=>{},undefined,()=>{}),useLoadedData:true});assert.equal(h.controller.save({...data,events:[{...data.events[0],time:'10:00'}]}),false);assert.equal(session.pending,null);
 assert.equal(h.controller.save({...data,dayReviews:{[DAY]:{note:'own review',closedAt:DAY+'T00:00:00Z'}}}),true);assert(session.pending);assert.match(h.controller.state.toast,/pendientes/);assert.equal(h.controller.save(data),false);assert.equal(h.storage.get('fullhouse-v01'),undefined);
});
test('opt-in build exposes no UIDs, excludes labs/config files and normal staging stays local',async()=>{
 const cfg={firebase:{apiKey:'AIza'+'a'.repeat(35),projectId:config.projectId,authDomain:config.authDomain,storageBucket:config.storageBucket,appId:config.appId,messagingSenderId:'664973716762'}},file=path.join(x.dir,'public.json');fs.writeFileSync(file,JSON.stringify(cfg));
 const out=path.join(x.dir,'page');await require('../scripts/build-connected-planner.cjs').buildPage(x.release,{configFile:file,out});const files=fs.readdirSync(out);assert(files.includes('app.js'));assert(files.includes('connected-planner.js'));assert(!files.some(f=>/local\.json|history|storage-trial|\.map$/.test(f)));
 const js=fs.readFileSync(path.join(out,'connected-config.js'),'utf8');for(const uid of x.config.uids)assert(!js.includes(uid));assert.equal(fs.readFileSync(path.join(out,'app.js'),'utf8'),fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8'));
 const normal=await require('../scripts/build-auth-staging.cjs').buildStaging({configFile:file,out:path.join(x.dir,'normal')});assert(!fs.readdirSync(normal.out).some(f=>/connected|remote|trial/.test(f)));assert(!fs.readFileSync(path.join(normal.out,'auth.js'),'utf8').includes('cloudfunctions.net/remoteV1'));
});
