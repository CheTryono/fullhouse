'use strict';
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
 if(!['user','reconcile'].includes(role)||!/^rk_live_[A-Za-z0-9]+$/.test(secretKey||''))throw Error('Restricted Live key required.');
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
 async function snapshot(customerId,binding,now){
  const sub=await subscription(customerId,binding);
  if(!sub)return {state:'free',paidUntilMs:0,renews:false};
  const periodEnd=sub.items.data[0].current_period_end*1000;
  const end=Math.min(periodEnd,sub.cancel_at==null?periodEnd:sub.cancel_at*1000);
  const base={paidUntilMs:0,renews:sub.cancel_at==null&&!sub.cancel_at_period_end,subscriptionId:sub.id};
  if(sub.status!=='active'||end<=now)return {...base,state:'attention'};
  const invoice=live(sub.latest_invoice);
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
  if(charge.disputed!==false)return {...base,state:'disputed'};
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
  if(refunded===9900)return {...base,state:'refunded',invoiceId:invoice.id};
  return {...base,state:refunded>0?'partially-refunded':'paid',invoiceId:invoice.id,
   paidUntilMs:Math.min(end,line.period.end*1000),periodEndMs:periodEnd};
 }
 const read={subscription,snapshot,customer:owned};
 if(role==='reconcile')return read;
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
    mode:'subscription',customer:customerId,line_items:[{price:config.priceId,quantity:1}],
    allowed_payment_method_types:['card'],allow_promotion_codes:false,consent_collection:{terms_of_service:'required'},
    expires_at:expiresAt,success_url:config.origin+'/?billing=return',cancel_url:config.origin+'/?billing=cancel',
    subscription_data:{metadata:{aldante_binding:binding,aldante_legal:legalHash},billing_mode:{type:'flexible'}}
   },{idempotencyKey:key}));
   if(session.customer!==customerId||session.status!=='open'||session.payment_method_types?.join(',')!=='card')throw Error('Unexpected Checkout response.');
   return {id:requireId(session.id,'cs'),url:redirect(session.url,'checkout.stripe.com')};
  },
  async portal(customerId,binding,key){
   await catalog();
   await customer(customerId,binding);
   const session=live(await api.billingPortal.sessions.create({customer:customerId,configuration:config.portalId,return_url:config.origin+'/?billing=return'},{idempotencyKey:key}));
   if(session.customer!==customerId)throw Error('Unexpected Portal session.');
   return {url:redirect(session.url,'billing.stripe.com')};
  },
  async stopRenewal(customerId,binding,key){
   const sub=await subscription(customerId,binding);
   if(!sub)throw Error('No current subscription.');
   if(sub.cancel_at==null&&!sub.cancel_at_period_end)await api.subscriptions.update(requireId(sub.id,'sub'),{cancel_at_period_end:true},{idempotencyKey:key});
   const next=await subscription(customerId,binding);
   if(next?.id!==sub.id||(next.cancel_at==null&&!next.cancel_at_period_end))throw Error('Renewal stop unverified.');
   return next;
  }
 };
}
const stripeBinding=(config,uid)=>hash(JSON.stringify(['aldante-live',config.projectId,config.accountId,uid]));
module.exports={createStripe,verifyWebhook,stripeBinding};
