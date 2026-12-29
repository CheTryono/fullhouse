'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {randomUUID,generateKeyPairSync,sign}=require('node:crypto');
const {AsyncLocalStorage}=require('node:async_hooks');
const {createRequire}=require('node:module');
const path=require('node:path');
const {createService,firestoreStore}=require('../../commercial/live/service.cjs');
const {DEFAULTS}=require('../../commercial/live/policy.cjs');
const {approvalBytes}=require('../../commercial/live/approval.cjs');
const {stripeBinding}=require('../../commercial/live/stripe.cjs');
const {dispatch,recordDelivery,enqueue,runDue}=require('../../commercial/live/worker.cjs');
const {hash}=require('../../remote/contract.cjs');
const requireAdmin=createRequire(path.join(__dirname,'../../remote/package.json'));
const {initializeApp,deleteApp}=requireAdmin('firebase-admin/app');
const {getFirestore}=requireAdmin('firebase-admin/firestore');

if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('A loopback Firestore emulator is mandatory.');

test('Firestore transaction contention preserves revisions and fences receipts',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'});
 try{
  const store=firestoreStore(getFirestore(app)),id=randomUUID();
  await store.transaction(tx=>tx.put('test',id,{revision:0}));
  const seen=await store.get('test',id);
  const cas=receipt=>store.transaction(async tx=>{
   const current=await tx.get('test',id);
   const previous=await tx.get('testReceipts',receipt);
   if(previous)return previous;
   if(current.revision!==seen.revision)return null;
   const next={revision:current.revision+1};
   tx.put('test',id,next);
   tx.put('testReceipts',receipt,next);
   return next;
  });
  const a=randomUUID(),b=randomUUID();
  const results=await Promise.all([cas(a),cas(b)]);
  assert.equal(results.filter(Boolean).length,1);
  assert.deepEqual(await cas(results[0]?a:b),{revision:1});
  await Promise.all(Array.from({length:4},()=>store.transaction(async tx=>{
   const row=await tx.get('test',id);
   tx.put('test',id,{revision:row.revision+1});
  })));
  assert.deepEqual(await store.get('test',id),{revision:5});
  await store.transaction(tx=>tx.put('test',id,null));
  assert.equal(await store.get('test',id),null);
 }finally{
  await deleteApp(app);
 }
});

