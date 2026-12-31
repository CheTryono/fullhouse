'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {generateKeyPairSync,sign,createHash}=require('node:crypto');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {fileJournal}=require('../scripts/aldante-bootstrap02.cjs');
const {buildContract,specification,inventory,prepare,context,execute,main,managedSource,roleExpected}=require('../scripts/aldante-bootstrap03.cjs');

const data='aldante-data',finance='aldante-finance';
const inputFor=group=>({group,sources:null,deployer:group==='B'?'user:operator@example.test':null});
const inputA={group:'A',deployer:null,sources:{
 [data]:{bucket:'gcf-v2-sources-540357680294-us-central1',object:'functions/data.zip',generation:'123'},
 [finance]:{bucket:'gcf-v2-sources-159565677119-us-central1',object:'functions/finance.zip',generation:'456'}
}};
const stateKey=r=>[r.project,r.kind,r.name].join(':');

async function fixture(input=inputFor('C')){
 const roles=new Map(),policies=new Map(),records=new Map(),writes=[],events=[];
 let time=1000,hideRole=false,dropPolicy=false,wrongIdentity=false,wrongRepo=false;
 const ports={
  project:async projectId=>({projectId,lifecycleState:'ACTIVE',projectNumber:projectId===data?'540357680294':'159565677119'}),
  database:async p=>({uid:p===data?'2ba7c955-fdb8-4090-b2fa-261f4b7d7130':'9c284e79-d90f-47a5-ab16-d172827a5448',
   locationId:'us-central1',type:'FIRESTORE_NATIVE',deleteProtectionState:'DELETE_PROTECTION_ENABLED'}),
  account:async email=>({email,uniqueId:wrongIdentity?'12345678901234':{
   'aldante-storage@aldante-data.iam.gserviceaccount.com':'103164079720009126647',
   'aldante-builder@aldante-data.iam.gserviceaccount.com':'115582802913003994001',
   'aldante-builder@aldante-finance.iam.gserviceaccount.com':'108673863906495381718'
  }[email]??'12345678901234'}),
  bucket:async name=>({name,projectNumber:(name.includes('159565677119')||name.includes('aldante-finance'))?'159565677119':'540357680294',
   location:'US-CENTRAL1',timeCreated:'2026-12-29T20:22:17.458Z',
   iamConfiguration:{uniformBucketLevelAccess:{enabled:true},publicAccessPrevention:'enforced'}}),
  repo:async name=>({name,format:wrongRepo?'MAVEN':'DOCKER',mode:'STANDARD_REPOSITORY',createTime:'2026-12-29T20:22:17.458Z'}),
  source:async s=>({...s,name:s.object,md5Hash:'a'.repeat(22)+'=='}),
  role:async name=>hideRole?null:roles.get(name)??null,
  policy:async r=>structuredClone(policies.get(stateKey(r))??{etag:'old',version:3,bindings:[
   {role:'roles/viewer',members:['user:private@example.test'],condition:{title:'keep',expression:'false'}}
  ],auditConfigs:[{service:'allServices',auditLogConfigs:[{logType:'ADMIN_READ'}]}]}),
  grantable:async()=>true,
  async createRole(want){writes.push(want.name);roles.set(want.name,want);},
  async setPolicy(r,value){
   const prior=await this.policy(r);
   assert.equal(value.etag,prior.etag);
   writes.push(stateKey(r));policies.set(stateKey(r),{...value,etag:'new'});
   if(dropPolicy)throw Object.assign(Error('private provider response'),{code:'write-uncertain'});
  }
 };
 if(['F','G'].includes(input.group)){
  const spec=specification(input),role=roleExpected(spec.grants[0]);
  roles.set(role.name,role);
  ports.sourceBytes=async()=>Buffer.from('synthetic finance ZIP');
  const readBucket=ports.bucket,readSource=ports.source;
  ports.bucket=async name=>input.group==='F'?null:readBucket(name);
  ports.source=async s=>s.generation?readSource(s):null;
  ports.function=async name=>input.group==='G'&&name.endsWith('/aldante-billing-live-v1')?{
   name,environment:'GEN_2',state:'ACTIVE',buildConfig:{
    serviceAccount:'projects/aldante-finance/serviceAccounts/aldante-builder@aldante-finance.iam.gserviceaccount.com',
    sourceProvenance:{resolvedStorageSource:{bucket:spec.finance.bucket,
     object:'aldante-billing-live-v1/function-source.zip',generation:input.generation}}
   }
  }:null;
 }
 if(input.group==='P'){
  const spec=specification(input),role=roleExpected(spec.grants[0]);
  roles.set(role.name,role);
  ports.source=async()=>null;
  ports.function=async name=>name.endsWith('/aldante-planner-storage-v1')?{
   name,environment:'GEN_2',state:'ACTIVE',buildConfig:{source:{storageSource:{
    bucket:spec.preventive.bucket,object:'aldante-planner-storage-v1/function-source.zip',generation:'1798668629699456'
   }}}
  }:null;
 }
 if(input.group==='M'){
  const source=managedSource(input),role=roleExpected(specification(input).grants[0]);
  roles.set(role.name,role);
  ports.source=async()=>({...source,name:source.object});
  ports.sourceBytes=async()=>Buffer.from('synthetic managed ZIP');
  ports.function=async()=>managedFunction(source,input.target);
 }
 const observed=await inventory(input,ports),expected=prepare(input,observed,'a'.repeat(64));
 const keys=generateKeyPairSync('ed25519');
 const approval={...context(expected,expected),id:'a'.repeat(32),issuedAt:900,expiresAt:2000};
 approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
 const journal={
  read:step=>records.get(step.id),
  reserve:step=>{assert(!records.has(step.id));records.set(step.id,{});},
  confirm:(step,value)=>{records.get(step.id).confirmed=value;},
  reject:(step,value)=>{records.get(step.id).rejected=value;},attemptedAt:()=>Date.parse('2026-12-29T20:00:00Z')
 };
 return {ports,writes,roles,policies,expected,observed,events,valid:approval,journal,
  time:value=>{time=value;},hide:value=>{hideRole=value;},lose:value=>{dropPolicy=value;},
  wrongIdentity:()=>{wrongIdentity=true;},wrongRepo:()=>{wrongRepo=true;},
  run:options=>execute(expected,expected,input,{mode:'apply',ports,journal,clock:()=>time,
   sleep:async()=>{},report:event=>events.push(event),approval,trustedKey:keys.publicKey.export({type:'spki',format:'pem'}),...options})};
}
test('Gen2 contracts reuse regional repository and pin dedicated builder and source generation',async()=>{
 const f=await fixture(inputA),contract=buildContract(data,inputA.sources[data]);
 assert.equal(contract.buildConfig.dockerRepository,'projects/aldante-data/locations/us-central1/repositories/gcf-artifacts');
 assert.equal(contract.buildConfig.serviceAccount,'projects/aldante-data/serviceAccounts/aldante-builder@aldante-data.iam.gserviceaccount.com');
 assert.equal(contract.buildConfig.source.storageSource.generation,'123');
 assert.equal(contract.deploymentAuthorized,false);
 assert.throws(()=>buildContract(data,{...inputA.sources[data],object:'a/../private.zip'}),/scope-invalid/);
 f.wrongRepo();
 await assert.rejects(f.run(),/resource-unverified/);
 assert.deepEqual(f.writes,[]);
});

