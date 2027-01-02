'use strict';
const {checkoutId}=require('./checkout-contract.cjs');
const {hash}=require('../../remote/contract.cjs');
const {preparedBinding}=require('./first01-scope.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {verifyApproval}=require('./approval.cjs');
const {effectivePeriod}=require('./entitlement.cjs');
const {proposedPaidPeriod}=require('./paid-period.cjs');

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

function createInitialCheckout({config,store,provider,authority,clock=Date.now,executionAccepted=false,allowProvision=false}){
 const commercial=config.mode==='live';
 const individual=config.model==='individual-mx-v1';
 async function marketAllowed(tx,binding){
  if(!individual)return true;
  const market=require('./individual-config.cjs').verifiedMexicanMarket(await tx.get('billingMarket',binding),clock());
  if(!market||!authority.dataProject)return market;
  const link=await tx.get('entitlementLinks',binding);
  return link?.binding===binding&&link.dataProject===authority.dataProject&&link.release===authority.releaseHash&&
   link.revoked===false&&hex(link.pair);
 }
 const lookup=uid=>preparedBinding(config,uid)??stripeBinding(config,uid);
 async function prepare(uid,input,approval){
  if(individual)throw Error('Individual model requires approved order policy.');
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
     (individual?policy.periodRule!=='paid-at-civil-month-v1':!['paid-at-civil-month-proposal','paid-at-civil-month-v1'].includes(policy.periodRule)))throw Error('Order policy outside reviewed scope.');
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
   if(!await marketAllowed(tx,binding)||!policy||policy.enabled!==true||policy.identityHash!==authority.identityHash||
      policy.releaseHash!==authority.releaseHash||policy.legalHash!==legalHash||
      policy.priceId!==config.oneTimePriceId||policy.amount!==9900||policy.currency!=='mxn'||
      !Number.isSafeInteger(policy.expiresAt)||policy.expiresAt<=now||
      acceptance?.identityHash!==authority.identityHash||acceptance?.releaseHash!==authority.releaseHash||
      !linked||pending||veto&&policy.periodRule!=='paid-at-civil-month-v1'||legacy||account||recurring)throw Error('Autonomous order unavailable.');
   const separate=policy.periodRule==='paid-at-civil-month-v1';
   const scope=scopeFor(config,uid,{id:requestId,legalHash,customerId:linked.customerId,
    fromMs:Math.floor(now/1000)*1000,untilMs:policy.expiresAt,saveForRenewal:false});
   const used=await tx.get('initialOperationIndex',scope.operation);
   const oldPeriod=separate?await tx.get('initialPaidPeriods',binding):null;
   const ledger=separate?await tx.get('entitlementLedger',binding):null;
   if(separate)propose(now,ledger,oldPeriod);
   const orderHistory=separate?await tx.get('initialOrderHistory',binding):null;
   const reverse=await tx.get('initialCustomerIndex',linked.customerId);
   if(reverse?.binding!==binding)throw Error('Customer identity differs.');
   if(row?.status==='approved'&&row.expiresAt>now){
    if(row.approvedId!==requestId||row.scope.legalHash!==legalHash||row.policyReceipt!==policy.receipt)
     throw Error('Existing order requires reconciliation.');
    return row.scope.operation;
   }
   const replaceable=separate&&row&&(['paid','expired'].includes(row.status)||row.status==='approved'&&row.expiresAt<=now);
   if(used||row&&!replaceable)throw Error('Existing order requires reconciliation.');
   if(replaceable){
    const history=orderHistory?.operations??[];
    if(history.length>=1000)throw Error('Order history maintenance required.');
    tx.put('initialArchivedOrders',row.scope.operation,{...row,url:null});
    if(oldPeriod?.operation===row.scope.operation)tx.put('initialArchivedPeriods',row.scope.operation,oldPeriod);
    tx.put('initialOrderHistory',binding,{operations:[...history,row.scope.operation]});
   }
   if(!eligible(control,member,scope))throw Error('Customer is not admitted to private purchases.');
   const expiry=Math.min(now+600000,policy.expiresAt);
   tx.put('initialOperationIndex',scope.operation,{uid,customerId:scope.customerId});
   tx.put('initialPurchases',binding,{scope,status:'approved',approvedId:requestId,expiresAt:expiry,
    stateHash:decisionHash(control,acceptance),policyReceipt:policy.receipt,paidPeriodProposal:true,individualPeriods:separate,consentedAt:now});
   return scope.operation;
  });
 }
 function intervalsFor(ledger,previous){
  return ledger?.intervals??(ledger&&previous?[{operation:previous.operation,fromMs:ledger.fromMs,
   untilMs:ledger.untilMs,active:ledger.active}]:[]);
 }
 function propose(at,ledger,previous){
  const intervals=intervalsFor(ledger,previous);
  const period=proposedPaidPeriod(at,effectivePeriod(intervals,at)?.untilMs??null);
  if(intervals.some(entry=>entry.active&&entry.fromMs<period.untilMs&&period.fromMs<entry.untilMs))
   throw Error('The new period overlaps an independently paid interval.');
  return period;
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
   if(!await marketAllowed(tx,binding)||!row||!eligible(control,member,row.scope)||veto&&!row.individualPeriods||row.cancelRequested||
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
   if(!await marketAllowed(tx,binding)||row?.status!=='pending'||row.scope.operation!==claimed.scope.operation||row.cancelRequested||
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
   const head=await tx.get('initialPurchases',binding);
   const archived=commercial&&head?.scope.operation!==scope.operation;
   const row=archived?await tx.get('initialArchivedOrders',scope.operation):head;
   const fence=await tx.get('pending',binding);
   const latest=await tx.get('initialPaidPeriods',binding);
   const existing=archived?await tx.get('initialArchivedPeriods',scope.operation):
    latest?.operation===scope.operation?latest:null;
   const ledger=commercial?await tx.get('entitlementLedger',binding):null;
   const owner=commercial?await tx.get('initialOperationIndex',scope.operation):null;
   const ids=commercial?[result.sessionId,...(result.status==='paid'?[result.invoiceId,result.intentId,result.chargeId]:[])]:[];
   for(const providerId of ids){
    const original=await tx.get('initialProviderIndex',providerId);
    if(original&&(original.operation!==scope.operation||original.customerId!==scope.customerId))
     throw Error('Provider reference already belongs to another operation.');
   }
   const control=await tx.get('control','active');
   const member=await tx.get('members',binding);
   const policy=row?.policyReceipt?await tx.get('initialOrderPolicy','active'):null;
   if(row?.scope.binding!==binding||row?.scope.operation!==scope.operation||row.sessionId&&row.sessionId!==result.sessionId)throw Error('First purchase changed.');
   if(row.status==='paid'&&result.status!=='paid'||row.status==='expired'&&result.status!=='expired')throw Error('First purchase observation superseded.');
   if(row.status==='paid'&&existing?.invoiceId!==result.invoiceId)throw Error('Initial invoice differs.');
   if(row.status==='pending'&&fence?.key!==scope.operation||!['pending','open','paid','expired'].includes(row.status))
    throw Error('First purchase fence changed.');
   if(individual&&result.status==='paid'){
    if(!id(result.invoicePaymentId,'inpay'))throw Error('Missing canonical Invoice Payment.');
    if(existing&&result.billingCountry!=='MX')throw Error('Previously verified billing country differs.');
    tx.put('fiscalPayments',scope.operation,{operation:scope.operation,paidAt:result.paidAt,grossMinor:9900,currency:'mxn',
     sessionId:result.sessionId,invoiceId:result.invoiceId,invoicePaymentId:result.invoicePaymentId,
     intentId:result.intentId,chargeId:result.chargeId,refundMinor:result.refunded,disputeLoss:result.definitiveDisputeLoss,
     billingCountry:result.billingCountry==='MX'?'MX':null});
    if(!existing&&result.billingCountry!=='MX'){
     tx.put('initialPurchases',binding,{...row,status:'review',sessionId:result.sessionId,url:null});
     for(const providerId of ids)tx.put('initialProviderIndex',providerId,{operation:scope.operation,customerId:scope.customerId});
     return {status:'review',recurrenceEnabled:false};
    }
   }
   if(result.status==='paid'){
    const intervals=intervalsFor(ledger,latest);
    const period=existing??(row.individualPeriods?propose(result.paidAt,ledger,latest):
     row.paidPeriodProposal?proposedPaidPeriod(result.paidAt):scope);
    const next={operation:scope.operation,invoiceId:result.invoiceId,intentId:result.intentId,chargeId:result.chargeId,
     fromMs:period.fromMs,untilMs:period.untilMs,paidAt:result.paidAt,refunded:result.refunded,definitiveDisputeLoss:result.definitiveDisputeLoss};
    if(existing&&(existing.intentId!==next.intentId||existing.chargeId!==next.chargeId||
       commercial&&(existing.paidAt!==next.paidAt||existing.fromMs!==next.fromMs||existing.untilMs!==next.untilMs)||
       existing.refunded>next.refunded||existing.definitiveDisputeLoss&&!next.definitiveDisputeLoss))
     throw Error('Paid evidence is stale.');
    const changed=!existing||existing.refunded!==next.refunded||existing.definitiveDisputeLoss!==next.definitiveDisputeLoss;
    if(row.individualPeriods&&!id(result.invoicePaymentId,'inpay'))throw Error('Missing canonical Invoice Payment.');
    if(existing?.invoicePaymentId&&existing.invoicePaymentId!==result.invoicePaymentId)throw Error('Invoice Payment changed.');
    if(result.invoicePaymentId)next.invoicePaymentId=result.invoicePaymentId;
    if(result.receiptUrl){
     const receipt=new URL(result.receiptUrl);
     if(receipt.origin!=='https://invoice.stripe.com'||receipt.username||receipt.password||!receipt.pathname.startsWith('/i/'))
      throw Error('Unexpected receipt destination.');
     next.receiptUrl=receipt.href;
    }
    if(changed||next.invoicePaymentId&&!existing?.invoicePaymentId||next.receiptUrl&&next.receiptUrl!==existing?.receiptUrl)tx.put(archived?'initialArchivedPeriods':'initialPaidPeriods',archived?scope.operation:binding,next);
    if(commercial&&(changed||!ledger)){
     const active=next.refunded<9900&&!next.definitiveDisputeLoss;
     const interval={operation:scope.operation,fromMs:next.fromMs,untilMs:next.untilMs,active};
     const revision=(ledger?.revision??0)+1;
     if(row.individualPeriods||ledger?.intervals){
      const entries=[...intervals.filter(entry=>entry.operation!==scope.operation),interval]
       .sort((a,b)=>a.fromMs-b.fromMs);
      tx.put('entitlementLedger',binding,{revision,intervals:entries});
     }else tx.put('entitlementLedger',binding,{revision,fromMs:next.fromMs,untilMs:next.untilMs,active});
     if(owner?.uid)tx.put('entitlementOutbox',binding,{uid:owner.uid,revision,delivered:false,...(row.individualPeriods?{publishPending:true}:{}),updatedAt:clock()});
    }
   }
   for(const providerId of ids)tx.put('initialProviderIndex',providerId,{operation:scope.operation,customerId:scope.customerId});
   const policyAllowsReturn=!row.policyReceipt||policy?.enabled===true&&policy.receipt===row.policyReceipt&&policy.expiresAt>clock();
   const url=!archived&&result.status==='open'&&!row.cancelRequested&&eligible(control,member,scope)&&policyAllowsReturn?
    result.url:null;
   tx.put(archived?'initialArchivedOrders':'initialPurchases',archived?scope.operation:binding,{...row,status:result.status,sessionId:result.sessionId,url});
   if(fence?.key===scope.operation&&result.status!=='open')tx.put('pending',binding,null);
   return {id:result.sessionId,status:result.status,...(url?{url}:{}),recurrenceEnabled:false};
  });
 }
 async function recover(uid,operation){
  const binding=lookup(uid),head=await store.get('initialPurchases',binding);
  const row=commercial&&operation&&operation!==head?.scope.operation?
   await store.get('initialArchivedOrders',operation):head;
  if(row?.scope.binding!==binding)throw Error('No purchase for this subject.');
  if(individual&&row?.status==='review')return {status:'review',recurrenceEnabled:false};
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
   const linked=commercial?await tx.get('initialCustomers',binding):null;
   const archived=commercial?await tx.get('initialOrderHistory',binding):null;
   const history=(await Promise.all((archived?.operations??[]).slice(-19).reverse()
    .map(key=>tx.get('initialArchivedPeriods',key)))).filter(Boolean);
   if(period&&!history.some(item=>item.operation===period.operation))history.unshift(period);
   const separate=policy?.periodRule==='paid-at-civil-month-v1';
   const replaceable=!row||separate&&(['paid','expired'].includes(row.status)||row.status==='approved'&&row.expiresAt<=clock());
   const market=await marketAllowed(tx,binding);
   const canReserve=market&&executionAccepted===true&&replaceable&&(!veto||separate)&&(!!linked||separate&&allowProvision)&&policy?.enabled===true&&
    policy.identityHash===authority.identityHash&&policy.releaseHash===authority.releaseHash&&
    policy.priceId===config.oneTimePriceId&&policy.amount===9900&&policy.currency==='mxn'&&
    policy.expiresAt>clock()+1860000&&eligible(control,member,{legalHash:policy.legalHash,saveForRenewal:false});
   let preview=null;
   if(separate&&(canReserve||row?.status==='approved')){
    const ledger=await tx.get('entitlementLedger',binding);
    try{preview=propose(clock(),ledger,period);}catch{/* Defer an overlapping purchase to review. */}
   }
   const ready=market&&executionAccepted===true&&row?.status==='approved'&&(!veto||row.individualPeriods)&&row.expiresAt>clock()&&
    (!row.policyReceipt||policy?.receipt===row.policyReceipt&&policy.enabled===true&&policy.expiresAt>clock())&&
    row.scope.untilMs>clock()&&eligible(control,member,row.scope)&&decisionHash(control,acceptance)===row.stateHash;
   return {state:row?.status??null,checkout:!!ready&&(!separate||!!preview),reserve:canReserve&&(!separate||!!preview),provision:canReserve&&!!preview&&!linked,preview,
    completedId:row&&(['paid','expired'].includes(row.status)||row.status==='approved'&&row.expiresAt<=clock())?row.approvedId??null:null,recover:['pending','open','paid','expired'].includes(row?.status),
    cancel:!!row&&!veto&&row.status!=='approved',
    history:history.map(period=>({amountMinor:9900,currency:'mxn',paidAt:period.paidAt,fromMs:period.fromMs,
      untilMs:period.untilMs,refundedMinor:period.refunded,definitiveDisputeLoss:period.definitiveDisputeLoss,receiptUrl:period.receiptUrl??null})),
    legalHash:ready?row.scope.legalHash:canReserve?policy.legalHash:null,approvedId:ready&&commercial?row.approvedId:null};
  });
 }
 return {prepare,approveOrderPolicy,prepareFromPolicy,open,recover,cancel,status,planRecurrence,expireCanceledSession};

}

module.exports={ARCHITECTURE,scopeFor,commandHash,decisionHash,createInitialCheckout};
