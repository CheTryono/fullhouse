'use strict';

const {hash}=require('../../remote/contract.cjs');
const {createPrivateKey}=require('node:crypto');
const {verifyApproval}=require('./approval.cjs');
const {validateManifest}=require('./individual-config.cjs');
const {firestoreStore,createService}=require('./service.cjs');
const {handlers,closed}=require('./runtime.cjs');
const {commercialPurchase}=require('./commercial-purchase.cjs');
const {purchaseEvents}=require('./purchase-events.cjs');
const {purchaseCustomers}=require('./purchase-customer.cjs');
const {createCommercialInitialReader,createCommercialInitialStripe,createCommercialCustomerProvider}=require('./initial-stripe.cjs');
const {dataEntitlements}=require('./entitlement.cjs');
const {publishTo}=require('./entitlement-pubsub.cjs');
const {entitlementReceiver,entitlementDelivery,confirmationReceiver,authorizedOIDC}=require('./entitlement-transport.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {commercialDrain}=require('./commercial-drain.cjs');

function initializationContext(manifest,role){
 const checked=validateManifest(manifest);
 if(!Object.hasOwn(manifest.accounts,role))throw Error('Unknown individual runtime role.');
 return {action:'individual-runtime-'+role,identityHash:checked.identityHash,releaseHash:manifest.releaseHash,
  stateHash:checked.manifestHash,commandHash:hash(JSON.stringify([role,manifest.accounts[role]]))};
}

const ROLE_LEASE_MS=30*86400000;
function verifyRuntimeGrant(manifest,role,approval,trustedKey,now){
 return verifyApproval(approval,{trustedKey,now,context:initializationContext(manifest,role)},ROLE_LEASE_MS);
}

function schedulerEndpoint({audience,caller,verifyIdToken,clock,run}){
 return async (req,res)=>{
  res.set('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({error:'METHOD'});
  if(!await authorizedOIDC(req,{audience,caller,verifyIdToken,clock}))
   return res.status(401).json({error:'UNAUTHORIZED_SCHEDULER'});
  try{return res.status(200).json(await run());}
  catch{return res.status(503).json({error:'COMMERCIAL_JOB_CLOSED_OR_UNCONFIRMED'});}
 };
}

// The deployed entry does not call this factory. Trusted runtime identity and
// key come from the independently approved host, never from an HTTP request.
function makeIndividualRuntime(options={}){
 if(options.enabled!==true)return closed().user;
 const {manifest,role,observedProject,observedAccount,trustedKey,approval,db,auth,appCheck,
  keys={},Stripe,verifyIdToken,getIdToken,pubsubRequest,publicKey,fetcher,clock=Date.now,report}=options;
 const context=initializationContext(manifest,role);
 const config=manifest.financial,transport=manifest.transport;
 if(observedProject!==(role==='receiver'?manifest.dataProject:config.projectId)||
    observedAccount!==manifest.accounts[role])throw Error('Unexpected deployment identity.');
 verifyRuntimeGrant(manifest,role,approval,trustedKey,clock());
 function secret(name){
  const entry=keys[name];
  if(entry?.version!==manifest.secretVersions[name]||typeof entry.value!=='string'||!entry.value)
   throw Error('Missing pinned secret at approved version.');
  return entry.value;
 }
 const scope={financeProject:config.projectId,dataProject:manifest.dataProject,release:manifest.releaseHash,...(manifest.identityAuthority==='data-v1'?{unifiedAccount:manifest.financial.accountId}:{})};
 const push=transport.pubsub;
 if(push&&['receiver','publisher'].includes(role)&&typeof pubsubRequest!=='function')throw Error('Missing Pub/Sub transport.');
 const publish=push?publishTo(pubsubRequest):undefined;
 if(role==='receiver'){
  const entitlements=dataEntitlements({db,scope,trustedKey:publicKey});
  return entitlementReceiver({audience:transport.audience,caller:push?.projectionSubject??transport.publisherSubject,
   verifyIdToken,entitlements,publish,enabled:true,clock});
 }

 const store=firestoreStore(db);
 if(role==='publisher'){
  const deliver=entitlementDelivery({store,config,scope,privateKey:createPrivateKey(secret('entitlement')),url:transport.audience,
   getIdToken,fetcher,publish,clock,enabled:true});
  const scheduled=schedulerEndpoint({audience:transport.publisherJobAudience,caller:transport.schedulerSubject,verifyIdToken,clock,run:async ()=>{
   const control=await store.get('control','active');
   if(control?.entitlementDeliveryEnabled!==true)throw Error('Projection delivery closed.');
   const deliveries=push?await store.pendingEntitlementPublishes(5):(await store.pendingCommercialWork(5)).deliveries;
   const counts=push?{queued:0,pending:0}:{delivered:0,pending:0};
   for(const uid of deliveries){
    try{if(await deliver(uid))counts[push?'queued':'delivered']++;}
    catch{counts.pending++;}
   }
   report?.(counts);
   return counts;
  }});
  if(!push)return scheduled;
  const confirm=confirmationReceiver({audience:transport.publisherJobAudience,caller:push.confirmationSubject,
   verifyIdToken,store,scope,config,clock});
  return (req,res)=>req.path==='/entitlement-ack'?confirm(req,res):scheduled(req,res);
 }

 const authority={identityHash:context.identityHash,releaseHash:manifest.releaseHash,dataProject:manifest.dataProject,trustedKey};
 const reader=createCommercialInitialReader({config,readKey:secret('read'),Stripe});
 const service=createService({config,store,provider:{},clock});
 const user=role==='user';
 if(user&&new Set([secret('customer'),secret('checkout'),secret('read')]).size!==3)throw Error('Distinct Stripe credentials required.');
 const purchase=commercialPurchase({config,store,authority,clock,executionAccepted:true,
  legalHash:manifest.legalHash,
  provider:user?createCommercialInitialStripe({config,checkoutKey:secret('checkout'),readKey:secret('read'),Stripe}):reader,
  customers:user?purchaseCustomers({config,store,clock,executionAccepted:true,authority,legalHash:manifest.legalHash,
   provider:createCommercialCustomerProvider({config,secretKey:secret('customer'),Stripe})}):undefined});
 if(role==='worker'){
  const drain=commercialDrain({store,purchase,enabled:true});
  return schedulerEndpoint({audience:transport.schedulerAudience,caller:transport.schedulerSubject,verifyIdToken,clock,run:async ()=>{
   if((await store.get('control','active'))?.commercialDrainEnabled!==true)throw Error('Commercial drain closed.');
   const counts=await drain(5);
   const result={...counts,...await store.pendingPurchaseSummary({now:clock()})};
   report?.(result);
   return result;
  }});
 }
 if(role==='webhook')return handlers({config,project:observedProject,service,clock,webhookSecret:secret('webhook'),
  initialEvents:purchaseEvents({store,config,purchase,clock})}).webhook;
 const guardedPurchase={async command(uid,action,data){
  if(manifest.fiscalMode==='pending'&&['initial-reserve','initial-open'].includes(action))
   throw Error('Fiscal policy still pending.');
  return purchase.command(uid,action,data);
 }};
 return handlers({config,project:observedProject,service,clock,initialPurchase:guardedPurchase,
  ...(scope.unifiedAccount?{identityAuthority:{project:manifest.dataProject,appId:transport.dataAppId,authorize:async uid=>{
   const [reverse,forward]=await db.getAll(db.doc('aldanteLiveV1_entitlementLinkSubjects/'+uid),
    db.doc('aldanteLiveV1_entitlementLinks/'+stripeBinding(config,uid)));
   if(reverse.exists||forward.exists)throw Error('Existing financial identity requires explicit continuity review.');
  }}}:{}),
  verifyAuth:(token,revoked)=>auth.verifyIdToken(token,revoked),verifyAppCheck:token=>appCheck.verifyToken(token)}).user;
}
module.exports={initializationContext,verifyRuntimeGrant,makeIndividualRuntime};
