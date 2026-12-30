'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash,randomBytes,sign}=require('node:crypto');
const {canonical,privateJSON}=require('../commercial/legal-publication.cjs');
const {approvalBytes,verifyApproval}=require('../commercial/live/approval.cjs');

const DATA='aldante-data',FINANCE='aldante-finance',REGION='us-central1';
const PROJECTS=Object.freeze({[DATA]:'540357680294',[FINANCE]:'159565677119'});
const LAUNCH='72ded94ec0d747b521e046423ea469c6f2e49f6539d04bf357a9c69aa6ad4b7f';
const BASE='378b82f21c03c53acf5a67bc2edadc8800340d74bdcc8ce3f49b72465af72865';
const BUCKET='aldante-data-planner';
const API={database:'firestore.googleapis.com',bucket:'storage.googleapis.com',web:'firebase.googleapis.com',account:'iam.googleapis.com'};
const ACTION='aldante-bootstrap-02-initial-resources';
const digest=value=>createHash('sha256').update(value).digest('hex');
const hash=value=>digest(canonical(value));
const problem=(code)=>Object.assign(Error(code),{code});
const cloud=(project,...args)=>[...args,'--project='+project,'--quiet','--format=json'];
const steps=[
 ...[DATA,FINANCE].map(project=>({id:project+'-db',project,kind:'database',name:'(default)',
  command:cloud(project,'firestore','databases','create','--database=(default)','--location='+REGION,
   '--type=firestore-native','--edition=standard','--delete-protection')})),
 {id:'data-bucket',project:DATA,kind:'bucket',name:BUCKET,
  request:{method:'POST',url:'https://storage.googleapis.com/storage/v1/b?project='+DATA,
   body:{name:BUCKET,location:REGION,storageClass:'STANDARD',
    iamConfiguration:{uniformBucketLevelAccess:{enabled:true},publicAccessPrevention:'enforced'},
    softDeletePolicy:{retentionDurationSeconds:'604800'},versioning:{enabled:false}}}},
 ...[[DATA,'Aldante Web'],[FINANCE,'Aldante Finance']].map(([project,name])=>({
  id:project+'-web',project,kind:'web',name,request:{
   method:'POST',url:'https://firebase.googleapis.com/v1beta1/projects/'+project+'/webApps',body:{displayName:name}
  }
 })),
 {id:'data-storage-account',project:DATA,kind:'account',name:'aldante-storage',
  command:cloud(DATA,'iam','service-accounts','create','aldante-storage','--display-name=Aldante commercial storage')}
];

function evidenceFile(dir,file,max){
 const target=path.join(dir,file);
 const stat=fs.lstatSync(target);
 if(!stat.isFile()||(stat.mode&0o077)||stat.size>max)throw problem('private-file-required');
 const bytes=fs.readFileSync(target);
 if(bytes.length>max)throw problem('private-file-required');
 return {sha:digest(bytes),json:JSON.parse(bytes)};
}

