'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const P=require('../scripts/financial-staging-plan.cjs');
const R=require('../scripts/financial-checkout-recovery.cjs');
const Ops=require('../scripts/financial-staging-ops.cjs');
const C=require('../scripts/financial-staging-controls.cjs');
const {createBilling}=require('../billing/service.cjs');
const policy=require('../billing/policy.cjs'),commercial=require('../billing/commercial-policy.cjs');
const H=require('./helpers/financial.cjs'),{memoryPorts}=require('./helpers/remote.cjs');
const digest=value=>P.hash(P.canonical(value));

function reseal(plan){
 const {planHash,...body}=plan;
 body.releaseHash=digest({files:body.files,settings:body.settings,config:body.config,env:body.env,sources:body.sourceHashes,commit:body.commit});
 return {...body,planHash:digest(body)};
}
async function fixture(t,{endiveTerms=false}={}){
 const out=fs.mkdtempSync(path.join(os.tmpdir(),'fin02-recovery-'));
 t.after(()=>fs.rmSync(out,{recursive:true,force:true}));
 const c=H.config(),r=P.prepare(c,{out}),original=reseal({...r.plan,commit:'1'.repeat(40)});
 const originalHash=endiveTerms?r.plan.planHash:R.continuation(original,r),uid=c.testUIDs[0],s=r.plan.settings;
 const {db,docs}=memoryPorts();
 db.projectId=r.plan.project;
 const atMs=Date.now()-5,operationId='synthetic_rejected_id',customerId='cus_synthetic',binding=policy.binding(s,uid);
 const account='billingAccounts/'+uid,operation=account+'/operations/'+operationId;
 const command={action:'retire-rejected-checkout',originalPlanHash:originalHash,uid,operationId,expectedStateHash:'0'.repeat(64),evidence:{
  disposition:'sandbox-inventory-complete-no-effect',httpStatus:400,parameter:endiveTerms?'public_details.terms_of_service_url':'payment_method_types',
  requestId:'req_synthetic',customerId,idempotencyKey:'checkout_'+P.hash(binding+':'+operationId),stripeAccountId:c.stripeAccountId,
  inventoryHash:'a'.repeat(64),observedAtMs:Date.now()
 }};
 docs.set(C.ROOT,{version:1,mode:'test',trialId:c.trialId,scopeHash:digest(c.testUIDs),enabled:false,managementEnabled:false,checkoutEnabled:false,webhookEnabled:false});
 for(const u of c.testUIDs)docs.set('billingAccess/'+u,{version:1,trialId:c.trialId,synthetic:true,enabled:false});
 docs.set('privateBeta/control',{version:1,enabled:true,writesEnabled:true,admissionsEnabled:false,externalUsersAuthorized:false,policyHash:P.hash(JSON.stringify(require('../beta/settings.json').proposal))});
 docs.set('privateBetaMembers/'+uid,{version:1,synthetic:true,enabled:true,admissionId:'synthetic_admission'});
 docs.set(account,{version:1,uid,binding,customerId,epoch:1,lease:null,checkout:{operationId,atMs,sessionId:null,...(endiveTerms?{requestContract:'endive-allowed-card-v1',reviewRequired:true}:{})}});
 docs.set('billingCustomers/'+customerId,{version:1,uid,binding});
 docs.set(operation,{version:1,method:'checkout',createdAtMs:atMs,fingerprint:P.hash(JSON.stringify(['checkout',s.priceId,s.monthlyAmount,s.portalConfigurationId,commercial.policyHash,r.plan.legalHash])),
  consent:{accepted:true,binding,policyHash:commercial.policyHash,legalHash:r.plan.legalHash,amount:s.monthlyAmount,currency:s.currency,interval:s.interval}});
 docs.set('users/'+c.protectedUIDs[0]+'/storage/head',{revisionId:'protected'});
 const read=()=>R.observe(db,r,command,originalHash,{endiveTerms}),apply=()=>R.retire(db,r,command,originalHash,{endiveTerms});
 const observed=await read();
 assert.equal(observed.eligible,true);
 command.expectedStateHash=observed.stateHash;
 return {r,original,originalHash,c,db,docs,command,account,operation,read,apply};
}

