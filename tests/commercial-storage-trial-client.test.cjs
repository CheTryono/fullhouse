'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{load}=require('./helpers/remote-client.cjs'),{IDBFactory}=require('fake-indexeddb');
const {stagingWorkspace}=load('staging.ts'),project='fullhouse-staging',config={projectId:project,appId:'1:664973716762:web:c8407ddc2d0dc3ef8090a3',authDomain:project+'.firebaseapp.com',storageBucket:project+'.firebasestorage.app',enabled:true,appCheckSiteKey:'synthetic-public-key'};
const trial='d899f246-889f-4f78-a14a-69d2c0f007a4',trial2='c7bb3438-e4b2-49ec-9ad9-8b6ab68d3ae9',raw=JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}}),op='trial_synthetic_stable_operation_A';
function user(uid){return {uid,emailVerified:true,getIdTokenResult:async()=>({token:'synthetic-id-token',claims:{aud:project,iss:'https://securetoken.google.com/'+project,sub:uid}})};}
test('trial durable journal survives reopen, bound to UID/project/trial; ordinary staged workspace stays separate',async()=>{
 const factory=new IDBFactory();let current=user('A');const request=async(_url,opts)=>{const data=JSON.parse(opts.body).data;if(data.method==='read')return new Response(JSON.stringify({result:null}));throw Error('synthetic network loss');};
 const make=(uid,id=trial)=>stagingWorkspace(config,'https://fullhouse-staging.web.app',uid,()=>current,async()=> 'synthetic-app',factory,request,{id,makeId:()=>op});
 const a=await make('A');await a.session.open();a.session.stage(raw);await a.session.retry();assert.equal(a.session.durability,'durable');assert.equal(a.session.pending.operationId,op);a.store.close();
 const restored=await make('A');await restored.session.open();assert.equal(restored.session.pending.operationId,op);const packet=restored.session.exportPending();restored.store.close();
 current=user('B');const b=await make('B');await b.session.open();assert.equal(b.session.pending,null);await assert.rejects(b.session.recoverPacket(packet,true));b.store.close();
 current=user('A');const next=await make('A',trial2);await next.session.open();assert.equal(next.session.pending,null);await assert.rejects(next.session.recoverPacket(packet,true));next.store.close();
 const normal=await stagingWorkspace(config,'https://fullhouse-staging.web.app','A',()=>current,async()=> 'synthetic-app',factory,request);await normal.session.open();assert.equal(normal.session.pending,null);normal.store.close();
});
