'use strict';
const {hash}=require('../../remote/contract.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {noticeId,isTimelyDelivery}=require('./renewal.cjs');
const {verifyApproval}=require('./approval.cjs');

const ARCHITECTURE=Object.freeze({behavior:'keep_as_draft',resumesAt:null,liveExecutionAuthorized:false});
const digest=value=>hash(JSON.stringify(value));
const id=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(value);

function scopeFor(config,input){
 const {uid,customerId,subscriptionId,invoiceId,periodStart,periodEnd}=input??{};
 if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||
    !id(customerId,'cus')||!id(subscriptionId,'sub')||!id(invoiceId,'in')||!id(config.priceId,'price')||
    ![periodStart,periodEnd].every(t=>Number.isSafeInteger(t)&&t>0&&t<=8640000000000000&&t%1000===0)||
    periodEnd<=periodStart)throw Error('Invalid renewal scope.');
 return {binding:stripeBinding(config,uid),projectId:config.projectId,accountId:config.accountId,priceId:config.priceId,
  customerId,subscriptionId,invoiceId,periodStart,periodEnd};
}

function classify(scope,row){
 if(!row||Object.keys(scope).some(key=>row[key]!==scope[key])||row.protected!==true||
    typeof row.cancelled!=='boolean'||row.amount!==9900||row.currency!=='mxn'||row.autoAdvance!==false||row.scheduledAt!==null||
    row.nextAttemptAt!==null)throw Error('Renewal protection or identity unverified.');
 const intent=row.intent;
 if(row.status==='draft'&&row.attempted===false&&row.attemptCount===0&&intent===null)return 'draft';
 if(row.status==='open'&&row.attempted===false&&row.attemptCount===0&&intent?.status==='requires_confirmation'&&
    id(intent.id,'pi')&&intent.charge===null&&intent.received===0)return 'prepared';
 if(row.status==='paid'&&intent?.status==='succeeded'&&id(intent.id,'pi')&&intent.received===9900&&
    id(intent.charge,'ch')&&intent.chargeVerified===true)return 'paid';
 throw Error('Invoice requires independent reconciliation.');
}

function operationId(scope){
 return digest(['protected-renewal-v1',scope.projectId,scope.accountId,scope.binding,scope.subscriptionId,scope.periodStart]);
}