function prepare(launch,status){
 if(status.sha===undefined||launch.sha!==LAUNCH)throw problem('inventory-hash-mismatch');
 const proof=status.json;
 if(proof?.status!=='bootstrap-verified'||proof.steps!==35||proof.confirmed!==35||proof.planHash!==BASE||
    !Array.isArray(proof.remaining)||proof.remaining.length)throw problem('bootstrap01-unverified');
 if(!Array.isArray(launch.json)||launch.json.length!==2)throw problem('inventory-unverified');
 const prepared=steps.map(step=>{
  const row=launch.json.find(value=>value.project===step.project);
  if(row?.status!=='inventory-collected'||row.number!==PROJECTS[step.project]||
     row.billing?.status!=='observed'||row.billing.value?.billingEnabled!==true)throw problem('inventory-unverified');
  if(row.apis?.status!=='observed'||!Array.isArray(row.apis.value)||
     !row.apis.value.some(service=>service?.config?.name===API[step.kind]))throw problem('prerequisite-unverified');
  const field={database:'databases',bucket:'buckets',web:'apps',account:'accounts'}[step.kind];
  const source=row[field];
  if(source?.status!=='observed')throw problem('inventory-unverified');
  const list=step.kind==='web'?firebaseResult(source.value):source.value;
  if(!Array.isArray(list))throw problem('inventory-unverified');
  const matching=list.filter(item=>{
   if(step.kind==='database')return item?.name==='projects/'+step.project+'/databases/(default)';
   if(step.kind==='bucket')return item?.name===BUCKET||item?.name==='gs://'+BUCKET;
   if(step.kind==='account')return item?.email==='aldante-storage@'+DATA+'.iam.gserviceaccount.com';
   return item?.displayName===step.name;
  });
  if(matching.length)throw problem('inventory-resource-collision');
  return {...step,expected:'absent'};
 });
 const body={format:'aldante-bootstrap-02-v1',projects:PROJECTS,region:REGION,bootstrap01:BASE,
  inventory:{launch:launch.sha,status:status.sha},steps:prepared};
 return {...body,planHash:hash(body)};
}

function loadPlan(dir){
 return prepare(evidenceFile(dir,'launch.json',8*1024*1024),evidenceFile(dir,'bootstrap01-status.json',64*1024));
}
function context(saved,expected){
 if(canonical(saved)!==canonical(expected))throw problem('plan-or-inventory-mismatch');
 return {action:ACTION,identityHash:hash([PROJECTS,REGION]),releaseHash:saved.planHash,
  stateHash:hash(saved.inventory),commandHash:hash(saved.steps)};
}

function firebaseResult(raw){
 if(raw?.status!=='success')throw problem('query-unverified');
 return raw.result;
}
function appId(value,project){
 return typeof value==='string'&&new RegExp('^1:'+PROJECTS[project]+':web:[a-f0-9]+$').test(value);
}

function observed(step,current,record){
 if(current===null)return null;
 const project=step.project;
 switch(step.kind){
  case 'database':
   if(current.name!=='projects/'+project+'/databases/(default)'||current.locationId!==REGION||
      current.type!=='FIRESTORE_NATIVE'||current.databaseEdition!=='STANDARD'||
      current.deleteProtectionState!=='DELETE_PROTECTION_ENABLED')throw problem('database-incompatible');
   if(typeof current.uid!=='string'||!current.uid)throw problem('database-incompatible');
   return {resource:current.name,uid:current.uid};
  case 'bucket':{
   const iam=current.iamConfiguration;
   if(current.name!==BUCKET||String(current.projectNumber)!==PROJECTS[project]||
      current.location?.toLowerCase()!==REGION||current.storageClass!=='STANDARD'||
      iam?.uniformBucketLevelAccess?.enabled!==true||iam.publicAccessPrevention!=='enforced'||
      Number(current.softDeletePolicy?.retentionDurationSeconds)!==604800||
      (current.versioning&&current.versioning.enabled!==false)||
      (current.lifecycle?.rule?.length??0)!==0||current.retentionPolicy)throw problem('bucket-incompatible');
   if(!Number.isFinite(Date.parse(current.timeCreated)))throw problem('bucket-incompatible');
   return {resource:BUCKET,created:current.timeCreated};
  }
  case 'account':
   if(current.email!=='aldante-storage@'+DATA+'.iam.gserviceaccount.com'||
      current.displayName!=='Aldante commercial storage'||current.disabled===true||
      !/^\d{10,32}$/.test(current.uniqueId??''))throw problem('account-incompatible');
   return {resource:current.email,uniqueId:current.uniqueId};
  case 'web':
   if(!Array.isArray(current)||current.some(app=>!appId(app?.appId,project)))throw problem('app-query-unverified');
   if(!record?.appId){
    if(!record?.operation&&current.some(app=>app.displayName===step.name))throw problem('app-identity-unconfirmed');
    return null;
   }
   if(!appId(record.appId,project))throw problem('app-identity-unconfirmed');
   const match=current.find(app=>app.appId===record.appId);
   if(!match)return null;
   if(match.displayName!==step.name||current.filter(app=>app.displayName===step.name).length!==1)
    throw problem('app-collision');
   return {resource:record.appId};
 }
}