test('financial receipts, recovery, signed acceptance and delivery contend on real Firestore',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 try{
  const clock=()=>Date.UTC(2027,0,1,7);
  const firebase=firestoreStore(getFirestore(app));
  const context=new AsyncLocalStorage();
  const store={...firebase,transaction:fn=>firebase.transaction(tx=>context.run(true,()=>fn(tx)))};
  const uid=randomUUID();
  const config={projectId:'demo-aldante-live',accountId:'acct_emulator'};
  const binding=stripeBinding(config,uid),customerId='cus_'+binding.slice(0,20);
  const legalHash=hash('legal');
  let posts=0,stops=0;
  const outside=()=>assert.equal(context.getStore(),undefined,'Provider call inside a retriable transaction');
  const provider={
   createCustomer:async()=>{outside();return customerId;},
   checkout:async()=>{outside();posts++;throw Error('Synthetic lost response');},
   checkoutEvidence:async(customer,scope)=>{outside();assert.equal(customer,customerId);assert.equal(scope,binding);return {status:'expired-unpaid',id:'cs_fixture'};},
   stopRenewal:async()=>{outside();stops++;},
   snapshot:async()=>{outside();return {state:'paid',paidUntilMs:clock()+86400000,renews:false};}
  };
  const service=createService({config,store,provider,clock});
  await store.transaction(tx=>{
   tx.put('control','active',{checkout:true,publicOpening:true,renewalGateVerified:true,legalHash,admissions:false,cancelRenewal:true});
   tx.put('members',binding,{enabled:true});
  });
  const checkout={id:randomUUID(),action:'checkout',legalHash,accepted:true};
  const attempts=await Promise.allSettled([service.command(uid,checkout),service.command(uid,checkout)]);
  assert.equal(attempts.filter(row=>row.status==='rejected').length,2);
  assert.equal(posts,1);
  await assert.rejects(service.command(uid,{...checkout,id:randomUUID()}),/reconciliation/);
  const result=await service.command(uid,{action:'cancel-renewal',id:randomUUID(),accepted:true});
  assert.equal(result.renews,false);
  assert.equal(stops,1);
  await assert.rejects(service.command(uid,{...checkout,id:randomUUID()}),/reconciliation/);
  const recoveries=await Promise.all([service.recoverCheckout(uid,checkout.id),service.recoverCheckout(uid,checkout.id)]);
  assert.deepEqual(recoveries,[{status:'expired-unpaid',id:'cs_fixture'},{status:'expired-unpaid',id:'cs_fixture'}]);
  assert.equal(await store.get('pending',binding),null);
  const event={id:'evt_'+binding.slice(0,20),livemode:true,data:{object:{customer:customerId,livemode:true}}};
  const payload=Buffer.from(JSON.stringify(event));
  await store.transaction(async tx=>{
   const current=await tx.get('control','active');
   tx.put('control','active',{...current,webhooks:true});
  });
  const before=await store.get('accounts',binding);
  await Promise.all([service.event(event,payload),service.event(event,payload)]);
  assert.equal((await store.get('accounts',binding)).head,before.head+1);
  await assert.rejects(service.event(event,Buffer.concat([payload,Buffer.from(' ')])),/Conflicting/);

  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const trustedKey=publicKey.export({type:'spki',format:'pem'});
  const action='privateAcceptance',identityHash=hash(binding),releaseHash=hash('release');
  // Set an exact pre-state. Public opening remains false for the acceptance.
  await store.transaction(tx=>tx.put('control','active',{management:true,webhooks:true}));
  const flags={...DEFAULTS,management:true,webhooks:true,privateAcceptance:true};
  const names=['legal','fiscal','privacySupport','renewalDelivery','cancellationRefunds','operationalAcceptance'];
  const evidence=Object.fromEntries(names.filter(k=>!['renewalDelivery','operationalAcceptance'].includes(k)).map(k=>[k,hash(k)]));
  const stateHash=hash(JSON.stringify(await store.get('control','active')));
  const commandHash=hash(JSON.stringify(['aldante-live-v1',action,identityHash,releaseHash,stateHash,Object.values(flags).slice(1),names.map(k=>evidence[k])]));
  const signed={action,identityHash,releaseHash,stateHash,commandHash,id:randomUUID().replaceAll('-',''),issuedAt:clock()-1,expiresAt:clock()+1000};
  signed.signature=sign(null,approvalBytes(signed),privateKey).toString('base64');
  const authorization={action,identityHash,releaseHash,stateHash,flags,evidence,approvals:{[action]:commandHash}};
  const uses=await Promise.allSettled([service.commitApproval(signed,authorization,trustedKey),service.commitApproval(signed,authorization,trustedKey)]);
  assert.equal(uses.filter(row=>row.status==='fulfilled').length,1);
  assert.equal((await store.get('acceptance','private')).releaseHash,releaseHash);
  assert.notEqual((await store.get('control','active')).publicOpening,true);

  const row=await service.notice(uid,clock()+7*86400000);
  const job=await enqueue({store,noticeId:row.id,kind:'send',dueAt:clock()});
  let mails=0;
  const proof={providerId:'message-'+binding,status:'delivered',deliveredAt:clock()};
  const receive=()=>recordDelivery({store,providerEvidence:proof,verify:async value=>{outside();return value;},clock});
  const execute=()=>dispatch({store,noticeId:row.id,clock,recipient:'test@example.test',render:()=>({}),
   mail:{send:async()=>{outside();mails++;await receive();return {status:'accepted',id:proof.providerId};}}});
  await Promise.all([runDue({store,clock,execute}),runDue({store,clock,execute})]);
  assert.equal(mails,1);
  assert.equal((await store.get('jobs',job)).state,'complete');
  assert.equal((await receive()).state,'delivered');
 }finally{
  await deleteApp(app);
 }
});

