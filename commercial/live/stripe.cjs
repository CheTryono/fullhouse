'use strict';
const {requireCheckoutId,cardCheckout}=require('./checkout-contract.cjs');
const {validateCatalog}=require('./policy.cjs');
const {createHmac,timingSafeEqual}=require('node:crypto');
const {hash}=require('../../remote/contract.cjs');
const API='2026-11-18.endive';
const valid=(id,prefix)=>typeof id==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(id);
function requireId(id,prefix){
 if(!valid(id,prefix))throw Error('Invalid Stripe identity.');
 return id;
}
function live(object){
 if(object?.livemode!==true||object.deleted)throw Error('Invalid Stripe mode.');
 return object;
}
function redirect(value,host){
 const url=new URL(value);
 if(url.protocol!=='https:'||url.host!==host||url.username||url.password)throw Error('Invalid payment destination.');
 return url.href;
}
function verifyWebhook(raw,header,secret,now){
 if(!Buffer.isBuffer(raw)||raw.length>262144||typeof header!=='string'||header.length>1024||
    !/^whsec_[A-Za-z0-9]+$/.test(secret||''))throw Error('Invalid webhook input.');
 const parts=header.split(',');
 const times=parts.filter(part=>/^t=\d{1,12}$/.test(part));
 if(times.length!==1||!Number.isSafeInteger(now))throw Error('Invalid webhook time.');
 const stamp=times[0].slice(2);
 if(Math.abs(Math.floor(now/1000)-Number(stamp))>300)throw Error('Expired signature.');
 const expected=createHmac('sha256',secret).update(stamp+'.').update(raw).digest();
 if(!parts.some(part=>/^v1=[a-f0-9]{64}$/.test(part)&&timingSafeEqual(Buffer.from(part.slice(3),'hex'),expected)))throw Error('Invalid webhook signature.');
 const event=JSON.parse(raw);
 if(event.api_version!==API||event.livemode!==true)throw Error('Invalid webhook version or mode.');
 return event;
}
function createStripe({config,secretKey,role,Stripe=require('stripe')}){
 if(!['user','reconcile','renewal-operator','settlement-operator','protected-renewal-operator'].includes(role)||!/^rk_live_[A-Za-z0-9]+$/.test(secretKey||''))throw Error('Restricted Live key required.');
 const api=new Stripe(secretKey,{apiVersion:API,maxNetworkRetries:0,timeout:15000});
 async function account(){
  const value=await api.accounts.retrieve();
  if(value.id!==config.accountId)throw Error('Unexpected Stripe account.');
  return value;
 }
 async function customer(customerId,binding){
  const value=live(await api.customers.retrieve(requireId(customerId,'cus')));
  if(value.id!==customerId||value.metadata?.aldante_binding!==binding)throw Error('Unexpected Stripe customer.');
  return value;
 }
 async function catalog(){
  const observed=await account();
  const [product,price,portal]=await Promise.all([
   api.products.retrieve(config.productId),api.prices.retrieve(config.priceId),api.billingPortal.configurations.retrieve(config.portalId)
  ]);
  validateCatalog(config,{account:observed,product,price,portal});
  const features=portal.features;
  if(features?.subscription_cancel?.enabled!==true||features.subscription_cancel.mode!=='at_period_end'||
     features.subscription_cancel.proration_behavior!=='none'||features.subscription_update?.enabled!==false||
     features.subscription_pause?.enabled!==false)throw Error('Incompatible Live portal.');
 }
 async function owned(customerId,binding){
  await account();
  return customer(customerId,binding);
 }
 async function subscription(customerId,binding){
  await owned(customerId,binding);
  const result=await api.subscriptions.list({customer:customerId,status:'all',limit:20,expand:['data.latest_invoice']});
  if(result.has_more!==false||result.data.length>20)throw Error('Incomplete subscription inventory.');
  for(const entry of result.data){
   const sub=live(entry);
   if(sub.customer!==customerId||sub.metadata?.aldante_binding!==binding)throw Error('Subscription scope differs.');
  }
  const active=result.data.filter(sub=>!['canceled','incomplete_expired'].includes(sub.status));
  if(active.length>1)throw Error('Multiple subscriptions require review.');
  const sub=active[0];
  if(!sub)return null;
  const item=sub.items?.data?.[0];
  if(sub.items?.has_more!==false||sub.items.data.length!==1||item.quantity!==1||
   live(item.price).id!==config.priceId||!Number.isSafeInteger(item.current_period_end)||
   item.current_period_end<=0||sub.cancel_at!=null&&(!Number.isSafeInteger(sub.cancel_at)||sub.cancel_at<=0))throw Error('Unexpected subscription terms.');
  return sub;
 }
 async function snapshot(customerId,binding,now,prior){
  const sub=await subscription(customerId,binding);
  if(!sub){
   if(!prior?.subscriptionId)return {state:'free',paidUntilMs:0,renews:false};
   const ended=live(await api.subscriptions.retrieve(requireId(prior.subscriptionId,'sub')));
   if(ended.id!==prior.subscriptionId||ended.customer!==customerId||ended.metadata?.aldante_binding!==binding||
      !['canceled','incomplete_expired'].includes(ended.status))throw Error('End of membership unverified.');
   return {state:'ended',paidUntilMs:0,renews:false,renewalState:'canceled',subscriptionId:ended.id};
  }
  const periodEnd=sub.items.data[0].current_period_end*1000;
  const end=Math.min(periodEnd,sub.cancel_at==null?periodEnd:sub.cancel_at*1000);
  const renews=sub.cancel_at==null&&!sub.cancel_at_period_end;
  const newest=live(sub.latest_invoice);
  const base={paidUntilMs:0,accessCapMs:end,renews,subscriptionId:sub.id,
   renewalState:!renews?'canceled':['draft','open'].includes(newest.status)?'pending-evidence':'scheduled'};
  if(sub.status!=='active'||end<=now)return {...base,state:'attention'};
  const previousId=prior?.subscriptionId===sub.id&&prior.paidUntilMs>now?prior.invoiceId:null;
  const invoice=newest.status!=='paid'&&previousId&&previousId!==newest.id?
   live(await api.invoices.retrieve(requireId(previousId,'in'))):newest;
  if(invoice!==newest&&invoice.id!==previousId)throw Error('Paid period identity differs.');
  const line=invoice.lines?.data?.[0];
  if(invoice.customer!==customerId||invoice.parent?.subscription_details?.subscription!==sub.id||
     invoice.status!=='paid'||invoice.currency!=='mxn'||invoice.amount_paid!==9900||
     invoice.lines?.has_more!==false||invoice.lines.data.length!==1||line.quantity!==1||
     line.parent?.subscription_item_details?.proration!==false||
     line.pricing?.price_details?.price!==config.priceId||
     !Number.isSafeInteger(line.period?.start)||!Number.isSafeInteger(line.period?.end)||
     line.period.start*1000>now||line.period.end*1000<=now)return {...base,state:'attention'};
  const payments=await api.invoicePayments.list({invoice:invoice.id,limit:20});
  const p=live(payments.data?.[0]);
  if(payments.has_more!==false||payments.data.length!==1||p.invoice!==invoice.id||p.status!=='paid'||
    p.currency!=='mxn'||p.amount_paid!==9900||p.payment?.type!=='payment_intent')return {...base,state:'attention'};
  const intent=live(await api.paymentIntents.retrieve(requireId(p.payment.payment_intent,'pi')));
  const charge=live(await api.charges.retrieve(requireId(intent.latest_charge,'ch')));
  if(intent.id!==p.payment.payment_intent||intent.customer!==customerId||intent.status!=='succeeded'||
     intent.currency!=='mxn'||intent.amount_received!==9900||charge.id!==intent.latest_charge||
     charge.payment_intent!==intent.id||charge.customer!==customerId||charge.currency!=='mxn'||
     charge.amount!==9900||charge.status!=='succeeded'||charge.paid!==true||
     charge.payment_method_details?.type!=='card'||!Number.isSafeInteger(charge.amount_refunded)||
     charge.amount_refunded<0||charge.amount_refunded>9900)return {...base,state:'attention'};
  if(charge.disputed!==false){
   const result=await api.disputes.list({charge:charge.id,limit:20});
   if(result.has_more!==false||!Array.isArray(result.data)||result.data.length!==1)return {...base,state:'dispute-review'};
   const dispute=live(result.data[0]);
   if(dispute.charge!==charge.id||dispute.payment_intent!==intent.id)return {...base,state:'dispute-review'};
   if(dispute.status==='lost')return {...base,state:'disputed'};
   if(!['won','warning_closed'].includes(dispute.status))return {...base,state:'dispute-review'};
  }
  const refunds=await api.refunds.list({charge:charge.id,limit:20});
  if(refunds.has_more!==false||!Array.isArray(refunds.data))return {...base,state:'attention'};
  const seen=new Set();
  let refunded=0;
  for(const refund of refunds.data){
   live(refund);
   if(!valid(refund.id,'re')||seen.has(refund.id)||refund.charge!==charge.id||refund.payment_intent!==intent.id||
      refund.currency!=='mxn'||!Number.isSafeInteger(refund.amount)||refund.amount<=0||refund.amount>9900||
      !['succeeded','failed','canceled'].includes(refund.status))return {...base,state:'attention'};
   seen.add(refund.id);
   if(refund.status==='succeeded')refunded+=refund.amount;
  }
  if(refunded!==charge.amount_refunded||charge.refunded!==(refunded===9900))return {...base,state:'attention'};
  if(refunded===9900)return {...base,state:'refunded',invoiceId:invoice.id,chargeId:charge.id,refundedAmount:refunded};
  return {...base,state:refunded>0?'partially-refunded':'paid',invoiceId:invoice.id,
   paidUntilMs:Math.min(end,line.period.end*1000),periodEndMs:periodEnd,chargeId:charge.id,refundedAmount:refunded};
 }
 async function eventCustomer(event){
  const object=event.data?.object;
  const type=event.type;
  if(typeof type!=='string'||!object)throw Error('Unknown event family.');
  if(type.startsWith('charge.dispute.')||type.startsWith('refund.')||type.startsWith('charge.refund.')){
   await account();
   const dispute=type.startsWith('charge.dispute.');
   const objectId=requireId(object.id,dispute?'dp':'re');
   const related=live(await (dispute?api.disputes:api.refunds).retrieve(objectId));
   if(related.id!==objectId||object.charge!=null&&object.charge!==related.charge)throw Error('Event charge differs.');
   const chargeId=requireId(related.charge,'ch');
   const charge=live(await api.charges.retrieve(chargeId));
   if(charge.id!==chargeId||related.payment_intent!=null&&related.payment_intent!==charge.payment_intent)throw Error('Charge relation differs.');
   return requireId(charge.customer,'cus');
  }
  if(type==='charge.refunded'){
   await account();
   const chargeId=requireId(object.id,'ch');
   const charge=live(await api.charges.retrieve(chargeId));
   if(charge.id!==chargeId||object.customer!=null&&object.customer!==charge.customer)throw Error('Event customer differs.');
   return requireId(charge.customer,'cus');
  }
  if(type.startsWith('checkout.session.'))requireCheckoutId(object.id,'live');
  if(/^(checkout\.session\.|customer\.subscription\.|invoice\.)/.test(type))return requireId(object.customer,'cus');
  throw Error('Unsupported Stripe event.');
 }
 async function checkoutEvidence(customerId,binding,key,createdAt){
  await owned(customerId,binding);
  const listed=await api.checkout.sessions.list({customer:customerId,limit:20});
  if(listed.has_more!==false||!Array.isArray(listed.data)||listed.data.length>20)throw Error('Incomplete Checkout inventory.');
  const sessions=listed.data.map(live);
  if(sessions.some(value=>value.customer!==customerId))throw Error('Unexpected session owner.');
  const matches=sessions.filter(value=>value.client_reference_id===key);
  if(matches.length!==1)throw Error('Checkout effect remains uncertain.');
  const sessionId=requireCheckoutId(matches[0].id,'live');
  const session=live(await api.checkout.sessions.retrieve(sessionId));
  if(session.id!==sessionId||session.customer!==customerId||session.client_reference_id!==key||
     session.mode!=='subscription'||!cardCheckout(session))throw Error('Checkout evidence differs.');
  if(session.status==='open'&&session.payment_status==='unpaid'&&!session.subscription&&!session.payment_intent&&!session.invoice)
   return {status:'open',id:sessionId,url:redirect(session.url,'checkout.stripe.com')};
  if(session.status==='expired'&&session.payment_status==='unpaid'&&!session.subscription&&!session.payment_intent&&!session.invoice){
   if(!Number.isSafeInteger(createdAt)||createdAt<=0)throw Error('Checkout attempt time missing.');
   const query={customer:customerId,created:{gte:Math.floor(createdAt/1000)},limit:20};
   const inventories=await Promise.all([api.invoices.list(query),api.paymentIntents.list(query),api.subscriptions.list({...query,status:'all'})]);
   if(inventories.some(inventory=>inventory.has_more!==false||!Array.isArray(inventory.data)||inventory.data.length!==0))throw Error('Unresolved Checkout payment inventory.');
   return {status:'expired-unpaid',id:sessionId};
  }
  if(session.status==='complete'&&session.payment_status==='paid'&&valid(session.subscription,'sub')){
   const payment=await snapshot(customerId,binding,Date.now());
   if(payment.subscriptionId!==session.subscription||!payment.invoiceId||
      !['paid','partially-refunded','refunded'].includes(payment.state))throw Error('Checkout payment remains uncertain.');
   return {status:'completed-paid',id:sessionId,subscriptionId:session.subscription,invoiceId:payment.invoiceId};
  }
  throw Error('Checkout payment remains uncertain.');
 }
 async function endedCheckout(customerId,binding,sessionId,operation,now){
  await owned(customerId,binding);
  const session=live(await api.checkout.sessions.retrieve(requireCheckoutId(sessionId,'live')));
  if(session.id!==sessionId||session.customer!==customerId||session.client_reference_id!==operation||
     session.status!=='complete'||session.payment_status!=='paid')throw Error('Checkout history differs.');
  const subId=requireId(session.subscription,'sub');
  const ended=live(await api.subscriptions.retrieve(subId));
  if(ended.id!==subId||ended.customer!==customerId||ended.metadata?.aldante_binding!==binding||
     ended.status!=='canceled'||!Number.isSafeInteger(ended.ended_at)||ended.ended_at<=0||
     ended.ended_at*1000>now||await subscription(customerId,binding))throw Error('End of subscription unverified.');
  const query={customer:customerId,limit:20};
  const inventories=await Promise.all([api.checkout.sessions.list(query),api.invoices.list(query),api.paymentIntents.list(query)]);
  if(inventories.some(value=>value.has_more!==false||!Array.isArray(value.data)||value.data.length>20||
    value.data.some(entry=>live(entry).customer!==customerId)))throw Error('Incomplete financial history.');
  const [sessions,invoices,intents]=inventories;
  if(sessions.data.some(row=>!['complete','expired'].includes(row.status))||
     invoices.data.some(row=>!['paid','void'].includes(row.status))||
     intents.data.some(row=>!['succeeded','canceled'].includes(row.status)))throw Error('Unresolved financial history.');
  return {sessionId,subscriptionId:subId,endedAtMs:ended.ended_at*1000};
 }
 async function stopRenewal(customerId,binding,key,renewalAt){
  const sub=await subscription(customerId,binding);
  if(!sub)throw Error('No current subscription.');
  if(role==='renewal-operator'&&(!Number.isSafeInteger(renewalAt)||sub.items.data[0].current_period_end*1000!==renewalAt||
     sub.cancel_at!=null&&sub.cancel_at*1000>renewalAt))throw Error('Renewal period changed.');
  if(sub.cancel_at==null&&!sub.cancel_at_period_end)await api.subscriptions.update(requireId(sub.id,'sub'),{cancel_at_period_end:true},{idempotencyKey:key});
  const next=await subscription(customerId,binding);
  if(next?.id!==sub.id||(next.cancel_at==null&&!next.cancel_at_period_end)||
     role==='renewal-operator'&&(next.items.data[0].current_period_end*1000!==renewalAt||
      next.cancel_at!=null&&next.cancel_at*1000>renewalAt))throw Error('Renewal stop unverified.');
  return next;
 }
 async function settlementEvidence({customerId,binding,key,action,target,amount,now}){
  await owned(customerId,binding);
  if(action==='terminate'){
   const id=requireId(target,'sub');
   const sub=live(await api.subscriptions.retrieve(id));
   if(sub.id!==id||sub.customer!==customerId||sub.metadata?.aldante_binding!==binding||
     sub.status!=='canceled'||!Number.isSafeInteger(sub.ended_at)||sub.ended_at<=0||sub.ended_at*1000>now)
    throw Error('Termination effect unverified.');
   return {subscriptionId:id,status:'canceled',attribution:'observed-effect'};
  }
  if(action!=='refund')throw Error('Unknown settlement.');
  const state=await snapshot(customerId,binding,now);
  if(state.invoiceId!==target||!state.chargeId||!['paid','partially-refunded','refunded'].includes(state.state))throw Error('Refund charge unverified.');
  const list=await api.refunds.list({charge:state.chargeId,limit:20});
  if(list.has_more!==false||!Array.isArray(list.data)||list.data.length>20)throw Error('Incomplete refund inventory.');
  const matches=list.data.map(live).filter(row=>row.metadata?.aldante_settlement===key);
  const [refund]=matches;
  if(matches.length!==1||refund.charge!==state.chargeId||refund.status!=='succeeded'||
     refund.currency!=='mxn'||refund.amount!==amount)throw Error('Refund effect unverified.');
  return {refundId:requireId(refund.id,'re'),status:'succeeded',amount};
 }
 async function observeRenewal(scope){
  const {customerId,binding,subscriptionId,invoiceId,periodStart,periodEnd}=scope;
  if(scope.projectId!==config.projectId||scope.accountId!==config.accountId||scope.priceId!==config.priceId)
   throw Error('Renewal belongs to another environment.');
  const sub=await subscription(customerId,binding);
  if(sub?.id!==subscriptionId||sub.status!=='active'||sub.collection_method!=='charge_automatically'||
     sub.pause_collection?.behavior!=='keep_as_draft'||sub.pause_collection.resumes_at!==null||
     sub.items.data[0].current_period_start*1000!==periodStart||sub.items.data[0].current_period_end*1000!==periodEnd)
   throw Error('Persistent subscription protection unverified.');
  const invoice=live(await api.invoices.retrieve(requireId(invoiceId,'in')));
  const line=invoice.lines?.data?.[0];
  const duplicate=await api.invoices.list({subscription:subscriptionId,limit:20});
  if(duplicate.has_more!==false||!Array.isArray(duplicate.data)||duplicate.data.length>20||
     duplicate.data.some(other=>live(other).customer!==customerId||other.lines?.has_more!==false))
   throw Error('Invoice period inventory incomplete.');
  const inPeriod=duplicate.data.filter(other=>other.lines.data.some(entry=>entry.period?.start*1000===periodStart));
  if(inPeriod.length!==1||inPeriod[0].id!==invoiceId)throw Error('Invoice period inventory differs.');
  if(invoice.id!==invoiceId||invoice.customer!==customerId||invoice.parent?.subscription_details?.subscription!==subscriptionId||
     invoice.collection_method!=='charge_automatically'||invoice.billing_reason!=='subscription_cycle'||
     invoice.lines?.has_more!==false||invoice.lines.data.length!==1||line.quantity!==1||
     line.pricing?.price_details?.price!==config.priceId||line.parent?.subscription_item_details?.proration!==false||
     line.period?.start*1000!==periodStart||line.period?.end*1000!==periodEnd||
     invoice.amount_due!==9900||invoice.currency!=='mxn')throw Error('Renewal invoice scope differs.');
  const payments=await api.invoicePayments.list({invoice:invoiceId,limit:20});
  if(payments.has_more!==false||!Array.isArray(payments.data)||payments.data.length>1)throw Error('Invoice payment inventory differs.');
  let intent=null;
  if(payments.data.length){
   const p=live(payments.data[0]);
   if(p.invoice!==invoiceId||p.currency!=='mxn'||p.amount_requested!==9900||p.payment?.type!=='payment_intent'||
      p.status!==(invoice.status==='paid'?'paid':'open'))throw Error('Invoice payment scope differs.');
   const intentId=requireId(p.payment.payment_intent,'pi');
   const pi=live(await api.paymentIntents.retrieve(intentId));
   if(pi.id!==intentId||pi.customer!==customerId||pi.currency!=='mxn'||pi.amount!==9900)throw Error('Preparatory intent scope differs.');
   intent={id:pi.id,status:pi.status,received:pi.amount_received,charge:pi.latest_charge};
   if(pi.latest_charge){
    const charge=live(await api.charges.retrieve(requireId(pi.latest_charge,'ch')));
    intent.chargeVerified=charge.id===pi.latest_charge&&charge.customer===customerId&&charge.payment_intent===pi.id&&
     charge.currency==='mxn'&&charge.amount===9900&&charge.paid===true&&charge.status==='succeeded'&&
     charge.payment_method_details?.type==='card'&&p.amount_paid===9900&&invoice.amount_paid===9900;
   }
  }
  return {...scope,status:invoice.status,protected:true,cancelled:sub.cancel_at!=null||sub.cancel_at_period_end===true,
   amount:invoice.amount_due,currency:invoice.currency,autoAdvance:invoice.auto_advance,
   scheduledAt:invoice.automatically_finalizes_at,nextAttemptAt:invoice.next_payment_attempt,
   attempted:invoice.attempted,attemptCount:invoice.attempt_count,intent};
 }
 if(role==='protected-renewal-operator')return {
  observe:observeRenewal,
  async finalize(scope,key){
   const row=await observeRenewal(scope);
   if(row.cancelled||require('./protected-renewal.cjs').classify(scope,row)!=='draft')throw Error('Invoice not eligible for finalization.');
   await api.invoices.finalizeInvoice(scope.invoiceId,{auto_advance:false},{idempotencyKey:key});
  },
  async pay(scope,key,intent){
   const row=await observeRenewal(scope);
   if(row.cancelled||require('./protected-renewal.cjs').classify(scope,row)!=='prepared'||row.intent.id!==intent)
    throw Error('Preparatory payment changed.');
   // Endive rejected paid_out_of_band=false in REN-01. Do not send it.
   await api.invoices.pay(scope.invoiceId,{},{idempotencyKey:key});
  }
 };
 const read={subscription,snapshot,customer:owned,eventCustomer,checkoutEvidence,endedCheckout,settlementEvidence};
 if(role==='reconcile')return read;
 if(role==='renewal-operator')return {stopRenewal};
 if(role==='settlement-operator')return {
  async terminate({customerId,binding,subscriptionId,key}){
   const sub=await subscription(customerId,binding);
   if(sub?.id!==subscriptionId)throw Error('Termination scope differs.');
   await api.subscriptions.cancel(requireId(subscriptionId,'sub'),{invoice_now:false,prorate:false},{idempotencyKey:key});
   const observed=live(await api.subscriptions.retrieve(subscriptionId));
   if(observed.customer!==customerId||observed.id!==subscriptionId||observed.metadata?.aldante_binding!==binding||observed.status!=='canceled')throw Error('Termination unverified.');
   return {subscriptionId,status:'canceled'};
  },
  async refund({customerId,binding,invoiceId,amount,key}){
   const state=await snapshot(customerId,binding,Date.now());
   if(state.invoiceId!==invoiceId||!state.chargeId||!['paid','partially-refunded'].includes(state.state)||
      !Number.isSafeInteger(amount)||amount<=0||amount>9900-state.refundedAmount)throw Error('Refund scope differs.');
   const result=live(await api.refunds.create({charge:state.chargeId,amount,metadata:{aldante_settlement:key}},{idempotencyKey:key}));
   if(result.charge!==state.chargeId||result.amount!==amount||result.metadata?.aldante_settlement!==key)throw Error('Refund unverified.');
   return {refundId:requireId(result.id,'re'),status:result.status,amount};
  }
 };
 return {...read,
  async createCustomer(binding,key){
   await account();
   const created=live(await api.customers.create({metadata:{aldante_binding:binding}},{idempotencyKey:key}));
   return (await customer(created.id,binding)).id;
  },
  async checkout(customerId,binding,key,legalHash,expiresAt){
   await catalog();
   if(await subscription(customerId,binding))throw Error('Existing subscription.');
   const session=live(await api.checkout.sessions.create({
    mode:'subscription',customer:customerId,client_reference_id:key,line_items:[{price:config.priceId,quantity:1}],
    allowed_payment_method_types:['card'],allow_promotion_codes:false,consent_collection:{terms_of_service:'required'},
    expires_at:expiresAt,success_url:config.origin+'/?billing=return',cancel_url:config.origin+'/?billing=cancel',
    subscription_data:{metadata:{aldante_binding:binding,aldante_legal:legalHash},billing_mode:{type:'flexible'}}
   },{idempotencyKey:key}));
   if(session.customer!==customerId||session.status!=='open'||!cardCheckout(session))throw Error('Unexpected Checkout response.');
   return {id:requireCheckoutId(session.id,'live'),url:redirect(session.url,'checkout.stripe.com')};
  },
  async portal(customerId,binding,key){
   await catalog();
   await customer(customerId,binding);
   const session=live(await api.billingPortal.sessions.create({customer:customerId,configuration:config.portalId,return_url:config.origin+'/?billing=return'},{idempotencyKey:key}));
   if(session.customer!==customerId)throw Error('Unexpected Portal session.');
   return {url:redirect(session.url,'billing.stripe.com')};
  },
  stopRenewal
 };
}
const stripeBinding=(config,uid)=>hash(JSON.stringify(['aldante-live',config.projectId,config.accountId,uid]));
module.exports={createStripe,verifyWebhook,stripeBinding};
