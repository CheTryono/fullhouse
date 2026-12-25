'use strict';
const {hash}=require('../../remote/contract.cjs');
const {verifyApproval}=require('./approval.cjs');
const {noticeId,transition}=require('./renewal.cjs');

// Claim before sending. Only a transport/provider result known to have no
// side effect may use the transient path. Unknown outcomes retain the claim.
async function dispatch({store,noticeId,clock,mail,recipient,render,expectedRevision}){
 const at=clock();
 const claim=await store.transaction(async tx=>{
  const row=await tx.get('notices',noticeId);
  if(!row||expectedRevision!==undefined&&row.revision!==expectedRevision)throw Error('Unknown or changed notice.');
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
  const messageKey=noticeId+'-'+claim.attempt;
  if(type!=='accepted'){
   const next=transition(row,{type,at:clock(),attempt:claim.attempt,expectedRevision:claim.revision});
   tx.put('notices',noticeId,next);
   return next;
  }
  if(typeof outcome.id!=='string'||!outcome.id)throw Error('Unverified provider receipt.');
  const messageId=hash(outcome.id);
  const early=await tx.get('mailInbox',messageId);
  const owner=await tx.get('mailOwner',messageId);
  const conflict=await tx.get('mailConflicts',messageId);
  if(owner&&owner.messageKey!==messageKey)throw Error('Provider receipt already bound.');
  const at=clock();
  const accepted=transition(row,{type,at,attempt:claim.attempt,expectedRevision:claim.revision});
  const observed=early?applyMail(accepted,early,at):accepted;
  const next=conflict?{...observed,deliveryReview:true}:observed;
  tx.put('mail',messageKey,{providerId:outcome.id});
  tx.put('mailOwner',messageId,{noticeId,attempt:claim.attempt,messageKey});
  tx.put('notices',noticeId,next);
  return next;
 });
}

function applyMail(row,evidence,at){
 if(!['provider-accepted','sending'].includes(row.state))return row;
 const command={type:evidence.status==='delivered'?'delivered':'delivery-failed',at,attempt:row.attempt,expectedRevision:row.revision};
 if(evidence.status==='delivered')command.deliveredAt=evidence.deliveredAt;
 return transition(row,command);
}

async function recordDelivery({store,noticeId,attempt,providerEvidence,verify,clock}){
 const evidence=await verify(providerEvidence);
 if(!evidence||typeof evidence.providerId!=='string'||!evidence.providerId||
    !['delivered','bounced'].includes(evidence.status))throw Error('Unverified delivery.');
 const id=hash(evidence.providerId),at=clock();
 if(evidence.status==='delivered'&&(!Number.isSafeInteger(evidence.deliveredAt)||evidence.deliveredAt<=0||evidence.deliveredAt>at))throw Error('Invalid delivery time.');
 return store.transaction(async tx=>{
  const owner=await tx.get('mailOwner',id);
  const old=await tx.get('mailInbox',id);
  if(owner&&noticeId!==undefined&&(owner.noticeId!==noticeId||owner.attempt!==attempt))throw Error('Email belongs to a different attempt.');
  const row=owner?await tx.get('notices',owner.noticeId):null;
  if(old){
   if(old.status!==evidence.status||old.deliveredAt!==evidence.deliveredAt){
    // Conflicting evidence is retained and disqualifies automated release.
    tx.put('mailConflicts',id,{first:old,second:evidence,observedAt:at});
    if(row?.attempt===owner.attempt)tx.put('notices',owner.noticeId,{...row,deliveryReview:true});
   }
   return row??{state:'awaiting-send-receipt'};
  }
  tx.put('mailInbox',id,evidence);
  if(!row||row.attempt!==owner.attempt)return row??{state:'awaiting-send-receipt'};
  const next=applyMail(row,evidence,at);
  tx.put('notices',owner.noticeId,next);
  return next;
 });
}

