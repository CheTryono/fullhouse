'use strict';
const {checkoutId}=require('./checkout-contract.cjs');
const {hash}=require('../../remote/contract.cjs');
const {preparedBinding}=require('./first01-scope.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {verifyApproval}=require('./approval.cjs');

const ARCHITECTURE=Object.freeze({firstCheckoutMode:'payment',autonomousSubscription:false,externalAccepted:false});
const digest=value=>hash(JSON.stringify(value));
const id=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(value);
const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value);
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);

function scopeFor(config,uid,input){
 if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||!uuid(input?.id)||
    !id(input.customerId,'cus')||!id(config.oneTimePriceId,'price')||config.oneTimePriceId===config.priceId||
    !id(config.productId,'prod')||!hex(input.legalHash)||typeof input.saveForRenewal!=='boolean'||
    ![input.fromMs,input.untilMs].every(n=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000)||
    input.untilMs<=input.fromMs||input.saveForRenewal&&!hex(input.renewalConsentHash)||
    !input.saveForRenewal&&input.renewalConsentHash!=null)throw Error('Invalid first-period authorization.');
 const binding=preparedBinding(config,uid,input.customerId)??stripeBinding(config,uid);
 return {operation:digest(['initial-checkout-v1',binding,input.id]),binding,projectId:config.projectId,
  accountId:config.accountId,customerId:input.customerId,productId:config.productId,priceId:config.oneTimePriceId,
  legalHash:input.legalHash,saveForRenewal:input.saveForRenewal,renewalConsentHash:input.renewalConsentHash??null,
  fromMs:input.fromMs,untilMs:input.untilMs};
}
const commandHash=scope=>digest([scope.operation,scope.binding,scope.projectId,scope.accountId,scope.customerId,scope.productId,
 scope.priceId,scope.legalHash,scope.saveForRenewal,scope.renewalConsentHash,scope.fromMs,scope.untilMs,9900,'mxn']);
const decisionHash=(control,acceptance)=>digest([
 control?.privateAcceptance===true,control?.publicOpening===true,control?.admissions===true,control?.checkout===true,
 control?.legalHash??null,control?.renewalConsentHash??null,acceptance?.receipt??null
]);

