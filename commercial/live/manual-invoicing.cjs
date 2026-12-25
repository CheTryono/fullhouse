'use strict';
const API_VERSION='2026-11-18.endive';

// Shapes for a separately reviewed non-production acceptance. No SDK method
// is called here. These parameters do not convert the existing Checkout flow.
function subscriptionParams({customer,price,daysUntilDue}){
 if(!/^cus_[A-Za-z0-9]{3,120}$/.test(customer??'')||!/^price_[A-Za-z0-9]{3,120}$/.test(price??'')||
    !Number.isSafeInteger(daysUntilDue)||daysUntilDue<1||daysUntilDue>30)throw Error('Invalid manual invoice scope.');
 return {customer,items:[{price,quantity:1}],collection_method:'send_invoice',
  days_until_due:daysUntilDue,billing_mode:{type:'flexible'}};
}
const holdInvoiceParams=()=>({auto_advance:false});

// Accept only a complete readback, before any action is authorized. In
// Endive, invoice-associated intents are read through Invoice Payments.
function verifyManualHold({subscription,invoice,payments,customer,subscriptionId,invoiceId,periodEnd,catalogPrice,phase}){
 const expectedReason=phase==='initial'?'subscription_create':phase==='renewal'?'subscription_cycle':null;
 const line=invoice?.lines?.data?.[0];
 if(!expectedReason||!Number.isSafeInteger(periodEnd)||periodEnd<=0||subscription?.livemode!==false||subscription.id!==subscriptionId||
    subscription.customer!==customer||subscription.collection_method!=='send_invoice'||
    subscription.items?.has_more!==false||subscription.items.data?.length!==1||
    subscription.items.data[0].price?.id!==catalogPrice||subscription.items.data[0].quantity!==1||
    subscription.items.data[0].current_period_end!==periodEnd||invoice?.livemode!==false||
    invoice.id!==invoiceId||invoice.customer!==customer||invoice.parent?.subscription_details?.subscription!==subscriptionId||
    invoice.billing_reason!==expectedReason||invoice.lines?.has_more!==false||invoice.lines.data?.length!==1||
    line.pricing?.price_details?.price!==catalogPrice||line.quantity!==1||line.period?.end!==periodEnd||
    invoice.collection_method!=='send_invoice'||invoice.status!=='draft'||invoice.auto_advance!==false||
    invoice.automatically_finalizes_at!==null||invoice.status_transitions?.finalized_at!==null||
    invoice.next_payment_attempt!==null||invoice.attempted!==false||invoice.attempt_count!==0||
    invoice.amount_due!==9900||invoice.currency!=='mxn'||payments?.has_more!==false||
    !Array.isArray(payments.data)||payments.data.length!==0)throw Error('Manual protection unverified.');
 return {manualDraftObserved:true,apiVersion:API_VERSION,externalAccepted:false};
}
module.exports={API_VERSION,subscriptionParams,holdInvoiceParams,verifyManualHold};
