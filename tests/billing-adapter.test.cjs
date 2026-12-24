'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{createStripe}=require('../billing/stripe-adapter.cjs');
function setup(){const s={...require('../billing/settings.json'),enabled:true,priceId:'price_synthetic',productId:'prod_synthetic',portalConfigurationId:'bpc_synthetic',stripeAccountId:'acct_synthetic'},calls=[];const price={id:s.priceId,product:s.productId,active:true,livemode:false,currency:'mxn',unit_amount:9900,type:'recurring',recurring:{interval:'month',interval_count:1,usage_type:'licensed'},billing_scheme:'per_unit',tax_behavior:'inclusive'},customer={id:'cus_synthetic',livemode:false,metadata:{fullhouse_binding:'synthetic_binding'}},cs={id:'cs_synthetic',livemode:false,allowed_payment_method_types:['card'],payment_method_types:['card'],customer:customer.id,status:'open',url:'https://checkout.stripe.com/synthetic'},inv={id:'in_synthetic',livemode:false,customer:customer.id,status:'paid',parent:{subscription_details:{subscription:'sub_synthetic'}},amount_paid:9900,currency:'mxn',lines:{has_more:false,data:[{quantity:1,pricing:{price_details:{price:price.id}},parent:{subscription_item_details:{proration:false}},period:{start:1800000000,end:1802678400}}]}},sub={id:'sub_synthetic',customer:customer.id,livemode:false,created:1,status:'active',cancel_at_period_end:false,discounts:[],items:{has_more:false,data:[{price,quantity:1,current_period_end:1802678400}]},latest_invoice:inv.id},charge={id:'ch_synthetic',livemode:false,customer:customer.id,payment_intent:'pi_synthetic',paid:true,status:'succeeded',currency:'mxn',amount:9900,amount_refunded:0,refunded:false,payment_method_details:{type:'card'}};
 const sdk={paymentMethodConfigurations:{list:async()=>({has_more:false,data:[{id:'pmc_synthetic',livemode:false,active:true,is_default:true,application:null,card:{available:true,display_preference:{value:'on'}},sepa_debit:{display_preference:{value:'off'}}}]})},accounts:{retrieve:async()=>({id:s.stripeAccountId})},products:{retrieve:async()=>({id:s.productId,active:true,livemode:false})},prices:{retrieve:async()=>price},customers:{retrieve:async()=>customer,create:async(...x)=>{calls.push(['customer',...x]);return customer;}},subscriptions:{list:async()=>({has_more:false,data:[sub]}),retrieve:async()=>sub},invoices:{retrieve:async()=>inv},invoicePayments:{list:async()=>({has_more:false,data:[{livemode:false,invoice:inv.id,status:'paid',amount_paid:9900,currency:'mxn',payment:{type:'payment_intent',payment_intent:'pi_synthetic'}}]})},paymentIntents:{retrieve:async()=>({id:'pi_synthetic',livemode:false,customer:customer.id,status:'succeeded',currency:'mxn',amount_received:9900,latest_charge:charge.id})},refunds:{list:async()=>({has_more:false,data:[]})},charges:{retrieve:async()=>charge},disputes:{list:async()=>({has_more:false,data:[]}),retrieve:async()=>({livemode:false,status:'won',charge:charge.id})},checkout:{sessions:{create:async(...x)=>{calls.push(['checkout',...x]);return cs;},retrieve:async()=>cs}},billingPortal:{configurations:{retrieve:async()=>({id:s.portalConfigurationId,active:true,livemode:false,default_return_url:s.returnOrigin+'/',features:{invoice_history:{enabled:true},payment_method_update:{enabled:true,payment_method_configuration:null},subscription_cancel:{enabled:true,mode:'at_period_end',proration_behavior:'none'},subscription_update:{enabled:false},subscription_pause:{enabled:false},customer_update:{enabled:false}}})},sessions:{create:async(...x)=>{calls.push(['portal',...x]);return{url:'https://billing.stripe.com/synthetic'};}}}};
 return{s,calls,sdk,price,customer,cs,inv,sub,charge,adapter:createStripe({settings:s,sdk,secretKey:'sk_test_'+crypto.randomBytes(24).toString('hex')})};}