test('A–E partition grants and do not confer OIDC, secrets or cross-project write access',()=>{
 const specs=['A','B','C','D','E'].map(group=>specification(group==='A'?inputA:inputFor(group)));
 const grants=specs.flatMap(s=>s.grants);
 assert.equal(grants.filter(r=>r.member.includes('@aldante-finance.')&&r.project===data).length,1);
 const cross=grants.find(r=>r.member.includes('@aldante-finance.')&&r.project===data);
 assert.equal(cross.role,'AldanteBootstrap03Auth');
 assert(grants.filter(r=>r.member.startsWith('user:')).every(r=>r.kind==='account'&&r.role==='AldanteBootstrap03ActAs'));
 assert(grants.filter(r=>r.member.includes('aldante-storage@')).every(r=>r.project===data));
 assert(!JSON.stringify(grants).match(/secretmanager|run\.invoker|roles\/(owner|editor)/));
});

test('IAM uses the exact etag, preserves conditions and audit config, and rereads after expiry',async()=>{
 const f=await fixture(),result=await f.run();
 assert.equal(result.status,'bootstrap03-verified');
 assert.equal(result.total,5);
 for(const policy of f.policies.values()){
  assert(policy.bindings.some(b=>b.role==='roles/viewer'&&b.condition?.expression==='false'));
  assert.equal(policy.auditConfigs[0].service,'allServices');
 }
 f.time(4000);
 assert.equal((await f.run({mode:'status'})).status,'bootstrap03-verified');
 await assert.rejects(f.run(),/approval-expired/);
 assert.equal(f.writes.length,5);
});

test('propagation and an uncertain policy write recover without sending it again',async()=>{
 const f=await fixture();f.hide(true);
 let slept=0;
 f.lose(true);
 await assert.rejects(f.run({sleep:async()=>{slept++;f.hide(false);}}),error=>{
  assert.equal(error.code,'write-uncertain');
  return !JSON.stringify(error).includes('private provider response');
 });
 assert.equal(slept,1);
 f.lose(false);
 assert.equal((await f.run()).status,'bootstrap03-verified');
 assert.equal(f.writes.length,5);
});

test('policy etag drift, changed identity, tampered plan and wrong group signatures are rejected',async()=>{
 const fixtureDrift=await fixture();
 const first=fixtureDrift.expected.steps.find(step=>step.type==='iam');
 fixtureDrift.policies.set(stateKey(first.resource),{...first.before,etag:'drifted'});
 await assert.rejects(fixtureDrift.run(),/etag-drift/);
 assert.deepEqual(fixtureDrift.writes,[]);
 const f=await fixture();
 f.wrongIdentity();
 await assert.rejects(f.run(),/identity-mismatch/);
 assert.throws(()=>context({...f.expected,group:'A'},f.expected),/plan-mismatch/);
 await assert.rejects(f.run({approval:{...f.valid,action:'aldante-bootstrap03-E'}}),/approval-invalid/);
});

