'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {generateKeyPairSync,sign}=require('node:crypto');
const {prepare,context,execute,PROJECTS,LAUNCH,BASE}=require('../scripts/aldante-bootstrap02.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');

function fixture(){
 const launch={sha:LAUNCH,json:Object.entries(PROJECTS).map(([project,number])=>({
  project,number,status:'inventory-collected',billing:{status:'observed',value:{billingEnabled:true}},
  apis:{status:'observed',value:['firestore','storage','firebase','iam'].map(api=>({config:{name:api+'.googleapis.com'}}))},
  databases:{status:'observed',value:[]},buckets:{status:'observed',value:[]},accounts:{status:'observed',value:[]},
  apps:{status:'observed',value:{status:'success',result:[]}}
 }))};
 const status={sha:'a'.repeat(64),json:{status:'bootstrap-verified',confirmed:35,steps:35,planHash:BASE,remaining:[]}};
 const saved=prepare(launch,status),keys=generateKeyPairSync('ed25519');
 let now=1000,delay,queryError,writeError,mutate;
 const approval={...context(saved,saved),id:'b'.repeat(32),issuedAt:998,expiresAt:6000};
 approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
 const records=new Map(),resources=new Map(),writes=[],events=[];
 function visible(step){
  const {project,kind,id,name}=step;
  if(kind==='database')resources.set(id,{name:'projects/'+project+'/databases/(default)',uid:'db-identity',
   locationId:'us-central1',databaseEdition:'STANDARD',type:'FIRESTORE_NATIVE',deleteProtectionState:'DELETE_PROTECTION_ENABLED'});
  if(kind==='bucket')resources.set(id,{name,projectNumber:PROJECTS[project],location:'US-CENTRAL1',storageClass:'STANDARD',
   timeCreated:'2026-12-29T00:00:00Z',iamConfiguration:{uniformBucketLevelAccess:{enabled:true},publicAccessPrevention:'enforced'},
   softDeletePolicy:{retentionDurationSeconds:'604800'}});
  if(kind==='account')resources.set(id,{email:'aldante-storage@aldante-data.iam.gserviceaccount.com',
   displayName:'Aldante commercial storage',uniqueId:'12345678901234'});
  if(kind==='web')resources.set(id,[{appId:'1:'+PROJECTS[project]+':web:abc123',displayName:name}]);
 }
 const ports={
  assertProject:async project=>{if(mutate)mutate(project);},
  query:async step=>{
   if(queryError)throw queryError;
   return resources.get(step.id)??(step.kind==='web'?[]:null);
  },
  create:async step=>{
   writes.push(step.id);
   if(writeError)throw writeError;
   if(delay)delay(step);else visible(step);
   return step.kind==='web'?{name:'operations/'+step.id}:null;
  },
  appOperation:async name=>{
   const found=resources.get(name.slice('operations/'.length));
   return found?.[0]??null;
  },
  sdkConfig:async(step,appId)=>({projectId:step.project,appId})
 };
 const journal={
  read:step=>records.get(step.id),
  reserve:step=>{assert(!records.has(step.id));records.set(step.id,{});},
  confirm:(step,value)=>{records.get(step.id).confirmed=value;},
  pinOperation:(step,name)=>{records.get(step.id).operation=name;},
  pinApp:(step,id)=>{records.get(step.id).appId=id;}
 };
 return {launch,status,saved,ports,journal,resources,writes,events,visible,setTime:value=>{now=value;},
  delay:value=>{delay=value;},queryError:value=>{queryError=value;},writeError:value=>{writeError=value;},mutate:value=>{mutate=value;},
  run:options=>execute(saved,saved,{mode:'apply',approval,trustedKey:keys.publicKey.export({type:'spki',format:'pem'}),
   ports,journal,clock:()=>now,sleep:async()=>{},report:event=>events.push(event),...options})};
}

test('plan pins inventory, scope, region and independent action',async()=>{
 const f=fixture();
 assert.deepEqual(prepare(f.launch,f.status),f.saved);
 assert.equal(f.saved.steps.length,6);
 assert.throws(()=>prepare({...f.launch,sha:'b'.repeat(64)},f.status),/inventory-hash/);
 assert.throws(()=>prepare(f.launch,{...f.status,json:{...f.status.json,confirmed:34}}),/bootstrap01-unverified/);
 const changed={...f.saved,region:'other'};
 assert.throws(()=>context(changed,f.saved),/plan-or-inventory-mismatch/);
 await assert.rejects(f.run({approval:{}}),/approval-invalid/);
 assert.equal(f.writes.length,0);
});

