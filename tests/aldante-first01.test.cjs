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
 const build=(patch={},bytes=receipt,source=customerPlan)=>
  buildPlan({...manifest,...patch},bytes,source,key,'1'.repeat(40),hash(JSON.stringify(ids)));
 const approval=(plan,phase)=>{
  const value={...approvalContext(plan,phase),id:randomUUID().replaceAll('-',''),issuedAt:now-1,expiresAt:now+1000};
  value.signature=sign(null,approvalBytes(value),privateKey).toString('base64');
  return value;
 };
 return {now,build,approval,plan:build()};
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
module.exports={exercise};
