'use strict';

const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash,randomBytes,sign}=require('node:crypto');
const {canonical,privateJSON}=require('../commercial/legal-publication.cjs');
const {approvalBytes,verifyApproval}=require('../commercial/live/approval.cjs');
const targets=require('./aldante-gen2-targets.cjs');
const {fileJournal,durableWrite,PROJECTS}=require('./aldante-bootstrap02.cjs');

const DATA='aldante-data',FIN='aldante-finance',REGION='us-central1';
const PINS={
 'aldante-builder@aldante-data.iam.gserviceaccount.com':'115582802913003994001',
 'aldante-builder@aldante-finance.iam.gserviceaccount.com':'108673863906495381718',
 'aldante-storage@aldante-data.iam.gserviceaccount.com':'103164079720009126647'
};
const DATABASE_UID={[DATA]:'2ba7c955-fdb8-4090-b2fa-261f4b7d7130',[FIN]:'9c284e79-d90f-47a5-ab16-d172827a5448'};
const BASE='68531595dfe994ed66982da2b095b72e44e4791d';
const REPO=(p,name='gcf-artifacts')=>'projects/'+p+'/locations/'+REGION+'/repositories/'+name;
const ACCOUNT=(p,role)=>'aldante-'+role+'@'+p+'.iam.gserviceaccount.com';
const hash=value=>createHash('sha256').update(canonical(value)).digest('hex');
const bytesHash=bytes=>createHash('sha256').update(bytes).digest('hex');
const err=code=>Object.assign(Error(code),{code});
const safeCodes=new Set(['scope-invalid','evidence-invalid','plan-mismatch','identity-mismatch','approval-expired',
 'approval-invalid','policy-unverified','etag-drift','state-drift','conditional-conflict','role-mismatch',
 'role-unavailable-at-resource','role-hierarchy-rejected','audit-unverified','resource-unverified','query-failed','permission-denied','write-uncertain','journal-conflict','output-exists','provider-conflict']);
const safe=error=>safeCodes.has(error?.code)?error.code:'local-or-provider-error';
const exact=(value,fields)=>value&&Object.keys(value).sort().join(',')===[...fields].sort().join(',');
const same=(a,b)=>canonical(a)===canonical(b);

const dbPermissions=['datastore.databases.get','datastore.entities.get','datastore.entities.list',
 'datastore.entities.create','datastore.entities.update'];
const custom={
 AldanteBootstrap03Db:dbPermissions,
 AldanteBootstrap03Auth:['firebaseauth.users.get'],
 AldanteBootstrap03Storage:['storage.buckets.get','storage.objects.get','storage.objects.create'],
 AldanteBootstrap03Source:['storage.objects.get'],
 AldanteBootstrap03ActAs:['iam.serviceAccounts.actAs'],
 AldanteBootstrap03Logs:['logging.logEntries.create'],
 AldanteBootstrap03Images:['artifactregistry.repositories.get','artifactregistry.repositories.downloadArtifacts','artifactregistry.repositories.uploadArtifacts']
};

function buildContract(p,source){
 const dedicated=Object.hasOwn(source??{},'dedicatedRepository');
 if(!Object.hasOwn(PROJECTS,p)||!exact(source,['bucket','object','generation',...(dedicated?['dedicatedRepository']:[])])||
    (dedicated&&source.dedicatedRepository!=='aldante-functions')||
    !['gcf-v2-sources-'+PROJECTS[p]+'-'+REGION,p+'-build-source'].includes(source.bucket)||
    !/^[a-zA-Z0-9][a-zA-Z0-9_./-]{0,240}\.zip$/.test(source.object)||
    source.object.split('/').some(part=>!part||part==='.'||part==='..')||
    typeof source.generation!=='string'||!/^\d{1,24}$/.test(source.generation))throw err('scope-invalid');
 return {generation:'GEN_2',project:p,location:REGION,buildConfig:{
  serviceAccount:'projects/'+p+'/serviceAccounts/'+ACCOUNT(p,'builder'),
  dockerRepository:REPO(p,source.dedicatedRepository),source:{storageSource:{bucket:source.bucket,object:source.object,generation:source.generation}}
 },rollback:{pin:'digest',cleanupDryRunRequired:true},deploymentAuthorized:false};
}

function managedSource(input){
 if(!exact(input,['group','target','generation','sha256','size'])||input.group!=='M'||!Object.hasOwn(targets,input.target)||
    typeof input.generation!=='string'||!/^[1-9][0-9]{0,23}$/.test(input.generation)||
    typeof input.sha256!=='string'||!/^[a-f0-9]{64}$/.test(input.sha256)||
    !Number.isSafeInteger(input.size)||input.size<1||input.size>32*1024*1024)throw err('scope-invalid');
 if(input.target==='storage'&&(input.generation!=='1798667051801232'||input.size!==107954||
    input.sha256!=='d7102be087c4e0eb50ed5370aeeb27a001297fcbdd32ca00530a6ff6dfc57904'))throw err('scope-invalid');
 const [project,functionId,entryPoint]=targets[input.target];
 return {project,entryPoint,functionName:`projects/${project}/locations/${REGION}/functions/${functionId}`,
  bucket:`gcf-v2-sources-${PROJECTS[project]}-${REGION}`,object:`${functionId}/function-source.zip`,generation:input.generation,
  sha256:input.sha256,size:input.size};
}

function verifyManagedFunction(fn,source){
 const config=fn?.buildConfig;
 const managed=[config?.source?.storageSource,config?.sourceProvenance?.resolvedStorageSource]
  .filter(value=>value?.bucket===source.bucket);
 if(fn?.name!==source.functionName||fn.environment!=='GEN_2'||fn.state!=='FAILED'||
    !Number.isFinite(Date.parse(fn.updateTime))||config?.entryPoint!==source.entryPoint||
    config.serviceAccount!=='projects/'+source.project+'/serviceAccounts/'+ACCOUNT(source.project,'builder')||
    !managed.length||managed.some(s=>s.object!==source.object||String(s.generation)!==source.generation))
  throw err('resource-unverified');
 return fn.updateTime;
}

