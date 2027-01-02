'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {generateKeyPairSync}=require('node:crypto');
const {publishEntitlement,dataEntitlements}=require('../commercial/live/entitlement.cjs');
const {stripeBinding}=require('../commercial/live/stripe.cjs');
const {proposedPaidPeriod}=require('../commercial/live/paid-period.cjs');
const {M:{premium}}=require('./helpers/private-beta.cjs');

test('data project accepts only subject-bound signed financial evidence and preserves the latest state',async()=>{
 const config={mode:'live',projectId:'aldante-example',accountId:'acct_fixture'};
 const scope={financeProject:config.projectId,dataProject:'aldante-data',release:'a'.repeat(64)};
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const binding=stripeBinding(config,'finance-a');
 const rows=new Map([['aldanteCommercialEntitlementLinks/data-a',{binding}]]);
 const get=async key=>({exists:rows.has(key),data:()=>rows.get(key)});
 const db={doc:key=>({key,get:()=>get(key)}),runTransaction:fn=>fn({
  getAll:(...refs)=>Promise.all(refs.map(ref=>ref.get())),set:(ref,value)=>rows.set(ref.key,value)
 })};
 let ledger={revision:1,fromMs:100,untilMs:200,active:true};
 const store={transaction:fn=>fn({get:async(type,id)=>id!==binding?null:type==='entitlementLinks'?
  {dataProject:scope.dataProject,dataUid:'data-a',release:scope.release}:ledger})};
 const signed=()=>publishEntitlement({store,config,scope,financeUid:'finance-a',privateKey});
 const options={db,scope,trustedKey:publicKey.export({type:'spki',format:'pem'})};
 const data=dataEntitlements(options);
 const grant=await signed();
 await assert.rejects(data.accept('data-b',grant));
 await assert.rejects(data.accept('data-a',{...grant,row:{...grant.row,untilMs:300}}));
 await assert.rejects(dataEntitlements({...options,scope:{...scope,dataProject:'other-data'}}).accept('data-a',grant));
 assert.equal(await data.accept('data-a',grant),true);
 assert.equal(await data.accept('data-a',grant),false);
 assert.equal(premium(await data.read(null,'data-a',120),'data-a',120,[]),true);
 assert.equal(await data.read(null,'data-a',200),null);
 assert.equal(await data.read(null,'data-b',120),null);
 ledger={...ledger,revision:2,active:false};
 assert.equal(await data.accept('data-a',await signed()),true);
 assert.equal(await data.read(null,'data-a',120),null);
 await assert.rejects(data.accept('data-a',grant),/Stale/);
});

test('proposal starts from paid time or prior expiry and clamps civil month ends in Mexico City',()=>{
 const early=Date.parse('2027-01-30T02:22:00.123Z');
 // 31 January at 21:22 in Ciudad de México.
 const end=Date.parse('2027-02-01T03:22:00.123Z');
 assert.deepEqual(proposedPaidPeriod(early,end),{fromMs:end,untilMs:Date.parse('2027-03-01T03:22:00.123Z'),
  zone:'America/Mexico_City',automaticRenewal:false});
 assert.equal(proposedPaidPeriod(end,early).fromMs,end);
 assert.throws(()=>proposedPaidPeriod(NaN));
});

