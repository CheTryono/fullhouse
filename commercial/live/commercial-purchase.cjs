'use strict';

const {createInitialCheckout}=require('./initial-checkout.cjs');

// The deployed entry does not construct this adapter. Acceptance must verify
// the external contract before an authorized runtime can supply execution.
function commercialPurchase({config,store,provider,authority,clock,customers,legalHash,executionAccepted=false}){
 if(config.mode!=='live')throw Error('Expected independent commercial identity.');
 const purchase=createInitialCheckout({config,store,provider,authority,clock,executionAccepted,allowProvision:!!customers});
 return {
  prepare:purchase.prepare,
  approveOrderPolicy:purchase.approveOrderPolicy,
  reconcileEvent:(uid,operation)=>purchase.recover(uid,operation),
  async command(uid,action,input){
   if(action==='initial-status')return purchase.status(uid);
   if(executionAccepted!==true)throw Error('Commercial payment provider acceptance pending.');
   if(['initial-reserve','initial-open'].includes(action)&&legalHash&&input?.legalHash!==legalHash)
    throw Error('Approved public legal version differs.');
   if(action==='initial-reserve'){
    const state=await purchase.status(uid);
    if(customers&&state.provision&&input?.accepted===true&&input.legalHash===state.legalHash&&
       typeof input.id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(input.id))
     await customers.prepare(uid);
    await purchase.prepareFromPolicy(uid,input);
    return {status:'approved'};
   }
   if(action==='initial-open'){
    const result=await purchase.open(uid,input);
    return {status:result.status,...(result.url?{url:result.url}:{})};
   }
   if(action==='initial-recover'){
    const result=await purchase.recover(uid);
    return {status:result.status,...(result.url?{url:result.url}:{})};
   }
   if(action==='initial-cancel'&&input?.accepted===true)return purchase.cancel(uid);
   throw Error('Unknown commercial purchase action.');
  }
 };
}
module.exports={commercialPurchase};
