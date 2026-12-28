'use strict';
const {isDeepStrictEqual:equal}=require('node:util');
const {hash}=require('../../remote/contract.cjs');
const {verifyApproval}=require('./approval.cjs');
const {approvalContext,PAID,sameInventory}=require('./first01-runner.cjs');
const {createService}=require('./service.cjs');
const digest=value=>hash(JSON.stringify(value));
const DAY=86400000;
const STAGES=['continue-accept','observe-start','observe-finish','retire'];
const OPERATIONAL_COMMIT='3b3aa318800327af7628cb98c972ede17e233bf8';
const OPERATIONAL_PLAN='0793c420e699c91b3885afdfd3860d49ca4564c256c1defbfc273fc5e196e3e9';
const ORIGINAL_PLAN='11668899045bbed83c28487b2df41300db535cd721490d00c57201473c012e2a';

function continuation({plan,original,expiredBytes,commit,now=Date.now()}){
 if(!/^[a-f0-9]{40}$/.test(commit)||commit===OPERATIONAL_COMMIT)throw Error('Continuation commit differs.');
 const old=JSON.parse(expiredBytes);
 const previousReceipt=verifyApproval(old,{trustedKey:plan.authority.trustedKey,now:old.issuedAt,context:approvalContext(plan,'accept')});
 if(!Number.isSafeInteger(now)||old.expiresAt>now)throw Error('Previous acceptance has not expired.');
 const expiredHash=hash(expiredBytes);
 const continuationHash=digest(['first01-continuation-v1',plan.planHash,original.planHash,commit,previousReceipt,expiredHash]);
 return {previousReceipt,expiredHash,continuationHash,
  context(phase){
   if(!STAGES.includes(phase))throw Error('Unknown continuation phase.');
   return {action:'first01-'+phase,identityHash:plan.authority.identityHash,
    releaseHash:continuationHash,stateHash:digest([plan.planHash,previousReceipt,expiredHash]),
    commandHash:digest([continuationHash,phase,plan.scope.operation])};
  }
 };
}
function blocked(code){
 throw Object.assign(Error('FIRST-01 continuation stopped.'),{continuationCode:code});
}