test('the data handler applies a signed grant to writes and never removes work after expiry',async()=>{
 const H=require('./helpers/private-beta.cjs');
 const x=H.setup();
 const now=x.clock(),config={mode:'live',projectId:'aldante-example',accountId:'acct_fixture'};
 const scope={financeProject:config.projectId,dataProject:'aldante-data',release:'b'.repeat(64)};
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const binding=stripeBinding(config,'finance-a');
 x.docs.set('aldanteCommercialEntitlementLinks/beta_A',{binding});
 const store={transaction:fn=>fn({get:async(type)=>type==='entitlementLinks'?
  {dataProject:scope.dataProject,dataUid:'beta_A',release:scope.release}:
  {revision:1,intervals:[{fromMs:now-100,untilMs:now+100,active:true},
   {fromMs:now+200,untilMs:now+300,active:true}]}})};
 const bridge=dataEntitlements({db:x.db,scope,trustedKey:publicKey.export({type:'spki',format:'pem'})});
 await bridge.accept('beta_A',await publishEntitlement({store,config,scope,financeUid:'finance-a',privateKey}));
 let at=now;
 const handler=H.P.createHandler({...x,clock:()=>at,commercialEntitlement:bridge,
  env:{FULLHOUSE_REMOTE_STAGING_ENABLED:'1',FULLHOUSE_PRIVATE_BETA_ENABLED:'1'}});
 const call=(uid,method,input)=>handler({auth:{uid,token:{email_verified:true}},app:{appId:H.P.APP},data:{method,input}});
 assert.equal((await call('beta_A','status',{})).tier,'premium');
 assert.equal((await call('beta_B','status',{})).tier,'free');
 const backup=JSON.stringify({...JSON.parse(H.text()),goals:Array.from({length:4},(_,i)=>H.goal('g'+i))});
 const saved=await call('beta_A','save',{operationId:'synthetic_signed_entitle_save',baseRevision:null,backup});
 at=now+100;
 assert.equal((await call('beta_A','status',{})).tier,'free');
 assert.equal((await call('beta_A','read',{revisionId:saved.revisionId})).backupHash,saved.backupHash);
 await assert.rejects(call('beta_B','read',{revisionId:saved.revisionId}),{code:'not-found'});
 at=now+200;
 assert.equal((await call('beta_A','status',{})).tier,'premium');
});

test('civil month preserves local time in a leap year and rights never bridge a gap',()=>{
 const {effectivePeriod}=require('../commercial/live/entitlement.cjs');
 const jan31=Date.parse('2028-02-01T03:13:24.987Z');
 assert.equal(proposedPaidPeriod(jan31).untilMs,Date.parse('2028-03-01T03:13:24.987Z'));
 const intervals=[{fromMs:0,untilMs:10,active:true},{fromMs:10,untilMs:20,active:false},
  {fromMs:20,untilMs:30,active:true}];
 assert.deepEqual(effectivePeriod(intervals,5),{fromMs:0,untilMs:10});
 assert.equal(effectivePeriod(intervals,10),null);
 assert.deepEqual(effectivePeriod(intervals,20),{fromMs:20,untilMs:30});
});

test('entitlement receiver is closed by default and verifies the transport identity before accepting',async()=>{
 const {entitlementReceiver}=require('../commercial/live/entitlement-transport.cjs');
 const audience='https://data.example/rights',caller='1234567890123456789';
 let writes=0,calls=0;
 const options={audience,caller,verifyIdToken:async(token,expected)=>{
  calls++;
  assert.equal(expected,audience);
  return {iss:'https://accounts.google.com',aud:audience,sub:token==='valid'?caller:'wrong',exp:100};
 },clock:()=>1000,entitlements:{accept:async uid=>{assert.equal(uid,'data-a');writes++;}}};
 const req={method:'POST',is:()=>true,rawBody:Buffer.from(JSON.stringify({row:{uid:'data-a',revision:1}})),
  headers:{authorization:'Bearer valid'}};
 const response={set(){},status(code){return {json:body=>({code,body})};}};
 assert.equal((await entitlementReceiver(options)(req,response)).code,503);
 assert.equal(calls,0);
 assert.equal((await entitlementReceiver({...options,enabled:true})({...req,headers:{authorization:'Bearer other'}},response)).code,401);
 assert.equal(writes,0);
 assert.deepEqual(await entitlementReceiver({...options,enabled:true})(req,response),{code:200,body:{revision:1}});
 assert.equal(writes,1);
});