function financePreventive(input){
 const first=input.group==='F';
 const fields=first?['group','source','sha256']:['group','generation','sha256'];
 if(!exact(input,fields)||typeof input.sha256!=='string'||!/^[a-f0-9]{64}$/.test(input.sha256))
  throw err('scope-invalid');
 const bucket=`gcf-v2-sources-${PROJECTS[FIN]}-${REGION}`;
 const roles=first?['user']:['webhook','worker','publisher'];
 const objects=roles.map(role=>({id:targets[role][1],object:targets[role][1]+'/function-source.zip'}));
 let contracts=[];
 if(first){
  const source=input.source;
  if(source?.bucket!==FIN+'-build-source'||source.object!=='closed/'+input.sha256+'.zip'||
     source.dedicatedRepository!=='aldante-functions'||!(/^[1-9][0-9]{0,23}$/).test(source.generation??''))
   throw err('scope-invalid');
  contracts=[buildContract(FIN,source)];
 }else if(typeof input.generation!=='string'||!/^[1-9][0-9]{0,23}$/.test(input.generation))
  throw err('scope-invalid');
 return {group:input.group,contracts,finance:{first,bucket,objects,sha256:input.sha256,generation:input.generation},
  grants:objects.map(({object})=>({project:FIN,kind:first?'project':'bucket',name:first?FIN:bucket,
   role:'AldanteBootstrap03Source',member:'serviceAccount:'+ACCOUNT(FIN,'builder'),
   condition:{title:'aldante-exact-managed-build-source',expression:
    (first?"resource.type == 'storage.googleapis.com/Object' && ":'')+
    "resource.name == 'projects/_/buckets/"+bucket+"/objects/"+object+"'"}}))};
}

function specification(input){
 if(['F','G'].includes(input?.group))return financePreventive(input);
 if(input?.group==='M'){
  const managed=managedSource(input);
  const {bucket,object,project}=managed;
  return {group:'M',managed,contracts:[],grants:[{project,kind:'bucket',name:bucket,role:'AldanteBootstrap03Source',
   member:'serviceAccount:'+ACCOUNT(project,'builder'),condition:{title:'aldante-exact-managed-build-source',
    expression:"resource.name == 'projects/_/buckets/"+bucket+"/objects/"+object+"'"}}]};
 }
 if(input?.group==='P'){
  if(!exact(input,['group','target'])||input.target!=='receiver')throw err('scope-invalid');
  const [project,functionId]=targets.receiver;
  const bucket=`gcf-v2-sources-${PROJECTS[project]}-${REGION}`,object=`${functionId}/function-source.zip`;
  return {group:'P',preventive:{project,bucket,object},contracts:[],grants:[{
   project,kind:'bucket',name:bucket,role:'AldanteBootstrap03Source',member:'serviceAccount:'+ACCOUNT(project,'builder'),
   condition:{title:'aldante-exact-managed-build-source',
    expression:"resource.name == 'projects/_/buckets/"+bucket+"/objects/"+object+"'"}
  }]};
 }
 const filtered=input?.group==='B'&&Object.hasOwn(input,'targets');
 if(!exact(input,['group','sources','deployer',...(filtered?['targets']:[])])||!['A','B','C','D','E'].includes(input.group))throw err('scope-invalid');
 const {group}=input,grants=[],contracts=[];
 const add=(p,kind,name,role,member,condition)=>grants.push({project:p,kind,name,role,member,...(condition?{condition}:{})});
 const as=(p,role)=>'serviceAccount:'+ACCOUNT(p,role);
 const project=(p,role,member,condition)=>add(p,'project',p,role,member,condition);
 const db=(p,role)=>project(p,'AldanteBootstrap03Db',as(p,role),{title:'aldante-default-database',
  expression:"resource.type == 'firestore.googleapis.com/Database' && resource.name == 'projects/"+p+"/databases/(default)'"});
 if(group==='A'){
  if(!exact(input.sources,[DATA,FIN])||input.deployer!==null)throw err('scope-invalid');
  for(const p of [DATA,FIN]){
   const c=buildContract(p,input.sources[p]),source=c.buildConfig.source.storageSource;contracts.push(c);
   project(p,'AldanteBootstrap03Logs',as(p,'builder'));
   add(p,'repository',c.buildConfig.dockerRepository,'AldanteBootstrap03Images',as(p,'builder'));
   add(p,'bucket',source.bucket,'AldanteBootstrap03Source',as(p,'builder'),{title:'aldante-exact-build-source',
    expression:"resource.name == 'projects/_/buckets/"+source.bucket+"/objects/"+source.object+"'"});
  }
 }else{
  if(input.sources!==null||group!=='B'&&input.deployer!==null)throw err('scope-invalid');
  if(group==='B'){
   if(typeof input.deployer!=='string'||!/^user:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/.test(input.deployer))
    throw err('scope-invalid');
   for(const [p,roles] of [[DATA,['builder','storage','receiver']],[FIN,['builder','user','webhook','worker','publisher']]])
    for(const role of roles)add(p,'account',ACCOUNT(p,role),'AldanteBootstrap03ActAs',input.deployer);
  }
  if(group==='C'){
   db(DATA,'storage');
   project(DATA,'AldanteBootstrap03Auth',as(DATA,'storage'));
   add(DATA,'bucket','aldante-data-planner','AldanteBootstrap03Storage',as(DATA,'storage'));
  }
  if(group==='D'){
   for(const role of ['user','webhook','worker'])db(FIN,role);
   project(DATA,'AldanteBootstrap03Auth',as(FIN,'user'));
  }
  if(group==='E'){
   db(FIN,'publisher');
   db(DATA,'receiver');
  }
 }
 if(filtered){
  const targets=input.targets;
  if(!Array.isArray(targets)||!targets.length||new Set(targets).size!==targets.length||
     targets.some(target=>!grants.some(grant=>grant.name===target)))throw err('scope-invalid');
  return {group,grants:grants.filter(grant=>targets.includes(grant.name)),contracts};
 }
 return {group,grants,contracts};
}

