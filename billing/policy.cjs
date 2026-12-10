'use strict';
const {hash,fail}=require('../remote/contract.cjs');
const DEFAULTS=require('./settings.json');
function checkSettings(s,simulation=false){
 if(s.version!==1||typeof s.enabled!=='boolean'||typeof s.clientEnabled!=='boolean'||s.mode!=='test'||s.apiVersion!==DEFAULTS.apiVersion||s.currency!=='mxn'||s.interval!=='month'||!Number.isSafeInteger(s.monthlyAmount)||s.monthlyAmount<100||s.monthlyAmount>100000)fail('failed-precondition','Configuración de suscripciones no aprobada.');
 if(s.leaseMs!==180000||s.idempotencyMaxMs!==82800000||s.requestLimitMinute!==20)fail('failed-precondition','Límites de pagos incompatibles.');
 if(simulation){if(!s.projectId.startsWith('demo-')||!/^http:\/\/127\.0\.0\.1:\d+$/.test(s.returnOrigin))fail('failed-precondition','Simulación solo en loopback/demo.');}
 else if(s.projectId!==DEFAULTS.projectId||s.appId!==DEFAULTS.appId||s.returnOrigin!==DEFAULTS.returnOrigin)fail('failed-precondition','Solo Staging autorizado.');
 return s;
}
const id=(v,prefix)=>typeof v==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9_]{3,120}$').test(v);
const binding=(s,uid)=>hash(s.projectId+':'+uid);
function priceCheck(price,s){
 if(!price||price.id!==s.priceId||price.product!==s.productId||price.active!==true||price.currency!==s.currency||price.unit_amount!==s.monthlyAmount||price.type!=='recurring'||price.recurring?.interval!=='month'||price.recurring?.interval_count!==1||price.recurring?.usage_type!=='licensed'||price.billing_scheme!=='per_unit')fail('failed-precondition','Precio mensual del servidor incompatible.');
}
function evaluate(snapshot,old,s,ms){
 if(!snapshot||snapshot.customerId!==old.customerId||snapshot.binding!==old.binding||snapshot.livemode!==false||!Array.isArray(snapshot.subscriptions)||snapshot.subscriptions.length>20)fail('data-loss','Estado del proveedor no verificable.');
 const candidates=snapshot.subscriptions.filter(x=>!['canceled','incomplete_expired'].includes(x.status));
 if(candidates.length>1)fail('failed-precondition','Hay varias suscripciones; requiere revisión antes de cambiar beneficios.');
 const sub=candidates[0]||snapshot.subscriptions[0];
 const base={state:'free',subscriptionId:sub?.id||null,paidFromMs:old.paidFromMs||0,paidUntilMs:old.paidUntilMs||0,invoiceId:old.invoiceId||null,cancelAtPeriodEnd:false,observedAtMs:ms,reason:null};
 if(snapshot.disputeHold)return{...base,state:'disputed',paidUntilMs:Math.min(base.paidUntilMs,ms),reason:'Hay una disputa pendiente de resolución.'};
 if(!sub)return base;
 if(!id(sub.id,'sub')||sub.customerId!==old.customerId||sub.livemode!==false)fail('data-loss','Suscripción de otra cuenta o modo.');
 if(sub.status==='canceled'||sub.status==='incomplete_expired')return{...base,state:sub.status==='canceled'?'ended':'expired',paidUntilMs:Math.min(base.paidUntilMs,sub.endedAtMs||ms)};
 priceCheck(sub.price,s);
 if(sub.quantity!==1||sub.hasDiscount||sub.hasTrial)fail('failed-precondition','No se admiten descuentos, pruebas o cantidades alternativas.');
 const invoice=sub.invoice;
 if(invoice?.refunded)return{...base,state:'refunded',paidUntilMs:Math.min(base.paidUntilMs,ms),reason:'Se reembolsó total o parcialmente el período vigente.'};
 if(invoice?.paid===true){
  if(invoice.customerId!==old.customerId||invoice.subscriptionId!==sub.id||invoice.livemode!==false||invoice.currency!==s.currency||invoice.amountPaid!==s.monthlyAmount||!invoice.chargeVerified||!Number.isSafeInteger(invoice.fromMs)||!Number.isSafeInteger(invoice.untilMs)||invoice.fromMs<0||invoice.untilMs<=invoice.fromMs||invoice.fromMs>ms||!Number.isSafeInteger(sub.periodEndMs)||sub.periodEndMs<=invoice.fromMs)fail('data-loss','Pago o período no acreditados.');
  if(sub.status!=='active')return{...base,state:'attention',reason:'El proveedor aún no confirma una suscripción activa.'};
  return{...base,state:'paid',paidFromMs:invoice.fromMs,paidUntilMs:Math.min(invoice.untilMs,sub.periodEndMs,sub.cancelAtMs||Infinity),cancelAtPeriodEnd:sub.cancelAtPeriodEnd===true,invoiceId:invoice.id};
 }
 const keep=old.subscriptionId===sub.id&&!!old.invoiceId&&old.paidUntilMs>ms;
 return{...base,state:['past_due','unpaid'].includes(sub.status)?'past_due':'pending',paidUntilMs:keep?old.paidUntilMs:Math.min(base.paidUntilMs,ms),reason:'El pago no está confirmado. No se amplía el período pagado.'};
}
function view(state,grant,s,ms,access){
 const effective=grant?.version===1&&grant.tier==='premium'&&Object.keys(grant).sort().join(',')==='revision,source,status,tier,uid,validFromMs,validUntilMs,version'&&typeof grant.revision==='string'&&Number.isSafeInteger(grant.validFromMs)&&Number.isSafeInteger(grant.validUntilMs)&&grant?.uid===state.uid&&grant.source==='payments-backend'&&grant.status==='active'&&grant.validFromMs<=ms&&ms<grant.validUntilMs;
 return{version:1,mode:'simulated-or-sandbox',plan:effective?'premium':'free',paymentState:state.commercial?.state==='paid'&&state.commercial.paidUntilMs<=ms?'expired':state.commercial?.state||'free',amount:s.monthlyAmount,currency:s.currency,interval:'month',experimental:true,cancelAtPeriodEnd:state.commercial?.cancelAtPeriodEnd===true,periodEndMs:state.commercial?.paidUntilMs||null,observedAtMs:state.commercial?.observedAtMs||null,reason:state.commercial?.reason||null,backendOpen:access.open,writesEnabled:access.writes,admitted:access.admitted,limits:require('../beta/settings.json').proposal[effective?'premium':'free'],existingPhotosPreserved:true};
}
module.exports={checkSettings,id,binding,priceCheck,evaluate,view};
