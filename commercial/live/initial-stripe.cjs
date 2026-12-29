'use strict';

const {checkoutId,cardCheckout}=require('./checkout-contract.cjs');
const API='2026-11-18.endive';
const historical=require('../../billing/settings.json');
const id=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(value);

function checkoutParams(scope,origin,expiresAt,requireBillingCountry=false){
 const metadata={aldante_initial:scope.operation,aldante_binding:scope.binding};
 return {
  ...(requireBillingCountry?{billing_address_collection:'required'}:{}),
  mode:'payment',customer:scope.customerId,client_reference_id:scope.operation,metadata,
  allowed_payment_method_types:['card'],allow_promotion_codes:false,
  line_items:[{price:scope.priceId,quantity:1}],consent_collection:{terms_of_service:'required'},
  invoice_creation:{enabled:true,invoice_data:{metadata}},
  payment_intent_data:{metadata,...(scope.saveForRenewal?{setup_future_usage:'off_session'}:{})},
  ...(!scope.saveForRenewal?{saved_payment_method_options:{payment_method_save:'disabled'}}:{}),
  ...(expiresAt!==undefined?{expires_at:expiresAt}:{}),
  success_url:origin+'/?billing=return',cancel_url:origin+'/?billing=cancel'
 };
}

function stripeForInitialPurchase({config,secretKey,role='read',Stripe=require('stripe')},commercial){
 const mode=commercial?'live':'test';
 // Acceptance adapter is Sandbox-only and independent of historic trials.
 if(commercial){
  const {oneTimePriceId,...identity}=config;
  if(config.model==='individual-mx-v1')require('./individual-config.cjs').individualIdentity(config,config.projectId);
  else require('./policy.cjs').validateIdentity(identity,identity.projectId);
  if(!['read','checkout'].includes(role)||!/^rk_live_[A-Za-z0-9]+$/.test(secretKey||'')||
     !id(oneTimePriceId,'price')||oneTimePriceId===identity.priceId||oneTimePriceId===historical.priceId)
   throw Error('Independent commercial one-time catalog required.');
 }else if(!['read','checkout','expire'].includes(role)||config.mode!=='first-sandbox'||!/^rk_test_[A-Za-z0-9]+$/.test(secretKey||'')||
    !id(config.accountId,'acct')||config.accountId==='acct_1Ukyj3JZxBh02Pkh'||
    config.projectId===historical.projectId||config.projectId==='demo-fullhouse-remote'||
    config.productId===historical.productId||config.oneTimePriceId===historical.priceId||
    !id(config.oneTimePriceId,'price')||config.oneTimePriceId===config.priceId||
    !id(config.productId,'prod')||new URL(config.origin).origin!==config.origin||!config.origin.startsWith('https://'))
  throw Error('Independent FIRST Sandbox configuration required.');
 const api=new Stripe(secretKey,{apiVersion:API,maxNetworkRetries:0,timeout:15000});
 function sandbox(object){
  if(object?.livemode!==(mode==='live')||object.deleted)throw Error('FIRST Sandbox scope differs.');
  return object;
 }
 function inventory(list){
  if(list?.has_more!==false||!Array.isArray(list.data)||list.data.length>20)throw Error('Incomplete first purchase inventory.');
  return list.data;
 }
 const bound=(scope,metadata)=>metadata?.aldante_initial===scope.operation&&metadata.aldante_binding===scope.binding;
 async function ownership(scope){
  if(commercial&&scope.saveForRenewal!==false)throw Error('Commercial Checkout cannot store a payment method.');
  if(scope.projectId!==config.projectId||scope.accountId!==config.accountId||
     scope.productId!==config.productId||scope.priceId!==config.oneTimePriceId)throw Error('FIRST scope differs.');
  const account=await api.accounts.retrieve();
  const customer=sandbox(await api.customers.retrieve(scope.customerId));
  if(account.id!==scope.accountId||commercial&&(account.charges_enabled!==true||account.details_submitted!==true)||customer.id!==scope.customerId||customer.metadata?.aldante_binding!==scope.binding)
   throw Error('FIRST Customer differs.');
 }
 function checkSession(scope,session){
  sandbox(session);
  if(!checkoutId(session.id,mode)||session.mode!=='payment'||session.customer!==scope.customerId||
     session.subscription!==null||session.currency!=='mxn'||session.amount_total!==9900||
     session.client_reference_id!==scope.operation||!bound(scope,session.metadata)||
     !cardCheckout(session)||(session.consent_collection?.terms_of_service!=null&&session.consent_collection.terms_of_service!=='required'))throw Error('First Checkout differs.');
 }
 function open(scope,session){
  const url=new URL(session.url);
  if(url.origin!=='https://checkout.stripe.com'||url.username||url.password||session.status!=='open'||session.payment_status!=='unpaid')
   throw Error('First Checkout is not open.');
  return {operation:scope.operation,customerId:scope.customerId,sessionId:session.id,status:'open',url:url.href};
 }
 function verifyCatalog(scope,product,price){
  sandbox(product);sandbox(price);
  if(product.id!==scope.productId||product.active!==true||price.id!==scope.priceId||
     price.product!==scope.productId||price.type!=='one_time'||price.active!==true||price.currency!=='mxn'||
     price.unit_amount!==9900||price.tax_behavior!=='inclusive')throw Error('Initial one-time catalog differs.');
 }
 async function create(scope,key=scope.operation,{beforePost}={}){
  if(key!==scope.operation&&key!==scope.operation+'_endive_card_v1')throw Error('Checkout idempotency scope differs.');
  if(role!=='checkout')throw Error('Checkout capability denied.');
  await ownership(scope);
  const [product,price,subscriptions]=await Promise.all([
   api.products.retrieve(scope.productId),api.prices.retrieve(scope.priceId),api.subscriptions.list({customer:scope.customerId,status:'all',limit:20})
  ]);
  verifyCatalog(scope,product,price);
  if(commercial)await noSavedCards(scope);
  if(inventory(subscriptions).length!==0)throw Error('Customer already has a subscription.');
  const expiry=commercial?Math.min(Math.floor(scope.untilMs/1000),Math.floor(Date.now()/1000)+3600):config.checkoutExpiresAt;
  if(expiry!==undefined){
   const remaining=expiry-Math.floor(Date.now()/1000);
   if(!Number.isSafeInteger(expiry)||remaining<1860||remaining>86400)throw Error('Invalid Checkout expiration window.');
  }
  await beforePost?.();
  const session=await api.checkout.sessions.create(checkoutParams(scope,config.origin,expiry,config.model==='individual-mx-v1'),{idempotencyKey:key});
  checkSession(scope,session);
  return open(scope,session);
 }
 async function noSavedCards(scope,intent){
  if(scope.saveForRenewal)return;
  const attached=inventory(await api.paymentMethods.list({customer:scope.customerId,type:'card',limit:20}));
  if(attached.length)throw Error('Reusable card inventory is not empty.');
  if(intent){
   if(!id(intent.payment_method,'pm'))throw Error('Paid card reference missing.');
   const method=await api.paymentMethods.retrieve(intent.payment_method);
   if(method?.id!==intent.payment_method||method.livemode!==(mode==='live')||method.type!=='card'||method.customer!==null)
    throw Error('Paid card attachment unverified.');
  }
 }
 async function observe(scope,sessionId){
  await ownership(scope);
  if(sessionId===null){
   const sessions=inventory(await api.checkout.sessions.list({customer:scope.customerId,limit:20}));
   const matches=sessions.map(sandbox).filter(row=>row.client_reference_id===scope.operation);
   if(matches.length!==1)throw Error('First session remains uncertain.');
   sessionId=matches[0].id;
  }
  if(!checkoutId(sessionId,mode))throw Error('Invalid first session ID.');
  const session=await api.checkout.sessions.retrieve(sessionId);
  checkSession(scope,session);
  if(session.id!==sessionId)throw Error('First session ID differs.');
  if(session.status==='open')return open(scope,session);
  const base={operation:scope.operation,customerId:scope.customerId,sessionId};
  if(session.status==='expired'&&session.payment_status==='unpaid'&&session.payment_intent===null&&session.invoice===null)
   return {...base,status:'expired'};
  if(session.status!=='complete'||session.payment_status!=='paid'||session.consent?.terms_of_service!=='accepted'||!id(session.invoice,'in')||!id(session.payment_intent,'pi'))
   throw Error('First payment requires confirmation.');
  const [invoice,intent,items]=await Promise.all([
   api.invoices.retrieve(session.invoice),api.paymentIntents.retrieve(session.payment_intent),
   api.checkout.sessions.listLineItems(sessionId,{limit:20})
  ]);
  sandbox(invoice);sandbox(intent);
  const lines=inventory(items);
  if(lines.length!==1||lines[0].quantity!==1||lines[0].price?.id!==scope.priceId||
     invoice.id!==session.invoice||invoice.customer!==scope.customerId||invoice.status!=='paid'||invoice.currency!=='mxn'||
     invoice.amount_paid!==9900||invoice.parent?.subscription_details||!bound(scope,invoice.metadata)||
     intent.id!==session.payment_intent||intent.customer!==scope.customerId||intent.status!=='succeeded'||
     intent.amount_received!==9900||intent.currency!=='mxn'||!bound(scope,intent.metadata)||
     (intent.setup_future_usage??null)!==(scope.saveForRenewal?'off_session':null)||!id(intent.latest_charge,'ch'))
   throw Error('Initial invoice or PaymentIntent differs.');
  await noSavedCards(scope,intent);
  const [invoicePayments,charge,refunds]=await Promise.all([
   api.invoicePayments.list({invoice:invoice.id,limit:20}),api.charges.retrieve(intent.latest_charge),
   api.refunds.list({charge:intent.latest_charge,limit:20})
  ]);
  const [payment,...other]=inventory(invoicePayments);
  sandbox(payment);sandbox(charge);
  if(other.length||payment.invoice!==invoice.id||payment.status!=='paid'||payment.currency!=='mxn'||payment.amount_paid!==9900||
     payment.payment?.type!=='payment_intent'||payment.payment.payment_intent!==intent.id||
     charge.id!==intent.latest_charge||charge.customer!==scope.customerId||charge.payment_intent!==intent.id||
     charge.amount!==9900||charge.currency!=='mxn'||charge.paid!==true||charge.status!=='succeeded'||
     charge.payment_method_details?.type!=='card')throw Error('Initial charge differs.');
  let refunded=0;
  const seen=new Set();
  for(const refund of inventory(refunds).map(sandbox)){
   if(!id(refund.id,'re')||seen.has(refund.id)||refund.charge!==charge.id||refund.payment_intent!==intent.id||
      refund.currency!=='mxn'||!Number.isSafeInteger(refund.amount)||refund.amount<=0||
      !['succeeded','failed','canceled'].includes(refund.status))throw Error('Initial refund requires review.');
   seen.add(refund.id);
   if(refund.status==='succeeded')refunded+=refund.amount;
  }
  if(refunded>9900||refunded!==charge.amount_refunded||charge.refunded!==(refunded===9900))throw Error('Initial refund inventory differs.');
  let definitiveDisputeLoss=false;
  if(charge.disputed!==false){
   const [dispute,...more]=inventory(await api.disputes.list({charge:charge.id,limit:20}));
   sandbox(dispute);
   if(more.length||dispute.charge!==charge.id||dispute.payment_intent!==intent.id||
      !['won','warning_closed','lost'].includes(dispute.status))throw Error('Initial dispute requires review.');
   definitiveDisputeLoss=dispute.status==='lost';
  }
  const paidAt=invoice.status_transitions?.paid_at;
  if(!Number.isSafeInteger(paidAt)||paidAt<=0)throw Error('Initial payment time missing.');
  let receiptUrl=null;
  if(commercial&&typeof invoice.hosted_invoice_url==='string'){
   const url=new URL(invoice.hosted_invoice_url);
   if(url.origin==='https://invoice.stripe.com'&&!url.username&&!url.password&&url.pathname.startsWith('/i/'))
    receiptUrl=url.href;
  }
  return {...base,status:'paid',...(commercial?{invoicePaymentId:payment.id,receiptUrl}:{}),
  ...(config.model==='individual-mx-v1'?{billingCountry:session.customer_details?.address?.country==='MX'?'MX':'review'}:{}),invoiceId:invoice.id,intentId:intent.id,chargeId:charge.id,paidAt:paidAt*1000,
   refunded,definitiveDisputeLoss};
 }
 async function expire(scope,sessionId,key){
  if(role!=='expire')throw Error('Expiration capability denied.');
  const current=await observe(scope,sessionId);
  if(current.status!=='open')throw Error('First session is no longer open.');
  await api.checkout.sessions.expire(sessionId,{},{idempotencyKey:key});
 }
 async function inspect(scope,{paid}={}){
  await ownership(scope);
  await noSavedCards(scope);
  const [product,price,customer,subscriptions,schedules,invoices,intents,charges,sessions,clocks]=await Promise.all([
   api.products.retrieve(scope.productId),api.prices.retrieve(scope.priceId),api.customers.retrieve(scope.customerId),
   api.subscriptions.list({customer:scope.customerId,status:'all',limit:20}),
   api.subscriptionSchedules.list({customer:scope.customerId,limit:20}),
   api.invoices.list({customer:scope.customerId,limit:20}),
   api.paymentIntents.list({customer:scope.customerId,limit:20}),
   api.charges.list({customer:scope.customerId,limit:20}),
   api.checkout.sessions.list({customer:scope.customerId,limit:20}),api.testHelpers.testClocks.list({limit:20})
  ]);
  verifyCatalog(scope,product,price);
  sandbox(customer);
  if(customer.id!==scope.customerId||customer.metadata?.aldante_binding!==scope.binding||
     customer.test_clock!==null||(!paid&&customer.email!==null))throw Error('Synthetic Customer scope differs.');
  const groups={subscriptions,schedules,invoices,intents,charges,sessions};
  const rows=Object.fromEntries(Object.entries(groups).map(([name,list])=>[name,inventory(list).map(sandbox)]));
  if(Object.values(rows).flat().some(value=>value.customer!==scope.customerId)||
     rows.sessions.some(value=>!checkoutId(value.id,mode)))throw Error('Inventory scope differs.');
  if(paid){
   const [session]=rows.sessions;
   checkSession(scope,session);
   if(paid.status!=='paid'||session.id!==paid.sessionId||session.status!=='complete'||session.payment_status!=='paid'||
      session.consent?.terms_of_service!=='accepted'||session.invoice!==paid.invoiceId||session.payment_intent!==paid.intentId||
      rows.invoices.length!==1||rows.invoices[0].id!==paid.invoiceId||
      rows.intents.length!==1||rows.intents[0].id!==paid.intentId||
      rows.charges.length!==1||rows.charges[0].id!==paid.chargeId)throw Error('Paid inventory identity differs.');
   const contact=session.customer_details?.email;
   if(typeof contact==='string'&&typeof customer.email==='string'&&
      contact.trim().toLowerCase()!==customer.email.trim().toLowerCase())throw Error('Checkout contact differs.');
  }
  const readLists=async(items,read)=>(await Promise.all(items.map(async item=>inventory(await read(item)).map(sandbox)))).flat();
  const [payments,refunds,disputes]=await Promise.all([
   readLists(rows.invoices,row=>api.invoicePayments.list({invoice:row.id,limit:20})),
   readLists(rows.charges,row=>api.refunds.list({charge:row.id,limit:20})),
   readLists(rows.charges,row=>api.disputes.list({charge:row.id,limit:20}))
  ]);
  if(payments.some(row=>!rows.invoices.some(invoice=>invoice.id===row.invoice))||
     [...refunds,...disputes].some(row=>!rows.charges.some(charge=>charge.id===row.charge)))
   throw Error('Related inventory scope differs.');
  return {...Object.fromEntries(Object.entries(rows).map(([name,items])=>[name,items.length])),
   invoicePayments:payments.length,refunds:refunds.length,disputes:disputes.length,testClocks:inventory(clocks).length};
 }
 return {observe,inspect,...(role==='checkout'?{create}:role==='expire'?{expire}:{})};
}

