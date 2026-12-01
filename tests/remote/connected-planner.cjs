'use strict';
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{createRequire}=require('node:module');
const {setup}=require('../helpers/connected-planner.cjs'),C=require('../../scripts/connected-planner-controls.cjs'),T=require('../../scripts/storage-trial-controls.cjs'),x=setup(),admin=createRequire(path.resolve(__dirname,'../../remote/package.json'));
const {initializeApp,deleteApp}=admin('firebase-admin/app'),{getFirestore,Timestamp}=admin('firebase-admin/firestore'),{getStorage}=admin('firebase-admin/storage'),{getAuth}=admin('firebase-admin/auth');
const project='demo-fullhouse-remote',ids=['emulated_connected_first','emulated_connected_second','emulated_connected_restore'];let app,db,handle;const actors=[];
const raw=note=>JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{},dayReviews:{'2030-01-07':{note,closedAt:'2030-01-07T00:00:00Z'}}});
before(async()=>{
 assert.equal(process.env.GCLOUD_PROJECT,project);assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8088');assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9098');assert.equal(process.env.GOOGLE_APPLICATION_CREDENTIALS,undefined);
 process.env.FIREBASE_STORAGE_EMULATOR_HOST='127.0.0.1:9198';app=initializeApp({projectId:project,storageBucket:project+'.appspot.com'},'connected-planner-emulator');db=getFirestore(app);
 for(const [i,uid]of x.config.uids.entries()){
  const email='connected'+i+'@example.test',password='Synthetic-Only-2040!';await getAuth(app).createUser({uid,email,password,emailVerified:true});
  const r=await fetch('http://127.0.0.1:9098/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});assert.equal(r.status,200);const decoded=await getAuth(app).verifyIdToken((await r.json()).idToken);actors.push({uid:decoded.uid,token:decoded});
 }
 const seed=require(path.join(x.release.plan.artifact,'media.cjs')).createMediaService({db,bucket:getStorage(app).bucket(),now:()=>Timestamp.now(),trialUids:x.config.uids});
 for(const [i,actor]of actors.entries()){let baseRevision=null;for(let n=1;n<=3;n++){const operationId='prior_trial_revision_'+i+'_'+n;await seed.save(actor,{operationId,baseRevision,backup:raw('PR41 seed '+n)});baseRevision=operationId;}}
 const p=db.doc('stagingControl/remoteV1');await p.set({trialId:C.PREVIOUS,expiresAtMs:Date.now()-1,uidHashes:x.release.settings.trial.uidHashes,enabled:false,writesEnabled:false});
 for(const [i,uid]of x.config.uids.entries()){
  await db.doc('stagingAccess/'+uid).set({trialId:C.PREVIOUS,slot:i?'B':'A',enabled:false,usage:{minute:1,minuteRpc:1,day:1,dayRpc:4,dayOperations:3,totalOperations:3,reservedBytes:400,dayReadBytes:800}});
 }
 const observed=await C.inspect(db,x.config);await C.transition(db,x.config,observed.stateHash);
 await T.transition(db,x.config,'open-write');handle=x.runtime.createTrialHandler({db,bucket:getStorage(app).bucket(),now:()=>Timestamp.now(),settings:x.release.settings,env:x.release.env,version:'22.23.5'});
});
after(async()=>{if(app)await deleteApp(app);x.cleanup();});
const call=(i,method,input,patch={})=>handle({auth:actors[i],app:{appId:x.release.settings.appId},data:{method,input},...patch});
test('arbitrary Planner v1 text saves publish immutable snapshots/receipts, preserving cumulative previous usage',async()=>{
 for(const i of [0,1]){const op=ids[0]+'_'+i,r=await call(i,'save',{operationId:op,baseRevision:'prior_trial_revision_'+i+'_3',backup:raw('own '+i)});assert.equal(r.backupHash,require('../../scripts/storage-trial-release.cjs').hash(raw('own '+i)));assert.deepEqual(await call(i,'inspect',{operationId:op}),r);const usage=(await db.doc('stagingAccess/'+x.config.uids[i]).get()).data().usage;assert.equal(usage.totalOperations,4);assert(usage.reservedBytes>400);}
});
test('independent sessions conflict, missing Auth and bidirectional foreign reads fail without replacing heads',async()=>{
 const base=ids[0]+'_0',race=await Promise.allSettled([call(0,'save',{operationId:ids[1]+'_a',baseRevision:base,backup:raw('a')}),call(0,'save',{operationId:ids[1]+'_b',baseRevision:base,backup:raw('b')})]);assert.equal(race.filter(r=>r.status==='fulfilled').length,1);assert.equal(race.find(r=>r.status==='rejected').reason.code,'failed-precondition');
 for(const i of [0,1])await assert.rejects(call(i,'read',{revisionId:ids[0]+'_'+(1-i)}),{code:'not-found'});await assert.rejects(call(0,'read',{revisionId:null},{auth:undefined}),{code:'unauthenticated'});
});
test('lost response recovers by receipt; restore adds a revision and close retains snapshots and usage',async()=>{
 let lost=true;const uncertain=x.runtime.createTrialHandler({db,bucket:getStorage(app).bucket(),now:()=>Timestamp.now(),settings:x.release.settings,env:x.release.env,version:'22.23.5',fault:async p=>{if(lost&&p==='after-commit')throw Error('simulated lost response');}}),request={auth:actors[1],app:{appId:x.release.settings.appId},data:{method:'save',input:{operationId:ids[1]+'_1',baseRevision:ids[0]+'_1',backup:raw('second')}}};await assert.rejects(uncertain(request));lost=false;assert(await call(1,'inspect',{operationId:ids[1]+'_1'}));await uncertain(request);
 await call(1,'restore',{operationId:ids[2],baseRevision:ids[1]+'_1',restoreRevision:ids[0]+'_1'});assert.equal((await call(1,'read',{revisionId:null})).backup,raw('own 1'));assert.equal((await call(1,'read',{revisionId:ids[1]+'_1'})).backup,raw('second'));
 const access=db.doc('stagingAccess/'+x.config.uids[1]),before=(await access.get()).data().usage;await T.transition(db,x.config,'close');assert.deepEqual((await access.get()).data().usage,before);await assert.rejects(call(1,'read',{revisionId:null}),{code:'permission-denied'});
});
