'use strict';
const P=require('./financial-staging-plan.cjs');
const C=require('./financial-staging-controls.cjs');
const policy=require('../billing/policy.cjs');
const commercial=require('../billing/commercial-policy.cjs');
const {isId}=require('../remote/contract.cjs');

const digest=value=>P.hash(P.canonical(value));
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const exact=(value,fields)=>value&&Object.keys(value).sort().join(',')===fields.sort().join(',');
const flags=['enabled','checkoutEnabled','managementEnabled','webhookEnabled'];
const value=s=>s.exists?s.data():null;

// Historical bytes are read only. Compare the two complete plans and require a
// new release of the same trial, so this route cannot become a fresh admission.
function continuation(original,r){
 const {plan:p,privateConfig:c}=r;
 const {planHash,...body}=original||{};
 const releaseBody={files:body.files,settings:body.settings,config:body.config,env:body.env,sources:body.sourceHashes,commit:body.commit};
 if(!hex(planHash)||planHash!==digest(body)||!hex(body.releaseHash)||body.releaseHash!==digest(releaseBody)||
    body.version!==1||body.mode!=='PLAN_ONLY_NO_NETWORK'||body.variant!=='trial'||p.variant!=='trial'||
    body.project!=='fullhouse-staging'||p.project!==body.project||body.region!=='us-central1'||p.region!==body.region||
    body.configHash!==digest(c)||p.configHash!==body.configHash||body.trialId!==c.trialId||p.trialId!==c.trialId||
    body.createdAtMs!==c.createdAtMs||p.createdAtMs!==c.createdAtMs||body.expiresAtMs!==c.expiresAtMs||p.expiresAtMs!==c.expiresAtMs||
    digest(body.settings)!==digest(p.settings)||digest(body.config)!==digest(p.config)||
    digest(body.secretVersions)!==digest(c.secretVersions)||digest(p.secretVersions)!==digest(c.secretVersions)||
    digest(body.protectedUIDs)!==digest(c.protectedUIDs)||digest(p.protectedUIDs)!==digest(c.protectedUIDs)||
    p.releaseHash===body.releaseHash)
  throw Error('Los planes no conservan el alcance, la ventana, los textos y las versiones de FIN-02.');
 return planHash;
}