test('the single authority projects Premium to its exact UID without a link or an email match',async()=>{
 const config={mode:'live',projectId:'aldante-finance',accountId:'acct_fixture'};
 const scope={financeProject:config.projectId,dataProject:'aldante-data',release:'c'.repeat(64),unifiedAccount:config.accountId};
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const {db,docs}=require('./helpers/lifecycle.cjs').lifecyclePorts();
 const store={transaction:fn=>fn({get:async type=>type==='entitlementLedger'?
  {revision:1,fromMs:100,untilMs:200,active:true}:null})};
 const grant=await publishEntitlement({store,config,scope,financeUid:'data-shared',privateKey});
 const data=dataEntitlements({db,scope,trustedKey:publicKey.export({type:'spki',format:'pem'})});
 await assert.rejects(data.accept('data-other',grant));
 assert.equal(await data.accept('data-shared',grant),true);
 assert.equal(await data.accept('data-shared',grant),false);
 assert.equal((await data.read(null,'data-shared',199)).uid,'data-shared');
 assert.equal(await data.read(null,'data-shared',200),null);
 assert.equal(await data.read(null,'data-other',199),null);
 docs.set('aldanteCommercialEntitlementLinks/data-shared',{revoked:true,binding:grant.row.binding});
 assert.equal(await data.read(null,'data-shared',199),null);
 await assert.rejects(data.accept('data-shared',grant),/revoked/);
});

test('Publisher to the exact Receiver audience preserves an uncertain delivery and isolates both synthetic subjects',async()=>{
 const {entitlementReceiver,entitlementDelivery}=require('../commercial/live/entitlement-transport.cjs');
 const config={mode:'live',projectId:'aldante-finance',accountId:'acct_fixture'};
 const scope={financeProject:config.projectId,dataProject:'aldante-data',release:'d'.repeat(64),unifiedAccount:config.accountId};
 const audience='https://aldante-entitlement-receiver-v1-540357680294.us-central1.run.app';
 const caller='1234567890123456789',uidA='fixture-a',uidB='fixture-b';
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const {db}=require('./helpers/lifecycle.cjs').lifecyclePorts();
 const entitlements=dataEntitlements({db,scope,trustedKey:publicKey.export({type:'spki',format:'pem'})});
 const binding=stripeBinding(config,uidA);
 let row={uid:uidA,revision:1,delivered:false},traffic=0,loseReply=true,token='wrong';
 const read=async(type,key)=>{
  if(key!==binding)return null;
  if(type==='entitlementOutbox')return row;
  if(type==='entitlementLedger')return {revision:1,fromMs:100,untilMs:200,active:true};
  return null;
 };
 const store={get:read,transaction:async fn=>fn({get:read,put(type,key,value){
  assert.equal(type,'entitlementOutbox');assert.equal(key,binding);row=value;
 }})};
 const receive=entitlementReceiver({audience,caller,entitlements,enabled:true,clock:()=>1000,
  verifyIdToken:async(value,expected)=>{assert.equal(expected,audience);return {
   iss:'https://accounts.google.com',aud:audience,sub:value==='valid'?caller:'wrong',exp:100};}});
 const deliver=entitlementDelivery({store,config,scope,privateKey,url:audience,enabled:true,clock:()=>1000,
  getIdToken:async url=>{assert.equal(url,audience);return token;},
  fetcher:async (url,request)=>{
   traffic++;assert.equal(url,audience);assert.equal(request.redirect,'error');
   const result=await receive({method:request.method,is:()=>true,rawBody:Buffer.from(request.body),
    headers:{authorization:request.headers.Authorization}},
   {set(){},status(code){return {json:body=>({code,body})};}});
   if(loseReply&&result.code===200)throw Error('synthetic response lost');
   return {ok:result.code===200,json:async()=>result.body};
  }});
 assert.equal(await deliver(uidB),false);
 await assert.rejects(deliver(uidA),/unconfirmed/);
 assert.equal(await entitlements.read(null,uidA,125),null);
 token='valid';
 await assert.rejects(deliver(uidA),/response lost/);
 assert.equal(row.delivered,false);
 assert.equal((await entitlements.read(null,uidA,125)).revision,'1');
 assert.equal(await entitlements.read(null,uidB,125),null);
 loseReply=false;
 assert.equal(await deliver(uidA),true);
 assert.equal(row.delivered,true);
 assert.equal((await entitlements.read(null,uidA,125)).revision,'1');
 assert.equal(await deliver(uidA),false);
 assert.equal(traffic,3);
});

