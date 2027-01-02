'use strict';

const {readPrivate,save}=require('./aldante-bootstrap03.cjs');

const resourceTypes=[
 ['firestore','firestore.googleapis.com','Database',/^projects\/(?:aldante-data|aldante-finance)\/databases\/\(default\)$/],
 ['object','storage.googleapis.com','Object',/^projects\/_\/buckets\/[a-z0-9.-]+\/objects\/[A-Za-z0-9_./-]+$/],
 ['bucket','storage.googleapis.com','Bucket',/^projects\/_\/buckets\/[a-z0-9.-]+$/],
 ['secret','secretmanager.googleapis.com','Secret',/^projects\/(?:aldante-data|aldante-finance)\/secrets\/[A-Z0-9_]+$/],
 ['repository','artifactregistry.googleapis.com','Repository',/^projects\/(?:aldante-data|aldante-finance)\/locations\/us-central1\/repositories\/[a-z0-9-]+$/],
 ['account','iam.googleapis.com','ServiceAccount',/^projects\/(?:aldante-data|aldante-finance)\/serviceAccounts\/[A-Za-z0-9.@-]+$/]
];

function packet(report,family,expected,receiveTime){
 if(report?.mode!=='representative'||!Array.isArray(report.observations)||
    !['GRANTED','DENIED'].includes(expected))throw Error('Invalid sample.');
 const definition=resourceTypes.find(([key])=>key===family);
 if(!definition)throw Error('Invalid family.');
 const [,service,kind,pattern]=definition;
 const candidates=report.observations.filter(row=>row.group!=='B'&&row.current==='UNKNOWN'&&row.expected===expected&&
   typeof row.resource==='string'&&row.resource.startsWith('//'+service+'/')&&pattern.test(row.resource.slice(service.length+3)));
 if(candidates.length!==1)throw Error('Expected one unresolved row.');
 const {resource:fullResourceName,principal,permission}=candidates[0];
 if(!/^[\w.!#$%&'*+/=?^`{|}~-]+@[\w.-]+$/.test(principal??'')||
    !/^[A-Za-z][A-Za-z0-9.]+$/.test(permission??''))throw Error('Invalid tuple.');
 const conditionContext={resource:{service,name:fullResourceName.slice(service.length+3),type:service+'/'+kind}};
 if(receiveTime!==undefined){
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(receiveTime)||
     !Number.isFinite(Date.parse(receiveTime))||new Date(receiveTime).toISOString()!==receiveTime)
   throw Error('Invalid receive time.');
  conditionContext.request={receiveTime};
 }
 return {accessTuple:{principal,fullResourceName,permission,conditionContext}};
}

function diagnose(result){
 const state=result?.overallAccessState;
 const decisions={CAN_ACCESS:'GRANTED',CANNOT_ACCESS:'DENIED'};
 const recognized=['CAN_ACCESS','CANNOT_ACCESS','UNKNOWN_INFO','UNKNOWN_CONDITIONAL','OVERALL_ACCESS_STATE_UNSPECIFIED'];
 const provider=new Set(),conditions=new Set();
 const pending=[[result,false]];
 while(pending.length){
  const [value,condition]=pending.pop();
  if(!value||typeof value!=='object')continue;
  for(const [key,item] of Object.entries(value)){
   if(key==='error'||key==='errors'){
    const target=condition?conditions:provider;
    for(const entry of Array.isArray(item)?item:[item]){
     if(entry&&typeof entry==='object')target.add(Number.isInteger(entry.code)&&entry.code>=1&&entry.code<=599
      ?entry.code:null);
    }
   }else if(item&&typeof item==='object')pending.push([item,condition||key==='conditionExplanation']);
  }
 }
 const kind=provider.size?'provider-error':conditions.size||state==='UNKNOWN_CONDITIONAL'?'condition-unevaluated':
  Object.hasOwn(decisions,state)?'conclusive':state==='UNKNOWN_INFO'?'insufficient-information':'unrecognized-response';
 return {kind,current:kind==='conclusive'?decisions[state]:'UNKNOWN',state:recognized.includes(state)?state:null,
  providerCodes:[...provider],conditionCodes:[...conditions]};
}

if(require.main===module){
 try{
  const [action,input,...args]=process.argv.slice(2);
  const data=JSON.parse(readPrivate(input));
  if(action==='prepare'&&(args.length===3||args.length===4)){
   const [family,expected,output,receiveTime]=args;
   save(output,packet(data,family,expected,receiveTime));
  }else if(action==='diagnose'&&!args.length)console.log(JSON.stringify(diagnose(data)));
  else throw Error();
 }catch{console.error('IAM v3: expediente o argumento no válido.');process.exitCode=1;}
}
module.exports={packet,diagnose};
