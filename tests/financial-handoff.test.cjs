'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const H=require('./helpers/financial.cjs');
const {memoryPorts}=require('./helpers/remote.cjs');
const P=require('../scripts/financial-staging-plan.cjs');
const F=require('../scripts/financial-staging-handoff.cjs');

async function setup(db,docs,c=H.config()){
 const previousUIDs=['prior_FIN_A','prior_FIN_B'],previousTrialId=randomUUID();
 c.protectedUIDs.push(...previousUIDs);
 const previous={version:1,mode:'test',trialId:previousTrialId,scopeHash:P.hash(P.canonical(previousUIDs)),
  enabled:false,checkoutEnabled:false,managementEnabled:false,webhookEnabled:false};
 docs.set('billingControl/sandbox',previous);
 docs.set('privateBeta/control',{version:1,enabled:false,writesEnabled:false,admissionsEnabled:false,externalUsersAuthorized:false});
 for(const uid of previousUIDs)docs.set('billingAccess/'+uid,{version:1,trialId:previousTrialId,enabled:false,synthetic:true});
 const command={action:'handoff',previousUIDs,previousTrialId,operationId:randomUUID(),expectedStateHash:'0'.repeat(64)};
 command.expectedStateHash=(await F.observe(db,c,command)).stateHash;
 return {c,command,previous};
}
module.exports={setup};

test('handoff is idempotent after a lost acknowledgement; concurrent IDs cannot replace the same control',async()=>{
 const {db,docs}=memoryPorts(),{c,command,previous}=await setup(db,docs);
 const oldReceipt={preserve:true};
 docs.set('billingAdminOperations/historical',oldReceipt);
 const run=db.runTransaction;
 let lost=true;
 db.runTransaction=async (fn,options)=>{
  const result=await run(fn);
  if(options?.maxAttempts===1&&lost){lost=false;throw Error('ack lost');}
  return result;
 };
 const outcomes=await Promise.allSettled([F.transition(db,c,command),
  F.transition(db,c,{...command,operationId:randomUUID()})]);
 assert(outcomes.every(x=>x.status==='rejected'));
 assert.match(outcomes[0].reason.message,/ack lost/);
 assert.match(outcomes[1].reason.message,/cambió/);
 const report=await F.observe(db,c,command);
 assert.equal(report.receiptConfirmed,true);
 assert.equal(report.currentMatchesReceipt,true);
 const unchanged=structuredClone([...docs]);
 assert.equal((await F.transition(db,c,command)).duplicate,true);
 assert.deepEqual([...docs],unchanged);
 assert.deepEqual(docs.get('billingTrialArchives/'+command.previousTrialId).control,previous);
 assert.deepEqual(docs.get('billingAdminOperations/historical'),oldReceipt);
 assert(command.previousUIDs.every(uid=>docs.get('billingAccess/'+uid).enabled===false));
 assert.equal(docs.get('billingControl/sandbox').trialId,c.trialId);
});

test('handoff rejects open finance/data, protected drift, account reuse and expired windows',async()=>{
 for(const [key,value] of [
  ['billingControl/sandbox',{webhookEnabled:true}],['privateBeta/control',{writesEnabled:true}],
  ['billingAccess/prior_FIN_A',{enabled:true}],['users/old_A/storage/head',{protected:true}],
  ['billingEntitlements/FIN_one',{previous:true}]
 ]){
  const {db,docs}=memoryPorts(),{c,command}=await setup(db,docs);
  docs.set(key,{...docs.get(key),...value});
  const before=structuredClone([...docs]);
  await assert.rejects(F.transition(db,c,command));
  assert.deepEqual([...docs],before);
 }
 const {db,docs}=memoryPorts(),{c,command}=await setup(db,docs);
 await assert.rejects(F.transition(db,c,{...command,previousUIDs:['FIN_one','prior_FIN_B']}));
 await assert.rejects(F.transition(db,c,command,{clock:()=>c.expiresAtMs}));
 assert.equal(docs.has('billingAdminOperations/'+command.operationId),false);
});