// Run at an operator-approved cutoff ahead of invoice finalization. Even a
// verified subscription update cannot rule out an invoice already in flight.
async function holdRenewal({store,operator,clock,binding,customerId,renewalAt,cutoff,approval,authority}){
 const now=clock();
 if(!Number.isSafeInteger(cutoff)||cutoff<=0||cutoff>=renewalAt||now<cutoff||now>=renewalAt)throw Error('Outside renewal hold window.');
 const id=noticeId(binding,renewalAt);
 if(typeof operator?.stopRenewal!=='function'||!authority)throw Error('Renewal operator authority missing.');
 const commandHash=hash(JSON.stringify([id,binding,customerId,renewalAt,cutoff]));
 const result=await store.transaction(async tx=>{
  const notice=await tx.get('notices',id);
  const existing=await tx.get('holds',id);
  if(existing)return existing;
  if(notice?.state==='delivered'&&notice.delivery==='before-review-threshold'&&!notice.deliveryReview)return {state:'delivery-evidenced'};
  const stateHash=hash(JSON.stringify([notice?.revision??null,notice?.state??null,notice?.deliveryReview===true]));
  const receipt=verifyApproval(approval,{now:clock(), trustedKey:authority.trustedKey,context:{
   action:'stop-renewal',identityHash:authority.identityHash,releaseHash:authority.releaseHash,stateHash,commandHash}});
  if(await tx.get('approvals',receipt))throw Error('Renewal approval already used.');
  tx.put('approvals',receipt,{action:'stop-renewal',stateHash,at:now});
  const pending={state:'pending',startedAt:now};
  tx.put('holds',id,pending);
  return {...pending,claimed:true};
 });
 if(!result.claimed)return result;
 const sub=await operator.stopRenewal(customerId,binding,'aldante_hold_'+id,renewalAt);
 const confirmed={state:'subscription-stop-observed',subscriptionId:sub.id,at:clock(),invoiceRaceUnverified:true};
 await store.transaction(async tx=>{
  if((await tx.get('holds',id))?.state!=='pending')throw Error('Renewal hold changed.');
  tx.put('holds',id,confirmed);
 });
 return confirmed;
}
async function enqueue({store,noticeId,kind,dueAt}){
 if(!['send','hold'].includes(kind)||typeof noticeId!=='string'||!(/^[a-f0-9]{64}$/).test(noticeId)||
    !Number.isSafeInteger(dueAt)||dueAt<=0)throw Error('Invalid job.');
 const id=hash(JSON.stringify([kind,noticeId]));
 return store.transaction(async tx=>{
  const row=await tx.get('notices',noticeId);
  const existing=await tx.get('jobs',id);
  if(!row||dueAt>=row.renewalAt)throw Error('Invalid notice or deadline.');
  if(existing){
   if(existing.dueAt!==dueAt)throw Error('Job schedule changed.');
   return id;
  }
  tx.put('jobs',id,{noticeId,kind,dueAt,state:'queued'});
  return id;
 });
}

// Independent worker tick. A claimed job is never replayed automatically after
// an uncertain side effect. A monitor reads overdue/claimed jobs for recovery.
async function runDue({store,clock,execute,limit=10}){
 if(!Number.isSafeInteger(limit)||limit<1||limit>20)throw Error('Invalid scheduler limit.');
 const now=clock();
 const jobs=await store.dueJobs(now,limit);
 for(const job of jobs){
  const claim=await store.transaction(async tx=>{
   const row=await tx.get('jobs',job.id);
   if(row?.state!=='queued'||row.dueAt>now)return null;
   tx.put('jobs',job.id,{...row,state:'claimed',claimedAt:now});
   return row;
  });
  if(!claim)continue;
  const result=await execute(claim);
  await store.transaction(async tx=>{
   const row=await tx.get('jobs',job.id);
   if(row?.state!=='claimed'||row.claimedAt!==now)throw Error('Job claim changed.');
   tx.put('jobs',job.id,{...row,state:'complete',result,completedAt:clock()});
  });
 }
}
module.exports={dispatch,recordDelivery,holdRenewal,enqueue,runDue};
