'use strict';
const {hash}=require('../remote/contract.cjs');
// A bounded recent ledger is NOT a delivery log. Signed webhook receipts retain
// event-level evidence separately. A future sender must record its own delivery.
function notices(prior,old={},next,event,ms){
 old=old||{};const rows=[...prior],add=(type,period=next.invoiceId)=>{
  const id=hash(JSON.stringify([type,period,next.paidUntilMs,next.refundedAmount||0,next.state,next.cancelAtPeriodEnd]));
  if(!rows.some(x=>x.id===id))rows.push({id,type,period:period||null,atMs:ms,providerEventId:event?.id||null,delivery:'not-confirmed',amountRefunded:next.refundedAmount||0});
 };
 if(next.invoiceId&&old.invoiceId!==next.invoiceId&&next.benefitsAllowed)add('payment-confirmed');
 if(next.cancelAtPeriodEnd&&!old.cancelAtPeriodEnd)add('renewal-canceled');
 if(['past_due','pending'].includes(next.state)&&old.state!==next.state)add('payment-attention');
 if(old.benefitsAllowed!==next.benefitsAllowed)add('benefits-changed');
 if((old.refundedAmount||0)!==(next.refundedAmount||0))add('refund-observed');
 if(event?.type==='invoice.upcoming')add('renewal-event-observed',event.id);
 return rows.slice(-24);
}
const CONTRACT=Object.freeze({renewalNoticeDays:7,providerEventIsDelivery:false,renewalScheduling:'Stripe Dashboard setting must be configured and delivery tested',partialRefundServiceRetained:true,immediateTermination:'separate legal/support process',noAutomaticMoneyOperations:true});
module.exports={notices,CONTRACT};
