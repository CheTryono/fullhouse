'use strict';
const {hash}=require('../../remote/contract.cjs');

const selectors={
 'checkout.session.completed':row=>row.id,
 'checkout.session.expired':row=>row.id,
 'invoice.paid':row=>row.id,
 'payment_intent.succeeded':row=>row.id,
 'charge.refunded':row=>row.id,
 'refund.updated':row=>row.charge,
 'charge.dispute.created':row=>row.charge,
 'charge.dispute.closed':row=>row.charge
};
const reference=value=>typeof value==='string'&&/^(cs_live|in|pi|ch)_[A-Za-z0-9]{3,120}$/.test(value);

// Call only after verifyWebhook() validates the signature over the raw body.
function purchaseEvents({store,config,purchase,clock=Date.now}){
 return async (event,raw)=>{
  if(config.mode!=='live'||event.livemode!==true||event.api_version!=='2026-11-18.endive'||
     !/^evt_[A-Za-z0-9]{3,120}$/.test(event.id??'')||
     (Object.hasOwn(event,'account')&&event.account!==config.accountId))
   throw Error('Unexpected purchase event scope.');
  if(!Object.hasOwn(selectors,event.type))return false;
  const object=event.data?.object;
  if(object?.livemode!==true)throw Error('Unexpected purchase object mode.');
  const ref=selectors[event.type](object);
  if(!reference(ref))throw Error('Invalid purchase event reference.');
  const index=await store.get('initialProviderIndex',ref);
  const operation=index?.operation??object.metadata?.aldante_initial;
  if(!operation)return false;
  if(!/^[a-f0-9]{64}$/.test(operation))throw Error('Invalid purchase operation reference.');
  const order=await store.get('initialOperationIndex',operation);
  if(!order||index&&index.customerId!==order.customerId||
     !index&&object.customer!==order.customerId||
     object.customer!=null&&object.customer!==order.customerId)
   throw Error('Purchase event belongs to another Customer.');
  const key=hash(JSON.stringify([config.projectId,config.accountId,event.id])),fingerprint=hash(raw);
  const process=await store.transaction(async tx=>{
   if((await tx.get('control','active'))?.webhooks!==true)throw Error('Purchase webhooks closed.');
   const prior=await tx.get('initialEvents',key);
   if(prior&&(prior.fingerprint!==fingerprint||prior.operation!==operation))throw Error('Conflicting purchase event.');
   if(prior?.done)return false;
   if(!prior)tx.put('initialEvents',key,{fingerprint,operation,receivedAt:clock(),done:false});
   return true;
  });
  if(!process)return true;
  const result=await purchase.reconcileEvent(order.uid,operation);
  if(!['paid','expired','review'].includes(result.status))throw Error('Purchase event awaits canonical settlement.');
  await store.transaction(async tx=>{
   const receipt=await tx.get('initialEvents',key);
   if(receipt?.fingerprint!==fingerprint||receipt.operation!==operation)throw Error('Purchase event receipt changed.');
   if(!receipt.done)tx.put('initialEvents',key,{...receipt,done:true});
  });
  return true;
 };
}
module.exports={purchaseEvents};