function validate(r,command,originalPlanHash,{endiveTerms=false}={}){
 const c=r.privateConfig;
 if(!exact(command,['action','originalPlanHash','uid','operationId','expectedStateHash','evidence'])||
    command.action!=='retire-rejected-checkout'||command.originalPlanHash!==originalPlanHash||
    !hex(originalPlanHash)||!c.testUIDs.includes(command.uid)||c.protectedUIDs.includes(command.uid)||
    !isId(command.operationId)||!hex(command.expectedStateHash))
  throw Error('Comando de conciliación incompatible.');
 const evidence=command.evidence,binding=policy.binding(r.plan.settings,command.uid);
 if(!exact(evidence,['disposition','httpStatus','parameter','requestId','customerId','idempotencyKey','stripeAccountId','inventoryHash','observedAtMs'])||
    evidence.disposition!=='sandbox-inventory-complete-no-effect'||evidence.httpStatus!==400||
    evidence.parameter!==(endiveTerms?'public_details.terms_of_service_url':'payment_method_types')||!policy.id(evidence.requestId,'req')||!policy.id(evidence.customerId,'cus')||
    evidence.idempotencyKey!=='checkout_'+P.hash(binding+':'+command.operationId)||
    evidence.stripeAccountId!==c.stripeAccountId||!hex(evidence.inventoryHash)||
    !Number.isSafeInteger(evidence.observedAtMs))
  throw Error('Evidencia de rechazo sin efectos incompleta o ajena.');
 return binding;
}
function scope(db,r,command,originalPlanHash,{endiveTerms=false}={}){
 const binding=validate(r,command,originalPlanHash,{endiveTerms}),c=r.privateConfig;
 const account='billingAccounts/'+command.uid;
 const record=account+'/operations/'+command.operationId;
 const receipt=account+'/checkoutRecoveries/'+command.operationId;
 const keys=[...C.keys(c),'privateBeta/control','privateBetaMembers/'+command.uid,
  account,'billingEntitlements/'+command.uid,'billingCustomers/'+command.evidence.customerId,record,receipt,...C.protectedPaths(c)];
 return {refs:keys.map(path=>db.doc(path)),account:db.doc(account),receipt:db.doc(receipt),binding,endiveTerms,
  fingerprint:digest({planHash:r.plan.planHash,command})};
}
function assess(rows,r,command,s,now){
 const [root,a,b,data,member,account,entitlement,mapping,operation,receipt]=rows;
 const c=r.privateConfig,p=r.plan,pending=account?.checkout;
 if(receipt&&(receipt.version!==1||receipt.status!=='rejected-checkout-retired'||receipt.fingerprint!==s.fingerprint||
    receipt.originalOperationHash!==digest(operation)||receipt.checkout?.operationId!==command.operationId||
    receipt.checkout.sessionId!==null))
  throw Error('Existe otro recibo para el ID original. Conservar y revisar.');
 const consent=operation?.consent;
 const noRights=!entitlement&&!account?.grantRevision&&(!account?.commercial||
  account.commercial.state==='free'&&!account.commercial.subscriptionId&&!account.commercial.invoiceId&&
  !account.commercial.paidUntilMs&&account.commercial.benefitsAllowed===false&&!account.commercial.reviewRequired);
 const closed=root?.version===1&&root.mode==='test'&&root.trialId===c.trialId&&root.scopeHash===digest(c.testUIDs)&&
  flags.every(flag=>root[flag]===false)&&[a,b].every(access=>access?.version===1&&access.trialId===c.trialId&&
   access.synthetic===true&&access.enabled===false);
 const eligible=!receipt&&closed&&data?.version===1&&data.admissionsEnabled===false&&data.externalUsersAuthorized===false&&
  member?.version===1&&member.synthetic===true&&member.enabled===true&&noRights&&
  account?.version===1&&account.uid===command.uid&&account.binding===s.binding&&
  account.customerId===command.evidence.customerId&&(!account.lease||account.lease.untilMs<=now)&&
  mapping?.version===1&&mapping.uid===command.uid&&mapping.binding===s.binding&&
  pending?.operationId===command.operationId&&pending.sessionId===null&&
  (s.endiveTerms?pending.requestContract==='endive-allowed-card-v1'&&pending.reviewRequired===true:pending.requestContract===undefined)&&
  pending.verifiedStatus===undefined&&
  Number.isSafeInteger(pending.atMs)&&pending.atMs>=c.createdAtMs&&pending.atMs<c.expiresAtMs&&
  command.evidence.observedAtMs>=pending.atMs&&command.evidence.observedAtMs<=now&&
  operation?.version===1&&operation.method==='checkout'&&operation.createdAtMs>=c.createdAtMs&&operation.createdAtMs<=pending.atMs&&
  operation.fingerprint===P.hash(JSON.stringify(['checkout',p.settings.priceId,p.settings.monthlyAmount,p.settings.portalConfigurationId,
   commercial.policyHash,p.legalHash]))&&consent?.accepted===true&&consent.binding===s.binding&&
  consent.policyHash===commercial.policyHash&&consent.legalHash===p.legalHash&&consent.amount===p.settings.monthlyAmount&&
  consent.currency===p.settings.currency&&consent.interval===p.settings.interval;
 return {eligible:!!eligible,stateHash:digest(rows),receipt,account,operation};
}

async function observe(db,r,command,originalPlanHash,{clock=Date.now,endiveTerms=false}={}){
 const s=scope(db,r,command,originalPlanHash,{endiveTerms});
 return db.runTransaction(async tx=>{
  const state=assess((await tx.getAll(...s.refs)).map(value),r,command,s,clock());
  return {status:'checkout-recovery-observed',writes:false,eligible:state.eligible,stateHash:state.stateHash,
   receiptConfirmed:!!state.receipt,receiptHash:state.receipt?digest(state.receipt):null,
   originalOperationRetired:!!state.receipt&&state.account?.uid===command.uid&&state.account.binding===s.binding&&
    state.account.customerId===command.evidence.customerId&&state.account.checkout?.operationId!==command.operationId};
 },{readOnly:true});
}

async function retire(db,r,command,originalPlanHash,{clock=Date.now,endiveTerms=false}={}){
 const s=scope(db,r,command,originalPlanHash,{endiveTerms});
 return db.runTransaction(async tx=>{
  const rows=(await tx.getAll(...s.refs)).map(value);
  const now=clock(),state=assess(rows,r,command,s,now);
  if(state.receipt)return {status:state.receipt.status,writes:false,duplicate:true,receiptHash:digest(state.receipt)};
  if(now<r.plan.createdAtMs||now>=r.plan.expiresAtMs||!state.eligible||state.stateHash!==command.expectedStateHash)
   throw Error('Estado, evidencia o ventana no verificables. No retirar el candidato.');
  const receipt={version:1,status:'rejected-checkout-retired',fingerprint:s.fingerprint,
   originalPlanHash,planHash:r.plan.planHash,stateHash:state.stateHash,
   evidence:command.evidence,originalOperationHash:digest(state.operation),
   checkout:state.account.checkout,retiredAtMs:now};
  tx.create(s.receipt,receipt);
  tx.set(s.account,{...state.account,checkout:null});
  return {status:receipt.status,writes:true,duplicate:false,receiptHash:digest(receipt)};
 },{maxAttempts:1});
}
module.exports={continuation,validate,observe,retire};