test('unexpected existing condition on the same principal cannot become an unconditional grant',async()=>{
 const f=await fixture(),input=inputFor('C');
 const obs=structuredClone(f.observed);
 const result=Object.values(obs.policies)[0];
 result.bindings.push({role:'projects/aldante-data/roles/AldanteBootstrap03Db',
  members:['serviceAccount:aldante-storage@aldante-data.iam.gserviceaccount.com'],condition:{expression:'false',title:'old'}});
 assert.throws(()=>prepare(input,obs,'a'.repeat(64)),/conditional-conflict/);
});

test('private nested files, exclusive outputs and on-disk journal survive a process boundary',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante03-fixture-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const nested=path.join(dir,'observed/iam');fs.mkdirSync(nested,{mode:0o700,recursive:true});
 const f=await fixture(),inputFile=path.join(dir,'input.json'),inv=path.join(nested,'C.json'),plan=path.join(dir,'plan.json');
 fs.writeFileSync(inputFile,JSON.stringify(inputFor('C')),{mode:0o600});
 const {sha256}=await main(['inventory',inputFile,inv],{ports:f.ports});
 await assert.rejects(main(['inventory',inputFile,inv],{ports:f.ports}),/output-exists/);
 const prepared=await main(['prepare',inputFile,inv,sha256,plan]);
 const report=await main(['review',inputFile,inv,sha256,plan]);
 assert.equal(report.scope.releaseHash,prepared.planHash);
 assert(!JSON.stringify(report).includes('private@example.test'));
 await assert.rejects(main(['prepare',inputFile,inv,sha256,plan]),/output-exists/);
 const saved=JSON.parse(fs.readFileSync(plan,'utf8')),step=saved.steps[0];
 fileJournal(plan,saved,true).reserve(step);
 assert(fileJournal(plan,saved,false).read(step));
 assert.throws(()=>fileJournal(plan,saved,true).reserve(step),/journal-conflict/);
 fs.appendFileSync(inv,'\n');
 assert.notEqual(createHash('sha256').update(fs.readFileSync(inv)).digest('hex'),sha256);
 await assert.rejects(main(['review',inputFile,inv,sha256,plan]),/evidence-invalid/);
});

test('an exact Firestore condition does not mask an additional unconditional grant',async()=>{
 const f=await fixture(),input=inputFor('C'),obs=structuredClone(f.observed);
 const step=f.expected.steps.find(x=>x.type==='iam'&&x.resource.kind==='project');
 const grant=step.resource.grants.find(x=>x.role==='AldanteBootstrap03Db');
 const role='projects/aldante-data/roles/'+grant.role;
 obs.policies[stateKey(step.resource)].bindings.push({role,members:[grant.member],condition:grant.condition},
  {role,members:[grant.member]});
 assert.throws(()=>prepare(input,obs,'a'.repeat(64)),/conditional-conflict/);
 assert.deepEqual(f.writes,[]);
});

test('B allows only approved exact targets when effective access already covers other accounts',()=>{
 const input=inputFor('B');
 const account='aldante-receiver@aldante-data.iam.gserviceaccount.com';
 const spec=specification({...input,targets:[account]});
 assert.deepEqual(spec.grants.map(grant=>grant.name),[account]);
 assert.throws(()=>specification({...input,targets:['aldante-scheduler@aldante-finance.iam.gserviceaccount.com']}),/scope-invalid/);
});

test('C to D refresh reads only shared IAM and preserves an independently observed Finance policy',async()=>{
 const {refresh}=require('../scripts/aldante-bootstrap03.cjs');
 const c=await fixture(),d=await fixture(inputFor('D'));
 await c.run();
 const {observed}=d;
 const shared=c.expected.steps.find(step=>step.type==='iam'&&step.resource.kind==='project');
 let reads=0;
 const ports={...d.ports,policy:r=>{reads++;assert.equal(r.project,data);return c.ports.policy(r);},
  role:name=>c.ports.role(name)};
 const result=await refresh(inputFor('D'),observed,[c.expected],ports);
 assert.equal(reads,1);
 assert.deepEqual(result.policies['aldante-finance:project:aldante-finance'],observed.policies['aldante-finance:project:aldante-finance']);
 assert.equal(result.policies[stateKey(shared.resource)].etag,'new');
 assert.notEqual(prepare(inputFor('D'),result,'b'.repeat(64)).planHash,d.expected.planHash);
 await assert.rejects(refresh(inputFor('D'),observed,[c.expected],d.ports),/state-drift/);
});

