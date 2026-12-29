'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {generateKeyPairSync,sign,createHmac}=require('node:crypto');
const {hash}=require('../remote/contract.cjs');
const {DEFAULTS}=require('../commercial/live/policy.cjs');
const {stripeBinding,verifyWebhook}=require('../commercial/live/stripe.cjs');
const {createService}=require('../commercial/live/service.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {closed,handlers}=require('../commercial/live/runtime.cjs');
const {dispatch,recordDelivery,holdRenewal,runDue}=require('../commercial/live/worker.cjs');

function database(){
 let rows=new Map(),tail=Promise.resolve();
 return {get:async(type,id)=>structuredClone(rows.get(type+'/'+id)??null),
  transaction(callback){
   const run=tail.then(async()=>{
    const copy=new Map(rows);
    const result=await callback({
     get:async(type,id)=>structuredClone(copy.get(type+'/'+id)??null),
     put:(type,id,data)=>copy.set(type+'/'+id,structuredClone(data))
    });
    rows=copy;
    return result;
   });
   tail=run.catch(()=>{});
   return run;
  }
 };
}
const config={projectId:'aldante-example',accountId:'acct_livefixture'};
const now=Date.parse('2027-01-01T07:00:00Z');
const renewalAt=now+7*86400000;
const operation='67890000-1111-2222-3333-444444444444';

async function scenario(){
 const store=database(),legalHash=hash('legal');
 let sessions=0,lose=false,paidUntilMs=0,renewing=true;
 const provider={
  createCustomer:async binding=>'cus_'+binding.slice(0,10),
  checkout:async()=>{sessions++;if(lose)throw Error('Lost response.');return {id:'cs_fixture',url:'https://checkout.stripe.com/simulated'};},
  snapshot:async()=>({state:paidUntilMs?'paid':'free',paidUntilMs,renews:renewing}),
  stopRenewal:async()=>{renewing=false;return {id:'sub_fixture'};}
 };
 const service=createService({config,store,provider,clock:()=>now});
 const binding=stripeBinding(config,'A');
 const customerId=await provider.createCustomer(binding);
 await store.transaction(async tx=>{
  tx.put('control','active',{management:true,checkout:true,webhooks:true,legalHash,renewalGateVerified:true,publicOpening:true});
  tx.put('members',binding,{enabled:true});
  tx.put('members',stripeBinding(config,'B'),{enabled:true});
 });
 return {store,service,provider,customerId,binding,checkout:{id:operation,action:'checkout',accepted:true,legalHash},
  sessions:()=>sessions,lose:()=>{lose=true;},pay:()=>{paidUntilMs=renewalAt;}};
}

test('simulated Checkout, canonical payment, webhook replay, isolation and cancellation',async()=>{
 const s=await scenario();
 const output=await s.service.command('A',s.checkout);
 assert.equal((await s.service.command('A',s.checkout)).id,output.id);
 assert.equal(s.sessions(),1);
 await assert.rejects(s.service.command('A',{...s.checkout,id:'77890000-1111-2222-3333-444444444444'}),/Previous Checkout/);
 await assert.rejects(s.service.command('A',{...s.checkout,id:operation,action:'portal'}),/Conflicting/);
 s.pay();
 const event={id:'evt_fixture',livemode:true,data:{object:{customer:s.customerId,livemode:true}}};
 const raw=Buffer.from(JSON.stringify(event));
 await s.service.event(event,raw);
 await s.service.event(event,raw);
 await assert.rejects(s.service.event(event,Buffer.concat([raw,Buffer.from(' ')])),/Conflicting/);
 assert.equal((await s.service.membership('A')).plan,'premium');
 assert.equal((await s.service.membership('B')).plan,'free');
 await s.service.command('A',{id:'77890000-1111-2222-3333-444444444444',action:'cancel-renewal',accepted:true});
 await s.service.event({...event,id:'evt_oldfixture'},Buffer.from('older'));
 const result=await s.service.membership('A');
 assert.equal(result.plan,'premium');
 assert.equal(result.payment.renews,false);
});

test('missing renewal evidence closes Checkout and an uncertain write fences all replacement IDs',async()=>{
 const s=await scenario();
 await s.store.transaction(tx=>tx.put('control','active',{checkout:true,legalHash:s.checkout.legalHash}));
 await assert.rejects(s.service.command('A',s.checkout),/capability/);
 await s.store.transaction(tx=>tx.put('control','active',{checkout:true,legalHash:s.checkout.legalHash,renewalGateVerified:true,publicOpening:true}));
 s.lose();
 await assert.rejects(s.service.command('A',s.checkout),/Lost response/);
 await assert.rejects(s.service.command('A',s.checkout),/Pending/);
 await assert.rejects(s.service.command('A',{...s.checkout,id:'77890000-1111-2222-3333-444444444444'}),/Another operation/);
 assert.equal(s.sessions(),1);
});

test('approval uses a pinned signature, observed state and a transactional one-use receipt',async()=>{
 const store=database(),service=createService({store,config,provider:{},clock:()=>now});
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const trustedKey=publicKey.export({type:'spki',format:'pem'});
 const flags={...DEFAULTS,deployment:true},stateHash=hash('null'),identityHash=hash('identity'),releaseHash=hash('release');
 const evidence=Object.fromEntries(['legal','fiscal','privacySupport','renewalDelivery','cancellationRefunds','operationalAcceptance'].map(key=>[key,hash(key)]));
 const action='deployment';
 const commandHash=hash(JSON.stringify(['aldante-live-v1',action,identityHash,releaseHash,stateHash,Object.values(flags).slice(1),Object.values(evidence)]));
 const context={action,identityHash,releaseHash,stateHash,flags,evidence,approvals:{deployment:commandHash}};
 const signed={action,identityHash,releaseHash,stateHash,commandHash,id:'103456789abcdef0103456789abcdef0',issuedAt:now-1,expiresAt:now+1000};
 signed.signature=sign(null,approvalBytes(signed),privateKey).toString('base64');
 await assert.rejects(service.commitApproval({...signed,expiresAt:now},context,trustedKey));
 await assert.rejects(service.commitApproval({...signed,signature:'oops'},context,trustedKey));
 const results=await Promise.allSettled([service.commitApproval(signed,context,trustedKey),service.commitApproval(signed,context,trustedKey)]);
 assert.equal(results.filter(result=>result.status==='fulfilled').length,1);
});

test('mail acceptance is distinct from authenticated delivery and absent evidence takes the Stripe stop path',async()=>{
 const s=await scenario();
 const row=await s.service.notice('A',renewalAt);
 await dispatch({store:s.store,noticeId:row.id,clock:()=>now,recipient:'a@example.test',render:()=>({subject:'Synthetic'}),
  mail:{send:async()=>({status:'accepted',id:'mail_fixture'})}});
 assert.equal((await s.store.get('notices',row.id)).state,'provider-accepted');
 await assert.rejects(recordDelivery({store:s.store,noticeId:row.id,attempt:1,verify:async()=>null,clock:()=>now}));
 const cutoff=now+86400000;
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('identity'),releaseHash:hash('release')};
 const approval={id:'103456789abcdef0103456789abcdef0',action:'stop-renewal',identityHash:authority.identityHash,
  releaseHash:authority.releaseHash,stateHash:hash(JSON.stringify([2,'provider-accepted',false])),
  commandHash:hash(JSON.stringify([row.id,s.binding,s.customerId,renewalAt,cutoff])),issuedAt:cutoff-100,expiresAt:cutoff+1000};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 const input={store:s.store,operator:s.provider,clock:()=>cutoff,binding:s.binding,customerId:s.customerId,renewalAt,cutoff,approval,authority};
 await assert.rejects(holdRenewal({...input,operator:{}}),/authority/);
 await assert.rejects(holdRenewal({...input,approval:{...approval,signature:'invalid'}}),/authenticated/);
 assert.equal((await holdRenewal(input)).invoiceRaceUnverified,true);
 assert.equal((await holdRenewal(input)).state,'subscription-stop-observed');
});

test('raw Stripe webhook body is authenticated and rejects wrong mode, replay window and changed bytes',()=>{
 const secret='whsec_fixture',stamp=now/1000;
 const body=Buffer.from(JSON.stringify({api_version:'2026-11-18.endive',livemode:true}));
 const mac=createHmac('sha256',secret).update(stamp+'.').update(body).digest('hex');
 const header='t='+stamp+',v1='+mac;
 assert.equal(verifyWebhook(body,header,secret,now).livemode,true);
 assert.throws(()=>verifyWebhook(body,header,secret,now+301000));
 assert.throws(()=>verifyWebhook(Buffer.concat([body,Buffer.from(' ')]),header,secret,now));
});

test('packaged handler is closed without credentials or an observed project',()=>{
 let status;
 const res={set(){},status(value){status=value;return this;},json(value){return value;}};
 assert.deepEqual(closed().user({},res),{error:'LIVE_CLOSED'});
 assert.equal(status,503);
 assert.deepEqual(closed().webhook({},res),{error:'LIVE_CLOSED'});
 assert.throws(()=>handlers({config:{...config,mode:'test'},project:'fullhouse-staging',service:{}}));
});

test('Resend acceptance is provisional and delivery evidence is signed over the original bytes',async()=>{
 const {createResend,verifyResend}=require('../commercial/live/mail.cjs');
 const mail=createResend({apiKey:'re_fixture',from:'demo@example.test',fetcher:async(url,params)=>{
  assert.equal(url,'https://api.resend.com/emails');
  assert.equal(params.redirect,'error');
  assert.equal(params.headers['Idempotency-Key'],hash('notice')+'-1');
  return {ok:true,status:200,json:async()=>({id:'email-fixture'})};
 }});
 const result=await mail.send({to:'test@example.test',subject:'Synthetic',text:'Only a fixture.',key:hash('notice')+'-1'});
 assert.deepEqual(result,{status:'accepted',id:'email-fixture'});
 const raw=Buffer.from(JSON.stringify({type:'email.delivered',created_at:new Date(now-1).toISOString(),data:{email_id:'email-fixture'}}));
 const id='msg_fixture',time=String(now/1000),key=Buffer.alloc(32,7);
 const signature='v1,'+createHmac('sha256',key).update(id+'.'+time+'.').update(raw).digest('base64');
 const headers={'svix-id':id,'svix-timestamp':time,'svix-signature':signature},secret='whsec_'+key.toString('base64');
 assert.deepEqual(verifyResend(raw,headers,secret,now),{status:'delivered',providerId:'email-fixture',deliveredAt:now-1});
 assert.throws(()=>verifyResend(raw,{...headers,'svix-id':'msg_changed'},secret,now));
});

