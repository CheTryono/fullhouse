'use strict';
// No network. Sole provider for the downloadable demonstration and deterministic tests.
const {randomUUID}=require('node:crypto'),{fail}=require('../remote/contract.cjs'),{binding}=require('./policy.cjs');
const ident=p=>p+'_'+randomUUID().replaceAll('-','');
function simulatedProvider(settings,clock){
 const customers=new Map(),checkouts=new Map(),keys=new Map(),states=new Map();
 const own=id=>{if(!customers.has(id))fail('not-found','Cuenta simulada no encontrada.');return customers.get(id);};
 const idem=(key,fn)=>{if(!keys.has(key))keys.set(key,fn());return structuredClone(keys.get(key));};
 const price={id:settings.priceId,product:settings.productId,active:true,currency:'mxn',unit_amount:settings.monthlyAmount,type:'recurring',recurring:{interval:'month',interval_count:1,usage_type:'licensed'},billing_scheme:'per_unit'};
 const provider={async verifyConfiguration(){},async createCustomer(b,key){return idem(key,()=>{const c={id:ident('cus'),livemode:false,binding:b};customers.set(c.id,c);states.set(c.id,{subscriptions:[],disputeHold:false,disputeIds:[]});return c;});},async customer(id){return structuredClone(own(id));},async createCheckout(x){own(x.customerId);return idem('checkout_'+x.operationId,()=>{const c={id:ident('cs'),customerId:x.customerId,status:'open',url:null};c.url=settings.returnOrigin+'/checkout/'+c.id;checkouts.set(c.id,c);return c;});},async checkout(id){if(!checkouts.has(id))fail('not-found','Sesión simulada desconocida.');return structuredClone(checkouts.get(id));},async portal(customerId,key){own(customerId);return idem(key,()=>({url:settings.returnOrigin+'/portal/'+customerId}));},async eventCustomer(e){return e.data.object.customer;},async snapshot(id){const c=own(id);return structuredClone({customerId:id,livemode:false,binding:c.binding,...states.get(id)});}};
 function action(customerId,kind,sessionId){
  own(customerId);const state=states.get(customerId);let sub=state.subscriptions.find(x=>!['canceled','incomplete_expired'].includes(x.status));
  if(['pay','pending','decline'].includes(kind)){const cs=checkouts.get(sessionId);if(!cs||cs.customerId!==customerId||cs.status!=='open')fail('failed-precondition','Sesión simulada ya terminada o ajena.');if(kind==='decline')return 'invoice.payment_failed';if(!sub){sub={id:ident('sub'),customerId,livemode:false,price,quantity:1,hasDiscount:false,hasTrial:false,status:'incomplete',periodEndMs:0};state.subscriptions.unshift(sub);}if(kind==='pending')return 'customer.subscription.updated';cs.status='complete';}
  if(['pay','renew'].includes(kind)){if(!sub)fail('failed-precondition','Falta suscripción.');const from=kind==='renew'?Math.max(clock(),sub.periodEndMs):clock(),d=new Date(from),until=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds());sub.status='active';sub.periodEndMs=until;sub.cancelAtMs=null;sub.cancelAtPeriodEnd=false;sub.invoice={id:ident('in'),customerId,subscriptionId:sub.id,livemode:false,paid:true,currency:'mxn',amountPaid:settings.monthlyAmount,chargeVerified:true,fromMs:from,untilMs:until};return 'invoice.paid';}
  if(!sub)fail('failed-precondition','No hay suscripción simulada que modificar.');
  if(kind==='cancel'){sub.cancelAtPeriodEnd=true;sub.cancelAtMs=sub.periodEndMs;return 'customer.subscription.updated';}
  if(kind==='resume'){if(sub.status!=='active'||!sub.cancelAtPeriodEnd||sub.periodEndMs<=clock()||state.disputeHold||sub.invoice?.refunded||sub.invoice?.paid!==true)fail('failed-precondition','Esta suscripción no admite reactivar la renovación.');sub.cancelAtPeriodEnd=false;sub.cancelAtMs=null;return 'customer.subscription.updated';}
  if(kind==='fail'){sub.invoice={paid:false};sub.status='past_due';return 'invoice.payment_failed';}
  if(kind==='refund'){sub.invoice.refunded=true;return 'charge.refunded';}
  if(kind==='dispute'||kind==='won'){state.disputeHold=kind==='dispute';state.disputeIds=['dp_simulated'];return 'charge.dispute.updated';}
  if(kind==='expire'){sub.status='canceled';sub.endedAtMs=sub.periodEndMs;return 'customer.subscription.deleted';}
  fail('invalid-argument','Acción de demostración no admitida.');
 }
 return{provider,action,checkouts,states,customers};
}
module.exports={simulatedProvider,ident};