test('effective checks separate denied, existing grants and unknown without treating bucket checks as object checks',async()=>{
 const {inspect,classify}=require('../scripts/aldante-iam-effective.cjs');
 assert.equal(classify({access:'NOT_GRANTED',errors:[{code:7}]}),'UNKNOWN');
 assert.equal(classify({access:'UNKNOWN_CONDITIONAL'}),'UNKNOWN');
 assert.equal(classify({overallAccessState:'NOT_GRANTED'}),'DENIED');
 const report=await inspect(['B','C','D','E'].map(inputFor),async row=>{
  assert.notEqual(row.stage,'requires-exact-object');
  return {access:row.resource.includes('receiver')?'UNKNOWN_INFO_DENIED':'GRANTED'};
 });
 assert(report.deployer.alreadyGranted.length);
 assert(report.deployer.unknown.length);
 assert(report.observations.some(row=>row.query==='requires-exact-object'&&row.current==='UNKNOWN'));
});

test('role propagation is checked at the exact target before reserving a policy write',async()=>{
 const f=await fixture(inputA);
 let queries=0;
 f.ports.grantable=async(resource,names)=>{
  assert(names.every(name=>name.startsWith('projects/'+resource.project+'/roles/')));
  if(resource.kind!=='bucket')return true;
  queries++;
  return queries>=2;
 };
 assert.equal((await f.run()).status,'bootstrap03-verified');
 assert(queries>=2);
 const stopped=await fixture(inputA);
 stopped.ports.grantable=async r=>r.kind!=='bucket';
 await assert.rejects(stopped.run(),/role-unavailable-at-resource/);
 assert.equal(stopped.journal.read(stopped.expected.steps[8]),undefined);
 assert.equal(stopped.writes.length,8);
});

test('audited rejection produces a separately signed residual and preserves confirmed and uncertain intent',async()=>{
 const {residualPlan}=require('../scripts/aldante-bootstrap03.cjs');
 const input={...inputA,sources:Object.fromEntries(Object.entries(inputA.sources).map(([project,source])=>
  [project,{...source,bucket:project+'-build-source',dedicatedRepository:'aldante-functions'}]))};
 const f=await fixture(input);
 const setPolicy=f.ports.setPolicy;
 f.ports.setPolicy=async(r,value)=>{
  if(r.kind==='bucket'&&r.project===data)throw Object.assign(Error('private raw text'),{code:'role-hierarchy-rejected'});
  return setPolicy.call(f.ports,r,value);
 };
 await assert.rejects(f.run(),e=>e.code==='role-hierarchy-rejected'&&e.receipts.length===8&&
  e.provider.httpStatus===400&&!JSON.stringify(e).includes('private raw text'));
 assert.equal(f.expected.steps[8].id,'iam-217747d95190ee9f104640f9');
 assert.equal(f.journal.read(f.expected.steps[8]).rejected.code,'role-hierarchy-rejected');
 const audit={insertId:'fixture',timestamp:'2026-12-29T20:00:01Z',protoPayload:{
  serviceName:'storage.googleapis.com',methodName:'storage.setIamPermissions',
  resourceName:'projects/_/buckets/aldante-data-build-source',authenticationInfo:{principalEmail:'operator@example.test'},
  status:{code:3,message:"Role (projects/aldante-data/roles/AldanteBootstrap03Source) does not exist in the resource's hierarchy."}
 }};
 const evidence=()=>Buffer.from(JSON.stringify(audit));
 audit.protoPayload.status.code=14;
 assert.throws(()=>residualPlan(f.expected,evidence(),f.journal),/audit-unverified/);
 audit.protoPayload.status.code=3;
 const plan=residualPlan(f.expected,evidence(),f.journal);
 assert.equal(plan.steps.length,4);
 assert.equal(plan.recovery.confirmed.length,8);
 assert.notEqual(plan.planHash,f.expected.planHash);
 const ctx=context(plan,plan);
 assert.equal(ctx.action,'aldante-bootstrap03-A-residual');
 const keys=generateKeyPairSync('ed25519'),trustedKey=keys.publicKey.export({type:'spki',format:'pem'});
 const approval={...ctx,id:'b'.repeat(32),issuedAt:900,expiresAt:2000};
 approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
 const records=new Map(),journal={read:s=>records.get(s.id),reserve:s=>{assert(!records.has(s.id));records.set(s.id,{});},
  confirm:(s,value)=>{records.get(s.id).confirmed=value;}};
 f.ports.setPolicy=setPolicy;
 const run=(mode,grant=approval)=>execute(plan,plan,input,{mode,approval:grant,trustedKey,ports:f.ports,journal,clock:()=>1000,sleep:async()=>{}});
 await assert.rejects(run('apply',f.valid),/approval-invalid/);
 assert.equal((await run('apply')).confirmed,4);
 assert.equal((await run('status')).confirmed,4);
 assert.equal((await run('apply')).confirmed,4);
 assert.equal(f.writes.length,12);
 assert.equal(f.journal.read(f.expected.steps[8]).confirmed,undefined);
 assert.equal(f.journal.read(f.expected.steps[9]),undefined);
});

