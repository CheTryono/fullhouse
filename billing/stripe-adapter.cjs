'use strict';
// Server-only. SDK 23.3.0 / API 2026-11-18.endive, standalone Sandbox only.
const Stripe=require('stripe'),{fail}=require('../remote/contract.cjs'),{id,priceCheck}=require('./policy.cjs');
const key=x=>typeof x==='string'?x:x?.id;
function createStripe({settings:s,secretKey,sdk}){
 if(!s.enabled||s.mode!=='test'||!/^sk_test_[A-Za-z0-9]+$/.test(secretKey||''))fail('failed-precondition','Pagos Sandbox cerrados o credencial de modo incorrecto.');
 for(const [name,prefix]of [['priceId','price'],['productId','prod'],['portalConfigurationId','bpc'],['stripeAccountId','acct']])if(!id(s[name],prefix))fail('failed-precondition','Falta configuración privada del servidor.');
 const api=sdk||new Stripe(secretKey,{apiVersion:s.apiVersion,maxNetworkRetries:0,timeout:15000});
 const test=x=>{if(!x||x.deleted||x.livemode!==false)fail('data-loss','Objeto del proveedor no verificable en Sandbox.');return x;};
 const list=x=>{if(!x||x.has_more!==false||!Array.isArray(x.data)||x.data.length>20)fail('failed-precondition','Inventario de pagos incompleto; requiere revisión.');return x.data;};
 const url=(value,host)=>{let u;try{u=new URL(value);}catch{fail('data-loss','Enlace de pagos inválido.');}if(u.protocol!=='https:'||u.hostname!==host||u.username||u.password)fail('data-loss','Destino de pagos no autorizado.');return u.href;};
 const checkedCustomer=async customerId=>{const c=test(await api.customers.retrieve(customerId));if(c.id!==customerId||!id(c.id,'cus'))fail('data-loss','Cliente diferente.');return{id:c.id,livemode:false,binding:c.metadata?.fullhouse_binding};};
 async function chargeForInvoice(invoice,customerId){
  const payments=list(await api.invoicePayments.list({invoice:invoice.id,limit:20}));
  if(payments.length!==1)fail('failed-precondition','Se requiere un único pago de tarjeta acreditado.');
  const p=test(payments[0]);if(key(p.invoice)!==invoice.id||p.status!=='paid'||p.amount_paid!==s.monthlyAmount||p.currency!==s.currency||p.payment?.type!=='payment_intent')fail('data-loss','Pago de factura no acreditado.');
  const intent=test(await api.paymentIntents.retrieve(key(p.payment.payment_intent)));
  if(key(intent.customer)!==customerId||intent.status!=='succeeded'||intent.currency!==s.currency||intent.amount_received!==s.monthlyAmount)fail('data-loss','Cobro de otra cuenta o importe.');
  const charge=test(await api.charges.retrieve(key(intent.latest_charge)));
  if(key(charge.customer)!==customerId||key(charge.payment_intent)!==intent.id||charge.paid!==true||charge.status!=='succeeded'||charge.currency!==s.currency||charge.amount!==s.monthlyAmount||charge.payment_method_details?.type!=='card')fail('data-loss','Tarjeta o cobro no acreditados.');return charge;
 }
 const session=raw=>{const x=test(raw);return{id:x.id,customerId:key(x.customer),status:x.status,url:x.status==='open'?url(x.url,'checkout.stripe.com'):null};};
 return{
  async verifyConfiguration(){const a=await api.accounts.retrieve();if(a.id!==s.stripeAccountId)fail('data-loss','Cuenta Stripe distinta de la aprobada.');priceCheck(test(await api.prices.retrieve(s.priceId)),s);const p=await api.billingPortal.configurations.retrieve(s.portalConfigurationId);const f=p.features;if(p.livemode!==false||!p.active||!f?.subscription_cancel?.enabled||f.subscription_cancel.mode!=='at_period_end'||f.subscription_update?.enabled!==false||f.subscription_pause?.enabled!==false||f.customer_update?.enabled!==false)fail('failed-precondition','Portal incompatible: solo cancelación al final del período y método de pago.');},
  async createCustomer(binding,idem){return checkedCustomer((await api.customers.create({metadata:{fullhouse_binding:binding,fullhouse_project:s.projectId}},{idempotencyKey:idem})).id);},
  customer:checkedCustomer,
  async createCheckout(x){return session(await api.checkout.sessions.create({mode:'subscription',customer:x.customerId,line_items:[{price:s.priceId,quantity:1}],payment_method_types:['card'],allow_promotion_codes:false,expires_at:x.expiresAt,success_url:s.returnOrigin+'/?billing=return',cancel_url:s.returnOrigin+'/?billing=cancel',subscription_data:{metadata:{fullhouse_binding:x.binding}}},{idempotencyKey:'checkout_'+x.operationId}));},
  async checkout(sessionId){return session(await api.checkout.sessions.retrieve(sessionId));},
  async portal(customerId,idem){const p=await api.billingPortal.sessions.create({customer:customerId,configuration:s.portalConfigurationId,return_url:s.returnOrigin+'/?billing=return'},{idempotencyKey:idem});return{url:url(p.url,'billing.stripe.com')};},
  async eventCustomer(event){const o=event.data?.object;let c;
   if(event.type.startsWith('checkout.session.'))c=test(await api.checkout.sessions.retrieve(o?.id)).customer;
   else if(event.type.startsWith('customer.subscription.'))c=test(await api.subscriptions.retrieve(o?.id)).customer;
   else if(event.type.startsWith('invoice.'))c=test(await api.invoices.retrieve(o?.id)).customer;
   else if(event.type.startsWith('charge.dispute.')){const d=test(await api.disputes.retrieve(o?.id));c=test(await api.charges.retrieve(key(d.charge))).customer;}
   else if(event.type==='charge.refunded')c=test(await api.charges.retrieve(o?.id)).customer;
   if(!id(key(c),'cus'))fail('data-loss','Propietario del evento no verificable.');return key(c);
  },
  async snapshot(customerId,knownDisputes=[],event=null){
   const c=await checkedCustomer(customerId),subscriptions=[],disputeIds=new Set(knownDisputes);let disputeHold=false;
   if(event?.type.startsWith('charge.dispute.'))disputeIds.add(event.data?.object?.id);
   if(disputeIds.size>20)fail('failed-precondition','Demasiadas disputas para conciliación automática.');
   const all=list(await api.subscriptions.list({customer:customerId,status:'all',limit:20}));
   // Sort only terminal history. Never choose arbitrarily between simultaneous live subscriptions.
   all.sort((a,b)=>b.created-a.created);
   for(const raw of all){const x=test(raw);if(key(x.customer)!==customerId)fail('data-loss','Suscripción ajena.');if(['canceled','incomplete_expired'].includes(x.status)){subscriptions.push({id:x.id,customerId,livemode:false,status:x.status,endedAtMs:x.ended_at*1000});continue;}
    const items=list(x.items);if(items.length!==1)fail('failed-precondition','Solo una línea mensual por suscripción.');const item=items[0];
    const normalized={id:x.id,customerId,livemode:false,status:x.status,quantity:item.quantity,price:{...item.price,product:key(item.price.product)},hasDiscount:!!x.discounts?.length||!!item.discounts?.length,hasTrial:!!x.trial_start||!!x.trial_end,cancelAtPeriodEnd:x.cancel_at_period_end,cancelAtMs:x.cancel_at?x.cancel_at*1000:null,periodEndMs:item.current_period_end*1000};
    if(x.latest_invoice){const i=test(await api.invoices.retrieve(key(x.latest_invoice)));if(key(i.customer)!==customerId||key(i.parent?.subscription_details?.subscription)!==x.id)fail('data-loss','Factura de otra suscripción.');normalized.invoice={id:i.id,customerId,subscriptionId:x.id,livemode:false,paid:i.status==='paid',amountPaid:i.amount_paid,currency:i.currency};
     if(i.status==='paid'){const lines=list(i.lines);if(lines.length!==1)fail('failed-precondition','Factura ajustada: requiere revisión.');const l=lines[0];if(key(l.pricing?.price_details?.price)!==s.priceId||l.parent?.subscription_item_details?.proration!==false||l.quantity!==1)fail('data-loss','Línea mensual no acreditada.');const charge=await chargeForInvoice(i,customerId);normalized.invoice={...normalized.invoice,fromMs:l.period.start*1000,untilMs:l.period.end*1000,chargeVerified:true,refunded:charge.amount_refunded>0||charge.refunded===true};if(charge.disputed){const ds=list(await api.disputes.list({charge:charge.id,limit:20}));for(const d of ds)disputeIds.add(d.id);}}
    }subscriptions.push(normalized);
   }
   if(disputeIds.size>20)fail('failed-precondition','Inventario de disputas incompleto.');
   for(const disputeId of disputeIds){if(!id(disputeId,'dp'))fail('data-loss','Disputa inválida.');const d=test(await api.disputes.retrieve(disputeId)),ch=test(await api.charges.retrieve(key(d.charge)));if(key(ch.customer)!==customerId)fail('data-loss','Disputa de otra cuenta.');if(d.status!=='won'&&d.status!=='warning_closed')disputeHold=true;}
   return{customerId,binding:c.binding,livemode:false,subscriptions,disputeIds:[...disputeIds],disputeHold};
  }
 };
}
module.exports={createStripe};
