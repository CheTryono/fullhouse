'use strict';
// Server-only. SDK 23.3.0 / API 2026-11-18.endive, standalone Sandbox only.
const Stripe=require('stripe'),{fail,RemoteError}=require('../remote/contract.cjs'),{id,priceCheck}=require('./policy.cjs');
const key=x=>typeof x==='string'?x:x?.id;
function createStripe({settings:s,secretKey,sdk,role='user'}){
 if(!['user','webhook'].includes(role))fail('failed-precondition','Responsabilidad de Stripe incompatible.');
 if(!s.enabled||s.mode!=='test'||! /^(sk|rk)_test_[A-Za-z0-9]+$/.test(secretKey||''))fail('failed-precondition','Pagos Sandbox cerrados o credencial de modo incorrecto.');
 for(const [name,prefix]of [['priceId','price'],['productId','prod'],['portalConfigurationId','bpc'],['stripeAccountId','acct']])if(!id(s[name],prefix))fail('failed-precondition','Falta configuración privada del servidor.');
 const api=sdk||new Stripe(secretKey,{apiVersion:s.apiVersion,maxNetworkRetries:0,timeout:15000});
 const test=x=>{if(!x||x.deleted||x.livemode!==false)fail('data-loss','Objeto del proveedor no verificable en Sandbox.');return x;};
 const list=x=>{if(!x||x.has_more!==false||!Array.isArray(x.data)||x.data.length>20)fail('failed-precondition','Inventario de pagos incompleto; requiere revisión.');return x.data;};
 const url=(value,host)=>{let u;try{u=new URL(value);}catch{fail('data-loss','Enlace de pagos inválido.');}if(u.protocol!=='https:'||u.hostname!==host||u.port||u.username||u.password)fail('data-loss','Destino de pagos no autorizado.');return u.href;};
 const checkedCustomer=async customerId=>{const c=test(await api.customers.retrieve(customerId));if(c.id!==customerId||!id(c.id,'cus'))fail('data-loss','Cliente diferente.');return{id:c.id,livemode:false,binding:c.metadata?.fullhouse_binding};};
 async function chargeForInvoice(invoice,customerId){
  const payments=list(await api.invoicePayments.list({invoice:invoice.id,limit:20}));
  if(payments.length!==1)fail('failed-precondition','Se requiere un único pago de tarjeta acreditado.');
  const p=test(payments[0]);if(key(p.invoice)!==invoice.id||p.status!=='paid'||p.amount_paid!==s.monthlyAmount||p.currency!==s.currency||p.payment?.type!=='payment_intent')fail('data-loss','Pago de factura no acreditado.');
  const intentId=key(p.payment.payment_intent),intent=test(await api.paymentIntents.retrieve(intentId));
  if(intent.id!==intentId||key(intent.customer)!==customerId||intent.status!=='succeeded'||intent.currency!==s.currency||intent.amount_received!==s.monthlyAmount)fail('data-loss','Cobro de otra cuenta o importe.');
  const chargeId=key(intent.latest_charge),charge=test(await api.charges.retrieve(chargeId));
  if(charge.id!==chargeId||!id(charge.id,'ch')||key(charge.customer)!==customerId||key(charge.payment_intent)!==intent.id||charge.paid!==true||charge.status!=='succeeded'||charge.currency!==s.currency||charge.amount!==s.monthlyAmount||charge.payment_method_details?.type!=='card')fail('data-loss','Tarjeta o cobro no acreditados.');return charge;
 }
 async function refundEvidence(charge){
  const refunds=list(await api.refunds.list({charge:charge.id,limit:20}));let amount=0,review=false;const ids=new Set();
  for(const raw of refunds){const r=test(raw);if(!id(r.id,'re')||ids.has(r.id)||key(r.charge)!==charge.id||key(r.payment_intent)!==key(charge.payment_intent)||r.currency!==s.currency||!Number.isSafeInteger(r.amount)||r.amount<=0||r.amount>s.monthlyAmount)fail('data-loss','Reembolso no vinculado al cobro aprobado.');ids.add(r.id);
   if(r.status==='succeeded')amount+=r.amount;else if(!['failed','canceled'].includes(r.status))review=true;
  }
  if(!Number.isSafeInteger(charge.amount_refunded)||charge.amount_refunded!==amount||amount>s.monthlyAmount||charge.refunded!==(amount===s.monthlyAmount))review=true;
  return{amountRefunded:amount,refundReview:review};
 }
 async function invoice(raw,customerId,subscriptionId){
  const i=test(raw);if(!id(i.id,'in')||key(i.customer)!==customerId||key(i.parent?.subscription_details?.subscription)!==subscriptionId)fail('data-loss','Factura de otra suscripción.');
  const n={id:i.id,customerId,subscriptionId,livemode:false,paid:i.status==='paid',amountPaid:i.amount_paid,currency:i.currency,disputes:[]};
  if(!n.paid)return{n,charge:null};
  const lines=list(i.lines);if(lines.length!==1)fail('failed-precondition','Factura ajustada: requiere revisión.');const l=lines[0];
  if(key(l.pricing?.price_details?.price)!==s.priceId||l.parent?.subscription_item_details?.proration!==false||l.quantity!==1||!Number.isSafeInteger(l.period?.start)||!Number.isSafeInteger(l.period?.end)||l.period.end<=l.period.start)fail('data-loss','Línea mensual no acreditada.');
  const charge=await chargeForInvoice(i,customerId);return{charge,n:{...n,fromMs:l.period.start*1000,untilMs:l.period.end*1000,chargeId:charge.id,chargeVerified:true,...await refundEvidence(charge)}};
 }
 const cardOnly=methods=>Array.isArray(methods)&&methods.length===1&&methods[0]==='card';
 const session=raw=>{
  const x=test(raw);
  if(!cardOnly(x.payment_method_types)||x.allowed_payment_method_types!=null&&!cardOnly(x.allowed_payment_method_types))
   fail('data-loss','Checkout no acredita tarjeta como único método efectivo.');
  return {id:x.id,customerId:key(x.customer),status:x.status,url:x.status==='open'?url(x.url,'checkout.stripe.com'):null};
 };
 const adapter={
  async verifyConfiguration(purpose='checkout'){
   if(role==='webhook'&&!['webhook','reconcile'].includes(purpose))fail('permission-denied','La identidad de conciliación solo puede leer.');
   const a=await api.accounts.retrieve();if(a.id!==s.stripeAccountId)fail('data-loss','Cuenta Stripe distinta de la aprobada.');
   if(['reconcile','webhook'].includes(purpose))return;
   if(purpose!=='portal'){
   const product=test(await api.products.retrieve(s.productId));if(product.id!==s.productId||product.active!==true)fail('failed-precondition','Producto no aprobado.');
   const price=test(await api.prices.retrieve(s.priceId));priceCheck({...price,product:key(price.product)},s);
   if(price.tax_behavior!=='inclusive')fail('failed-precondition','El precio final requiere confirmar tratamiento fiscal inclusivo antes de abrir Checkout.');
   }
   const p=await api.billingPortal.configurations.retrieve(s.portalConfigurationId),f=p.features;
   if(p.id!==s.portalConfigurationId||p.livemode!==false||p.active!==true||p.default_return_url!==s.returnOrigin+'/'||f?.subscription_cancel?.enabled!==true||f.subscription_cancel.mode!=='at_period_end'||f.subscription_cancel.proration_behavior!=='none'||f.subscription_update?.enabled!==false||f.subscription_pause?.enabled!==false||f.customer_update?.enabled!==false||f.payment_method_update?.enabled!==true||f.invoice_history?.enabled!==true)fail('failed-precondition','Portal incompatible con la gestión y cancelación aprobadas.');
   const pmId=f.payment_method_update.payment_method_configuration;
   const configs=pmId?[test(await api.paymentMethodConfigurations.retrieve(pmId))]:list(await api.paymentMethodConfigurations.list({limit:20})).filter(x=>x.is_default===true&&x.application===null);
   const pm=configs.length===1?configs[0]:null;
   if(!pm||!id(pm.id,'pmc')||pm.livemode!==false||pm.active!==true||pm.application!==null||pmId&&pm.id!==pmId||pm.card?.available!==true||pm.card?.display_preference?.value!=='on'||Object.entries(pm).some(([k,v])=>v&&typeof v==='object'&&'display_preference'in v&&!['card','apple_pay','google_pay'].includes(k)&&v.display_preference?.value!=='off'))fail('failed-precondition','El portal no acredita tarjeta como único método de pago.');
  },
  async createCustomer(binding,idem){return checkedCustomer((await api.customers.create({metadata:{fullhouse_binding:binding,fullhouse_project:s.projectId}},{idempotencyKey:idem})).id);},
  customer:checkedCustomer,
  async createCheckout(x){
   let raw;
   try{
    raw=await api.checkout.sessions.create({mode:'subscription',customer:x.customerId,line_items:[{price:s.priceId,quantity:1}],allowed_payment_method_types:['card'],allow_promotion_codes:false,automatic_tax:{enabled:false},consent_collection:{terms_of_service:'required'},expires_at:x.expiresAt,success_url:s.returnOrigin+'/?billing=return',cancel_url:s.returnOrigin+'/?billing=cancel',subscription_data:{metadata:{fullhouse_binding:x.binding}}},{idempotencyKey:'checkout_'+x.operationId});
   }catch(error){
    if(error?.statusCode===400)throw Object.assign(new RemoteError('failed-precondition','Stripe rechazó Checkout. Conserva el identificador y concilia.'),{checkoutRejected:true});
    throw error;
   }
   return session(raw);
  },
  async checkout(sessionId){const x=session(await api.checkout.sessions.retrieve(sessionId));if(x.id!==sessionId)fail('data-loss','Sesión distinta.');return x;},
  async portal(customerId,idem){const p=await api.billingPortal.sessions.create({customer:customerId,configuration:s.portalConfigurationId,return_url:s.returnOrigin+'/?billing=return'},{idempotencyKey:idem});return{url:url(p.url,'billing.stripe.com')};},
  async eventCustomer(event){const o=event.data?.object;let c;
   if(event.type.startsWith('checkout.session.'))c=test(await api.checkout.sessions.retrieve(o?.id)).customer;
   else if(event.type.startsWith('customer.subscription.'))c=test(await api.subscriptions.retrieve(o?.id)).customer;
   else if(event.type==='invoice.upcoming'){c=o?.customer;await checkedCustomer(key(c));}
   else if(event.type.startsWith('invoice.'))c=test(await api.invoices.retrieve(o?.id)).customer;
   else if(event.type.startsWith('charge.dispute.')){const d=test(await api.disputes.retrieve(o?.id));c=test(await api.charges.retrieve(key(d.charge))).customer;}
   else if(event.type.startsWith('refund.')){const r=test(await api.refunds.retrieve(o?.id));c=test(await api.charges.retrieve(key(r.charge))).customer;}
   else if(event.type==='charge.refunded')c=test(await api.charges.retrieve(o?.id)).customer;
   if(!id(key(c),'cus'))fail('data-loss','Propietario del evento no verificable.');return key(c);
  },
  async snapshot(customerId,knownDisputes=[],event=null,previous=null){
   const c=await checkedCustomer(customerId),subscriptions=[],disputeIds=new Set(knownDisputes),byCharge=new Map(),reviewIssues=[];
   if(event?.type.startsWith('charge.dispute.'))disputeIds.add(event.data?.object?.id);
   const all=list(await api.subscriptions.list({customer:customerId,status:'all',limit:20}));all.sort((a,b)=>b.created-a.created);
   async function addInvoice(invoiceId,sub){
    if(sub.invoices.some(i=>i.id===invoiceId))return; if(sub.invoices.length>=5)fail('failed-precondition','Demasiados períodos para conciliación automática.');
    const raw=await api.invoices.retrieve(invoiceId);if(raw.id!==invoiceId)fail('data-loss','Factura distinta.');const v=await invoice(raw,customerId,sub.id);sub.invoices.push(v.n);
    if(v.charge){byCharge.set(v.charge.id,v.n);if(v.charge.disputed){for(const d of list(await api.disputes.list({charge:v.charge.id,limit:20})))disputeIds.add(d.id);}}
   }
   for(const raw of all){const x=test(raw);if(!id(x.id,'sub')||key(x.customer)!==customerId)fail('data-loss','Suscripción ajena.');
    if(['canceled','incomplete_expired'].includes(x.status)){subscriptions.push({id:x.id,customerId,livemode:false,status:x.status,endedAtMs:x.ended_at*1000});continue;}
    const items=list(x.items);if(items.length!==1)fail('failed-precondition','Solo una línea mensual por suscripción.');const item=items[0];
    if(x.cancel_at!=null&&(!Number.isSafeInteger(x.cancel_at)||x.cancel_at<=0))fail('data-loss','Fecha de cancelación de Stripe inválida.');
    const n={id:x.id,customerId,livemode:false,status:x.status,quantity:item.quantity,price:{...test(item.price),product:key(item.price.product)},hasDiscount:!!x.discounts?.length||!!item.discounts?.length,hasTrial:!!x.trial_start||!!x.trial_end,cancelAtPeriodEnd:x.cancel_at_period_end,cancelAtMs:x.cancel_at==null?null:x.cancel_at*1000,periodEndMs:item.current_period_end*1000,invoices:[]};
    if(x.latest_invoice){await addInvoice(key(x.latest_invoice),n);n.invoice=n.invoices[0];}
    if(previous?.subscriptionId===x.id&&previous.invoiceId)await addInvoice(previous.invoiceId,n);
    subscriptions.push(n);
   }
   // Charge has no invoice field in this API. Resolve via its PaymentIntent and
   // InvoicePayments; never attach a historical event to the current period by guess.
   async function invoiceForCharge(chargeId){
    if(byCharge.has(chargeId))return byCharge.get(chargeId);
    const ch=test(await api.charges.retrieve(chargeId));if(ch.id!==chargeId||key(ch.customer)!==customerId)fail('data-loss','Movimiento de otra cuenta.');
    const payments=list(await api.invoicePayments.list({payment:{type:'payment_intent',payment_intent:key(ch.payment_intent)},limit:20}));
    if(payments.length!==1)fail('failed-precondition','No se puede vincular el movimiento a un período único.');
    const p=test(payments[0]);if(p.payment?.type!=='payment_intent'||key(p.payment.payment_intent)!==key(ch.payment_intent))fail('data-loss','Relación de pago contradictoria.');
    const raw=test(await api.invoices.retrieve(key(p.invoice))),sub=subscriptions.find(x=>x.id===key(raw.parent?.subscription_details?.subscription));
    if(!sub||!sub.invoices) {if(key(raw.customer)!==customerId)fail('data-loss','Factura ajena.');reviewIssues.push('historical-terminal-period');return null;}
    await addInvoice(raw.id,sub);if(!byCharge.has(chargeId))fail('data-loss','El cargo no coincide con el pago de la factura.');return byCharge.get(chargeId);
   }
   let eventCharge=null;if(event?.type==='charge.refunded')eventCharge=event.data?.object?.id;
   if(event?.type.startsWith('refund.'))eventCharge=key(test(await api.refunds.retrieve(event.data?.object?.id)).charge);
   if(eventCharge){const i=await invoiceForCharge(eventCharge);if(i&&!subscriptions.some(s=>s.invoice?.id===i.id))reviewIssues.push('other-period-refund');}
   if(disputeIds.size>20)fail('failed-precondition','Inventario de disputas incompleto.');
   for(const disputeId of disputeIds){if(!id(disputeId,'dp'))fail('data-loss','Disputa inválida.');const d=test(await api.disputes.retrieve(disputeId));if(d.id!==disputeId||d.currency!==s.currency||!Number.isSafeInteger(d.amount)||d.amount<=0||d.amount>s.monthlyAmount||!['warning_needs_response','warning_under_review','warning_closed','needs_response','under_review','won','lost'].includes(d.status))fail('failed-precondition','Estado de disputa sin contrato.');const i=await invoiceForCharge(key(d.charge));if(i){i.disputes.push({id:d.id,status:d.status});if(!subscriptions.some(s=>s.invoice?.id===i.id))reviewIssues.push('other-period-dispute');}}
   return{customerId,binding:c.binding,livemode:false,subscriptions,disputeIds:[...disputeIds],structuredFinancials:true,reviewIssues:[...new Set(reviewIssues)]};
  }
 };
 if(role==='webhook')for(const name of ['createCustomer','createCheckout','portal'])adapter[name]=async()=>{fail('permission-denied','La identidad de conciliación no crea clientes ni sesiones.');};
 return adapter;
}
module.exports={createStripe};
