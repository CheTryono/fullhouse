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
const {dispatch,recordDelivery,holdRenewal}=require('../commercial/live/worker.cjs');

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
  tx.put('control','active',{management:true,checkout:true,webhooks:true,legalHash,renewalGateVerified:true});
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
 await s.store.transaction(tx=>tx.put('control','active',{checkout:true,legalHash:s.checkout.legalHash,renewalGateVerified:true}));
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
 const input={store:s.store,provider:s.provider,clock:()=>now+86400000,binding:s.binding,customerId:s.customerId,renewalAt,cutoff:now+86400000};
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
   return {livemode:true,id:'cs_fixture',status:'open',customer:input.customer,payment_method_types:['card'],url:'https://checkout.stripe.com/simulated'};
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
