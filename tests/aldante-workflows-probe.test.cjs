'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const targets=require('../scripts/aldante-gen2-targets.cjs');
const {PROJECTS}=require('../scripts/aldante-bootstrap02.cjs');
const {workflows,validRunUrl,observeTarget}=require('../scripts/aldante-workflows-probe.cjs');

test('builds fixed same-project destinations, one OIDC GET per target, and exact closure predicates',()=>{
 for(const [project,roles] of [['aldante-data',['storage','receiver']],['aldante-finance',['user','webhook','worker','publisher']]]){
  const urls=Object.fromEntries(roles.map(role=>[role,`https://${targets[role][1]}-${PROJECTS[project]}.us-central1.run.app`]));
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


test('accepts both exact default Run formats and rejects aliases, components and foreign scope',()=>{
 const project='aldante-data',role='storage';
 const observed='https://aldante-planner-storage-v1-yqcha7oz6q-uc.a.run.app';
 const deterministic='https://aldante-planner-storage-v1-540357680294.us-central1.run.app';
 for(const url of [observed,deterministic]){
  assert(validRunUrl(project,role,url));
  for(const wrong of [url+'/',url+'?x=1',url+'#hash',url+':443',url+'\n',url+'.example.net',
   url.replace('https://','https://name:pass@'),url.replace('https://','http://'),
   url.replace('aldante-planner-storage-v1','tag---aldante-planner-storage-v1')])
   assert.equal(validRunUrl(project,role,wrong),false,wrong);
  assert.equal(validRunUrl(project,'receiver',url),false);
 }
 assert.equal(validRunUrl(project,role,deterministic.replace('540357680294','159565677119')),false);
 assert.equal(validRunUrl(project,role,observed.replace('-uc.a.','-ue.a.')),false);
 const service=targets.storage[1],revision=service+'-00001-puf';
 const run={metadata:{name:service,namespace:PROJECTS[project],annotations:{'run.googleapis.com/ingress':'internal'}},
  status:{url:observed,latestReadyRevisionName:revision,latestCreatedRevisionName:revision,
   traffic:[{percent:100,revisionName:revision}]}};
 assert.deepEqual(observeTarget(project,role,run,{etag:'private'}),{role,service,url:observed,revision});
 assert.throws(()=>observeTarget(project,role,run,{etag:'private',bindings:[{members:['allUsers']}]}));
 assert.throws(()=>observeTarget(project,role,{...run,status:{...run.status,url:observed+'/path'}},{etag:'private'}));
});