async function execute(saved,expected,options){
 const {mode,approval,trustedKey,ports,journal,clock=Date.now,report=()=>{},
  sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}=options;
 const scope=context(saved,expected);
 if(!['status','apply'].includes(mode))throw problem('action-unverified');
 const valid=()=>{
  if(Number.isSafeInteger(approval?.expiresAt)&&clock()>=approval.expiresAt)throw problem('approval-expired');
  try{verifyApproval(approval,{trustedKey,now:clock(),context:scope});}
  catch{throw problem('approval-invalid');}
 };
 if(mode==='apply')valid();
 const receipts=[];
 for(const step of saved.steps){
  try{
   await ports.assertProject(step.project,step.kind);
   let record=journal.read(step);
   let found=observed(step,await ports.query(step),record);
   if(found&&!record)throw problem('inventory-drift');
   if(mode==='status'||record?.confirmed){
    if(record?.confirmed&&!found)throw problem('confirmed-resource-missing');
   }else if(!found){
    if(!record){
     valid();
     journal.reserve(step);
     valid();
     const reply=await ports.create(step);
     if(step.kind==='web'){
      if(typeof reply?.name!=='string'||!reply.name.startsWith('operations/'))throw problem('app-identity-unconfirmed');
      journal.pinOperation(step,reply.name);
     }
     record=journal.read(step);
    }
    for(const ms of [0,1000,2000,4000,8000]){
     if(ms)await sleep(ms);
     if(step.kind==='web'&&record.operation&&!record.appId){
      const app=await ports.appOperation(record.operation);
      if(app){
       if(!appId(app.appId,step.project))throw problem('app-identity-unconfirmed');
       journal.pinApp(step,app.appId);
       record=journal.read(step);
      }
     }
     found=observed(step,await ports.query(step),record);
     if(found)break;
     report({status:'visibility-pending',step:step.id});
    }
    if(!found)throw problem('creation-unconfirmed');
   }
   if(found&&record.confirmed&&canonical(found)!==canonical(record.confirmed))throw problem('inventory-drift');
   if(found&&mode==='apply'&&!record.confirmed)journal.confirm(step,found);
   if(found&&step.kind==='web')found={...found,config:await ports.sdkConfig(step,found.resource)};
   receipts.push({step:step.id,status:found?'confirmed':'pending',...(found?{detail:found}:{})});
  }catch(error){
   if(mode==='status'){
    receipts.push({step:step.id,status:'unverified',code:safeCode(error)});
    continue;
   }
   throw Object.assign(problem(safeCode(error)),{step:step.id,confirmed:receipts.length});
  }
 }
 const confirmed=receipts.filter(receipt=>receipt.status==='confirmed').length;
 return {status:confirmed===steps.length?'bootstrap02-verified':'bootstrap02-incomplete',
  planHash:saved.planHash,confirmed,steps:steps.length,receipts};
}

const codes=new Set(['approval-expired','approval-invalid','plan-or-inventory-mismatch','action-unverified',
 'private-file-required','inventory-hash-mismatch','bootstrap01-unverified','inventory-unverified','inventory-resource-collision',
 'app-query-unverified','app-identity-unconfirmed','app-collision','account-incompatible','bucket-incompatible',
 'database-incompatible','inventory-drift','confirmed-resource-missing','creation-unconfirmed',
 'permission-denied','resource-collision','prerequisite-unverified','query-unverified','write-uncertain','project-unverified','journal-conflict','sdk-config-unverified']);
const safeCode=error=>codes.has(error?.code)?error.code:'local-or-provider-error';

