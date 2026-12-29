'use strict';

const {execFileSync}=require('node:child_process');
const projects=[['aldante-data','540357680294',300],['aldante-finance','159565677119',200]];
const regions=['us-central1','northamerica-south1'];

function read(tool,args){
 try{
  return {status:'observed',value:JSON.parse(execFileSync(tool,args,{
   encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']
  }))};
 }catch(error){
  const message=String(error.stderr??'');
  return {status:/\b(?:403|PERMISSION_DENIED)\b/i.test(message)?'access-unverified':'unverified'};
 }
}

function budgetMatches(list,number,mxn){
 if(!Array.isArray(list))return 0;
 return list.filter(b=>{
  const filter=b.budgetFilter,amount=b.amount?.specifiedAmount;
  const thresholds=b.thresholdRules?.map(rule=>[
   Number(rule.thresholdPercent),rule.spendBasis??'CURRENT_SPEND'
  ]).sort((a,b)=>a[0]-b[0]);
  return filter?.projects?.length===1&&filter.projects[0]==='projects/'+number&&
   filter.calendarPeriod==='MONTH'&&!filter.customPeriod&&!filter.services?.length&&!Object.keys(filter.labels??{}).length&&
   !filter.subaccounts?.length&&amount?.currencyCode==='MXN'&&String(amount.units)===String(mxn)&&
   Number(amount.nanos??0)===0&&JSON.stringify(thresholds)===JSON.stringify([[0.5,'CURRENT_SPEND'],[0.8,'CURRENT_SPEND'],[1,'CURRENT_SPEND']]);
 }).length;
}

function inventory(run=read){
 return projects.map(([project,number,mxn])=>{
  const cloud=(...args)=>run('gcloud',[...args,'--project='+project,'--quiet','--format=json']);
  const identity=cloud('projects','describe',project);
  if(identity.status!=='observed'||identity.value?.projectId!==project||
     String(identity.value?.projectNumber)!==number||identity.value?.lifecycleState!=='ACTIVE'){
   return {project,status:'identity-unverified',identity};
  }
  const billing=cloud('billing','projects','describe',project);
  const account=/^billingAccounts\/([A-Z0-9-]+)$/.exec(billing.value?.billingAccountName??'')?.[1];
  const budgets=billing.status==='observed'&&billing.value?.billingEnabled===true&&account?
   cloud('billing','budgets','list','--billing-account='+account):{status:'unverified'};
  return {project,number,status:'inventory-collected',billing,
   budget:{expectedMXN:mxn,status:budgets.status,
    ...(budgets.status==='observed'?{exactMatches:budgetMatches(budgets.value,number,mxn)}:{}),
    notificationDelivery:'manual-verification-required'},
   apis:cloud('services','list','--enabled'),
   apps:run('firebase',['apps:list','--project',project,'--json']),
   databases:cloud('firestore','databases','list'),
   buckets:cloud('storage','buckets','list'),
   hosting:run('firebase',['hosting:sites:list','--project',project,'--json']),
   functions:cloud('functions','list'),
   secrets:cloud('secrets','list'),
   scheduler:Object.fromEntries(regions.map(region=>[region,cloud('scheduler','jobs','list','--location='+region)])),
   accounts:cloud('iam','service-accounts','list'),iam:cloud('projects','get-iam-policy',project),
   consoleReview:['Authentication providers and authorized domains','App Check provider, app, metrics and enforcement',
    'effective IAM, bucket policy and service invokers','budget notification channels and scheduler outside queried regions']};
 });
}

if(require.main===module){
 if(process.argv.length!==2){console.error('El inventario solo admite los dos proyectos comerciales fijados.');process.exitCode=2;}
 else console.log(JSON.stringify(inventory(),null,2));
}
module.exports={inventory,budgetMatches};
