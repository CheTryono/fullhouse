'use strict';
// Real Admin SDK + demo Auth/Firestore/Storage; App Check context is synthetic.
const {test,before,after}=require('node:test'),assert=require('node:assert/strict'),{createRequire}=require('node:module'),path=require('node:path');
const H=require('../helpers/private-beta.cjs'),{P,A,M}=H,{hash}=require('../../remote/contract.cjs'),admin=createRequire(path.resolve(__dirname,'../../remote/package.json'));
const {initializeApp,deleteApp}=admin('firebase-admin/app'),{getFirestore,Timestamp}=admin('firebase-admin/firestore'),{getStorage}=admin('firebase-admin/storage'),{getAuth}=admin('firebase-admin/auth');let app,db,bucket,call,s;const uids=['beta_A','beta_B','beta_X'],tokens=[];
before(async()=>{
 assert.equal(process.env.GCLOUD_PROJECT,'demo-fullhouse-remote');assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8088');assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9098');assert.equal(process.env.GOOGLE_APPLICATION_CREDENTIALS,undefined);process.env.FIREBASE_STORAGE_EMULATOR_HOST='127.0.0.1:9198';
 app=initializeApp({projectId:'demo-fullhouse-remote',storageBucket:'demo-fullhouse-remote.appspot.com'},'private-beta');db=getFirestore(app);bucket=getStorage(app).bucket();s=H.setup().settings;
 for(const [i,uid]of uids.entries()){const email='private-beta'+i+'@example.test',password='Synthetic-Only-2030!';await getAuth(app).createUser({uid,email,password,emailVerified:true});const response=await fetch('http://127.0.0.1:9098/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});assert.equal(response.status,200);tokens.push(await getAuth(app).verifyIdToken((await response.json()).idToken));}
 await db.doc(P.ROOT).set({version:1,policyHash:hash(JSON.stringify(s.proposal)),enabled:true,writesEnabled:true,admissionsEnabled:true,admitted:2,allocatedBytes:2*s.proposal.allocationBytes,usage:P.blank(),externalUsersAuthorized:false});
 for(const uid of uids.slice(0,2)){await db.doc('privateBetaMembers/'+uid).set({version:1,admissionId:'emulated_invite_'+uid,enabled:true,synthetic:true,legacyOperationsCap:0,legacyBytesCap:0});await db.doc('privateBetaUsage/'+uid).set(P.blank());}
 const handler=P.createHandler({db,bucket,now:()=>Timestamp.now(),settings:s,env:{FULLHOUSE_REMOTE_STAGING_ENABLED:'1',FULLHOUSE_PRIVATE_BETA_ENABLED:'1'}});call=(i,method,input)=>handler({auth:{uid:uids[i],token:tokens[i]},app:{appId:P.APP},data:{method,input}});
});
after(async()=>{if(app)await deleteApp(app);});
test('emulated verified accounts, server invitation and product limits; two concurrent bases publish one head',async()=>{
 await assert.rejects(call(2,'read',{revisionId:null}),{code:'permission-denied'});const tooMany=JSON.parse(H.text());tooMany.goals=Array.from({length:4},(_,i)=>H.goal('g'+i));await assert.rejects(call(0,'save',{operationId:'emulated_beta_overquota',baseRevision:null,backup:JSON.stringify(tooMany)}),{code:'resource-exhausted'});assert.equal((await db.doc('users/beta_A/storage/head').get()).exists,false);
 const commands=[0,1].map(i=>({operationId:'emulated_beta_publish_'+i,baseRevision:null,backup:H.text()})),r=await Promise.allSettled(commands.map(c=>call(0,'save',c)));assert.equal(r.filter(x=>x.status==='fulfilled').length,1);const result=r.find(x=>x.status==='fulfilled').value;assert.deepEqual(await call(0,'inspect',{operationId:result.operationId}),result);await assert.rejects(call(1,'read',{revisionId:result.revisionId}),{code:'not-found'});
});
test('emulated Premium entitlement/private photo, Free denial, revoke and text conservation',async()=>{
 const d=JSON.parse(H.text());d.logs['event@2030-01-07']={completed:true,checkedSteps:[],evidences:[{id:'photo',kind:'image',src:require('../../trial/storage-cases.cjs').PNG,caption:'',createdAt:'2030-01-07T00:00:00Z'}]};const raw=JSON.stringify(d);await assert.rejects(call(1,'save',{operationId:'emulated_free_photo_denied',baseRevision:null,backup:raw}),{code:'permission-denied'});const ms=Date.now();await db.doc('billingEntitlements/beta_B').set({version:1,uid:'beta_B',tier:'premium',source:'payments-backend',status:'active',revision:'synthetic-confirmed',validFromMs:ms-1,validUntilMs:ms+600000});const command={operationId:'emulated_beta_private_photo',baseRevision:null,backup:raw},r=await call(1,'save',command);assert.deepEqual(await call(1,'save',command),r);await db.doc('billingEntitlements/beta_B').update({status:'revoked'});d.logs['event@2030-01-07'].note='Preserved';const next=await call(1,'save',{operationId:'emulated_beta_downgrade_text',baseRevision:r.revisionId,backup:JSON.stringify(d)});assert.equal((await call(1,'read',{revisionId:next.revisionId})).backupHash,hash(JSON.stringify(d)));assert.equal((await call(1,'read',{revisionId:r.revisionId})).backupHash,r.backupHash);
});
test('emulated atomic last admission slot, pause/close and cumulative data retained',async()=>{
 await db.doc(P.ROOT).update({admitted:19,allocatedBytes:19*s.proposal.allocationBytes});const state=(await db.doc(P.ROOT).get()).data(),expected=A.stateHash(state),c=i=>({action:'admit',uid:'emulated_new_'+i,operationId:'emulated_last_admission_'+i});const result=await Promise.allSettled([A.change(db,c(1),s,expected),A.change(db,c(2),s,expected)]);assert.equal(result.filter(x=>x.status==='fulfilled').length,1);const old=(await db.doc('privateBetaUsage/beta_B').get()).data();await db.doc(P.ROOT).update({writesEnabled:false});assert(await call(1,'read',{revisionId:null}));await assert.rejects(call(1,'save',{operationId:'emulated_beta_paused',baseRevision:null,backup:H.text()}),{code:'unavailable'});await db.doc(P.ROOT).update({enabled:false});await assert.rejects(call(1,'read',{revisionId:null}),{code:'unavailable'});const after=(await db.doc('privateBetaUsage/beta_B').get()).data();assert.equal(after.totalOperations,old.totalOperations);assert.equal(after.reservedBytes,old.reservedBytes);assert.equal((await db.doc('users/beta_B/storage/head').get()).exists,true);
});

test('commercial data scope preserves its own emulated revisions and preferences on write pause',async()=>{
 const uid=uids[2],release=hash('emulated commercial storage'),appId='1:555555555:web:abcd';
 const root=db.doc('aldanteStorage/control');
 await root.set({release,policyHash:hash(JSON.stringify(s.proposal)),enabled:true,writesEnabled:true,admitted:1,usage:P.blank()});
 await db.doc('aldanteStorageMembers/'+uid).set({uid,version:1,enabled:true});
 await db.doc('aldanteStorageUsage/'+uid).set(P.blank());
 const {validPreferences}=require('../../beta/preferences.cjs');
 const handler=P.createHandler({db,bucket,now:()=>Timestamp.now(),settings:require('../../beta/settings.json'),
  dataScope:{release,appId},preferenceValidator:validPreferences});
 const callData=(method,input,app=appId)=>handler({auth:{uid,token:tokens[2]},app:{appId:app},data:{method,input}});
 await assert.rejects(callData('read',{revisionId:null},P.APP),{code:'permission-denied'});
 const saved=await callData('save',{operationId:'emulated_commercial_save',baseRevision:null,backup:H.text()});
 await callData('savePreferences',{base:0,values:{'fullhouse-theme-v02':'midnight'}});
 await root.update({writesEnabled:false});
 await assert.rejects(callData('savePreferences',{base:1,values:{'fullhouse-theme-v02':'forest'}}),{code:'unavailable'});
 assert.equal((await callData('read',{revisionId:null})).revisionId,saved.revisionId);
 assert.equal((await callData('preferences',{})).values['fullhouse-theme-v02'],'midnight');
});
