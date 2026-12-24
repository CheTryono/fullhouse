'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {hash}=require('../remote/contract.cjs');
const {DEFAULTS,validateIdentity,validateCatalog,requireEventScope,operationAllowed}=require('../commercial/live/policy.cjs');
const {schedule,transition}=require('../commercial/live/renewal.cjs');

const projectId='aldante-example';
const config={mode:'live',projectId,appId:'1:123456789:web:abcdef123456',
 origin:'https://aldante.example',accountId:'acct_livefixture',productId:'prod_livefixture',priceId:'price_livefixture',portalId:'bpc_livefixture',
 userSecret:'projects/aldante-example/secrets/ALDANTE_STRIPE_LIVE_USER/versions/1',
 reconcileSecret:'projects/aldante-example/secrets/ALDANTE_STRIPE_LIVE_RECONCILE/versions/2',
 webhookSecret:'projects/aldante-example/secrets/ALDANTE_STRIPE_LIVE_WEBHOOK/versions/3',
 userAccount:'aldante-billing-user@aldante-example.iam.gserviceaccount.com',
 webhookAccount:'aldante-billing-webhook@aldante-example.iam.gserviceaccount.com'};
const catalog={account:{id:config.accountId,charges_enabled:true,details_submitted:true},
 product:{id:config.productId,livemode:true,active:true,name:'Aldante Premium'},
 price:{id:config.priceId,livemode:true,active:true,product:config.productId,tax_behavior:'inclusive',unit_amount:9900,
 currency:'mxn',type:'recurring',billing_scheme:'per_unit',recurring:{interval:'month',interval_count:1,usage_type:'licensed'}},
 portal:{id:config.portalId,livemode:true,active:true,default_return_url:config.origin+'/'}};

test('Live identity pins project, resources and numeric secret versions',()=>{
 assert.match(validateIdentity(config,projectId),/^[a-f0-9]{64}$/);
 for(const patch of [{priceId:require('../billing/settings.json').priceId},{accountId:'acct_1Ukyj3JZxBh02Pkh'},
  {userSecret:config.userSecret.replace('/1','/latest')},{webhookAccount:config.userAccount},
  {origin:'https://fullhouse-staging.web.app'},{appId:require('../billing/settings.json').appId}]){
  assert.throws(()=>validateIdentity({...config,...patch},projectId));
 }
 assert.throws(()=>validateIdentity(config,'fullhouse-staging'));
});

test('catalog requires Live, matching product, monthly MXN and inclusive tax',()=>{
 validateCatalog(config,catalog);
 for(const patch of [{livemode:false},{unit_amount:1},{tax_behavior:'unspecified'},{product:'prod_other'}]){
  assert.throws(()=>validateCatalog(config,{...catalog,price:{...catalog.price,...patch}}));
 }
 assert.throws(()=>validateCatalog(config,{...catalog,portal:{...catalog.portal,id:'bpc_other'}}));
});

test('event identity is deterministic within scope and rejects Sandbox and another owner',()=>{
 const event={id:'evt_fixture',livemode:true,account:config.accountId,data:{object:{customer:'cus_first',livemode:true}}};
 assert.equal(requireEventScope(event,config,'cus_first'),requireEventScope(structuredClone(event),config,'cus_first'));
 assert.throws(()=>requireEventScope(event,config,'cus_second'));
 assert.throws(()=>requireEventScope({...event,livemode:false},config,'cus_first'));
 assert.throws(()=>requireEventScope({...event,account:'acct_other'},config,'cus_first'));
});

test('default is closed and exact, independent approvals bind all prerequisites',()=>{
 assert.equal(operationAllowed({action:'checkout'}),false);
 const flags=Object.fromEntries(Object.entries(DEFAULTS).map(([key,value])=>[key,key==='mode'?value:true]));
 const evidence=Object.fromEntries(['legal','fiscal','privacySupport','renewalDelivery','cancellationRefunds','operationalAcceptance'].map(key=>[key,hash(key)]));
 const identityHash=validateIdentity(config,projectId),releaseHash=hash('release'),stateHash=hash('state');
 const actions=Object.keys(flags).filter(key=>key!=='mode');
 const approvals=Object.fromEntries(actions.map(key=>[key,hash(JSON.stringify(['aldante-live-v1',key,identityHash,releaseHash,stateHash,actions.map(name=>flags[name]),Object.values(evidence)]))]));
 const input={action:'checkout',flags,identityHash,releaseHash,stateHash,evidence,approvals};
 assert.equal(operationAllowed(input),true);
 assert.equal(operationAllowed({...input,approvals:{checkout:approvals.checkout}}),false);
 assert.equal(operationAllowed({...input,flags:{...flags,webhooks:false}}),false);
 assert.equal(operationAllowed({...input,stateHash:hash('changed')}),false);
 assert.equal(operationAllowed({...input,evidence:{...evidence,legal:hash('changed')}}),false);
});

const stamp=value=>Date.parse(value+'T07:00:00Z');
const due=stamp('2027-01-08');
const add=(row,type,at,attempt=row.attempt)=>transition(row,{type,at,attempt,expectedRevision:row.revision,...(type==='delivered'?{deliveredAt:at}:{})});