test('builder effective checks use exact planned source names, with cross-project and deletion negatives',async()=>{
 const {inspect}=require('../scripts/aldante-iam-effective.cjs');
 const report=await inspect([...['B','C','D','E'].map(inputFor),inputA],async row=>{
  if(row.group==='A'&&row.resource.endsWith('.scope-negative'))return {access:'UNKNOWN_CONDITIONAL'};
  return {access:row.expected==='GRANTED'?'GRANTED':'NOT_GRANTED'};
 });
 const rows=report.observations.filter(row=>row.group==='A');
 assert.equal(rows.filter(row=>row.expected==='GRANTED'&&row.permission==='storage.objects.get').length,2);
 assert(rows.filter(row=>row.resource.endsWith('.scope-negative')).every(row=>row.current==='UNKNOWN'));
 assert.equal(rows.filter(row=>row.permission==='storage.objects.delete'&&row.current==='DENIED').length,2);
 assert.equal(rows.filter(row=>row.permission==='artifactregistry.repositories.uploadArtifacts'&&row.current==='DENIED').length,2);
 assert.equal(rows.filter(row=>row.permission==='storage.objects.create'&&row.current==='DENIED').length,2);
 assert.equal(rows.filter(row=>row.permission==='logging.logEntries.create'&&row.current==='DENIED').length,2);
 assert.equal(rows.filter(row=>row.permission==='iam.serviceAccounts.actAs'&&row.current==='DENIED').length,2);
 assert(report.observations.some(row=>row.group==='C'&&row.permission==='datastore.entities.create'&&
  row.resource.includes('aldante-finance')&&row.current==='DENIED'));
});

test('C residual preserves four confirmations and never adopts an uncertain write',async()=>{
 const {residualPlan}=require('../scripts/aldante-bootstrap03.cjs');
 const f=await fixture();
 const pending=f.expected.steps[4],originalSet=f.ports.setPolicy;
 f.ports.grantable=async r=>r.kind!=='bucket';
 await assert.rejects(f.run(),/role-unavailable-at-resource/);
 assert.equal(f.writes.length,4);
 const diag=Buffer.from('synthetic private reconcile receipt');
 const plan=residualPlan(f.expected,diag,f.journal);
 assert.deepEqual(plan.steps,[pending]);
 assert.equal(plan.recovery.confirmed.length,4);
 assert.equal(plan.recovery.unattemptedStep,pending.id);
 assert.equal(context(plan,plan).action,'aldante-bootstrap03-C-residual');
 assert.notEqual(residualPlan(f.expected,Buffer.from('other diagnostic'),f.journal).planHash,plan.planHash);
 f.journal.reserve(pending);
 assert.throws(()=>residualPlan(f.expected,diag,f.journal),/audit-unverified/);
 f.journal.reject(pending,{code:'role-hierarchy-rejected',httpStatus:400,providerStatus:'INVALID_ARGUMENT'});
 f.journal.rejected=step=>f.journal.read(step)?.rejected;
 const recovered=residualPlan(f.expected,diag,f.journal);
 assert.equal(recovered.recovery.rejectedStep,pending.id);
 assert.notEqual(recovered.planHash,plan.planHash);
 const keys=generateKeyPairSync('ed25519'),trustedKey=keys.publicKey.export({type:'spki',format:'pem'});
 const approval={...context(recovered,recovered),id:'b'.repeat(32),issuedAt:900,expiresAt:2000};
 approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
 const records=new Map(),journal={read:s=>records.get(s.id),reserve:s=>records.set(s.id,{}),
  confirm:(s,result)=>{records.get(s.id).confirmed=result;}};
 f.ports.grantable=async()=>true;
 f.ports.setPolicy=originalSet;
 const run=mode=>execute(recovered,recovered,inputFor('C'),{mode,ports:f.ports,journal,clock:()=>1000,approval,trustedKey});
 assert.equal((await run('apply')).confirmed,1);
 assert.equal((await run('status')).confirmed,1);
 assert.equal(f.writes.length,5);
 assert.equal(f.journal.read(pending).confirmed,undefined);
});

