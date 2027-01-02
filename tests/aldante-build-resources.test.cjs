'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {generateKeyPairSync,sign}=require('node:crypto');
const {observe,prepare,context,execute}=require('../scripts/aldante-build-resources.cjs');
const {buildContract}=require('../scripts/aldante-bootstrap03.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const DATA='aldante-data',FIN='aldante-finance';
const id=p=>p===DATA?'540357680294':'159565677119';
const repoName='projects/aldante-data/locations/us-central1/repositories/aldante-functions';
const ownedRepo={name:repoName,format:'DOCKER',mode:'STANDARD_REPOSITORY',
 cleanupPolicyDryRun:true,createTime:'2026-12-29T20:22:17.458Z'};
function fixtures(){
 const denied=new Set(),repos=new Map(),buckets=new Map(),records=new Map(),writes=[];
 let lost=false,now=2000;
 const read=(key,map)=>{
  if(denied.has(key))throw Object.assign(Error('403 private trace'),{code:'permission-denied'});
  return map.get(key)??null;
 };
 const ports={
  project:async p=>({projectId:p,projectNumber:id(p),lifecycleState:'ACTIVE'}),
  repo:async name=>read(name,repos),bucket:async name=>read(name,buckets),
  account:async email=>({email,uniqueId:email==='aldante-builder@aldante-data.iam.gserviceaccount.com'?'115582802913003994001':
   email==='aldante-builder@aldante-finance.iam.gserviceaccount.com'?'108673863906495381718':
   email==='aldante-storage@aldante-data.iam.gserviceaccount.com'?'103164079720009126647':'123456789012345678901'}),
  defaultBuilder:async p=>({serviceAccountEmail:'observed@'+p+'.iam.gserviceaccount.com'}),
  async createRepository(){writes.push('repository');if(lost)throw Object.assign(Error('private trace'),{code:'write-uncertain'});},
  async createBucket(p,body){writes.push('bucket');buckets.set(body.name,{...body,projectNumber:id(p),timeCreated:'2026-12-29T20:22:17.458Z'});}
 };
 const journal={read:step=>records.get(step.id),reserve:step=>{assert(!records.has(step.id));records.set(step.id,{});},
  confirm:(step,value)=>{records.get(step.id).confirmed=value;}};
 async function plan(resources){
  const saved=prepare({resources},await observe(ports),'a'.repeat(64)),keys=generateKeyPairSync('ed25519');
  const approval={...context(saved,saved),id:'a'.repeat(32),issuedAt:1000,expiresAt:3000};
  approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
  return {saved,run:options=>execute(saved,saved,{mode:'apply',ports,journal,clock:()=>now,approval,
   trustedKey:keys.publicKey.export({type:'spki',format:'pem'}),sleep:async()=>{},...options})};
 }
 return {ports,denied,repos,buckets,writes,plan,lost:value=>{lost=value;},time:value=>{now=value;}};
}
const repository={project:DATA,kind:'repository',reason:'El repositorio administrado regional está ausente según el inventario.'};

test('first read separates absence, 403, and a Gen2-incompatible Run source repository',async()=>{
 const f=fixtures();
 const run=repoName.replace('aldante-functions','cloud-run-source-deploy');
 f.repos.set(run,{...ownedRepo,name:run});
 f.denied.add(repoName);
 const row=(await observe(f.ports)).projects[DATA];
 assert.equal(row.repositories['aldante-functions'].status,'authorization-blocked');
 assert.equal(row.repositories['gcf-artifacts'].status,'absent');
 assert.equal(row.repositories['cloud-run-source-deploy'].status,'observed');
 assert.equal(row.builder.value.uniqueId,'115582802913003994001');
 await assert.rejects(f.plan([repository]),/inventory-unverified/);
 assert.deepEqual(f.writes,[]);
});

test('a compatible managed repository prevents provisioning a redundant one',async()=>{
 const f=fixtures(),name=repoName.replace('aldante-functions','gcf-artifacts');
 f.repos.set(name,{...ownedRepo,name});
 await assert.rejects(f.plan([repository]),/scope-invalid/);
 assert.deepEqual(f.writes,[]);
});

test('provisioning recovery after a lost response never submits another create',async()=>{
 const f=fixtures(),{run}=await f.plan([repository]);
 f.lost(true);
 await assert.rejects(run(),e=>e.code==='write-uncertain'&&!JSON.stringify(e).includes('private trace'));
 f.lost(false);
 assert.equal((await run()).status,'build-resources-pending');
 assert.deepEqual(f.writes,['repository']);
 f.repos.set(repoName,ownedRepo);
 f.time(4000);
 assert.equal((await run({mode:'status'})).status,'build-resources-verified');
 await assert.rejects(run(),/approval-expired/);
});

test('managed resource drift stops writes and dedicated source/repository are explicit in Gen2',async()=>{
 const f=fixtures(),{run}=await f.plan([repository]);
 const name=repoName.replace('aldante-functions','gcf-artifacts');
 f.repos.set(name,{...ownedRepo,name});
 await assert.rejects(run(),/resource-drift/);
 assert.deepEqual(f.writes,[]);
 const contract=buildContract(DATA,{bucket:'aldante-data-build-source',object:'releases/closed.zip',
  generation:'123',dedicatedRepository:'aldante-functions'});
 assert.equal(contract.buildConfig.dockerRepository,repoName);
 assert.equal(contract.buildConfig.source.storageSource.generation,'123');
 assert.throws(()=>buildContract(DATA,{bucket:'gcf-v2-sources-'+id(FIN)+'-us-central1',
  object:'closed.zip',generation:'123'}),/scope-invalid/);
});

test('the private source bucket has no versioning or cleanup and asks for its own exact scope',async()=>{
 const f=fixtures(),{saved,run}=await f.plan([{project:FIN,kind:'bucket',reason:'El bucket administrado de fuentes no existe en este inventario.'}]);
 assert.equal(saved.steps[0].name,'aldante-finance-build-source');
 assert.equal(saved.steps[0].body.versioning.enabled,false);
 assert.equal(saved.steps[0].body.softDeletePolicy.retentionDurationSeconds,'604800');
 assert.equal((await run()).status,'build-resources-verified');
 assert.deepEqual(f.writes,['bucket']);
});