test('settlement recovery and manual renewal review reserve each result once',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 try{
  const store=firestoreStore(getFirestore(app));
  const now=Date.UTC(2027,0,8,7),clock=()=>now;
  const uid=randomUUID(),id=randomUUID().replaceAll('-','');
  const config={projectId:'demo-aldante-live',accountId:'acct_emulator'};
  const binding=stripeBinding(config,uid),customerId='cus_'+binding.slice(0,20);
  const key=hash(JSON.stringify(['settlement-v1',binding,id]));
  const provider={
   settlementEvidence:async input=>{
    assert.equal(input.key,key);
    return {status:'succeeded',refundId:'re_fixture',amount:9900};
   },
   snapshot:async()=>({state:'refunded',paidUntilMs:0,renews:false})
  };
  const service=createService({config,store,provider,clock});
  await store.transaction(tx=>{
   tx.put('accounts',binding,{customerId,head:0,payment:null});
   tx.put('settlements',key,{customerId,action:'refund',amount:9900,target:'in_fixture',commandHash:hash('settlement'),status:'pending'});
   tx.put('pending',binding,{key});
  });
  const receipts=await Promise.all([service.recoverSettlement(uid,id),service.recoverSettlement(uid,id)]);
  assert.deepEqual(receipts[0],receipts[1]);
  assert.equal((await store.get('accounts',binding)).head,1);
  assert.equal(await store.get('pending',binding),null);

  const {claimRelease,verifyPreventiveState}=require('../../commercial/live/collection.cjs');
  const {noticeId}=require('../../commercial/live/renewal.cjs');
  const scope={customerId,invoiceId:'in_fixture',renewalAt:now};
  const observed={...scope,livemode:true,collectionMethod:'send_invoice',status:'draft',autoAdvance:false,
   paymentIntent:null,attempted:false,attemptCount:0,amountDue:9900,currency:'mxn'};
  const notice=noticeId(binding,now),delivery=now-7*86400000;
  await store.transaction(tx=>tx.put('notices',notice,{state:'delivered',delivery:'before-review-threshold',renewalAt:now,deliveredAt:delivery,revision:2}));
  const operation=hash(JSON.stringify(['aldante-collection-v1',binding,scope.invoiceId,now]));
  const invoiceHash=verifyPreventiveState(observed,scope);
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
  const approval={id:randomUUID().replaceAll('-',''),action:'release-renewal-invoice',...authority,
   stateHash:hash(JSON.stringify([notice,2,delivery,invoiceHash])),
   commandHash:hash(JSON.stringify([operation,invoiceHash,5])),issuedAt:now-1,expiresAt:now+1000};
  approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
  const options={...scope,store,clock,binding,observed,authority,approval};
  const outcomes=await Promise.allSettled([claimRelease(options),claimRelease(options)]);
  assert.equal(outcomes.filter(result=>result.status==='fulfilled').length,1);
  assert.equal((await store.get('collection',operation)).status,'reserved-for-review');
 }finally{
  await deleteApp(app);
 }
});

