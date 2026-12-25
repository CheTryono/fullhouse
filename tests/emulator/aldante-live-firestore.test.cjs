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
