'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {firestoreStore}=require('../commercial/live/service.cjs');

test('Firestore receives a Promise for synchronous writes, values and errors as well as async callbacks',async()=>{
 const calls=[];
 const tx={
  get:async ref=>{calls.push(['get',ref]);return {data:()=>({revision:1})};},
  set:(ref,value)=>{calls.push(['set',ref,value]);return tx;},
  delete:ref=>{calls.push(['delete',ref]);return tx;}
 };
 const store=firestoreStore({
  collection:name=>({doc:id=>name+'/'+id}),
  runTransaction(update){
   const result=update(tx);
   assert.ok(result instanceof Promise,'Firestore requires a Promise from the update function');
   return result;
  }
 });

 assert.equal(await store.transaction(t=>{t.put('test','a',{revision:1});}),undefined);
 const value={revision:2};
 assert.equal(await store.transaction(()=>value),value);
 assert.equal(await store.transaction(async t=>{
  const previous=await t.get('test','a');
  t.put('test','a',null);
  return previous.revision;
 }),1);
 assert.deepEqual(calls,[
  ['set','aldanteLiveV1_test/a',{revision:1}],
  ['get','aldanteLiveV1_test/a'],
  ['delete','aldanteLiveV1_test/a']
 ]);
 const error=new Error('callback failure');
 await assert.rejects(store.transaction(()=>{throw error;}),failure=>failure===error);
 await assert.rejects(store.transaction(async()=>{throw error;}),failure=>failure===error);
});
