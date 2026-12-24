'use strict';
const {hash,fail}=require('../remote/contract.cjs');
const DEFAULTS=require('./settings.json');
function checkSettings(s,simulation=false){
 if(s.version!==1||typeof s.enabled!=='boolean'||typeof s.clientEnabled!=='boolean'||s.mode!=='test'||s.apiVersion!=='2026-11-18.endive'||s.currency!=='mxn'||s.interval!=='month'||!Number.isSafeInteger(s.monthlyAmount)||s.monthlyAmount!==require('./commercial-policy.cjs').POLICY.amount)fail('failed-precondition','Configuración de suscripciones no aprobada.');
 if(s.leaseMs!==180000||s.idempotencyMaxMs!==82800000||s.requestLimitMinute!==20)fail('failed-precondition','Límites de pagos incompatibles.');
 if(simulation){if(!s.projectId.startsWith('demo-')||!/^http:\/\/127\.0\.0\.1:\d+$/.test(s.returnOrigin))fail('failed-precondition','Simulación solo en loopback/demo.');}
 else if(s.projectId!=='fullhouse-staging'||s.appId!=='1:664973716762:web:c8407ddc2d0dc3ef8090a3'||s.returnOrigin!=='https://fullhouse-staging.web.app')fail('failed-precondition','Solo Staging autorizado.');
 return s;
}
const id=(v,prefix)=>typeof v==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9_]{3,120}$').test(v);
const binding=(s,uid)=>hash(s.projectId+':'+uid);
function priceCheck(price,s){
 if(!price||price.id!==s.priceId||price.product!==s.productId||price.active!==true||price.currency!==s.currency||price.unit_amount!==s.monthlyAmount||price.type!=='recurring'||price.recurring?.interval!=='month'||price.recurring?.interval_count!==1||price.recurring?.usage_type!=='licensed'||price.billing_scheme!=='per_unit')fail('failed-precondition','Precio mensual del servidor incompatible.');
}
// Decisions are scoped to the credited invoice/period, never to an unrelated charge.
function evaluate(snapshot,old,s,ms){
 if(!snapshot||snapshot.customerId!==old.customerId||snapshot.binding!==old.binding||snapshot.livemode!==false||!Array.isArray(snapshot.subscriptions)||snapshot.subscriptions.length>20)fail('data-loss','Estado del proveedor no verificable.');
 const candidates=snapshot.subscriptions.filter(x=>!['canceled','incomplete_expired'].includes(x.status));
 if(candidates.length>1)fail('failed-precondition','Hay varias suscripciones; requiere revisión antes de cambiar beneficios.');
 const sub=candidates[0]||snapshot.subscriptions[0],issues=snapshot.reviewIssues||[];
 const base={state:'free',subscriptionId:sub?.id||null,subscriptionStatus:sub?.status||null,paidFromMs:old.paidFromMs||0,paidUntilMs:old.paidUntilMs||0,invoiceId:old.invoiceId||null,cancelAtPeriodEnd:false,observedAtMs:ms,reason:null,benefitsAllowed:false,reviewRequired:issues.length>0,reviewIssues:issues,renewalResolutionRequired:old.renewalResolutionRequired===true};
 if(!sub)return old.subscriptionId?{...base,cancelAtPeriodEnd:old.cancelAtPeriodEnd===true,subscriptionId:old.subscriptionId,subscriptionStatus:old.subscriptionStatus||null,state:'attention',reviewRequired:true,benefitsAllowed:!!old.invoiceId&&old.paidUntilMs>ms&&old.benefitsAllowed!==false&&!['disputed','refunded','ended','expired'].includes(old.state),reason:'No se pudo acreditar de nuevo la suscripción conocida. Requiere revisión y no amplía el período.'}:base;
 if(!id(sub.id,'sub')||sub.customerId!==old.customerId||sub.livemode!==false)fail('data-loss','Suscripción de otra cuenta o modo.');
 if(sub.status==='canceled'||sub.status==='incomplete_expired')return{...base,state:sub.status==='canceled'?'ended':'expired',paidUntilMs:Math.min(base.paidUntilMs,sub.endedAtMs||ms)};
 // Stripe flexible billing can schedule a cancellation by date alone.
 // Keep the v1 response flag as the effective renewal state for older clients.
 const cancelAt=sub.cancelAtMs??null;
 if(cancelAt!==null&&(!Number.isSafeInteger(cancelAt)||cancelAt<=0))fail('data-loss','Fecha de cancelación no verificable.');
 base.cancelAtPeriodEnd=sub.cancelAtPeriodEnd===true||cancelAt!==null;
 const cap=until=>Math.min(until,cancelAt??Infinity);
 priceCheck(sub.price,s);
 if(sub.quantity!==1||sub.hasDiscount||sub.hasTrial)fail('failed-precondition','No se admiten descuentos, pruebas o cantidades alternativas.');
 const invoices=sub.invoices||[sub.invoice].filter(Boolean);if(!Array.isArray(invoices)||invoices.length>5)fail('failed-precondition','Inventario de períodos incompleto.');
 const invoice=(sub.invoice?.paid===true&&sub.invoice.fromMs<=ms&&sub.invoice.untilMs>ms?sub.invoice:invoices.find(i=>i.id===old.invoiceId&&i.paid===true&&i.untilMs>ms))||sub.invoice;
 const keep=old.subscriptionId===sub.id&&!!old.invoiceId&&old.paidUntilMs>ms&&old.benefitsAllowed!==false&&!['disputed','refunded','ended','expired'].includes(old.state);
 const review=reason=>({...base,state:'attention',benefitsAllowed:keep,reviewRequired:true,paidUntilMs:cap(keep?old.paidUntilMs:Math.min(base.paidUntilMs,ms)),reason});
 if(invoice?.paid===true){
  if(!id(invoice.id,'in')||invoice.customerId!==old.customerId||invoice.subscriptionId!==sub.id||invoice.livemode!==false||invoice.currency!==s.currency||invoice.amountPaid!==s.monthlyAmount||!invoice.chargeVerified||!Number.isSafeInteger(invoice.fromMs)||!Number.isSafeInteger(invoice.untilMs)||invoice.fromMs<0||invoice.untilMs<=invoice.fromMs||invoice.fromMs>ms||!Number.isSafeInteger(sub.periodEndMs)||sub.periodEndMs<=invoice.fromMs)fail('data-loss','Pago o período no acreditados.');
  const currentDisputes=invoice.disputes||[];
  if(currentDisputes.some(d=>!['won','warning_closed'].includes(d.status))||snapshot.structuredFinancials!==true&&snapshot.disputeHold)return{...base,paidFromMs:invoice.fromMs,paidUntilMs:cap(Math.min(invoice.untilMs,sub.periodEndMs)),invoiceId:invoice.id,state:'disputed',benefitsAllowed:false,reviewRequired:true,reason:'El período vigente tiene una disputa en revisión. Los datos se conservan.'};
  if(invoice.refundReview)return review('Se necesita revisar el reembolso de este período. No se amplían beneficios sin acreditarlos.');
  const refunded=invoice.amountRefunded??(invoice.refunded?s.monthlyAmount:0);
  if(!Number.isSafeInteger(refunded)||refunded<0||refunded>s.monthlyAmount)return review('El importe reembolsado necesita revisión.');
  const from=invoice.fromMs,until=cap(Math.min(invoice.untilMs,sub.periodEndMs)),credited={...base,paidFromMs:from,paidUntilMs:until,invoiceId:invoice.id,refundedAmount:refunded,chargeId:invoice.chargeId||null};
  if(refunded===s.monthlyAmount)return{...credited,state:'refunded',benefitsAllowed:false,paidUntilMs:Math.min(until,ms),renewalResolutionRequired:true,reviewRequired:true,reason:'Se devolvió íntegramente el período vigente. Revisa por separado las próximas renovaciones; tus datos se conservan.'};
  if(!['active','past_due','unpaid'].includes(sub.status))return review('El proveedor aún no confirma el estado de la suscripción.');
  if(sub.status!=='active'&&!keep)return review('No se amplía el período de una suscripción sin pago vigente acreditado.');
  return{...credited,state:sub.status==='active'?'paid':'past_due',benefitsAllowed:until>ms,reason:refunded>0?'Reembolso parcial registrado; conservas el servicio del período contratado.':base.reviewRequired?'Hay movimientos de otros períodos pendientes de revisión; no modifican este período acreditado.':null};
 }
 if(!['active','past_due','unpaid','incomplete'].includes(sub.status))return review('El proveedor aún no confirma el estado de la suscripción.');
 return{...base,state:['past_due','unpaid'].includes(sub.status)?'past_due':'pending',benefitsAllowed:keep,paidUntilMs:cap(keep?old.paidUntilMs:Math.min(base.paidUntilMs,ms)),reason:'El pago no está confirmado. No se amplía el período pagado.'};
}
function view(state,grant,s,ms,access){
 const effective=grant?.version===1&&grant.tier==='premium'&&Object.keys(grant).sort().join(',')==='revision,source,status,tier,uid,validFromMs,validUntilMs,version'&&typeof grant.revision==='string'&&Number.isSafeInteger(grant.validFromMs)&&Number.isSafeInteger(grant.validUntilMs)&&grant?.uid===state.uid&&grant.source==='payments-backend'&&grant.status==='active'&&grant.validFromMs<=ms&&ms<grant.validUntilMs;
 const c=state.commercial||{},hasSubscription=!!c.subscriptionId,terminal=['canceled','incomplete_expired'].includes(c.subscriptionStatus)||['ended','expired'].includes(c.state)&&!c.subscriptionStatus,history=hasSubscription&&terminal,checkoutOpen=state.checkout?.verifiedStatus==='open',financialState=hasSubscription?(history?'history':'subscription'):checkoutOpen?'checkout':'free';
 return{financialState,checkoutOpen,canResume:!!(effective&&c.state==='paid'&&c.subscriptionStatus==='active'&&c.cancelAtPeriodEnd&&!c.reviewRequired&&!c.renewalResolutionRequired),version:1,mode:'simulated-or-sandbox',plan:effective?'premium':'free',paymentState:state.commercial?.state==='paid'&&state.commercial.paidUntilMs<=ms?'expired':state.commercial?.state||'free',amount:s.monthlyAmount,currency:s.currency,interval:'month',experimental:false,reviewRequired:state.commercial?.reviewRequired===true,renewalResolutionRequired:state.commercial?.renewalResolutionRequired===true,cancelAtPeriodEnd:!terminal&&c.cancelAtPeriodEnd===true&&(!c.paidUntilMs||ms<c.paidUntilMs),periodEndMs:state.commercial?.paidUntilMs||null,observedAtMs:state.commercial?.observedAtMs||null,reason:state.commercial?.reason||null,backendOpen:access.open,writesEnabled:access.writes,admitted:access.admitted,limits:require('../beta/settings.json').proposal[effective?'premium':'free'],legalHash:s.legal?.documentHash||null,legalReady:s.legal?.approved===true,canCheckout:(!hasSubscription||history)&&!c.reviewRequired&&!c.renewalResolutionRequired&&(access.canCheckout??(access.admitted&&access.open&&access.writes))&&(!s.testUIDs||s.legal?.approved===true),canManage:!!state.customerId&&hasSubscription&&(access.canManage??(access.admitted&&access.open&&access.writes)),commercialPolicyHash:require('./commercial-policy.cjs').policyHash,existingPhotosPreserved:true};
}
module.exports={checkSettings,id,binding,priceCheck,evaluate,view};