test('Live Stripe adapter uses Endive and scoped idempotency, rejects Sandbox and keeps reconciliation read-only',async()=>{
 const {createStripe}=require('../commercial/live/stripe.cjs');
 const observed={...config,productId:'prod_fixture',priceId:'price_fixture',portalId:'bpc_fixture',origin:'https://aldante.example'};
 let payload;
 class SDK{
  constructor(secret,options){assert.equal(secret,'rk_live_fixture');assert.equal(options.apiVersion,'2026-11-18.endive');assert.equal(options.maxNetworkRetries,0);}
  accounts={retrieve:async()=>({id:observed.accountId,charges_enabled:true,details_submitted:true})};
  products={retrieve:async()=>({id:observed.productId,livemode:true,active:true,name:'Aldante Premium'})};
  prices={retrieve:async()=>({id:observed.priceId,livemode:true,active:true,product:observed.productId,tax_behavior:'inclusive',
   unit_amount:9900,currency:'mxn',type:'recurring',billing_scheme:'per_unit',recurring:{interval:'month',interval_count:1,usage_type:'licensed'}})};
  billingPortal={configurations:{retrieve:async()=>({id:observed.portalId,livemode:true,active:true,default_return_url:observed.origin+'/',
   features:{subscription_cancel:{enabled:true,mode:'at_period_end',proration_behavior:'none'},subscription_update:{enabled:false},subscription_pause:{enabled:false}}})}};
  subscriptions={list:async()=>({has_more:false,data:[]})};
  customers={retrieve:async id=>({id,livemode:true,metadata:{aldante_binding:'bound'}})};
  checkout={sessions:{create:async(input,options)=>{
   payload=input;
   assert.equal(options.idempotencyKey,'stable');
   return {livemode:true,id:'cs_live_fixtureABC123',status:'open',customer:input.customer,payment_method_types:['card'],url:'https://checkout.stripe.com/simulated'};
  }}};
 }
 const params={config:observed,secretKey:'rk_live_fixture',Stripe:SDK};
 assert.throws(()=>createStripe({...params,secretKey:'rk_test_fixture',role:'user'}));
 const user=createStripe({...params,role:'user'});
 await assert.rejects(user.checkout('cus_fixture','other','stable',hash('legal'),now/1000+3600));
 await user.checkout('cus_fixture','bound','stable',hash('legal'),now/1000+3600);
 assert.deepEqual(payload.allowed_payment_method_types,['card']);
 assert.equal(Object.hasOwn(payload,'payment_method_types'),false);
 assert.equal(createStripe({...params,role:'reconcile'}).checkout,undefined);
});

test('lost Checkout stays fenced until exact canonical evidence and cannot be retired twice',async()=>{
 const s=await scenario();
 s.lose();
 await assert.rejects(s.service.command('A',s.checkout),/Lost response/);
 await assert.rejects(s.service.command('A',{...s.checkout,id:'77890000-1111-2222-3333-444444444444'}),/Another operation/);
 s.provider.checkoutEvidence=async(customer,binding,key)=>{
  assert.equal(customer,s.customerId);
  assert.equal(binding,s.binding);
  assert.equal(key,hash(JSON.stringify([binding,s.checkout.id])));
  return {status:'expired-unpaid',id:'cs_fixture'};
 };
 await assert.rejects(s.service.recoverCheckout('B',s.checkout.id));
 const results=await Promise.all([s.service.recoverCheckout('A',s.checkout.id),s.service.recoverCheckout('A',s.checkout.id)]);
 assert.deepEqual(results,[{status:'expired-unpaid',id:'cs_fixture'},{status:'expired-unpaid',id:'cs_fixture'}]);
 assert.deepEqual(await s.service.command('A',s.checkout),{status:'expired-unpaid',id:'cs_fixture'});
 assert.equal(s.sessions(),1);
});

test('ambiguous canonical observations preserve only verified unexpired access until a definitive outcome',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 s.provider.snapshot=async()=>({state:'paid',subscriptionId:'sub_fixture',paidUntilMs:renewalAt,renews:true});
 assert.equal((await s.service.membership('A',true)).plan,'premium');
 s.provider.snapshot=async()=>({state:'dispute-review',subscriptionId:'sub_fixture',paidUntilMs:0,accessCapMs:renewalAt-86400000});
 const reviewing=await s.service.membership('A',true);
 assert.equal(reviewing.plan,'premium');
 assert.equal(reviewing.payment.paidUntilMs,renewalAt-86400000);
 s.provider.snapshot=async()=>({state:'refunded',subscriptionId:'sub_fixture',paidUntilMs:0});
 assert.equal((await s.service.membership('A',true)).plan,'free');
 s.provider.snapshot=async()=>({state:'attention',subscriptionId:'sub_fixture',paidUntilMs:0});
 assert.equal((await s.service.membership('A',true)).plan,'free');
 assert.equal((await s.service.membership('B')).plan,'free');
});

test('authentic delivery before the send response is retained and conflicting callbacks require review',async()=>{
 const s=await scenario();
 const row=await s.service.notice('A',renewalAt);
 const delivery={providerId:'message-fixture',status:'delivered',deliveredAt:now};
 const receive=(evidence)=>recordDelivery({store:s.store,verify:async()=>evidence,clock:()=>now});
 const sent=await dispatch({store:s.store,noticeId:row.id,clock:()=>now,recipient:'a@example.test',render:()=>({}),
  mail:{send:async()=>{
   assert.equal((await receive(delivery)).state,'awaiting-send-receipt');
   return {status:'accepted',id:delivery.providerId};
  }}});
 assert.equal(sent.state,'delivered');
 assert.equal((await receive(delivery)).revision,sent.revision);
 await receive({providerId:delivery.providerId,status:'bounced'});
 assert.equal((await s.store.get('notices',row.id)).deliveryReview,true);
});

test('scheduler claims once across concurrent ticks and an uncertain worker result stays claimed',async()=>{
 const store=database();
 store.dueJobs=async()=>[{id:'job'}];
 await store.transaction(tx=>tx.put('jobs','job',{state:'queued',dueAt:now}));
 let attempts=0;
 const worker={store,clock:()=>now,execute:async()=>{attempts++;throw Error('Uncertain effect.');}};
 const results=await Promise.allSettled([runDue(worker),runDue(worker)]);
 assert.equal(results.filter(value=>value.status==='rejected').length,1);
 await runDue(worker);
 assert.equal(attempts,1);
 assert.equal((await store.get('jobs','job')).state,'claimed');
});

test('event with no direct Customer uses canonical resolver and rejects a contradictory owner',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 s.provider.eventCustomer=async()=>s.customerId;
 const event={id:'evt_refundfixture',type:'refund.updated',livemode:true,data:{object:{id:'re_fixture',livemode:true}}};
 await s.service.event(event,Buffer.from(JSON.stringify(event)));
 const altered={...event,data:{object:{...event.data.object,customer:'cus_foreign'}}};
 await assert.rejects(s.service.event(altered,Buffer.from(JSON.stringify(altered))),/customer differs/);
});

test('settlement is disabled without policy and signed scope then fenced against concurrent execution',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 const input={id:'103456789abcdef0103456789abcdef0',action:'refund',target:'in_fixture',amount:9900,policyHash:hash('policy')};
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const identityHash=hash('identity'),releaseHash=hash('release');
 let calls=0;
 const operator={refund:async()=>{calls++;return {refundId:'re_fixture',status:'succeeded'};}};
 const options={identityHash,releaseHash,trustedKey:publicKey.export({type:'spki',format:'pem'}),operator};
 await assert.rejects(s.service.settlement('A',input,null,options),/disabled/);
 await s.store.transaction(tx=>tx.put('control','active',{settlementEnabled:true,settlementPolicyHash:input.policyHash}));
 const key=hash(JSON.stringify(['settlement-v1',s.binding,input.id]));
 const approval={id:'209456789abcdef0103456789abcdef0',action:'refund',identityHash,releaseHash,
  stateHash:hash(JSON.stringify([0,s.customerId,input.policyHash])),commandHash:hash(JSON.stringify([key,'refund',input.target,9900])),
  issuedAt:now-100,expiresAt:now+1000};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 await assert.rejects(s.service.settlement('A',{...input,amount:1},approval,options),/scope/);
 const results=await Promise.allSettled([s.service.settlement('A',input,approval,options),s.service.settlement('A',input,approval,options)]);
 assert.equal(results.filter(result=>result.status==='fulfilled').length,1);
 assert.equal(calls,1);
});

test('renewal-only credential cannot operate on a changed period or execute refunds',async()=>{
 const {createStripe}=require('../commercial/live/stripe.cjs');
 let writes=0;
 class SDK {
  accounts={retrieve:async()=>({id:config.accountId})};
  customers={retrieve:async()=>({id:'cus_fixture',livemode:true,metadata:{aldante_binding:'bound'}})};
  subscriptions={
   list:async()=>({has_more:false,data:[{id:'sub_fixture',customer:'cus_fixture',status:'active',livemode:true,
    metadata:{aldante_binding:'bound'},items:{has_more:false,data:[{price:{id:'price_fixture',livemode:true},quantity:1,current_period_end:renewalAt/1000}]}}]}),
   update:async()=>{writes++;}
  };
 }
 const operator=createStripe({config:{...config,priceId:'price_fixture'},secretKey:'rk_live_fixture',role:'renewal-operator',Stripe:SDK});
 assert.equal(operator.checkout,undefined);
 assert.equal(operator.refund,undefined);
 await assert.rejects(operator.stopRenewal('cus_fixture','bound','stable',renewalAt-1000),/period changed/);
 assert.equal(writes,0);
 await assert.rejects(operator.stopRenewal('cus_fixture','bound','stable',renewalAt),/unverified/);
 assert.equal(writes,1);
});