test('closed Gen2 request pins source generation and a dedicated runtime without secrets',()=>{
 const {closedFunction}=require('../scripts/aldante-closed-function.cjs');
 const sha='c'.repeat(64),source={bucket:'aldante-finance-build-source',object:`closed/${sha}.zip`,
  generation:'987654321012345678',dedicatedRepository:'aldante-functions'};
 const contract=closedFunction('worker',source,sha);
 assert.equal(contract.deploymentAuthorized,false);
 assert.equal(contract.request.buildConfig.source.storageSource.generation,source.generation);
 assert.equal(contract.request.buildConfig.entryPoint,'aldanteCommercialReconcileV1');
 assert.equal(contract.functionId,'aldante-commercial-reconcile-v1');
 assert.equal(contract.request.name,'projects/aldante-finance/locations/us-central1/functions/aldante-commercial-reconcile-v1');
 const storage=closedFunction('storage',{...source,bucket:'aldante-data-build-source'},sha);
 assert.equal(storage.request.name,'projects/aldante-data/locations/us-central1/functions/aldante-planner-storage-v1');
 assert.equal(storage.request.buildConfig.entryPoint,'aldantePlannerStorageV1');
 assert.match(contract.request.buildConfig.serviceAccount,/aldante-builder@aldante-finance/);
 assert.match(contract.request.serviceConfig.serviceAccountEmail,/aldante-worker@aldante-finance/);
 assert.equal(contract.request.serviceConfig.ingressSettings,'ALLOW_INTERNAL_ONLY');
 assert.deepEqual(contract.request.serviceConfig.secretEnvironmentVariables,[]);
 assert.deepEqual(contract.request.serviceConfig.secretVolumes,[]);
 assert.throws(()=>closedFunction('receiver',source,sha),/Invalid dedicated source/);
 assert.throws(()=>closedFunction('worker',{...source,generation:'0'},sha),/Invalid dedicated source/);
 assert.throws(()=>closedFunction('worker',source,'d'.repeat(64)),/Invalid dedicated source/);
});

test('IAM samples resource families and preserves only sanitized diagnostic fields',async()=>{
 const {inspect}=require('../scripts/aldante-iam-effective.cjs');
 const inputs=[...['B','C','D','E'].map(inputFor),inputA];
 const secret='private-header-and-token';
 const sample=await inspect(inputs,async row=>{
  if(row.resource.includes('artifactregistry'))return {overallAccessState:'GRANTED',
   errors:[{code:13,status:'INTERNAL',message:secret}]};
  if(row.resource.includes('/objects/'))return {access:'NOT_GRANTED',
   explainedPolicies:[{access:'UNKNOWN_CONDITIONAL',condition:{expression:secret}}]};
  if(row.permission.startsWith('datastore.'))throw Object.assign(Error(secret),{
   status:1,stderr:'HTTP Error 403 PERMISSION_DENIED '+secret,stdout:secret});
  if(row.resource.includes('secretmanager'))throw Object.assign(Error(secret),{code:'ETIMEDOUT'});
  return {access:'GRANTED',unrelated:secret};
 },{sample:true});
 assert.equal(sample.mode,'representative');
 assert(sample.observations.length<20);
 assert(sample.observations.every(row=>row.group!=='B'&&row.stage!=='requires-exact-object'));
 const pick=part=>sample.observations.find(row=>row.resource.includes(part));
 assert.deepEqual(pick('artifactregistry').diagnostic.errors,[{code:13,status:'INTERNAL'}]);
 assert.equal(pick('artifactregistry').current,'UNKNOWN');
 assert.equal(pick('/objects/').diagnostic.kind,'condition-unevaluated');
 assert.equal(pick('firestore').diagnostic.httpStatus,403);
 assert.equal(pick('firestore').diagnostic.exitCode,1);
 assert.equal(pick('secretmanager').diagnostic.kind,'timeout');
 assert(!JSON.stringify(sample).includes(secret));
 const invalid=await inspect(inputs,async()=>{throw new SyntaxError(secret);},{sample:true});
 assert(invalid.observations.every(row=>row.diagnostic.kind==='invalid-json'&&row.current==='UNKNOWN'));
});

function managedFunction(source,target){
 return {name:source.functionName,environment:'GEN_2',state:'FAILED',updateTime:'2026-12-30T12:00:00Z',
  buildConfig:{entryPoint:source.entryPoint,runtime:'nodejs22',
   serviceAccount:'projects/'+source.project+'/serviceAccounts/aldante-builder@'+source.project+'.iam.gserviceaccount.com',
   dockerRepository:'projects/'+source.project+'/locations/us-central1/repositories/aldante-functions',
   source:{storageSource:{bucket:source.bucket,object:source.object,generation:source.generation}}},
  serviceConfig:{serviceAccountEmail:'aldante-'+target+'@'+source.project+'.iam.gserviceaccount.com',
   ingressSettings:'ALLOW_INTERNAL_ONLY',secretEnvironmentVariables:[],secretVolumes:[]}};
}
const managedZip=Buffer.from('synthetic managed ZIP');
const managedInput={group:'M',target:'receiver',generation:'1798667051801232',size:managedZip.length,
 sha256:createHash('sha256').update(managedZip).digest('hex')};