test('FIN-02 retires exactly the observed candidate, preserves consent and fences the original ID after reopen',async t=>{
 const f=await fixture(t);
 const before=structuredClone([...f.docs]),base=f.db.runTransaction;
 let lost=true;
 f.db.runTransaction=async(fn,opt)=>{
  const result=await base(fn);
  if(opt?.maxAttempts===1&&lost){lost=false;throw Error('lost acknowledgement');}
  return result;
 };
 await assert.rejects(f.apply(),/lost acknowledgement/);
 const receipt=await f.read();
 assert.equal(receipt.receiptConfirmed,true);
 assert.equal(receipt.originalOperationRetired,true);
 const duplicate=await f.apply();
 assert.equal(duplicate.writes,false);
 assert.equal(duplicate.receiptHash,receipt.receiptHash);
 assert.equal(f.docs.get(f.account).checkout,null);
 for(const [key,value] of before)if(key!==f.account)assert.deepEqual(f.docs.get(key),value);
 const saved=f.docs.get(f.account+'/checkoutRecoveries/'+f.command.operationId);
 assert.deepEqual(saved.checkout,before.find(([key])=>key===f.account)[1].checkout);
 assert.deepEqual(saved.evidence,f.command.evidence);
 Object.assign(f.docs.get(C.ROOT),{enabled:true,checkoutEnabled:true,managementEnabled:true,webhookEnabled:true});
 f.docs.get('billingAccess/'+f.command.uid).enabled=true;
 let providerCalls=0,posts=0;
 const customer=f.docs.get(f.account);
 const session={id:'cs_synthetic_new',customerId:customer.customerId,status:'open',url:'https://checkout.stripe.com/synthetic'};
 const provider={verifyConfiguration(){providerCalls++;},customer:async()=>({id:customer.customerId,binding:customer.binding,livemode:false}),
  snapshot:async()=>({customerId:customer.customerId,binding:customer.binding,livemode:false,subscriptions:[]}),
  createCheckout:async()=>{posts++;return session;},checkout:async()=>session};
 const svc=createBilling({db:f.db,provider,settings:{...f.r.plan.settings,testUIDs:f.c.testUIDs},sandbox:true});
 const s=f.r.plan.settings;
 await assert.rejects(svc.call({auth:{uid:f.command.uid,token:{email_verified:true}},app:{appId:s.appId},data:{
  method:'checkout',input:{operationId:f.command.operationId,consent:{accepted:true,policyHash:commercial.policyHash,legalHash:s.legal.documentHash}}
 }}),{code:'failed-precondition'});
 assert.equal(providerCalls,0);
 const nextId='synthetic_authorized_new';
 const result=await svc.call({auth:{uid:f.command.uid,token:{email_verified:true}},app:{appId:s.appId},data:{
  method:'checkout',input:{operationId:nextId,consent:{accepted:true,policyHash:commercial.policyHash,legalHash:s.legal.documentHash}}
 }});
 assert.equal(result.url,session.url);
 assert.equal(posts,1);
 assert.equal(f.docs.get(f.account).checkout.operationId,nextId);
 assert.deepEqual(f.docs.get(f.operation),before.find(([key])=>key===f.operation)[1]);
 f.docs.delete(f.account);
 assert.equal((await f.read()).originalOperationRetired,false);
 f.docs.delete(f.operation);
 await assert.rejects(f.read(),/recibo/);
});