test('private first purchase and the retry queue have one Firestore claim under contention',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 try{
  const {privatePurchase}=require('../../commercial/live/first-purchase.cjs');
  const {enqueueConfirmedRetry}=require('../../commercial/live/scheduler.cjs');
  const store=firestoreStore(getFirestore(app)),uid=randomUUID(),id=randomUUID();
  const now=Date.UTC(2027,0,1,7),clock=()=>now;
  const config={projectId:'demo-aldante-live',accountId:'acct_emulator'};
  const binding=stripeBinding(config,uid),legalHash=hash('legal'),receipt=hash(uid);
  const controls={privateAcceptance:true,checkout:false,admissions:false,publicOpening:false,legalHash};
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
  await store.transaction(tx=>{
   tx.put('control','active',controls);
   tx.put('members',binding,{enabled:true,privatePurchase:true});
   tx.put('acceptance','private',{identityHash:authority.identityHash,releaseHash:authority.releaseHash,receipt});
  });
  const operation=hash(JSON.stringify(['private-purchase-v1',binding,id]));
  const approval={id:randomUUID().replaceAll('-',''),action:'private-first-purchase',...authority,
   stateHash:hash(JSON.stringify([await store.get('control','active'),receipt,binding])),
   commandHash:hash(JSON.stringify([operation,binding,legalHash,9900,'mxn'])),issuedAt:now-1,expiresAt:now+1000};
  approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
  let calls=0;
  const cap=privatePurchase({store,config,authority,clock,provider:{firstPurchase:async request=>{
   calls++;
   return {scope:request.binding,operation:request.operation};
  }}});
  await cap.prepare(uid,{id,legalHash},approval);
  const results=await Promise.allSettled([cap.run(uid,{id,legalHash,accepted:true}),cap.run(uid,{id,legalHash,accepted:true})]);
  assert.equal(calls,1);
  assert.ok(results.some(row=>row.status==='fulfilled'));
  assert.equal((await store.get('control','active')).admissions,false);
  const service=createService({config,store,provider:{},clock});
  const notice=await service.notice(uid,now+7*86400000);
  const failed=await dispatch({store,noticeId:notice.id,clock,recipient:'test@example.test',render:()=>({}),mail:{send:async()=>({status:'transient'})}});
  const args={store,noticeId:notice.id,revision:failed.revision,dueAt:now+60000};
  const jobs=await Promise.all([enqueueConfirmedRetry(args),enqueueConfirmedRetry(args)]);
  assert.equal(jobs[0],jobs[1]);
  assert.equal((await store.get('jobs',jobs[0])).expectedRevision,failed.revision);
 }finally{
  await deleteApp(app);
 }
});

test('protected renewal has a single durable finalization reservation and read-only recovery',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 try{
  const {createRenewalMotor,scopeFor}=require('../../commercial/live/protected-renewal.cjs');
  const {schedule,transition}=require('../../commercial/live/renewal.cjs');
  const store=firestoreStore(getFirestore(app)),uid=randomUUID();
  const now=Date.UTC(2027,0,8,7),clock=()=>now,deliveredAt=now-7*86400000;
  const config={projectId:'demo-aldante-live',accountId:'acct_emulator',priceId:'price_fixture'};
  const input={uid,customerId:'cus_renewal',subscriptionId:'sub_renewal',invoiceId:'in_renewal',periodStart:now,periodEnd:now+30*86400000};
  const scope=scopeFor(config,input),legalHash=hash('terms');
  let notice=schedule(scope.binding,now,deliveredAt);
  notice=transition(notice,{type:'begin',at:deliveredAt,attempt:0,expectedRevision:0});
  notice=transition(notice,{type:'delivered',at:deliveredAt,attempt:1,expectedRevision:1,deliveredAt});
  await store.transaction(tx=>{
   tx.put('control','active',{protectedRenewals:true,legalHash});
   tx.put('accounts',scope.binding,{customerId:scope.customerId});
   tx.put('renewalConsents',scope.binding,{active:true,legalHash,priceId:scope.priceId,subscriptionId:scope.subscriptionId,acceptedAt:deliveredAt-1});
   tx.put('notices',notice.id,notice);
  });
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
  let effects=0;
  const remote={...scope,status:'draft',protected:true,cancelled:false,amount:9900,currency:'mxn',
   autoAdvance:false,scheduledAt:null,nextAttemptAt:null,attempted:false,attemptCount:0,intent:null};
  const provider={
   observe:async()=>structuredClone(remote),
   finalize:async()=>{
    effects++;
    remote.status='open';
    remote.intent={id:'pi_fixture',status:'requires_confirmation',received:0,charge:null};
    throw Error('Lost response.');
   }
  };
  const start=()=>createRenewalMotor({config,store,authority,clock,provider,executionAccepted:true});
  const plan=await start().examine(input,'finalize');
  const approval={id:randomUUID().replaceAll('-',''),action:'protected-renewal-finalize',identityHash:authority.identityHash,
   releaseHash:authority.releaseHash,commandHash:plan.commandHash,stateHash:plan.stateHash,issuedAt:now-1,expiresAt:now+1000};
  approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
  const results=await Promise.allSettled([start().execute(input,'finalize',approval),start().execute(input,'finalize',approval)]);
  assert.equal(results.every(result=>result.status==='rejected'),true);
  assert.equal(effects,1);
  const [first,second]=await Promise.all([start().recover(input),start().recover(input)]);
  assert.deepEqual(first,second);
  assert.deepEqual([first.status,first.intent,first.charge],['prepared','pi_fixture',null]);
  assert.equal(effects,1);
 }finally{await deleteApp(app);}
});

