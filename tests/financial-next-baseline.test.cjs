'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {IDENTITY,PREVIOUS_IDENTITY,baseline}=require('../scripts/financial-data-release.cjs');
const {CHECKS}=require('../scripts/approved-closed-release.cjs');

test('financial data requires the complete 00016-gap identity and seven checks',()=>{
 const result={...IDENTITY,verified:true,checks:CHECKS.map(name=>({name,status:'verified'}))};
 assert.equal(baseline.HASH,'ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15');
 assert.equal(result.revision,'remotev1-00016-gap');
 assert.equal(baseline.assertBaseline(result),result);
 assert.throws(()=>baseline.assertBaseline({...result,...PREVIOUS_IDENTITY}));
 for(const field of Object.keys(IDENTITY))assert.throws(()=>baseline.assertBaseline({...result,[field]:'different'}));
 assert.throws(()=>baseline.assertBaseline({...result,checks:result.checks.slice(1)}));
});
