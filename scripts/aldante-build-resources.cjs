'use strict';

const fs=require('node:fs');
const {createHash,randomBytes,sign}=require('node:crypto');
const {canonical,privateJSON}=require('../commercial/legal-publication.cjs');
const {approvalBytes,verifyApproval}=require('../commercial/live/approval.cjs');
const {fileJournal,PROJECTS}=require('./aldante-bootstrap02.cjs');
const {cliPorts,save,readPrivate,verifyIdentity}=require('./aldante-bootstrap03.cjs');

const region='us-central1',format='aldante-gen2-build-resources-v1';
const scope='aldante-bootstrap03-build-resources';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const hash=value=>sha(canonical(value));
const error=code=>Object.assign(Error(code),{code});
const codes=new Set(['permission-denied','query-failed','project-unverified','inventory-unverified','scope-invalid',
 'plan-mismatch','identity-mismatch','approval-invalid','approval-expired','provider-conflict','write-uncertain',
 'resource-drift','journal-conflict','output-exists']);
const safe=e=>codes.has(e?.code)?e.code:'unverified';
const repo=(project,name)=>'projects/'+project+'/locations/'+region+'/repositories/'+name;
const managed=p=>'gcf-v2-sources-'+PROJECTS[p]+'-'+region;

async function measure(read){
 try{
  const value=await read();
  return value===null?{status:'absent'}:{status:'observed',value};
 }catch(e){
  return {status:e.code==='permission-denied'?'authorization-blocked':'unverified'};
 }
}

async function projectIdentity(project,ports){
 const meta=await ports.project(project);
 if(meta?.projectId!==project||String(meta.projectNumber)!==PROJECTS[project]||meta.lifecycleState!=='ACTIVE')
  throw error('project-unverified');
 return {id:project,number:PROJECTS[project]};
}
function dedicatedBuilder(p){return 'aldante-builder@'+p+'.iam.gserviceaccount.com';}

async function observe(ports){
 const projects={};
 for(const p of Object.keys(PROJECTS)){
  const identity=await measure(()=>projectIdentity(p,ports));
  if(identity.status!=='observed'){projects[p]={identity};continue;}
  const repositories={},buckets={};
  for(const name of ['gcf-artifacts','aldante-functions','cloud-run-source-deploy'])
   repositories[name]=await measure(()=>ports.repo(repo(p,name),true));
  for(const name of [managed(p),p+'-build-source'])
   buckets[name]=await measure(()=>ports.bucket(name,true));
  const builder=dedicatedBuilder(p);
  const runtimes={};
  for(const role of p==='aldante-data'?['storage','receiver']:['user','webhook','worker','publisher']){
   const email='aldante-'+role+'@'+p+'.iam.gserviceaccount.com';
   runtimes[role]=await measure(async()=>{
    const account=await ports.account(email,true);
    return account===null?null:{email,uniqueId:verifyIdentity(email,account)};
   });
  }
  projects[p]={identity,repositories,buckets,runtimes,builder:await measure(async()=>{
   const account=await ports.account(builder,true);
   return account===null?null:{email:builder,uniqueId:verifyIdentity(builder,account)};
  }),defaultBuilder:await measure(()=>ports.defaultBuilder(p))};
 }
 return {format,region,projects};
}

