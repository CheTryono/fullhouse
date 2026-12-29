'use strict';
const {stripeBinding}=require('./stripe.cjs');
const {hash}=require('../../remote/contract.cjs');

function purchaseCustomers({config,store,provider,clock=Date.now,executionAccepted=false,authority,legalHash}){
 function subject(uid){
  if(executionAccepted!==true||config.mode!=='live'||typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))
   throw Error('Customer provisioning closed.');
  return stripeBinding(config,uid);
 }
 async function attach(binding,customerId){
  if(typeof customerId!=='string'||!/^cus_[A-Za-z0-9]{3,120}$/.test(customerId))
   throw Error('Invalid Customer reference.');
  if(await provider.verify(customerId,binding)!==customerId)throw Error('Customer ownership not confirmed.');
  return store.transaction(async tx=>{
   const fence=await tx.get('initialCustomerReservations',binding);
   const old=await tx.get('initialCustomers',binding);
   const reverse=await tx.get('initialCustomerIndex',customerId);
   const historical=await tx.get('customers',customerId);
   if(!fence||old&&old.customerId!==customerId||reverse&&reverse.binding!==binding||historical)
    throw Error('Customer association conflict.');
   if(!old){
    tx.put('initialCustomers',binding,{customerId});
    tx.put('initialCustomerIndex',customerId,{binding});
    tx.put('initialCustomerReservations',binding,{...fence,state:'linked'});
   }
   return customerId;
  });
 }
 return {
  async prepare(uid){
   const binding=subject(uid);
   const key=hash(JSON.stringify(['aldante-one-time-customer',binding]));
   const old=await store.transaction(async tx=>{
    const control=await tx.get('control','active');
    const member=await tx.get('members',binding);
    const order=await tx.get('initialOrderPolicy','active');
    const customer=await tx.get('initialCustomers',binding);
    const fence=await tx.get('initialCustomerReservations',binding);
    const account=await tx.get('accounts',binding);
    if(config.model==='individual-mx-v1'){
     const market=await tx.get('billingMarket',binding);
     if(!require('./individual-config.cjs').verifiedMexicanMarket(market,clock())||
        !authority||order?.identityHash!==authority.identityHash||order.releaseHash!==authority.releaseHash||
        order.legalHash!==legalHash||control?.legalHash!==legalHash||
        order.priceId!==config.oneTimePriceId||order.amount!==9900||order.currency!=='mxn')
      throw Error('Customer market or policy is unverified.');
    }
    if(control?.management!==true||control.privateAcceptance!==true||control.publicOpening===true||
       control.admissions===true||control.checkout===true||member?.enabled!==true||member.privatePurchase!==true||
       order?.enabled!==true||order.expiresAt<=clock()||account)throw Error('Customer provisioning unavailable.');
    if(customer)return customer.customerId;
    if(fence)throw Error('Customer creation requires read-only recovery.');
    tx.put('initialCustomerReservations',binding,{key,state:'pending',startedAt:clock()});
    return null;
   });
   if(old)return old;
   return attach(binding,await provider.create(binding,key));
  },
  // Administrative recovery only. The candidate must come from authenticated
  // Stripe logs or inventory and is verified against the original binding.
  async recover(uid,customerId){return attach(subject(uid),customerId);}
 };
}
module.exports={purchaseCustomers};
