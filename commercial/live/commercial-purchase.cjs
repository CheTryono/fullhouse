'use strict';

const {createInitialCheckout}=require('./initial-checkout.cjs');

// The deployed entry does not construct this adapter. Acceptance must verify
// the external contract before an authorized runtime can supply execution.
function commercialPurchase({config,store,provider,authority,clock,executionAccepted=false}){
 if(config.mode!=='live')throw Error('Expected independent commercial identity.');
 const purchase=createInitialCheckout({config,store,provider,authority,clock,executionAccepted});
 return {
  prepare:purchase.prepare,
  approveOrderPolicy:purchase.approveOrderPolicy,
  async command(uid,action,input){
   if(action==='initial-status')return purchase.status(uid);
   if(executionAccepted!==true)throw Error('Commercial payment provider acceptance pending.');
   if(action==='initial-reserve'){await purchase.prepareFromPolicy(uid,input);return {status:'approved'};}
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
