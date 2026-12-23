'use strict';
const {randomUUID}=require('node:crypto');
const {identity,fields,hash,fail,isId}=require('../remote/contract.cjs');
const policy=require('./policy.cjs'),DEFAULTS=require('./settings.json'),BETA=require('../beta/settings.json'),commercialPolicy=require('./commercial-policy.cjs'),{notices}=require('./notices.cjs');
const account=uid=>'billingAccounts/'+uid,grant=uid=>'billingEntitlements/'+uid,op=(uid,id)=>account(uid)+'/operations/'+id;
const retiredCheckout=(uid,id)=>account(uid)+'/checkoutRecoveries/'+id;
const CHECKOUT_REQUEST='endive-allowed-card-v1';
function checkPendingCheckout(checkout,operationId){
 if(!checkout||checkout.sessionId)return;
 if(checkout.requestContract!==CHECKOUT_REQUEST||checkout.reviewRequired===true||checkout.operationId!==operationId)
  fail('failed-precondition','Checkout anterior pendiente de conciliación. Conserva su identificador.');
}
const TYPES=new Set(['checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.payment_action_required','invoice.voided','invoice.marked_uncollectible','invoice.upcoming','refund.created','refund.updated','refund.failed','charge.refunded','charge.dispute.created','charge.dispute.updated','charge.dispute.closed']);
function createBilling({db,provider,settings=DEFAULTS,clock=Date.now,operationalClock=clock,simulation=false,sandbox=false}){
 policy.checkSettings(settings,simulation);
 if(!simulation&&db.projectId!==settings.projectId)fail('failed-precondition','Base de pagos de otro proyecto.');
 const read=async key=>(await db.doc(key).get()).data();
 const refs=uid=>[account(uid),grant(uid),'privateBeta/control','privateBetaMembers/'+uid,...(sandbox?['billingControl/sandbox','billingAccess/'+uid]:[])];
 const offset=sandbox?6:4;
 async function transaction(keys,work){return db.runTransaction(async tx=>{const snaps=await tx.getAll(...keys.map(k=>db.doc(k)));return work(snaps.map(x=>x.exists?x.data():null),(key,value)=>tx.set(db.doc(key),value));});}
 function state(value,uid){if(value&&(value.version!==1||value.uid!==uid||value.binding!==policy.binding(settings,uid)))fail('data-loss','Relación de pago incompatible.');return value||{version:1,uid,binding:policy.binding(settings,uid),customerId:null,epoch:0};}
 function access(root,member,required=true){
  if(!root||root.version!==1||root.policyHash!==hash(JSON.stringify(BETA.proposal))||root.externalUsersAuthorized!==false||['enabled','writesEnabled','admissionsEnabled'].some(k=>typeof root[k]!=='boolean'))fail('failed-precondition','Controles de admisión no verificables.');
  const admitted=member?.version===1&&member.enabled===true&&member.synthetic===true&&isId(member.admissionId);
  if(required&&!admitted)fail('permission-denied','Esta cuenta no está admitida al ensayo.');
  return{admitted,open:root.enabled,writes:root.enabled&&root.writesEnabled};
 }
 function authorize(rows,uid,method){
  const a=access(rows[2],rows[3],!sandbox&&method!=='webhook');
  if(!sandbox)return a;
  const c=rows[4],member=rows[5];
  if(!c||c.version!==1||c.mode!=='test'||!['enabled','checkoutEnabled','managementEnabled','webhookEnabled'].every(k=>typeof c[k]==='boolean'))fail('failed-precondition','Controles financieros no verificables.');
  if(!c.enabled)fail('unavailable','El servicio financiero está cerrado.');
  if(!Array.isArray(settings.testUIDs)||!settings.testUIDs.includes(uid)||member?.version!==1||member.enabled!==true||member.synthetic!==true)fail('permission-denied','Cuenta no autorizada para el ensayo financiero.');
  const manage=c.managementEnabled===true,checkout=c.checkoutEnabled&&a.admitted&&a.open&&a.writes;
  if(method==='checkout'&&!checkout||['portal','status','reconcile'].includes(method)&&!manage||method==='webhook'&&!c.webhookEnabled)fail('unavailable','Esta operación financiera está cerrada.');
  return{...a,canCheckout:checkout,canManage:manage};
 }
 function enabled(){if(!settings.enabled)fail('unavailable','Las suscripciones están cerradas.');}
 async function locked(uid,work,method='reconcile'){
  const token=randomUUID();const initial=await transaction(refs(uid),(rows,set)=>{const s=state(rows[0],uid);authorize(rows,uid,method);const ms=operationalClock();if(s.lease&&s.lease.untilMs>ms)fail('unavailable','Hay otra operación de pago en curso; reintenta con el mismo identificador.');s.epoch++;s.lease={token,epoch:s.epoch,untilMs:ms+settings.leaseMs};set(account(uid),s);return s;});
  async function commit(extra,fn){return transaction([...refs(uid),...extra],(rows,set)=>{const s=state(rows[0],uid);authorize(rows,uid,method);if(s.lease?.token!==token||s.lease.epoch!==initial.epoch||s.lease.untilMs<=operationalClock())fail('aborted','La operación perdió su turno. Conserva su identificador y concilia.');return fn(rows,s,set);});}
  try{return await work(initial,commit);}finally{await transaction([account(uid)],([s],set)=>{if(s?.lease?.token===token){s.lease=null;set(account(uid),s);}});}
 }
 async function customer(uid,s,commit){
  const row=await read(grant(uid));if(!s.customerId&&row)fail('failed-precondition','Existe un derecho previo. Se necesita un handoff explícito antes de asociar pagos.');
  if(!s.customerSeed){s.customerSeed={id:randomUUID(),atMs:operationalClock()};await commit([],(_,v,set)=>{v.customerSeed=s.customerSeed;set(account(uid),v);});}
  if(!s.customerId){if(operationalClock()-s.customerSeed.atMs>settings.idempotencyMaxMs)fail('failed-precondition','Respuesta de cliente incierta fuera de la ventana idempotente. Revisión manual requerida.');const c=await provider.createCustomer(s.binding,'customer_'+hash(s.binding+':'+s.customerSeed.id));s.customerId=c.id;}
  const c=await provider.customer(s.customerId);if(c.id!==s.customerId||c.livemode!==false||c.binding!==s.binding||!policy.id(c.id,'cus'))fail('data-loss','Cliente de pagos de otra cuenta o modo.');
  await commit(['billingCustomers/'+c.id],(rows,v,set)=>{const mapping=rows[offset];if(mapping&&(mapping.uid!==uid||mapping.binding!==s.binding)||v.customerId&&v.customerId!==c.id)fail('data-loss','Cliente de pagos ambiguo.');v.customerId=c.id;set(account(uid),v);set('billingCustomers/'+c.id,{version:1,uid,binding:s.binding});});
 }
 async function reconcileLocked(uid,s,commit,eventReceipt=null,event=null){
  if(!s.customerId)return;
  let checkout=null;if(s.checkout?.sessionId){checkout=await provider.checkout(s.checkout.sessionId);if(checkout.id!==s.checkout.sessionId||checkout.customerId!==s.customerId||!['open','complete','expired'].includes(checkout.status))fail('data-loss','Estado de Checkout ajeno o no verificable.');}
  const snapshot=await provider.snapshot(s.customerId,s.disputes||[],event,s.commercial||null),commercial=policy.evaluate(snapshot,{...s.commercial,customerId:s.customerId,binding:s.binding},settings,clock());
  await commit(eventReceipt?[eventReceipt.key]:[],(rows,v,set)=>{
   if(checkout)v.checkout={...v.checkout,verifiedStatus:checkout.status,verifiedAtMs:clock()};
   const current=rows[1];if(current&&(current.source!=='payments-backend'||current.uid!==uid||!v.grantRevision||current.revision!==v.grantRevision))fail('failed-precondition','El derecho cambió fuera de esta relación de pagos. No se sobrescribe.');
   v.notices=notices(v.notices||[],v.commercial,commercial,event,clock());v.commercial=commercial;v.disputes=snapshot.disputeIds||[];
   if(commercial.state==='paid'&&commercial.paidUntilMs>clock()||current){const from=commercial.paidFromMs||current?.validFromMs||0,until=commercial.paidUntilMs||0,active=until>clock()&&commercial.benefitsAllowed===true;const revision=hash(JSON.stringify([v.epoch,commercial,from,until]));const right={version:1,uid,tier:'premium',source:'payments-backend',status:active?'active':'inactive',revision,validFromMs:from,validUntilMs:until};set(grant(uid),right);v.grantRevision=revision;}
   set(account(uid),v);if(eventReceipt)set(eventReceipt.key,{...eventReceipt.data,status:'applied',noticeEvidence:v.notices.filter(n=>n.providerEventId===eventReceipt.data.eventId),appliedAtMs:operationalClock()});
  });
 }
 async function call(request){
  enabled();const uid=identity(request.auth);if(request.app?.appId!==settings.appId||request.app.alreadyConsumed)fail('permission-denied','Aplicación no verificada.');fields(request.data,['method','input']);const{method,input}=request.data;
  if(!['status','checkout','portal','reconcile'].includes(method))fail('invalid-argument','Operación de pago no admitida.');fields(input,method==='checkout'&&sandbox?['operationId','consent']:['checkout','portal'].includes(method)?['operationId']:[]);if(sandbox&&method==='checkout'){require('./legal.cjs').approval(settings.legal);commercialPolicy.consent(input.consent,settings.legal);};if(['checkout','portal'].includes(method)&&!isId(input.operationId))fail('invalid-argument','Identificador de operación inválido.');
  const retirement=method==='checkout'?[retiredCheckout(uid,input.operationId)]:[];
  const checkRetired=record=>{if(record)fail('failed-precondition','Este intento de Checkout fue retirado. Conserva su recibo.');};
  await transaction([...refs(uid),...retirement],(rows,set)=>{
   const s=state(rows[0],uid);authorize(rows,uid,method);
   if(method==='checkout'){checkRetired(rows[offset]);checkPendingCheckout(s.checkout,input.operationId);}
   const minute=Math.floor(operationalClock()/60000);
   s.rate={minute,count:s.rate?.minute===minute?s.rate.count+1:1};
   if(s.rate.count>settings.requestLimitMinute)fail('resource-exhausted','Demasiadas consultas de pago. Espera antes de reintentar.');
   set(account(uid),s);
  });
  if(method==='status')return transaction(refs(uid),(rows)=>policy.view(state(rows[0],uid),rows[1],settings,clock(),authorize(rows,uid,method)));
  await provider.verifyConfiguration(method);
  return locked(uid,async(s,commit)=>{
   if(method==='reconcile'){await reconcileLocked(uid,s,commit);return callStatus(uid);}
   if(method==='checkout')checkPendingCheckout(s.checkout,input.operationId);
   const operation=op(uid,input.operationId),fingerprint=hash(JSON.stringify([method,settings.priceId,settings.monthlyAmount,settings.portalConfigurationId,...(sandbox&&method==='checkout'?[commercialPolicy.policyHash,settings.legal.documentHash]:[])]));
   await commit([operation,...retirement],(rows,v,set)=>{if(method==='checkout')checkRetired(rows[offset+1]);const previous=rows[offset];const a=authorize(rows,uid,method);if(!sandbox&&(!a.open||!a.writes))fail('unavailable','El backend está cerrado o pausado. No se abrirá un nuevo pago.');if(previous&&(previous.method!==method||previous.fingerprint!==fingerprint))fail('already-exists','El identificador pertenece a otro comando.');if(!previous)set(operation,{version:1,method,fingerprint,createdAtMs:operationalClock(),...(sandbox&&method==='checkout'?{consent:{...commercialPolicy.consent(input.consent,settings.legal),acceptedAtMs:clock(),amount:settings.monthlyAmount,currency:settings.currency,interval:settings.interval,binding:v.binding}}:{})});});
   if(method==='portal'&&!s.customerId)fail('failed-precondition','No hay una relación financiera que administrar.');
   await customer(uid,s,commit);
   if(method==='portal'){const prior=await read(operation);if(operationalClock()-prior.createdAtMs>settings.idempotencyMaxMs)fail('failed-precondition','Operación de portal antigua; solicita una nueva explícitamente.');const result=await provider.portal(s.customerId,'portal_'+hash(s.binding+':'+input.operationId));return{url:result.url,mode:simulation?'simulated':'test'};}
   await reconcileLocked(uid,s,commit);s=state(await read(account(uid)),uid);
   if(s.checkout?.sessionId){const previous=await provider.checkout(s.checkout.sessionId);if(previous.customerId!==s.customerId)fail('data-loss','Sesión de otra cuenta.');if(previous.status==='open')return{url:previous.url,mode:simulation?'simulated':'test'};if(s.checkout.operationId===input.operationId)fail('failed-precondition','Esta sesión ya terminó. Concíliala y solicita otra con un identificador nuevo.');}
   const snap=await provider.snapshot(s.customerId,s.disputes||[]);if(snap.subscriptions.some(x=>!['canceled','incomplete_expired'].includes(x.status)))fail('failed-precondition','Ya existe una suscripción. Utiliza Administrar o espera su resolución.');
   if(!s.checkout||s.checkout.sessionId){s.checkout={operationId:input.operationId,atMs:operationalClock(),sessionId:null,requestContract:CHECKOUT_REQUEST};await commit([],(_,v,set)=>{v.checkout=s.checkout;set(account(uid),v);});}
   checkPendingCheckout(s.checkout,input.operationId);
   if(operationalClock()-s.checkout.atMs>settings.idempotencyMaxMs)fail('failed-precondition','Resultado de Checkout incierto; requiere conciliación, no otra suscripción.');
   let checkout;
   try{
    checkout=await provider.createCheckout({customerId:s.customerId,binding:s.binding,operationId:hash(s.binding+':'+s.checkout.operationId),expiresAt:Math.floor(s.checkout.atMs/1000)+(sandbox?3600:1800)});
   }catch(error){
    if(error?.checkoutRejected===true)await commit([],(_,v,set)=>{
     v.checkout={...s.checkout,reviewRequired:true};set(account(uid),v);
    });
    throw error;
   }
   if(checkout.customerId!==s.customerId||!policy.id(checkout.id,'cs')||!['open','complete','expired'].includes(checkout.status))fail('data-loss','Sesión de pago de otra cuenta o estado incompatible.');
   await commit([],(_,v,set)=>{const a=authorize(_,uid,method);if(!a.open||!a.writes)fail('unavailable','El backend cambió; no se entrega una sesión nueva.');v.checkout={...s.checkout,sessionId:checkout.id,verifiedStatus:checkout.status,verifiedAtMs:clock()};set(account(uid),v);});
   const latest=await provider.checkout(checkout.id);if(latest.id!==checkout.id||latest.customerId!==s.customerId)fail('data-loss','La consulta de Checkout pertenece a otra sesión o cuenta.');
   if(latest.status!=='open')fail('failed-precondition','La sesión ya terminó; concilia antes de preparar otro intento.');return{url:latest.url,mode:simulation?'simulated':'test'};
  },method);
 }
 async function callStatus(uid){return transaction(refs(uid),rows=>policy.view(state(rows[0],uid),rows[1],settings,clock(),authorize(rows,uid,'reconcile')));}
 async function webhook(event,payloadHash){
  enabled();if(!policy.id(event?.id,'evt')||event.livemode!==false||event.account)fail('permission-denied','Evento de modo o cuenta no admitidos.');
  if(sandbox){const c=await read('billingControl/sandbox');if(c?.version!==1||c.mode!=='test'||c.enabled!==true||c.webhookEnabled!==true)fail('unavailable','Webhooks cerrados.');}
  const key='billingWebhookReceipts/'+event.id,data={version:1,eventId:event.id,payloadHash,receivedAtMs:operationalClock()};
  const prior=await transaction([key],([p],set)=>{if(p&&p.payloadHash!==payloadHash)fail('already-exists','Evento con contenido diferente.');if(!p)set(key,{...data,status:'received'});return p;});if(prior?.status==='applied'||prior?.status==='ignored')return{received:true,duplicate:true};
  if(!TYPES.has(event.type)){await transaction([key],([p],set)=>set(key,{...p,status:'ignored'}));return{received:true};}
  await provider.verifyConfiguration('webhook');const customerId=await provider.eventCustomer(event),mapping=await read('billingCustomers/'+customerId);if(!mapping){await transaction([key],([p],set)=>set(key,{...p,status:'ignored'}));return{received:true};}
  const result=await locked(mapping.uid,async(s,commit)=>{const receipt=await read(key);if(receipt?.payloadHash!==payloadHash)fail('data-loss','Recibo del evento cambiado.');if(receipt.status==='applied')return{duplicate:true};if(s.customerId!==customerId||s.binding!==mapping.binding)fail('data-loss','Relación del evento incompatible.');await reconcileLocked(mapping.uid,s,commit,{key,data:receipt||data},event);return{};},'webhook');return{received:true,...result};
 }
 return{call,webhook};
}
module.exports={createBilling,TYPES};