test('existing Customer can stop renewal while Checkout is uncertain and management or admissions are closed',async()=>{
 const s=await scenario();
 s.lose();
 await assert.rejects(s.service.command('A',s.checkout),/Lost response/);
 const pending=await s.store.get('pending',s.binding);
 await s.store.transaction(tx=>tx.put('control','active',{cancelRenewal:true,admissions:false,management:false}));
 const confirmation={id:'77890000-1111-2222-3333-444444444444',action:'cancel-renewal',accepted:true};
 await assert.rejects(s.service.command('B',confirmation),/unavailable/);
 await assert.rejects(s.service.command('A',{...confirmation,accepted:false}),/confirmation/);
 assert.equal((await s.service.command('A',confirmation)).renews,false);
 assert.deepEqual(await s.store.get('pending',s.binding),pending);
 assert.equal((await s.service.command('A',confirmation)).renews,false);
});

test('private acceptance is independent and public opening needs its own signature and prevention proof',async()=>{
 const store=database(),service=createService({store,config,provider:{},clock:()=>now});
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const trustedKey=publicKey.export({type:'spki',format:'pem'});
 const identityHash=hash('identity'),releaseHash=hash('release');
 const approved={management:true,webhooks:true};
 await store.transaction(tx=>tx.put('control','active',approved));
 const names=['legal','fiscal','privacySupport','renewalDelivery','cancellationRefunds','operationalAcceptance'];
 async function request(action){
  const prior=await store.get('control','active');
  const flags={...DEFAULTS,...Object.fromEntries(Object.keys(DEFAULTS).filter(key=>prior[key]===true).map(key=>[key,true])),[action]:true};
  const evidence=Object.fromEntries(names.filter(k=>action==='publicOpening'||!['renewalDelivery','operationalAcceptance'].includes(k)).map(k=>[k,hash(k)]));
  const stateHash=hash(JSON.stringify(prior));
  const commandHash=hash(JSON.stringify(['aldante-live-v1',action,identityHash,releaseHash,stateHash,Object.values(flags).slice(1),names.map(k=>evidence[k])]));
  const signed={id:require('node:crypto').randomUUID().replaceAll('-',''),action,identityHash,releaseHash,stateHash,commandHash,issuedAt:now-1,expiresAt:now+1000};
  signed.signature=sign(null,approvalBytes(signed),privateKey).toString('base64');
  return [signed,{flags,evidence,action,identityHash,releaseHash,stateHash,approvals:{[action]:commandHash}},trustedKey];
 }
 const privateGrant=await request('privateAcceptance');
 await service.commitApproval(...privateGrant);
 assert.equal((await store.get('control','active')).publicOpening,undefined);
 const publicGrant=await request('publicOpening');
 await assert.rejects(service.commitApproval(privateGrant[0],publicGrant[1],trustedKey),/scope/);
 await assert.rejects(service.commitApproval(...publicGrant),/verified renewal/);
 await store.transaction(async tx=>{
  const current=await tx.get('control','active');
  tx.put('control','active',{...current,renewalGateVerified:true});
 });
 await service.commitApproval(...await request('publicOpening'));
 assert.equal((await store.get('control','active')).publicOpening,true);
 assert.equal((await store.get('control','active')).checkout,undefined);
});

test('collection review rejects automatic charges, running intents and missing delivery before a one-use claim',async()=>{
 const {claimRelease,verifyPreventiveState,POLICY}=require('../commercial/live/collection.cjs');
 const s=await scenario();
 await s.service.command('A',s.checkout);
 const notice=await s.service.notice('A',renewalAt);
 const scope={customerId:s.customerId,invoiceId:'in_fixture',renewalAt};
 const observed={...scope,livemode:true,collectionMethod:'send_invoice',status:'draft',autoAdvance:false,
  paymentIntent:null,attempted:false,attemptCount:0,amountDue:9900,currency:'mxn'};
 for(const patch of [{collectionMethod:'charge_automatically'},{status:'open'},{paymentIntent:'pi_fixture'},
  {autoAdvance:true},{attempted:true},{attemptCount:1}]){
  assert.throws(()=>verifyPreventiveState({...observed,...patch},scope));
 }
 assert.equal(POLICY.externalAccepted,false);
 const invoiceHash=verifyPreventiveState(observed,scope);
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
 const operation=hash(JSON.stringify(['aldante-collection-v1',s.binding,scope.invoiceId,renewalAt]));
 const approval={id:'103456789abcdef0103456789abcdef0',action:'release-renewal-invoice',...authority,
  stateHash:hash(JSON.stringify([notice.id,2,now,invoiceHash])),
  commandHash:hash(JSON.stringify([operation,invoiceHash,5])),issuedAt:renewalAt-1,expiresAt:renewalAt+1000};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 const info={...scope,store:s.store,binding:s.binding,clock:()=>renewalAt,observed,approval,authority};
 await assert.rejects(claimRelease(info),/delivery/);
 assert.equal(await s.store.get('collection',operation),null);
 await s.store.transaction(tx=>tx.put('notices',notice.id,{...notice,state:'delivered',delivery:'before-review-threshold',deliveredAt:now,revision:2}));
 const result=await Promise.allSettled([claimRelease(info),claimRelease(info)]);
 assert.equal(result.filter(x=>x.status==='fulfilled').length,1);
 assert.equal((await s.store.get('collection',operation)).status,'reserved-for-review');
 await assert.rejects(claimRelease({...info,clock:()=>renewalAt+600001}),/window/);
});

test('uncertain cancellation recovers by canonical readback and never sends a replacement write',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 let writes=0;
 s.provider.stopRenewal=async()=>{writes++;throw Error('Lost reply');};
 const command={id:'77890000-1111-2222-3333-444444444444',action:'cancel-renewal',accepted:true};
 await assert.rejects(s.service.command('A',command),/Lost reply/);
 s.provider.subscription=async()=>({id:'sub_fixture',cancel_at:null});
 await assert.rejects(s.service.recoverCancellation('A',command.id),/uncertain/);
 s.provider.subscription=async()=>({id:'sub_fixture',cancel_at:renewalAt/1000});
 s.provider.snapshot=async()=>({state:'paid',subscriptionId:'sub_fixture',paidUntilMs:renewalAt,renews:false});
 const receipt=await s.service.recoverCancellation('A',command.id);
 assert.equal(receipt.renews,false);
 assert.equal(writes,1);
 assert.equal(await s.store.get('cancellations',s.binding),null);
});

test('lost mail receipt recovers with canonical correlation and consumes already stored delivery',async()=>{
 const {recoverMail,statusReport}=require('../commercial/live/operations.cjs');
 const s=await scenario();
 const row=await s.service.notice('A',renewalAt);
 await assert.rejects(dispatch({store:s.store,noticeId:row.id,clock:()=>now,recipient:'a@example.test',render:()=>({}),
  mail:{send:async()=>{throw Error('Unknown transport');}}}),/transport/);
 const providerId='mail_fixture';
 await recordDelivery({store:s.store,clock:()=>now,verify:async()=>({providerId,status:'delivered',deliveredAt:now})});
 const options={store:s.store,noticeId:row.id,attempt:1,providerId,clock:()=>now};
 await assert.rejects(recoverMail({...options,observe:async()=>({id:providerId,accepted:true})}),/attributable/);
 const accepted=await recoverMail({...options,observe:async(id,key)=>({id,idempotencyKey:key,accepted:true})});
 assert.equal(accepted.state,'delivered');
 assert.equal(statusReport(now,{overdue:0,uncertain:1,failedDelivery:0}).operatorReview,true);
});

test('new subscription needs retirement of the exact ended Checkout and preserves the original receipt',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 const old=await s.store.get('checkout',s.binding);
 const next={...s.checkout,id:'77890000-1111-2222-3333-444444444444'};
 await assert.rejects(s.service.command('A',next),/Previous Checkout/);
 const evidence={sessionId:old.sessionId,subscriptionId:'sub_fixture',endedAtMs:now-1000};
 s.provider.endedCheckout=async()=>evidence;
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
 const approval={id:'103456789abcdef0103456789abcdef0',action:'retire-ended-checkout',...authority,
  stateHash:hash(JSON.stringify([s.binding,s.customerId,0,old.operation,old.sessionId])),
  commandHash:hash(JSON.stringify([evidence.sessionId,evidence.subscriptionId,evidence.endedAtMs])),
  issuedAt:now-1,expiresAt:now+1000};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 await assert.rejects(s.service.retireEndedCheckout('B',approval,authority));
 await s.service.retireEndedCheckout('A',approval,authority);
 assert.equal((await s.store.get('operations',old.operation)).result.status,'subscription-ended');
 assert.equal((await s.service.command('A',s.checkout)).status,'subscription-ended');
 await s.service.command('A',next);
 assert.equal(s.sessions(),2);
});

