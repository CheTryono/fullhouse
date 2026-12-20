'use strict';
// Real local engines and Stripe signature verifier; identity/provider/storage ports are synthetic.
const {test}=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{IDBFactory}=require('fake-indexeddb');
const H=require('./helpers/financial.cjs'),{load}=require('./helpers/remote-client.cjs'),{createGateway}=require('../billing/gateway.cjs'),{handlers}=require('../billing/runtime.cjs'),Stripe=require('../billing/node_modules/stripe'),V3=require('../commercial/legal-content-v3.cjs'),{hash}=require('../remote/contract.cjs');
const {RemoteSession}=load('session.ts'),{DurableWorkStore}=load('durable-store.ts');
function fixture(){
 const f=H.fixture(),v3=V3.prepareReview({responsible:'IDENTIDAD_TECNICA_FIN_LAB',address:'UBICACION_TECNICA_FIN_LAB',supportEmail:V3.CONTACT,privacyEmail:V3.CONTACT,fiscalDisclosure:V3.fiscalText()});
 f.s.legal={version:V3.VERSION,approved:true,documentHash:v3.review.documentHash,urls:H.legalSummary.urls};
 const consent={accepted:true,policyHash:require('../billing/commercial-policy.cjs').policyHash,legalHash:v3.review.documentHash};
 const gateway=createGateway({service:f.service,settings:f.s,webhookSecret:f.secret,
  verifyIdToken:async token=>{if(!['beta_A','beta_B'].includes(token))throw Error('Synthetic rejected token');return{uid:token,sub:token,email_verified:true,aud:f.s.projectId,iss:'https://securetoken.google.com/'+f.s.projectId};},
  verifyAppCheckToken:async token=>{if(token!=='synthetic-app-proof')throw Error('Synthetic rejected app');return{appId:f.s.appId};}});
 const http=handlers({settings:f.s,config:{deploymentAuthorized:true,secretMountAuthorized:true},gateway:async()=>gateway});
 async function request(uid,method,input={},app='synthetic-app-proof'){
  const body={data:{method,input}},req={method:'POST',headers:{origin:f.s.returnOrigin,authorization:uid?'Bearer '+uid:undefined,'x-firebase-appcheck':app},body,rawBody:Buffer.from(JSON.stringify(body)),is:t=>t==='application/json'};
  let code,result;const res={set(){return this;},status(n){code=n;return this;},json(x){result=x;return this;},end(){return this;}};await http.user(req,res);return{code,body:result};
 }
 async function user(uid,method,input={}){const r=await request(uid,method,input);if(r.code!==200)throw Object.assign(Error(r.body.error.message),{code:r.body.error.status.toLowerCase().replaceAll('_','-')});return r.body.result;}
 function signed(uid,kind,cs){const account=f.docs.get('billingAccounts/'+uid),type=f.sim.action(account.customerId,kind,cs),event={id:crypto.randomUUID().replace(/^/,'evt_').replaceAll('-',''),type,livemode:false,api_version:f.s.apiVersion,data:{object:{customer:account.customerId}}},raw=Buffer.from(JSON.stringify(event));return{raw,sig:Stripe.webhooks.generateTestHeaderString({payload:raw.toString(),secret:f.secret})};}
 const dataHandler=H.H.P.createHandler({db:f.db,bucket:f.bucket,now:f.now,settings:f.settings,env:{FULLHOUSE_REMOTE_STAGING_ENABLED:'1',FULLHOUSE_PRIVATE_BETA_ENABLED:'1'},clock:f.clock,entitlementClock:f.clock});
 const data=(uid,method,input)=>dataHandler({auth:{uid,token:{email_verified:true}},app:{appId:H.H.P.APP},data:{method,input}});
 return{...f,consent,gateway,request,user,signed,data,checkout:(uid,operationId=crypto.randomUUID())=>user(uid,'checkout',{operationId,consent})};
}
test('v3 end-to-end: two Free accounts, unpaid return, Auth/App Check, lost Checkout response and signed/replayed server confirmation',async()=>{
 const f=fixture();assert.equal((await f.user('beta_A','status')).plan,'free');assert.equal((await f.user('beta_B','status')).plan,'free');
 assert.equal((await f.request(null,'status')).code,401);assert.equal((await f.request('beta_A','status',{},'invalid')).code,401);assert.equal((await f.request('unadmitted','status')).code,401);
 await assert.rejects(f.user('beta_A','checkout',{operationId:crypto.randomUUID(),consent:{...f.consent,legalHash:H.legal.documentHash}}),{code:'failed-precondition'});
 const original=f.sim.provider.createCheckout;let lost=true;f.sim.provider.createCheckout=async x=>{const r=await original(x);if(lost){lost=false;throw Error('Synthetic lost acknowledgement');}return r;};
 const operationId=crypto.randomUUID();await assert.rejects(f.checkout('beta_A',operationId));const link=await f.checkout('beta_A',operationId),sessionId=link.url.split('/').pop();
 assert.equal(f.sim.customers.size,1);assert.equal(f.sim.checkouts.size,1);assert.equal((await f.user('beta_A','status')).plan,'free'); // Returning without payment does not authorize Premium.
 await assert.rejects(f.user('beta_A','status',{tier:'premium'}),{code:'invalid-argument'});
 const paid=f.signed('beta_A','pay',sessionId);await assert.rejects(f.gateway.webhook(paid.raw,'invalid'),{code:'unauthenticated'});assert(!f.docs.has('billingEntitlements/beta_A'));
 await f.gateway.webhook(paid.raw,paid.sig);const entitlement=structuredClone(f.docs.get('billingEntitlements/beta_A'));
 assert.equal((await f.user('beta_A','status')).plan,'premium');assert.equal((await f.user('beta_B','status')).plan,'free');assert.equal(f.docs.has('billingEntitlements/beta_B'),false);
 assert.equal((await f.gateway.webhook(paid.raw,paid.sig)).duplicate,true);assert.deepEqual(f.docs.get('billingEntitlements/beta_A'),entitlement);assert.equal(f.sim.states.values().next().value.subscriptions.length,1);
 const operation=f.docs.get('billingAccounts/beta_A/operations/'+operationId);assert.equal(operation.consent.legalHash,f.consent.legalHash);
});
test('v3 payment rights, durable lost storage response, reload, conflict/recovery, paid-period cancellation/resume and safe closure share the existing data engine',async()=>{
 const f=fixture(),link=await f.checkout('beta_A'),paid=f.signed('beta_A','pay',link.url.split('/').pop());await f.gateway.webhook(paid.raw,paid.sig);
 const doc=JSON.parse(H.H.text());doc.goals=[H.H.goal('synthetic-goal')];doc.logs['activity@2030-01-07']={completed:true,checkedSteps:[],note:'Synthetic confirmed note',evidences:[{id:'synthetic-photo',kind:'image',src:require('../trial/storage-cases.cjs').PNG,caption:'Synthetic pixel',createdAt:'2030-01-07T00:00:00Z'}]};
 await assert.rejects(f.data('beta_B','save',{operationId:crypto.randomUUID(),baseRevision:null,backup:JSON.stringify(doc)}),{code:'permission-denied'});
 const factory=new IDBFactory(),name='fullhouse-lab-integrated-fin',api={read:id=>f.data('beta_A','read',{revisionId:id}),inspect:id=>f.data('beta_A','inspect',{operationId:id}),save:x=>f.data('beta_A','save',x),restore:x=>f.data('beta_A','restore',x)},stores=[];
 const reopen=async()=>{const store=new DurableWorkStore('beta_A',factory,name);stores.push(store);const s=new RemoteSession('beta_A',store,api,()=>true);await s.open();return s;};
 try{
  const first=await reopen(),save=api.save;let lose=true;api.save=async x=>{const receipt=await save(x);if(lose){lose=false;throw Error('Synthetic response lost after commit');}return receipt;};
  first.stage(JSON.stringify(doc));const sent=first.pending.operationId,originalHash=hash(JSON.stringify(doc));await first.retry();assert.equal(first.phase,'error');assert.equal(first.durability,'durable');assert.equal(first.pending.operationId,sent);stores[0].close();
  const cold=await reopen();assert.equal(cold.pending.operationId,sent);await cold.retry();assert.equal(cold.phase,'confirmed',cold.message);assert.equal(cold.confirmed.revisionId,sent);assert.equal(cold.confirmed.backupHash,hash(JSON.stringify(doc)));
  assert.equal(await f.data('beta_B','read',{revisionId:null}),null);await assert.rejects(f.data('beta_B','read',{revisionId:sent}),{code:'not-found'});
  doc.logs['activity@2030-01-07'].note='Synthetic most recent edit';cold.stage(JSON.stringify(doc));await cold.protect();const losing=cold.pending.operationId;
  const other=await save({operationId:crypto.randomUUID(),baseRevision:sent,backup:H.H.text()});await cold.retry();assert.equal(cold.phase,'conflict');assert.equal(cold.exportCandidate(),JSON.stringify(doc));await cold.useServer(true);assert.equal(cold.exportRecovery(losing),JSON.stringify(doc));assert.equal(cold.confirmed.revisionId,other.revisionId);
  await cold.restore(sent,true);await cold.retry();assert.equal(cold.confirmed.backupHash,originalHash);assert.equal((await f.data('beta_A','read',{revisionId:other.revisionId})).backup,H.H.text());
  const account=f.docs.get('billingAccounts/beta_A'),state=f.sim.states.get(account.customerId),sub=state.subscriptions[0],invoiceId=sub.invoice.id,subId=sub.id,end=sub.periodEndMs;
  const cancel=f.signed('beta_A','cancel');await f.gateway.webhook(cancel.raw,cancel.sig);assert.equal((await f.user('beta_A','status')).plan,'premium');assert.equal(sub.cancelAtPeriodEnd,true);
  const resume=f.signed('beta_A','resume');await f.gateway.webhook(resume.raw,resume.sig);assert.equal(sub.cancelAtPeriodEnd,false);assert.equal(sub.id,subId);assert.equal(sub.invoice.id,invoiceId);assert.equal(sub.periodEndMs,end);
  const cancelAgain=f.signed('beta_A','cancel');await f.gateway.webhook(cancelAgain.raw,cancelAgain.sig);f.advance(end);const expiry=f.signed('beta_A','expire');await f.gateway.webhook(expiry.raw,expiry.sig);assert.equal((await f.user('beta_A','status')).plan,'free');
  const current=JSON.parse(cold.confirmed.backup),photos=[...f.objects].filter(([k])=>k.includes('/photos/')).map(([k,b])=>[k,hash(b)]);current.logs['activity@2030-01-07'].note+=' text remains editable';cold.stage(JSON.stringify(current));await cold.retry();assert.equal(cold.phase,'confirmed',cold.message);assert.deepEqual([...f.objects].filter(([k])=>k.includes('/photos/')).map(([k,b])=>[k,hash(b)]),photos);
  const extra=structuredClone(current);extra.logs['activity@2030-01-07'].evidences.push({...extra.logs['activity@2030-01-07'].evidences[0],id:'new-photo'});await assert.rejects(save({operationId:crypto.randomUUID(),baseRevision:cold.confirmed.revisionId,backup:JSON.stringify(extra)}),{code:'permission-denied'});
  const objects=[...f.objects].map(([k,b])=>[k,hash(b)]),dataRows=[...f.docs].filter(([k])=>k.startsWith('users/'));
  Object.assign(f.docs.get(H.H.P.ROOT),{enabled:false,writesEnabled:false,admissionsEnabled:false});Object.assign(f.docs.get('billingControl/sandbox'),{enabled:false,checkoutEnabled:false,managementEnabled:false,webhookEnabled:false});f.s.enabled=false;f.s.clientEnabled=false;
  await assert.rejects(f.user('beta_A','status'),{code:'unavailable'});await assert.rejects(f.data('beta_A','read',{revisionId:null}),{code:'unavailable'});await assert.rejects(f.gateway.webhook(paid.raw,paid.sig),{code:'unavailable'});
  assert.deepEqual([...f.objects].map(([k,b])=>[k,hash(b)]),objects);assert.deepEqual([...f.docs].filter(([k])=>k.startsWith('users/')),dataRows);
 }finally{for(const store of stores)store.close();}
});