test('managed source grants only an existing get role on the exact bucket object and reconciles a lost receipt',async()=>{
 const f=await fixture(managedInput);
 assert.equal(f.expected.steps.length,1);
 const [step]=f.expected.steps,[grant]=step.resource.grants;
 assert.equal(step.type,'iam');
 assert.equal(grant.member,'serviceAccount:aldante-builder@aldante-data.iam.gserviceaccount.com');
 assert.equal(grant.condition.expression,
  "resource.name == 'projects/_/buckets/gcf-v2-sources-540357680294-us-central1/objects/aldante-entitlement-receiver-v1/function-source.zip'");
 assert.equal(context(f.expected,f.expected).action,'aldante-bootstrap03-M');
 assert.equal(step.after.auditConfigs.length,1);
 assert.throws(()=>managedSource({...managedInput,target:'storage'}),/scope-invalid/);
 f.ports.sourceBytes=async()=>Buffer.alloc(managedZip.length);
 await assert.rejects(f.run(),/resource-unverified/);
 f.ports.sourceBytes=async()=>managedZip;
 f.policies.set(stateKey(step.resource),{...step.before,etag:'different'});
 await assert.rejects(f.run(),/etag-drift/);
 f.policies.delete(stateKey(step.resource));
 f.lose(true);
 await assert.rejects(f.run(),/write-uncertain/);
 assert.equal((await f.run({mode:'status'})).confirmed,1);
 assert.equal((await f.run()).confirmed,1);
 assert.equal(f.writes.length,1);
});

test('Gen2 recovery changes only the source and pins the failed target and generation',()=>{
 const {recovery}=require('../scripts/aldante-gen2-recovery.cjs');
 const source=managedSource(managedInput),fn=managedFunction(source,managedInput.target);
 const plan=recovery(managedInput,fn,managedZip);
 assert.equal(plan.authorized,false);
 assert.equal(plan.updateMask,'buildConfig.source');
 assert.deepEqual(plan.body,{name:source.functionName,buildConfig:{source:{storageSource:{bucket:source.bucket,
  object:source.object,generation:managedInput.generation}}}});
 assert.throws(()=>recovery(managedInput,{...fn,state:'ACTIVE'},managedZip),/resource-unverified/);
 assert.throws(()=>recovery(managedInput,{...fn,serviceConfig:{...fn.serviceConfig,secretVolumes:[{}]}},managedZip),/Closed settings/);
 assert.throws(()=>recovery(managedInput,fn,Buffer.from('bad')),/Source digest/);
 assert.notEqual(recovery(managedInput,{...fn,updateTime:'2026-12-30T12:01:00Z'},managedZip).expectedStateSha256,
  plan.expectedStateSha256);
});

test('managed grants can coexist by exact target and refuse broader existing conditions',async()=>{
 const f=await fixture(managedInput);
 const [step]=f.expected.steps,[grant]=step.resource.grants;
 const older={role:'projects/aldante-data/roles/AldanteBootstrap03Source',members:[grant.member],
  condition:{...grant.condition,expression:grant.condition.expression.replace('aldante-entitlement-receiver-v1','aldante-planner-storage-v1')}};
 const prior={...step.before,bindings:[...step.before.bindings,older]};
 f.policies.set(stateKey(step.resource),prior);
 const updated=prepare(managedInput,await inventory(managedInput,f.ports),'b'.repeat(64));
 assert(updated.steps[0].after.bindings.some(binding=>binding.condition?.expression===older.condition.expression));
 assert.throws(()=>prepare(managedInput,{...f.observed,policies:{
  [stateKey(step.resource)]:{...prior,bindings:[{role:older.role,members:older.members}]}
 }},'c'.repeat(64)),/conditional-conflict/);
});

test('Gen2 FAILED without serviceConfig restores only the hash-approved original closed controls',()=>{
 const {recovery}=require('../scripts/aldante-gen2-recovery.cjs');
 const {closedFunction}=require('../scripts/aldante-closed-function.cjs');
 const source=managedSource(managedInput),fn=managedFunction(source,managedInput.target);
 delete fn.serviceConfig;
 const original=closedFunction(managedInput.target,{bucket:'aldante-data-build-source',
  object:'closed/'+managedInput.sha256+'.zip',generation:'123',dedicatedRepository:'aldante-functions'},
 managedInput.sha256).request;
 function evidence(body){
  const originalBytes=Buffer.from(JSON.stringify(body));
  return {originalBytes,approvedSha:createHash('sha256').update(originalBytes).digest('hex')};
 }
 const approval=evidence(original);
 const plan=recovery(managedInput,fn,managedZip,approval);
 assert.equal(plan.observedServiceConfig,'absent');
 assert.equal(plan.originalCreationSha256,approval.approvedSha);
 assert.equal(plan.updateMask,'buildConfig.source,serviceConfig');
 assert.deepEqual(plan.body.serviceConfig,original.serviceConfig);
 assert.equal(plan.body.serviceConfig.ingressSettings,'ALLOW_INTERNAL_ONLY');
 assert.equal(plan.body.serviceConfig.maxInstanceCount,1);
 assert.equal(plan.body.serviceConfig.availableMemory,'256M');
 assert.deepEqual(plan.body.serviceConfig.secretVolumes,[]);
 assert.equal(plan.body.buildConfig.source.storageSource.generation,managedInput.generation);
 assert.throws(()=>recovery(managedInput,fn,managedZip),/Original creation digest differs/);
 assert.throws(()=>recovery(managedInput,fn,managedZip,{...approval,approvedSha:'0'.repeat(64)}),/Original creation digest differs/);
 for(const serviceConfig of [{...original.serviceConfig,ingressSettings:'ALLOW_ALL'},
  {...original.serviceConfig,maxInstanceCount:2},{...original.serviceConfig,secretVolumes:[{}]},
  {...original.serviceConfig,serviceAccountEmail:'other@example.test'}])
  assert.throws(()=>recovery(managedInput,fn,managedZip,evidence({...original,serviceConfig})),/Original closed settings differ/);
 for(const serviceConfig of [{},null])
  assert.throws(()=>recovery(managedInput,{...fn,serviceConfig},managedZip,approval),/already exists/);
});


