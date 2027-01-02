'use strict';
const {hash}=require('../../remote/contract.cjs');
const {preparedBinding}=require('./first01-scope.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {requireEventScope,PREREQUISITES}=require('./policy.cjs');
const {authorize,verifyApproval}=require('./approval.cjs');
const {noticeId,schedule,transition}=require('./renewal.cjs');

function firestoreStore(db){
 const ref=(type,id)=>db.collection('aldanteLiveV1_'+type).doc(id);
 return {
  get:async(type,id)=>(await ref(type,id).get()).data()??null,
  dueJobs:async(now,limit)=>{
   const snapshot=await db.collection('aldanteLiveV1_jobs').where('state','==','queued').where('dueAt','<=',now).orderBy('dueAt').limit(limit).get();
   return snapshot.docs.map(doc=>({id:doc.id}));
  },
  // Firestore requires a Promise even for synchronous transaction callbacks.
  monitor:async({now,limit})=>{
   if(!Number.isSafeInteger(now)||!Number.isSafeInteger(limit)||limit<1||limit>20)throw Error('Invalid monitor range.');
   const jobs=db.collection('aldanteLiveV1_jobs');
   const notices=db.collection('aldanteLiveV1_notices');
   const [overdue,claimed,failed,conflicts]=await Promise.all([
    jobs.where('state','==','queued').where('dueAt','<=',now).limit(limit).get(),
    jobs.where('state','==','claimed').limit(limit).get(),
    notices.where('state','in',['failed-transient','review']).limit(limit).get(),
    notices.where('deliveryReview','==',true).limit(limit).get()
   ]);
   const failedIds=new Set([...failed.docs,...conflicts.docs].map(doc=>doc.id));
   return {overdue:overdue.size,uncertain:claimed.size,failedDelivery:failedIds.size,
    bounded:[overdue,claimed,failed,conflicts].some(snapshot=>snapshot.size===limit)};
  },
  async pendingEntitlementPublishes(limit){
   if(!Number.isSafeInteger(limit)||limit<1||limit>20)throw Error('Invalid publish batch size.');
   const rows=await db.collection('aldanteLiveV1_entitlementOutbox').where('publishPending','==',true).limit(limit).get();
   return rows.docs.map(doc=>doc.data().uid);
  },
  async pendingCommercialWork(limit=20){
   if(!Number.isSafeInteger(limit)||limit<1||limit>20)throw Error('Invalid commercial batch size.');
   const [events,deliveries,purchases]=await Promise.all([
    db.collection('aldanteLiveV1_initialEvents').where('done','==',false).limit(limit).get(),
    db.collection('aldanteLiveV1_entitlementOutbox').where('delivered','==',false).limit(limit).get(),
    db.collection('aldanteLiveV1_initialPurchases').where('status','in',['pending','open']).limit(limit).get()
   ]);
   return {events:events.docs.map(doc=>doc.id),deliveries:deliveries.docs.map(doc=>doc.data().uid),
    purchases:purchases.docs.map(doc=>doc.data().scope.operation)};
  },
  async pendingPurchaseSummary({now,staleAfterMs=300000,limit=20}){
   if(!Number.isSafeInteger(now)||!Number.isSafeInteger(staleAfterMs)||staleAfterMs<1000||
      !Number.isSafeInteger(limit)||limit<1||limit>20)throw Error('Invalid purchase monitor range.');
   const [events,purchases,customers,review]=await Promise.all([
    db.collection('aldanteLiveV1_initialEvents').where('done','==',false).limit(limit).get(),
    db.collection('aldanteLiveV1_initialPurchases').where('status','==','pending').limit(limit).get(),
    db.collection('aldanteLiveV1_initialCustomerReservations').where('state','==','pending').limit(limit).get(),
    db.collection('aldanteLiveV1_initialPurchases').where('status','==','review').limit(limit).get()
   ]);
   const older=(snapshot,field)=>snapshot.docs.filter(doc=>doc.data()[field]<=now-staleAfterMs).length;
   return {pendingEvents:events.size,pendingPurchases:purchases.size,pendingCustomers:customers.size,marketReview:review.size,
    staleEvents:older(events,'receivedAt'),stalePurchases:older(purchases,'claimedAt'),staleCustomers:older(customers,'startedAt'),
    sampleLimited:[events,purchases,customers,review].some(snapshot=>snapshot.size===limit)};
  },
  transaction:callback=>db.runTransaction(async tx=>callback({
   get:async(type,id)=>(await tx.get(ref(type,id))).data()??null,
   put:(type,id,data)=>data===null?tx.delete(ref(type,id)):tx.set(ref(type,id),data)
  }))
 };
}
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
function createService({config,store,provider,clock=Date.now}){
 const scope=uid=>preparedBinding(config,uid)??stripeBinding(config,uid);
 const control=()=>store.get('control','active');
 async function admitted(uid,flag){
  const [settings,member]=await Promise.all([control(),store.get('members',scope(uid))]);
  if(settings?.[flag]!==true||member?.enabled!==true)throw Error('Live operation closed.');
  return settings;
 }
 async function limit(uid,lane='financial'){
  const id=lane==='financial'?scope(uid):hash(JSON.stringify([scope(uid),lane]));
  const minute=Math.floor(clock()/60000);
  await store.transaction(async tx=>{
   const row=await tx.get('limits',id);
   if(row&&row.minute>minute)throw Error('Request clock moved backwards.');
   const count=row?.minute===minute?row.count:0;
   if(count>=20)throw Error('Request limit.');
   tx.put('limits',id,{minute,count:count+1});
  });
 }
 async function commitApproval(value,context,trustedKey){
  const now=clock();
  const receipt=authorize(value,{trustedKey,now,context});
  return store.transaction(async tx=>{
   const previous=await tx.get('control','active');
   if(clock()>=value.expiresAt||hash(JSON.stringify(previous))!==context.stateHash||await tx.get('approvals',receipt))throw Error('Stale or reused authorization.');
   if(PREREQUISITES[context.action].some(key=>previous?.[key]!==true))throw Error('Live prerequisite has not been approved.');
   const accepted=await tx.get('acceptance','private');
   if(context.action==='publicOpening'&&(!accepted||accepted.identityHash!==context.identityHash||
      accepted.releaseHash!==context.releaseHash||previous.renewalGateVerified!==true))throw Error('Public opening requires separate acceptance and verified renewal protection.');
   if(context.action==='privateAcceptance')tx.put('acceptance','private',{
    identityHash:context.identityHash,releaseHash:context.releaseHash,receipt
   });
   tx.put('approvals',receipt,{action:context.action,at:now,stateHash:context.stateHash});
   tx.put('control','active',{...previous,[context.action]:true});
  });
 }
 async function customer(uid){
  const binding=scope(uid);
  const known=await store.get('accounts',binding);
  if(known)return known.customerId;
  const customerId=await provider.createCustomer(binding,'aldante_customer_'+binding);
  await store.transaction(async tx=>{
   const old=await tx.get('accounts',binding);
   const reverse=await tx.get('customers',customerId);
   if(old&&old.customerId!==customerId||reverse&&reverse.binding!==binding)throw Error('Conflicting customer.');
   if(!old){
    tx.put('accounts',binding,{customerId,head:0,payment:null});
    tx.put('customers',customerId,{binding});
   }
  });
  return customerId;
 }
 async function command(uid,input){
  if(!input||!['checkout','portal','cancel-renewal'].includes(input.action)||typeof input.id!=='string'||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(input.id))throw Error('Invalid financial operation.');
  if(input.action==='cancel-renewal')return cancelRenewal(uid,input);
  const checkout=input.action==='checkout',flag=checkout?'checkout':'management';
  const settings=await admitted(uid,flag);
  await limit(uid);
  if(checkout&&(!hex(settings.legalHash)||input.legalHash!==settings.legalHash||input.accepted!==true||
    (settings.renewalGateVerified!==true||settings.publicOpening!==true)))throw Error('Checkout consent or renewal capability missing.');
  const binding=scope(uid),key=hash(JSON.stringify([binding,input.id])),now=clock();
  const payloadHash=hash(JSON.stringify([input.action,input.legalHash??null,input.accepted??null]));
  const started=await store.transaction(async tx=>{
   const existing=await tx.get('operations',key);
   const active=await tx.get('pending',binding);
   const live=await tx.get('control','active');
   const member=await tx.get('members',binding);
   if(live?.[flag]!==true||member?.enabled!==true||checkout&&(live.legalHash!==settings.legalHash||(live.renewalGateVerified!==true||live.publicOpening!==true)))throw Error('Live controls changed.');
   if(existing){
    if(existing.payloadHash!==payloadHash)throw Error('Conflicting payload.');
    if(existing.status==='complete')return existing;
    throw Error('Pending result requires reconciliation.');
   }
   if(active)throw Error('Another operation needs reconciliation.');
   if(checkout&&(await tx.get('checkout',binding)||await tx.get('initialPurchases',binding)))
    throw Error('Previous Checkout requires reconciliation.');
   const record={status:'pending',payloadHash,action:input.action,createdAt:now,legalHash:checkout?input.legalHash:null};
   tx.put('operations',key,record);
   tx.put('pending',binding,{key});
   return record;
  });
  if(started.status==='complete')return started.result;
  const customerId=checkout?await customer(uid):(await store.get('accounts',binding))?.customerId;
  if(!customerId)throw Error('Customer unavailable. Operation retained.');
  const fresh=await admitted(uid,flag);
  if(checkout&&(fresh.legalHash!==settings.legalHash||(fresh.renewalGateVerified!==true||fresh.publicOpening!==true)))throw Error('Checkout authorization changed.');
  let result;
  if(checkout)result=await provider.checkout(customerId,binding,key,settings.legalHash,Math.floor(now/1000)+3600);
  else result=await provider.portal(customerId,binding,key);
  await store.transaction(async tx=>{
   const existing=await tx.get('operations',key);
   if(existing?.status!=='pending'||(await tx.get('pending',binding))?.key!==key)throw Error('Operation changed.');
   tx.put('operations',key,{...existing,status:'complete',result});
   if(checkout)tx.put('checkout',binding,{operation:key,sessionId:result.id});
   tx.put('pending',binding,null);
  });
  return result;
 }
 // This lane never creates a charge or releases the reservation of another
 // operation. The same cancellation receipt is fenced while its outcome is uncertain.
 async function cancelRenewal(uid,input){
  if(input.accepted!==true)throw Error('Cancellation needs confirmation.');
  await limit(uid,'cancel-renewal');
  const binding=scope(uid),key=hash(JSON.stringify([binding,input.id]));
  const reserve=await store.transaction(async tx=>{
   const settings=await tx.get('control','active');
   const account=await tx.get('accounts',binding);
   const reverse=account&&await tx.get('customers',account.customerId);
   const existing=await tx.get('operations',key);
   const lock=await tx.get('cancellations',binding);
   if(!account||reverse?.binding!==binding||(settings?.management!==true&&settings?.cancelRenewal!==true))throw Error('Cancellation unavailable.');
   if(existing&&(existing.action!=='cancel-renewal'||existing.customerId!==account.customerId))throw Error('Conflicting payload.');
   if(existing?.status==='complete')return existing;
   if(lock)throw Error('Cancellation requires reconciliation.');
   const row={action:'cancel-renewal',customerId:account.customerId,status:'pending',createdAt:clock()};
   tx.put('operations',key,row);
   tx.put('cancellations',binding,{key});
   tx.put('renewalVeto',binding,{operation:key,at:row.createdAt});
   return row;
  });
  if(reserve.status==='complete')return reserve.result;
  await provider.stopRenewal(reserve.customerId,binding,key);
  const result=await reconcile(binding);
  await store.transaction(async tx=>{
   const lock=await tx.get('cancellations',binding);
   const current=await tx.get('operations',key);
   if(lock?.key!==key||current?.status!=='pending')throw Error('Cancellation fence changed.');
   tx.put('operations',key,{...current,status:'complete',result});
   tx.put('cancellations',binding,null);
  });
  return result;
 }
 // Read-only reconciliation for the original cancellation key. No new
 // Stripe write is attempted even if the first command returned ambiguously.
 async function recoverCancellation(uid,operationId){
  const binding=scope(uid),key=hash(JSON.stringify([binding,operationId]));
  const before=await store.get('operations',key);
  if(before?.action!=='cancel-renewal')throw Error('No cancellation receipt.');
  if(before.status==='complete')return before.result;
  const account=await store.get('accounts',binding);
  if(account?.customerId!==before.customerId||(await store.get('customers',before.customerId))?.binding!==binding)
   throw Error('Cancellation Customer changed.');
  const observation=await provider.subscription(before.customerId,binding);
  if(!observation||(observation.cancel_at==null&&observation.cancel_at_period_end!==true))throw Error('Cancellation remains uncertain.');
  const result=await reconcile(binding);
  if(result?.subscriptionId!==observation.id||result.renews!==false)throw Error('Cancellation changed during readback.');
  return store.transaction(async tx=>{
   const lock=await tx.get('cancellations',binding);
   const current=await tx.get('operations',key);
   if(current?.action!=='cancel-renewal'||current.customerId!==before.customerId)throw Error('Cancellation receipt changed.');
   if(current.status==='complete')return current.result;
   if(lock?.key!==key)throw Error('Cancellation fence changed.');
   tx.put('operations',key,{...current,status:'complete',result,recovered:true});
   tx.put('cancellations',binding,null);
   return result;
  });
 }
 async function reconcile(binding,event){
  const previous=await store.get('accounts',binding);
  if(!previous)return null;
  const now=clock();
  const observation=await provider.snapshot(previous.customerId,binding,now,previous.payment);
  const paidUntil=previous.payment?.paidUntilMs;
  const ambiguous=['attention','dispute-review'].includes(observation.state);
  const payment=ambiguous&&paidUntil>now&&previous.payment.subscriptionId===observation.subscriptionId?
   {...observation,invoiceId:previous.payment.invoiceId??null,paidUntilMs:Math.min(paidUntil,observation.accessCapMs??paidUntil),reviewRequired:true}:observation;
  return store.transaction(async tx=>{
   const latest=await tx.get('accounts',binding);
   const receipt=event&&await tx.get('events',event.key);
   if(receipt){
    if(receipt.payloadHash!==event.payloadHash)throw Error('Conflicting event payload.');
    return latest.payment;
   }
   if(latest.head!==previous.head||latest.customerId!==previous.customerId)throw Error('Canonical observation superseded.');
   tx.put('accounts',binding,{...latest,head:latest.head+1,payment});
   if(observation.invoiceId&&['paid','partially-refunded','refunded','disputed'].includes(observation.state)){
    const period=hash(JSON.stringify([binding,observation.invoiceId]));
    const history=hash(JSON.stringify([period,latest.head+1]));
    tx.put('paidPeriodEvidence',history,{binding,invoiceId:observation.invoiceId,subscriptionId:observation.subscriptionId??null,
     paidUntilMs:observation.paidUntilMs,state:observation.state,at:now});
   }
   if(event)tx.put('events',event.key,{payloadHash:event.payloadHash,head:latest.head+1});
   return payment;
  });
 }
 async function event(value,raw){
  if((await control())?.webhooks!==true)throw Error('Webhooks closed.');
  const canonical=typeof provider.eventCustomer==='function'?await provider.eventCustomer(value):value.data?.object?.customer;
  const original=value.data?.object;
  if(original?.customer!=null&&original.customer!==canonical)throw Error('Event customer differs.');
  const customerId=canonical;
  if(typeof customerId!=='string'||!/^cus_[A-Za-z0-9]{3,120}$/.test(customerId))throw Error('Customer missing.');
  const key=requireEventScope({...value,data:{object:{...original,customer:customerId}}},config,customerId);
  const relation=await store.get('customers',customerId);
  if(!relation||(await store.get('accounts',relation.binding))?.customerId!==customerId)throw Error('Customer not bound.');
  return reconcile(relation.binding,{key,payloadHash:hash(raw)});
 }
 async function recoverCheckout(uid,operationId){
  const binding=scope(uid),key=hash(JSON.stringify([binding,operationId]));
  const [operation,account]=await Promise.all([store.get('operations',key),store.get('accounts',binding)]);
  if(operation?.action!=='checkout'||!account)throw Error('No recoverable Checkout operation.');
  if(operation.recovery&&operation.recovery.status!=='open')return operation.recovery;
  const evidence=await provider.checkoutEvidence(account.customerId,binding,key,operation.createdAt);
  return store.transaction(async tx=>{
   const current=await tx.get('operations',key);
   const pending=await tx.get('pending',binding);
   const active=await tx.get('checkout',binding);
   const latest=await tx.get('accounts',binding);
   if(current?.payloadHash!==operation.payloadHash||latest?.customerId!==account.customerId)throw Error('Checkout changed.');
   if(current.recovery&&current.recovery.status!=='open')return current.recovery;
   if(pending?.key!==key&&active?.operation!==key)throw Error('Operation fence changed.');
   if(active&&active.sessionId!==evidence.id)throw Error('Checkout identity differs.');
   const open=evidence.status==='open';
   const retryable=evidence.status==='expired-unpaid';
   const result=open?{id:evidence.id,url:evidence.url}:{id:evidence.id,status:evidence.status};
   tx.put('operations',key,{...current,status:'complete',result,recovery:{status:evidence.status,id:evidence.id}});
   tx.put('checkout',binding,retryable?null:{operation:key,sessionId:evidence.id});
   if(pending?.key===key)tx.put('pending',binding,null);
   return {status:evidence.status,id:evidence.id};
  });
 }
 async function retireEndedCheckout(uid,approval,{trustedKey,identityHash,releaseHash}){
  const binding=scope(uid);
  const [active,account]=await Promise.all([store.get('checkout',binding),store.get('accounts',binding)]);
  if(!active||!account)throw Error('No previous Checkout to review.');
  const evidence=await provider.endedCheckout(account.customerId,binding,active.sessionId,active.operation,clock());
  if(evidence?.sessionId!==active.sessionId)throw Error('Checkout retirement scope differs.');
  const stateHash=hash(JSON.stringify([binding,account.customerId,account.head,active.operation,active.sessionId]));
  const commandHash=hash(JSON.stringify([evidence.sessionId,evidence.subscriptionId,evidence.endedAtMs]));
  return store.transaction(async tx=>{
   const current=await tx.get('checkout',binding);
   const customer=await tx.get('accounts',binding);
   const pending=await tx.get('pending',binding);
   const cancellation=await tx.get('cancellations',binding);
   const original=await tx.get('operations',active.operation);
   const receipt=verifyApproval(approval,{trustedKey,now:clock(),context:{
    action:'retire-ended-checkout',identityHash,releaseHash,stateHash,commandHash}});
   const used=await tx.get('approvals',receipt);
   if(used||pending||cancellation||current?.operation!==active.operation||current.sessionId!==active.sessionId||
      customer?.head!==account.head||customer.customerId!==account.customerId||original?.status!=='complete')
    throw Error('Checkout retirement is fenced.');
   tx.put('approvals',receipt,{action:'retire-ended-checkout',at:clock(),stateHash});
   tx.put('operations',active.operation,{...original,retirement:evidence,result:{id:active.sessionId,status:'subscription-ended'}});
   tx.put('checkout',binding,null);
   return evidence;
  });
 }
 async function settlement(uid,input,approval,{trustedKey,identityHash,releaseHash,operator}){
  if(!['terminate','refund'].includes(input?.action)||!hex(input?.policyHash)||
     typeof input.id!=='string'||!(/^[a-f0-9]{32}$/).test(input.id)||typeof input.target!=='string'||
     input.action==='refund'&&(!Number.isSafeInteger(input.amount)||input.amount<=0||input.amount>9900)||
     input.action==='terminate'&&input.amount!==undefined)throw Error('Invalid settlement scope.');
  const binding=scope(uid),key=hash(JSON.stringify(['settlement-v1',binding,input.id]));
  const [account,settings]=await Promise.all([store.get('accounts',binding),control()]);
  if(!account||settings?.settlementEnabled!==true||settings.settlementPolicyHash!==input.policyHash)throw Error('Settlement disabled.');
  const action=input.action;
  const stateHash=hash(JSON.stringify([account.head,account.customerId,input.policyHash]));
  const commandHash=hash(JSON.stringify([key,action,input.target,input.amount??null]));
  const receipt=verifyApproval(approval,{trustedKey,now:clock(),context:{action,identityHash,releaseHash,stateHash,commandHash}});
  const previous=await store.transaction(async tx=>{
   const active=await tx.get('pending',binding);
   const existing=await tx.get('settlements',key);
   const canonical=await tx.get('accounts',binding);
   const live=await tx.get('control','active');
   const used=await tx.get('approvals',receipt);
   if(existing?.commandHash===commandHash&&existing.status==='complete')return existing.result;
   if(clock()>=approval.expiresAt||active||existing||used||canonical?.head!==account.head||canonical?.customerId!==account.customerId||
      live?.settlementEnabled!==true||live.settlementPolicyHash!==input.policyHash)throw Error('Settlement state changed or pending.');
   tx.put('approvals',receipt,{action,at:clock(),stateHash});
   tx.put('settlements',key,{commandHash,status:'pending',action,target:input.target,
    amount:input.amount??null,customerId:account.customerId,startedAt:clock()});
   tx.put('pending',binding,{key});
   return null;
  });
  if(previous)return previous;
  const target=action==='refund'?{invoiceId:input.target,amount:input.amount}:{subscriptionId:input.target};
  const result=await operator[action]({customerId:account.customerId,binding,key,...target});
  if(result?.status!==(action==='refund'?'succeeded':'canceled'))throw Error('Settlement result needs reconciliation.');
  await reconcile(binding);
  await store.transaction(async tx=>{
   const active=await tx.get('pending',binding);
   const settlement=await tx.get('settlements',key);
   if(active?.key!==key||settlement?.status!=='pending'||settlement.commandHash!==commandHash)throw Error('Settlement fence changed.');
   tx.put('settlements',key,{...settlement,status:'complete',result});
   tx.put('pending',binding,null);
  });
  return result;
 }
 async function recoverSettlement(uid,id){
  if(typeof id!=='string'||!(/^[a-f0-9]{32}$/).test(id))throw Error('Invalid settlement ID.');
  const binding=scope(uid),key=hash(JSON.stringify(['settlement-v1',binding,id]));
  const [pending,account]=await Promise.all([store.get('settlements',key),store.get('accounts',binding)]);
  if(!pending||!account||pending.customerId!==account.customerId)throw Error('No settlement to reconcile.');
  if(pending.status==='complete')return pending.result;
  if(pending.status!=='pending'||!['terminate','refund'].includes(pending.action))throw Error('Unknown settlement state.');
  const args={binding,key,action:pending.action,target:pending.target,amount:pending.amount,customerId:account.customerId,now:clock()};
  const result=await provider.settlementEvidence(args);
  if(pending.action==='refund'?(result?.status!=='succeeded'||result.amount!==pending.amount):
    (result?.status!=='canceled'||result.subscriptionId!==pending.target))throw Error('Settlement remains uncertain.');
  const payment=await provider.snapshot(account.customerId,binding,clock());
  return store.transaction(async tx=>{
   const latest=await tx.get('settlements',key);
   const fence=await tx.get('pending',binding);
   const current=await tx.get('accounts',binding);
   if(latest?.commandHash!==pending.commandHash||latest.customerId!==account.customerId)throw Error('Settlement changed.');
   if(latest.status==='complete')return latest.result;
   if(latest.status!=='pending'||fence?.key!==key||current?.head!==account.head||current.customerId!==account.customerId)
    throw Error('Settlement observation superseded.');
   if(['attention','dispute-review'].includes(payment.state))throw Error('Entitlement needs independent reconciliation.');
   tx.put('accounts',binding,{...current,head:current.head+1,payment});
   tx.put('settlements',key,{...latest,status:'complete',result,recovered:true});
   tx.put('pending',binding,null);
   return result;
  });
 }
 async function notice(uid,renewalAt,cmd){
  const binding=scope(uid);
  const id=noticeId(binding,renewalAt);
  const expected=cmd?null:schedule(binding,renewalAt,clock());
  return store.transaction(async tx=>{
   const row=await tx.get('notices',id);
   if(cmd&&!row)throw Error('Notice missing.');
   const result=cmd?transition(row,cmd):row||expected;
   if(result!==row)tx.put('notices',id,result);
   return result;
  });
 }
 return {command,event,commitApproval,async authorizeInitialPurchase(uid){
   await admitted(uid,'management');
   await limit(uid,'initial-purchase');
  },notice,recoverCheckout,recoverCancellation,retireEndedCheckout,settlement,recoverSettlement,
  async membership(uid,refresh=false){
   await admitted(uid,'management');
   await limit(uid);
   const binding=scope(uid);
   const payment=refresh&&config.model!=='individual-mx-v1'?await reconcile(binding):(await store.get('accounts',binding))?.payment;
   const initial=await store.get('initialPaidPeriods',binding);
   const now=clock();
   if(payment?.paidUntilMs>now)return {plan:'premium',payment};
   const ledger=config.mode==='live'?await store.get('entitlementLedger',binding):null;
   const period=Array.isArray(ledger?.intervals)?require('./entitlement.cjs').effectivePeriod(ledger.intervals,now):
    initial?.fromMs<=now&&now<initial.untilMs&&initial.refunded<9900&&!initial.definitiveDisputeLoss?initial:null;
   if(period)return {plan:'premium',payment:{state:'paid',paidUntilMs:period.untilMs,
    renewalState:config.mode==='live'?'not-scheduled':'pending-evidence'}};
   return {plan:'free',payment:payment??(initial?{state:'ended',paidUntilMs:0,renews:false}:null)};
  }
 };
}
module.exports={createService,firestoreStore};