test('authenticated production-shaped request cannot reach Checkout with external prevention unverified',async()=>{
 const project='aldante-example';
 const config={mode:'live',projectId:project,appId:'1:123456789:web:abcdef123456',origin:'https://aldante.example',
  accountId:'acct_livefixture',productId:'prod_livefixture',priceId:'price_livefixture',portalId:'bpc_livefixture',
  userSecret:'projects/aldante-example/secrets/ALDANTE_STRIPE_LIVE_USER/versions/1',
  reconcileSecret:'projects/aldante-example/secrets/ALDANTE_STRIPE_LIVE_RECONCILE/versions/2',
  webhookSecret:'projects/aldante-example/secrets/ALDANTE_STRIPE_LIVE_WEBHOOK/versions/3',
  userAccount:'aldante-billing-user@aldante-example.iam.gserviceaccount.com',
  webhookAccount:'aldante-billing-webhook@aldante-example.iam.gserviceaccount.com'};
 let invoked=0,status;
 const handler=handlers({config,project,service:{command:async()=>{invoked++;}},
  verifyAuth:async()=>({aud:project,iss:'https://securetoken.google.com/'+project,email_verified:true,uid:'synthetic'}),
  verifyAppCheck:async()=>({appId:config.appId})});
 const res={set(){},status(value){status=value;return this;},json(value){return value;}};
 const result=await handler.user({headers:{origin:config.origin,authorization:'Bearer token','x-firebase-appcheck':'check'},
  method:'POST',is:()=>true,rawBody:Buffer.from('{}'),body:{action:'checkout'}},res);
 assert.equal(status,503);
 assert.equal(result.error,'RENEWAL_PREVENTION_UNVERIFIED');
 const request={headers:{origin:config.origin,authorization:'Bearer token','x-firebase-appcheck':'check'},
  method:'POST',is:()=>true,rawBody:Buffer.from('{}'),body:{action:'initial-open'}};
 assert.equal((await handler.user(request,res)).error,'INITIAL_PURCHASE_CLOSED');
 assert.equal(status,503);
 const scope=[];
 const privateHandler=handlers({config,project,service:{authorizeInitialPurchase:async uid=>scope.push(uid)},
  verifyAuth:async(token,revoked)=>{
   assert.equal(revoked,true);
   return {aud:project,iss:'https://securetoken.google.com/'+project,email_verified:true,uid:'authenticated'};
  },
  verifyAppCheck:async token=>({appId:token==='check'?config.appId:'wrong'}),
  initialPurchase:{command:async(uid,action)=>({verified:uid==='authenticated'&&action==='initial-open'})}});
 request.body.uid='injected';
 assert.deepEqual(await privateHandler.user(request,res),{result:{verified:true}});
 assert.deepEqual(scope,['authenticated']);
 request.headers['x-firebase-appcheck']='invalid';
 assert.equal((await privateHandler.user(request,res)).error,'AUTH_OR_APP_CHECK');
 assert.equal(status,401);
 assert.deepEqual(scope,['authenticated']);
 assert.equal(invoked,0);
});

test('uncertain settlement readback is scoped, concurrency-safe and never repeats the write',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 const input={id:'103456789abcdef0103456789abcdef0',action:'refund',target:'in_fixture',amount:9900,policyHash:hash('policy')};
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const identityHash=hash('identity'),releaseHash=hash('release');
 const key=hash(JSON.stringify(['settlement-v1',s.binding,input.id]));
 let writes=0;
 const authority={identityHash,releaseHash,trustedKey:publicKey.export({type:'spki',format:'pem'}),
  operator:{refund:async()=>{writes++;throw Error('Lost refund result.');}}};
 await s.store.transaction(tx=>tx.put('control','active',{settlementEnabled:true,settlementPolicyHash:input.policyHash}));
 const approval={id:'209456789abcdef0103456789abcdef0',action:'refund',identityHash,releaseHash,
  stateHash:hash(JSON.stringify([0,s.customerId,input.policyHash])),commandHash:hash(JSON.stringify([key,'refund',input.target,9900])),
  issuedAt:now-1,expiresAt:now+1000};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 await assert.rejects(s.service.settlement('A',input,approval,authority),/Lost refund/);
 await assert.rejects(s.service.recoverSettlement('B',input.id),/No settlement/);
 s.provider.settlementEvidence=async()=>({status:'pending'});
 await assert.rejects(s.service.recoverSettlement('A',input.id),/uncertain/);
 assert.equal((await s.store.get('pending',s.binding)).key,key);
 s.provider.settlementEvidence=async args=>{
  assert.deepEqual([args.key,args.customerId,args.target,args.amount],[key,s.customerId,input.target,9900]);
  return {refundId:'re_fixture',status:'succeeded',amount:9900};
 };
 s.provider.snapshot=async()=>({state:'refunded',paidUntilMs:0,renews:false});
 const [a,b]=await Promise.all([s.service.recoverSettlement('A',input.id),s.service.recoverSettlement('A',input.id)]);
 assert.deepEqual(a,b);
 assert.equal(a.status,'succeeded');
 assert.equal(await s.store.get('pending',s.binding),null);
 assert.equal((await s.store.get('accounts',s.binding)).head,1);
 assert.equal(writes,1);
});

test('private first purchase is independent of public controls and binds this UID, consent and signed command once',async()=>{
 const {privatePurchase}=require('../commercial/live/first-purchase.cjs');
 const s=await scenario(),legalHash=s.checkout.legalHash;
 const controls={privateAcceptance:true,admissions:false,publicOpening:false,checkout:false,legalHash};
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('identity'),releaseHash:hash('release')};
 const receipt=hash('approved-private-acceptance');
 await s.store.transaction(tx=>{
  tx.put('control','active',controls);
  tx.put('members',s.binding,{enabled:true,privatePurchase:true});
  tx.put('acceptance','private',{identityHash:authority.identityHash,releaseHash:authority.releaseHash,receipt});
 });
 let writes=0;
 const provider={firstPurchase:async({binding,operation})=>{writes++;return {scope:binding,operation};}};
 const purchase=privatePurchase({store:s.store,provider,config,authority,clock:()=>now});
 const operation=hash(JSON.stringify(['private-purchase-v1',s.binding,s.checkout.id]));
 const approval={id:'103456789abcdef0103456789abcdef0',action:'private-first-purchase',...authority,
  stateHash:hash(JSON.stringify([controls,receipt,s.binding])),
  commandHash:hash(JSON.stringify([operation,s.binding,legalHash,9900,'mxn'])),issuedAt:now-1,expiresAt:now+1000};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 await assert.rejects(purchase.run('A',s.checkout),/denied/);
 await assert.rejects(purchase.prepare('B',s.checkout,approval));
 await purchase.prepare('A',s.checkout,approval);
 await assert.rejects(purchase.prepare('A',s.checkout,approval));
 await assert.rejects(purchase.run('B',s.checkout),/denied/);
 const result=await Promise.allSettled([purchase.run('A',s.checkout),purchase.run('A',s.checkout)]);
 assert.ok(result.some(row=>row.status==='fulfilled'));
 assert.equal(writes,1);
 assert.equal((await purchase.run('A',s.checkout)).operation,operation);
 assert.deepEqual(await s.store.get('control','active'),controls);
});

test('scheduler verifies exact invoker and heartbeat reports a failed worker without replaying a claimed job',async()=>{
 const {makeScheduler}=require('../commercial/live/scheduler.cjs');
 const store=database();
 store.dueJobs=async()=>[{id:'scheduled'}];
 await store.transaction(tx=>tx.put('jobs','scheduled',{state:'queued',dueAt:now}));
 const audience='https://example.test/scheduler',principal='scheduler@example.test';
 let effects=0,status;
 const res={set(){},status(value){status=value;return this;},json(value){return value;}};
 const handler=makeScheduler({store,clock:()=>now,audience,principal,
  verifyToken:async token=>({iss:'https://accounts.google.com',aud:audience,email:token==='valid'?principal:'other@example.test',email_verified:true}),
  execute:async()=>{effects++;throw Error('Lost worker result.');}});
 await handler({method:'POST',headers:{authorization:'Bearer wrong'}},res);
 assert.equal(status,403);
 assert.equal(effects,0);
 await handler({method:'POST',headers:{authorization:'Bearer valid'}},res);
 assert.equal(status,503);
 assert.equal((await store.get('scheduler','heartbeat')).state,'review');
 await handler({method:'POST',headers:{authorization:'Bearer valid'}},res);
 assert.equal(effects,1);
 assert.equal((await store.get('jobs','scheduled')).state,'claimed');
});

test('pause candidate rejects auto-resume, existing intents and automatic advancement in Sandbox',()=>{
 const {pauseCollection,observePreventiveHold,testClockParams}=require('../commercial/live/renewal-sandbox.cjs');
 const scope={customerId:'cus_fixture',subscriptionId:'sub_fixture',invoiceId:'in_fixture'};
 const subscription={livemode:false,id:scope.subscriptionId,customer:scope.customerId,collection_method:'charge_automatically',
  pause_collection:{behavior:'keep_as_draft',resumes_at:null}};
 const invoice={livemode:false,id:scope.invoiceId,customer:scope.customerId,parent:{subscription_details:{subscription:scope.subscriptionId}},
  billing_reason:'subscription_cycle',status:'draft',auto_advance:false,automatically_finalizes_at:null,status_transitions:{finalized_at:null},
  next_payment_attempt:null,attempted:false,attempt_count:0,amount_due:9900,currency:'mxn'};
 const evidence={...scope,subscription,invoice,payments:{has_more:false,data:[]}};
 assert.deepEqual(pauseCollection(subscription),{pause_collection:{behavior:'keep_as_draft'}});
 assert.equal(observePreventiveHold(evidence).externalAccepted,false);
 assert.throws(()=>observePreventiveHold({...evidence,invoice:{...invoice,status:'open'}}));
 assert.throws(()=>observePreventiveHold({...evidence,subscription:{...subscription,pause_collection:{behavior:'keep_as_draft',resumes_at:now/1000}}}));
 assert.throws(()=>observePreventiveHold({...evidence,payments:{has_more:false,data:[{payment_intent:'pi_fixture'}]}}));
 assert.deepEqual(testClockParams({frozenTime:now/1000,clockId:'clock_fixture'}).customer,{test_clock:'clock_fixture'});
});

test('retry scheduling requires confirmed failure and preserves the exact notice revision',async()=>{
 const {enqueueConfirmedRetry}=require('../commercial/live/scheduler.cjs');
 const s=await scenario();
 const notice=await s.service.notice('A',renewalAt);
 const args={store:s.store,noticeId:notice.id,clock:()=>now,recipient:'a@example.test',render:()=>({})};
 await assert.rejects(enqueueConfirmedRetry({store:s.store,noticeId:notice.id,revision:0,dueAt:now}));
 const failed=await dispatch({...args,mail:{send:async()=>({status:'transient'})}});
 const scheduled={store:s.store,noticeId:notice.id,revision:failed.revision,dueAt:now+60000};
 const jobs=await Promise.all([enqueueConfirmedRetry(scheduled),enqueueConfirmedRetry(scheduled)]);
 assert.equal(jobs[0],jobs[1]);
 assert.equal((await s.store.get('jobs',jobs[0])).expectedRevision,failed.revision);
 await assert.rejects(dispatch({...args,expectedRevision:0,mail:{send:async()=>{throw Error('Unexpected send');}}}),/changed/);
});