test('pinned API/SDK and explicit Sandbox only; no live client can initialize',()=>{const f=setup();assert.equal(require('../billing/node_modules/stripe/package.json').version,'23.3.0');assert.equal(f.s.apiVersion,require('../billing/node_modules/stripe/cjs/apiVersion.js').ApiVersion);assert.throws(()=>createStripe({settings:f.s,secretKey:'sk_live_'+crypto.randomBytes(24).toString('hex')}),{code:'failed-precondition'});});
test('Checkout and Portal select customer/price/currency/config server-side, no promotion or trial',async()=>{const f=setup();await f.adapter.verifyConfiguration();await f.adapter.createCustomer('binding','stable_customer');await f.adapter.createCheckout({customerId:f.customer.id,binding:'binding',operationId:'stable_operation',expiresAt:1800001800});await f.adapter.portal(f.customer.id,'stable_portal');const c=f.calls.find(x=>x[0]==='checkout');assert.deepEqual(c[1].line_items,[{price:f.s.priceId,quantity:1}]);assert.deepEqual(c[1].allowed_payment_method_types,['card']);assert(!Object.hasOwn(c[1],'payment_method_types'));assert.equal(c[1].allow_promotion_codes,false);assert.equal(c[2].idempotencyKey,'checkout_stable_operation');assert.equal(f.calls.find(x=>x[0]==='portal')[1].configuration,f.s.portalConfigurationId);});
test('canonical current API invoice payments/intent/charge verify owner, amount, line and period',async()=>{const f=setup();const x=await f.adapter.snapshot(f.customer.id);assert.equal(x.subscriptions[0].invoice.chargeVerified,true);assert.equal(x.subscriptions[0].invoice.untilMs,1802678400000);f.charge.customer='cus_other';await assert.rejects(f.adapter.snapshot(f.customer.id),{code:'data-loss'});});
test('mismatched price, live objects, paginated inventory and redirected URLs fail closed',async()=>{const f=setup();f.price.unit_amount=1;await assert.rejects(f.adapter.verifyConfiguration(),{code:'failed-precondition'});f.price.unit_amount=9900;f.customer.livemode=true;await assert.rejects(f.adapter.customer(f.customer.id),{code:'data-loss'});f.customer.livemode=false;f.sub.items.has_more=true;await assert.rejects(f.adapter.snapshot(f.customer.id),{code:'failed-precondition'});f.cs.url='https://checkout.stripe.com.attacker.invalid';await assert.rejects(f.adapter.checkout(f.cs.id),{code:'data-loss'});});
test('actual Stripe SDK serializes pinned version and idempotency with injected no-network HTTP transport',async()=>{const Stripe=require('../billing/node_modules/stripe'),f=setup(),calls=[],secretKey='sk_test_'+crypto.randomBytes(24).toString('hex');const api=new Stripe(secretKey,{apiVersion:f.s.apiVersion,maxNetworkRetries:0,httpClient:Stripe.createFetchHttpClient(async(url,options)=>{calls.push({url:String(url),options});return new Response(JSON.stringify(f.cs),{status:200,headers:{'content-type':'application/json'}});})});const adapter=createStripe({settings:f.s,secretKey,sdk:api});await adapter.createCheckout({customerId:f.customer.id,binding:'binding',operationId:'wire_stable_operation',expiresAt:1800001800});assert.equal(calls.length,1);assert.equal(new URL(calls[0].url).hostname,'api.stripe.com');const headers=new Headers(calls[0].options.headers);assert.equal(headers.get('stripe-version'),f.s.apiVersion);assert.equal(headers.get('idempotency-key'),'checkout_wire_stable_operation');const body=new URLSearchParams(calls[0].options.body);assert.equal(body.get('line_items[0][price]'),f.s.priceId);assert.equal(body.get('customer'),f.customer.id);assert(!String(calls[0].url).includes(secretKey));});

module.exports={setup};

