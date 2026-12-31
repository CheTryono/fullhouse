'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {estimate}=require('../scripts/aldante-launch-estimate.cjs');
const {launchRoutes}=require('../scripts/aldante-launch-routes.cjs');

test('direct candidate lists exactly three external routes and keeps internal roles isolated',()=>{
 const routes=launchRoutes();
 assert.deepEqual(Object.keys(routes).filter(role=>routes[role].ingress==='ALLOW_ALL'),['storage','user','webhook']);
 assert.equal(routes.storage.url,'https://us-central1-aldante-data.cloudfunctions.net/aldante-planner-storage-v1');
 assert.equal(routes.user.url,'https://us-central1-aldante-finance.cloudfunctions.net/aldante-billing-live-v1');
 assert.equal(routes.webhook.guard,'stripe-signature');
 assert(Object.values(routes).filter(row=>row.ingress==='ALLOW_INTERNAL_ONLY').every(row=>row.url===undefined));
});

test('separates seven daily backups, PITR and one restore from recurring cost',()=>{
 const local={databaseGiB:3,growthGiB:1,pitrGiB:4,backupGiB:4,pitrMxnGiBMonth:2,backupMxnGiBMonth:3,
  restoreMxnGiB:10,otherMxnMonth:70,probeMxn:1};
 const result=estimate({'aldante-data':local,'aldante-finance':local});
 assert.equal(result['aldante-data'].monthlyMxn,162);
 assert.equal(result['aldante-finance'].firstMonthMxn,203);
 assert.equal(result['aldante-finance'].firstMonthExceedsBudget,true);
 assert.deepEqual(result['aldante-data'].alertsMxn,[150,240,300]);
 assert.throws(()=>estimate({'aldante-data':local,'aldante-finance':{...local,restoreMxnGiB:0}}));
});