async function renewalFixture(options={}){
 const {createRenewalMotor,scopeFor,operationId}=require('../commercial/live/protected-renewal.cjs');
 const {schedule,transition}=require('../commercial/live/renewal.cjs');
 const liveConfig={...config,priceId:'price_fixture'};
 const store=options.store??database();
 const input={uid:options.uid??'renewal-fixture',customerId:'cus_renewal',subscriptionId:'sub_renewal',
  invoiceId:'in_renewal',periodStart:now,periodEnd:now+30*86400000};
 const scope=scopeFor(liveConfig,input);
 const noticeTime=now-7*86400000;
 let notice=schedule(scope.binding,now,noticeTime);
 notice=transition(notice,{type:'begin',at:noticeTime,attempt:0,expectedRevision:0});
 notice=transition(notice,{type:'delivered',at:noticeTime,deliveredAt:noticeTime,attempt:1,expectedRevision:1});
 const legalHash=hash('terms');
 await store.transaction(tx=>{
  tx.put('control','active',{protectedRenewals:true,legalHash});
  tx.put('accounts',scope.binding,{customerId:input.customerId,head:0,payment:null});
  tx.put('renewalConsents',scope.binding,{active:true,legalHash,priceId:scope.priceId,subscriptionId:scope.subscriptionId,acceptedAt:noticeTime-1});
  tx.put('notices',notice.id,notice);
 });
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('identity'),releaseHash:hash('release')};
 const writes=[];
 const row={...scope,status:'draft',protected:true,cancelled:false,amount:9900,currency:'mxn',autoAdvance:false,
  scheduledAt:null,nextAttemptAt:null,attempted:false,attemptCount:0,intent:null};
 const provider={
  async observe(){return structuredClone(row);},
  async finalize(_,key){
   writes.push(key);
   row.status='open';
   row.intent={id:'pi_renewal',status:'requires_confirmation',charge:null,received:0};
   if(options.loseFinalize)throw Error('Finalize response lost.');
  },
  async pay(_,key,intent){
   assert.equal(intent,'pi_renewal');
   writes.push(key);
   row.status='paid';
   row.intent={id:'pi_renewal',status:'succeeded',charge:'ch_renewal',received:9900,chargeVerified:true};
   if(options.losePay)throw Error('Pay response lost.');
  }
 };
 const motor=()=>createRenewalMotor({store,config:liveConfig,authority,provider,clock:()=>now,executionAccepted:options.allowed!==false});
 const signed=(offer,phase,id)=> {
  const approval={id:String(id).padStart(32,'0'),action:'protected-renewal-'+phase,identityHash:authority.identityHash,
   releaseHash:authority.releaseHash,stateHash:offer.stateHash,commandHash:offer.commandHash,issuedAt:now-1,expiresAt:now+1000};
  approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
  return approval;
 };
 return {store,input,scope,notice,provider,row,writes,motor,signed,operation:operationId(scope)};
}

test('protected renewal recovers lost finalization and payment replies with the same intent and no second POST',async()=>{
 const f=await renewalFixture({loseFinalize:true,losePay:true});
 const plan=await f.motor().examine(f.input,'finalize');
 const approval=f.signed(plan,'finalize',1);
 const settled=await Promise.allSettled([f.motor().execute(f.input,'finalize',approval),f.motor().execute(f.input,'finalize',approval)]);
 assert.equal(settled.filter(x=>x.status==='rejected').length,2);
 assert.deepEqual(f.writes,[f.operation+'_finalize']);
 const prepared=await f.motor().recover(f.input);
 assert.equal(prepared.status,'prepared');
 assert.equal(prepared.charge,null);
 const pay=await f.motor().examine(f.input,'pay');
 assert.notEqual(pay.commandHash,plan.commandHash);
 await assert.rejects(f.motor().execute(f.input,'pay',approval),/scope/);
 await assert.rejects(f.motor().execute(f.input,'pay',f.signed(pay,'pay',2)),/Pay response lost/);
 await assert.rejects(f.motor().execute(f.input,'pay',f.signed(pay,'pay',2)));
 const paid=await Promise.all([f.motor().recover(f.input),f.motor().recover(f.input)]);
 assert.deepEqual(paid[0],paid[1]);
 assert.equal(paid[0].intent,'pi_renewal');
 assert.equal(paid[0].charge,'ch_renewal');
 assert.deepEqual(f.writes,[f.operation+'_finalize',f.operation+'_pay']);
});

test('protected renewal fails closed without evidence, consent, identity or protection and worker inactivity has no effect',async()=>{
 const f=await renewalFixture({allowed:false});
 const saved=structuredClone(f.row);
 const offer=await f.motor().examine(f.input,'finalize');
 await assert.rejects(f.motor().execute(f.input,'finalize',f.signed(offer,'finalize',1)),/not accepted/);
 assert.equal(f.writes.length,0);
 assert.equal(await f.store.get('protectedRenewals',f.operation),null);
 for(const patch of [{protected:false},{autoAdvance:true},{scheduledAt:now},{nextAttemptAt:now},
  {attemptCount:1},{status:'open'},{amount:9901},{currency:'usd'},{periodEnd:now},
  {customerId:'cus_other'},{cancelled:true},{intent:{id:'pi_wrong',status:'processing'}}]){
  Object.assign(f.row,saved,patch);
  await assert.rejects(f.motor().examine(f.input,'finalize'));
 }
 Object.assign(f.row,saved);
 await assert.rejects(f.motor().examine({...f.input,uid:'other'},'finalize'));
 for(const bad of [null,{...f.notice,deliveryReview:true},{...f.notice,state:'review',delivery:null,deliveredAt:null},
  {...f.notice,delivery:'late',deliveredAt:now-86400000,lastAt:now-86400000}]){
  await f.store.transaction(tx=>tx.put('notices',f.notice.id,bad));
  await assert.rejects(f.motor().examine(f.input,'finalize'));
 }
 await f.store.transaction(tx=>{
  tx.put('notices',f.notice.id,f.notice);
  tx.put('renewalConsents',f.scope.binding,{active:false});
 });
 await assert.rejects(f.motor().examine(f.input,'finalize'));
 assert.equal(f.writes.length,0);
});

test('cancellation after reservation fences renewal without finalizing or sending a replacement operation',async()=>{
 const f=await renewalFixture(),offer=await f.motor().examine(f.input,'finalize');
 const observed=f.provider.observe;
 let reads=0;
 f.provider.observe=async()=>{
  if(++reads===2)await f.store.transaction(tx=>tx.put('renewalVeto',f.scope.binding,{at:now}));
  return observed();
 };
 await assert.rejects(f.motor().execute(f.input,'finalize',f.signed(offer,'finalize',1)),/review/);
 assert.equal((await f.store.get('protectedRenewals',f.operation)).status,'finalize-pending');
 await assert.rejects(f.motor().recover(f.input),/uncertain/);
 assert.equal(f.writes.length,0);
});

test('cancellation during uncertain payment preserves its evidence and never starts another charge',async()=>{
 const f=await renewalFixture({losePay:true});
 const initial=await f.motor().examine(f.input,'finalize');
 await f.motor().execute(f.input,'finalize',f.signed(initial,'finalize',1));
 const pay=await f.motor().examine(f.input,'pay');
 await assert.rejects(f.motor().execute(f.input,'pay',f.signed(pay,'pay',2)),/response lost/);
 f.row.cancelled=true;
 await f.store.transaction(tx=>tx.put('renewalVeto',f.scope.binding,{at:now}));
 const receipt=await f.motor().recover(f.input);
 assert.equal(receipt.status,'paid');
 assert.equal(receipt.cancelledAtReadback,true);
 await assert.rejects(f.motor().execute(f.input,'pay',f.signed(pay,'pay',2)));
 assert.equal(f.writes.length,2);
});

test('Endive operator finalizes once with auto_advance false and pays the exact preparatory intent without paid_out_of_band',async()=>{
 const {createStripe}=require('../commercial/live/stripe.cjs');
 const f=await renewalFixture();
 const {scope}=f,wire=[];
 let state='draft';
 const line={quantity:1,pricing:{price_details:{price:scope.priceId}},
  parent:{subscription_item_details:{proration:false}},period:{start:scope.periodStart/1000,end:scope.periodEnd/1000}};
 const invoice=()=>({id:scope.invoiceId,customer:scope.customerId,livemode:true,collection_method:'charge_automatically',
  billing_reason:'subscription_cycle',parent:{subscription_details:{subscription:scope.subscriptionId}},
  lines:{has_more:false,data:[line]},status:state,amount_due:9900,amount_paid:0,currency:'mxn',auto_advance:false,
  automatically_finalizes_at:null,next_payment_attempt:null,attempted:false,attempt_count:0});
 class SDK{
  accounts={retrieve:async()=>({id:scope.accountId})};
  customers={retrieve:async()=>({id:scope.customerId,livemode:true,metadata:{aldante_binding:scope.binding}})};
  subscriptions={list:async()=>({has_more:false,data:[{id:scope.subscriptionId,customer:scope.customerId,livemode:true,
   status:'active',metadata:{aldante_binding:scope.binding},collection_method:'charge_automatically',
   pause_collection:{behavior:'keep_as_draft',resumes_at:null},cancel_at:null,cancel_at_period_end:false,
   items:{has_more:false,data:[{quantity:1,price:{livemode:true,id:scope.priceId},current_period_start:scope.periodStart/1000,
    current_period_end:scope.periodEnd/1000}]}}]})};
  invoices={
   retrieve:async()=>invoice(),list:async()=>({has_more:false,data:[invoice()]}),
   finalizeInvoice:async(...args)=>{wire.push(['finalize',...args]);state='open';},
   pay:async(...args)=>wire.push(['pay',...args])
  };
  invoicePayments={list:async()=>({has_more:false,data:state==='draft'?[]:[{livemode:true,invoice:scope.invoiceId,
   currency:'mxn',amount_requested:9900,status:'open',payment:{type:'payment_intent',payment_intent:'pi_renewal'}}]})};
  paymentIntents={retrieve:async()=>({id:'pi_renewal',livemode:true,customer:scope.customerId,amount:9900,currency:'mxn',
   status:'requires_confirmation',amount_received:0,latest_charge:null})};
 }
 const adapter=createStripe({config:{...config,priceId:scope.priceId},secretKey:'rk_live_fixture',role:'protected-renewal-operator',Stripe:SDK});
 await adapter.finalize(scope,'finalize-key');
 await assert.rejects(adapter.pay(scope,'wrong-key','pi_wrong'));
 await adapter.pay(scope,'pay-key','pi_renewal');
 assert.deepEqual(wire,[['finalize',scope.invoiceId,{auto_advance:false},{idempotencyKey:'finalize-key'}],
  ['pay',scope.invoiceId,{},{idempotencyKey:'pay-key'}]]);
});