test('FIN-02: Endive rejects the old wire field with HTTP 400 and accepts the card filter',async()=>{
 const Stripe=require('../billing/node_modules/stripe'),f=setup(),wire=[];
 const secretKey='sk_test_synthetic';
 const api=new Stripe(secretKey,{apiVersion:f.s.apiVersion,maxNetworkRetries:0,
  httpClient:Stripe.createFetchHttpClient(async(target,options)=>{
   const params=new URLSearchParams(options.body),headers=new Headers(options.headers);
   assert.equal(new URL(target).pathname,'/v1/checkout/sessions');
   assert.equal(headers.get('stripe-version'),'2026-11-18.endive');
   wire.push(headers.get('idempotency-key'));
   const old=[...params.keys()].some(k=>k.startsWith('payment_method_types'));
   if(old||wire.at(-1)==='checkout_rejected')
    return new Response(JSON.stringify({error:{type:'invalid_request_error',param:'payment_method_types',
     message:'Synthetic Endive 400 for removed field'}}),{status:400,headers:{'content-type':'application/json'}});
   assert.deepEqual(params.getAll('allowed_payment_method_types[0]'),['card']);
   return new Response(JSON.stringify(f.cs),{headers:{'content-type':'application/json'}});
  })});
 await assert.rejects(api.checkout.sessions.create({payment_method_types:['card']},
  {idempotencyKey:'synthetic_legacy'}),{statusCode:400,param:'payment_method_types'});
 const adapter=createStripe({settings:f.s,secretKey,sdk:api});
 const input={customerId:f.customer.id,binding:'synthetic_binding',expiresAt:1800001800};
 await assert.rejects(adapter.createCheckout({...input,operationId:'rejected'}),err=>
  err.code==='failed-precondition'&&err.checkoutRejected===true&&!err.message.includes('payment_method_types'));
 assert.equal((await adapter.createCheckout({...input,operationId:'verified'})).id,f.cs.id);
 assert.deepEqual(wire,['synthetic_legacy','checkout_rejected','checkout_verified']);
});

test('Checkout rejects missing or non-card effective methods on creation and retrieval',async()=>{
 const input={customerId:'cus_synthetic',binding:'synthetic_binding',operationId:'test_operation',expiresAt:1800001800};
 for(const payment_method_types of [undefined,null,[],['sepa_debit'],['card','link'],['card','card'],'card']){
  const f=setup();f.cs.payment_method_types=payment_method_types;
  await assert.rejects(f.adapter.createCheckout(input),{code:'data-loss'});
  await assert.rejects(f.adapter.checkout(f.cs.id),{code:'data-loss'});
 }
 const f=setup();
 f.cs.allowed_payment_method_types=['card','link'];
 await assert.rejects(f.adapter.checkout(f.cs.id),{code:'data-loss'});
 f.cs.allowed_payment_method_types=null;
 assert.equal((await f.adapter.checkout(f.cs.id)).url,f.cs.url);
});

test('FIN-02 Endive flexible cancel_at is projected from canonical Stripe with the v1 renewal flag',async()=>{
 const {evaluate}=require('../billing/policy.cjs'),f=setup();
 const end=1800775290,start=1798096890,now=1798097381*1000;
 Object.assign(f.sub,{status:'active',billing_mode:{type:'flexible'},cancel_at:end,cancel_at_period_end:false,
  canceled_at:1798097380,cancellation_details:{reason:'cancellation_requested'},ended_at:null});
 f.sub.items.data[0].current_period_start=start;
 f.sub.items.data[0].current_period_end=end;
 f.inv.lines.data[0].period={start,end};
 const current=async()=>evaluate(await f.adapter.snapshot(f.customer.id),
  {customerId:f.customer.id,binding:'synthetic_binding'},f.s,now);
 const canceled=await current();
 assert.equal(canceled.cancelAtPeriodEnd,true);
 assert.equal(canceled.paidUntilMs,end*1000);
 assert.equal(canceled.benefitsAllowed,true);
 // canceled_at alone isn't a schedule when Stripe has cleared cancel_at.
 f.sub.cancel_at=null;
 assert.equal((await current()).cancelAtPeriodEnd,false);
 f.sub.cancel_at_period_end=true;
 assert.equal((await current()).cancelAtPeriodEnd,true);
 f.sub.cancel_at_period_end=false;f.sub.cancel_at=start+1000;
 assert.equal((await current()).paidUntilMs,(start+1000)*1000);
 f.sub.cancel_at='1800775290';
 await assert.rejects(current(),{code:'data-loss'});
});