test('renewal notices use Mexico City calendar days and delivery is independent of acceptance',()=>{
 let row=schedule(hash('subscription scope'),due,stamp('2026-12-30'));
 const before=structuredClone(row);
 assert.throws(()=>add(row,'begin',stamp('2026-12-31')));
 row=add(row,'begin',stamp('2027-01-01'));
 assert.deepEqual(before,schedule(hash('subscription scope'),due,stamp('2026-12-30')));
 assert.throws(()=>add(row,'begin',stamp('2027-01-01')));
 assert.throws(()=>transition(row,{expectedRevision:0,type:'accepted',at:stamp('2027-01-01'),attempt:1}));
 row=add(row,'accepted',stamp('2027-01-02'));
 assert.equal(row.delivery,null);
 row=add(row,'delivered',stamp('2027-01-03'));
 assert.equal(row.delivery,'before-review-threshold');
 assert.throws(()=>add(row,'delivered',stamp('2027-01-03')));
});

test('transient failure retries are bounded and late delivery is recorded as late',()=>{
 let row=schedule(hash('scope'),due,stamp('2027-01-01'));
 for(let attempt=1;attempt<=3;attempt++){
  row=add(row,'begin',stamp('2027-01-01'));
  assert.equal(row.attempt,attempt);
  row=add(row,'confirmed-transient-failure',stamp('2027-01-01'));
 }
 assert.equal(add(row,'begin',stamp('2027-01-01')).state,'review');
 row=schedule(hash('scope'),due,stamp('2027-01-01'));
 row=add(row,'begin',stamp('2027-01-03'));
 row=add(row,'accepted',stamp('2027-01-03'));
 assert.equal(add(row,'delivered',stamp('2027-01-04')).delivery,'late');
 assert.equal(schedule(hash('scope'),due,stamp('2027-01-04')).state,'review');
});

test('canonical cancellation can withdraw an unsent notice without losing its record',()=>{
 const row=schedule(hash('scope'),due,stamp('2027-01-01'));
 const withdrawn=add(row,'withdraw',stamp('2027-01-01'));
 assert.equal(withdrawn.id,row.id);
 assert.equal(withdrawn.state,'withdrawn');
 assert.throws(()=>add(withdrawn,'begin',stamp('2027-01-01')));
 const sending=add(row,'begin',stamp('2027-01-01'));
 assert.throws(()=>add(sending,'withdraw',stamp('2027-01-01')));
});

test('invalid instants, numeric counters and inconsistent persisted histories fail closed',()=>{
 const scope=hash('scope'), now=stamp('2027-01-01');
 const scheduled=schedule(scope,due,now);
 const sending=add(scheduled,'begin',now);
 const cmd={type:'delivered',at:now,deliveredAt:now,attempt:1,expectedRevision:1};
 for(const invalid of [undefined,null,NaN,Infinity,-Infinity,'1',{},0,-1,0.5,8640000000000001]){
  assert.throws(()=>schedule(scope,due,invalid));
  assert.throws(()=>schedule(scope,invalid,now));
  for(const key of ['at','deliveredAt','attempt','expectedRevision']){
   assert.throws(()=>transition(sending,{...cmd,[key]:invalid}));
  }
  for(const key of ['createdAt','lastAt','renewalAt','attemptStartedAt']){
   assert.throws(()=>transition({...sending,[key]:invalid},cmd));
  }
 }
 assert.throws(()=>schedule(scope,due,due));
 assert.throws(()=>transition(sending,{...cmd,at:now-1}));
 assert.throws(()=>transition(sending,{...cmd,deliveredAt:now-1}));
 assert.throws(()=>transition(sending,{...cmd,deliveredAt:now+1}));
 assert.throws(()=>transition(sending,{...cmd,type:'accepted'}));
 for(const patch of [{state:'unknown'},{revision:10},{attempt:0},{lastAt:now-1},
  {createdAt:due},{scheduledDay:NaN},{attemptStartedAt:now+1},{deliveredAt:now}]){
  assert.throws(()=>transition({...sending,...patch},cmd));
 }
 assert.equal(schedule(scope,8640000000000000,now).state,'scheduled');
});

test('delivery uses its accredited time across midnight and can arrive before acceptance',()=>{
 const now=stamp('2027-01-01'), cutoff=Date.parse('2027-01-04T06:00:00Z');
 let row=add(schedule(hash('scope'),due,now),'begin',now);
 const observed=due+86400000;
 const command={type:'delivered',at:observed,attempt:1,expectedRevision:row.revision};
 const delivered=transition(row,{...command,deliveredAt:cutoff-1});
 assert.equal(delivered.delivery,'before-review-threshold');
 assert.equal(delivered.lastAt,observed);
 assert.equal(delivered.deliveredAt,cutoff-1);
 assert.throws(()=>add(delivered,'accepted',observed));
 row=add(row,'accepted',observed);
 assert.equal(transition(row,{...command,expectedRevision:row.revision,deliveredAt:cutoff}).delivery,'late');
 assert.equal(transition(row,{...command,expectedRevision:row.revision,deliveredAt:cutoff-1}).delivery,'before-review-threshold');
});