test('receiver preventive grant checks the observed storage pattern and preserves fresh etags',async()=>{
 const input={group:'P',target:'receiver'},f=await fixture(input),[step]=f.expected.steps,[grant]=step.resource.grants;
 assert.equal(f.expected.steps.length,1);
 assert.equal(step.resource.kind,'bucket');
 assert.equal(grant.condition.expression,"resource.name == 'projects/_/buckets/gcf-v2-sources-540357680294-us-central1/objects/aldante-entitlement-receiver-v1/function-source.zip'");
 assert.equal(context(f.expected,f.expected).action,'aldante-bootstrap03-P');
 assert.throws(()=>specification({group:'P',target:'user'}),/scope-invalid/);
 const readSource=f.ports.source;
 f.ports.source=async()=>({generation:'other'});
 await assert.rejects(f.run(),/resource-unverified/);
 f.ports.source=readSource;
 const projectKey=stateKey({project:data,kind:'project',name:data});
 const parent=await f.ports.policy({project:data,kind:'project',name:data});
 f.policies.set(projectKey,{...parent,etag:'changed'});
 await assert.rejects(f.run(),/state-drift/);
 f.policies.delete(projectKey);
 f.policies.set(stateKey(step.resource),{...step.before,etag:'changed'});
 await assert.rejects(f.run(),/etag-drift/);
 assert.equal(f.writes.length,0);
 f.policies.delete(stateKey(step.resource));
 assert.equal((await f.run()).confirmed,1);
 assert.equal((await f.run({mode:'status'})).confirmed,1);
 assert.equal(f.writes.length,1);
});

test('receiver preventive inventory fails closed when the bucket lacks uniform access',async()=>{
 const input={group:'P',target:'receiver'},f=await fixture(input),read=f.ports.bucket;
 f.ports.bucket=async name=>({...await read(name),iamConfiguration:{
  uniformBucketLevelAccess:{enabled:false},publicAccessPrevention:'enforced'
 }});
 await assert.rejects(f.run(),/resource-unverified/);
 assert.equal(f.writes.length,0);
});


const financeZipSha=createHash('sha256').update('synthetic finance ZIP').digest('hex');
const firstFinance={group:'F',sha256:financeZipSha,source:{bucket:'aldante-finance-build-source',
 object:'closed/'+financeZipSha+'.zip',generation:'123',dedicatedRepository:'aldante-functions'}};

test('first Finance plan is limited to User at project scope and requires a verified absent managed bucket',async()=>{
 const f=await fixture(firstFinance),[step]=f.expected.steps,[grant]=step.resource.grants;
 assert.equal(f.expected.steps.length,1);
 assert.equal(step.resource.kind,'project');
 assert.equal(grant.member,'serviceAccount:aldante-builder@aldante-finance.iam.gserviceaccount.com');
 assert.deepEqual(roleExpected(grant).includedPermissions,['storage.objects.get']);
 assert.equal(grant.condition.expression,"resource.type == 'storage.googleapis.com/Object' && resource.name == 'projects/_/buckets/gcf-v2-sources-159565677119-us-central1/objects/aldante-billing-live-v1/function-source.zip'");
 f.ports.bucket=async()=>({});
 await assert.rejects(f.run(),/resource-unverified/);
 f.ports.bucket=async()=>null;
 f.ports.sourceBytes=async()=>Buffer.from('other ZIP');
 await assert.rejects(f.run(),/resource-unverified/);
 assert.deepEqual(f.writes,[]);
 f.ports.sourceBytes=async()=>Buffer.from('synthetic finance ZIP');
 assert.equal((await f.run()).confirmed,1);
 assert.equal((await f.run({mode:'status'})).confirmed,1);
});

test('remaining Finance targets share one exact bucket policy only after observing User',async()=>{
 const f=await fixture({group:'G',sha256:financeZipSha,generation:'123'}),[step]=f.expected.steps;
 assert.equal(f.expected.steps.length,1);
 assert.equal(step.resource.kind,'bucket');
 assert.equal(step.resource.grants.length,3);
 assert(step.resource.grants.every(grant=>!grant.condition.expression.includes('aldante-billing-live-v1/')));
 const readFn=f.ports.function;
 f.ports.function=async()=>null;
 await assert.rejects(f.run(),/resource-unverified/);
 assert.deepEqual(f.writes,[]);
 f.ports.function=readFn;
 assert.equal((await f.run()).confirmed,1);
 assert.equal(f.writes.length,1);
});