test('active subscription with only an unpaid invoice has no Premium access after an older credit expires',async()=>{
 const s=await scenario();
 await s.service.command('A',s.checkout);
 s.provider.snapshot=async()=>({state:'paid',subscriptionId:'sub_fixture',invoiceId:'in_previous',paidUntilMs:renewalAt,renews:true});
 const original=await s.service.membership('A',true);
 assert.equal(original.plan,'premium');
 const later=createService({config,store:s.store,clock:()=>renewalAt,provider:{
  snapshot:async()=>({state:'attention',subscriptionId:'sub_fixture',paidUntilMs:0,accessCapMs:renewalAt+7*86400000,
   renewalState:'pending-evidence',renews:true})
 }});
 const next=await later.membership('A',true);
 assert.equal(next.plan,'free');
 assert.equal(next.payment.renewalState,'pending-evidence');
 const account=await s.store.get('accounts',s.binding),period=hash(JSON.stringify([s.binding,'in_previous']));
 assert.equal((await s.store.get('paidPeriodEvidence',hash(JSON.stringify([period,account.head-1])))).paidUntilMs,renewalAt);
});

async function initialFixture(commercial=false){
 const {createInitialCheckout,scopeFor,commandHash,decisionHash}=require('../commercial/live/initial-checkout.cjs');
 const store=database(),uid='first-owner',legalHash=hash('initial legal'),renewalConsentHash=hash('renewal legal');
 const firstConfig={...config,productId:'prod_fixture',oneTimePriceId:'price_once',priceId:'price_recurring',...(commercial?{mode:'live'}:{})};
 const input={id:operation,customerId:'cus_initial',legalHash,saveForRenewal:!commercial,renewalConsentHash:commercial?null:renewalConsentHash,
  fromMs:now-1000,untilMs:renewalAt,accepted:true};
 const scope=scopeFor(firstConfig,uid,input);
 const control={management:true,privateAcceptance:true,legalHash,renewalConsentHash};
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
 const acceptance={identityHash:authority.identityHash,releaseHash:authority.releaseHash,receipt:hash('acceptance')};
 await store.transaction(tx=>{
  tx.put('control','active',control);
  tx.put('acceptance','private',acceptance);
  tx.put('members',scope.binding,{enabled:true,privatePurchase:true});
 });
 const signed=(action,stateHash,command,id=1)=>{
  const value={id:String(id).padStart(32,'0'),action,stateHash,commandHash:command,identityHash:authority.identityHash,
   releaseHash:authority.releaseHash,issuedAt:now-1,expiresAt:now+1000};
  value.signature=sign(null,approvalBytes(value),privateKey).toString('base64');
  return value;
 };
 const approval=signed('initial-checkout-one-period',decisionHash(control,acceptance),commandHash(scope));
 const session={operation:scope.operation,customerId:scope.customerId,sessionId:commercial?'cs_live_initialABC123':'cs_test_initialABC123',status:'open',
  url:'https://checkout.stripe.com/fixture'};
 let writes=0;
 const provider={
  async create(){writes++;return session;},
  async observe(){return session;}
 };
 const make=(executionAccepted=true)=>createInitialCheckout({config:firstConfig,store,authority,provider,clock:()=>now,executionAccepted});
 const paid={...session,status:'paid',invoiceId:'in_initial',intentId:'pi_initial',chargeId:'ch_initial',
  paidAt:now,refunded:0,definitiveDisputeLoss:false};
 return {firstConfig,authority,store,uid,input,scope,approval,provider,make,session,paid,signed,control,writes:()=>writes,
  membership:()=>createService({config:firstConfig,store,clock:()=>now,provider:{}}).membership(uid)};
}

test('one-time checkout survives lost creation reply and missing webhook without a second purchase',async()=>{
 const f=await initialFixture();
 await f.make().prepare(f.uid,f.input,f.approval);
 await assert.rejects(f.make(false).open(f.uid,f.input),/acceptance/);
 const create=f.provider.create;
 f.provider.create=async()=>{await create();throw Error('Lost session reply.');};
 const res=await Promise.allSettled([f.make().open(f.uid,f.input),f.make().open(f.uid,f.input)]);
 assert.equal(res.every(x=>x.status==='rejected'),true);
 assert.equal(f.writes(),1);
 assert.equal(await f.store.get('initialPaidPeriods',f.scope.binding),null);
 f.provider.observe=async()=>f.paid;
 const [a,b]=await Promise.all([f.make().recover(f.uid),f.make().recover(f.uid)]);
 assert.deepEqual(a,b);
 assert.equal(a.status,'paid');
 assert.equal(a.recurrenceEnabled,false);
 assert.equal((await f.membership()).payment.paidUntilMs,renewalAt);
 await assert.rejects(f.make().prepare(f.uid,{...f.input,id:'77890000-1111-2222-3333-444444444444'},f.approval));
 assert.equal(f.writes(),1);
});

test('cancel and revocation fence a first purchase and never erase a reconciled payment',async()=>{
 const before=await initialFixture();
 await before.make().prepare(before.uid,before.input,before.approval);
 await before.make().cancel(before.uid);
 await assert.rejects(before.make().open(before.uid,before.input),/consent/);
 assert.equal(before.writes(),0);
 const after=await initialFixture();
 await after.make().prepare(after.uid,after.input,after.approval);
 await after.make().open(after.uid,after.input);
 assert.equal((await after.make().cancel(after.uid)).checkoutReconciliationRequired,true);
 after.provider.observe=async()=>after.paid;
 await after.make().recover(after.uid);
 await assert.rejects(after.make().planRecurrence(after.uid,null),/independent review/);
 assert.equal((await after.membership()).plan,'premium');
 after.provider.observe=async()=>({...after.paid,refunded:9900});
 await after.make().recover(after.uid);
 assert.equal((await after.membership()).plan,'free');
 after.provider.observe=async()=>after.paid;
 await assert.rejects(after.make().recover(after.uid),/stale/);
 const revoked=await initialFixture();
 await revoked.make().prepare(revoked.uid,revoked.input,revoked.approval);
 await revoked.store.transaction(tx=>tx.put('control','active',{...revoked.control,renewalConsentHash:hash('revoked')}));
 await assert.rejects(revoked.make().open(revoked.uid,revoked.input),/consent/);
 assert.equal(revoked.writes(),0);
});

test('post-purchase recurrence planning needs a separate signature and schedules no charge for the paid period',async()=>{
 const f=await initialFixture();
 await f.make().prepare(f.uid,f.input,f.approval);
 await f.make().open(f.uid,f.input);
 f.provider.observe=async()=>f.paid;
 await f.make().recover(f.uid);
 const state=hash(JSON.stringify([f.scope.operation,f.paid.invoiceId,renewalAt,f.scope.renewalConsentHash,0]));
 const command=hash(JSON.stringify([f.scope.binding,'individual-cycle-candidate',renewalAt,9900,'mxn']));
 await assert.rejects(f.make().planRecurrence(f.uid,f.approval));
 const signature=f.signed('plan-initial-recurrence',state,command,2);
 const plan=await f.make().planRecurrence(f.uid,signature);
 assert.deepEqual(plan,{operation:f.scope.operation,earliestCycleMs:renewalAt,status:'review-only',enabled:false});
 await assert.rejects(f.make().planRecurrence(f.uid,signature));
 assert.equal(f.writes(),1);
 assert.equal((await f.membership()).plan,'premium');
});

