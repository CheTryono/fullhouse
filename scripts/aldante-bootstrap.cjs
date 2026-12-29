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
class BootstrapError extends Error{
 constructor(code,message,details={}){
  super(message);
  this.report={status:'bootstrap-stopped',code,...details};
 }
}
function category(error){
 const raw=String(error.stderr??error.message??'');
 if(/PERMISSION_DENIED|\b403\b|does not have permission|forbidden/i.test(raw))return 'permission-denied';
 if(/ALREADY_EXISTS|\b409\b|collision/i.test(raw))return 'resource-collision';
 return null;
}
function read(run,args){
 try{return run(args);}
 catch(error){throw new BootstrapError(category(error)??'query-failed','Resource query failed.');}
}
function list(type,id,run){
 const p='--project='+id;
 try{
  switch(type){
   case 'api':return read(run,['services','list','--enabled',p]).map(row=>row.config.name).sort();
   case 'account':return read(run,['iam','service-accounts','list',p]).map(({email,displayName,disabled})=>
    ({email,displayName:displayName??'',disabled:disabled===true})).sort((a,b)=>a.email.localeCompare(b.email));
   case 'secret':return read(run,['secrets','list',p]).map(row=>({
    name:row.name.split('/').at(-1),label:row.labels?.['aldante-bootstrap']??null
   })).sort((a,b)=>a.name.localeCompare(b.name));
  }
 }catch(error){
  if(error instanceof BootstrapError)throw error;
  throw new BootstrapError('query-failed','Resource query did not return the expected metadata.');
 }
}
function inventory(ids,run=cli){
 exactPair(ids);
 const result={};
 for(const key of ['finance','data']){
  const id=ids[key];
  const details=read(run,['projects','describe',id]);
  if(details?.projectId!==id||details.lifecycleState!=='ACTIVE'||!/^\d{6,20}$/.test(details.projectNumber))
   throw new BootstrapError('identity-mismatch','Unexpected project metadata.');
  const apis=list('api',id,run);
  result[key]={id,number:details.projectNumber,apis,
   accounts:apis.includes('iam.googleapis.com')?list('account',id,run):[],
   secrets:key==='finance'&&apis.includes('secretmanager.googleapis.com')?list('secret',id,run):[]};
 }
 if(result.finance.number===result.data.number)throw new BootstrapError('identity-mismatch','Project collision.');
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
   if(match&&(match.disabled||match.displayName!=='Aldante commercial '+role))throw new BootstrapError('resource-collision','Service account collision.');
   steps.push({key,type:'account',name,already:!!match});
  }
  if(key==='finance')for(const role of SECRET){
   const name='ALDANTE_'+role,match=found.secrets.find(item=>item.name===name);
   if(match&&match.label!=='individual-v1')throw new BootstrapError('resource-collision','Secret collision.');
   steps.push({key,type:'secret',name,already:!!match});
  }
 }
 const body={format,snapshot,steps};
 return {...body,planHash:digest(canonical(body))};
}
function context(saved){
 const normalized=plan(saved.snapshot);
 if(canonical(normalized)!==canonical(saved))throw new BootstrapError('plan-mismatch','Plan differs.');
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

function observed(saved,run,prior){
 context(saved);
 const ids={finance:saved.snapshot.finance.id,data:saved.snapshot.data.id};
 const snapshot=inventory(ids,run);
 if(Object.keys(ids).some(key=>snapshot[key].number!==saved.snapshot[key].number))
  throw new BootstrapError('identity-mismatch','Project number changed.');
 const current=plan(snapshot);
 if(saved.steps.some((step,i)=>(step.already||prior?.steps[i].already)&&!current.steps[i].already))
  throw new BootstrapError('prerequisite-disappeared','Approved prerequisite disappeared.');
 return current;
}
const result=(saved,actual)=>({
 status:actual.steps.every(step=>step.already)?'bootstrap-verified':'bootstrap-incomplete',
 steps:saved.steps.length,planHash:saved.planHash,
 confirmed:actual.steps.filter(step=>step.already).length,
 remaining:actual.steps.filter(step=>!step.already).map(({key,type,name})=>({key,type,name}))
});
const delays=[1000,2000,4000,8000];
const wait=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);
const lists={api:'apis',account:'accounts',secret:'secrets'};

