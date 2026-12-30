'use strict';

const {execFileSync}=require('node:child_process');
const {readPrivate,save,specification,roleExpected}=require('./aldante-bootstrap03.cjs');

const DATA='aldante-data',FIN='aldante-finance';
const project=p=>'//cloudresourcemanager.googleapis.com/projects/'+p;
const db=p=>'//firestore.googleapis.com/projects/'+p+'/databases/(default)';
const bucket='//storage.googleapis.com/projects/_/buckets/aldante-data-planner';
const secret=p=>'//secretmanager.googleapis.com/projects/'+p+'/secrets/ALDANTE_CHECKOUT';
const account=(p,r)=>'//iam.googleapis.com/projects/'+p+'/serviceAccounts/aldante-'+r+'@'+p+'.iam.gserviceaccount.com';

function matrix(inputs){
 const groups=inputs.length===5?['B','C','D','E','A']:['B','C','D','E'];
 if(![4,5].includes(inputs.length)||inputs.length!==groups.length||inputs.some((input,i)=>input.group!==groups[i]||input.targets))
  throw Error('Use the full original groups B–E.');
 const rows=[];
 function add(group,principal,resource,permission,expected,stage='current-and-after'){
  if(resource===bucket&&permission.startsWith('storage.objects.'))stage='requires-exact-object';
  rows.push({group,principal,resource,permission,expected,stage});
 }
 for(const input of inputs){
  const spec=specification(input);
  if(input.group==='A'){
   const object=(bucketName,name)=>'//storage.googleapis.com/projects/_/buckets/'+bucketName+'/objects/'+name;
   for(const contract of spec.contracts){
    const p=contract.project,other=spec.contracts.find(c=>c.project!==p);
    const principal=contract.buildConfig.serviceAccount.split('/').at(-1);
    const source=contract.buildConfig.source.storageSource;
    const otherSource=other.buildConfig.source.storageSource;
    const exact=object(source.bucket,source.object);
    add('A',principal,exact,'storage.objects.get','GRANTED');
    add('A',principal,exact+'.scope-negative','storage.objects.get','DENIED');
    add('A',principal,object(otherSource.bucket,otherSource.object),'storage.objects.get','DENIED');
    add('A',principal,exact,'storage.objects.delete','DENIED');
    add('A',principal,exact,'storage.objects.create','DENIED');
    add('A',principal,project(other.project),'logging.logEntries.create','DENIED');
    add('A',principal,account(p,p===DATA?'storage':'user'),'iam.serviceAccounts.actAs','DENIED');
    add('A',principal,project(p),'logging.logEntries.create','GRANTED');
    for(const permission of ['get','downloadArtifacts','uploadArtifacts'])
     add('A',principal,'//artifactregistry.googleapis.com/'+contract.buildConfig.dockerRepository,
      'artifactregistry.repositories.'+permission,'GRANTED');
    add('A',principal,'//artifactregistry.googleapis.com/'+other.buildConfig.dockerRepository,
     'artifactregistry.repositories.uploadArtifacts','DENIED');
    add('A',principal,secret(FIN),'secretmanager.versions.access','DENIED');
   }
   continue;
  }
  for(const grant of spec.grants){
   const role=roleExpected(grant);
   const resource=grant.kind==='account'?'//iam.googleapis.com/projects/'+grant.project+'/serviceAccounts/'+grant.name:
    grant.kind==='bucket'?bucket:grant.role==='AldanteBootstrap03Db'?db(grant.project):project(grant.project);
   const principal=grant.member.split(':')[1];
   for(const perm of role.includedPermissions)add(input.group,principal,resource,perm,'GRANTED');
   if(grant.role==='AldanteBootstrap03Db'){
    const other=grant.project===DATA?FIN:DATA;
    add(input.group,principal,db(other),'datastore.entities.get','DENIED');
    add(input.group,principal,db(other),'datastore.entities.update','DENIED');
    add(input.group,principal,db(other),'datastore.entities.create','DENIED');
    add(input.group,principal,db(grant.project),'datastore.entities.delete','DENIED');
   }
  }
 }
 const storage='aldante-storage@'+DATA+'.iam.gserviceaccount.com';
 const financeUser='aldante-user@'+FIN+'.iam.gserviceaccount.com';
 add('C',storage,bucket,'storage.objects.delete','DENIED');
 add('C',storage,secret(FIN),'secretmanager.versions.access','DENIED');
 add('D',financeUser,project(DATA),'firebaseauth.users.update','DENIED');
 add('D',financeUser,bucket,'storage.objects.get','DENIED');
 for(const role of ['webhook','worker'])add('D','aldante-'+role+'@'+FIN+'.iam.gserviceaccount.com',
  project(DATA),'firebaseauth.users.get','DENIED');
 add('B',inputs[0].deployer.split(':')[1],account(FIN,'scheduler'),'iam.serviceAccounts.actAs','OUTSIDE_SCOPE');
 add('E','aldante-publisher@'+FIN+'.iam.gserviceaccount.com',db(DATA),'datastore.databases.get','DENIED');
 add('E','aldante-receiver@'+DATA+'.iam.gserviceaccount.com',secret(FIN),'secretmanager.versions.access','DENIED');
 return rows;
}

