'use strict';
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{createRequire}=require('node:module');
const {setup}=require('../helpers/storage-trial.cjs'),C=require('../../scripts/storage-trial-controls.cjs'),x=setup(),admin=createRequire(path.resolve(__dirname,'../../remote/package.json'));
const {initializeApp,deleteApp}=admin('firebase-admin/app'),{getFirestore,Timestamp}=admin('firebase-admin/firestore'),{getStorage}=admin('firebase-admin/storage'),{getAuth}=admin('firebase-admin/auth');
const project='demo-fullhouse-remote';let app,ports,handle,actors=[];
before(async()=>{
 assert.equal(process.env.GCLOUD_PROJECT,project);assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8088');assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9098');assert.equal(process.env.GOOGLE_APPLICATION_CREDENTIALS,undefined);
 process.env.FIREBASE_STORAGE_EMULATOR_HOST='127.0.0.1:9198';app=initializeApp({projectId:project,storageBucket:project+'.appspot.com'},'two-account-trial');ports={db:getFirestore(app),bucket:getStorage(app).bucket(),now:()=>Timestamp.now()};
 for(const [i,uid]of x.config.uids.entries()){
  const email='trial'+i+'@example.test',password='Synthetic-Only-2040!';await getAuth(app).createUser({uid,email,password,emailVerified:true});
  const r=await fetch('http://127.0.0.1:9098/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});const json=await r.json();assert.equal(r.status,200);const decoded=await getAuth(app).verifyIdToken(json.idToken);actors.push({uid:decoded.uid,token:decoded});
 }
 await C.createControls(ports,x.config);await C.transition(ports.db,x.config,'open-write');handle=x.runtime.createTrialHandler({...ports,settings:x.release.settings,env:x.release.env,version:'22.23.5'});
});
after(async()=>{if(app)await deleteApp(app);x.cleanup();});
const call=(slot,method,input,patch={})=>handle({auth:actors[slot==='A'?0:1],app:{appId:x.release.settings.appId},data:{method,input},...patch});
const f=x.fixture('A'),b=x.fixture('B'),cmd=(f,k,base=null)=>({operationId:f.ids[k],baseRevision:base,backup:f.backups[k]});
test('emulated Auth, two accounts, immutable Storage snapshots and Firestore receipts confirm exact hashes',async()=>{
 for(const [slot,fixture]of [['A',f],['B',b]]){const receipt=await call(slot,'save',cmd(fixture,'first'));assert.deepEqual(await call(slot,'save',cmd(fixture,'first')),receipt);assert.deepEqual(await call(slot,'inspect',{operationId:fixture.ids.first}),receipt);assert.equal((await call(slot,'read',{revisionId:null})).backup,fixture.backups.first);}
});
test('bidirectional remote scope, missing identity and owner injection are rejected without replacing heads',async()=>{
 for(const [slot,own,other]of [['A',f,b],['B',b,f]]){await assert.rejects(call(slot,'read',{revisionId:other.ids.first}),{code:'not-found'});assert.equal(await call(slot,'inspect',{operationId:other.ids.first}),null);await assert.rejects(call(slot,'restore',{operationId:own.ids.foreignrestore,baseRevision:own.ids.first,restoreRevision:other.ids.first}),{code:'permission-denied'});await assert.rejects(call(slot,'read',{revisionId:null,uid:'injected'}),{code:'invalid-argument'});assert.equal((await call(slot,'read',{revisionId:null})).revisionId,own.ids.first);}
 await assert.rejects(call('A','read',{revisionId:null},{auth:undefined}),{code:'unauthenticated'});
});
test('two data transactions race on the same base: one publication, no duplicate identity',async()=>{
 const r=await Promise.allSettled([call('A','save',cmd(f,'race1',f.ids.first)),call('A','save',cmd(f,'race2',f.ids.first))]);assert.equal(r.filter(x=>x.status==='fulfilled').length,1);assert.equal(r.find(x=>x.status==='rejected').reason.code,'failed-precondition');
 const winner=r.find(x=>x.status==='fulfilled').value,again=await call('A','inspect',{operationId:winner.operationId});assert.deepEqual(again,winner);
});
test('real emulated TX rollback and lost response preserve retriable receipt; restore retains later snapshots',async()=>{
 await call('B','save',cmd(b,'second',b.ids.first));let fail=true;const uncertain=x.runtime.createTrialHandler({...ports,settings:x.release.settings,env:x.release.env,version:'22.23.5',fault:async phase=>{if(fail&&phase==='after-commit')throw Error('lost acknowledgement');}});
 const request={auth:actors[1],app:{appId:x.release.settings.appId},data:{method:'restore',input:{operationId:b.ids.restore,baseRevision:b.ids.second,restoreRevision:b.ids.first}}};await assert.rejects(uncertain(request));fail=false;
 const receipt=await call('B','inspect',{operationId:b.ids.restore});assert(receipt);assert.deepEqual(await uncertain(request),receipt);assert.equal((await call('B','read',{revisionId:b.ids.second})).backup,b.backups.second);assert.equal((await call('B','read',{revisionId:null})).backup,b.backups.first);
 const head=ports.db.doc(`users/${x.config.uids[1]}/storage/head`),before=(await head.get()).data();await assert.rejects(ports.db.runTransaction(async tx=>{await tx.get(head);tx.set(head,{corrupt:true});throw Error('rollback');}));assert.deepEqual((await head.get()).data(),before);
});
test('Free denial, transactional pause and total close keep data/usage rather than deleting them',async()=>{
 await assert.rejects(call('B','save',cmd(b,'freephoto',b.ids.restore)),{code:'permission-denied'});await C.transition(ports.db,x.config,'pause');const head=await call('B','read',{revisionId:null});assert.equal(head.revisionId,b.ids.restore);assert(await call('B','inspect',{operationId:b.ids.restore}));
 await assert.rejects(call('B','save',cmd(b,'race1',b.ids.restore)),{code:'unavailable'});const before=(await ports.db.doc('stagingAccess/'+x.config.uids[1]).get()).data().usage;
 await C.transition(ports.db,x.config,'close');assert.deepEqual((await ports.db.doc('stagingAccess/'+x.config.uids[1]).get()).data().usage,before);await assert.rejects(call('A','read',{revisionId:null}),{code:'permission-denied'});assert((await ports.db.doc(`users/${x.config.uids[1]}/operations/${b.ids.restore}`).get()).exists);
});