function cliPorts(){
 let token;
 const command=(tool,args,write=false)=>{
  try{
   return execFileSync(tool,args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:90000,maxBuffer:8*1024*1024});
  }catch(error){
   const detail=String(error.stderr??'');
   throw problem(/PERMISSION_DENIED|\b403\b|not have permission/i.test(detail)?'permission-denied':
    /ALREADY_EXISTS|\b409\b/i.test(detail)?'resource-collision':write?'write-uncertain':'query-unverified');
  }
 };
 async function api(url,{method='GET',body,absence=false}={}){
  if(!token){
   token=command('gcloud',['auth','print-access-token','--quiet']).trim();
   if(!/^[\w.-]{20,8192}$/.test(token))throw problem('query-unverified');
  }
  let response,data;
  try{
   response=await fetch(url,{method,body:body?JSON.stringify(body):undefined,redirect:'error',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},signal:AbortSignal.timeout(15000)});
   data=await response.json();
  }catch{throw problem(method==='GET'?'query-unverified':'write-uncertain');}
  if(response.ok)return data;
  if(response.status===403)throw problem('permission-denied');
  if(response.status===409)throw problem('resource-collision');
  if(absence&&response.status===404&&data?.error?.code===404)return null;
  throw problem(method==='GET'?'query-unverified':'write-uncertain');
 }
 return {
  assertProject(project,kind){
   const detail=JSON.parse(command('gcloud',cloud(project,'projects','describe',project)));
   const billing=JSON.parse(command('gcloud',cloud(project,'billing','projects','describe',project)));
   if(detail?.projectId!==project||String(detail.projectNumber)!==PROJECTS[project]||
      detail.lifecycleState!=='ACTIVE'||billing?.billingEnabled!==true)throw problem('project-unverified');
   const services=JSON.parse(command('gcloud',cloud(project,'services','list','--enabled')));
   if(!Array.isArray(services)||!services.some(service=>service?.config?.name===API[kind]))
    throw problem('prerequisite-unverified');
  },
  async query(step){
   const {project,kind}=step;
   if(kind==='web'){
    return firebaseResult(JSON.parse(command('firebase',['apps:list','WEB','--project',project,'--json','--non-interactive'])));
   }
   const url=kind==='database'?'https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)':
    kind==='bucket'?'https://storage.googleapis.com/storage/v1/b/'+BUCKET:
    'https://iam.googleapis.com/v1/projects/'+project+'/serviceAccounts/aldante-storage@'+DATA+'.iam.gserviceaccount.com';
   return api(url,{absence:true});
  },
  async create(step){
   if(step.request)return api(step.request.url,step.request);
   // Ignore the mutation's stdout. An accepted command is followed by canonical reads.
   command('gcloud',step.command,true);
   return null;
  },
  async appOperation(name){
   if(!/^operations\/[A-Za-z0-9_./-]{1,300}$/.test(name)||name.includes('..'))throw problem('app-identity-unconfirmed');
   const operation=await api('https://firebase.googleapis.com/v1beta1/'+name);
   if(operation?.name!==name||operation.error)throw problem('app-identity-unconfirmed');
   return operation.done===true?operation.response:null;
  },
  async sdkConfig(step,id){
   if(!appId(id,step.project))throw problem('sdk-config-unverified');
   const {sdkConfig}=firebaseResult(JSON.parse(command('firebase',
    ['apps:sdkconfig','WEB',id,'--project',step.project,'--json','--non-interactive'])))??{};
   if(sdkConfig?.projectId!==step.project||sdkConfig.appId!==id||
      !/^AIza[A-Za-z0-9_-]{35}$/.test(sdkConfig.apiKey??''))throw problem('sdk-config-unverified');
   const fields=['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'];
   return Object.fromEntries(fields.filter(key=>typeof sdkConfig[key]==='string').map(key=>[key,sdkConfig[key]]));
  }
 };
}

