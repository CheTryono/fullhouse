'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const {digest,canonical,privateJSON}=require('../commercial/legal-publication.cjs');
const {verifyApproval}=require('../commercial/live/approval.cjs');

const project=value=>typeof value==='string'&&/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(value)&&
 !/(fullhouse|demo|staging|sandbox|test)/.test(value);
const COMMON=['iam.googleapis.com','cloudfunctions.googleapis.com','run.googleapis.com','cloudbuild.googleapis.com',
 'artifactregistry.googleapis.com','firestore.googleapis.com','firebase.googleapis.com',
 'firebaseappcheck.googleapis.com','identitytoolkit.googleapis.com','firebasehosting.googleapis.com'];
const FIN=[...COMMON,'secretmanager.googleapis.com','cloudscheduler.googleapis.com','monitoring.googleapis.com'];
const DATA=[...COMMON,'storage.googleapis.com'];
const ACCOUNT=['user','webhook','worker','publisher','scheduler'];
const SECRET=['CUSTOMER','CHECKOUT','READ','WEBHOOK','ENTITLEMENT'];
const format='aldante-bootstrap-v1';
function exactPair(ids){
 if(!project(ids?.finance)||!project(ids?.data)||ids.finance===ids.data)throw Error('Isolated projects required.');
}
function cli(args){
 return JSON.parse(execFileSync('gcloud',[...args,'--quiet','--format=json'],{
  encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024,stdio:['ignore','pipe','pipe']
 }).trim()||'null');
}
function inventory(ids,run=cli){
 exactPair(ids);
 const result={};
 for(const key of ['finance','data']){
  const id=ids[key],p=['--project='+id];
  const details=run(['projects','describe',id]);
  if(details?.projectId!==id||details.lifecycleState!=='ACTIVE'||!/^\d{6,20}$/.test(details.projectNumber))
   throw Error('Unexpected project metadata.');
  const apis=run(['services','list','--enabled',...p]).map(row=>row.config.name).sort();
  result[key]={id,number:details.projectNumber,apis,
   accounts:!apis.includes('iam.googleapis.com')?[]:run(['iam','service-accounts','list',...p]).map(({email,displayName,disabled})=>
    ({email,displayName:displayName??'',disabled:disabled===true})).sort((a,b)=>a.email.localeCompare(b.email)),
   secrets:key==='finance'&&apis.includes('secretmanager.googleapis.com')?run(['secrets','list',...p]).map(row=>({
    name:row.name.split('/').at(-1),label:row.labels?.['aldante-bootstrap']??null
   })).sort((a,b)=>a.name.localeCompare(b.name)):[]};
 }
 if(result.finance.number===result.data.number)throw Error('Project collision.');
 return result;
}
function plan(snapshot){
 exactPair({finance:snapshot?.finance?.id,data:snapshot?.data?.id});
 const steps=[];
 for(const key of ['finance','data']){
  const found=snapshot[key];
  if(typeof found.number!=='string'||!/^\d{6,20}$/.test(found.number))throw Error('Unverified project number.');
  for(const name of key==='finance'?FIN:DATA){
   steps.push({key,type:'api',name,already:found.apis.includes(name)});
  }
  for(const role of key==='finance'?ACCOUNT:['receiver']){
   const name='aldante-'+role;
   const match=found.accounts.find(item=>item.email===name+'@'+found.id+'.iam.gserviceaccount.com');
   if(match&&(match.disabled||match.displayName!=='Aldante commercial '+role))throw Error('Service account collision.');
   steps.push({key,type:'account',name,already:!!match});
  }
  if(key==='finance')for(const role of SECRET){
   const name='ALDANTE_'+role,match=found.secrets.find(item=>item.name===name);
   if(match&&match.label!=='individual-v1')throw Error('Secret collision.');
   steps.push({key,type:'secret',name,already:!!match});
  }
 }
 const body={format,snapshot,steps};
 return {...body,planHash:digest(canonical(body))};
}
function context(saved){
 const normalized=plan(saved.snapshot);
 if(canonical(normalized)!==canonical(saved))throw Error('Plan differs.');
 const identityHash=digest(canonical([saved.snapshot.finance.id,saved.snapshot.finance.number,saved.snapshot.data.id,saved.snapshot.data.number]));
 return {action:'aldante-bootstrap-apply',identityHash,releaseHash:saved.planHash,stateHash:digest(canonical(saved.snapshot)),
  commandHash:digest(canonical(saved.steps))};
}
function create(step,id,run){
 const p=['--project='+id];
 if(step.type==='api')return run(['services','enable',step.name,...p]);
 if(step.type==='account')return run(['iam','service-accounts','create',step.name,
  '--display-name=Aldante commercial '+step.name.slice(8),...p]);
 return run(['secrets','create',step.name,'--replication-policy=automatic','--labels=aldante-bootstrap=individual-v1',...p]);
}

function apply(saved,approval,trustedKey,{clock=Date.now,run=cli}={}){
 verifyApproval(approval,{trustedKey,now:clock(),context:context(saved)});
 const ids={finance:saved.snapshot.finance.id,data:saved.snapshot.data.id};
 let actual=plan(inventory(ids,run));
 function verifyObserved(){
  for(const key of ['finance','data'])if(actual.snapshot[key].number!==saved.snapshot[key].number)
   throw Error('Project number changed.');
  if(saved.steps.some((step,i)=>step.already&&!actual.steps[i].already))throw Error('Approved prerequisite disappeared.');
 }
 verifyObserved();
 for(const [i,step] of saved.steps.entries()){
  if(actual.steps[i].already)continue;
  if(clock()>=approval.expiresAt)throw Error('Authorization expired.');
  // No retry after an uncertain command. Re-run the same signed plan only
  // after inspection; deterministic identities and inventory fence duplicates.
  create(step,ids[step.key],run);
  actual=plan(inventory(ids,run));verifyObserved();
  if(!actual.steps[i].already)throw Error('Resource creation unconfirmed.');
 }
 return {status:'bootstrap-verified',steps:saved.steps.length,planHash:saved.planHash};
}
function main(args){
 const [command,...files]=args;
 if(command==='inventory'&&files.length===2)return inventory({finance:files[0],data:files[1]});
 if(command==='plan'&&files.length===1)return plan(privateJSON(files[0]));
 if(command==='review'&&files.length===1)return context(privateJSON(files[0]));
 if(command==='apply'&&files.length===3)return apply(privateJSON(files[0]),privateJSON(files[1]),fs.readFileSync(files[2],'utf8'));
 throw Error('Command or scope not recognized.');
}
if(require.main===module){
 try{console.log(JSON.stringify(main(process.argv.slice(2))));}
 catch{console.error('Aldante bootstrap stopped. Inspect the existing resources before resuming.');process.exitCode=1;}
}
module.exports={inventory,plan,context,apply};