test('FIRST Checkout uses payment mode and off-session setup only with explicitly authorized scope',async()=>{
 const {checkoutParams,createInitialStripe}=require('../commercial/live/initial-stripe.cjs');
 const f=await initialFixture();
 const origin='https://aldante.example';
 const params=checkoutParams(f.scope,origin);
 assert.equal(params.mode,'payment');
 assert.equal(params.payment_intent_data.setup_future_usage,'off_session');
 assert.equal(params.invoice_creation.enabled,true);
 assert.deepEqual(params.allowed_payment_method_types,['card']);
 assert.equal(Object.hasOwn(params,'subscription_data'),false);
 const noSave=checkoutParams({...f.scope,saveForRenewal:false},origin);
 assert.equal(Object.hasOwn(noSave.payment_intent_data,'setup_future_usage'),false);
 assert.equal(noSave.saved_payment_method_options.payment_method_save,'disabled');
 assert.equal(Object.hasOwn(noSave,'payment_method_options'),false);
 const firstConfig={mode:'first-sandbox',accountId:f.scope.accountId,projectId:f.scope.projectId,
  productId:f.scope.productId,oneTimePriceId:f.scope.priceId,priceId:'price_recurring',origin};
 const metadata=params.metadata;
 const session={id:'cs_test_initialABC123',livemode:false,mode:'payment',customer:f.scope.customerId,currency:'mxn',
  amount_total:9900,subscription:null,client_reference_id:f.scope.operation,metadata,payment_method_types:['card'],
  status:'open',payment_status:'unpaid',consent_collection:{terms_of_service:'required'},url:f.session.url};
 let calls=0,accountId=firstConfig.accountId,unitAmount=9900,usage='off_session',attached=null,saved=[];
 class SDK{
  constructor(key,options){assert.equal(key,'rk_test_fixture');assert.equal(options.maxNetworkRetries,0);}
  accounts={retrieve:async()=>({id:accountId})};
  customers={retrieve:async()=>({id:f.scope.customerId,livemode:false,metadata:{aldante_binding:f.scope.binding}})};
  products={retrieve:async()=>({id:f.scope.productId,livemode:false,active:true})};
  prices={retrieve:async()=>({id:f.scope.priceId,product:f.scope.productId,livemode:false,active:true,currency:'mxn',
   type:'one_time',unit_amount:unitAmount,tax_behavior:'inclusive'})};
  subscriptions={list:async()=>({has_more:false,data:[]})};
  checkout={sessions:{create:async(payload,options)=>{
   assert.deepEqual(payload,params);assert.equal(options.idempotencyKey,f.scope.operation);calls++;return session;
  },retrieve:async()=>session,listLineItems:async()=>({has_more:false,data:[{quantity:1,price:{id:f.scope.priceId}}]})}};
  invoices={retrieve:async()=>({id:'in_initial',livemode:false,customer:f.scope.customerId,status:'paid',currency:'mxn',
   amount_paid:9900,parent:null,metadata,status_transitions:{paid_at:now/1000}})};
  paymentIntents={retrieve:async()=>({id:'pi_initial',livemode:false,customer:f.scope.customerId,status:'succeeded',
   amount_received:9900,currency:'mxn',metadata,setup_future_usage:usage,payment_method:'pm_fixture',latest_charge:'ch_initial'})};
  invoicePayments={list:async()=>({has_more:false,data:[{livemode:false,invoice:'in_initial',status:'paid',
   currency:'mxn',amount_paid:9900,payment:{type:'payment_intent',payment_intent:'pi_initial'}}]})};
  charges={retrieve:async()=>({id:'ch_initial',livemode:false,customer:f.scope.customerId,payment_intent:'pi_initial',
   currency:'mxn',amount:9900,paid:true,status:'succeeded',payment_method_details:{type:'card'},
   amount_refunded:0,refunded:false,disputed:false})};
  refunds={list:async()=>({has_more:false,data:[]})};
  paymentMethods={list:async params=>{
   assert.equal(params.customer,f.scope.customerId);assert.equal(params.type,'card');
   return {has_more:false,data:saved};
  },retrieve:async id=>({id,livemode:false,customer:attached,type:'card'})};
 }
 assert.throws(()=>createInitialStripe({config:firstConfig,secretKey:'rk_live_fixture',Stripe:SDK}));
 assert.throws(()=>createInitialStripe({config:{...firstConfig,accountId:'acct_1Ukyj3JZxBh02Pkh'},secretKey:'rk_test_fixture',Stripe:SDK}));
 const adapter=createInitialStripe({config:firstConfig,secretKey:'rk_test_fixture',role:'checkout',Stripe:SDK});
 accountId='acct_wrong';
 await assert.rejects(adapter.create(f.scope),/differs/);
 accountId=firstConfig.accountId;
 unitAmount=9800;
 await assert.rejects(adapter.create(f.scope),/catalog/);
 unitAmount=9900;
 await adapter.create(f.scope);
 session.consent_collection=null;
 assert.equal((await adapter.observe(f.scope,session.id)).status,'open');
 session.consent_collection={terms_of_service:'none'};
 await assert.rejects(adapter.observe(f.scope,session.id),/differs/);
 delete session.consent_collection;
 assert.equal((await adapter.observe(f.scope,session.id)).status,'open');
 Object.assign(session,{status:'complete',payment_status:'unpaid',payment_intent:'pi_pending'});
 await assert.rejects(adapter.observe(f.scope,session.id),/confirmation/);
 Object.assign(session,{payment_status:'paid',consent:{terms_of_service:'accepted'},invoice:'in_initial',payment_intent:'pi_initial'});
 session.consent={terms_of_service:null};
 await assert.rejects(adapter.observe(f.scope,session.id),/confirmation/);
 session.consent={terms_of_service:'accepted'};
 const observation=await adapter.observe(f.scope,session.id);
 assert.deepEqual([observation.status,observation.invoiceId,observation.chargeId],['paid','in_initial','ch_initial']);
 const oneTime={...f.scope,saveForRenewal:false};
 await assert.rejects(adapter.observe(oneTime,session.id),/differs/);
 usage=null;
 assert.equal((await adapter.observe(oneTime,session.id)).status,'paid');
 attached=f.scope.customerId;
 await assert.rejects(adapter.observe(oneTime,session.id),/attachment/);
 attached=null;
 saved=[{id:'pm_existing'}];
 await assert.rejects(adapter.observe(oneTime,session.id),/inventory/);
 session.amount_total=9800;
 await assert.rejects(adapter.observe(f.scope,session.id),/differs/);
 assert.equal(calls,1);
});

test('lost expiration acknowledgment preserves the original session and does not expire twice',async()=>{
 const f=await initialFixture();
 await f.make().prepare(f.uid,f.input,f.approval);
 await f.make().open(f.uid,f.input);
 await f.make().cancel(f.uid);
 const state=hash(JSON.stringify([f.scope.operation,f.session.sessionId,'open',true]));
 const command=hash(JSON.stringify([f.scope.binding,f.scope.customerId,f.session.sessionId,'expire-open']));
 const approval=f.signed('expire-initial-checkout',state,command,2);
 let expirations=0;
 f.provider.expire=async(_,sessionId,key)=>{
  assert.equal(sessionId,f.session.sessionId);
  assert.equal(key,f.scope.operation+'_expire');
  expirations++;
  throw Error('Lost expiration acknowledgment.');
 };
 await assert.rejects(f.make().expireCanceledSession(f.uid,approval),/Lost expiration/);
 await assert.rejects(f.make().expireCanceledSession(f.uid,approval),/reconciliation/);
 f.provider.observe=async()=>({...f.session,status:'expired'});
 assert.equal((await f.make().recover(f.uid)).status,'expired');
 assert.equal(expirations,1);
 assert.equal(await f.store.get('pending',f.scope.binding),null);
});


test('commercial one-time purchase is authorized separately and recovers without another POST',async()=>{
 const {commercialPurchase}=require('../commercial/live/commercial-purchase.cjs');
 const f=await initialFixture(true);
 const make=executionAccepted=>commercialPurchase({config:f.firstConfig,authority:f.authority,
  store:f.store,provider:f.provider,clock:()=>now,executionAccepted});
 await make(false).prepare(f.uid,f.input,f.approval);
 assert.equal((await make(false).command(f.uid,'initial-status',{})).checkout,false);
 await assert.rejects(make(false).command(f.uid,'initial-open',f.input),/acceptance/);
 assert.equal((await make(true).command(f.uid,'initial-status',{})).approvedId,f.input.id);
 assert.equal((await make(true).command('other','initial-status',{})).approvedId,null);
 await assert.rejects(make(true).command('other','initial-open',f.input));
 await assert.rejects(make(true).command(f.uid,'initial-open',{...f.input,accepted:false}));
 const create=f.provider.create;
 f.provider.create=async()=>{await create();throw Error('Lost response.');};
 await Promise.all([1,2].map(()=>assert.rejects(make(true).command(f.uid,'initial-open',f.input))));
 assert.equal(f.writes(),1);
 assert.equal((await f.membership()).plan,'free');
 f.provider.observe=async()=>({...f.paid,sessionId:'cs_test_invalidMode99'});
 await assert.rejects(make(true).command(f.uid,'initial-recover',{}),/unverified/);
 f.provider.observe=async()=>f.paid;
 assert.deepEqual(await make(true).command(f.uid,'initial-recover',{}),{status:'paid'});
 assert.deepEqual(await make(true).command(f.uid,'initial-recover',{}),{status:'paid'});
 assert.equal((await f.membership()).plan,'premium');
 await assert.rejects(make(true).command(f.uid,'initial-cancel',{}));
 await make(true).command(f.uid,'initial-cancel',{accepted:true});
 assert.equal((await f.membership()).payment.renewalState,'not-scheduled');
 await assert.rejects(make(true).prepare(f.uid,f.input,f.approval));
 assert.equal(f.writes(),1);
});

test('a signed private policy allows scoped orders without per-order operator signatures',async()=>{
 const f=await initialFixture(true);
 const purchase=f.make();
 const {legalHash}=f.input;
 const policy={priceId:f.firstConfig.oneTimePriceId,legalHash,amount:9900,currency:'mxn',
  expiresAt:now+3600000,periodRule:'paid-at-civil-month-proposal'};
 const command=hash(JSON.stringify([f.firstConfig.projectId,f.firstConfig.accountId,policy.priceId,
  legalHash,9900,'mxn',policy.expiresAt,policy.periodRule]));
 const approval=f.signed('authorize-autonomous-one-period',hash('null'),command);
 await assert.rejects(purchase.approveOrderPolicy({...policy,amount:1},approval));
 await purchase.approveOrderPolicy(policy,approval);
 await assert.rejects(purchase.approveOrderPolicy(policy,approval));
 await f.store.transaction(tx=>{
  tx.put('initialCustomers',f.scope.binding,{customerId:f.scope.customerId});
  tx.put('initialCustomerIndex',f.scope.customerId,{binding:f.scope.binding});
 });
 await assert.rejects(purchase.prepareFromPolicy('other',f.input));
 await assert.rejects(purchase.prepareFromPolicy(f.uid,{...f.input,accepted:false}));
 const first={id:f.input.id,accepted:true,legalHash};
 const other={...first,id:'77890000-1111-2222-3333-444444444444'};
 const result=await Promise.allSettled([purchase.prepareFromPolicy(f.uid,first),purchase.prepareFromPolicy(f.uid,other)]);
 assert.equal(result.filter(row=>row.status==='fulfilled').length,1);
 assert.equal(await purchase.prepareFromPolicy(f.uid,first),f.scope.operation);
 await f.store.transaction(tx=>tx.put('control','active',{...f.control,management:false}));
 await assert.rejects(purchase.open(f.uid,first));
 assert.equal(f.writes(),0);
});