test('one creation per step, delayed visibility and independent final reads reproduce receipts',async()=>{
 const f=fixture();let waiting;
 f.delay(step=>{waiting=step;});
 const result=await f.run({sleep:async()=>f.visible(waiting)});
 assert.equal(result.status,'bootstrap02-verified');
 assert.equal(result.confirmed,6);
 assert.equal(f.events.length,6);
 assert.deepEqual(f.writes,f.saved.steps.map(step=>step.id));
 assert.deepEqual(await f.run({mode:'status'}),result);
 assert.deepEqual(await f.run(),result);
 assert.equal(f.writes.length,6);
});

test('uncertainty blocks a second write and later visibility recovers the fixed resource',async()=>{
 const f=fixture();
 f.writeError(Object.assign(Error('provider private payload'),{code:'write-uncertain'}));
 await assert.rejects(f.run(),error=>error.code==='write-uncertain'&&!JSON.stringify(error).includes('private payload'));
 f.writeError(null);
 await assert.rejects(f.run(),/creation-unconfirmed/);
 assert.equal(f.writes.length,1);
 f.visible(f.saved.steps[0]);
 assert.equal((await f.run()).confirmed,6);
 assert.equal(f.writes.length,6);
});

test('existing settings and display names never authorize mutation or app adoption',async()=>{
 const f=fixture();
 f.visible(f.saved.steps[0]);
 await assert.rejects(f.run(),/inventory-drift/);
 f.resources.get(f.saved.steps[0].id).locationId='us-east1';
 await assert.rejects(f.run(),/database-incompatible/);
 assert.equal(f.writes.length,0);
 f.resources.clear();
 const web=f.saved.steps.find(step=>step.kind==='web');
 f.visible(web);
 await assert.rejects(f.run(),/app-identity-unconfirmed/);
 assert(!f.writes.includes(web.id));
});

test('an accepted app operation pins its ID and a lost response cannot be resolved by name',async()=>{
 const f=fixture(),web=f.saved.steps.find(step=>step.kind==='web');
 const create=f.ports.create;
 f.ports.create=async step=>{
  const answer=await create(step);
  if(step.id===web.id)throw Object.assign(Error('lost acknowledgment'),{code:'write-uncertain'});
  return answer;
 };
 await assert.rejects(f.run(),/write-uncertain/);
 await assert.rejects(f.run(),/app-identity-unconfirmed/);
 assert.equal(f.writes.filter(id=>id===web.id).length,1);
});

test('permission, failed reads, wrong project and expiry prevent additional writes',async()=>{
 const f=fixture();
 f.queryError(Object.assign(Error('sensitive'),{code:'permission-denied'}));
 await assert.rejects(f.run(),/permission-denied/);
 f.queryError(null);
 f.mutate(()=>{throw Object.assign(Error('foreign project'),{code:'project-unverified'});});
 await assert.rejects(f.run(),/project-unverified/);
 f.mutate(null);
 let waiting;
 f.delay(step=>{waiting=step;});
 await assert.rejects(f.run({sleep:async()=>{f.visible(waiting);f.setTime(6000);}}),/approval-expired/);
 assert.equal(f.writes.length,1);
 assert.equal((await f.run({mode:'status'})).confirmed,1);
});

test('a saved Web App operation can be recovered after its app becomes visible',async()=>{
 const f=fixture(),web=f.saved.steps.find(step=>step.kind==='web');
 const create=f.ports.create,operation=f.ports.appOperation;
 f.ports.create=async step=>{
  const response=await create(step);
  if(step.id===web.id)f.ports.appOperation=async()=>{throw Object.assign(Error('query failed'),{code:'query-unverified'});};
  return response;
 };
 await assert.rejects(f.run(),/query-unverified/);
 assert.equal(f.journal.read(web).operation,'operations/'+web.id);
 f.ports.appOperation=operation;
 assert.equal((await f.run()).confirmed,6);
 assert.equal(f.writes.filter(id=>id===web.id).length,1);
});

test('the on-disk fence survives reopen and denies a second reservation',t=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
 const {fileJournal}=require('../scripts/aldante-bootstrap02.cjs');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-bootstrap02-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const {saved}=fixture(),step=saved.steps[0],plan=path.join(dir,'plan.json');
 fileJournal(plan,saved,true).reserve(step);
 assert(fileJournal(plan,saved,false).read(step));
 assert.throws(()=>fileJournal(plan,saved,true).reserve(step),/journal-conflict/);
});
