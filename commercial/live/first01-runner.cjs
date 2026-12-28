'use strict';
const {hash}=require('../../remote/contract.cjs');
const {scopeFor,commandHash,decisionHash,createInitialCheckout}=require('./initial-checkout.cjs');
const {verifyApproval}=require('./approval.cjs');
const {createService}=require('./service.cjs');

const {PROJECT,first01Config}=require('./first01-scope.cjs');
const API='2026-11-18.endive';
// Fingerprint of the exact account, product, one-time price and Customer
// reported by the owner. No identifier values belong in the repository.
const TARGET='3dbd6ac66a14e9e4b414013c9e9f36da233acc5bf6f42de58bdaef4dfc46bba7';
const EMPTY=Object.freeze({subscriptions:0,schedules:0,invoices:0,intents:0,charges:0,sessions:0,
 invoicePayments:0,refunds:0,disputes:0,testClocks:0});
const PAID=Object.freeze({...EMPTY,invoices:1,intents:1,charges:1,sessions:1,invoicePayments:1});
const digest=value=>hash(JSON.stringify(value));
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const tz=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'numeric',day:'numeric',
 hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
function civil(ms){
 return Object.fromEntries(tz.formatToParts(ms).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
}
function monthMatches(from,until){
 const start=civil(from),end=civil(until);
 const next=new Date(Date.UTC(start.year,start.month+1,0));
 return end.year===next.getUTCFullYear()&&end.month===next.getUTCMonth()+1&&
  end.day===Math.min(start.day,next.getUTCDate())&&['hour','minute','second'].every(k=>start[k]===end[k]);
}
function sameInventory(actual,expected){
 return !!actual&&Object.keys(actual).length===Object.keys(expected).length&&
  Object.entries(expected).every(([name,count])=>actual[name]===count);
}
function requireEmulator(env){
 if(env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8080'||
    ['GCLOUD_PROJECT','GOOGLE_CLOUD_PROJECT','GCP_PROJECT'].some(key=>env[key]&&env[key]!==PROJECT)||
    env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_CONFIG||env.NODE_TLS_REJECT_UNAUTHORIZED==='0')
  throw Error('Independent loopback emulator environment required.');
}
function readCustomerBinding(bytes){
 const root=JSON.parse(bytes.toString('utf8')),values=new Set();
 function visit(node){
  if(!node||typeof node!=='object')return;
  for(const [key,value] of Object.entries(node)){
   if(['aldante_binding','aldanteBinding','binding'].includes(key)&&typeof value==='string')values.add(value);
   else if(typeof value==='object')visit(value);
  }
 }
 visit(root);
 if(values.size!==1||!hex([...values][0]))throw Error('Customer plan binding missing or ambiguous.');
 return [...values][0];
}
function buildPlan(manifest,receiptBytes,customerPlanBytes,publicKey,commit,target=TARGET){
 const fields=['format','apiVersion','preparationSha256','inventoryChecks','restrictedKeysVerified','preparedInventory',
  'termsHash','customerPlanSha256','termsURL','origin','accountId','productId','oneTimePriceId','customerId',
  'uid','operationId','fromMs','untilMs','checkoutUntilMs','preparedBinding'];
 if(!manifest||Object.keys(manifest).length!==fields.length||!fields.every(key=>Object.hasOwn(manifest,key))||manifest.format!=='aldante-first01-private-v1'||manifest.apiVersion!==API||
    manifest.preparationSha256!==hash(receiptBytes)||manifest.inventoryChecks!==44||manifest.restrictedKeysVerified!==3||
    !sameInventory(manifest.preparedInventory,EMPTY)||!hex(manifest.termsHash)||manifest.customerPlanSha256!==hash(customerPlanBytes)||
    !/^[a-f0-9]{40}$/.test(commit)||typeof publicKey!=='string'||!publicKey.includes('BEGIN PUBLIC KEY'))
  throw Error('Preparation receipt or private manifest differs.');
 const receipt=JSON.parse(receiptBytes.toString('utf8'));
 if(!receipt||typeof receipt!=='object'||Array.isArray(receipt))throw Error('Invalid preparation receipt.');
 const terms=new URL(manifest.termsURL);
 const origin=new URL(manifest.origin);
 if(terms.protocol!=='https:'||terms.origin!==origin.origin||origin.origin!==manifest.origin||
    terms.username||terms.password||terms.search||terms.hash||terms.pathname==='/'||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(terms.hostname)||
    /\.(?:example|test|invalid|localhost|local)$/i.test(terms.hostname))throw Error('Terms scope differs.');
 const {accountId,productId,oneTimePriceId,customerId,uid,operationId,fromMs,untilMs,checkoutUntilMs}=manifest;
 if(digest([accountId,productId,oneTimePriceId,customerId])!==target||
    ![fromMs,untilMs,checkoutUntilMs].every(value=>Number.isSafeInteger(value)&&value>0&&value%1000===0)||
    checkoutUntilMs-fromMs<1860000||checkoutUntilMs-fromMs>86400000||checkoutUntilMs>=untilMs||
    !monthMatches(fromMs,untilMs))throw Error('FIRST-01 target or owner-proposed dates differ.');
 const binding=readCustomerBinding(customerPlanBytes);
 if(binding!==manifest.preparedBinding)throw Error('Prepared Customer binding differs.');
 const config=first01Config({mode:'first-sandbox',projectId:PROJECT,accountId,productId,oneTimePriceId,origin:origin.origin,
  checkoutExpiresAt:checkoutUntilMs/1000},{uid,customerId,binding});
 const input={id:operationId,customerId,legalHash:manifest.termsHash,saveForRenewal:false,fromMs,untilMs,accepted:true};
 const scope=scopeFor(config,uid,input);
 const control={privateAcceptance:true,management:true,publicOpening:false,admissions:false,checkout:false,legalHash:input.legalHash};
 const identityHash=digest([target,PROJECT,commit,manifest.preparationSha256,manifest.customerPlanSha256,binding,uid,customerId,terms.href,hash(publicKey)]);
 const releaseHash=digest([commit,identityHash,scope.operation,fromMs,untilMs,checkoutUntilMs,input.legalHash]);
 const authority={trustedKey:publicKey,identityHash,releaseHash};
 const acceptance={identityHash,releaseHash,receipt:manifest.preparationSha256};
 return {format:'aldante-first01-plan-v1',config,uid,input,scope,control,acceptance,authority,checkoutUntilMs,termsURL:terms.href,
  planHash:digest([releaseHash,scope.binding,checkoutUntilMs])};
}
function approvalContext(plan,phase){
 const {authority,scope}=plan;
 return {identityHash:authority.identityHash,releaseHash:authority.releaseHash,
  action:phase==='open'?'initial-checkout-one-period':'first01-'+phase,
  stateHash:phase==='open'?decisionHash(plan.control,plan.acceptance):digest([plan.planHash,scope.operation,phase]),
  commandHash:phase==='open'?commandHash(scope):digest([plan.planHash,scope.operation,phase,9900,'mxn'])};
}
function createRunner({plan,store,provider,clock=Date.now,reserveLocal,readTerms}){
 const {uid,input,scope,control,acceptance,authority}=plan;
 const engine=createInitialCheckout({config:plan.config,store,provider,authority,clock,executionAccepted:true});
 const service=createService({config:plan.config,store,provider:{},clock});
 const verify=(phase,proof)=>verifyApproval(proof,{trustedKey:authority.trustedKey,now:clock(),context:approvalContext(plan,phase)});
 async function assertRun(){
  const run=await store.get('first01','run');
  if(run?.planHash!==plan.planHash||run.closed)throw Error('Local FIRST-01 run missing or closed.');
  return run;
 }
 async function diagnose(termsProof){
  verify('terms',termsProof);
  if(!readTerms||hash(await readTerms(plan.termsURL))!==input.legalHash)throw Error('Published terms do not match approval.');
  const observed=await provider.inspect(scope);
  if(!sameInventory(observed,EMPTY))throw Error('FIRST-01 inventory is not empty.');
  return {status:'empty-verified',writes:false};
 }
 async function open(proof,termsProof){
  verify('open',proof);
  if(clock()<input.fromMs||plan.checkoutUntilMs-clock()<1860000)throw Error('Outside approved Checkout window.');
  await diagnose(termsProof);
  // Filesystem fence remains even if the emulator is reset.
  reserveLocal(plan.planHash);
  await store.transaction(async tx=>{
   if(await tx.get('first01','run')||await tx.get('control','active'))throw Error('Emulator already has a run.');
   tx.put('first01','run',{planHash:plan.planHash,closed:false});
   tx.put('control','active',control);
   tx.put('acceptance','private',acceptance);
   tx.put('members',scope.binding,{enabled:true,privatePurchase:true});
  });
  await engine.prepare(uid,input,proof);
  return engine.open(uid,input);
 }
 async function recover(){
  await assertRun();
  const observed=await engine.recover(uid);
  const period=await store.get('initialPaidPeriods',scope.binding);
  if(observed.status==='paid'&&(!period||period.paidAt>=plan.checkoutUntilMs))throw Error('Late payment needs review.');
  return {...observed,...(period?{paidEvidence:period}:{})};
 }
 async function accept(proof){
  const receipt=verify('accept',proof);
  const run=await assertRun();
  if(run.accepted||await store.get('approvals',receipt))throw Error('Acceptance already consumed.');
  const first=await recover();
  const repeated=await recover();
  if(first.status!=='paid'||repeated.status!=='paid'||digest(first)!==digest(repeated)||
     !sameInventory(await provider.inspect(scope,{paid:{...first.paidEvidence,status:first.status,sessionId:first.id}}),PAID))throw Error('Paid inventory differs.');
  const previous=await service.membership(uid);
  if(previous.plan!=='premium'||previous.payment?.paidUntilMs!==input.untilMs)throw Error('Unverified paid entitlement.');
  await engine.cancel(uid);
  const next=await service.membership(uid);
  if(next.plan!==previous.plan||next.payment?.paidUntilMs!==previous.payment.paidUntilMs)
   throw Error('Cancellation changed paid access.');
  return store.transaction(async tx=>{
   const latest=await tx.get('first01','run');
   const used=await tx.get('approvals',receipt);
   const veto=await tx.get('renewalVeto',scope.binding);
   if(used||latest?.planHash!==plan.planHash||latest.accepted||latest.closed||!veto||clock()>=proof.expiresAt)
    throw Error('Acceptance changed.');
   tx.put('approvals',receipt,{action:'first01-accept',at:clock()});
   tx.put('first01','run',{...latest,accepted:true});
   return {status:'first01-accepted',writes:'emulator-only',premiumPaidPeriod:true,repeatReadStable:true,renewalVeto:true,
    recurringResources:0,paidInventory:true};
  });
 }
 function close(proof){
  const receipt=verify('close',proof);
  return store.transaction(async tx=>{
   const run=await tx.get('first01','run');
   const used=await tx.get('approvals',receipt);
   if(run?.planHash!==plan.planHash||run.closed||used||clock()>=proof.expiresAt)throw Error('Close scope differs.');
   tx.put('approvals',receipt,{action:'first01-close',at:clock()});
   tx.put('first01','run',{...run,closed:true});
   tx.put('control','active',{privateAcceptance:false,management:false,publicOpening:false,admissions:false,checkout:false});
   return {status:'first01-local-closed',externalRetirementRequired:true};
  });
 }
 return {diagnose,open,recover,accept,close};
}
module.exports={PROJECT,EMPTY,PAID,buildPlan,approvalContext,requireEmulator,sameInventory,createRunner};
