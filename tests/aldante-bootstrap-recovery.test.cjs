'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {generateKeyPairSync,sign}=require('node:crypto');
const {inventory,plan,context,apply}=require('../scripts/aldante-bootstrap.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');

function fixture(){
 const ids={finance:'aldante-finance',data:'aldante-data'};
 const state={finance:{number:'159565677119',apis:[],accounts:[],secrets:[]},
  data:{number:'540357680294',apis:[],accounts:[],secrets:[]}};
 let now=1000;
 const writes=[],attempts=new Set(),events=[];
 function add(step){
  const s=state[step.key],id=ids[step.key];
  if(step.type==='api')s.apis.push(step.name);
  else if(step.type==='account')s.accounts.push({email:step.name+'@'+id+'.iam.gserviceaccount.com',
   displayName:'Aldante commercial '+step.name.slice(8)});
  else s.secrets.push({name:'projects/'+id+'/secrets/'+step.name,labels:{'aldante-bootstrap':'individual-v1'}});
 }
 function run(args){
  const id=args.find(arg=>arg.startsWith('--project='))?.slice(10)??args[2];
  const key=id===ids.finance?'finance':'data',s=state[key];
  if(args[0]==='projects')return {projectId:id,projectNumber:s.number,lifecycleState:'ACTIVE'};
  if(args[0]==='services'&&args[1]==='list')return s.apis.map(name=>({config:{name}}));
  if(args[0]==='iam'&&args[2]==='list')return s.accounts;
  if(args[0]==='secrets'&&args[1]==='list')return s.secrets;
  const name=args[0]==='iam'?args[3]:args[2],step=saved.steps.find(x=>x.key===key&&x.name===name);
  assert(step&&!step.already);
  writes.push(step);
  onWrite(step);
 }
 let onWrite=add;
 for(const step of plan(inventory(ids,run)).steps.filter(step=>!['aldante-worker','aldante-publisher'].includes(step.name)))add(step);
 const saved=plan(inventory(ids,run));
 const keys=generateKeyPairSync('ed25519'),trustedKey=keys.publicKey.export({type:'spki',format:'pem'});
 const approval={...context(saved),id:'a'.repeat(32),issuedAt:999,expiresAt:10000};
 approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
 const journal={attempted:i=>attempts.has(i),reserve(i){assert(!attempts.has(i));attempts.add(i);}};
 return {state,writes,events,saved,add,onWrite:fn=>{onWrite=fn;},time:value=>{now=value;},
  apply:options=>apply(saved,approval,trustedKey,{run,clock:()=>now,sleep:()=>{},journal,report:event=>events.push(event),...options})};
}

test('delayed IAM visibility uses bounded reads and confirms the signed original plan once',()=>{
 const f=fixture();let pending;
 f.onWrite(step=>{pending=step;});
 const delays=[];
 const report=f.apply({sleep:ms=>{delays.push(ms);if(ms===2000)f.add(pending);}});
 assert.deepEqual(delays,[1000,2000,1000,2000]);
 assert.equal(report.confirmed,35);
 assert.equal(report.planHash,f.saved.planHash);
 assert.deepEqual(f.writes.map(step=>step.name),['aldante-worker','aldante-publisher']);
});

test('an uncertain write never retries creation, even when resumed before visibility',()=>{
 const f=fixture();
 f.onWrite(()=>{throw Error('private diagnostic must not escape');});
 assert.throws(()=>f.apply(),error=>error.report.code==='write-uncertain'&&
  error.report.writeAttempted&&!JSON.stringify(error.report).includes('private diagnostic'));
 assert.throws(()=>f.apply(),error=>error.report.code==='visibility-unconfirmed');
 assert.equal(f.writes.length,1);
 f.add(f.writes[0]);f.onWrite(f.add);
 assert.equal(f.apply().status,'bootstrap-verified');
 assert.equal(f.writes.length,2);
});

test('expiry during visibility checks allows confirmation and stops before the next mutation',()=>{
 const f=fixture();let pending;
 f.onWrite(step=>{pending=step;});
 assert.throws(()=>f.apply({sleep:()=>{f.time(10000);f.add(pending);}}),error=>error.report.code==='approval-expired');
 assert.equal(f.writes.length,1);
 assert(f.events.some(event=>event.status==='confirmed'));
});

test('permission errors, project drift, collisions and disappearing prerequisites stop safely',()=>{
 const f=fixture();
 f.onWrite(()=>{throw Object.assign(Error('private'),{stderr:'HTTP 403 private'});});
 assert.throws(()=>f.apply(),error=>error.report.code==='permission-denied'&&!JSON.stringify(error.report).includes('private'));
 f.state.finance.number='1234567890';
 assert.throws(()=>f.apply(),error=>error.report.code==='identity-mismatch');
 f.state.finance.number='159565677119';
 f.state.finance.accounts.push({email:'aldante-worker@aldante-finance.iam.gserviceaccount.com',displayName:'Foreign'});
 assert.throws(()=>f.apply(),error=>error.report.code==='resource-collision');
 f.state.finance.accounts.pop();
 f.state.finance.apis.pop();
 assert.throws(()=>f.apply(),error=>error.report.code==='prerequisite-disappeared');
 assert.equal(f.writes.length,1);
});

test('a v1 plan with a changed ordered step cannot reach the provider',()=>{
 const f=fixture(),tampered=structuredClone(f.saved);
 [tampered.steps[0],tampered.steps[1]]=[tampered.steps[1],tampered.steps[0]];
 assert.throws(()=>apply(tampered,null,null,{run:()=>assert.fail('provider called')}),error=>error.report.code==='plan-mismatch');
});
