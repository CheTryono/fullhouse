'use strict';

// A scheduler may invoke this only through an independently authorized
// operator. Every retry is read-only at Stripe. A lost delivery response is
// resolved by replaying the current signed projection, not by paying again.
function commercialDrain({store,purchase,deliver,enabled=false}){
 return async (limit=20)=>{
  if(!enabled)throw Error('Commercial drain closed.');
  const work=await store.pendingCommercialWork(limit);
  const report={events:0,purchases:0,deliveries:0,needsReview:0};
  for(const key of work.events){
   try{
    const receipt=await store.get('initialEvents',key);
    if(!receipt||receipt.done)continue;
    const order=await store.get('initialOperationIndex',receipt.operation);
    if(!order)throw Error('Missing operation mapping.');
    const state=await purchase.reconcileEvent(order.uid,receipt.operation);
    if(!['paid','expired','review'].includes(state.status))throw Error('Settlement not confirmed.');
    await store.transaction(async tx=>{
     const current=await tx.get('initialEvents',key);
     if(current?.fingerprint!==receipt.fingerprint||current.operation!==receipt.operation)
      throw Error('Receipt changed.');
     if(!current.done)tx.put('initialEvents',key,{...current,done:true});
    });
    report.events++;
    if(state.status==='review')report.needsReview++;
   }catch{report.needsReview++;}
  }
  for(const operation of work.purchases){
   try{
    const order=await store.get('initialOperationIndex',operation);
    if(!order)throw Error('Missing operation mapping.');
    const state=await purchase.reconcileEvent(order.uid,operation);
    if(['paid','expired','review'].includes(state.status))report.purchases++;
    if(state.status==='review')report.needsReview++;
   }catch{report.needsReview++;}
  }
  for(const uid of deliver?work.deliveries:[]){
   try{if(await deliver(uid))report.deliveries++;}
   catch{report.needsReview++;}
  }
  return report;
 };
}
module.exports={commercialDrain};