const providerStatuses=new Set([
 'CANCELLED','UNKNOWN','INVALID_ARGUMENT','DEADLINE_EXCEEDED','NOT_FOUND','ALREADY_EXISTS',
 'PERMISSION_DENIED','RESOURCE_EXHAUSTED','FAILED_PRECONDITION','ABORTED','OUT_OF_RANGE',
 'UNIMPLEMENTED','INTERNAL','UNAVAILABLE','DATA_LOSS','UNAUTHENTICATED'
]);
const accessStates=new Set(['GRANTED','NOT_GRANTED','DENIED','UNKNOWN_CONDITIONAL','UNKNOWN_INFO_DENIED',
 'CONDITIONAL','UNKNOWN','ACCESS_STATE_UNSPECIFIED']);

function responseDiagnostic(result){
 const errors=Array.isArray(result?.errors)?result.errors:result?.error?[result.error]:[];
 const state=result?.overallAccessState??result?.access;
 const access=accessStates.has(state)?state:null;
 if(errors.length)return {kind:'provider-error',access,errors:errors.slice(0,20).map(item=>({
  code:Number.isInteger(item?.code)&&item.code>=1&&item.code<=599?item.code:null,
  status:providerStatuses.has(item?.status)?item.status:null
 }))};
 const states=new Set();
 const pending=[result];
 while(pending.length){
  const value=pending.pop();
  if(Array.isArray(value)){for(const item of value)pending.push(item);}
  else if(value&&typeof value==='object'){
   for(const [key,item] of Object.entries(value)){
    if((key==='access'||key==='accessState'||key==='overallAccessState'||key==='conditionEvaluationState'||key==='evaluationState')&&
       typeof item==='string')states.add(item);
    if(typeof item==='object')pending.push(item);
   }
  }
 }
 if(['GRANTED','DENIED','NOT_GRANTED'].includes(access)&&
    (access==='GRANTED'||!Array.from(states).some(item=>/UNKNOWN|CONDITIONAL|NOT_EVALUATED|EVALUATION_ERROR/.test(item))))
  return {kind:'conclusive',access};
 if(Array.from(states).some(item=>/CONDITIONAL|NOT_EVALUATED|EVALUATION_ERROR/.test(item)))
  return {kind:'condition-unevaluated',access};
 return {kind:access?'insufficient-information':'unrecognized-response',access};
}

function decision(diagnostic){
 return diagnostic.kind==='conclusive'?(diagnostic.access==='GRANTED'?'GRANTED':'DENIED'):'UNKNOWN';
}
function classify(result){return decision(responseDiagnostic(result));}