test('retirement rejects changed state, competing commands, effect, wrong scope and changed window',async t=>{
 const f=await fixture(t);
 const key='users/'+f.c.protectedUIDs[0]+'/storage/head';
 f.docs.set(key,{revisionId:'changed'});
 await assert.rejects(f.apply(),/Estado/);
 f.docs.set(key,{revisionId:'protected'});
 for(const patch of [{sessionId:'cs_existing'},{operationId:'synthetic_other_pending'},{requestContract:'endive-allowed-card-v1'}]){
  const row=f.docs.get(f.account),pending=row.checkout;
  row.checkout={...pending,...patch};
  assert.equal((await f.read()).eligible,false);
  await assert.rejects(f.apply());row.checkout=pending;
 }
 f.docs.set('billingEntitlements/'+f.command.uid,{tier:'premium'});
 assert.equal((await f.read()).eligible,false);
 f.docs.delete('billingEntitlements/'+f.command.uid);
 await assert.rejects(R.retire(f.db,f.r,f.command,f.originalHash,{clock:()=>f.r.plan.expiresAtMs}));
 await assert.rejects(R.retire(f.db,f.r,{...f.command,uid:f.c.protectedUIDs[0]},f.originalHash));
 assert.throws(()=>R.continuation(reseal({...f.original,expiresAtMs:f.original.expiresAtMs+1}),f.r));
 assert.throws(()=>R.continuation(reseal({...f.original,secretVersions:{...f.c.secretVersions,[P.SECRET_NAMES[0]]:'999'}}),f.r));
 const results=await Promise.allSettled([f.apply(),R.retire(f.db,f.r,{...f.command,evidence:{...f.command.evidence,inventoryHash:'b'.repeat(64)}},f.originalHash)]);
 assert.equal(results[0].status,'fulfilled');
 assert.equal(results[1].status,'rejected');
});

test('administrative action requires both plans and independently approved command before operator access',async t=>{
 const f=await fixture(t);let credentials=0;
 const action='retire-rejected-checkout';
 const env={FULLHOUSE_AUTHORIZE_FINANCIAL:'fullhouse-staging:'+action,FULLHOUSE_APPROVED_FINANCIAL_PLAN:f.r.plan.planHash,
  FULLHOUSE_APPROVED_FINANCIAL_ORIGINAL_PLAN:f.originalHash,FULLHOUSE_APPROVED_FINANCIAL_COMMAND:digest(f.command)};
 const options={node:'22.23.5',dirty:()=>'',env,command:f.command,original:f.original,
  operator:()=>{credentials++;return {token:'synthetic',opts:{}};},portsFor:()=>({db:f.db,close:async()=>{}}),
  inspect:async(token,r,name)=>require('../scripts/financial-staging-observe.cjs').assess(
   require('./helpers/financial-metadata.cjs').metadata(r,name),r,name)};
 for(const patch of [{original:null},{env:{...env,FULLHOUSE_APPROVED_FINANCIAL_COMMAND:'0'.repeat(64)}},
  {env:{...env,FULLHOUSE_AUTHORIZE_FINANCIAL:'fullhouse-staging:inspect-checkout-recovery'}}])
  await assert.rejects(Ops.act(action,f.r,{...options,...patch}));
 assert.equal(credentials,0);
 await assert.rejects(Ops.act(action,f.r,{...options,inspect:async()=>({verified:true,checks:[]})}));
 assert.equal((await f.read()).receiptConfirmed,false);
 const report=await Ops.act(action,f.r,options);
 assert.equal(report.writes,true);
});