test('Pub/Sub keeps projection pending until the exact authenticated receipt and tolerates redelivery',async()=>{
 const {channels,publishTo}=require('../commercial/live/entitlement-pubsub.cjs');
 const {entitlementReceiver,entitlementDelivery,confirmationReceiver}=require('../commercial/live/entitlement-transport.cjs');
 const config={mode:'live',projectId:'aldante-finance',accountId:'acct_fixture'};
 const scope={financeProject:config.projectId,dataProject:'aldante-data',release:'d'.repeat(64),unifiedAccount:config.accountId};
 const receiver='https://aldante-entitlement-receiver-v1-540357680294.us-central1.run.app';
 const publisher='https://aldante-entitlement-publisher-v1-159565677119.us-central1.run.app';
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const {db}=require('./helpers/lifecycle.cjs').lifecyclePorts();
 const entitlements=dataEntitlements({db,scope,trustedKey:publicKey.export({type:'spki',format:'pem'})});
 const uid='fixture-a',binding=stripeBinding(config,uid);
 let row={uid,revision:1,delivered:false,publishPending:true},failAck=true;
 const read=async(type,key)=>key!==binding?null:type==='entitlementOutbox'?row:
  type==='entitlementLedger'?{revision:1,fromMs:100,untilMs:200,active:true}:null;
 const store={get:read,transaction:fn=>fn({get:read,put(_type,_key,value){row=value;}})};
 const queued={};
 const publish=publishTo(async (url,{messages})=>{
  const channel=Object.keys(channels).find(key=>url.endsWith(channels[key].topic+':publish'));
  assert(channel);
  if(channel==='confirmation'&&failAck)throw Error('synthetic broker failure');
  queued[channel]=messages[0];
  return {messageIds:['123']};
 });
 const send=(channel,override={})=>({method:'POST',is:()=>true,
  headers:{authorization:'Bearer valid'},rawBody:Buffer.from(JSON.stringify({
   subscription:channels[channel].subscription,message:queued[channel],...override}))});
 const response={set(){},status(code){return {end:()=>code,json:()=>code};}};
 const guard=(audience,caller)=>({audience,caller,clock:()=>0,verifyIdToken:async token=>({
  aud:audience,sub:token==='valid'?caller:'wrong',iss:'accounts.google.com',exp:100})});
 const receive=entitlementReceiver({...guard(receiver,'123456789012'),entitlements,publish,enabled:true});
 const confirm=confirmationReceiver({...guard(publisher,'123456789013'),store,scope,config});
 const deliver=entitlementDelivery({store,config,scope,privateKey,url:receiver,publish,enabled:true});
 assert.equal(await deliver(uid),true);
 assert.equal(row.delivered,false);
 assert.equal(row.publishPending,false);
 assert.equal(await deliver(uid),false);
 assert.equal(await receive(send('projection'),response),409);
 assert.equal((await entitlements.read(null,uid,125)).revision,'1');
 assert.equal(await entitlements.read(null,'fixture-b',125),null);
 failAck=false;
 assert.equal(await receive(send('projection'),response),204);
 assert.equal(await confirm(send('confirmation',{subscription:channels.projection.subscription}),response),409);
 assert.equal(await confirm({...send('confirmation'),headers:{authorization:'Bearer other'}},response),401);
 assert.equal(row.delivered,false);
 assert.equal(await confirm(send('confirmation'),response),204);
 assert.equal(row.delivered,true);
 row={uid,delivered:false,publishPending:true,revision:2};
 assert.equal(await confirm(send('confirmation'),response),204);
 assert.equal(row.delivered,false);
});
