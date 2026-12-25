'use strict';
const {hash}=require('../../remote/contract.cjs');
const {verifyResend}=require('./mail.cjs');
const {recordDelivery,runDue}=require('./worker.cjs');

function makeMailReceiver({store,secret,clock=Date.now}){
 return async (req,res)=>{
  res.set('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({error:'METHOD'});
  let evidence;
  try{evidence=verifyResend(req.rawBody,req.headers,secret,clock());}
  catch{return res.status(400).json({error:'INVALID_MAIL_EVENT'});}
  try{
   await recordDelivery({store,providerEvidence:evidence,verify:async value=>value,clock});
   return res.status(200).json({received:true});
  }catch{return res.status(503).json({error:'MAIL_REVIEW_REQUIRED'});}
 };
}

// Called by an independent authenticated trigger in a future release.
async function tick({store,clock,execute,observe=state=>store.monitor(state)}){
 const started=clock();
 await runDue({store,clock,execute});
 const status=await observe({now:clock(),limit:20});
 return statusReport(started,status);
}

function statusReport(at,observed){
 if(!Number.isSafeInteger(at)||!observed||!['overdue','uncertain','failedDelivery'].every(key=>
  Number.isSafeInteger(observed[key])&&observed[key]>=0))throw Error('Monitoring state unavailable.');
 return {at,overdue:observed.overdue,uncertain:observed.uncertain,failedDelivery:observed.failedDelivery,
  bounded:observed.bounded===true,operatorReview:observed.overdue+observed.uncertain+observed.failedDelivery>0};
}

// Reconcile a lost send acknowledgment with an observed message ID. This
// transition is for an authenticated operator, not a callback claiming scope.
async function recoverMail({store,noticeId,attempt,providerId,clock,observe}){
 const row=await store.get('notices',noticeId);
 if(row?.state!=='sending'||row.attempt!==attempt)throw Error('No pending send.');
 const messageKey=noticeId+'-'+attempt;
 const canonical=await observe(providerId,messageKey);
 if(canonical?.id!==providerId||canonical.idempotencyKey!==messageKey||canonical.accepted!==true)
  throw Error('Mail receipt not attributable.');
 const id=hash(providerId);
 return store.transaction(async tx=>{
  const latest=await tx.get('notices',noticeId);
  const owner=await tx.get('mailOwner',id);
  const early=await tx.get('mailInbox',id);
  const conflict=await tx.get('mailConflicts',id);
  if(latest?.revision!==row.revision||owner&&owner.messageKey!==messageKey)throw Error('Mail observation changed.');
  const {transition}=require('./renewal.cjs');
  const at=clock();
  let next=transition(latest,{type:'accepted',at,attempt,expectedRevision:latest.revision});
  if(early&&!conflict)next=transition(next,{type:early.status==='delivered'?'delivered':'delivery-failed',
   at,attempt,expectedRevision:next.revision,...(early.status==='delivered'?{deliveredAt:early.deliveredAt}:{})});
  if(conflict)next={...next,deliveryReview:true};
  tx.put('mailOwner',id,{noticeId,attempt,messageKey});
  tx.put('mail',messageKey,{providerId});
  tx.put('notices',noticeId,next);
  return next;
 });
}
module.exports={makeMailReceiver,tick,statusReport,recoverMail};
