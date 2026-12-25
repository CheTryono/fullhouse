'use strict';
const {hash}=require('../../remote/contract.cjs');
const {noticeId,REVIEW_MINIMUM_DAYS}=require('./renewal.cjs');
const {verifyApproval}=require('./approval.cjs');

const POLICY=Object.freeze({mode:'manual-release-candidate',externalAccepted:false});

// This verifies a candidate invariant, not Stripe's ability to enforce it.
// A provider that can charge without this gate is incompatible.
function verifyPreventiveState(observed,{customerId,invoiceId,renewalAt}){
 if(observed?.livemode!==true||observed.customerId!==customerId||observed.invoiceId!==invoiceId||
    observed.renewalAt!==renewalAt||observed.collectionMethod!=='send_invoice'||
    observed.status!=='draft'||observed.autoAdvance!==false||
    observed.paymentIntent!==null||observed.attempted!==false||observed.attemptCount!==0||
    observed.amountDue!==9900||observed.currency!=='mxn')throw Error('Invoice cannot be released safely.');
 return hash(JSON.stringify([customerId,invoiceId,renewalAt,observed.collectionMethod,observed.status,
  observed.autoAdvance,observed.paymentIntent,observed.attempted,observed.attemptCount,observed.amountDue,observed.currency]));
}

async function claimRelease({store,clock,binding,customerId,invoiceId,renewalAt,observed,approval,authority}){
 const now=clock();
 if(!Number.isSafeInteger(now)||now<renewalAt||now-renewalAt>600000)throw Error('Outside the collection review window.');
 const id=noticeId(binding,renewalAt);
 const invoiceHash=verifyPreventiveState(observed,{customerId,invoiceId,renewalAt});
 const operation=hash(JSON.stringify(['aldante-collection-v1',binding,invoiceId,renewalAt]));
 const commandHash=hash(JSON.stringify([operation,invoiceHash,REVIEW_MINIMUM_DAYS]));
 return store.transaction(async tx=>{
  const row=await tx.get('notices',id);
  const prior=await tx.get('collection',operation);
  const account=await tx.get('accounts',binding);
  if(account?.customerId!==customerId||row?.state!=='delivered'||row.delivery!=='before-review-threshold'||
     row.deliveryReview||row.renewalAt!==renewalAt||!Number.isSafeInteger(row.deliveredAt))throw Error('Verified delivery required.');
  if(prior)throw Error('Collection already claimed. Reconcile canonically.');
  const stateHash=hash(JSON.stringify([id,row.revision,row.deliveredAt,invoiceHash]));
  const receipt=verifyApproval(approval,{trustedKey:authority.trustedKey,now:clock(),context:{
   action:'release-renewal-invoice',identityHash:authority.identityHash,releaseHash:authority.releaseHash,stateHash,commandHash}});
  if(await tx.get('approvals',receipt))throw Error('Collection authorization consumed.');
  tx.put('approvals',receipt,{action:'release-renewal-invoice',at:now,stateHash});
  tx.put('collection',operation,{status:'reserved-for-review',invoiceHash,noticeId:id,at:now});
  return {operation,status:'reserved-for-review'};
 });
}

module.exports={POLICY,verifyPreventiveState,claimRelease};