function queryFailure(error){
 if(error instanceof SyntaxError)return {kind:'invalid-json'};
 const stderr=String(error?.stderr??'');
 const statuses=Array.from(new Set((stderr.match(/\b[A-Z][A-Z_]{4,}\b/g)??[])
  .filter(token=>providerStatuses.has(token))));
 const http=stderr.match(/\bHTTP(?: Error| status)?[: ]+(400|401|403|404|408|429|500|502|503|504)\b/i);
 const exitCode=Number.isInteger(error?.status)&&error.status>=0&&error.status<=255?error.status:null;
 const localCode=['ETIMEDOUT','ENOENT','EACCES','ENOBUFS','ERR_CHILD_PROCESS_STDIO_MAXBUFFER'].includes(error?.code)
  ?error.code:null;
 const kind=localCode==='ETIMEDOUT'?'timeout':statuses.length||http?'provider-error':'query-failed';
 return {kind,exitCode,localCode,providerStatuses:statuses,httpStatus:http?Number(http[1]):null};
}

function representative(rows){
 const selected=new Map();
 for(const row of rows){
  if(row.group==='B'||row.stage==='requires-exact-object')continue;
  const service=row.resource.split('/')[2];
  const type=service==='storage.googleapis.com'?(row.resource.includes('/objects/')?'object':'bucket'):
   row.permission.startsWith('firebaseauth.')?'firebase-auth-project':service;
  const key=type+':'+row.expected;
  if(!selected.has(key))selected.set(key,row);
 }
 return [...selected.values()];
}

function query(row){
 return JSON.parse(execFileSync('gcloud',['policy-troubleshoot','iam',row.resource,
  '--principal-email='+row.principal,'--permission='+row.permission,'--format=json','--quiet'],
 {encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:60000,maxBuffer:8*1024*1024}));
}
async function inspect(inputs,run=query,{sample=false}={}){
 const observations=[];
 const rows=matrix(inputs);
 for(const row of sample?representative(rows):rows){
  try{
   if(row.stage==='requires-exact-object'){
    observations.push({...row,current:'UNKNOWN',query:'requires-exact-object'});
    continue;
   }
   const diagnostic=responseDiagnostic(await run(row));
   observations.push({...row,current:decision(diagnostic),diagnostic});
  }catch(error){
   observations.push({...row,current:'UNKNOWN',query:'unverified',diagnostic:queryFailure(error)});
  }
 }
 const b=observations.filter(row=>row.group==='B'&&row.expected==='GRANTED');
 return {status:'effective-access-observed',mode:sample?'representative':'full',observations,
  deployer:{alreadyGranted:b.filter(r=>r.current==='GRANTED').map(r=>r.resource.split('/').at(-1)),
   deniedTargets:b.filter(r=>r.current==='DENIED').map(r=>r.resource.split('/').at(-1)),
   unknown:b.filter(r=>r.current==='UNKNOWN').map(r=>r.resource.split('/').at(-1))},
  runtimeOnly:['Firestore document/transaction behavior','GCS object create/delete enforcement on exact objects',
   'ADC Auth revocation and service account proof','OIDC scheduler/worker and publisher/receiver after exact endpoints']};
}
if(require.main===module){
 (async()=>{
  const paths=process.argv.slice(2);
  const sample=paths[0]==='--sample';
  if(sample)paths.shift();
  if(![5,6].includes(paths.length))throw Error('Expected B–E, optional A and a new private output.');
  const out=paths.pop();
  const value=await inspect(paths.map(file=>JSON.parse(readPrivate(file))),query,{sample});
  save(out,value);console.log(JSON.stringify({status:value.status,mode:value.mode,checks:value.observations.length,
   unknown:value.observations.filter(r=>r.current==='UNKNOWN').length,
   deployer:{alreadyGranted:value.deployer.alreadyGranted.length,denied:value.deployer.deniedTargets.length,
    unknown:value.deployer.unknown.length}}));
 })().catch(()=>{console.error('IAM: preparación de lectura detenida.');process.exitCode=1;});
}
module.exports={matrix,classify,inspect};