const Terms=require('../scripts/fin02-terms-recovery.cjs');
function dashboardFor(r){
 return {stripeAccountId:r.privateConfig.stripeAccountId,mode:'test',
  websiteURL:r.plan.settings.returnOrigin+'/',termsURL:r.plan.settings.legal.urls.terms,privacyURL:r.plan.settings.legal.urls.privacy,
  webhookURL:r.plan.functions.find(f=>f.name==='billingWebhookV1').endpoint,webhookEnabled:true,
  webhookApiVersion:r.plan.settings.apiVersion,webhookEvents:['*'],checkoutPortalReviewComplete:true,
  hostingSHA256:Object.fromEntries(['index','terms','privacy','subscriptions','refunds','support'].map(k=>[k,P.hash('synthetic')]))};
}
test('FIN-02 Terms preflight reports all blockers and inventories every resource with only reads',async t=>{
 const {r,command}=await fixture(t,{endiveTerms:true}),s=r.plan.settings,proof=dashboardFor(r);
 const calls=[],rows={has_more:false,data:[]},list=name=>async args=>{
  assert.equal(args.customer,command.evidence.customerId);calls.push(name);return rows;
 };
 const api={accounts:{retrieve:async()=>({id:s.stripeAccountId,charges_enabled:true,capabilities:{card_payments:'active'}})},
  prices:{retrieve:async()=>({id:s.priceId,product:s.productId,active:true,livemode:false,currency:s.currency,unit_amount:s.monthlyAmount,
   type:'recurring',recurring:{interval:'month',interval_count:1,usage_type:'licensed'},billing_scheme:'per_unit',tax_behavior:'inclusive'})},
  products:{retrieve:async()=>({id:s.productId,active:true,livemode:false})},
  paymentMethodConfigurations:{list:async()=>({has_more:false,data:[{is_default:true,application:null,livemode:false,active:true,card:{available:true,display_preference:{value:'on'}}}]})},
  customers:{retrieve:async id=>({id,livemode:false,metadata:{fullhouse_binding:policy.binding(s,command.uid)}})},
  checkout:{sessions:{list:list('checkout')}},subscriptions:{list:list('subscriptions')},
  invoices:{list:list('invoices')},paymentIntents:{list:list('intents')},charges:{list:list('charges')}};
 let active=0;const pages=[];
 const ports={api,adapter:{verifyConfiguration:async kind=>assert.equal(kind,'portal')},
  fetcher:async(url,options)=>{assert.equal(options.method,'GET');assert.equal(++active,1);pages.push(url.pathname);await new Promise(resolve=>setImmediate(resolve));active--;return new Response('synthetic',{headers:{'content-type':'text/html'}});}};
 assert.equal((await Terms.preflight(r,command,proof,ports)).verified,true);
 assert.deepEqual(pages,['/index.html','/terms/','/privacy/','/subscriptions/','/refunds/','/support/']);
 assert.equal(Terms.dashboard(r,{...proof,websiteURL:'https://example.test/'}),false);
 assert.deepEqual(calls.sort(),['charges','checkout','intents','invoices','subscriptions']);
 api.invoices.list=async()=>({has_more:false,data:[{}]});api.charges.list=async()=>({has_more:true,data:[]});
 const report=await Terms.preflight(r,command,{...proof,termsURL:null},ports);
 assert.deepEqual(report.checks.filter(x=>!x.verified).map(x=>x.label),
  ['public-details-and-webhook-dashboard','no-invoices','no-charges']);
});

test('Terms retirement rechecks Stripe before an atomic write and a lost ack is observed without credentials to Stripe',async t=>{
 const f=await fixture(t,{endiveTerms:true}),ctx={r:f.r,toolHash:'b'.repeat(64)},proof=dashboardFor(f.r);
 let ready=false,inspections=0,inventory=0;
 const opts=action=>({node:'22.23.5',dirty:()=>'',portsFor:()=>({db:f.db,close:async()=>{}}),
  operator:()=>({token:'synthetic'}),
  env:{
   ALDANTE_AUTHORIZE_FIN02_TERMS:'fullhouse-staging:'+action,
   ALDANTE_APPROVED_FIN02_TOOL:ctx.toolHash,ALDANTE_APPROVED_FIN02_PLAN:f.r.plan.planHash,
   ALDANTE_APPROVED_FIN02_COMMAND:digest(f.command),ALDANTE_APPROVED_FIN02_DASHBOARD:digest(proof)
  },
  inspect:async(token,r,name)=>{inspections++;return require('../scripts/financial-staging-observe.cjs').assess(
   require('./helpers/financial-metadata.cjs').metadata(r,name),r,name);},
  check:async()=>{inventory++;return {verified:ready};},getStripe:()=>({})
 });
 await assert.rejects(Terms.execute('--retire',ctx,f.command,proof,{...opts('inspect'),operator:()=>assert.fail('token requested')}));
 assert.equal((await Terms.execute('--retire',ctx,f.command,proof,opts('retire'))).verified,false);
 assert.equal((await f.read()).receiptConfirmed,false);
 ready=true;
 const base=f.db.runTransaction;
 f.db.runTransaction=async(fn,opt)=>{const result=await base(fn);if(opt?.maxAttempts===1)throw Error('lost ack');return result;};
 await assert.rejects(Terms.execute('--retire',ctx,f.command,proof,opts('retire')),/lost ack/);
 const report=await Terms.execute('--receipt',ctx,f.command,null,{...opts('receipt'),getStripe:()=>assert.fail('Stripe key requested')});
 assert.equal(report.originalOperationRetired,true);
 assert.equal(report.receiptConfirmed,true);
 assert.equal(inspections,4);
 assert.equal(inventory,2);
 assert.equal(f.docs.get(f.account+'/checkoutRecoveries/'+f.command.operationId).checkout.reviewRequired,true);
 f.docs.get(f.account).checkout=f.docs.get(f.account+'/checkoutRecoveries/'+f.command.operationId).checkout;
 const inconsistent=await Terms.execute('--retire',ctx,f.command,proof,{...opts('retire'),getStripe:()=>assert.fail('Stripe key requested')});
 assert.equal(inconsistent.receiptConfirmed,true);
 assert.equal(inconsistent.verified,false);
});

