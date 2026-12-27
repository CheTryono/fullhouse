'use strict';
const {hash}=require('../../remote/contract.cjs');
const {stripeBinding}=require('./stripe.cjs');
const {verifyApproval}=require('./approval.cjs');

const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value);
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);

// Separate restricted capability for an independently approved first-purchase
// provider. Neither the default nor the Stripe Live factory supplies it.
function privatePurchase({store,config,provider,authority,clock=Date.now}){
 async function prepare(uid,input,approval){
  if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||!uuid(input?.id)||!hex(input?.legalHash))
   throw Error('Invalid private purchase scope.');
  const binding=stripeBinding(config,uid),operation=hash(JSON.stringify(['private-purchase-v1',binding,input.id]));
  const commandHash=hash(JSON.stringify([operation,binding,input.legalHash,9900,'mxn']));
  return store.transaction(async tx=>{
   const controls=await tx.get('control','active');
   const accepted=await tx.get('acceptance','private');
   const member=await tx.get('members',binding);
   const previous=await tx.get('privatePurchases',binding);
   const initial=await tx.get('initialPurchases',binding);
   const account=await tx.get('accounts',binding);
   const pending=await tx.get('pending',binding);
   const checkout=await tx.get('checkout',binding);
   const stateHash=hash(JSON.stringify([controls,accepted?.receipt??null,binding]));
   const receipt=verifyApproval(approval,{trustedKey:authority.trustedKey,now:clock(),context:{
    action:'private-first-purchase',identityHash:authority.identityHash,releaseHash:authority.releaseHash,stateHash,commandHash}});
   const used=await tx.get('approvals',receipt);
   if(controls?.privateAcceptance!==true||controls.legalHash!==input.legalHash||controls.publicOpening===true||
      controls.admissions===true||controls.checkout===true||accepted?.identityHash!==authority.identityHash||
      accepted?.releaseHash!==authority.releaseHash||member?.enabled!==true||member.privatePurchase!==true||
      previous||initial||account||pending||checkout||used)throw Error('Private purchase unavailable.');
   tx.put('approvals',receipt,{action:'private-first-purchase',stateHash,at:clock()});
   tx.put('privatePurchases',binding,{operation,legalHash:input.legalHash,expiresAt:approval.expiresAt,status:'approved'});
   return operation;
  });
 }
 async function run(uid,input){
  if(!provider||typeof provider.firstPurchase!=='function')throw Error('Private purchase provider unverified.');
  if(!uuid(input?.id)||!hex(input?.legalHash)||input.accepted!==true)throw Error('Missing exact consent.');
  const binding=stripeBinding(config,uid),operation=hash(JSON.stringify(['private-purchase-v1',binding,input.id]));
  const claimed=await store.transaction(async tx=>{
   const controls=await tx.get('control','active');
   const member=await tx.get('members',binding);
   const row=await tx.get('privatePurchases',binding);
   const account=await tx.get('accounts',binding);
   const pending=await tx.get('pending',binding);
   if(controls?.privateAcceptance!==true||controls.legalHash!==input.legalHash||controls.publicOpening===true||
      controls.admissions===true||controls.checkout===true||member?.enabled!==true||member.privatePurchase!==true||
      row?.operation!==operation||row.legalHash!==input.legalHash)throw Error('Private purchase denied.');
   if(row.status==='complete')return row;
   if(row.status!=='approved'||row.expiresAt<=clock()||account||pending)throw Error('Private purchase requires review.');
   tx.put('privatePurchases',binding,{...row,status:'pending',claimedAt:clock()});
   tx.put('pending',binding,{key:operation});
   return row;
  });
  if(claimed.status==='complete')return claimed.result;
  const result=await provider.firstPurchase({binding,operation,legalHash:input.legalHash,amount:9900,currency:'mxn'});
  if(result?.scope!==binding||result.operation!==operation)throw Error('Private result scope unverified.');
  return store.transaction(async tx=>{
   const row=await tx.get('privatePurchases',binding);
   const pending=await tx.get('pending',binding);
   if(row?.operation!==operation||row.status!=='pending'||pending?.key!==operation)throw Error('Private purchase fence changed.');
   tx.put('privatePurchases',binding,{...row,status:'complete',result});
   tx.put('pending',binding,null);
   return result;
  });
 }
 return {prepare,run};
}
module.exports={privatePurchase};
