'use strict';
const {hash}=require('../../remote/contract.cjs');
const {verifyApproval}=require('./approval.cjs');
const {checkoutParams}=require('./initial-stripe.cjs');
const {approvalContext,createRunner,EMPTY,sameInventory}=require('./first01-runner.cjs');
const digest=value=>hash(JSON.stringify(value));
const REQUEST_HASH=hash('req_4lzlLtqyHN1lTZ');
const ERROR_TEXT='Invalid payment_method_options[card][setup_future_usage]: must be one of on_session or off_session';
const ORIGINAL_COMMITS=Object.freeze(['6612870d3f8945b9d40854fbbc343481b99bf0f1','fe863c3ee1788488c6194a44cecbcfe8341daa3e']);

function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
 return value;
}
const equal=(a,b)=>digest(canonical(a))===digest(canonical(b));

function repairContext({original,current,evidence,marker,originalApproval}){
 const originalScope=original.scope,currentScope=current.scope;
 const expected=checkoutParams(originalScope,original.config.origin,original.config.checkoutExpiresAt);
 expected.payment_method_options={card:{setup_future_usage:'none'}};
 if(evidence?.status!==400||evidence.type!=='invalid_request_error'||evidence.message!==ERROR_TEXT||
    typeof evidence.requestId!=='string'||hash(evidence.requestId)!==REQUEST_HASH||
    evidence.method!=='POST'||evidence.path!=='/v1/checkout/sessions'||evidence.apiVersion!=='2026-11-18.endive'||
    !equal(evidence.request,expected)||marker?.planHash!==original.planHash||
    !Number.isSafeInteger(marker.at)||marker.at<original.input.fromMs||marker.at>=original.checkoutUntilMs)
  throw Error('FIRST-01 rejection evidence differs.');
 const sameFields=['operation','binding','projectId','accountId','customerId','productId','priceId','legalHash','saveForRenewal','renewalConsentHash'];
 if(sameFields.some(key=>originalScope[key]!==currentScope[key])||original.uid!==current.uid||
    original.termsURL!==current.termsURL||original.acceptance.receipt!==current.acceptance.receipt||
    original.authority.trustedKey!==current.authority.trustedKey||original.planHash===current.planHash)
  throw Error('FIRST-01 repaired identity differs.');
 const consumed=verifyApproval(originalApproval,{trustedKey:original.authority.trustedKey,
  now:marker.at,context:approvalContext(original,'open')});
 const key=originalScope.operation+'_endive_card_v1';
 const evidenceHash=digest(canonical(evidence));
 return {key,consumed,evidenceHash,proofContext:{
  action:'first01-repair-endive-card',identityHash:current.authority.identityHash,releaseHash:current.authority.releaseHash,
  stateHash:digest([original.planHash,consumed,evidenceHash,marker.at]),
  commandHash:digest([current.planHash,key,currentScope.fromMs,currentScope.untilMs,current.checkoutUntilMs,9900,'mxn'])
 }};
}

async function repair({original,current,evidence,marker,originalApproval,approval,termsProof,store,provider,readTerms,
 reserveLocal,clock=Date.now}){
 const {key,consumed,evidenceHash,proofContext}=repairContext({original,current,evidence,marker,originalApproval});
 const verify=()=>verifyApproval(approval,{trustedKey:current.authority.trustedKey,now:clock(),context:proofContext});
 const binding=original.scope.binding,operation=original.scope.operation;
 const runner=createRunner({plan:current,store,provider,readTerms,clock});
 const priorRunner=createRunner({plan:original,store,provider,readTerms,clock});
 const receipt=verify();
 const run=await store.get('first01','run');
 if(run?.closed||run?.accepted||run?.planHash!==original.planHash||run.repair)throw Error('Original FIRST-01 run unavailable.');
 const observed=await provider.inspect(current.scope);
 if(observed.sessions===1){
  const existing=await priorRunner.recover();
  return {...existing,originalSessionRecovered:true};
 }
 if(!sameInventory(observed,EMPTY))throw Error('FIRST-01 inventory is not empty.');
 if(clock()<current.input.fromMs||current.checkoutUntilMs-clock()<1860000||current.checkoutUntilMs-clock()>86400000)
  throw Error('Checkout window expired or not yet authorized.');
 await runner.diagnose(termsProof);
 await store.transaction(async tx=>{
  const active=await tx.get('first01','run');
  const row=await tx.get('initialPurchases',binding);
  const pending=await tx.get('pending',binding);
  const control=await tx.get('control','active');
  const acceptance=await tx.get('acceptance','private');
  const member=await tx.get('members',binding);
  const paid=await tx.get('initialPaidPeriods',binding);
  const veto=await tx.get('renewalVeto',binding);
  const old=await tx.get('approvals',consumed);
  const used=await tx.get('approvals',receipt);
  verify();
  if(active?.planHash!==original.planHash||active.closed||active.accepted||active.repair||used||
     row?.status!=='pending'||!equal(row.scope,original.scope)||row.sessionId||row.cancelRequested||
     row.stateHash!==approvalContext(original,'open').stateHash||pending?.key!==operation||paid||veto||
     !equal(control,original.control)||!equal(acceptance,original.acceptance)||
     member?.enabled!==true||member.privatePurchase!==true||
     old?.action!=='initial-checkout-one-period'||old.stateHash!==approvalContext(original,'open').stateHash)
   throw Error('Original reservation or authorization differs.');
  tx.put('approvals',receipt,{action:proofContext.action,stateHash:proofContext.stateHash,at:clock()});
  tx.put('initialPurchases',binding,{...row,originalScope:row.scope,scope:current.scope});
  tx.put('first01','run',{...active,planHash:current.planHash,originalPlanHash:original.planHash,
   repair:{key,evidenceHash,receipt,at:clock()}});
 });
 // An emulator reset must not permit a second corrected POST. Reserve on disk
 // outside the transaction, and never retry a failed or uncertain effect.
 reserveLocal({key,planHash:current.planHash,evidenceHash});
 verify();
 if(!sameInventory(await provider.inspect(current.scope),EMPTY))throw Error('Inventory changed before corrected Checkout.');
 const final=await store.get('first01','run');
 if(final?.closed||final?.repair?.receipt!==receipt||await store.get('renewalVeto',binding))
  throw Error('Corrected Checkout blocked before POST.');
 verify();
 await provider.create(current.scope,key);
 return runner.recover();
}

module.exports={ORIGINAL_COMMITS,ERROR_TEXT,repairContext,repair};
