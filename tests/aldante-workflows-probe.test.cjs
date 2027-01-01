'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {workflows}=require('../scripts/aldante-workflows-probe.cjs');

test('builds fixed same-project destinations, one OIDC GET per target, and exact closure predicates',()=>{
 for(const [project,roles] of [['aldante-data',['storage','receiver']],['aldante-finance',['user','webhook','worker','publisher']]]){
  const urls=Object.fromEntries(roles.map(role=>[role,`https://${role}-example.run.app`]));
  const plan=workflows(project,urls);
  assert.equal(plan.authorized,false);
  assert.equal(plan.invokers.length,roles.length);
  const calls=plan.source.main.steps.slice(1,-1).map(step=>Object.values(step)[0]);
  assert.deepEqual(calls.map(step=>step.args.url),Object.values(urls));
  const invocation=plan.source.probe.steps[0].invoke;
  assert.equal(invocation.retry,undefined);
  assert.deepEqual(invocation.try.steps[0].callOnce.args.auth,{type:'OIDC',audience:'${url}'});
  assert.equal(invocation.except.steps.at(-1).exact.return.closed,
   '${len(keys(body)) == 1 and map.get(body, "error") == "LIVE_CLOSED"}');
 }
 assert.throws(()=>workflows('aldante-data',{storage:'https://other.example/',receiver:'https://right.run.app'}));
 assert.throws(()=>workflows('aldante-data',{storage:'https://right.run.app',receiver:'https://right.run.app'}));
 assert.throws(()=>workflows('aldante-data',{user:'https://right.run.app'}));
});
