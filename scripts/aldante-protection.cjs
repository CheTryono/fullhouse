'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash,randomBytes,sign}=require('node:crypto');
const {canonical,privateJSON}=require('../commercial/legal-publication.cjs');
const {approvalBytes,verifyApproval}=require('../commercial/live/approval.cjs');
const {fileJournal,durableWrite,PROJECTS}=require('./aldante-bootstrap02.cjs');

const DATA='aldante-data',FIN='aldante-finance',REGION='us-central1';
const UIDS={[DATA]:'2ba7c955-fdb8-4090-b2fa-261f4b7d7130',[FIN]:'9c284e79-d90f-47a5-ab16-d172827a5448'};
const SUMS='bc47b111a4e66e180f0f63d4df1b087b15ba8b8389c069470063c406a7c0a36c';
const RULES='908ca11ae625191434172336f5b9a2f4fd5730c5a24db97a46ab3806a75fc650';
const root=path.join(__dirname,'..');
const digest=data=>createHash('sha256').update(data).digest('hex');
const hash=value=>digest(canonical(value));
const stop=(code)=>Object.assign(Error(code),{code});
const known=new Set(['evidence-unverified','scope-mismatch','artifact-drift','query-unverified','permission-denied',
 'write-uncertain','provider-conflict','state-drift','approval-invalid','approval-expired','journal-conflict',
 'ruleset-identity-unconfirmed','resources-pending','builder-incompatible','iam-proposal-unverified','output-exists']);
const safe=error=>known.has(error?.code)?error.code:'local-error';
const dbName=p=>'projects/'+p+'/databases/(default)';
const releaseName=p=>'projects/'+p+'/releases/cloud.firestore';
const groupName=['rules-data','rules-finance','builders'];
const projectFor=group=>group==='rules-data'?DATA:FIN;
const cloud=(project,...args)=>[...args,'--project='+project,'--quiet','--format=json'];
const rulesURL='https://firebaserules.googleapis.com/v1/';
const firestoreURL='https://firestore.googleapis.com/v1/';
const fields=[{fieldPath:'state',order:'ASCENDING'},{fieldPath:'dueAt',order:'ASCENDING'}];
const indexBody={queryScope:'COLLECTION',fields};
const indexParent=dbName(FIN)+'/collectionGroups/aldanteLiveV1_jobs';
const builder=p=>'aldante-builder@'+p+'.iam.gserviceaccount.com';

function privateBytes(file,max=8*1024*1024){
 const stat=fs.lstatSync(file);
 if(!stat.isFile()||(stat.mode&0o077)||stat.size>max)throw stop('evidence-unverified');
 return fs.readFileSync(file);
}
const nestedEvidence=new Set(['data','finance'].flatMap(realm=>
 ['firestore.rules','firestore.indexes.json'].map(name=>'artifacts/'+realm+'/'+name)));

function evidenceBytes(base,file){
 const resolved=path.join(base,file);
 // Check every directory in the path, including the evidence root, rather than
 // only the last component. Do not follow a link even if it points inside.
 if(fs.realpathSync(path.dirname(resolved))!==path.dirname(resolved))throw stop('evidence-unverified');
 // Reject symlinks whose resolved spelling happens to return to the same directory.
 let parent=base;
 for(const part of file.split('/').slice(0,-1)){
  parent=path.join(parent,part);
  if(!fs.lstatSync(parent).isDirectory())throw stop('evidence-unverified');
 }
 const noFollow=fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK;
 const fd=fs.openSync(resolved,noFollow);
 try{
  const stat=fs.fstatSync(fd);
  const max=8*1024*1024;
  if(!stat.isFile()||stat.nlink!==1||(stat.mode&0o077)||stat.size>max||
     fs.realpathSync(resolved)!==resolved)throw stop('evidence-unverified');
  const bytes=fs.readFileSync(fd);
  const after=fs.lstatSync(resolved);
  if(bytes.length>max||!after.isFile()||after.dev!==stat.dev||after.ino!==stat.ino||
     fs.realpathSync(resolved)!==resolved)throw stop('evidence-unverified');
  return bytes;
 }finally{fs.closeSync(fd);}
}