for(const commercial of [false,true])test((commercial?'Commercial':'First')+
 ' Checkout recovers one paid period without creating a subscription or replaying the write',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 try{
  const {createInitialCheckout,scopeFor,commandHash,decisionHash}=require('../../commercial/live/initial-checkout.cjs');
  const now=Date.UTC(2027,0,1,7),clock=()=>now;
  const uid=randomUUID(),store=firestoreStore(getFirestore(app));
  const config={projectId:'demo-aldante-live',accountId:'acct_emulator',productId:'prod_fixture',
   oneTimePriceId:'price_once',priceId:'price_recurring',...(commercial?{mode:'live'}:{})};
  const legalHash=hash('legal');
  const input={id:randomUUID(),customerId:'cus_initial',legalHash,saveForRenewal:false,
   accepted:true,fromMs:now-1000,untilMs:now+30*86400000};
  const scope=scopeFor(config,uid,input);
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const authority={trustedKey:publicKey.export({type:'spki',format:'pem'}),identityHash:hash('i'),releaseHash:hash('r')};
  const acceptance={identityHash:authority.identityHash,releaseHash:authority.releaseHash,receipt:hash(uid)};
  const control={privateAcceptance:true,management:true,legalHash};
  await store.transaction(tx=>{
   tx.put('control','active',control);
   tx.put('acceptance','private',acceptance);
   tx.put('members',scope.binding,{enabled:true,privatePurchase:true});
  });
  const approval={action:'initial-checkout-one-period',id:randomUUID().replaceAll('-',''),identityHash:authority.identityHash,
   releaseHash:authority.releaseHash,stateHash:decisionHash(control,acceptance),commandHash:commandHash(scope),
   issuedAt:now-1,expiresAt:now+1000};
  approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
  let effects=0;
  const provider={
   create:async()=>{effects++;throw Error('Lost checkout response.');},
   observe:async()=>({operation:scope.operation,customerId:scope.customerId,sessionId:commercial?'cs_live_fixtureABC123':'cs_test_fixtureABC123',status:'paid',
    invoiceId:'in_fixture',intentId:'pi_fixture',chargeId:'ch_fixture',paidAt:now,refunded:0,definitiveDisputeLoss:false})
  };
  const make=()=>{
   const options={config,store,provider,authority,clock,executionAccepted:true};
   if(!commercial)return createInitialCheckout(options);
   const {commercialPurchase}=require('../../commercial/live/commercial-purchase.cjs');
   const purchase=commercialPurchase(options);
   return {prepare:purchase.prepare,open:(uid,input)=>purchase.command(uid,'initial-open',input),
    recover:uid=>purchase.command(uid,'initial-recover',{})};
  };
  await make().prepare(uid,input,approval);
  const attempted=await Promise.allSettled([make().open(uid,input),make().open(uid,input)]);
  assert.equal(attempted.every(item=>item.status==='rejected'),true);
  assert.equal(effects,1);
  const [a,b]=await Promise.all([make().recover(uid),make().recover(uid)]);
  assert.deepEqual(a,b);
  assert.equal((await store.get('initialPaidPeriods',scope.binding)).untilMs,input.untilMs);
  assert.equal(await store.get('initialRecurrencePlans',scope.binding),null);
  assert.equal(await store.get('pending',scope.binding),null);
  assert.equal(effects,1);
 }finally{await deleteApp(app);}
});