const scopeId=r=>[r.project,r.kind,r.name].join(':');
const fullRole=(p,r)=>r.startsWith('roles/')?r:'projects/'+p+'/roles/'+r;
function roleExpected(r){
 return custom[r.role]?{name:fullRole(r.project,r.role),title:r.role,includedPermissions:custom[r.role],stage:'GA'}:null;
}
function checkRole(value,want){
 if(value?.name!==want.name||value.deleted===true||value.stage!==want.stage||
    !Array.isArray(value.includedPermissions)||!same([...value.includedPermissions].sort(),[...want.includedPermissions].sort()))
  throw err('role-mismatch');
}
function conditionSame(a,b){return same(a??null,b??null);}
function policyBody(policy){
 if(typeof policy?.etag!=='string'||!policy.etag||!Array.isArray(policy.bindings??[])||
    (policy.bindings??[]).some(b=>typeof b?.role!=='string'||!Array.isArray(b.members)||b.role.includes('_withcond_'))||
    ![undefined,1,3].includes(policy.version)||(policy.bindings??[]).some(b=>b.condition)&&policy.version!==3)
  throw err('policy-unverified');
 const {etag,...body}=policy;
 return {...body,version:body.version??1,bindings:(body.bindings??[]).map(b=>({...b,members:[...b.members].sort()}))
  .sort((a,b)=>canonical(a).localeCompare(canonical(b),'en'))};
}

function reconcile(policy,group,managed){
 const body=policyBody(policy);
 for(const r of group){
  const role=fullRole(r.project,r.role);
  const matching=body.bindings.filter(b=>b.role===role&&b.members.includes(r.member));
  const compatibleOther=condition=>managed&&Object.values(targets).some(([project,id])=>
   project===managed.project&&conditionSame(condition,{title:'aldante-exact-managed-build-source',
    expression:"resource.name == 'projects/_/buckets/"+managed.bucket+"/objects/"+id+"/function-source.zip'"}));
  if(matching.some(b=>!conditionSame(b.condition,r.condition)&&!compatibleOther(b.condition)))
   throw err('conditional-conflict');
  if(matching.some(b=>conditionSame(b.condition,r.condition)))continue;
  const target=body.bindings.find(b=>b.role===role&&conditionSame(b.condition,r.condition));
  if(target)target.members.push(r.member);
  else body.bindings.push({role,members:[r.member],...(r.condition?{condition:r.condition}:{})});
  if(r.condition)body.version=3;
 }
 return policyBody({...body,etag:policy.etag});
}

function readPrivate(file,max=8*1024*1024){
 const stat=fs.lstatSync(file);
 if(!stat.isFile()||stat.mode&0o077||stat.size>max)throw err('evidence-invalid');
 const content=fs.readFileSync(file);
 if(content.length>max)throw err('evidence-invalid');
 return content;
}