function createRenewalMotor({store,config,provider,authority,clock=Date.now,executionAccepted=false}){
 async function localState(tx,scope){
  const account=await tx.get('accounts',scope.binding);
  const consent=await tx.get('renewalConsents',scope.binding);
  const veto=await tx.get('renewalVeto',scope.binding);
  const cancellation=await tx.get('cancellations',scope.binding);
  const blocked=await tx.get('pending',scope.binding);
  const control=await tx.get('control','active');
  const notice=await tx.get('notices',noticeId(scope.binding,scope.periodStart));
  if(account?.customerId!==scope.customerId||control?.protectedRenewals!==true||veto||cancellation||blocked||
     consent?.active!==true||consent.subscriptionId!==scope.subscriptionId||consent.priceId!==scope.priceId||
     typeof consent.legalHash!=='string'||!/^[a-f0-9]{64}$/.test(consent.legalHash)||consent.legalHash!==control.legalHash||
     !Number.isSafeInteger(consent.acceptedAt)||consent.acceptedAt<=0||consent.acceptedAt>=scope.periodStart||
     notice?.renewalAt!==scope.periodStart||!isTimelyDelivery(notice))throw Error('Renewal consent, delivery or cancellation requires review.');
  return digest([consent.legalHash,consent.acceptedAt,notice.id,notice.revision,notice.deliveredAt]);
 }
 function requireWindow(scope){
  const now=clock();
  // No retroactive catch-up. This candidate window needs operator acceptance.
  if(!Number.isSafeInteger(now)||now<scope.periodStart||now-scope.periodStart>600000)throw Error('Outside renewal operation window.');
  return now;
 }
 function command(scope,phase,intent){
  const operation=operationId(scope);
  return {operation,key:operation+'_'+phase,commandHash:digest([operation,phase,
   scope.customerId,scope.subscriptionId,scope.invoiceId,scope.priceId,scope.periodStart,scope.periodEnd,intent,9900,'mxn'])};
 }
 async function examine(input,phase){
  if(!['finalize','pay'].includes(phase))throw Error('Unknown renewal phase.');
  const scope=scopeFor(config,input);
  requireWindow(scope);
  const observed=await provider.observe(scope);
  const kind=classify(scope,observed);
  if(observed.cancelled||kind!==(phase==='finalize'?'draft':'prepared'))throw Error('Unexpected invoice phase.');
  const intent=observed.intent?.id??null;
  const fields=command(scope,phase,intent);
  return store.transaction(async tx=>{
   const gate=await localState(tx,scope);
   const previous=await tx.get('protectedRenewals',fields.operation);
   if(phase==='finalize'?previous:previous?.status!=='prepared'||previous.invoiceId!==scope.invoiceId||previous.intent!==intent)
    throw Error('Prior renewal phase requires reconciliation.');
   return {...fields,phase,intent,stateHash:digest([gate,observed.status,observed.attemptCount,intent])};
  });
 }
 async function execute(input,phase,approval){
  if(executionAccepted!==true)throw Error('Provider execution not accepted.');
  const scope=scopeFor(config,input);
  const offer=await examine(input,phase);
  const verified=()=>verifyApproval(approval,{trustedKey:authority.trustedKey,now:requireWindow(scope),context:{
   action:'protected-renewal-'+phase,identityHash:authority.identityHash,releaseHash:authority.releaseHash,
   commandHash:offer.commandHash,stateHash:offer.stateHash}});
  const expectedStatus=phase==='finalize'?'draft':'open';
  await store.transaction(async tx=>{
   const gate=await localState(tx,scope);
   const previous=await tx.get('protectedRenewals',offer.operation);
   const receipt=verified();
   const used=await tx.get('approvals',receipt);
   if(used||digest([gate,expectedStatus,0,offer.intent])!==offer.stateHash||
      (phase==='finalize'?!!previous:previous?.status!=='prepared'||previous.invoiceId!==scope.invoiceId||previous.intent!==offer.intent))
    throw Error('Renewal authorization superseded.');
   tx.put('approvals',receipt,{action:'protected-renewal-'+phase,stateHash:offer.stateHash,at:clock()});
   tx.put('protectedRenewals',offer.operation,{invoiceId:scope.invoiceId,scope,status:phase+'-pending',
    intent:offer.intent,stateHash:offer.stateHash,key:offer.key,at:clock()});
  });
  const observed=await provider.observe(scope);
  if(observed.cancelled||classify(scope,observed)!==(phase==='finalize'?'draft':'prepared')||
    (observed.intent?.id??null)!==offer.intent)throw Error('Provider state changed before effect.');
  await store.transaction(async tx=>{
   const gate=await localState(tx,scope);
   const record=await tx.get('protectedRenewals',offer.operation);
   if(record?.key!==offer.key||record.status!==phase+'-pending'||digest([gate,expectedStatus,0,offer.intent])!==offer.stateHash)
    throw Error('Renewal blocked before effect.');
   verified();
  });
  // A remote cancellation can still race after this last read. Do not retry
  // an effect from a pending record, even if the observation is unchanged.
  await provider[phase](scope,offer.key,offer.intent);
  return recover(input);
 }
 async function recover(input){
  const scope=scopeFor(config,input),operation=operationId(scope);
  const before=await store.get('protectedRenewals',operation);
  if(before?.invoiceId!==scope.invoiceId||Object.keys(scope).some(key=>before.scope?.[key]!==scope[key]))throw Error('No matching renewal record.');
  if(['prepared','paid'].includes(before.status))return before;
  const row=await provider.observe(scope);
  const kind=classify(scope,row);
  if((before.status==='finalize-pending'&&kind!=='prepared')||
     (before.status==='pay-pending'&&(kind!=='paid'||row.intent?.id!==before.intent))||
     !['finalize-pending','pay-pending'].includes(before.status))throw Error('Renewal result uncertain. Keep original reservation.');
  return store.transaction(async tx=>{
   const account=await tx.get('accounts',scope.binding);
   const current=await tx.get('protectedRenewals',operation);
   if(account?.customerId!==scope.customerId||current?.invoiceId!==scope.invoiceId)throw Error('Renewal receipt changed.');
   if(current.status===kind&&current.key===before.key)return current;
   if(current.key!==before.key||current.status!==before.status)throw Error('Renewal observation superseded.');
   const next={...current,status:kind,intent:row.intent.id,charge:row.intent.charge,
    observedAt:clock(),cancelledAtReadback:row.cancelled};
   tx.put('protectedRenewals',operation,next);
   return next;
  });
 }
 return {examine,execute,recover};
}
module.exports={ARCHITECTURE,scopeFor,classify,operationId,createRenewalMotor};
