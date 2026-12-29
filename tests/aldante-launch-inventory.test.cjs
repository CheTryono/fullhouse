'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inventory,budgetMatches}=require('../scripts/inventory-aldante-launch.cjs');

const number='540357680294';
const budget={budgetFilter:{projects:['projects/'+number],calendarPeriod:'MONTH'},
 amount:{specifiedAmount:{currencyCode:'MXN',units:'300'}},
 thresholdRules:[0.8,1,0.5].map(thresholdPercent=>({thresholdPercent,spendBasis:'CURRENT_SPEND'}))};

test('budget evidence matches the exact project, monthly MXN and actual spend thresholds',()=>{
 assert.equal(budgetMatches([budget],number,300),1);
 assert.equal(budgetMatches([budget,budget],number,300),2);
 assert.equal(budgetMatches([budget],number,200),0);
 assert.equal(budgetMatches([{...budget,budgetFilter:{...budget.budgetFilter,services:['services/other']}}],number,300),0);
 assert.equal(budgetMatches([{...budget,thresholdRules:budget.thresholdRules.map(rule=>({...rule,spendBasis:'FORECASTED_SPEND'}))}],number,300),0);
});

test('inventory uses pinned projects and stops on identity mismatch, without reading secret values',()=>{
 const calls=[];
 const result=inventory((tool,args)=>{
  calls.push([tool,args]);
  if(args[0]==='projects'&&args.includes('aldante-data'))return {status:'observed',value:{projectId:'aldante-data',projectNumber:number,lifecycleState:'ACTIVE'}};
  if(args[0]==='projects'&&args.includes('aldante-finance'))return {status:'access-unverified'};
  if(args.includes('describe'))return {status:'observed',value:{billingEnabled:true,billingAccountName:'billingAccounts/ABC-123'}};
  if(args.includes('budgets'))return {status:'observed',value:[budget]};
  return {status:'access-unverified'};
 });
 assert.equal(result[0].budget.exactMatches,1);
 assert.equal(result[0].buckets.status,'access-unverified');
 assert.equal(result[1].status,'identity-unverified');
 assert.equal(calls.filter(([,args])=>args.includes('--project=aldante-finance')).length,1);
 assert(calls.every(([,args])=>!args.some(arg=>/staging|access$|deploy$/.test(arg))));
});