test('independent offline plan binds saved bytes without regenerating them or requiring its Git commit',async t=>{
 const f=await fixture(t,{endiveTerms:true}),dir=path.dirname(f.r.plan.artifact);
 const planFile=path.join(dir,'plan.private.json'),config=path.join(dir,'config.private.json');
 const command=path.join(dir,'command.private.json'),dashboard=path.join(dir,'dashboard.private.json');
 // Re-seal fixture metadata to model an earlier deployment checkout.
 const saved=reseal({...f.r.plan,commit:'2'.repeat(40)});
 fs.writeFileSync(planFile,JSON.stringify(saved),{mode:0o600});
 fs.writeFileSync(config,JSON.stringify(f.c),{mode:0o600});
 fs.writeFileSync(command,JSON.stringify({...f.command,originalPlanHash:saved.planHash}),{mode:0o600});
 fs.writeFileSync(dashboard,JSON.stringify(dashboardFor(f.r)),{mode:0o600});
 const before=fs.statSync(planFile).mtimeMs,result=await Terms.main(['--plan',planFile,config,command,dashboard]);
 assert.equal(result.planHash,saved.planHash);
 assert.equal(result.mode,'PLAN_ONLY_NO_NETWORK');
 assert.equal(fs.statSync(planFile).mtimeMs,before);
 fs.appendFileSync(path.join(f.r.plan.artifact,'index.cjs'),'changed');
 await assert.rejects(Terms.main(['--plan',planFile,config,command,dashboard]),/Bytes/);
});

test('Hosting retries transient HTTP, timeout and transport with a three-attempt ceiling',async()=>{
 const target=new URL('https://fullhouse-staging.web.app/terms/');
 const expected=P.hash('correct'),ok=()=>new Response('correct',{headers:{'content-type':'text/html'}});
 const timeout=()=>{throw Object.assign(Error('private detail'),{name:'TimeoutError'});};
 const transport=()=>{throw new TypeError('private detail',{cause:{code:'ECONNRESET'}});};
 for(const failure of [()=>new Response('',{status:503}),timeout,transport]){
  let calls=0;
  const report=await Terms.publicHTML(async(u,opts)=>{
   assert.equal(opts.redirect,'manual');return ++calls<3?failure():ok();
  },target,expected);
  assert.equal(report.verified,true);
  assert.equal(report.attempts,3);
  assert.equal(report.failures.length,2);
  assert(!JSON.stringify(report).includes('private detail'));
 }
 const exhausted=await Terms.publicHTML(async()=>new Response('',{status:429}),target,expected);
 assert.deepEqual([exhausted.verified,exhausted.attempts,exhausted.reason,exhausted.httpStatus],[false,3,'http',429]);
});

test('Hosting stops immediately on redirects, permanent HTTP errors and hash mismatches',async()=>{
 const target=new URL('https://fullhouse-staging.web.app/terms/');
 for(const [response,reason] of [
  [new Response('',{status:302,headers:{location:'https://example.test/private'}}),'redirect'],
  [new Response('',{status:404}),'http'],
  [new Response('wrong',{headers:{'content-type':'text/html'}}),'hash-mismatch']
 ]){
  let calls=0;
  const report=await Terms.publicHTML(async()=>{calls++;return response;},target,P.hash('correct'));
  assert.deepEqual([report.verified,report.reason,calls],[false,reason,1]);
  assert(!JSON.stringify(report).includes('example.test'));
 }
});
