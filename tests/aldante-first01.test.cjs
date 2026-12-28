'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {generateKeyPairSync,sign,randomUUID,randomBytes}=require('node:crypto');
const {hash}=require('../remote/contract.cjs');
const {stripeBinding}=require('../commercial/live/stripe.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {checkoutId,cardCheckout}=require('../commercial/live/checkout-contract.cjs');
const {EMPTY,PAID,PROJECT,buildPlan,approvalContext,requireEmulator,createRunner}=require('../commercial/live/first01-runner.cjs');

function fixture(){
 const now=Date.UTC(2027,0,31,18),uid='first-fixture';
 const receipt=Buffer.from('{"synthetic":true}'),termsHash=hash('terms');
 const ids=['acct_fixture','prod_fixture','price_fixture','cus_fixture'];
 const randomBinding=randomBytes(32).toString('hex');
 assert.notEqual(randomBinding,stripeBinding({projectId:PROJECT,accountId:ids[0]},uid));
 const customerPlan=Buffer.from(JSON.stringify({metadata:{aldante_binding:randomBinding}}));
 const manifest={format:'aldante-first01-private-v1',apiVersion:'2026-11-18.endive',preparationSha256:hash(receipt),
  inventoryChecks:44,restrictedKeysVerified:3,preparedInventory:EMPTY,termsHash,customerPlanSha256:hash(customerPlan),
  termsURL:'https://aldante-terms.example.org/terms/',origin:'https://aldante-terms.example.org',accountId:ids[0],productId:ids[1],
  oneTimePriceId:ids[2],customerId:ids[3],uid,operationId:randomUUID(),fromMs:now-1000,
  untilMs:Date.UTC(2027,1,28,18)-1000,checkoutUntilMs:now+3600000,
  preparedBinding:randomBinding};
 const {publicKey,privateKey}=generateKeyPairSync('ed25519'),key=publicKey.export({type:'spki',format:'pem'});
 const build=(patch={},bytes=receipt,source=customerPlan,commit='1'.repeat(40))=>
  buildPlan({...manifest,...patch},bytes,source,key,commit,hash(JSON.stringify(ids)));
 const signed=(context,at=now)=>{
  const value={...context,id:randomUUID().replaceAll('-',''),issuedAt:at-1,expiresAt:at+1000};
  value.signature=sign(null,approvalBytes(value),privateKey).toString('base64');
  return value;
 };
 return {now,build,signed,approval:(plan,phase)=>signed(approvalContext(plan,phase)),plan:build()};
}
function database(){
 let rows=new Map(),tail=Promise.resolve();
 return {get:async(type,id)=>structuredClone(rows.get(type+'/'+id)??null),
  transaction(callback){
   const run=tail.then(async()=>{
    const copy=new Map(rows);
    const result=await callback({get:async(type,id)=>structuredClone(copy.get(type+'/'+id)??null),
     put:(type,id,data)=>copy.set(type+'/'+id,structuredClone(data))});
    rows=copy;
    return result;
   });
   tail=run.catch(()=>{});
   return run;
  }
 };
}

if(require.main===module)test('Endive response uses effective methods, and mode-specific IDs reject swapped or ambiguous prefixes',()=>{
 assert.equal(checkoutId('cs_test_a1cB934bzGKx6QvTHtrheSg2sCq','test'),true);
 assert.equal(checkoutId('cs_live_a1cB934bzGKx6QvTHtrheSg2sCq','test'),false);
 assert.equal(checkoutId('cs_test_a1cB934bzGKx6QvTHtrheSg2sCq','live'),false);
 assert.equal(checkoutId('cs_fixture','test'),false);
 assert.equal(cardCheckout({payment_method_types:['card'],allowed_payment_method_types:null}),true);
 assert.equal(cardCheckout({payment_method_types:['card'],allowed_payment_method_types:['card','link']}),false);
 assert.equal(cardCheckout({allowed_payment_method_types:['card']}),false);
});

if(require.main===module)test('FIRST plan binds exact private receipt, target, terms, dates and verification evidence',()=>{
 const f=fixture();
 assert.equal(f.plan.input.saveForRenewal,false);
 assert.equal(f.plan.scope.renewalConsentHash,null);
 assert.throws(()=>f.build({accountId:'acct_other'}),/target/);
 assert.throws(()=>f.build({oneTimePriceId:'price_other'}),/target/);
 assert.throws(()=>f.build({termsURL:'https://aldante.example/terms/',origin:'https://aldante.example'}),/Terms/);
 assert.throws(()=>f.build({},Buffer.from('{"wrong":true}')),/receipt/);
 assert.throws(()=>f.build({},undefined,Buffer.from('{"binding":"wrong"}')),/receipt/);
 const {scopeFor}=require('../commercial/live/initial-checkout.cjs');
 assert.throws(()=>scopeFor(f.plan.config,'other',f.plan.input),/identity/);
 assert.throws(()=>scopeFor(f.plan.config,f.plan.uid,{...f.plan.input,customerId:'cus_other'}),/identity/);
 assert.throws(()=>scopeFor({...f.plan.config},f.plan.uid,f.plan.input),/capability/);
 assert.notEqual(f.plan.scope.binding,stripeBinding(f.plan.config,f.plan.uid));
 const changed=randomBytes(32).toString('hex');
 const source=Buffer.from(JSON.stringify({aldante_binding:changed}));
 const swapped=f.build({preparedBinding:changed,customerPlanSha256:hash(source)},undefined,source);
 assert.notEqual(swapped.planHash,f.plan.planHash);
 assert.notEqual(swapped.scope.operation,f.plan.scope.operation);
 const {verifyApproval}=require('../commercial/live/approval.cjs');
 assert.throws(()=>verifyApproval(f.approval(f.plan,'open'),{trustedKey:swapped.authority.trustedKey,now:f.now,
  context:approvalContext(swapped,'open')}),/scope/);
 assert.throws(()=>f.build({},Buffer.from('{}')),/receipt/);
 assert.throws(()=>f.build({untilMs:f.now+30*86400000}),/dates/);
 assert.throws(()=>f.build({preparedBinding:hash('wrong')}),/binding/);
 assert.throws(()=>requireEmulator({FIRESTORE_EMULATOR_HOST:'localhost:8080'}));
 assert.throws(()=>requireEmulator({FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080',GCLOUD_PROJECT:'fullhouse-staging'}));
 assert.doesNotThrow(()=>requireEmulator({FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'}));
});

async function exercise(store){
 const {plan,now,approval}=fixture();
 const scope=plan.scope;
 let posts=0,reservations=0,confirmed=false,ambiguous=false;
 const sessionId='cs_test_a1cB934bzGKx6QvTHtrheSg2sCq';
 const provider={
  inspect:async()=>confirmed?PAID:EMPTY,
  create:async()=>{
   posts++;
   assert.equal((await store.get('pending',scope.binding)).key,scope.operation);
   throw Error('Checkout reply lost.');
  },
  observe:async()=>{
   if(ambiguous)throw Error('First session remains uncertain.');
   return {operation:scope.operation,customerId:scope.customerId,sessionId,status:'paid',
    invoiceId:'in_fixture',intentId:'pi_fixture',chargeId:'ch_fixture',paidAt:now,refunded:0,definitiveDisputeLoss:false};
  }
 };
 let readTerms=async()=>Buffer.from('terms');
 const start=()=>createRunner({plan,store,provider,clock:()=>now,readTerms,reserveLocal:()=>{
  if(reservations++)throw Error('Local side effect fence exists.');
 }});
 const terms=approval(plan,'terms');
 await assert.rejects(start().diagnose(),/scope/);
 readTerms=async()=>Buffer.from('wrong terms');
 await assert.rejects(start().diagnose(terms),/match/);
 readTerms=async()=>Buffer.from('terms');
 assert.equal((await start().diagnose(terms)).writes,false);
 assert.equal(await store.get('first01','run'),null);
 await assert.rejects(start().open(approval(plan,'close')),/scope/);
 const signed=approval(plan,'open');
 await assert.rejects(start().open(signed,terms),/reply lost/);
 await assert.rejects(start().open(signed,terms),/fence/);
 assert.equal(posts,1);
 ambiguous=true;
 await assert.rejects(start().recover(),/uncertain/);
 assert.equal((await store.get('pending',scope.binding)).key,scope.operation);
 confirmed=true;
 ambiguous=false;
 const recovered=await Promise.all([start().recover(),start().recover()]);
 assert.deepEqual(recovered[0],recovered[1]);
 assert.equal(recovered[0].paidEvidence.untilMs,plan.input.untilMs);
 assert.equal((await store.get('initialPaidPeriods',scope.binding)).untilMs,plan.input.untilMs);
 assert.equal(await store.get('initialPaidPeriods',stripeBinding(plan.config,plan.uid)),null);
 const signedAccept=approval(plan,'accept');
 assert.equal((await start().accept(signedAccept)).premiumPaidPeriod,true);
 await assert.rejects(start().accept(signedAccept),/consumed/);
 assert.equal((await store.get('renewalVeto',scope.binding)).operation,scope.operation);
 assert.equal((await start().close(approval(plan,'close'))).externalRetirementRequired,true);
 await assert.rejects(start().recover(),/closed/);
 assert.equal(posts,1);
}
if(require.main===module)test('FIRST-01 resumes paid Checkout after restart, consumes authorization and closes independently',()=>exercise(database()));


async function repairFixture(store){
 const {repairContext,ERROR_TEXT,ORIGINAL_COMMITS}=require('../commercial/live/first01-repair.cjs');
 const {checkoutParams}=require('../commercial/live/initial-stripe.cjs');
 const f=fixture();
 const {now}=f,original=f.build({},undefined,undefined,ORIGINAL_COMMITS[0]),current=f.plan;
 const originalApproval=f.approval(original,'open');
 const marker={planHash:original.planHash,at:now};
 const request=checkoutParams(original.scope,original.config.origin,original.config.checkoutExpiresAt);
 request.payment_method_options={card:{setup_future_usage:'none'}};
 const evidence={status:400,type:'invalid_request_error',message:ERROR_TEXT,requestId:'req_4lzlLtqyHN1lTZ',
  method:'POST',path:'/v1/checkout/sessions',apiVersion:'2026-11-18.endive',request};
 const rejection=Object.assign(Error(ERROR_TEXT),{statusCode:400,rawType:'invalid_request_error'});
 let writes=0,reservations=0,sessions=0;
 const result={operation:original.scope.operation,customerId:original.scope.customerId,
  sessionId:'cs_test_repairedABC123',status:'open',url:'https://checkout.stripe.com/repaired'};
 const provider={
  inspect:async()=>({...EMPTY,sessions}),
  create:async(_,key)=>{
   if(!key)throw rejection;
   writes++;
   assert.equal(key,original.scope.operation+'_endive_card_v1');
   sessions=1;
   throw Error('Corrected reply lost.');
  },
  observe:async()=>result
 };
 const readTerms=async()=>Buffer.from('terms');
 await assert.rejects(createRunner({plan:original,store,provider,clock:()=>now,readTerms,reserveLocal:()=>{}})
  .open(originalApproval,f.approval(original,'terms')),error=>error===rejection);
 const context={original,current,evidence,marker,originalApproval};
 const call={...context,store,provider,clock:()=>now,readTerms,termsProof:f.approval(current,'terms'),
  reserveLocal:()=>{reservations++;},approval:f.signed(repairContext(context).proofContext)};
 return {call,f,result,writes:()=>writes,reservations:()=>reservations,session:()=>{sessions=1;}};
}

async function exerciseRepair(store){
 const {repair,repairContext}=require('../commercial/live/first01-repair.cjs');
 const fix=await repairFixture(store);
 const {call,f}=fix;
 for(const altered of [{status:500},{status:408},{requestId:'req_unknown'},{message:'timeout'},
  {request:{...call.evidence.request,mode:'subscription'}}]){
  await assert.rejects(repair({...call,evidence:{...call.evidence,...altered}}),/evidence/);
 }
 const expiredAt=call.current.checkoutUntilMs;
 await assert.rejects(repair({...call,clock:()=>expiredAt,approval:f.signed(repairContext(call).proofContext,expiredAt)}),/window/);
 await assert.rejects(repair({...call,approval:call.originalApproval}),/scope/);
 const results=await Promise.allSettled([repair(call),repair(call)]);
 assert.equal(results.every(x=>x.status==='rejected'),true);
 assert.equal(fix.writes(),1);
 assert.equal(fix.reservations(),1);
 const binding=call.original.scope.binding;
 assert.equal((await store.get('pending',binding)).key,call.original.scope.operation);
 const run=await store.get('first01','run');
 assert.equal(run.originalPlanHash,call.original.planHash);
 assert.equal(run.planHash,call.current.planHash);
 assert.equal((await store.get('initialPurchases',binding)).originalScope.operation,call.original.scope.operation);
 await assert.rejects(repair(call),/unavailable/);
 const recovered=await createRunner({plan:call.current,store,provider:call.provider,clock:call.clock}).recover();
 assert.equal(recovered.id,fix.result.sessionId);
 assert.equal(fix.writes(),1);
}
if(require.main===module)test('Endive repair migrates a proven rejection once, leaving an uncertain new POST for recovery',()=>exerciseRepair(database()));

if(require.main===module)test('Endive repair recovers the original matching session before a replacement POST',async()=>{
 const store=database();
 const fix=await repairFixture(store);
 fix.session();
 const recovered=await require('../commercial/live/first01-repair.cjs').repair(fix.call);
 assert.equal(recovered.originalSessionRecovered,true);
 assert.equal(fix.writes(),0);
 assert.equal(fix.reservations(),0);
 assert.equal((await store.get('first01','run')).planHash,fix.call.original.planHash);
});
if(require.main===module)test('a separately approved replacement window keeps the original order and does not extend the old grant',async()=>{
 const {repair,repairContext}=require('../commercial/live/first01-repair.cjs');
 const store=database(),{call,f,writes}=await repairFixture(store);
 const start=Date.UTC(2027,1,2,18),end=Date.UTC(2027,2,2,18);
 const current=f.build({fromMs:start,untilMs:end,checkoutUntilMs:start+3600000});
 const changed={...call,current,clock:()=>start};
 assert.equal(current.scope.operation,call.original.scope.operation);
 await assert.rejects(repair(changed),/scope/);
 const proof=repairContext(changed).proofContext;
 await assert.rejects(repair({...changed,approval:f.signed(proof,start),
  termsProof:f.signed(approvalContext(current,'terms'),start)}),/Corrected reply lost/);
 assert.equal(writes(),1);
 const row=await store.get('initialPurchases',current.scope.binding);
 assert.equal(row.originalScope.untilMs,call.original.input.untilMs);
 assert.equal(row.scope.untilMs,end);
});
module.exports={exercise,exerciseRepair};

async function exerciseContinuation(store){
 const {repair}=require('../commercial/live/first01-repair.cjs');
 const {continuation,createContinuation}=require('../commercial/live/first01-continuation.cjs');
 const fix=await repairFixture(store),{call,f}=fix;
 await assert.rejects(repair(call),/Corrected reply lost/);
 const paid={...fix.result,status:'paid',invoiceId:'in_fixture',intentId:'pi_fixture',chargeId:'ch_fixture',
  paidAt:f.now,refunded:0,definitiveDisputeLoss:false};
 call.provider.observe=async()=>paid;
 call.provider.inspect=async()=>PAID;
 await createRunner({plan:call.current,store,provider:call.provider,clock:()=>f.now}).recover();
 const before=await store.get('initialPaidPeriods',call.current.scope.binding);
 let now=call.current.checkoutUntilMs+1000;
 const previous=f.approval(call.current,'accept');
 const expiredBytes=Buffer.from(JSON.stringify(previous));
 const input={plan:call.current,original:call.original,expiredBytes,commit:'2'.repeat(40),now};
 assert.throws(()=>continuation({...input,now:f.now}),/not expired/);
 const chain=continuation(input);
 assert.notEqual(chain.continuationHash,continuation({...input,commit:'3'.repeat(40)}).continuationHash);
 const provider={
  observe:async()=>paid,
  inspect:async(_,options)=>{assert.deepEqual(options,{paid});return PAID;}
 };
 const start=()=>createContinuation({...input,chain,store,provider,clock:()=>now});
 await store.transaction(tx=>tx.put('approvals',chain.previousReceipt,{action:'first01-accept'}));
 await assert.rejects(start().check(),error=>error.continuationCode==='prior-acceptance-consumed');
 await store.transaction(tx=>tx.put('approvals',chain.previousReceipt,null));
 assert.equal((await start().check()).status,'previous-acceptance-unconsumed');
 const signature=phase=>f.signed(chain.context(phase),now);
 const accept=signature('continue-accept');
 const receipts=await Promise.all([start().runPhase('continue-accept',accept),start().runPhase('continue-accept',accept)]);
 assert.deepEqual(receipts[0],receipts[1]);
 assert.equal(receipts[0].status,'first01-accepted');
 assert.equal((await store.get('renewalVeto',call.current.scope.binding)).operation,call.current.scope.operation);
 assert.equal((await store.get('first01','run')).observation,undefined);
 now+=2000;
 assert.deepEqual(await start().runPhase('continue-accept',accept),receipts[0]);
 await assert.rejects(start().runPhase('retire',signature('retire')),error=>error.continuationCode==='observation-required');
 const observation=await start().runPhase('observe-start',signature('observe-start'));
 assert.equal(observation.startedAt,now);
 assert.equal(observation.paidAt,f.now);
 await assert.rejects(start().runPhase('observe-finish',signature('observe-finish')),error=>error.continuationCode==='observation-window');
 now+=86400000;
 const originalInspect=provider.inspect;
 provider.inspect=async()=>({...PAID,charges:2});
 await assert.rejects(start().runPhase('observe-finish',signature('observe-finish')),error=>error.continuationCode==='inventory');
 provider.inspect=originalInspect;
 assert.equal((await start().runPhase('observe-finish',signature('observe-finish'))).finishedAt,now);
 const close=signature('retire');
 assert.equal((await start().runPhase('retire',close)).externalRetirementRequired,true);
 assert.equal((await start().runPhase('retire',close)).status,'first01-local-closed');
 assert.deepEqual(await store.get('initialPaidPeriods',call.current.scope.binding),before);
 assert.equal(fix.writes(),1); // Prior simulated repair only. The continuation provider has no write capability.
}
if(require.main===module)test('FIRST-01 accepts paid period after Checkout expiry and observes for 24 hours without a new POST',()=>exerciseContinuation(database()));
module.exports.exerciseContinuation=exerciseContinuation;

if(require.main===module)test('post-payment inventory tolerates a Checkout-provided contact only for the reconciled payment',async()=>{
 const {createInitialStripe}=require('../commercial/live/initial-stripe.cjs');
 const {plan}=fixture(),{scope}=plan;
 const empty=async()=>({data:[],has_more:false});
 const list=value=>async()=>({data:value,has_more:false});
 const sandbox=value=>({livemode:false,...value});
 const resource=id=>sandbox({id,customer:scope.customerId});
 const paid={status:'paid',sessionId:'cs_test_paidABC123',invoiceId:'in_fixture',intentId:'pi_fixture',chargeId:'ch_fixture'};
 const sessions=[];
 const customer=sandbox({id:scope.customerId,metadata:{aldante_binding:scope.binding},email:null,test_clock:null});
 const invoices=[],intents=[],charges=[],payments=[];
 class SDK{
  accounts={retrieve:async()=>({id:scope.accountId})};
  customers={retrieve:async()=>customer};
  products={retrieve:async()=>sandbox({id:scope.productId,active:true})};
  prices={retrieve:async()=>sandbox({id:scope.priceId,product:scope.productId,type:'one_time',active:true,
   currency:'mxn',unit_amount:9900,tax_behavior:'inclusive'})};
  subscriptions={list:empty};
  subscriptionSchedules={list:empty};
  invoices={list:list(invoices)};
  paymentIntents={list:list(intents)};
  charges={list:list(charges)};
  checkout={sessions:{list:list(sessions)}};
  testHelpers={testClocks:{list:empty}};
  paymentMethods={list:empty};
  invoicePayments={list:list(payments)};
  refunds={list:empty};
  disputes={list:empty};
 }
 const provider=createInitialStripe({config:plan.config,secretKey:'rk_test_fixture',Stripe:SDK});
 assert.deepEqual(await provider.inspect(scope),EMPTY);
 customer.email='checkout@example.test';
 sessions.push({...resource(paid.sessionId),mode:'payment',subscription:null,client_reference_id:scope.operation,
  currency:'mxn',amount_total:9900,metadata:{aldante_binding:scope.binding,aldante_initial:scope.operation},
  payment_method_types:['card'],status:'complete',payment_status:'paid',consent:{terms_of_service:'accepted'},
  invoice:paid.invoiceId,payment_intent:paid.intentId,customer_details:{email:customer.email}});
 invoices.push(resource(paid.invoiceId));
 intents.push(resource(paid.intentId));
 charges.push(resource(paid.chargeId));
 payments.push(sandbox({invoice:paid.invoiceId}));
 await assert.rejects(provider.inspect(scope),/Customer scope/);
 assert.deepEqual(await provider.inspect(scope,{paid}),PAID);
 await assert.rejects(provider.inspect(scope,{paid:{...paid,invoiceId:'in_wrong'}}),/identity/);
 customer.email='another@example.test';
 await assert.rejects(provider.inspect(scope,{paid}),/contact/);
 customer.email='checkout@example.test';
 customer.metadata.aldante_binding='different';
 await assert.rejects(provider.inspect(scope,{paid}),/Customer differs/);
});
