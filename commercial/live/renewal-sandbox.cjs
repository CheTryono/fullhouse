'use strict';

const ID=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(value);
const API_VERSION='2026-11-18.endive';

// Parameter shapes only. There is intentionally no Stripe client here.
function pauseCollection(subscription){
 if(subscription?.livemode!==false||!ID(subscription.id,'sub')||
    subscription.collection_method!=='charge_automatically')throw Error('Expected an isolated Sandbox subscription.');
 return {pause_collection:{behavior:'keep_as_draft'}};
}
function testClockParams({frozenTime,clockId}){
 if(!Number.isSafeInteger(frozenTime)||frozenTime<=0)throw Error('Invalid test clock time.');
 if(clockId===undefined)return {frozen_time:frozenTime,name:'Aldante renewal acceptance'};
 if(!ID(clockId,'clock'))throw Error('Invalid test clock scope.');
 return {advance:{frozen_time:frozenTime},customer:{test_clock:clockId}};
}

function observePreventiveHold({subscription,invoice,payments,customerId,subscriptionId,invoiceId}){
 if(!ID(customerId,'cus')||!ID(subscriptionId,'sub')||!ID(invoiceId,'in')||
    subscription?.livemode!==false||subscription.id!==subscriptionId||subscription.customer!==customerId||
    subscription.collection_method!=='charge_automatically'||subscription.pause_collection?.behavior!=='keep_as_draft'||
    subscription.pause_collection.resumes_at!==null||
    invoice?.livemode!==false||invoice.id!==invoiceId||invoice.customer!==customerId||
    invoice.parent?.subscription_details?.subscription!==subscriptionId||invoice.billing_reason!=='subscription_cycle'||
    invoice.status!=='draft'||invoice.auto_advance!==false||invoice.automatically_finalizes_at!==null||
    invoice.status_transitions?.finalized_at!==null||invoice.next_payment_attempt!==null||
    invoice.attempted!==false||invoice.attempt_count!==0||invoice.amount_due!==9900||invoice.currency!=='mxn'||
    payments?.has_more!==false||!Array.isArray(payments.data)||payments.data.length!==0)
  throw Error('Preventive hold unverified. Reconcile before any action.');
 return {observedDraft:true,apiVersion:API_VERSION,externalAccepted:false};
}
module.exports={API_VERSION,pauseCollection,testClockParams,observePreventiveHold};
