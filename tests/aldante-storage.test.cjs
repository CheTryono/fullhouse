'use strict';

const test=require('node:test'),assert=require('node:assert/strict');
const {IDBFactory}=require('fake-indexeddb');
const {hash}=require('../remote/contract.cjs');
const H=require('./helpers/private-beta.cjs');
const {load}=require('./helpers/remote-client.cjs');
const {validPreferences}=require('../beta/preferences.cjs');

function fixture(){
 const ports=H.setup(),settings=require('../beta/settings.json');
 const appId='1:222222222:web:abcdef',release=hash('synthetic release');
 const control={release,policyHash:hash(JSON.stringify(settings.proposal)),enabled:false,writesEnabled:false,
  admitted:2,usage:H.P.blank()};
 ports.docs.set('aldanteStorage/control',control);
 for(const uid of ['data-A','data-B']){
  ports.docs.set('aldanteStorageMembers/'+uid,{uid,enabled:true,version:1});
  ports.docs.set('aldanteStorageUsage/'+uid,H.P.blank());
 }
 let allowed=true;
 const handler=H.P.createHandler({...ports,settings,dataScope:{appId,release},preferenceValidator:validPreferences,
  commercialEntitlement:{read:async(_tx,uid,at)=>uid==='data-A'&&allowed?
   {version:1,uid,tier:'premium',source:'payments-backend',status:'active',validFromMs:at-1,validUntilMs:at+1,revision:'1'}:null}});
 const call=(uid,method,input,app=appId)=>handler({auth:{uid,token:{email_verified:true}},app:{appId:app},data:{method,input}});
 return {ports,call,control,revoke:()=>{allowed=false;},open:()=>{control.enabled=control.writesEnabled=true;}};
}

test('commercial Data separates identity, immutable photos and receipt replay from Finance',async()=>{
 const f=fixture();
 await assert.rejects(f.call('data-A','read',{revisionId:null}),{code:'unavailable'});
 f.open();
 await assert.rejects(f.call('data-A','read',{revisionId:null},'1:111111111:web:abcdef'),{code:'permission-denied'});
 await assert.rejects(f.call('finance-A','read',{revisionId:null}),{code:'permission-denied'});
 const data=JSON.parse(H.text());
 data.logs['event@2030-01-07']={completed:true,checkedSteps:[],evidences:[{
  id:'photo',kind:'image',src:require('../trial/storage-cases.cjs').PNG,caption:'synthetic',createdAt:'2030-01-07T00:00:00Z'}]};
 const command={operationId:'commercial_fixture_image',baseRevision:null,backup:JSON.stringify(data)};
 await assert.rejects(f.call('data-B','save',command),{code:'permission-denied'});
 const receipt=await f.call('data-A','save',command);
 f.revoke();
 assert.deepEqual(await f.call('data-A','save',command),receipt);
 await assert.rejects(f.call('data-B','read',{revisionId:receipt.revisionId}),{code:'not-found'});
 assert.equal((await f.call('data-A','read',{revisionId:null})).backupHash,receipt.backupHash);
 assert.equal((await f.call('data-A','status',{})).tier,'free');
 assert(f.ports.docs.has('aldanteStorageUsage/data-A/reservations/'+command.operationId));
});

test('preferences use a per-user compare-and-set and closed writes preserve the last version',async()=>{
 const f=fixture();f.open();
 const first={base:0,values:{'fullhouse-theme-v02':'midnight'}};
 assert.equal((await f.call('data-A','savePreferences',first)).revision,1);
 await assert.rejects(f.call('data-A','savePreferences',first),{code:'failed-precondition'});
 assert.deepEqual(await f.call('data-B','preferences',{}),{revision:0,values:{}});
 await assert.rejects(f.call('data-A','savePreferences',{base:1,values:{token:'secret'}}),{code:'invalid-argument'});
 f.ports.docs.get('aldanteStorage/control').writesEnabled=false;
 await assert.rejects(f.call('data-A','savePreferences',{...first,base:1}),{code:'unavailable'});
 assert.deepEqual(await f.call('data-A','preferences',{}),{revision:1,values:first.values});
});

test('commercial journal restores its confirmed UID cache only on a transport failure',async()=>{
 const f=fixture();f.open();
 const {commercialWorkspace}=load('staging.ts');
 const owner={uid:'data-A',emailVerified:true,getIdTokenResult:async()=>({token:'synthetic',
  claims:{aud:'aldante-data',iss:'https://securetoken.google.com/aldante-data',sub:'data-A'}})};
 const request=async(url,options)=>{
  assert.equal(url,'https://us-central1-aldante-data.cloudfunctions.net/aldantePlannerStorageV1');
  const {method,input}=JSON.parse(options.body).data;
  return new Response(JSON.stringify({result:await f.call('data-A',method,input)}));
 };
 await f.call('data-A','save',{operationId:'commercial_initial_fixture',baseRevision:null,backup:H.text()});
 const factory=new IDBFactory(),make=fetcher=>commercialWorkspace('aldante-data','data-A',()=>owner,
  async()=> 'synthetic-app-check',factory,fetcher);
 const online=await make(request);await online.session.open();assert.equal(online.session.phase,'confirmed');online.store.close();
 const offline=await make(async()=>{throw Error('offline');});await offline.session.open();
 assert.equal(offline.session.phase,'error');assert.equal(offline.session.ready,true);
 assert.equal(offline.session.confirmed.revisionId,'commercial_initial_fixture');offline.store.close();
 const denied=await make(async()=>new Response(JSON.stringify({error:{status:'PERMISSION_DENIED'}}),{status:403}));
 await denied.session.open();assert.equal(denied.session.ready,false);denied.store.close();
 await assert.rejects(commercialWorkspace('aldante-other','data-A',()=>owner,async()=> 'token',factory,request));
});

test('commercial workspace accepts only the exact approved Gen2 storage URL',async()=>{
 const {commercialWorkspace}=load('staging.ts');
 const uid='data-direct-fixture';
 const owner={uid,emailVerified:true,getIdTokenResult:async()=>({token:'synthetic',
  claims:{aud:'aldante-data',iss:'https://securetoken.google.com/aldante-data',sub:uid}})};
 const factory=new IDBFactory(),endpoint='https://us-central1-aldante-data.cloudfunctions.net/aldante-planner-storage-v1';
 const calls=[];
 const request=async url=>{
  calls.push(url);
  return new Response(JSON.stringify({error:'LIVE_CLOSED'}),{status:503});
 };
 assert.throws(()=>commercialWorkspace('aldante-data',uid,()=>owner,async()=> 'app',factory,request,endpoint+'/other'),
  /Endpoint comercial no autorizado/);
 const workspace=await commercialWorkspace('aldante-data',uid,()=>owner,async()=> 'app',factory,request,endpoint);
 await workspace.session.open();
 assert.deepEqual(calls,[endpoint]);
 workspace.store.close();
});