function durableWrite(file,value){
 const fd=fs.openSync(file,'wx',0o600);
 try{fs.writeFileSync(fd,JSON.stringify(value)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
 const dir=fs.openSync(path.dirname(file),'r');
 try{fs.fsyncSync(dir);}finally{fs.closeSync(dir);}
}

function fileJournal(planPath,saved,writable){
 const dir=planPath+'.attempts';
 if(writable){
  try{fs.mkdirSync(dir,{mode:0o700});}catch(error){if(error.code!=='EEXIST')throw error;}
 }
 if(fs.existsSync(dir)){
  const stat=fs.lstatSync(dir);
  if(!stat.isDirectory()||stat.mode&0o077)throw problem('journal-conflict');
 }
 const file=(step,phase)=>path.join(dir,saved.planHash+'-'+step.id+'-'+phase+'.json');
 function read(step,phase){
  const target=file(step,phase);
  if(!fs.existsSync(target))return null;
  const value=privateJSON(target);
  if(value?.planHash!==saved.planHash||value.step!==step.id||value.phase!==phase)throw problem('journal-conflict');
  return value.value;
 }
 function put(step,phase,value){
  try{durableWrite(file(step,phase),{planHash:saved.planHash,step:step.id,phase,value});}
  catch(error){
   if(error.code!=='EEXIST'||phase==='attempt'||canonical(read(step,phase))!==canonical(value))
    throw problem('journal-conflict');
  }
 }
 return {
  read(step){
   if(read(step,'attempt')!==true)return null;
   return {appId:read(step,'app'),operation:read(step,'operation'),confirmed:read(step,'confirmed')};
  },
  rejected:step=>read(step,'rejected'),
  attemptedAt:step=>fs.statSync(file(step,'attempt')).mtimeMs,
  reserve:step=>put(step,'attempt',true),
  pinApp:(step,id)=>put(step,'app',id),
  pinOperation:(step,name)=>put(step,'operation',name),
  confirm:(step,identity)=>put(step,'confirmed',identity),
  reject:(step,diagnostic)=>put(step,'rejected',diagnostic)
 };
}

async function main([action,dir,planPath,...args]){
 const expected=loadPlan(dir);
 if(action==='prepare'&&args.length===0){durableWrite(planPath,expected);return {status:'plan-prepared',planHash:expected.planHash};}
 const saved=privateJSON(planPath),scope=context(saved,expected);
 if(action==='review'&&!args.length)return {scope,plan:saved};
 if(action==='sign'&&args.length===4){
  const [confirmedHash,keyPath,pubPath,output]=args;
  if(confirmedHash!==saved.planHash)throw problem('plan-or-inventory-mismatch');
  const now=Date.now(),approval={...scope,id:randomBytes(16).toString('hex'),issuedAt:now,expiresAt:now+600000};
  approval.signature=sign(null,approvalBytes(approval),fs.readFileSync(keyPath)).toString('base64');
  verifyApproval(approval,{trustedKey:fs.readFileSync(pubPath),now,context:scope});
  durableWrite(output,approval);
  return {status:'approval-written',planHash:saved.planHash};
 }
 if(action==='status'&&!args.length||action==='apply'&&args.length===2){
  const auth=action==='apply'?{approval:privateJSON(args[0]),trustedKey:fs.readFileSync(args[1])}:{};
  return execute(saved,expected,{mode:action,...auth,ports:cliPorts(),
   journal:fileJournal(planPath,saved,action==='apply'),report:event=>console.error(JSON.stringify(event))});
 }
 throw problem('action-unverified');
}
if(require.main===module){
 main(process.argv.slice(2)).then(result=>{
  console.log(JSON.stringify(result,null,2));
  if(result.status==='bootstrap02-incomplete')process.exitCode=1;
 },error=>{
  console.error(JSON.stringify({status:'bootstrap02-stopped',code:safeCode(error),step:error.step,confirmed:error.confirmed}));
  process.exitCode=1;
 });
}
module.exports={prepare,context,execute,fileJournal,durableWrite,PROJECTS,LAUNCH,BASE};
