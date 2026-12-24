'use strict';
const {noticeId,transition}=require('./renewal.cjs');

// Claim before sending. Only a transport/provider result known to have no
// side effect may use the transient path. Unknown outcomes retain the claim.
async function dispatch({store,noticeId,clock,mail,recipient,render}){
 const at=clock();
 const claim=await store.transaction(async tx=>{
  const row=await tx.get('notices',noticeId);
  if(!row)throw Error('Unknown notice.');
  const changed=transition(row,{type:'begin',at,attempt:row.attempt,expectedRevision:row.revision});
  tx.put('notices',noticeId,changed);
  return changed;
 });
 if(claim.state!=='sending')return claim;
 const outcome=await mail.send({key:noticeId+'-'+claim.attempt,to:recipient,...render(claim)});
 const type={accepted:'accepted',transient:'confirmed-transient-failure',permanent:'confirmed-permanent-failure'}[outcome.status];
 if(!type)return claim;
 return store.transaction(async tx=>{
  const row=await tx.get('notices',noticeId);
  const next=transition(row,{type,at:clock(),attempt:claim.attempt,expectedRevision:claim.revision});
  tx.put('notices',noticeId,next);
  if(type==='accepted')tx.put('mail',noticeId+'-'+claim.attempt,{providerId:outcome.id});
  return next;
 });
}

async function recordDelivery({store,noticeId,attempt,providerEvidence,verify,clock}){
 const evidence=await verify(providerEvidence);
 if(!evidence||typeof evidence.providerId!=='string'||!['delivered','bounced'].includes(evidence.status))throw Error('Unverified delivery.');
 return store.transaction(async tx=>{
  const mail=await tx.get('mail',noticeId+'-'+attempt);
  const row=await tx.get('notices',noticeId);
  if(!mail||mail.providerId!==evidence.providerId)throw Error('Unbound email delivery.');
  const command={type:evidence.status==='delivered'?'delivered':'delivery-failed',at:clock(),attempt,expectedRevision:row.revision};
  if(evidence.status==='delivered')command.deliveredAt=evidence.deliveredAt;
  const next=transition(row,command);
  tx.put('notices',noticeId,next);
  return next;
 });
}

// Run at an operator-approved cutoff ahead of invoice finalization. Even a
// verified subscription update cannot rule out an invoice already in flight.
async function holdRenewal({store,provider,clock,binding,customerId,renewalAt,cutoff}){
 const now=clock();
 if(!Number.isSafeInteger(cutoff)||cutoff<=0||cutoff>=renewalAt||now<cutoff||now>=renewalAt)throw Error('Outside renewal hold window.');
 const id=noticeId(binding,renewalAt);
 const result=await store.transaction(async tx=>{
  const notice=await tx.get('notices',id);
  const existing=await tx.get('holds',id);
  if(existing)return existing;
  if(notice?.state==='delivered'&&notice.delivery==='before-review-threshold')return {state:'delivery-evidenced'};
  const pending={state:'pending',startedAt:now};
  tx.put('holds',id,pending);
  return {...pending,claimed:true};
 });
 if(!result.claimed)return result;
 const sub=await provider.stopRenewal(customerId,binding,'aldante_hold_'+id);
 const confirmed={state:'subscription-stop-observed',subscriptionId:sub.id,at:clock(),invoiceRaceUnverified:true};
 await store.transaction(async tx=>{
  if((await tx.get('holds',id))?.state!=='pending')throw Error('Renewal hold changed.');
  tx.put('holds',id,confirmed);
 });
 return confirmed;
}
module.exports={dispatch,recordDelivery,holdRenewal};
