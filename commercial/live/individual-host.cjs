'use strict';
const {verifyRuntimeGrant,makeIndividualRuntime}=require('./individual-runtime.cjs');
const {closed}=require('./runtime.cjs');
const {createPublicKey,createPrivateKey}=require('node:crypto');
const {hash}=require('../../remote/contract.cjs');
const {identityLinkHandler,linkStore}=require('./identity-link.cjs');

const ENDPOINTS=Object.freeze({
 user:'aldanteBillingLiveV1',webhook:'aldanteBillingLiveWebhookV1',worker:'aldanteCommercialReconcileV1',
 publisher:'aldanteEntitlementPublisherV1',receiver:'aldanteEntitlementReceiverV1',storage:'aldantePlannerStorageV1'
});
const SECRETS=Object.freeze({user:['customer','checkout','read'],webhook:['webhook','read'],worker:['read'],
 publisher:['entitlement'],receiver:[],storage:[]});

function keyHash(key){
 return hash((typeof key==='string'?createPublicKey(key):key).export({format:'der',type:'spki'}));
}

function runtimePorts(){
 if(['GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_CLOUD_KEYFILE_JSON','GCLOUD_KEYFILE_JSON',
  'FIRESTORE_EMULATOR_HOST','FIREBASE_AUTH_EMULATOR_HOST','GCE_METADATA_HOST','GCE_METADATA_IP']
  .some(name=>process.env[name]))throw Error('Only workload identity is permitted.');
 const {GoogleAuth,OAuth2Client}=require('google-auth-library');
 const google=new GoogleAuth({scopes:['https://www.googleapis.com/auth/cloud-platform']});
 const oidc=new OAuth2Client();
 return {
  async metadata(key){
   const response=await fetch('http://metadata.google.internal/computeMetadata/v1/'+key,{
    headers:{'Metadata-Flavor':'Google'},redirect:'error',signal:AbortSignal.timeout(3000)});
   if(!response.ok||response.headers.get('metadata-flavor')!=='Google')throw Error('Metadata identity unverified.');
   return (await response.text()).trim();
  },
  async secret(ref){
   const client=await google.getClient();
   const result=await client.request({url:'https://secretmanager.googleapis.com/v1/'+ref+':access',timeout:5000});
   return result.data;
  },
  async verifyIdToken(idToken,audience){
   return (await oidc.verifyIdToken({idToken,audience})).getPayload();
  },
  async getIdToken(audience){
   const client=await google.getIdTokenClient(audience);
   return client.idTokenProvider.fetchIdToken(audience);
  },
  async workflowRequest(method,url,data){
   const client=await google.getClient();
   return (await client.request({method,url,data,timeout:5000,retry:false})).data;
  },
  proof(project){
   const {initializeApp}=require('firebase-admin/app');
   const app=initializeApp({projectId:project},'aldante-proof-'+project);
   return {auth:require('firebase-admin/auth').getAuth(app),appCheck:require('firebase-admin/app-check').getAppCheck(app)};
  },
  firebase(project,role,bucketName){
   const {initializeApp}=require('firebase-admin/app');
   const {getFirestore}=require('firebase-admin/firestore');
   const app=initializeApp({projectId:project},'aldante-'+role);
   const services={db:getFirestore(app)};
   if(['user','storage'].includes(role)){
    services.auth=require('firebase-admin/auth').getAuth(app);
    services.appCheck=require('firebase-admin/app-check').getAppCheck(app);
   }
   if(role==='storage'){
    services.bucket=require('firebase-admin/storage').getStorage(app).bucket(bucketName);
    services.now=require('firebase-admin/firestore').Timestamp.now;
   }
   return services;
  }
 };
}

function roleHandler(bundle,{loadPorts=runtimePorts,clock=Date.now}={}){
 const deny=closed().user;
 if(!bundle)return deny;
 const {manifest,role,approval,trustedKey,publicKey}=bundle;
 if(!Object.hasOwn(ENDPOINTS,role)||keyHash(publicKey)!==manifest.transport.signingKeyHash)
  throw Error('Role or approved publication key differs.');
 let start;
 async function initialize(){
  const ports=loadPorts();
  const [project,number,account]=await Promise.all([
   ports.metadata('project/project-id'),ports.metadata('project/numeric-project-id'),
   ports.metadata('instance/service-accounts/default/email')
  ]);
  if(project!==(['receiver','storage'].includes(role)?manifest.dataProject:manifest.financial.projectId)||
     !/^\d{6,20}$/.test(number)||account!==manifest.accounts[role])throw Error('Runtime identity differs.');
  const keys=Object.fromEntries(await Promise.all(SECRETS[role].map(async name=>{
   const version=manifest.secretVersions[name];
   const result=await ports.secret(version);
   const data=result?.payload?.data;
   if(![version,version.replace('projects/'+project+'/','projects/'+number+'/')].includes(result?.name)||
      typeof data!=='string'||data.length>65536||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error('Secret version differs.');
   return [name,{version,value:Buffer.from(data,'base64').toString('utf8')}];
  })));
  if(role==='publisher'&&keyHash(createPublicKey(createPrivateKey(keys.entitlement.value)))!==manifest.transport.signingKeyHash)
   throw Error('Mounted signing key does not match approved public key.');
  const unified=manifest.identityAuthority==='data-v1';
  if(unified&&number!==(project===manifest.dataProject?'540357680294':'159565677119'))
   throw Error('Runtime project number differs.');
  const firebase=ports.firebase(project,role,manifest.storage?.bucket);
  if(unified&&role==='user')Object.assign(firebase,ports.proof(manifest.dataProject));
  if(role==='storage'){
   const [metadata]=await firebase.bucket.getMetadata();
   if(metadata.name!==manifest.storage.bucket||String(metadata.projectNumber)!==number)
    throw Error('Bucket does not belong to the observed Data project.');
   return require('./data-storage.cjs').storageHandler({manifest,...firebase,publicKey});
  }
  const runtime=makeIndividualRuntime({manifest,role,approval,trustedKey,publicKey,clock,enabled:true,
   observedProject:project,observedAccount:account,keys,...firebase,
   verifyIdToken:ports.verifyIdToken,getIdToken:ports.getIdToken,workflowRequest:ports.workflowRequest,
   report:counts=>console.info(JSON.stringify({event:'aldante-commercial-job',role,...counts}))});
  if(unified||!manifest.transport.dataAppId||!['user','receiver'].includes(role))return runtime;
  const side=role==='receiver'?'data':'finance';
  const link=identityLinkHandler({manifest,side,clock,store:linkStore(firebase.db,side),
   ports:{finance:ports.proof(manifest.financial.projectId),data:ports.proof(manifest.dataProject)}});
  return (req,res)=>req.path==='/identity'?link(req,res):runtime(req,res);
 }
 return async(req,res)=>{
  let run;
  try{
   verifyRuntimeGrant(manifest,role,approval,trustedKey,clock());
   start??=initialize().catch(error=>{start=undefined;throw error;});
   run=await start;
   if(clock()>=approval.expiresAt)return deny(req,res);
  }catch{return deny(req,res);}
  return run(req,res);
 };
}
module.exports={ENDPOINTS,roleHandler,keyHash};