function prepare(input,observed,inventorySha){
 if(!Array.isArray(input?.resources)||!input.resources.length||
    Object.keys(input).length!==1||observed?.format!==format||observed.region!==region||
    !/^[a-f0-9]{64}$/.test(inventorySha??''))throw error('scope-invalid');
 const steps=[],builders={};
 const ids=new Set();
 for(const r of input.resources){
  if(!Object.hasOwn(PROJECTS,r?.project)||!['repository','bucket'].includes(r.kind)||
     Object.keys(r).length!==3||typeof r.reason!=='string'||r.reason.trim().length<20||r.reason.length>1000)
   throw error('scope-invalid');
  const {project,kind,reason}=r,row=observed.projects?.[project];
  if(row?.identity?.status!=='observed'||row.identity.value?.id!==project||
     row.identity.value.number!==PROJECTS[project]||row.builder?.status!=='observed')throw error('inventory-unverified');
  const principal=dedicatedBuilder(project);
  builders[project]=verifyIdentity(principal,row.builder.value);
  const name=kind==='repository'?'aldante-functions':project+'-build-source';
  const current=kind==='repository'?row.repositories?.[name]:row.buckets?.[name];
  const alternative=kind==='repository'?row.repositories?.['gcf-artifacts']:row.buckets?.[managed(project)];
  if(current?.status!=='absent'||!['observed','absent'].includes(alternative?.status))
   throw error('inventory-unverified');
  if(alternative.status==='observed'){
   const value=alternative.value;
   if(kind==='repository'?(value?.name!==repo(project,'gcf-artifacts')||!value.format||!value.mode):
    (value?.name!==managed(project)||!value.projectNumber||!value.location))throw error('inventory-unverified');
   const reusable=kind==='repository'?
    value.format==='DOCKER'&&value.mode==='STANDARD_REPOSITORY'&&
    Number.isFinite(Date.parse(value.createTime))&&(!Object.keys(value.cleanupPolicies??{}).length||value.cleanupPolicyDryRun===true):
    value?.name===managed(project)&&String(value.projectNumber)===PROJECTS[project]&&
    value.location?.toLowerCase()===region&&value.iamConfiguration?.uniformBucketLevelAccess?.enabled===true&&
    value.iamConfiguration.publicAccessPrevention==='enforced'&&Number.isFinite(Date.parse(value.timeCreated));
   if(reusable)throw error('scope-invalid');
  }
  const id=project+'-'+kind;
  if(ids.has(id))throw error('scope-invalid');
  ids.add(id);
  const body=kind==='repository'?{format:'DOCKER',mode:'STANDARD_REPOSITORY',
   description:'Aldante Gen2 build images',cleanupPolicyDryRun:true}:
   {name,location:region,storageClass:'STANDARD',iamConfiguration:{
    uniformBucketLevelAccess:{enabled:true},publicAccessPrevention:'enforced'},
   softDeletePolicy:{retentionDurationSeconds:'604800'},versioning:{enabled:false}};
  steps.push({id,project,kind,name,reason,expected:current.status,alternative,body});
 }
 const body={format,region,inventorySha,builders,steps};
 return {...body,planHash:hash(body)};
}

function context(saved,expected){
 if(canonical(saved)!==canonical(expected))throw error('plan-mismatch');
 return {action:scope,identityHash:hash([PROJECTS,region]),releaseHash:saved.planHash,
  stateHash:hash([saved.inventorySha,saved.builders]),commandHash:hash(saved.steps)};
}

function verified(step,value){
 if(value===null)return null;
 if(step.kind==='repository'){
  if(value.name!==repo(step.project,step.name)||value.format!=='DOCKER'||value.mode!=='STANDARD_REPOSITORY'||
     value.cleanupPolicyDryRun!==true||Object.keys(value.cleanupPolicies??{}).length||
     !Number.isFinite(Date.parse(value.createTime)))throw error('resource-drift');
  return {name:value.name,created:value.createTime};
 }
 if(value.name!==step.name||String(value.projectNumber)!==PROJECTS[step.project]||
    value.location?.toLowerCase()!==region||value.storageClass!=='STANDARD'||
    value.iamConfiguration?.uniformBucketLevelAccess?.enabled!==true||
    value.iamConfiguration.publicAccessPrevention!=='enforced'||
    Number(value.softDeletePolicy?.retentionDurationSeconds)!==604800||
    value.versioning?.enabled===true||value.lifecycle?.rule?.length||value.retentionPolicy||
    !Number.isFinite(Date.parse(value.timeCreated)))throw error('resource-drift');
 return {name:value.name,created:value.timeCreated};
}

