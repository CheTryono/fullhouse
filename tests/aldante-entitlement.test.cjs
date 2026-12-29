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
  {revision:1,fromMs:now-100,untilMs:now+100,active:true}})};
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
});