test('FIRST-01 executor uses the original random Customer binding for paid access and cancellation in Firestore',async()=>{
 const {exercise}=require('../aldante-first01.test.cjs');
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 // Separate emulator database for the runner, whose trial-wide guard must
 // start empty. The outer file already requires loopback.
 const db=getFirestore(app,'first01-'+randomUUID());
 try{await exercise(firestoreStore(db));}
 finally{await db.terminate();await deleteApp(app);}
});

test('FIRST-01 Endive rejection migrates the original reservation once in Firestore',async()=>{
 const {exerciseRepair}=require('../aldante-first01.test.cjs');
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 const db=getFirestore(app,'first01-repair-'+randomUUID());
 try{await exerciseRepair(firestoreStore(db));}
 finally{await db.terminate();await deleteApp(app);}
});

test('FIRST-01 continues a paid migrated run, observes and retires without writing to Stripe',async()=>{
 const {exerciseContinuation}=require('../aldante-first01.test.cjs');
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 const db=getFirestore(app,'first01-continue-'+randomUUID());
 try{await exerciseContinuation(firestoreStore(db));}
 finally{await db.terminate();await deleteApp(app);}
});

test('signed financial evidence converges in a separate data store, rejecting stale revisions and preserving historical rights',async()=>{
 const {publishEntitlement,dataEntitlements}=require('../../commercial/live/entitlement.cjs');
 const {stripeBinding}=require('../../commercial/live/stripe.cjs');
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 const finance=getFirestore(app,'entitlement-finance-'+randomUUID());
 const data=getFirestore(app,'entitlement-data-'+randomUUID());
 try{
  const store=firestoreStore(finance),uid=randomUUID(),dataUid=randomUUID();
  const config={mode:'live',projectId:'aldante-finance',accountId:'acct_fixture'};
  const scope={financeProject:config.projectId,dataProject:'aldante-data',release:hash('fixture release')};
  const binding=stripeBinding(config,uid),{privateKey,publicKey}=generateKeyPairSync('ed25519');
  const bridge=dataEntitlements({db:data,scope,trustedKey:publicKey.export({type:'spki',format:'pem'})});
  const grant=revision=>revision===1?{revision,fromMs:100,untilMs:200,active:true}:
   {revision,intervals:[{fromMs:100,untilMs:200,active:false},{fromMs:250,untilMs:350,active:true}]};
  await store.transaction(tx=>{
   tx.put('entitlementLinks',binding,{dataProject:scope.dataProject,release:scope.release,dataUid});
   tx.put('entitlementLedger',binding,grant(1));
  });
  await data.doc('aldanteCommercialEntitlementLinks/'+dataUid).set({binding});
  const historical=data.doc('billingEntitlements/'+dataUid);
  await historical.set({sample:'preserved'});
  const publish=()=>publishEntitlement({store,config,scope,financeUid:uid,privateKey});
  const first=await publish();
  assert.deepEqual((await Promise.all([bridge.accept(dataUid,first),bridge.accept(dataUid,first)])).sort(),[false,true]);
  assert.equal((await bridge.read(null,dataUid,120)).tier,'premium');
  await store.transaction(tx=>tx.put('entitlementLedger',binding,grant(2)));
  await bridge.accept(dataUid,await publish());
  assert.equal(await bridge.read(null,dataUid,120),null);
  assert.equal((await bridge.read(null,dataUid,260)).tier,'premium');
  await assert.rejects(bridge.accept(dataUid,first),/Stale/);
  assert.deepEqual((await historical.get()).data(),{sample:'preserved'});
 }finally{await Promise.all([finance.terminate(),data.terminate()]);await deleteApp(app);}
});

