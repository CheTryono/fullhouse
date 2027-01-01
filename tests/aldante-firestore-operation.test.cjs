'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {operationStatus}=require('../scripts/aldante-firestore-operation.cjs');
const project='aldante-data',database='(default)';
const resource=`projects/${project}/databases/${database}`,name=resource+'/operations/abc-123';
test('accepts an already completed Firestore operation without requiring a poll',()=>{
 assert.deepEqual(operationStatus({name,done:true,response:{name:resource}},project,database),
  {name,status:'done',readbackRequired:true});
 assert.equal(operationStatus({name},project,database).status,'pending');
 assert.deepEqual(operationStatus({name,done:true,error:{code:7,message:'private'}},project,database),
  {name,status:'failed',code:7});
});
test('rejects malformed terminal results, changed names and cross-project resources',()=>{
 for(const result of [{name,done:true},{name,done:true,error:{code:7},response:{}},
  {name,done:false,response:{}},{name,done:true,response:{name:resource.replace('aldante-data','aldante-finance')}},
  {name:name+'/other',done:false}])
  assert.throws(()=>operationStatus(result,project,database));
 assert.throws(()=>operationStatus({name},project,database,resource+'/operations/different'));
});