const createInitialStripe=options=>stripeForInitialPurchase(options,false);
// Only canonical reads and one-time Checkout, with independent restricted keys.
function createCommercialInitialReader(options){
 const {observe}=stripeForInitialPurchase({...options,secretKey:options.readKey,role:'read'},true);
 return {observe};
}
function createCommercialInitialStripe(options){
 const reader=createCommercialInitialReader(options);
 if(options.checkoutKey===options.readKey)throw Error('Distinct Checkout and reconciliation credentials required.');
 const writer=stripeForInitialPurchase({...options,secretKey:options.checkoutKey,role:'checkout'},true);
 return {observe:reader.observe,create:writer.create};
}
function createCommercialCustomerProvider({config,secretKey,Stripe=require('stripe')}){
 if(config.model==='individual-mx-v1')require('./individual-config.cjs').individualIdentity(config,config.projectId);
 else require('./policy.cjs').validateIdentity(config,config.projectId);
 if(!/^rk_live_[A-Za-z0-9]+$/.test(secretKey||''))throw Error('Restricted Customer key required.');
 const api=new Stripe(secretKey,{apiVersion:API,maxNetworkRetries:0,timeout:15000});
 async function verify(customerId,binding){
  const [account,customer]=await Promise.all([api.accounts.retrieve(),api.customers.retrieve(customerId)]);
  if(account.id!==config.accountId||customer?.livemode!==true||customer.deleted||customer.id!==customerId||
     customer.metadata?.aldante_binding!==binding)throw Error('Commercial Customer differs.');
  return customerId;
 }
 return {verify,async create(binding,key){
  if((await api.accounts.retrieve()).id!==config.accountId)throw Error('Commercial account differs.');
  const customer=await api.customers.create({metadata:{aldante_binding:binding}},{idempotencyKey:key});
  return customer.id;
 }};
}
module.exports={checkoutParams,createInitialStripe,createCommercialInitialReader,createCommercialInitialStripe,createCommercialCustomerProvider};
