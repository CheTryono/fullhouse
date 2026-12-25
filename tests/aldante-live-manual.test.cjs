'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {buildSync}=require('esbuild');
const {IDBFactory}=require('fake-indexeddb');
const {subscriptionParams,holdInvoiceParams,verifyManualHold,API_VERSION}=require('../commercial/live/manual-invoicing.cjs');

test('manual invoicing uses separate Endive subscription and invoice controls and rejects ambiguous evidence',()=>{
 assert.equal(API_VERSION,'2026-11-18.endive');
 const customer='cus_fixture',subscriptionId='sub_fixture',invoiceId='in_fixture',catalogPrice='price_fixture',periodEnd=1800000000;
 const params=subscriptionParams({customer,price:catalogPrice,daysUntilDue:7});
 assert.equal(params.collection_method,'send_invoice');
 assert.equal(Object.hasOwn(params,'auto_advance'),false);
 assert.deepEqual(holdInvoiceParams(),{auto_advance:false});
 const subscription={livemode:false,id:subscriptionId,customer,collection_method:'send_invoice',
  items:{has_more:false,data:[{price:{id:catalogPrice},quantity:1,current_period_end:periodEnd}]}};
 const invoice={livemode:false,id:invoiceId,customer,parent:{subscription_details:{subscription:subscriptionId}},
  billing_reason:'subscription_cycle',lines:{has_more:false,data:[{pricing:{price_details:{price:catalogPrice}},quantity:1,period:{end:periodEnd}}]},
  status:'draft',collection_method:'send_invoice',auto_advance:false,automatically_finalizes_at:null,
  status_transitions:{finalized_at:null},next_payment_attempt:null,attempted:false,attempt_count:0,amount_due:9900,currency:'mxn'};
 const scope={subscription,invoice,payments:{has_more:false,data:[]},customer,subscriptionId,invoiceId,catalogPrice,periodEnd,phase:'renewal'};
 assert.deepEqual(verifyManualHold(scope),{manualDraftObserved:true,apiVersion:API_VERSION,externalAccepted:false});
 for(const patch of [{status:'open'},{automatically_finalizes_at:periodEnd},{next_payment_attempt:periodEnd},
  {attempt_count:1},{auto_advance:true},{amount_due:9800},{livemode:true}]){
  assert.throws(()=>verifyManualHold({...scope,invoice:{...invoice,...patch}}));
 }
 for(const payments of [{has_more:true,data:[]},{has_more:false,data:[{payment:{payment_intent:'pi_fixture'}}]}]){
  assert.throws(()=>verifyManualHold({...scope,payments}));
 }
 assert.throws(()=>verifyManualHold({...scope,phase:'initial'}));
 assert.equal(verifyManualHold({...scope,phase:'initial',invoice:{...invoice,billing_reason:'subscription_create'}}).manualDraftObserved,true);
 assert.throws(()=>verifyManualHold({...scope,subscription:{...subscription,collection_method:'charge_automatically'}}));
});

test('operation IDs survive reload and concurrent tabs, scoped to project, UID and action',async()=>{
 const built=buildSync({entryPoints:[require.resolve('../commercial/live/operation-journal.ts')],bundle:true,
  write:false,format:'cjs',platform:'node'});
 const mod={exports:{}};
 Function('module','exports',built.outputFiles[0].text)(mod,mod.exports);
 const {operationJournal}=mod.exports;
 const factory=new IDBFactory(),legal='a'.repeat(64);
 let n=0;
 const uuid=()=>String(++n).padStart(8,'0')+'-1111-2222-3333-444444444444';
 const journal=(uid='owner',project='aldante-example')=>operationJournal(factory,project,uid,uuid);
 const [first,second]=await Promise.all([journal().acquire('checkout',legal),journal().acquire('checkout',legal)]);
 assert.equal(first,second);
 assert.equal(await journal().acquire('checkout',legal),first);
 await assert.rejects(journal().acquire('checkout','b'.repeat(64)),/revisión/);
 assert.notEqual(await journal('other').acquire('checkout',legal),first);
 assert.notEqual(await journal('owner','aldante-other').acquire('checkout',legal),first);
 assert.notEqual(await journal().acquire('portal',null),first);
 await journal().resolve('checkout','other');
 assert.equal(await journal().acquire('checkout',legal),first);
 await journal().resolve('checkout',first);
 assert.notEqual(await journal().acquire('checkout',legal),first);
});