function createInitialCheckout({config,store,provider,authority,clock=Date.now,executionAccepted=false}){
 const commercial=config.mode==='live';
 const lookup=uid=>preparedBinding(config,uid)??stripeBinding(config,uid);
 async function prepare(uid,input,approval){
  const scope=scopeFor(config,uid,input);
  if(commercial&&scope.saveForRenewal)throw Error('Commercial card retention is closed.');
  const {binding}=scope;
  return store.transaction(async tx=>{
   const control=await tx.get('control','active');
   const acceptance=await tx.get('acceptance','private');
   const member=await tx.get('members',binding);
   const prior=await tx.get('initialPurchases',binding);
   const legacy=await tx.get('privatePurchases',binding);
   const account=await tx.get('accounts',binding);
   const checkout=await tx.get('checkout',binding);
   const pending=await tx.get('pending',binding);
   const veto=await tx.get('renewalVeto',binding);
   const stateHash=decisionHash(control,acceptance);
   const receipt=verifyApproval(approval,{trustedKey:authority.trustedKey,now:clock(),context:{
    action:'initial-checkout-one-period',identityHash:authority.identityHash,releaseHash:authority.releaseHash,
    commandHash:commandHash(scope),stateHash}});
   const used=await tx.get('approvals',receipt);
   if(!eligible(control,member,scope)||acceptance?.identityHash!==authority.identityHash||
      acceptance?.releaseHash!==authority.releaseHash||used||prior||legacy||account||checkout||pending||veto||
      scope.untilMs<=clock())throw Error('First purchase approval unavailable.');
   if(commercial)tx.put('initialOperationIndex',scope.operation,{uid,customerId:scope.customerId});
   tx.put('approvals',receipt,{action:'initial-checkout-one-period',at:clock(),stateHash});
   tx.put('initialPurchases',binding,{scope,status:'approved',expiresAt:approval.expiresAt,stateHash,...(commercial?{approvedId:input.id}:{})});
   return scope.operation;
  });
 }
 async function approveOrderPolicy(policy,approval){
  if(!commercial||!hex(policy?.legalHash)||policy.priceId!==config.oneTimePriceId||
     policy.amount!==9900||policy.currency!=='mxn'||!Number.isSafeInteger(policy.expiresAt)||
     policy.expiresAt<=clock()||policy.expiresAt>clock()+86400000||
     policy.periodRule!=='paid-at-civil-month-proposal')throw Error('Order policy outside reviewed scope.');
  return store.transaction(async tx=>{
   const current=await tx.get('initialOrderPolicy','active');
   const receipt=verifyApproval(approval,{trustedKey:authority.trustedKey,now:clock(),context:{
    action:'authorize-autonomous-one-period',identityHash:authority.identityHash,releaseHash:authority.releaseHash,
    stateHash:digest(current),commandHash:digest([config.projectId,config.accountId,policy.priceId,
     policy.legalHash,policy.amount,policy.currency,policy.expiresAt,policy.periodRule])}});
   if(await tx.get('approvals',receipt))throw Error('Order policy approval already consumed.');
   tx.put('approvals',receipt,{action:'authorize-autonomous-one-period',at:clock()});
   tx.put('initialOrderPolicy','active',{priceId:policy.priceId,legalHash:policy.legalHash,amount:9900,currency:'mxn',
    expiresAt:policy.expiresAt,periodRule:policy.periodRule,receipt,enabled:true,
    identityHash:authority.identityHash,releaseHash:authority.releaseHash});
   return receipt;
  });
 }
 async function prepareFromPolicy(uid,input){
  if(!commercial||executionAccepted!==true)throw Error('Autonomous orders are closed.');
  const {id:requestId,accepted,legalHash}=input??{};
  if(accepted!==true||!uuid(requestId)||!hex(legalHash))throw Error('Missing individual payment consent.');
  return store.transaction(async tx=>{
   const now=clock(),binding=lookup(uid);
   const control=await tx.get('control','active');
   const acceptance=await tx.get('acceptance','private');
   const policy=await tx.get('initialOrderPolicy','active');
   const member=await tx.get('members',binding);
   const linked=await tx.get('initialCustomers',binding);
   const row=await tx.get('initialPurchases',binding);
   const pending=await tx.get('pending',binding);
   const veto=await tx.get('renewalVeto',binding);
   const legacy=await tx.get('privatePurchases',binding);
   const account=await tx.get('accounts',binding);
   const recurring=await tx.get('checkout',binding);
   if(!policy||policy.enabled!==true||policy.identityHash!==authority.identityHash||
      policy.releaseHash!==authority.releaseHash||policy.legalHash!==legalHash||
      policy.priceId!==config.oneTimePriceId||policy.amount!==9900||policy.currency!=='mxn'||
      !Number.isSafeInteger(policy.expiresAt)||policy.expiresAt<=now||
      acceptance?.identityHash!==authority.identityHash||acceptance?.releaseHash!==authority.releaseHash||
      !linked||pending||veto||legacy||account||recurring)throw Error('Autonomous order unavailable.');
   const reverse=await tx.get('initialCustomerIndex',linked.customerId);
   if(reverse?.binding!==binding)throw Error('Customer identity differs.');
   if(row){
    if(row.approvedId!==requestId||row.scope.legalHash!==legalHash||row.status!=='approved')
     throw Error('Existing order requires reconciliation.');
    return row.scope.operation;
   }
   const scope=scopeFor(config,uid,{id:requestId,legalHash,customerId:linked.customerId,
    fromMs:now,untilMs:policy.expiresAt,saveForRenewal:false});
   if(!eligible(control,member,scope))throw Error('Customer is not admitted to private purchases.');
   const expiry=Math.min(now+600000,policy.expiresAt);
   tx.put('initialOperationIndex',scope.operation,{uid,customerId:scope.customerId});
   tx.put('initialPurchases',binding,{scope,status:'approved',approvedId:requestId,expiresAt:expiry,
    stateHash:decisionHash(control,acceptance),policyReceipt:policy.receipt,paidPeriodProposal:true});
   return scope.operation;
  });
 }
 function eligible(control,member,scope){
  return control?.privateAcceptance===true&&control.publicOpening!==true&&control.admissions!==true&&control.checkout!==true&&
   control.legalHash===scope.legalHash&&(!scope.saveForRenewal||control.renewalConsentHash===scope.renewalConsentHash)&&
   member?.enabled===true&&member.privatePurchase===true&&(!commercial||control.management===true);
 }
 async function open(uid,input){
  if(executionAccepted!==true)throw Error('First purchase provider acceptance pending.');
  const binding=lookup(uid);
  const claimed=await store.transaction(async tx=>{
   const row=await tx.get('initialPurchases',binding);
   const control=await tx.get('control','active');
   const acceptance=await tx.get('acceptance','private');
   const member=await tx.get('members',binding);
   const veto=await tx.get('renewalVeto',binding);
   const fence=await tx.get('pending',binding);
   const policy=row?.policyReceipt?await tx.get('initialOrderPolicy','active'):null;
   if(row?.policyReceipt&&(policy?.receipt!==row.policyReceipt||policy.enabled!==true||policy.expiresAt<=clock()))
    throw Error('Autonomous order policy is closed.');
   if(!row||!eligible(control,member,row.scope)||veto||row.cancelRequested||
      !uuid(input?.id)||digest(['initial-checkout-v1',binding,input.id])!==row.scope.operation||
      input.accepted!==true||input.legalHash!==row.scope.legalHash||
      (input.renewalConsentHash??null)!==row.scope.renewalConsentHash)
    throw Error('First purchase consent differs.');
   if(row.status==='open')return row;
   if(row.status!=='approved'||fence||row.expiresAt<=clock()||row.scope.untilMs<=clock()||
      decisionHash(control,acceptance)!==row.stateHash)throw Error('First purchase requires reconciliation.');
   tx.put('initialPurchases',binding,{...row,status:'pending',claimedAt:clock()});
   tx.put('pending',binding,{key:row.scope.operation});
   return row;
  });
  if(claimed.status==='open'){
   if(commercial)throw Error('Recover the existing commercial session by canonical read.');
   return {id:claimed.sessionId,url:claimed.url};
  }
  const [latest,control,member,acceptance]=await Promise.all([
   store.get('initialPurchases',binding),store.get('control','active'),store.get('members',binding),store.get('acceptance','private')
  ]);
  if(latest?.status!=='pending'||latest.cancelRequested||!eligible(control,member,latest.scope)||
     commercial&&(latest.expiresAt<=clock()||decisionHash(control,acceptance)!==latest.stateHash))
   throw Error('First purchase changed before creation.');
  const options=commercial?{beforePost:()=>store.transaction(async tx=>{
   const live=await tx.get('control','active');
   const app=await tx.get('acceptance','private');
   const member=await tx.get('members',binding);
   const row=await tx.get('initialPurchases',binding);
   const policy=row?.policyReceipt?await tx.get('initialOrderPolicy','active'):null;
   if(row?.status!=='pending'||row.scope.operation!==claimed.scope.operation||row.cancelRequested||
      row.expiresAt<=clock()||!eligible(live,member,row.scope)||decisionHash(live,app)!==row.stateHash||
      row.policyReceipt&&(policy?.receipt!==row.policyReceipt||policy.enabled!==true||policy.expiresAt<=clock()))
    throw Error('Purchase authority changed before POST.');
  })}:undefined;
  const result=commercial?await provider.create(claimed.scope,undefined,options):await provider.create(claimed.scope);
  return settle(binding,claimed.scope,result);
 }
 async function settle(binding,scope,result){
  if(!result||result.operation!==scope.operation||result.customerId!==scope.customerId||!checkoutId(result.sessionId,commercial?'live':'test')||
     !['open','paid','expired'].includes(result.status))throw Error('Initial purchase result unverified.');
  if(result.status==='open'){
   const url=new URL(result.url);
   if(url.origin!=='https://checkout.stripe.com'||url.username||url.password)throw Error('Invalid Checkout destination.');
  }
  if(result.status==='paid'&&(!id(result.invoiceId,'in')||!id(result.intentId,'pi')||!id(result.chargeId,'ch')||
     !Number.isSafeInteger(result.paidAt)||result.paidAt<scope.fromMs||result.paidAt>=Math.min(scope.untilMs,config.checkoutExpiresAt?config.checkoutExpiresAt*1000:scope.untilMs)||
     !Number.isSafeInteger(result.refunded)||result.refunded<0||result.refunded>9900||
     typeof result.definitiveDisputeLoss!=='boolean'))throw Error('Paid period requires reconciliation.');
  return store.transaction(async tx=>{
   const row=await tx.get('initialPurchases',binding);
   const fence=await tx.get('pending',binding);
   const existing=await tx.get('initialPaidPeriods',binding);
   const ledger=commercial?await tx.get('entitlementLedger',binding):null;
   const control=await tx.get('control','active');
   const member=await tx.get('members',binding);
   if(row?.scope.operation!==scope.operation||row.sessionId&&row.sessionId!==result.sessionId)throw Error('First purchase changed.');
   if(row.status==='paid'&&result.status!=='paid'||row.status==='expired'&&result.status!=='expired')throw Error('First purchase observation superseded.');
   if(row.status==='paid'&&existing?.invoiceId!==result.invoiceId)throw Error('Initial invoice differs.');
   if(row.status==='pending'&&fence?.key!==scope.operation||!['pending','open','paid','expired'].includes(row.status))
    throw Error('First purchase fence changed.');
   if(result.status==='paid'){
    const period=row.paidPeriodProposal?require('./paid-period.cjs').proposedPaidPeriod(result.paidAt):scope;
    const next={operation:scope.operation,invoiceId:result.invoiceId,intentId:result.intentId,chargeId:result.chargeId,
     fromMs:period.fromMs,untilMs:period.untilMs,paidAt:result.paidAt,refunded:result.refunded,definitiveDisputeLoss:result.definitiveDisputeLoss};
    if(existing&&(existing.intentId!==next.intentId||existing.chargeId!==next.chargeId||
       commercial&&(existing.paidAt!==next.paidAt||existing.fromMs!==next.fromMs||existing.untilMs!==next.untilMs)||
       existing.refunded>next.refunded||existing.definitiveDisputeLoss&&!next.definitiveDisputeLoss))
     throw Error('Paid evidence is stale.');
    const changed=!existing||existing.refunded!==next.refunded||existing.definitiveDisputeLoss!==next.definitiveDisputeLoss;
    if(changed)tx.put('initialPaidPeriods',binding,next);
    if(commercial&&(changed||!ledger))tx.put('entitlementLedger',binding,{revision:(ledger?.revision??0)+1,
     fromMs:next.fromMs,untilMs:next.untilMs,active:next.refunded<9900&&!next.definitiveDisputeLoss});
   }
   if(commercial){
    const index={operation:scope.operation,customerId:scope.customerId};
    tx.put('initialProviderIndex',result.sessionId,index);
    if(result.status==='paid')for(const id of [result.invoiceId,result.intentId,result.chargeId])
     tx.put('initialProviderIndex',id,index);
   }
   const url=result.status==='open'&&!row.cancelRequested&&eligible(control,member,scope)?result.url:null;
   tx.put('initialPurchases',binding,{...row,status:result.status,sessionId:result.sessionId,url});
   if(fence?.key===scope.operation&&result.status!=='open')tx.put('pending',binding,null);
   return {id:result.sessionId,status:result.status,...(url?{url}:{}),recurrenceEnabled:false};
  });
 }
 async function recover(uid){
  const binding=lookup(uid),row=await store.get('initialPurchases',binding);
  if(!row||!['pending','open','paid','expired'].includes(row.status))throw Error('No first purchase to reconcile.');
  const result=await provider.observe(row.scope,row.sessionId??null);
  return settle(binding,row.scope,result);
 }
 // Planning is separate from purchase and creates no Stripe resource.
 // The next cycle cannot start within a period already purchased.
 async function planRecurrence(uid,approval){
  const binding=lookup(uid);
  return store.transaction(async tx=>{
   const row=await tx.get('initialPurchases',binding);
   const period=await tx.get('initialPaidPeriods',binding);
   const control=await tx.get('control','active');
   const veto=await tx.get('renewalVeto',binding);
   const prior=await tx.get('initialRecurrencePlans',binding);
   if(row?.status!=='paid'||!period||period.operation!==row.scope.operation||veto||row.cancelRequested||
      !row.scope.saveForRenewal||!row.scope.renewalConsentHash||control?.renewalConsentHash!==row.scope.renewalConsentHash||
      control.legalHash!==row.scope.legalHash||period.refunded===9900||period.definitiveDisputeLoss)
    throw Error('Recurrence requires independent review.');
   const stateHash=digest([row.scope.operation,period.invoiceId,period.untilMs,row.scope.renewalConsentHash,period.refunded]);
   const receipt=verifyApproval(approval,{trustedKey:authority.trustedKey,now:clock(),context:{
    action:'plan-initial-recurrence',identityHash:authority.identityHash,releaseHash:authority.releaseHash,stateHash,
    commandHash:digest([binding,'individual-cycle-candidate',period.untilMs,9900,'mxn'])}});
   if(prior||await tx.get('approvals',receipt))throw Error('Recurrence plan already exists.');
   const plan={operation:row.scope.operation,earliestCycleMs:period.untilMs,status:'review-only',enabled:false};
   tx.put('approvals',receipt,{action:'plan-initial-recurrence',at:clock(),stateHash});
   tx.put('initialRecurrencePlans',binding,plan);
   return plan;
  });
 }
 async function cancel(uid){
  const binding=lookup(uid);
  return store.transaction(async tx=>{
   const row=await tx.get('initialPurchases',binding);
   if(!row)throw Error('No first purchase to cancel.');
   tx.put('initialPurchases',binding,{...row,cancelRequested:true,url:null});
   tx.put('renewalVeto',binding,{operation:row.scope.operation,at:clock()});
   return {recurrenceEnabled:false,checkoutReconciliationRequired:['pending','open'].includes(row.status)};
  });
 }
 async function expireCanceledSession(uid,approval){
  if(executionAccepted!==true||typeof provider.expire!=='function')throw Error('Expiration provider pending.');
  const binding=lookup(uid);
  const row=await store.get('initialPurchases',binding);
  if(!row?.cancelRequested||row.status!=='open'||!row.sessionId)throw Error('No known canceled Checkout to expire.');
  const observed=await provider.observe(row.scope,row.sessionId);
  if(observed.status!=='open')return settle(binding,row.scope,observed);
  if(observed.sessionId!==row.sessionId||observed.operation!==row.scope.operation)throw Error('Checkout expiration scope differs.');
  const stateHash=digest([row.scope.operation,row.sessionId,row.status,row.cancelRequested]);
  const commandHash=digest([binding,row.scope.customerId,row.sessionId,'expire-open']);
  await store.transaction(async tx=>{
   const latest=await tx.get('initialPurchases',binding);
   const receipt=verifyApproval(approval,{trustedKey:authority.trustedKey,now:clock(),context:{
    action:'expire-initial-checkout',identityHash:authority.identityHash,releaseHash:authority.releaseHash,stateHash,commandHash}});
   const used=await tx.get('approvals',receipt);
   if(used||latest?.status!=='open'||!latest.cancelRequested||latest.expirationPending||
      latest.sessionId!==row.sessionId||latest.scope.operation!==row.scope.operation)throw Error('Checkout expiration needs reconciliation.');
   tx.put('approvals',receipt,{action:'expire-initial-checkout',at:clock(),stateHash});
   tx.put('initialPurchases',binding,{...latest,expirationPending:true});
  });
  await provider.expire(row.scope,row.sessionId,row.scope.operation+'_expire');
  return recover(uid);
 }
 async function status(uid){
  const binding=lookup(uid);
  return store.transaction(async tx=>{
   const row=await tx.get('initialPurchases',binding);
   const control=await tx.get('control','active');
   const acceptance=await tx.get('acceptance','private');
   const member=await tx.get('members',binding);
   const veto=await tx.get('renewalVeto',binding);
   const period=commercial?await tx.get('initialPaidPeriods',binding):null;
   const policy=commercial?await tx.get('initialOrderPolicy','active'):null;
   const linked=commercial&&!row?await tx.get('initialCustomers',binding):null;
   const canReserve=executionAccepted===true&&!row&&!veto&&!!linked&&policy?.enabled===true&&
    policy.identityHash===authority.identityHash&&policy.releaseHash===authority.releaseHash&&
    policy.priceId===config.oneTimePriceId&&policy.amount===9900&&policy.currency==='mxn'&&
    policy.expiresAt>clock()+1860000&&eligible(control,member,{legalHash:policy.legalHash,saveForRenewal:false});
   const ready=executionAccepted===true&&row?.status==='approved'&&!veto&&row.expiresAt>clock()&&
    (!row.policyReceipt||policy?.receipt===row.policyReceipt&&policy.enabled===true&&policy.expiresAt>clock())&&
    row.scope.untilMs>clock()&&eligible(control,member,row.scope)&&decisionHash(control,acceptance)===row.stateHash;
   return {state:row?.status??null,checkout:!!ready,reserve:canReserve,recover:['pending','open','paid','expired'].includes(row?.status),
    cancel:!!row&&!veto&&row.status!=='approved',
    history:period?[{amountMinor:9900,currency:'mxn',paidAt:period.paidAt,fromMs:period.fromMs,
      untilMs:period.untilMs,refundedMinor:period.refunded,definitiveDisputeLoss:period.definitiveDisputeLoss}]:[],
    legalHash:ready?row.scope.legalHash:canReserve?policy.legalHash:null,approvedId:ready&&commercial?row.approvedId:null};
  });
 }
 return {prepare,approveOrderPolicy,prepareFromPolicy,open,recover,cancel,status,planRecurrence,expireCanceledSession};

}

module.exports={ARCHITECTURE,scopeFor,commandHash,decisionHash,createInitialCheckout};