test('commercial webhook retry preserves early events and only grants through a canonical read',async()=>{
 const {commercialPurchase}=require('../commercial/live/commercial-purchase.cjs');
 const {purchaseEvents}=require('../commercial/live/purchase-events.cjs');
 const f=await initialFixture(true);
 const purchase=commercialPurchase({config:f.firstConfig,authority:f.authority,store:f.store,
  provider:f.provider,clock:()=>now,executionAccepted:true});
 const event={id:'evt_fixture',livemode:true,account:f.firstConfig.accountId,api_version:'2026-11-18.endive',
  type:'checkout.session.completed',data:{object:{id:f.paid.sessionId,livemode:true,customer:f.scope.customerId,
   metadata:{aldante_initial:f.scope.operation}}}};
 const raw=Buffer.from(JSON.stringify(event));
 const eventHandler=purchaseEvents({store:f.store,config:f.firstConfig,purchase,clock:()=>now});
 await purchase.prepare(f.uid,f.input,f.approval);
 await f.store.transaction(tx=>tx.put('control','active',{...f.control,webhooks:true}));
 await assert.rejects(eventHandler({...event,account:'acct_wrong'},raw),/scope/);
 await assert.rejects(eventHandler(event,raw),/reconcile/);
 assert.equal((await f.membership()).plan,'free');
 await purchase.command(f.uid,'initial-open',f.input);
 f.provider.observe=async()=>f.paid;
 assert.deepEqual(await Promise.all([eventHandler(event,raw),eventHandler(event,raw)]),[true,true]);
 assert.equal((await f.membership()).plan,'premium');
 assert.equal((await f.store.get('entitlementLedger',f.scope.binding)).revision,1);
 await assert.rejects(eventHandler(event,Buffer.concat([raw,Buffer.from(' ')])),/Conflicting/);
 f.provider.observe=async()=>({...f.paid,refunded:9900});
 const refund={...event,id:'evt_refund',type:'refund.updated',data:{object:{livemode:true,charge:f.paid.chargeId}}};
 assert.equal(await eventHandler(refund,Buffer.from(JSON.stringify(refund))),true);
 assert.equal((await f.membership()).plan,'free');
 assert.equal((await f.store.get('entitlementLedger',f.scope.binding)).revision,2);
 assert.equal(f.writes(),1);
});

test('uncertain Customer creation is fenced and can be recovered only for its original binding',async()=>{
 const {purchaseCustomers}=require('../commercial/live/purchase-customer.cjs');
 const f=await initialFixture(true);
 await f.store.transaction(tx=>tx.put('initialOrderPolicy','active',{enabled:true,expiresAt:now+1000}));
 let creates=0;
 const provider={
  async create(){creates++;throw Error('Lost Customer reply.');},
  async verify(id,binding){return id===f.scope.customerId&&binding===f.scope.binding?id:null;}
 };
 const customer=purchaseCustomers({config:f.firstConfig,store:f.store,provider,executionAccepted:true,clock:()=>now});
 await Promise.all([1,2].map(()=>assert.rejects(customer.prepare(f.uid))));
 assert.equal(creates,1);
 await assert.rejects(customer.recover('wrong',f.scope.customerId));
 await assert.rejects(customer.recover(f.uid,'cus_other'));
 assert.equal(await customer.recover(f.uid,f.scope.customerId),f.scope.customerId);
 assert.equal(await customer.prepare(f.uid),f.scope.customerId);
 assert.equal(creates,1);
});

test('successive individual months extend a live period and late refunds never erase independent periods',async()=>{
 const {createInitialCheckout}=require('../commercial/live/initial-checkout.cjs');
 const {effectivePeriod}=require('../commercial/live/entitlement.cjs');
 const {proposedPaidPeriod}=require('../commercial/live/paid-period.cjs');
 const f=await initialFixture(true),seen=new Map();
 let at=now,writes=0;
 const provider={
  async create(scope){
   const suffix=String(++writes).padStart(3,'0'),sessionId='cs_live_fixture'+suffix;
   const identity={operation:scope.operation,customerId:scope.customerId,sessionId};
   seen.set(scope.operation,{...identity,status:'paid',invoiceId:'in_fixture'+suffix,invoicePaymentId:'inpay_fixture'+suffix,
    intentId:'pi_fixture'+suffix,chargeId:'ch_fixture'+suffix,paidAt:at,refunded:0,definitiveDisputeLoss:false});
   if(writes===2)throw Error('Lost response.');
   return {...identity,status:'open',url:'https://checkout.stripe.com/fixture'};
  },
  async observe(scope){return seen.get(scope.operation);}
 };
 const make=()=>createInitialCheckout({config:f.firstConfig,authority:f.authority,store:f.store,
  provider,executionAccepted:true,clock:()=>at});
 await f.store.transaction(tx=>{
  tx.put('initialCustomers',f.scope.binding,{customerId:f.scope.customerId});
  tx.put('initialCustomerIndex',f.scope.customerId,{binding:f.scope.binding});
 });
 const policy={enabled:true,receipt:hash('policy'),identityHash:f.authority.identityHash,releaseHash:f.authority.releaseHash,
  legalHash:f.input.legalHash,priceId:f.firstConfig.oneTimePriceId,amount:9900,currency:'mxn',
  expiresAt:now+3600000,periodRule:'paid-at-civil-month-v1'};
 await f.store.transaction(tx=>tx.put('initialOrderPolicy','active',policy));
 const first=await make().prepareFromPolicy(f.uid,f.input);
 await make().open(f.uid,f.input);
 await make().recover(f.uid);
 const firstEnd=proposedPaidPeriod(at).untilMs;
 assert.equal((await make().status(f.uid)).preview.fromMs,firstEnd);
 at+=10000;
 const next={...f.input,id:'77890000-1111-2222-3333-444444444444'};
 const second=await make().prepareFromPolicy(f.uid,next);
 await assert.rejects(make().open(f.uid,next),/Lost response/);
 await assert.rejects(make().open(f.uid,next),/reconciliation/);
 await assert.rejects(make().prepareFromPolicy(f.uid,{...next,id:'88880000-1111-2222-3333-444444444444'}));
 await Promise.all([make().recover(f.uid),make().recover(f.uid)]);
 const secondEnd=proposedPaidPeriod(at,firstEnd).untilMs;
 let ledger=await f.store.get('entitlementLedger',f.scope.binding);
 assert.deepEqual(effectivePeriod(ledger.intervals,at),{fromMs:now,untilMs:secondEnd});
 seen.set(first,{...seen.get(first),refunded:9900});
 await make().recover(f.uid,first);
 await assert.rejects(make().recover('not-owner',first));
 ledger=await f.store.get('entitlementLedger',f.scope.binding);
 assert.equal(effectivePeriod(ledger.intervals,at),null);
 assert.deepEqual(effectivePeriod(ledger.intervals,firstEnd),{fromMs:firstEnd,untilMs:secondEnd});
 assert.deepEqual((await make().status(f.uid)).history.map(row=>row.refundedMinor),[0,9900]);
 assert.equal((await f.store.get('initialArchivedPeriods',first)).invoicePaymentId,'inpay_fixture001');
 assert.equal((await f.store.get('initialPaidPeriods',f.scope.binding)).operation,second);
 assert.equal(writes,2);
 await assert.rejects(make().prepareFromPolicy(f.uid,f.input));
 at=secondEnd+1000;
 await f.store.transaction(tx=>tx.put('initialOrderPolicy','active',{...policy,expiresAt:at+3600000}));
 const third={...next,id:'88880000-1111-2222-3333-444444444444'};
 const thirdOrder=await make().prepareFromPolicy(f.uid,third);
 await make().open(f.uid,third);
 await make().recover(f.uid);
 assert.equal((await f.store.get('initialPaidPeriods',f.scope.binding)).fromMs,at);
 assert.equal((await f.store.get('initialPaidPeriods',f.scope.binding)).operation,thirdOrder);
});

test('individual order requires a verified Mexican subject and holds a paid out-of-market operation for review',async()=>{
 const f=await initialFixture(true);
 const {createInitialCheckout}=require('../commercial/live/initial-checkout.cjs');
 const candidate=createInitialCheckout({config:{...f.firstConfig,model:'individual-mx-v1'},store:f.store,
  provider:f.provider,authority:f.authority,clock:()=>now,executionAccepted:true});
 await f.store.transaction(tx=>{
  tx.put('initialCustomers',f.scope.binding,{customerId:f.scope.customerId});
  tx.put('initialCustomerIndex',f.scope.customerId,{binding:f.scope.binding});
  tx.put('initialOrderPolicy','active',{enabled:true,periodRule:'paid-at-civil-month-v1',receipt:hash('policy'),
   legalHash:f.input.legalHash,identityHash:f.authority.identityHash,releaseHash:f.authority.releaseHash,
   expiresAt:now+3600000,priceId:f.scope.priceId,amount:9900,currency:'mxn'});
 });
 await assert.rejects(candidate.prepareFromPolicy(f.uid,{...f.input,country:'MX'}));
 assert.equal(f.writes(),0);
 await f.store.transaction(tx=>tx.put('billingMarket',f.scope.binding,{country:'MX',evidenceHash:hash('private verification'),
  verifiedAt:now-1,validUntilMs:now+1000}));
 await candidate.prepareFromPolicy(f.uid,f.input);
 await candidate.open(f.uid,f.input);
 f.provider.observe=async()=>({...f.paid,invoicePaymentId:'inpay_fixture',billingCountry:'review'});
 assert.equal((await candidate.recover(f.uid)).status,'review');
 assert.equal(await f.store.get('entitlementLedger',f.scope.binding),null);
 const fiscal=await f.store.get('fiscalPayments',f.scope.operation);
 assert.equal(fiscal.grossMinor,9900);
 assert.equal(fiscal.billingCountry,null);
 assert.equal(fiscal.invoicePaymentId,'inpay_fixture');
 assert.equal((await candidate.recover(f.uid)).status,'review');
 await assert.rejects(candidate.prepareFromPolicy(f.uid,{...f.input,id:'99890000-1111-2222-3333-444444444444'}));
 assert.equal(f.writes(),1);
});