function createContinuation({plan,original,chain,store,provider,clock=Date.now}){
 const {uid,input,scope}=plan;
 const binding=scope.binding,operation=scope.operation;
 const service=createService({config:plan.config,store,provider:{},clock});
 const verify=(phase,proof,now)=>verifyApproval(proof,{trustedKey:plan.authority.trustedKey,now,context:chain.context(phase)});
 async function readSnapshot(tx){
  const run=await tx.get('first01','run');
  const row=await tx.get('initialPurchases',binding);
  const period=await tx.get('initialPaidPeriods',binding);
  const control=await tx.get('control','active');
  const acceptance=await tx.get('acceptance','private');
  const member=await tx.get('members',binding);
  const pending=await tx.get('pending',binding);
  const veto=await tx.get('renewalVeto',binding);
  const previous=await tx.get('approvals',chain.previousReceipt);
  if(run?.planHash!==plan.planHash||run.originalPlanHash!==original.planHash||run.repair?.key!==operation+'_endive_card_v1'||
     run.continuationHash&&run.continuationHash!==chain.continuationHash)blocked('run-identity');
  if(previous)blocked('prior-acceptance-consumed');
  if(!equal(acceptance,original.acceptance)||!equal(control,plan.control)||
     member?.enabled!==true||member.privatePurchase!==true||pending)blocked('local-controls');
  if(row?.status!=='paid'||!equal(row.scope,scope)||!equal(row.originalScope,original.scope)||!row.sessionId||
     period?.operation!==operation||period.fromMs!==input.fromMs||period.untilMs!==input.untilMs||
     !Number.isSafeInteger(period.paidAt)||period.paidAt<input.fromMs||period.paidAt>=plan.checkoutUntilMs||
     period.refunded!==0||period.definitiveDisputeLoss!==false)blocked('paid-period');
  if(veto?.operation!==operation&&veto)blocked('veto-identity');
  return {run,row,period,veto};
 }
 function samePaid(a,b){
  return a.row.sessionId===b.row.sessionId&&equal(a.period,b.period);
 }
 async function observe(snapshot){
  const result=await provider.observe(scope,snapshot.row.sessionId);
  if(result.status!=='paid'||result.operation!==operation||result.customerId!==scope.customerId||
     result.sessionId!==snapshot.row.sessionId||!['invoiceId','intentId','chargeId','paidAt','refunded','definitiveDisputeLoss']
       .every(field=>result[field]===snapshot.period[field]))blocked('paid-readback');
  if(!sameInventory(await provider.inspect(scope,{paid:result}),PAID))blocked('inventory');
  const membership=await service.membership(uid);
  if(membership.plan!=='premium'||membership.payment?.paidUntilMs!==input.untilMs)blocked('membership');
 }
 async function runPhase(phase,proof){
  // A committed receipt can be read back even after the short signature expires.
  const receipt=verify(phase,proof,proof?.issuedAt);
  const replay=record=>{
   if(record.phase!==phase||record.continuationHash!==chain.continuationHash)blocked('receipt-scope');
   return record.result;
  };
  const completed=await store.get('first01ContinuationReceipts',receipt);
  if(completed)return replay(completed);
  verify(phase,proof,clock());
  const observed=await store.transaction(async tx=>{
   const recorded=await tx.get('first01ContinuationReceipts',receipt);
   return recorded?{result:replay(recorded)}:{snapshot:await readSnapshot(tx)};
  });
  if(observed.result)return observed.result;
  const {snapshot}=observed;
  if(snapshot.run.closed)blocked('already-closed');
  if(phase==='continue-accept'){
   if(snapshot.run.accepted)blocked('already-accepted');
  }else if(snapshot.run.accepted!==true||snapshot.run.continuationHash!==chain.continuationHash||!snapshot.veto){
   blocked('acceptance-required');
  }
  if(phase==='observe-start'&&snapshot.run.observation)blocked('observation-already-started');
  if(phase==='observe-finish'&&(!snapshot.run.observation||snapshot.run.observation.finishedAt||
    clock()-snapshot.run.observation.startedAt<DAY))blocked('observation-window');
  if(phase==='retire'&&!snapshot.run.observation?.finishedAt)blocked('observation-required');
  await observe(snapshot);
  const result=await store.transaction(async tx=>{
   const prior=await tx.get('first01ContinuationReceipts',receipt);
   if(prior)return replay(prior);
   const used=await tx.get('approvals',receipt);
   const latest=await readSnapshot(tx);
   const now=clock();
   verify(phase,proof,now);
   if(now<latest.period.paidAt||phase==='observe-finish'&&now-latest.run.observation.startedAt<DAY||
      used||!samePaid(latest,snapshot)||!equal(latest.run,snapshot.run)||latest.run.closed||now>=latest.period.untilMs)
    blocked('state-changed');
   const next={...latest.run,continuationHash:chain.continuationHash};
   let status, timestamps={paidAt:latest.period.paidAt};
   if(phase==='continue-accept'){
    status='first01-accepted';
    next.accepted=true;
    next.expiredAcceptanceHash=chain.expiredHash;
    tx.put('initialPurchases',binding,{...latest.row,cancelRequested:true,url:null});
    if(!latest.veto)tx.put('renewalVeto',binding,{operation,at:now});
   }else if(phase==='observe-start'){
    status='observation-started';
    next.observation={startedAt:now};
    timestamps.startedAt=now;
   }else if(phase==='observe-finish'){
    status='observation-completed';
    next.observation={...latest.run.observation,finishedAt:now};
    timestamps={...timestamps,...next.observation};
   }else{
    status='first01-local-closed';
    next.closed=true;
    tx.put('control','active',{privateAcceptance:false,management:false,publicOpening:false,admissions:false,checkout:false});
   }
   const response={status,...timestamps,paidPeriodUnchanged:true,writes:'emulator-only',
    ...(phase==='retire'?{externalRetirementRequired:true}:{})};
   tx.put('approvals',receipt,{action:chain.context(phase).action,at:now});
   tx.put('first01','run',next);
   tx.put('first01ContinuationReceipts',receipt,{phase,continuationHash:chain.continuationHash,result:response});
   return response;
  });
  if(phase==='continue-accept'){
   const membership=await service.membership(uid);
   if(membership.plan!=='premium'||membership.payment?.paidUntilMs!==input.untilMs)blocked('membership-after-veto');
  }
  return result;
 }
 async function check(){
  const state=await store.transaction(readSnapshot);
  if(state.run.accepted||state.run.closed)blocked('already-accepted');
  return {status:'previous-acceptance-unconsumed',writes:false};
 }
 return {runPhase,check};
}
module.exports={OPERATIONAL_COMMIT,OPERATIONAL_PLAN,ORIGINAL_PLAN,STAGES,continuation,createContinuation};