test('individual fiscal ledger authorizes exact pages and records corrections with unique CFDI',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 const db=getFirestore(app,'fiscal-'+randomUUID());
 try{
  const {fiscalContext,exportFiscalRegister,annotationContext,recordFiscalAnnotation}=require('../../commercial/live/fiscal-register.cjs');
  const paidAt=Date.UTC(2027,0,20),clock=()=>paidAt;
  const first='a'.repeat(64),second='b'.repeat(64);
  const fiscal=db.collection('aldanteLiveV1_fiscalPayments');
  await Promise.all([first,second].map((operation,i)=>fiscal.doc(operation).set({operation,paidAt,
   grossMinor:9900,refundMinor:0,disputeLoss:false,billingCountry:'MX',currency:'mxn',
   sessionId:'cs_live_fixture'+i,invoiceId:'in_fixture'+i,invoicePaymentId:'inpay_fixture'+i,
   intentId:'pi_fixture'+i,chargeId:'ch_fixture'+i})));
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const identityHash=hash('fiscal-fixture'),releaseHash=hash('fiscal-release');
  const args=range=>{
   const approval={...fiscalContext(range,identityHash,releaseHash),id:randomUUID().replaceAll('-',''),
    issuedAt:paidAt-1,expiresAt:paidAt+1000};
   approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
   return {db,clock,range,identityHash,releaseHash,approval,trustedKey:publicKey.export({type:'spki',format:'pem'})};
  };
  const range={fromMs:paidAt-1,untilMs:paidAt+1,limit:1,after:null};
  const page=await exportFiscalRegister(args(range));
  assert.deepEqual(page.next,{operation:first,paidAt});
  assert.equal(page.rows[0].taxMinor,null);
  await assert.rejects(exportFiscalRegister({...args(range),range:{...range,after:page.next}}));
  const next=await exportFiscalRegister(args({...range,after:page.next}));
  assert.equal(next.next,null);
  assert.equal(next.rows[0].operation,second);
  const change={operation:first,kind:'associate',paymentHash:page.rows[0].paymentHash,previousHash:page.rows[0].previousHash,
   annotation:{evidenceHash:hash('fiscal evidence'),cfdi:{uuid:'10000000-1000-1000-1000-100000000000',kind:'individual',group:null}}};
  const authority=args(range);
  const annotationApproval={...authority.approval,...annotationContext(change,identityHash,releaseHash),
   id:randomUUID().replaceAll('-','')};
  annotationApproval.signature=sign(null,approvalBytes(annotationApproval),privateKey).toString('base64');
  const apply=()=>recordFiscalAnnotation({...authority,approval:annotationApproval,store:firestoreStore(db),change});
  assert.deepEqual(await Promise.all([apply(),apply()]),[1,1]);
  assert.equal((await exportFiscalRegister(args(range))).rows[0].status,'cfdi-associated');
  assert.deepEqual((await fiscal.doc(first).get()).data().grossMinor,9900);
 }finally{await db.terminate();await deleteApp(app);}
});

test('paired identity writes recover idempotently and data-side revocation preserves the stored evidence',async()=>{
 const app=initializeApp({projectId:'demo-aldante-live'},randomUUID());
 const db=getFirestore(app,'paired-'+randomUUID());
 try{
  const {linkStore}=require('../../commercial/live/identity-link.cjs');
  const binding=hash('finance-thread'),pair=hash('verified pair'),dataUid=randomUUID();
  const input={action:'link',binding,pair,dataUid,dataProject:'aldante-data',release:hash('release'),now:Date.now()};
  const data=linkStore(db,'data'),finance=linkStore(db,'finance');
  await assert.rejects(data.bind(input));
  await Promise.all([
   db.doc('aldanteCommercialIdentityControl/active').set({identityLinkEnabled:true}),
   db.doc('aldanteCommercialIdentityMembers/'+dataUid).set({enabled:true}),
   db.doc('aldanteLiveV1_control/active').set({identityLinkEnabled:true}),
   db.doc('aldanteLiveV1_members/'+binding).set({enabled:true})
  ]);
  await data.bind(input);
  await assert.rejects(finance.bind({...input,action:'status'}));
  await Promise.all([finance.bind(input),finance.bind(input)]);
  await finance.bind({...input,action:'status'});
  await data.bind({...input,action:'revoke'});
  await assert.rejects(data.bind({...input,action:'status'}));
  await assert.rejects(data.bind(input));
  const tombstone=(await db.doc('aldanteCommercialEntitlementLinks/'+dataUid).get()).data();
  assert.equal(tombstone.revoked,true);
  assert.equal(tombstone.pair,pair);
 }finally{await db.terminate();await deleteApp(app);}
});
