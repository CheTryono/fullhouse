'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {packet,diagnose}=require('../scripts/aldante-iam-v3.cjs');

const fixtures=[
 ['firestore','firestore.googleapis.com','Database','projects/aldante-data/databases/(default)'],
 ['object','storage.googleapis.com','Object','projects/_/buckets/aldante-data-build-source/objects/closed/exact.zip'],
 ['bucket','storage.googleapis.com','Bucket','projects/_/buckets/aldante-data-planner'],
 ['secret','secretmanager.googleapis.com','Secret','projects/aldante-finance/secrets/ALDANTE_CHECKOUT'],
 ['repository','artifactregistry.googleapis.com','Repository','projects/aldante-data/locations/us-central1/repositories/aldante-functions'],
 ['account','iam.googleapis.com','ServiceAccount','projects/aldante-data/serviceAccounts/aldante-storage@aldante-data.iam.gserviceaccount.com']
];
const principal='aldante-builder@aldante-data.iam.gserviceaccount.com';
const permission='test.permission';
const observations=fixtures.map(([,service,,name])=>({resource:'//'+service+'/'+name,
 principal,permission,group:'A',expected:'DENIED',current:'UNKNOWN'}));
const report={mode:'representative',observations};

test('prepares only the selected unresolved family, using separate canonical and IAM resource fields',()=>{
 for(const [family,service,type,name] of fixtures){
  const request=packet(report,family,'DENIED');
  assert.deepEqual(request.accessTuple,{principal,fullResourceName:'//'+service+'/'+name,permission,
   conditionContext:{resource:{service,type:service+'/'+type,name}}});
 }
 const receiveTime='2026-12-29T09:00:00.000Z';
 assert.deepEqual(packet(report,'object','DENIED',receiveTime).accessTuple.conditionContext.request,{receiveTime});
 assert.throws(()=>packet(report,'object','DENIED','2026-02-30T09:00:00.000Z'),/Invalid receive time/);
 assert.throws(()=>packet(report,'object','GRANTED'),/one unresolved/);
 assert.throws(()=>packet({...report,observations:[...observations,observations[1]]},'object','DENIED'),/one unresolved/);
});

test('distinguishes top-level RPC failures from condition evaluation errors without returning text',()=>{
 assert.equal(diagnose({overallAccessState:'CAN_ACCESS'}).current,'GRANTED');
 assert.equal(diagnose({overallAccessState:'CANNOT_ACCESS'}).current,'DENIED');
 assert.equal(diagnose({overallAccessState:'UNKNOWN_INFO'}).kind,'insufficient-information');
 assert.equal(diagnose({error:{code:400,message:'private'}}).kind,'provider-error');
 const condition=diagnose({overallAccessState:'UNKNOWN_CONDITIONAL',allowPolicyExplanation:{
  explainedPolicies:[{bindingExplanations:[{conditionExplanation:{evaluationStates:[{errors:[{code:13,message:'private'}]}]}}]}]}});
 assert.deepEqual(condition,{kind:'condition-unevaluated',current:'UNKNOWN',state:'UNKNOWN_CONDITIONAL',
  providerCodes:[],conditionCodes:[13]});
 const provider=diagnose({overallAccessState:'CAN_ACCESS',errors:[{code:13,message:'private'}]});
 assert.deepEqual(provider,{kind:'provider-error',current:'UNKNOWN',state:'CAN_ACCESS',providerCodes:[13],conditionCodes:[]});
});