function save(file,value){
 const dir=path.dirname(path.resolve(file)),tmp=fs.mkdtempSync(path.join(dir,'.aldante03-'));
 try{
  const staged=path.join(tmp,'output.json');
  durableWrite(staged,value);fs.linkSync(staged,file);
  const fd=fs.openSync(dir,'r');
  try{fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
 }catch(error){if(error.code==='EEXIST')throw err('output-exists');throw error;}
 finally{fs.rmSync(tmp,{recursive:true,force:true});}
}

function resources(spec){
 const map=new Map();
 for(const grant of spec.grants){
  const key=scopeId(grant);
  const record=map.get(key)??{project:grant.project,kind:grant.kind,name:grant.name,grants:[]};
  record.grants.push(grant);map.set(key,record);
 }
 return map;
}
function beneficiaries(spec){
 const ids=new Set();
 for(const r of spec.grants){
  if(r.member.startsWith('serviceAccount:'))ids.add(r.member.slice('serviceAccount:'.length));
  if(r.kind==='account')ids.add(r.name);
 }
 return [...ids].sort();
}
function roleList(spec){
 return [...new Map(spec.grants.map(roleExpected).filter(Boolean).map(role=>[role.name,role])).values()];
}
function verifyIdentity(email,value){
 if(value?.email!==email||value.disabled===true||!/^[0-9]{10,32}$/.test(value.uniqueId??'')||
    (Object.hasOwn(PINS,email)&&PINS[email]!==value.uniqueId))throw err('identity-mismatch');
 return value.uniqueId;
}
async function anchors(spec,ports){
 const projects={},accounts={},infrastructure={};
 for(const p of new Set(spec.grants.map(r=>r.project).concat(beneficiaries(spec).map(a=>a.split('@')[1].split('.')[0])))){
  const project=await ports.project(p);
  if(project?.projectId!==p||String(project.projectNumber)!==PROJECTS[p]||project.lifecycleState!=='ACTIVE')
   throw err('identity-mismatch');
  projects[p]=String(project.projectNumber);
  if(spec.grants.some(r=>r.project===p&&r.role==='AldanteBootstrap03Db')){
   const db=await ports.database(p);
   if(db?.uid!==DATABASE_UID[p]||db.locationId!==REGION||db.type!=='FIRESTORE_NATIVE'||
      db.deleteProtectionState!=='DELETE_PROTECTION_ENABLED')throw err('identity-mismatch');
   infrastructure[p+'-database']=db.uid;
  }
 }
 for(const email of beneficiaries(spec))accounts[email]=verifyIdentity(email,await ports.account(email));
 for(const r of resources(spec).values()){
  if(r.kind==='bucket'){
   const bucket=await ports.bucket(r.name);
   if(bucket?.name!==r.name||String(bucket.projectNumber)!==PROJECTS[r.project]||
      bucket.location?.toLowerCase()!==REGION||bucket.iamConfiguration?.uniformBucketLevelAccess?.enabled!==true||
      ((spec.managed||spec.preventive||spec.finance)?!['enforced','inherited'].includes(bucket.iamConfiguration?.publicAccessPrevention):
       bucket.iamConfiguration?.publicAccessPrevention!=='enforced')||!Number.isFinite(Date.parse(bucket.timeCreated)))
    throw err('resource-unverified');
   infrastructure['bucket:'+r.name]=(spec.managed||spec.preventive||spec.finance)?{created:bucket.timeCreated,
    publicAccessPrevention:bucket.iamConfiguration.publicAccessPrevention}:bucket.timeCreated;
  }
 }
 for(const c of spec.contracts){
  const repo=await ports.repo(c.buildConfig.dockerRepository);
  if(repo?.name!==c.buildConfig.dockerRepository||repo.format!=='DOCKER'||repo.mode!=='STANDARD_REPOSITORY'||
     !Number.isFinite(Date.parse(repo.createTime))||
     Object.keys(repo.cleanupPolicies??{}).length&&repo.cleanupPolicyDryRun!==true)throw err('resource-unverified');
  const source=c.buildConfig.source.storageSource,object=await ports.source(source);
  if(object?.bucket!==source.bucket||object.name!==source.object||String(object.generation)!==source.generation||
     !/^[A-Za-z0-9+/]{22}==$/.test(object.md5Hash??''))throw err('resource-unverified');
  infrastructure[c.project+'-repo']={created:repo.createTime,cleanup:repo.cleanupPolicies??{},dryRun:repo.cleanupPolicyDryRun===true};
  infrastructure[c.project+'-source']={generation:source.generation,md5:object.md5Hash};
 }
 if(spec.preventive){
  const {project,bucket,object}=spec.preventive,base=`projects/${project}/locations/${REGION}/functions/`;
  const storage=await ports.function(base+targets.storage[1]);
  const b=storage?.buildConfig;
  const known=[b?.source?.storageSource,b?.sourceProvenance?.resolvedStorageSource];
  if(storage?.name!==base+targets.storage[1]||storage.environment!=='GEN_2'||storage.state!=='ACTIVE'||
     !known.some(s=>s?.bucket===bucket&&s.object===targets.storage[1]+'/function-source.zip'&&
      String(s.generation)==='1798668629699456')||
     await ports.function(base+targets.receiver[1],true)!==null||
     await ports.source({bucket,object},true)!==null)throw err('resource-unverified');
  const parent=await ports.policy({kind:'project',project,name:project});
  policyBody(parent);
  infrastructure.preventive={expectedObject:object,projectEtag:parent.etag,projectPolicyHash:hash(parent)};
 }
 if(spec.finance){
  const {first,bucket,objects,sha256,generation}=spec.finance,base=`projects/${FIN}/locations/${REGION}/functions/`;
  for(const {id,object} of objects){
   if(await ports.function(base+id,true)!==null||(!first&&await ports.source({bucket,object},true)!==null))
    throw err('resource-unverified');
  }
  if(first){
   if(await ports.bucket(bucket,true)!==null)throw err('resource-unverified');
   const source=spec.contracts[0].buildConfig.source.storageSource;
   if(bytesHash(await ports.sourceBytes(source))!==sha256)throw err('resource-unverified');
   infrastructure.financePreventive={scope:'project',bucketState:'absent',expectedObjects:objects,sha256};
  }else{
   const user=await ports.function(base+targets.user[1]);
   const build=user?.buildConfig,object=targets.user[1]+'/function-source.zip';
   const known=[build?.sourceProvenance?.resolvedStorageSource,build?.source?.storageSource].filter(Boolean);
   const resolved=known[0];
   if(user?.name!==base+targets.user[1]||user.state!=='ACTIVE'||user.environment!=='GEN_2'||
      build?.serviceAccount!=='projects/'+FIN+'/serviceAccounts/'+ACCOUNT(FIN,'builder')||
      resolved?.bucket!==bucket||resolved?.object!==object||String(resolved?.generation)!==generation||
      bytesHash(await ports.sourceBytes({bucket,object,generation}))!==sha256)throw err('resource-unverified');
   const parent=await ports.policy({kind:'project',project:FIN,name:FIN});
   policyBody(parent);
   infrastructure.financePreventive={scope:'bucket',observedUser:{object,generation,sha256},
    expectedObjects:objects,projectEtag:parent.etag,projectPolicyHash:hash(parent)};
  }
 }
 if(spec.managed){
  const source=spec.managed,fn=await ports.function(source.functionName);
  const updated=verifyManagedFunction(fn,source),object=await ports.source(source);
  if(object?.bucket!==source.bucket||object.name!==source.object||String(object.generation)!==source.generation||
     String(object.size)!==String(source.size))throw err('resource-unverified');
  const bytes=await ports.sourceBytes(source);
  if(bytes.length!==source.size||bytesHash(bytes)!==source.sha256)throw err('resource-unverified');
  infrastructure.managedSource={updated,sha256:source.sha256,generation:source.generation};
 }
 return {projects,accounts,infrastructure};
}
async function inventory(input,ports){
 const spec=specification(input),state=await anchors(spec,ports);
 const roles={},policies={};
 for(const role of roleList(spec))roles[role.name]=await ports.role(role.name);
 for(const [key,r] of resources(spec)){
  const policy=await ports.policy(r);
  policyBody(policy);policies[key]=policy;
 }
 return {format:'aldante-bootstrap03-inventory-v1',input,state,roles,policies};
}
async function refresh(input,observed,predecessors,ports){
 const spec=specification(input);
 const groups=spec.group==='D'?['C']:spec.group==='E'?['C','D']:null;
 if(!groups||predecessors.length!==groups.length)throw err('scope-invalid');
 for(const [i,plan] of predecessors.entries()){
  const {planHash,...content}=plan;
  if(plan.group!==groups[i]||plan.format!=='aldante-bootstrap03-plan-v1'||plan.base!==BASE||
     planHash!==hash(content)||!same(plan.projects,PROJECTS)||plan.region!==REGION)throw err('plan-mismatch');
 }
 if(!same(await anchors(spec,ports),observed.state))throw err('state-drift');
 const result=structuredClone(observed);
 for(const [key,r] of resources(spec)){
  const prior=predecessors.flatMap(plan=>plan.steps)
   .filter(step=>step.type==='iam'&&scopeId(step.resource)===key).at(-1);
  if(!prior)continue;
  const actual=await ports.policy(r);
  if(!same(policyBody(actual),prior.after))throw err('state-drift');
  result.policies[key]=actual;
 }
 for(const want of roleList(spec)){
  if(!predecessors.some(plan=>plan.steps.some(step=>step.type==='role'&&step.want.name===want.name)))continue;
  const actual=await ports.role(want.name);
  checkRole(actual,want);result.roles[want.name]=actual;
 }
 result.reconciledFrom=predecessors.map(plan=>plan.planHash);
 return result;
}

function prepare(input,observed,evidenceSha){
 const spec=specification(input);
 if(observed?.format!=='aldante-bootstrap03-inventory-v1'||!same(observed.input,input)||!observed.state||
    !/^[a-f0-9]{64}$/.test(evidenceSha))throw err('evidence-invalid');
 const steps=[];
 for(const want of roleList(spec)){
  const current=observed.roles?.[want.name];
  if(current!==null||spec.managed||spec.preventive||spec.finance)checkRole(current,want);
  if(spec.managed||spec.preventive||spec.finance)continue;
  steps.push({id:'role-'+want.name.replaceAll('/','-'),type:'role',want,existing:current!==null});
 }
 for(const [key,r] of resources(spec)){
  const before=observed.policies?.[key],after=reconcile(before,r.grants,spec.managed??spec.preventive??(spec.finance&&!spec.finance.first?{project:FIN,bucket:spec.finance.bucket}:null));
  steps.push({id:'iam-'+hash(key).slice(0,24),type:'iam',resource:r,before,after});
 }
 const body={format:'aldante-bootstrap03-plan-v1',base:BASE,group:spec.group,projects:PROJECTS,region:REGION,
  evidenceSha,state:observed.state,contracts:spec.contracts,steps};
 return {...body,planHash:hash(body)};
}
function context(saved,expected){
 if(!same(saved,expected))throw err('plan-mismatch');
 return {action:'aldante-bootstrap03-'+saved.group+(saved.recovery?'-residual':''),identityHash:hash([PROJECTS,REGION]),
  releaseHash:saved.planHash,stateHash:hash([saved.evidenceSha,saved.state]),commandHash:hash(saved.steps)};
}

async function execute(saved,expected,input,{mode,approval,trustedKey,ports,journal,clock=Date.now,
 sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),report=()=>{}}){
 const scope=context(saved,expected),spec=specification(input);
 if(!['apply','status'].includes(mode)||spec.group!==saved.group)throw err('scope-invalid');
 const valid=()=>{
  if(Number.isSafeInteger(approval?.expiresAt)&&clock()>=approval.expiresAt)throw err('approval-expired');
  try{verifyApproval(approval,{trustedKey,now:clock(),context:scope});}
  catch{throw err('approval-invalid');}
 };
 if(mode==='apply')valid();
 const checkAnchors=async()=>{
  if(!same(await anchors(spec,ports),saved.state))throw err('state-drift');
  if(spec.managed||spec.preventive||spec.finance)for(const want of roleList(spec))checkRole(await ports.role(want.name),want);
 };
 const receipts=[];
 const wait=async(step,read)=>{
  for(const delay of mode==='apply'?[0,1000,2000,4000]:[0]){
   if(delay)await sleep(delay);
   if(await read())return true;
   report({step:step.id,status:'pending'});
  }
  return false;
 };
 const once=async(step,fn)=>{
  valid();journal.reserve(step);valid();
  try{await fn();}catch(error){
   if(error.code==='role-hierarchy-rejected')journal.reject(step,{code:error.code,httpStatus:400,providerStatus:'INVALID_ARGUMENT'});
   throw error;
  }
 };
 await checkAnchors();
 // Detect conflicting snapshots for the entire group before creating roles.
 if(mode==='apply')for(const step of saved.steps){
  const prior=journal.read(step);
  if(step.type==='role'){
   const actual=await ports.role(step.want.name);
   if(actual===null&&(step.existing||prior?.confirmed))throw err('state-drift');
   if(actual!==null){
    checkRole(actual,step.want);
    if(!step.existing&&!prior)throw err('state-drift');
   }
  }else{
   const policy=await ports.policy(step.resource),body=policyBody(policy);
   const unchanged=same(body,policyBody(step.before));
   if(same(body,step.after)){
    if(!unchanged&&!prior)throw err('state-drift');
   }else if(prior?.confirmed||!unchanged||policy.etag!==step.before.etag)throw err('etag-drift');
  }
 }
 for(const step of saved.steps){
  try{
   const prior=journal.read(step);
   let confirmed;
   if(step.type==='role'){
    const read=async()=>{
     const actual=await ports.role(step.want.name);
     if(actual===null){
      if(step.existing||prior?.confirmed)throw err('state-drift');
      return false;
     }
     checkRole(actual,step.want);
     if(!step.existing&&!journal.read(step))throw err('state-drift');
     return true;
    };
    confirmed=await read();
    if(!confirmed&&mode==='apply'){
     if(!prior){await checkAnchors();if(await read())throw err('state-drift');
      await once(step,()=>ports.createRole(step.want));}
     confirmed=await wait(step,read);
    }
   }else{
    const read=async()=>{
     const value=await ports.policy(step.resource),body=policyBody(value);
     if(same(body,step.after)){
      if(!same(policyBody(step.before),step.after)&&!journal.read(step))throw err('state-drift');
      return {value,matched:true};
     }
     if(prior?.confirmed||!same(body,policyBody(step.before))||value.etag!==step.before.etag)throw err('etag-drift');
     return {value,matched:false};
    };
    confirmed=(await read()).matched;
    if(!confirmed&&mode==='apply'){
     if(!prior){
      await checkAnchors();
      for(const role of step.resource.grants.map(roleExpected).filter(Boolean))checkRole(await ports.role(role.name),role);
      if(!await wait(step,()=>ports.grantable(step.resource,step.resource.grants.map(r=>fullRole(r.project,r.role)))))
       throw err('role-unavailable-at-resource');
      const fresh=await read();
      if(fresh.matched)throw err('state-drift');
      await once(step,()=>ports.setPolicy(step.resource,{...step.after,etag:fresh.value.etag}));
     }
     confirmed=await wait(step,async()=>(await read()).matched);
    }
   }
   if(confirmed&&mode==='apply'&&journal.read(step)&&!prior?.confirmed)journal.confirm(step,true);
   receipts.push({step:step.id,status:confirmed?'confirmed':'pending'});
   if(!confirmed&&mode==='apply')break;
  }catch(error){throw Object.assign(err(safe(error)),{step:step.id,receipts,
   ...(error.code==='role-hierarchy-rejected'?{provider:{httpStatus:400,status:'INVALID_ARGUMENT',reason:'role-not-in-resource-hierarchy'}}:{})});}
 }
 const confirmed=receipts.filter(row=>row.status==='confirmed').length;
 return {status:confirmed===saved.steps.length?'bootstrap03-verified':'bootstrap03-pending',
  planHash:saved.planHash,confirmed,total:saved.steps.length,receipts,effectiveAccess:'unverified'};
}

