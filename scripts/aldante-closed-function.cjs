'use strict';

const {buildContract,readPrivate,save}=require('./aldante-bootstrap03.cjs');

const targets={
 storage:['aldante-data','aldante-planner-storage-v1','aldantePlannerStorageV1'],
 user:['aldante-finance','aldante-billing-live-v1','aldanteBillingLiveV1'],
 webhook:['aldante-finance','aldante-billing-live-webhook-v1','aldanteBillingLiveWebhookV1'],
 worker:['aldante-finance','aldante-commercial-reconcile-v1','aldanteCommercialReconcileV1'],
 publisher:['aldante-finance','aldante-entitlement-publisher-v1','aldanteEntitlementPublisherV1'],
 receiver:['aldante-data','aldante-entitlement-receiver-v1','aldanteEntitlementReceiverV1']
};

function closedFunction(role,source,sha256){
 if(!Object.hasOwn(targets,role)||!(/^[a-f0-9]{64}$/).test(sha256))throw Error('Invalid closed target or SHA-256.');
 const [project,functionId,entryPoint]=targets[role];
 if(!source||source.bucket!==project+'-build-source'||source.object!=='closed/'+sha256+'.zip'||
    source.dedicatedRepository!=='aldante-functions'||!(/^[1-9][0-9]{0,23}$/).test(source.generation??''))
  throw Error('Invalid dedicated source.');
 const {location,buildConfig}=buildContract(project,source);
 return {
  deploymentAuthorized:false,
  sha256,
  functionId,
  request:{
   name:`projects/${project}/locations/${location}/functions/${functionId}`,
   environment:'GEN_2',
   buildConfig:{...buildConfig,runtime:'nodejs22',entryPoint,environmentVariables:{}},
   serviceConfig:{
    serviceAccountEmail:`aldante-${role}@${project}.iam.gserviceaccount.com`,
    ingressSettings:'ALLOW_INTERNAL_ONLY',
    minInstanceCount:0,maxInstanceCount:1,maxInstanceRequestConcurrency:1,
    availableMemory:'256M',timeoutSeconds:30,environmentVariables:{},
    secretEnvironmentVariables:[],secretVolumes:[]
   }
  }
 };
}

if(require.main===module){
 const [role,source,sha256,output,...rest]=process.argv.slice(2);
 try{
  if(!output||rest.length)throw Error();
  save(output,closedFunction(role,JSON.parse(readPrivate(source)),sha256));
 }catch{
  console.error('closed-function-contract-rejected');
  process.exitCode=1;
 }
}

module.exports={closedFunction};
