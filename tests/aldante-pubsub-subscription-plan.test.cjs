'use strict';

const test=require('node:test'),assert=require('node:assert/strict');
const {subscriptionPlan}=require('../scripts/aldante-pubsub-subscription-plan.cjs');

const observed={
 receiver:'https://aldante-entitlement-receiver-v1-540357680294.us-central1.run.app',
 publisher:'https://aldante-entitlement-publisher-v1-fixture-uc.a.run.app'
};
test('pins both push identities, topics, endpoints, audiences and bounded retention',()=>{
 const plan=subscriptionPlan(observed);
 assert.equal(plan.authorized,false);
 const [projection,confirmation]=plan.proposals;
 assert.equal(projection.pushIdentity.uniqueId,'112922409563324991445');
 assert.equal(confirmation.pushIdentity.uniqueId,'108328749050318137817');
 assert.equal(projection.body.pushConfig.pushEndpoint,observed.receiver);
 assert.equal(confirmation.body.pushConfig.pushEndpoint,observed.publisher+'/entitlement-ack');
 assert.equal(confirmation.body.pushConfig.oidcToken.audience,observed.publisher);
 assert.equal(projection.body.topic,'projects/aldante-data/topics/aldante-entitlement-projections');
 assert.equal(confirmation.body.topic,'projects/aldante-finance/topics/aldante-entitlement-confirmations');
 assert.equal(confirmation.body.messageRetentionDuration,'604800s');
 assert.equal(plan.reviewHash,subscriptionPlan(observed).reviewHash);
});
test('fails closed on foreign service, appended paths and missing origin',()=>{
 for(const publisher of [observed.receiver,observed.publisher+'/x',observed.publisher+'?q=x',null])
  assert.throws(()=>subscriptionPlan({...observed,publisher}),/observed/);
});