function cliPorts(){
 let token;
 const services={
  projects:'https://cloudresourcemanager.googleapis.com/v1/projects/',
  firestore:'https://firestore.googleapis.com/v1/projects/',
  iam:'https://iam.googleapis.com/v1/',
  artifacts:'https://artifactregistry.googleapis.com/v1/',
  storage:'https://storage.googleapis.com/storage/v1/b/'
 };
 async function request(url,method='GET',body,missing=false,binary=false){
  if(!token){
   token=execFileSync('gcloud',['auth','print-access-token','--quiet'],{
    encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000}).trim();
   if(!/^[A-Za-z0-9_.-]{20,8192}$/.test(token))throw err('query-failed');
  }
  let response,result;
  try{
   response=await fetch(url,{method,redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    ...(body?{body:JSON.stringify(body)}:{})});
   result=binary&&response.ok?Buffer.from(await response.arrayBuffer()):await response.json();
  }catch{throw err(method==='GET'||(url.endsWith(':getIamPolicy')||url.endsWith(':queryGrantableRoles'))?'query-failed':'write-uncertain');}
  if(response.ok)return result;
  if(method==='PUT'&&url.startsWith(services.storage)&&response.status===400&&
     /^Role \(projects\/[a-z0-9-]+\/roles\/[A-Za-z0-9_.]+\) does not exist in the resource's hierarchy\.?$/.test(result?.error?.message??''))
   throw err('role-hierarchy-rejected');
  if(response.status===401||response.status===403)throw err('permission-denied');
  if(response.status===409||response.status===412)throw err('provider-conflict');
  if(missing&&response.status===404&&(missing==='canonical'?
   result?.error?.code===404&&(result?.error?.status==='NOT_FOUND'||
    url.startsWith(services.storage)&&result?.error?.errors?.some(item=>item?.reason==='notFound')):
   result?.error?.status==='NOT_FOUND'||result?.error?.code===404))return null;
  throw err(method==='GET'||(url.endsWith(':getIamPolicy')||url.endsWith(':queryGrantableRoles'))?'query-failed':'write-uncertain');
 }
 function resource(r){
  if(r.kind==='project')return services.projects+r.project;
  if(r.kind==='repository')return services.artifacts+r.name;
  if(r.kind==='account')return services.iam+'projects/'+r.project+'/serviceAccounts/'+r.name;
  if(r.kind==='bucket')return services.storage+r.name+'/iam';
  throw err('scope-invalid');
 }
 return {
  project:p=>request(services.projects+p),
  database:p=>request(services.firestore+p+'/databases/(default)'),
  account:(email,missing=false)=>request(services.iam+'projects/'+email.split('@')[1].split('.')[0]+'/serviceAccounts/'+email,'GET',undefined,missing),
  bucket:(name,missing=false)=>request(services.storage+name,'GET',undefined,missing?'canonical':false),
  repo:(name,missing=false)=>request(services.artifacts+name,'GET',undefined,missing),
  defaultBuilder:p=>{
   try{
    return JSON.parse(execFileSync('gcloud',['builds','get-default-service-account','--region='+REGION,'--project='+p,
     '--quiet','--format=json'],{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']}));
   }catch(error){
    if(/PERMISSION_DENIED|\b403\b|not have permission/i.test(String(error.stderr??'')))throw err('permission-denied');
    throw err('query-failed');
   }
  },
  createRepository:(p,name,body)=>request(services.artifacts+'projects/'+p+'/locations/'+REGION+
   '/repositories?repositoryId='+name,'POST',body),
  createBucket:(p,body)=>request(services.storage.slice(0,-1)+'?project='+p,'POST',body),
  source:(s,missing=false)=>request(services.storage+s.bucket+'/o/'+encodeURIComponent(s.object)+
   (s.generation?'?generation='+s.generation:''),'GET',undefined,missing?'canonical':false),
  sourceBytes:s=>request(services.storage+s.bucket+'/o/'+encodeURIComponent(s.object)+'?generation='+s.generation+'&alt=media',
   'GET',undefined,false,true),
  function:(name,missing=false)=>request('https://cloudfunctions.googleapis.com/v2/'+name,'GET',undefined,missing?'canonical':false),
  role:name=>request(services.iam+name,'GET',undefined,true),
  createRole(want){
   const [,project,,roleId]=want.name.split('/');
   const {name,...role}=want;
   return request(services.iam+'projects/'+project+'/roles','POST',{roleId,role});
  },
  policy(r){
   const url=resource(r);
   if(r.kind==='bucket')return request(url+'?optionsRequestedPolicyVersion=3');
   if(r.kind==='repository')return request(url+':getIamPolicy?options.requestedPolicyVersion=3');
   return request(url+':getIamPolicy','POST',{options:{requestedPolicyVersion:3}});
  },
  async grantable(r,roles){
   const prefix={project:'//cloudresourcemanager.googleapis.com/projects/',repository:'//artifactregistry.googleapis.com/',
    account:'//iam.googleapis.com/projects/'+r.project+'/serviceAccounts/',
    bucket:'//storage.googleapis.com/projects/_/buckets/'}[r.kind];
   if(!prefix)throw err('scope-invalid');
   const missing=new Set(roles);
   let pageToken;
   for(let i=0;i<50;i++){
    const response=await request(services.iam+'roles:queryGrantableRoles','POST',{
     fullResourceName:prefix+r.name,pageSize:1000,...(pageToken?{pageToken}:{})
    });
    if(!response||!Array.isArray(response.roles??[]))throw err('query-failed');
    for(const role of response.roles??[])missing.delete(role.name);
    if(!missing.size||!response.nextPageToken)return !missing.size;
    pageToken=response.nextPageToken;
   }
   throw err('query-failed');
  },
  setPolicy(r,policy){
   const url=resource(r);
   return r.kind==='bucket'?request(url,'PUT',policy):request(url+':setIamPolicy','POST',{policy});
  }
 };
}

function review(saved,expected){
 const scope=context(saved,expected);
 return {scope,contracts:saved.contracts,anchors:saved.state,changes:saved.steps.map(step=>{
  if(step.type==='role')return {type:'custom-role',alreadyExists:step.existing,...step.want};
  const {before,after,resource}=step;
  const added=resource.grants.filter(r=>!(before.bindings??[]).some(b=>b.role===fullRole(r.project,r.role)&&
    b.members.includes(r.member)&&conditionSame(b.condition,r.condition)));
  return {type:'iam',resource:resource.name,kind:resource.kind,expectedEtag:before.etag,delta:added,
   beforeHash:hash(before),afterHash:hash(after)};
 }),effectiveAccess:'unverified'};
}

function signPlan(saved,scope,args){
  const [confirmed,key,pub,output]=args;
  if(confirmed!==saved.planHash)throw err('plan-mismatch');
  const now=Date.now(),approval={...scope,id:randomBytes(16).toString('hex'),issuedAt:now,expiresAt:now+600000};
  approval.signature=sign(null,approvalBytes(approval),fs.readFileSync(key)).toString('base64');
  verifyApproval(approval,{trustedKey:fs.readFileSync(pub),now,context:scope});
  save(output,approval);
  return {status:'approval-written',planHash:saved.planHash};
}

function auditRejection(step,auditBytes,journal){
 const r=step.resource,roles=r.grants.map(grant=>fullRole(grant.project,grant.role));
 const decoded=JSON.parse(auditBytes);
 const entries=Array.isArray(decoded)?decoded:[decoded];
 if(entries.length!==1)throw err('audit-unverified');
 const entry=entries[0],log=entry?.protoPayload;
 const time=Date.parse(entry?.timestamp),start=journal.attemptedAt(step);
 const names=['projects/_/buckets/'+r.name,'projects/'+PROJECTS[r.project]+'/buckets/'+r.name];
 if(!/^[\w-]{1,128}$/.test(entry?.insertId??'')||!Number.isFinite(time)||!Number.isFinite(start)||
    time<start-5000||time>start+300000||
    log?.serviceName!=='storage.googleapis.com'||log.methodName!=='storage.setIamPermissions'||
    !names.includes(log.resourceName)||log.status?.code!==3||
    !roles.some(role=>[`Role (${role}) does not exist in the resource's hierarchy`,
     `Role (${role}) does not exist in the resource's hierarchy.`].includes(log.status.message))||
    !log.authenticationInfo?.principalEmail||
    (log.request?.policy?.etag!==undefined&&log.request.policy.etag!==step.before.etag))throw err('audit-unverified');
 return {method:'storage.setIamPermissions',statusCode:3,reason:'role-not-in-resource-hierarchy'};
}

function residualPlan(original,diagnosticBytes,journal){
 const group=original.group,initial=group==='A'?8:group==='C'?4:0;
 const {steps}=original,step=steps[initial],r=step?.resource;
 if(!initial||steps.length!==(group==='A'?12:5)||step?.type!=='iam'||r.kind!=='bucket'||r.project!==DATA||
    (group==='A'?(step.id!=='iam-217747d95190ee9f104640f9'||r.name!=='aldante-data-build-source'):
     (r.name!=='aldante-data-planner'||r.grants.length!==1||r.grants[0].role!=='AldanteBootstrap03Storage')))
  throw err('scope-invalid');
 const complete=steps.slice(0,initial),pending=steps.slice(initial),intent=journal.read(step);
 if(complete.some(row=>journal.read(row)?.confirmed!==true)||intent?.confirmed||
    pending.slice(1).some(row=>journal.read(row))||(group==='A'&&!intent))throw err('journal-conflict');
 let knownRejection;
 if(group==='A'){
  knownRejection=auditRejection(step,diagnosticBytes,journal);
 }else{
  if(intent){
   const proof=journal.rejected?.(step);
   if(proof?.code!=='role-hierarchy-rejected'||proof.httpStatus!==400||proof.providerStatus!=='INVALID_ARGUMENT')
    throw err('audit-unverified');
   knownRejection={method:'storage.setIamPermissions',statusCode:3,reason:'role-not-in-resource-hierarchy'};
  }
 }
 const {planHash,...originalBody}=original;
 const recovered={...originalBody,steps:pending,recovery:{
  originalPlanHash:planHash,confirmed:complete.map(row=>row.id),
  ...(knownRejection?{rejectedStep:step.id,knownRejection}:{unattemptedStep:step.id}),
  ...(group==='C'?{diagnosticSha256:bytesHash(diagnosticBytes)}:
   {auditSha256:bytesHash(diagnosticBytes)})
 }};
 return {...recovered,planHash:hash(recovered)};
}

async function proveOriginalPrefix(original,residual,ports){
 for(const step of original.steps.slice(0,residual.recovery.confirmed.length)){
  if(step.type==='role')checkRole(await ports.role(step.want.name),step.want);
  else if(!same(policyBody(await ports.policy(step.resource)),step.after))throw err('state-drift');
 }
}

async function main([action,inputFile,...args],{ports}={}){
 const input=JSON.parse(readPrivate(inputFile));
 specification(input);
 if(action==='inventory'&&args.length===1){
  const value=await inventory(input,ports??cliPorts());
  save(args[0],value);
  return {status:'inventory-written',sha256:bytesHash(fs.readFileSync(args[0]))};
 }
 if(action==='refresh'&&args.length>=4){
  const [file,sha,output,...priorFiles]=args;
  const bytes=readPrivate(file);
  if(bytesHash(bytes)!==sha)throw err('evidence-invalid');
  const observed=JSON.parse(bytes);
  prepare(input,observed,sha);
  const predecessors=priorFiles.map(prior=>JSON.parse(readPrivate(prior)));
  const value=await refresh(input,observed,predecessors,ports??cliPorts());
  save(output,value);
  return {status:'inventory-reconciled',sha256:bytesHash(fs.readFileSync(output)),predecessors:value.reconciledFrom};
 }
 if(action==='build-contract'&&args.length===0&&input.group==='A')
  return {contracts:specification(input).contracts,requiresVerifiedInventory:true};
 if(args.length<3)throw err('scope-invalid');
 const [inventoryFile,sha,planFile,...more]=args;
 const evidence=readPrivate(inventoryFile);
 if(bytesHash(evidence)!==sha)throw err('evidence-invalid');
 const expected=prepare(input,JSON.parse(evidence),sha);
 if(action.startsWith('residual-')){
  const [auditFile,residualFile,...extra]=more;
  if(!auditFile||!residualFile||path.resolve(residualFile)===path.resolve(planFile))throw err('scope-invalid');
  const original=JSON.parse(readPrivate(planFile));
  context(original,expected);
  const prior=fileJournal(planFile,original,false);
  const residual=residualPlan(original,readPrivate(auditFile),prior);
  const port=()=>ports??cliPorts();
  if(action==='residual-prepare'&&!extra.length){
   const p=port();
   if(!same(await anchors(specification(input),p),original.state))throw err('state-drift');
   await proveOriginalPrefix(original,residual,p);
   for(const step of residual.steps){
    const actual=await p.policy(step.resource);
    if(!same(policyBody(actual),policyBody(step.before))||actual.etag!==step.before.etag)throw err('etag-drift');
   }
   save(residualFile,residual);
   return {status:'residual-prepared',planHash:residual.planHash,confirmed:residual.recovery.confirmed.length,pending:residual.steps.length};
  }
  const saved=JSON.parse(readPrivate(residualFile)),ctx=context(saved,residual);
  if(action==='residual-review'&&!extra.length)return {...review(saved,residual),recovery:saved.recovery};
  if(action==='residual-sign'&&extra.length===4)
   return signPlan(saved,ctx,extra);
  if(action==='residual-status'&&!extra.length||action==='residual-apply'&&extra.length===2){
   const apply=action==='residual-apply',p=port();
   const authorization=apply?{approval:privateJSON(extra[0]),trustedKey:fs.readFileSync(extra[1])}:{};
   await proveOriginalPrefix(original,residual,p);
   return execute(saved,residual,input,{mode:apply?'apply':'status',...authorization,ports:p,
    journal:fileJournal(residualFile,saved,apply),report:event=>console.error(JSON.stringify(event))});
  }
  throw err('scope-invalid');
 }
 if(action==='prepare'&&!more.length){
  save(planFile,expected);
  return {status:'plan-prepared',planHash:expected.planHash};
 }
 const saved=JSON.parse(readPrivate(planFile)),scope=context(saved,expected);
 if(action==='review'&&!more.length)return review(saved,expected);
 if(action==='sign'&&more.length===4)return signPlan(saved,scope,more);
 if((action==='status'&&!more.length)||(action==='apply'&&more.length===2)){
  const authorization=action==='apply'?{approval:privateJSON(more[0]),trustedKey:fs.readFileSync(more[1])}:{};
  return execute(saved,expected,input,{mode:action,...authorization,ports:ports??cliPorts(),
   journal:fileJournal(planFile,saved,action==='apply'),report:event=>console.error(JSON.stringify(event))});
 }
 throw err('scope-invalid');
}

if(require.main===module){
 main(process.argv.slice(2)).then(value=>{
  console.log(JSON.stringify(value,null,2));
  if(value.status==='bootstrap03-pending')process.exitCode=1;
 },error=>{
  console.error(JSON.stringify({status:'bootstrap03-stopped',code:safe(error),step:error.step,receipts:error.receipts,provider:error.provider}));
  process.exitCode=1;
 });
}
module.exports={managedSource,verifyManagedFunction,buildContract,specification,inventory,prepare,context,execute,main,cliPorts,save,readPrivate,verifyIdentity,refresh,roleExpected,residualPlan};