async function execute(saved,expected,{mode,ports,journal,approval,trustedKey,clock=Date.now,
 sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}){
 const authorized=context(saved,expected),receipts=[];
 if(!['apply','status'].includes(mode))throw error('scope-invalid');
 function grant(){
  if(Number.isSafeInteger(approval?.expiresAt)&&clock()>=approval.expiresAt)throw error('approval-expired');
  try{verifyApproval(approval,{trustedKey,now:clock(),context:authorized});}
  catch{throw error('approval-invalid');}
 }
 if(mode==='apply')grant();
 for(const step of saved.steps){
  try{
   await projectIdentity(step.project,ports);
   const builder=dedicatedBuilder(step.project);
   if(verifyIdentity(builder,await ports.account(builder))!==saved.builders[step.project])throw error('identity-mismatch');
   const r=step.kind==='repository',prior=journal.read(step);
   const read=()=>r?ports.repo(repo(step.project,step.name),true):ports.bucket(step.name,true);
   let found=verified(step,await read());
   if(found&&!prior||prior?.confirmed&&canonical(found)!==canonical(prior.confirmed))throw error('resource-drift');
   if(!found&&mode==='apply'){
    if(!prior){
     const alt=await measure(()=>r?ports.repo(repo(step.project,'gcf-artifacts'),true):ports.bucket(managed(step.project),true));
     if(canonical(alt)!==canonical(step.alternative)||await read()!==null)throw error('resource-drift');
     grant();journal.reserve(step);grant();
     if(r)await ports.createRepository(step.project,step.name,step.body);
     else await ports.createBucket(step.project,step.body);
    }
    for(const delay of [0,1000,2000,4000,8000]){
     if(delay)await sleep(delay);
     found=verified(step,await read());
     if(found)break;
    }
   }
   if(found&&mode==='apply'&&!prior?.confirmed)journal.confirm(step,found);
   receipts.push({step:step.id,status:found?'confirmed':'pending',...(found?{identity:found}:{})});
   if(!found&&mode==='apply')break;
  }catch(e){throw Object.assign(error(safe(e)),{step:step.id,receipts});}
 }
 return {status:receipts.length===saved.steps.length&&receipts.every(row=>row.status==='confirmed')?
  'build-resources-verified':'build-resources-pending',planHash:saved.planHash,receipts};
}

async function main([action,...args],{ports}={}){
 if(action==='observe'&&args.length===1){
  const result=await observe(ports??cliPorts());
  save(args[0],result);
  return {status:'inventory-written',sha256:sha(fs.readFileSync(args[0]))};
 }
 if(args.length<4)throw error('scope-invalid');
 const [inputFile,inventoryFile,expectedSha,planFile,...more]=args;
 const bytes=readPrivate(inventoryFile);
 if(sha(bytes)!==expectedSha)throw error('inventory-unverified');
 const expected=prepare(JSON.parse(readPrivate(inputFile)),JSON.parse(bytes),expectedSha);
 if(action==='prepare'&&!more.length){save(planFile,expected);return {status:'plan-prepared',planHash:expected.planHash};}
 const saved=JSON.parse(readPrivate(planFile)),ctx=context(saved,expected);
 if(action==='review'&&!more.length)return {scope:ctx,plan:saved};
 if(action==='sign'&&more.length===4){
  const [approved,key,pub,output]=more;
  if(approved!==saved.planHash)throw error('plan-mismatch');
  const now=Date.now(),approval={...ctx,id:randomBytes(16).toString('hex'),issuedAt:now,expiresAt:now+600000};
  approval.signature=sign(null,approvalBytes(approval),fs.readFileSync(key)).toString('base64');
  verifyApproval(approval,{trustedKey:fs.readFileSync(pub),now,context:ctx});
  save(output,approval);
  return {status:'approval-written',planHash:saved.planHash};
 }
 if(action==='status'&&!more.length||action==='apply'&&more.length===2){
  const write=action==='apply';
  return execute(saved,expected,{mode:action,ports:ports??cliPorts(),journal:fileJournal(planFile,saved,write),
   ...(write?{approval:privateJSON(more[0]),trustedKey:fs.readFileSync(more[1])}:{})});
 }
 throw error('scope-invalid');
}

if(require.main===module){
 main(process.argv.slice(2)).then(result=>{
  console.log(JSON.stringify(result,null,2));
  if(result.status==='build-resources-pending')process.exitCode=1;
 },e=>{
  console.error(JSON.stringify({status:'build-resources-stopped',code:safe(e),step:e.step,receipts:e.receipts}));
  process.exitCode=1;
 });
}
module.exports={observe,prepare,context,execute,main};
