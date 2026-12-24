'use strict';
const {hash}=require('../../remote/contract.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {requireEventScope}=require('./policy.cjs');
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
  transaction:callback=>db.runTransaction(tx=>callback({
   get:async(type,id)=>(await tx.get(ref(type,id))).data()??null,
   put:(type,id,data)=>data===null?tx.delete(ref(type,id)):tx.set(ref(type,id),data)
  }))
 };
}
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
function createService({config,store,provider,clock=Date.now}){
 const scope=uid=>stripeBinding(config,uid);
 const control=()=>store.get('control','active');
 async function admitted(uid,flag){
  const [settings,member]=await Promise.all([control(),store.get('members',scope(uid))]);
  if(settings?.[flag]!==true||member?.enabled!==true)throw Error('Live operation closed.');
  return settings;
 }
 async function limit(uid){
  const id=scope(uid),minute=Math.floor(clock()/60000);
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
   if(hash(JSON.stringify(previous))!==context.stateHash||await tx.get('approvals',receipt))throw Error('Stale or reused authorization.');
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
  const checkout=input.action==='checkout',flag=checkout?'checkout':'management';
  const settings=await admitted(uid,flag);
  await limit(uid);
  if(checkout&&(!hex(settings.legalHash)||input.legalHash!==settings.legalHash||input.accepted!==true||
    settings.renewalGateVerified!==true))throw Error('Checkout consent or renewal capability missing.');
  if(input.action==='cancel-renewal'&&input.accepted!==true)throw Error('Cancellation needs confirmation.');
  const binding=scope(uid),key=hash(JSON.stringify([binding,input.id])),now=clock();
  const payloadHash=hash(JSON.stringify([input.action,input.legalHash??null,input.accepted??null]));
  const started=await store.transaction(async tx=>{
   const existing=await tx.get('operations',key);
   const active=await tx.get('pending',binding);
   const live=await tx.get('control','active');
   const member=await tx.get('members',binding);
   if(live?.[flag]!==true||member?.enabled!==true||checkout&&(live.legalHash!==settings.legalHash||live.renewalGateVerified!==true))throw Error('Live controls changed.');
   if(existing){
    if(existing.payloadHash!==payloadHash)throw Error('Conflicting payload.');
    if(existing.status==='complete')return existing;
    throw Error('Pending result requires reconciliation.');
   }
   if(active)throw Error('Another operation needs reconciliation.');
   if(checkout&&await tx.get('checkout',binding))throw Error('Previous Checkout requires reconciliation.');
   const record={status:'pending',payloadHash,action:input.action,createdAt:now,legalHash:checkout?input.legalHash:null};
   tx.put('operations',key,record);
   tx.put('pending',binding,{key});
   return record;
  });
  if(started.status==='complete')return started.result;
  const customerId=checkout?await customer(uid):(await store.get('accounts',binding))?.customerId;
  if(!customerId)throw Error('Customer unavailable. Operation retained.');
  const fresh=await admitted(uid,flag);
  if(checkout&&(fresh.legalHash!==settings.legalHash||fresh.renewalGateVerified!==true))throw Error('Checkout authorization changed.');
  let result;
  if(checkout)result=await provider.checkout(customerId,binding,key,settings.legalHash,Math.floor(now/1000)+3600);
  else if(input.action==='portal')result=await provider.portal(customerId,binding,key);
  else{
   await provider.stopRenewal(customerId,binding,key);
   result=await reconcile(binding);
  }
  await store.transaction(async tx=>{
   const existing=await tx.get('operations',key);
   if(existing?.status!=='pending'||(await tx.get('pending',binding))?.key!==key)throw Error('Operation changed.');
   tx.put('operations',key,{...existing,status:'complete',result});
   if(checkout)tx.put('checkout',binding,{operation:key,sessionId:result.id});
   tx.put('pending',binding,null);
  });
  return result;
 }
 async function reconcile(binding,event){
  const previous=await store.get('accounts',binding);
  if(!previous)return null;
  const now=clock();
  const observation=await provider.snapshot(previous.customerId,binding,now);
  const paidUntil=previous.payment?.paidUntilMs;
  const ambiguous=['attention','dispute-review'].includes(observation.state);
  const payment=ambiguous&&paidUntil>now&&previous.payment.subscriptionId===observation.subscriptionId?
   {...observation,paidUntilMs:Math.min(paidUntil,observation.accessCapMs??paidUntil),reviewRequired:true}:observation;
  return store.transaction(async tx=>{
   const latest=await tx.get('accounts',binding);
   const receipt=event&&await tx.get('events',event.key);
   if(receipt){
    if(receipt.payloadHash!==event.payloadHash)throw Error('Conflicting event payload.');
    return latest.payment;
   }
   if(latest.head!==previous.head||latest.customerId!==previous.customerId)throw Error('Canonical observation superseded.');
   tx.put('accounts',binding,{...latest,head:latest.head+1,payment});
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
   if(active||existing||used||canonical?.head!==account.head||canonical?.customerId!==account.customerId||
      live?.settlementEnabled!==true||live.settlementPolicyHash!==input.policyHash)throw Error('Settlement state changed or pending.');
   tx.put('approvals',receipt,{action,at:clock(),stateHash});
   tx.put('settlements',key,{commandHash,status:'pending'});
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
   if(active?.key!==key)throw Error('Settlement fence changed.');
   tx.put('settlements',key,{commandHash,status:'complete',result});
   tx.put('pending',binding,null);
  });
  return result;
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
 return {command,event,commitApproval,notice,recoverCheckout,settlement,
  async membership(uid,refresh=false){
   await admitted(uid,'management');
   await limit(uid);
   const binding=scope(uid);
   const payment=refresh?await reconcile(binding):(await store.get('accounts',binding))?.payment;
   return {plan:payment?.paidUntilMs>clock()?'premium':'free',payment:payment??null};
  }
 };
}
module.exports={createService,firestoreStore};