function evidence(dir,expectedSha=SUMS){
 try{
  const base=path.resolve(dir);
  if(!fs.lstatSync(base).isDirectory()||fs.realpathSync(base)!==base)throw stop('evidence-unverified');
  const sums=evidenceBytes(base,'SHA256SUMS');
  if(digest(sums)!==expectedSha)throw stop('evidence-unverified');
  const fileData=new Map();
  for(const line of sums.toString('utf8').replace(/\n$/,'').split('\n')){
   const row=/^([a-f0-9]{64}) [ *](?:\.\/)?([a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*)$/.exec(line);
   if(!row)throw stop('evidence-unverified');
   const [,sha,file]=row;
   if(['.','..','SHA256SUMS'].includes(file)||fileData.has(file)||
      (file.includes('/')&&!nestedEvidence.has(file)))throw stop('evidence-unverified');
   const content=evidenceBytes(base,file);
   if(digest(content)!==sha)throw stop('evidence-unverified');
   fileData.set(file,content);
  }
  if([...nestedEvidence].some(file=>!fileData.has(file)))throw stop('evidence-unverified');
  return {sha:expectedSha,json:name=>{
   if(!fileData.has(name))throw stop('evidence-unverified');
   return JSON.parse(fileData.get(name));
  }};
 }catch{throw stop('evidence-unverified');}
}

// Prepare complete output beside the destination, then publish it exclusively.
// Keep the write-ahead journal on its existing durable writer.
function saveOutput(file,value){
 const parent=path.dirname(path.resolve(file));
 const temp=fs.mkdtempSync(path.join(parent,'.aldante-output-'));
 try{
  const staged=path.join(temp,'output.json');
  durableWrite(staged,value);
  fs.linkSync(staged,file);
  const fd=fs.openSync(parent,'r');
  try{fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
 }catch(error){
  if(error.code==='EEXIST')throw stop('output-exists');
  throw error;
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
function artifacts(){
 const verified=(file,sha)=>{
  const bytes=fs.readFileSync(path.join(root,file));
  if(digest(bytes)!==sha)throw stop('artifact-drift');
  return bytes.toString('utf8');
 };
 const source=verified('commercial/live/firestore.rules',RULES);
 verified('commercial/live/data/firestore.indexes.json','6742255415c36daf631b52f233039190af819205cc41fa58d07dd7d9e180c2b9');
 const finance=JSON.parse(verified('commercial/live/firestore.indexes.json',
  '495e525241782f3b1c4c7bad4ba088a9006441ed13cd2a797a0fe3483b0acb07'));
 if(canonical(finance.indexes)!==canonical([{collectionGroup:'aldanteLiveV1_jobs',...indexBody}]))throw stop('artifact-drift');
 return {files:[{name:'firestore.rules',content:source}]};
}

function checkDatabase(db,p){
 if(db?.name!==dbName(p)||db.uid!==UIDS[p]||db.locationId!==REGION||
    db.type!=='FIRESTORE_NATIVE'||db.databaseEdition!=='STANDARD'||
    db.deleteProtectionState!=='DELETE_PROTECTION_ENABLED')throw stop('scope-mismatch');
}
function checkRuleset(value,p){
 if(!value||typeof value.name!=='string'||!value.name.startsWith('projects/'+p+'/rulesets/')||
    !/^[\w-]+$/.test(value.name.split('/').at(-1))||!Array.isArray(value.source?.files))
  throw stop('query-unverified');
 const files=value.source.files;
 if(!files.length||files.some(file=>typeof file?.name!=='string'||typeof file.content!=='string')||
    new Set(files.map(file=>file.name)).size!==files.length)throw stop('query-unverified');
 return {name:value.name,source:{files:files.map(({name,content})=>({name,content}))}};
}
function builderIdentity(value,p){
 if(value?.email!==builder(p)||value.displayName!=='Aldante commercial builder'||
    value.disabled===true||!/^\d{10,32}$/.test(value.uniqueId??''))throw stop('builder-incompatible');
 return {email:value.email,uniqueId:value.uniqueId};
}
function targetIndex(index){
 return index?.queryScope==='COLLECTION'&&typeof index.name==='string'&&index.name.startsWith(indexParent+'/indexes/')&&
  [fields,[...fields,{fieldPath:'__name__',order:'ASCENDING'}]].some(f=>canonical(index.fields)===canonical(f));
}
async function readProject(p,ports){
 const meta=await ports.project(p);
 if(meta?.projectId!==p||String(meta.projectNumber)!==PROJECTS[p]||meta.lifecycleState!=='ACTIVE')throw stop('scope-mismatch');
}
async function probe(group,ports){
 if(!groupName.includes(group))throw stop('scope-mismatch');
 if(group==='builders'){
  const result={};
  for(const p of [DATA,FIN]){
   await readProject(p,ports);
   result[p]=await ports.builder(p);
  }
  return result;
 }
 const p=projectFor(group);
 await readProject(p,ports);
 const db=await ports.database(p);
 checkDatabase(db,p);
 const release=await ports.release(p);
 if(release&&(release.name!==releaseName(p)||typeof release.updateTime!=='string'))throw stop('query-unverified');
 const ruleset=release?checkRuleset(await ports.ruleset(release.rulesetName,p),p):null;
 if(release&&ruleset.name!==release.rulesetName)throw stop('query-unverified');
 const indexes=p===FIN?await ports.indexes():[];
 if(!Array.isArray(indexes))throw stop('query-unverified');
 return {uid:db.uid,release:release?{name:release.name,rulesetName:release.rulesetName,updateTime:release.updateTime}:null,ruleset,indexes};
}

function prepare(group,proof,observed){
 const source=artifacts();
 let steps;
 if(group==='builders'){
  for(const p of [DATA,FIN]){
   const build=proof.json(p+'-default-build.json');
   const accounts=proof.json(p+'-accounts.json');
   const repos=proof.json(p+'-artifacts.json');
   if(!build||!JSON.stringify(build).includes('gserviceaccount.com')||!Array.isArray(accounts)||!Array.isArray(repos)||
      accounts.some(account=>account.email===builder(p))||repos.length||observed[p]!==null)
    throw stop('evidence-unverified');
  }
  steps=[DATA,FIN].map(p=>({id:p+'-builder',project:p,kind:'builder',
   command:cloud(p,'iam','service-accounts','create','aldante-builder','--display-name=Aldante commercial builder')}));
 }else if(groupName.includes(group)){
  const p=projectFor(group);
  checkDatabase(proof.json(p+'-database.json'),p);
  if(observed.uid!==UIDS[p]||!Array.isArray(observed.indexes)||
     (observed.release?.rulesetName??null)!==(observed.ruleset?.name??null))throw stop('evidence-unverified');
  if(observed.ruleset)checkRuleset(observed.ruleset,p);
  steps=canonical(observed.ruleset?.source)===canonical(source)?[]:[
   {id:p+'-ruleset',project:p,kind:'ruleset',source},
   {id:p+'-release',project:p,kind:'release',expected:observed.release}
  ];
  if(p===FIN){
   const matching=observed.indexes.filter(targetIndex);
   if(matching.length>1)throw stop('state-drift');
   if(!matching.length)steps.push({id:'finance-jobs-index',project:p,kind:'index',parent:indexParent,body:indexBody});
  }
 }else throw stop('scope-mismatch');
 const body={format:'aldante-protection-v1',group,projectNumbers:PROJECTS,region:REGION,
  inventory:proof.sha,observed,steps};
 return {...body,planHash:hash(body)};
}
function context(saved,expected){
 if(canonical(saved)!==canonical(expected))throw stop('scope-mismatch');
 return {action:'aldante-protection-'+saved.group,identityHash:hash([PROJECTS,REGION]),
  releaseHash:saved.planHash,stateHash:hash([saved.inventory,saved.observed]),commandHash:hash(saved.steps)};
}

async function execute(saved,expected,{mode,approval,trustedKey,ports,journal,clock=Date.now,
 sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),report=()=>{}}){
 const scope=context(saved,expected);
 if(!['apply','status'].includes(mode))throw stop('scope-mismatch');
 const valid=()=>{
  if(Number.isSafeInteger(approval?.expiresAt)&&clock()>=approval.expiresAt)throw stop('approval-expired');
  try{verifyApproval(approval,{trustedKey,now:clock(),context:scope});}
  catch{throw stop('approval-invalid');}
 };
 const write=async(step,fn)=>{
  valid();
  journal.reserve(step);
  valid();
  return fn();
 };
 if(mode==='apply')valid();
 const receipts=[];
 const waitFor=async(step,read)=>{
  for(const ms of mode==='apply'?[0,1000,2000,4000,8000]:[0]){
   if(ms)await sleep(ms);
   const value=await read();
   if(value)return value;
   report({step:step.id,status:'pending'});
  }
  return null;
 };
 const active=()=>probe(saved.group,ports);
 const current=await active().catch(error=>{throw stop(safe(error));});
 if(saved.group!=='builders'&&!saved.steps.some(s=>s.kind==='release')&&
    canonical(current.release)!==canonical(saved.observed.release))throw stop('state-drift');
 if(saved.group==='rules-finance'&&!saved.steps.some(s=>s.kind==='index')&&
    !current.indexes.some(index=>targetIndex(index)&&index.state==='READY'&&
      saved.observed.indexes.some(prior=>prior.name===index.name&&targetIndex(prior))))
  throw stop('resources-pending');
 let ruleset;
 for(const step of saved.steps){
  try{
   let record=journal.read(step),found;
   if(step.kind==='builder'){
    await readProject(step.project,ports);
    let account=await ports.builder(step.project);
    if(account&&!record)throw stop('state-drift');
    if(!account&&record?.confirmed)throw stop('state-drift');
    if(!account&&!record&&mode==='apply'){
     await write(step,()=>ports.createBuilder(step));
     record=journal.read(step);
    }
    const id=await waitFor(step,async()=>{
     account=await ports.builder(step.project);
     return account?builderIdentity(account,step.project):null;
    });
    if(id&& !record)throw stop('state-drift');
    found=id;
   }else if(step.kind==='ruleset'){
    const before=await active();
    const releaseStep=saved.steps.find(item=>item.kind==='release');
    if(canonical(before.release)!==canonical(saved.observed.release)&&
       (!journal.read(releaseStep)||before.release?.rulesetName!==record?.operation))throw stop('state-drift');
    if(!record&&mode==='apply'){
     const created=checkRulesetName(await write(step,()=>ports.createRuleset(step)),step.project);
     journal.pinOperation(step,created);
     record=journal.read(step);
    }
    if(record&&!record.operation)throw stop('ruleset-identity-unconfirmed');
    ruleset=record?.operation;
    if(ruleset){
     const value=checkRuleset(await ports.ruleset(ruleset,step.project),step.project);
     if(value.name!==ruleset||canonical(value.source)!==canonical(step.source))throw stop('artifact-drift');
     found={name:ruleset};
    }
   }else if(step.kind==='release'){
    const checkBefore=async()=>{
     const state=await active();
     if(ruleset&&state.release?.rulesetName===ruleset){
      if(!journal.read(step)||canonical(state.ruleset.source)!==canonical(artifacts()))
       throw stop('state-drift');
      return state.release;
     }
     if(canonical(state.release)!==canonical(step.expected)||journal.read(step)?.confirmed||
        canonical(state.ruleset)!==canonical(saved.observed.ruleset))throw stop('state-drift');
     return null;
    };
    found=await checkBefore();
    if(!found&&ruleset&&!record&&mode==='apply'){
     await write(step,()=>ports.publish(step,ruleset));
     record=journal.read(step);
    }
    if(!found&&record)found=await waitFor(step,checkBefore);
   }else if(step.kind==='index'){
    const inspect=async()=>{
     const state=await active();
     const releaseStep=saved.steps.find(item=>item.kind==='release');
     if(releaseStep?state.release?.rulesetName!==ruleset:canonical(state.release)!==canonical(saved.observed.release))
      throw stop('state-drift');
     if(!saved.observed.indexes.every(prior=>state.indexes.some(row=>row.name===prior.name)))throw stop('state-drift');
     const matches=state.indexes.filter(targetIndex);
     if(matches.length>1||matches.length&&!journal.read(step))throw stop('state-drift');
     if(!matches.length&&journal.read(step)?.confirmed)throw stop('state-drift');
     return matches[0];
    };
    const index=await inspect();
    if(!index&&!record&&mode==='apply'){
     if(receipts.some(row=>row.status!=='confirmed'))throw stop('resources-pending');
     await write(step,()=>ports.createIndex(step));
     record=journal.read(step);
    }
    const ready=record?await waitFor(step,async()=>{
     const index=await inspect();
     if(!index||index.state==='CREATING')return null;
     if(index.state!=='READY')throw stop('state-drift');
     return index;
    }):null;
    found=ready?{name:ready.name,state:ready.state}:null;
   }
   if(record?.confirmed&&canonical(found)!==canonical(record.confirmed))throw stop('state-drift');
   if(found&&mode==='apply'&&!record?.confirmed)journal.confirm(step,found);
   receipts.push({step:step.id,status:found?'confirmed':'pending',...(found?{identity:found}:{})});
   if(!found&&mode==='apply')break;
  }catch(error){throw Object.assign(stop(safe(error)),{step:step.id,receipts});}
 }
 const confirmed=receipts.filter(row=>row.status==='confirmed').length;
 return {status:confirmed===saved.steps.length?'protection-verified':'protection-pending',
  planHash:saved.planHash,confirmed,total:saved.steps.length,receipts};
}
function checkRulesetName(value,p){
 if(!value||!new RegExp('^projects/'+p+'/rulesets/[A-Za-z0-9_-]{1,128}$').test(value.name??''))
  throw stop('ruleset-identity-unconfirmed');
 return value.name;
}

function cliPorts(){
 let token;
 function cli(args,write=false){
  try{return execFileSync('gcloud',args,{encoding:'utf8',timeout:90000,stdio:['ignore','pipe','pipe'],maxBuffer:8*1024*1024});}
  catch(error){
   const detail=String(error.stderr??'');
   throw stop(/PERMISSION_DENIED|\b403\b|not have permission/i.test(detail)?'permission-denied':
    /ALREADY_EXISTS|\b409\b/i.test(detail)?'provider-conflict':write?'write-uncertain':'query-unverified');
  }
 }
 async function request(url,method='GET',body,missing=false){
  token??=cli(['auth','print-access-token','--quiet']).trim();
  if(!/^[\w.-]{20,8192}$/.test(token))throw stop('query-unverified');
  let response,value;
  try{
   response=await fetch(url,{method,redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    ...(body?{body:JSON.stringify(body)}:{})});
   value=await response.json();
  }catch{throw stop(method==='GET'?'query-unverified':'write-uncertain');}
  if(response.ok)return value;
  if(response.status===403||response.status===401)throw stop('permission-denied');
  if(response.status===409)throw stop('provider-conflict');
  if(missing&&response.status===404&&value.error?.status==='NOT_FOUND')return null;
  throw stop(method==='GET'?'query-unverified':'write-uncertain');
 }
 return {
  project:p=>JSON.parse(cli(cloud(p,'projects','describe',p))),
  database:p=>request(firestoreURL+dbName(p)),
  release:p=>request(rulesURL+releaseName(p),'GET',undefined,true),
  ruleset:(name,p)=>request(rulesURL+checkRulesetName({name},p)),
  async indexes(){
   const list=[];
   let token;
   for(let page=0;page<50;page++){
    const url=new URL(firestoreURL+indexParent+'/indexes');
    if(token)url.searchParams.set('pageToken',token);
    const result=await request(url);
    if(result.indexes!==undefined&&!Array.isArray(result.indexes))throw stop('query-unverified');
    list.push(...(result.indexes??[]));
    if(!result.nextPageToken)return list;
    token=result.nextPageToken;
   }
   throw stop('query-unverified');
  },
  builder:p=>request('https://iam.googleapis.com/v1/projects/'+p+'/serviceAccounts/'+builder(p),'GET',undefined,true),
  createBuilder:step=>cli(step.command,true),
  createRuleset:step=>request(rulesURL+'projects/'+step.project+'/rulesets','POST',{source:step.source}),
  publish:(step,rulesetName)=>{
   const name=releaseName(step.project),release={name,rulesetName};
   return step.expected?request(rulesURL+name,'PATCH',{release}):
    request(rulesURL+'projects/'+step.project+'/releases','POST',release);
  },
  createIndex:step=>request(firestoreURL+step.parent+'/indexes','POST',step.body)
 };
}

// These are local review candidates. No IAM API or mutation is exposed.
const firestorePermissions=['datastore.databases.get','datastore.entities.create','datastore.entities.get',
 'datastore.entities.list','datastore.entities.update'];
const candidates={
 'data-storage-db':[DATA,'database',DATA,'aldante-storage','aldanteFirestoreRuntime',firestorePermissions],
 'data-storage-objects':[DATA,'bucket',DATA,'aldante-storage','aldanteStorageRuntime',
  ['storage.buckets.get','storage.objects.create','storage.objects.get']],
 'data-storage-auth':[DATA,'project',DATA,'aldante-storage','aldanteReadAuth',['firebaseauth.users.get']],
 'finance-user-auth':[DATA,'project',FIN,'aldante-user','aldanteReadAuth',['firebaseauth.users.get']],
 'finance-user-db':[FIN,'database',FIN,'aldante-user','aldanteFirestoreRuntime',firestorePermissions],
 'finance-webhook-db':[FIN,'database',FIN,'aldante-webhook','aldanteFirestoreRuntime',firestorePermissions],
 'finance-worker-db':[FIN,'database',FIN,'aldante-worker','aldanteFirestoreRuntime',firestorePermissions],
 'finance-publisher-db':[FIN,'database',FIN,'aldante-publisher','aldanteFirestoreRuntime',firestorePermissions],
 'data-receiver-db':[DATA,'database',DATA,'aldante-receiver','aldanteFirestoreRuntime',firestorePermissions],
 'data-build-logs':[DATA,'project',DATA,'aldante-builder','roles/logging.logWriter',null],
 'finance-build-logs':[FIN,'project',FIN,'aldante-builder','roles/logging.logWriter',null],
 'data-build-images':[DATA,'repository',DATA,'aldante-builder','roles/artifactregistry.writer',null],
 'finance-build-images':[FIN,'repository',FIN,'aldante-builder','roles/artifactregistry.writer',null]
};
function iamReview(id,policyRecord,expectedHash){
 if(!Object.hasOwn(candidates,id))throw stop('iam-proposal-unverified');
 const [p,kind,owner,account,roleId,permissions]=candidates[id];
 const resource={database:dbName(p),project:'projects/'+p,bucket:'buckets/aldante-data-planner',
  repository:'projects/'+p+'/locations/us-central1/repositories/aldante-functions'}[kind];
 const {policy}=policyRecord;
 if(policyRecord.resource!==resource||!/^[a-f0-9]{64}$/.test(expectedHash??'')||
    !policy?.etag||!Array.isArray(policy.bindings??[])||
    (policy.bindings??[]).some(binding=>typeof binding?.role!=='string'||!Array.isArray(binding.members)||
     binding.role.startsWith('roles/iam.deleted.')||binding.role.includes('_withcond_')))throw stop('iam-proposal-unverified');
 const member='serviceAccount:'+account+'@'+owner+'.iam.gserviceaccount.com';
 const role=permissions?'projects/'+p+'/roles/'+roleId:roleId;
 const matches=(policy.bindings??[]).filter(binding=>binding.role===role&&binding.members.includes(member));
 return {status:'review-candidate',id,resource,policyFileSha256:expectedHash,policyHash:hash(policy),role,permissions,member,
  delta:matches.length?[]:[{operation:'add',role,member}],
  conditionalMatch:matches.some(binding=>!!binding.condition),effectiveAccess:'unverified'};
}
async function main([action,group,...args],{inventorySha=SUMS,ports}={}){
 if(action==='inventory'&&groupName.includes(group)&&args.length<=1){
  const result=await probe(group,ports??cliPorts());
  if(!args.length)return result;
  saveOutput(args[0],result);
  return {status:'inventory-written'};
 }
 if(action==='iam-candidates'&&!group&&!args.length)return Object.keys(candidates);
 if(action==='iam-observed'&&args.length===1){
  if(!Object.hasOwn(candidates,group))throw stop('iam-proposal-unverified');
  const [p,kind]=candidates[group],proof=evidence(args[0],inventorySha);
  if(kind==='project'){
   const row=proof.json('launch.json').find(value=>value.project===p);
   if(row?.number!==PROJECTS[p]||row.iam?.status!=='observed')throw stop('evidence-unverified');
   return iamReview(group,{resource:'projects/'+p,policy:row.iam.value},proof.sha);
  }
  if(kind==='bucket')return iamReview(group,{resource:'buckets/aldante-data-planner',
   policy:proof.json('data-bucket-iam.json')},proof.sha);
  throw stop('iam-proposal-unverified');
 }
 if(action==='iam-review'&&args.length===2){
  const [file,expectedHash]=args;
  const bytes=privateBytes(file);
  if(digest(bytes)!==expectedHash)throw stop('evidence-unverified');
  return iamReview(group,JSON.parse(bytes),expectedHash);
 }
 if(!groupName.includes(group)||args.length<3)throw stop('scope-mismatch');
 const [evidenceDir,observation,planFile,...more]=args;
 const expected=prepare(group,evidence(evidenceDir,inventorySha),JSON.parse(privateBytes(observation)));
 if(action==='prepare'&&!more.length){
  saveOutput(planFile,expected);
  return {status:'plan-prepared',planHash:expected.planHash};
 }
 const saved=JSON.parse(privateBytes(planFile)),scope=context(saved,expected);
 if(action==='review'&&!more.length)return {scope,steps:saved.steps,
  preconditions:saved.group==='builders'?saved.observed:{
   uid:saved.observed.uid,release:saved.observed.release,rollbackRuleset:saved.observed.ruleset?.name??null,
   rollbackSourceSha256:saved.observed.ruleset?hash(saved.observed.ruleset.source):null
  }};
 if(action==='sign'&&more.length===4){
  const [hashApproved,key,publicKey,output]=more;
  if(hashApproved!==saved.planHash)throw stop('scope-mismatch');
  const now=Date.now(),approval={...scope,id:randomBytes(16).toString('hex'),issuedAt:now,expiresAt:now+600000};
  approval.signature=sign(null,approvalBytes(approval),fs.readFileSync(key)).toString('base64');
  verifyApproval(approval,{trustedKey:fs.readFileSync(publicKey),now,context:scope});
  saveOutput(output,approval);
  return {status:'approval-written',planHash:saved.planHash};
 }
 if(action==='status'&&!more.length||action==='apply'&&more.length===2){
  const authorization=action==='apply'?{approval:privateJSON(more[0]),trustedKey:fs.readFileSync(more[1])}:{};
  return execute(saved,expected,{mode:action,...authorization,ports:cliPorts(),
   journal:fileJournal(planFile,saved,action==='apply'),report:event=>console.error(JSON.stringify(event))});
 }
 throw stop('scope-mismatch');
}
if(require.main===module){
 main(process.argv.slice(2)).then(result=>{
  console.log(JSON.stringify(result,null,2));
  if(result.status==='protection-pending')process.exitCode=1;
 },error=>{
  console.error(JSON.stringify({status:'protection-stopped',code:safe(error),step:error.step,receipts:error.receipts}));
  process.exitCode=1;
 });
}
module.exports={prepare,context,probe,execute,iamReview,artifacts,main};