function apply(saved,approval,trustedKey,{clock=Date.now,run=cli,sleep=wait,journal,report=()=>{}}={}){
 const scope=context(saved);
 if(Number.isSafeInteger(approval?.expiresAt)&&clock()>=approval.expiresAt)
  throw new BootstrapError('approval-expired','Authorization expired.');
 try{verifyApproval(approval,{trustedKey,now:clock(),context:scope});}
 catch{throw new BootstrapError('approval-invalid','Approval does not match the saved plan.');}
 let actual=observed(saved,run);
 for(const [i,step] of saved.steps.entries()){
  if(actual.steps[i].already)continue;
  const id=saved.snapshot[step.key].id;
  const details={planHash:saved.planHash,step:i+1,project:id,type:step.type,resource:step.name};
  let writeAttempted=false;
  try{
   // Previously recorded attempts can only be recovered through observation.
   const recovering=journal?.attempted(i);
   writeAttempted=!!recovering;
   if(!recovering){
    if(clock()>=approval.expiresAt)throw new BootstrapError('approval-expired','Authorization expired.');
    journal?.reserve(i);
    if(clock()>=approval.expiresAt)throw new BootstrapError('approval-expired','Authorization expired.');
    writeAttempted=true;
    try{create(step,id,run);}
    catch(error){
     throw new BootstrapError(category(error)??'write-uncertain','Uncertain provider response. Inspect before any retry.',
      {writeAttempted:true});
    }
   }
   actual=observed(saved,run,actual);
   let visible=actual.steps[i].already;
   for(const [attempt,delay] of delays.entries()){
    if(visible)break;
    report({status:'visibility-pending',...details,attempt:attempt+1});
    sleep(delay);
    const values=list(step.type,id,run);
    const view={...actual.snapshot,[step.key]:{...actual.snapshot[step.key],[lists[step.type]]:values}};
    if(plan(view).steps[i].already)visible=true;
   }
   if(!visible)throw new BootstrapError('visibility-unconfirmed','Resource creation unconfirmed.');
   if(!actual.steps[i].already)actual=observed(saved,run,actual);
   if(!actual.steps[i].already)throw new BootstrapError('visibility-unconfirmed','Resource creation unconfirmed.');
   report({status:recovering?'recovered':'confirmed',...details});
  }catch(error){
   throw new BootstrapError(error.report?.code??'journal-unverified',error instanceof BootstrapError?error.message:'Local journal unavailable.',
    {...details,confirmed:actual.steps.filter(item=>item.already).length,
     writeAttempted});
  }
 }
 return result(saved,actual);
}

function fileJournal(path,planHash){
 try{fs.mkdirSync(path,{mode:0o700});}catch(error){if(error.code!=='EEXIST')throw error;}
 const info=fs.lstatSync(path);
 if(!info.isDirectory()||(info.mode&0o077)!==0)throw new BootstrapError('journal-unverified','Use a private journal directory.');
 const file=index=>path+'/'+planHash+'-'+index;
 return {
  attempted:index=>fs.existsSync(file(index)),
  reserve(index){
   const fd=fs.openSync(file(index),'wx',0o600);
   try{fs.writeFileSync(fd,planHash+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
   const dir=fs.openSync(path,'r');
   try{fs.fsyncSync(dir);}finally{fs.closeSync(dir);}
  }
 };
}
function main(args){
 const [command,...files]=args;
 if(command==='inventory'&&files.length===2)return inventory({finance:files[0],data:files[1]});
 if(command==='plan'&&files.length===1)return plan(privateJSON(files[0]));
 if(command==='review'&&files.length===1)return context(privateJSON(files[0]));
 if(command==='status'&&files.length===1){
  const saved=privateJSON(files[0]);
  return result(saved,observed(saved,cli));
 }
 if(command==='apply'&&files.length===3){
  const [planPath,approvalPath,keyPath]=files;
  const saved=privateJSON(planPath);
  context(saved);
  return apply(saved,privateJSON(approvalPath),fs.readFileSync(keyPath,'utf8'),{
   journal:fileJournal(planPath+'.attempts',saved.planHash),report:event=>console.error(JSON.stringify(event))
  });
 }
 throw Error('Command or scope not recognized.');
}
if(require.main===module){
 try{
  const output=main(process.argv.slice(2));
  console.log(JSON.stringify(output));
  if(output.status==='bootstrap-incomplete')process.exitCode=1;
 }catch(error){
  console.error(JSON.stringify(error.report??{status:'bootstrap-stopped',code:'plan-or-approval-unverified'}));
  process.exitCode=1;
 }
}
module.exports={inventory,plan,context,apply};
