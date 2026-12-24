'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {randomUUID}=require('node:crypto');
const {initializeApp,deleteApp}=require('../../remote/node_modules/firebase-admin/app');
const {getFirestore}=require('../../remote/node_modules/firebase-admin/firestore');
const {firestoreStore}=require('../../commercial/live/service.cjs');

if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('A loopback Firestore emulator is mandatory.');

test('Firestore transaction contention preserves revisions and fences receipts',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'});
 try{
  const store=firestoreStore(getFirestore(app)),id=randomUUID();
  await store.transaction(tx=>tx.put('test',id,{revision:0}));
  const seen=await store.get('test',id);
  const cas=receipt=>store.transaction(async tx=>{
   const current=await tx.get('test',id);
   const previous=await tx.get('testReceipts',receipt);
   if(previous)return previous;
   if(current.revision!==seen.revision)return null;
   const next={revision:current.revision+1};
   tx.put('test',id,next);
   tx.put('testReceipts',receipt,next);
   return next;
  });
  const a=randomUUID(),b=randomUUID();
  const results=await Promise.all([cas(a),cas(b)]);
  assert.equal(results.filter(Boolean).length,1);
  assert.deepEqual(await cas(results[0]?a:b),{revision:1});
  await Promise.all(Array.from({length:4},()=>store.transaction(async tx=>{
   const row=await tx.get('test',id);
   tx.put('test',id,{revision:row.revision+1});
  })));
  assert.deepEqual(await store.get('test',id),{revision:5});
  await store.transaction(tx=>tx.put('test',id,null));
  assert.equal(await store.get('test',id),null);
 }finally{
  await deleteApp(app);
 }
});
