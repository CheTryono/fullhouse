'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {generateKeyPairSync,sign}=require('node:crypto');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');
const {initializationContext,makeIndividualRuntime}=require('../commercial/live/individual-runtime.cjs');
const {checkoutParams}=require('../commercial/live/initial-stripe.cjs');
const {exportFiscalRegister,fiscalContext}=require('../commercial/live/fiscal-register.cjs');

const manifest={
 version:1,financial:{mode:'live',model:'individual-mx-v1',projectId:'aldante-example',appId:'1:1234567890:web:abcdea',
 origin:'https://aldante.example',accountId:'acct_fixture',productId:'prod_fixture',oneTimePriceId:'price_fixture'},
 dataProject:'aldante-data',releaseHash:'a'.repeat(64),legalHash:'b'.repeat(64),fiscalMode:'pending',
 accounts:Object.fromEntries(['user','webhook','worker','publisher','receiver'].map(role=>
  [role,'aldante-'+role+'@aldante-'+(role==='receiver'?'data':'example')+'.iam.gserviceaccount.com'])),
 secretVersions:Object.fromEntries(['customer','checkout','read','webhook','entitlement'].map(role=>
  [role,'projects/aldante-example/secrets/ALDANTE_'+role.toUpperCase()+'/versions/1'])),
 transport:{audience:'https://data.example/receive',publisherSubject:'123456789012',schedulerAudience:'https://jobs.example/drain',
  publisherJobAudience:'https://jobs.example/publish',schedulerSubject:'123456789013'},
 controls:{deployment:false,secrets:false,payments:false,admissions:false,transport:false,scheduler:false}
};
const clock=()=>Date.UTC(2027,0,1);
function approve(context){
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const approval={...context,id:'a'.repeat(32),issuedAt:clock()-1,expiresAt:clock()+10};
 approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
 return {approval,trustedKey:publicKey.export({format:'pem',type:'spki'})};
}

test('closed operational manifest pins distinct roles, exact identities and no recurring catalog',()=>{
 assert.equal(validateManifest(manifest).policy.amountMinor,9900);
 assert.throws(()=>validateManifest({...manifest,controls:{...manifest.controls,payments:true}}));
 assert.throws(()=>validateManifest({...manifest,dataProject:manifest.financial.projectId}));
 assert.throws(()=>validateManifest({...manifest,financial:{...manifest.financial,priceId:'price_recurring'}}));
 assert.throws(()=>validateManifest({...manifest,secretVersions:{...manifest.secretVersions,read:'projects/any/secrets/read/versions/latest'}}));
 assert.throws(()=>validateManifest({...manifest,transport:{...manifest.transport,schedulerAudience:manifest.transport.audience}}));
});

test('the explicit role grant does not unlock another role or a changed manifest',async()=>{
 let reads=0;
 const handler=makeIndividualRuntime({get keys(){throw Error('Closed path read keys.');}});
 const res={set(){},status(code){return {json:body=>({code,body})};}};
 assert.equal((await handler({},res)).code,503);
 const options={manifest,role:'worker',clock,enabled:true,observedAccount:manifest.accounts.worker,
  observedProject:manifest.financial.projectId,db:{collection(){reads++;throw Error();}},
  verifyIdToken:async()=>({sub:'incorrect'}),
  Stripe:class{},keys:{read:{version:manifest.secretVersions.read,value:'rk_live_fixture'}},...approve(initializationContext(manifest,'worker'))};
 assert.throws(()=>makeIndividualRuntime({...options,observedAccount:manifest.accounts.receiver}));
 assert.throws(()=>makeIndividualRuntime({...options,manifest:{...manifest,legalHash:'c'.repeat(64)}}));
 const scheduler=makeIndividualRuntime(options);
 assert.equal((await scheduler({method:'POST',headers:{authorization:'Bearer token'}},res)).code,401);
 assert.equal(reads,0);
});

test('the individual Checkout asks for billing address without storing the card',()=>{
 const params=checkoutParams({operation:'op',binding:'fixture',customerId:'cus_fixture',priceId:'price_fixture',
  saveForRenewal:false},'https://aldante.example',undefined,true);
 assert.equal(params.billing_address_collection,'required');
 assert.equal(params.mode,'payment');
 assert.equal(params.saved_payment_method_options.payment_method_save,'disabled');
 assert.equal(params.payment_intent_data.setup_future_usage,undefined);
});

test('fiscal export requires an exact signed range and records approved facts without inferring tax or fees',async()=>{
 const operation='f'.repeat(64);
 const range={fromMs:clock()-10,untilMs:clock()+10,limit:1,after:null};
 const identityHash=validateManifest(manifest).identityHash,releaseHash=manifest.releaseHash;
 let reads=0,annotation;
 const doc={id:operation,data:()=>({operation,paidAt:clock(),currency:'mxn',grossMinor:9900,refundMinor:0,
  disputeLoss:false,billingCountry:'MX',sessionId:'cs_live_fixture',invoiceId:'in_fixture',
  invoicePaymentId:'inpay_fixture',intentId:'pi_fixture',chargeId:'ch_fixture',address:'NEVER EXPORT'})};
 const query={where(){return this;},orderBy(){return this;},limit(){return this;},
  async get(){reads++;return {docs:[doc],size:1};}};
 const db={collection:name=>name.endsWith('Payments')?query:{
  doc:()=>({get:async()=>({data:()=>annotation})})
 }};
 const args={db,range,clock,identityHash,releaseHash,...approve(fiscalContext(range,identityHash,releaseHash))};
 await assert.rejects(exportFiscalRegister({...args,range:{...range,limit:2}}));
 assert.equal(reads,0);
 const registered=(await exportFiscalRegister(args)).rows[0];
 assert.equal(registered.taxMinor,null);
 assert.equal(registered.feeMinor,null);
 assert.equal(registered.cfdi,null);
 assert.equal(registered.status,'pending');
 assert.equal(registered.address,undefined);
 annotation={operation,evidenceHash:'e'.repeat(64),tax:{base:8800,tax:1100},feeMinor:400,
  cfdi:{uuid:'10000000-1000-1000-1000-100000000000',kind:'global'}};
 const noted=(await exportFiscalRegister(args)).rows[0];
 assert.equal(noted.taxMinor,1100);
 assert.equal(noted.cfdi.kind,'global');
});
