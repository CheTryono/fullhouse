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
function approve(context,id='a'.repeat(32)){
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const approval={...context,id,issuedAt:clock()-1,expiresAt:clock()+10};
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

test('host stops expired authority and mismatched runtime identity before reading secrets',async()=>{
 const {keyHash,roleHandler}=require('../commercial/live/individual-host.cjs');
 const projection=generateKeyPairSync('ed25519').publicKey.export({format:'pem',type:'spki'});
 const pinned={...manifest,transport:{...manifest.transport,signingKeyHash:keyHash(projection)}};
 const grant=approve(initializationContext(pinned,'worker'));
 let at=clock(),metadata=0,secrets=0;
 const handler=roleHandler({manifest:pinned,role:'worker',publicKey:projection,...grant},{
  clock:()=>at,loadPorts:()=>({
   metadata:async key=>{metadata++;return key.endsWith('numeric-project-id')?'123456789012':'wrong';},
   secret:async()=>{secrets++;throw Error();}
  })
 });
 const res={set(){},status(code){return {json:()=>code};}};
 assert.equal(await handler({},res),503);
 assert.equal(metadata,3);
 assert.equal(secrets,0);
 at=grant.approval.expiresAt;
 assert.equal(await handler({},res),503);
 assert.equal(metadata,3);
});

test('dual recent Auth and App Check proofs bind only the same verified email',async()=>{
 const {identityLinkHandler}=require('../commercial/live/identity-link.cjs');
 const dataAppId='1:8282828282:web:deadae';
 const pinned={...manifest,transport:{...manifest.transport,dataAppId}};
 const now=Math.floor(clock()/1000);
 let bound=0,different=true;
 const proof=(project,app,subject)=>({
  auth:{verifyIdToken:async(_value,checkRevoked)=>{
   assert.equal(checkRevoked,true);
   return {aud:project,iss:'https://securetoken.google.com/'+project,uid:subject,email_verified:true,auth_time:now-10,
    firebase:{sign_in_provider:'google.com',identities:{'google.com':['1234567890']}},
    email:different&&subject==='data'?'other@example.test':'one@example.test'};
  }},appCheck:{verifyToken:async()=>({appId:app})}
 });
 const handler=identityLinkHandler({manifest:pinned,side:'data',clock,ports:{
  finance:proof(pinned.financial.projectId,pinned.financial.appId,'finance'),data:proof(pinned.dataProject,dataAppId,'data')
 },store:{bind:async row=>{bound++;assert.equal(row.dataUid,'data');}}});
 const req={method:'POST',is:()=>true,headers:{origin:manifest.financial.origin},
  rawBody:Buffer.from(JSON.stringify({action:'link',financeToken:'tokenFinance',dataToken:'tokenData',
   financeCheck:'checkFinance',dataCheck:'checkData',dataUid:'injected'}))};
 const res={set(){},status(code){return {json:()=>code};}};
 assert.equal(await handler(req,res),409);
 assert.equal(bound,0);
 different=false;
 assert.equal(await handler(req,res),200);
 assert.equal(bound,1);
});

test('fiscal correction preserves a receipt and cannot double-assign an individual CFDI',async()=>{
 const {hash}=require('../remote/contract.cjs');
 const {canonical}=require('../commercial/legal-publication.cjs');
 const {annotationContext,recordFiscalAnnotation}=require('../commercial/live/fiscal-register.cjs');
 const id='f'.repeat(64),second='e'.repeat(64),identityHash=validateManifest(manifest).identityHash,releaseHash=manifest.releaseHash;
 const payment={operation:id,paidAt:clock(),currency:'mxn',grossMinor:9900,refundMinor:0,disputeLoss:false,
  billingCountry:'MX',sessionId:'cs_live_fixture',invoiceId:'in_fixture',invoicePaymentId:'inpay_fixture',
  intentId:'pi_fixture',chargeId:'ch_fixture'};
 const rows=new Map([['fiscalPayments/'+id,payment],['fiscalPayments/'+second,{...payment,operation:second}]]);
 const store={transaction:fn=>{
  const copy=new Map(rows);
  return Promise.resolve(fn({get:async(type,key)=>copy.get(type+'/'+key)??null,
   put:(type,key,value)=>copy.set(type+'/'+key,value)})).then(result=>{
    rows.clear();for(const [k,v] of copy)rows.set(k,v);return result;
  });
 }};
 const annotation={evidenceHash:'d'.repeat(64),cfdi:{uuid:'10000000-1000-1000-1000-100000000000',
  group:null,kind:'individual'}};
 const change={operation:id,kind:'associate',paymentHash:hash(canonical(payment)),previousHash:hash('null'),annotation};
 const args=value=>({change:value,store,identityHash,releaseHash,clock,
  ...approve(annotationContext(value,identityHash,releaseHash),value.kind==='correct'?'b'.repeat(32):value.operation.slice(0,32))});
 const first=args(change);
 assert.equal(await recordFiscalAnnotation(first),1);
 assert.equal(await recordFiscalAnnotation(first),1);
 await assert.rejects(recordFiscalAnnotation(args({...change,operation:second,
  paymentHash:hash(canonical({...payment,operation:second}))})),/assigned/);
 const previous=rows.get('fiscalAnnotations/'+id);
 assert.equal(await recordFiscalAnnotation(args({...change,kind:'correct',previousHash:hash(canonical(previous)),
  annotation:{evidenceHash:'c'.repeat(64)}})),2);
 const receipts=[...rows].filter(([key])=>key.startsWith('fiscalAnnotationReceipts/'));
 assert.equal(receipts.length,2);
 assert.equal(receipts[1][1].previous.cfdi.uuid,annotation.cfdi.uuid);
});

test('bootstrap resumes an interrupted creation from matching inventory and rejects collisions',()=>{
 const {inventory,plan,context,apply}=require('../scripts/aldante-bootstrap.cjs');
 const ids={finance:'aldante-finance',data:'aldante-data'};
 const state=Object.fromEntries(Object.values(ids).map(id=>[id,{apis:new Set(),accounts:[],secrets:[]}]));
 let fail=true,writes=0;
 const run=args=>{
  const id=args.find(arg=>arg.startsWith('--project='))?.slice(10)??args[2];
  const item=state[id];
  if(args[0]==='projects')return {projectId:id,projectNumber:id===ids.finance?'111111111111':'222222222222',lifecycleState:'ACTIVE'};
  if(args[0]==='services'&&args[1]==='list')return [...item.apis].map(name=>({config:{name}}));
  if(args[0]==='iam'&&args[2]==='list')return item.accounts;
  if(args[0]==='secrets'&&args[1]==='list')return item.secrets;
  writes++;
  if(args[0]==='services'){
   assert.equal(item.apis.has(args[2]),false);
   item.apis.add(args[2]);
   if(fail){fail=false;throw Error('Uncertain provider response.');}
  }else if(args[0]==='iam')item.accounts.push({email:args[3]+'@'+id+'.iam.gserviceaccount.com',
   displayName:args.find(arg=>arg.startsWith('--display-name=')).slice(15)});
  else item.secrets.push({name:'projects/'+id+'/secrets/'+args[2],labels:{'aldante-bootstrap':'individual-v1'}});
  return null;
 };
 const saved=plan(inventory(ids,run)),auth=approve(context(saved));
 assert.throws(()=>apply(saved,auth.approval,auth.trustedKey,{run,clock}),/Uncertain/);
 assert.equal(writes,1);
 assert.equal(apply(saved,auth.approval,auth.trustedKey,{run,clock}).status,'bootstrap-verified');
 assert.equal(writes,saved.steps.length);
 state[ids.finance].secrets[0].labels={};
 assert.throws(()=>apply(saved,auth.approval,auth.trustedKey,{run,clock}),/collision/);
 assert.equal(writes,saved.steps.length);
});

test('authorized artifact loads only the selected role and carries no mounted secrets',()=>{
 const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
 const {keyHash}=require('../commercial/live/individual-host.cjs');
 const root=path.join(__dirname,'..');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-role-test-'));
 try{
  const publicKey=generateKeyPairSync('ed25519').publicKey.export({format:'pem',type:'spki'});
  const pinned={...manifest,storage:{bucket:manifest.dataProject+'-planner'},
   accounts:{...manifest.accounts,storage:'aldante-storage@'+manifest.dataProject+'.iam.gserviceaccount.com'},
   transport:{...manifest.transport,dataAppId:'1:8282828282:web:deadae',signingKeyHash:keyHash(publicKey)}};
  const {privateKey,publicKey:trusted}=generateKeyPairSync('ed25519');
  const role='storage',now=Date.now(),approval={...initializationContext(pinned,role),id:'b'.repeat(32),
   issuedAt:now-1000,expiresAt:now+60000};
  approval.signature=sign(null,approvalBytes(approval),privateKey).toString('base64');
  const bundle=path.join(dir,'bundle.json'),out=path.join(dir,'artifact');
  fs.writeFileSync(bundle,JSON.stringify({manifest:pinned,role,approval,publicKey,trustedKey:trusted.export({format:'pem',type:'spki'})}),{mode:0o600});
  execFileSync(process.execPath,['scripts/build-aldante-live.cjs','--out',out,'--authorized-bundle',bundle],{cwd:root});
  const result=execFileSync(process.execPath,['-e',`const role=require(process.argv[1]); const keys=Object.keys(role);
   console.log(JSON.stringify([keys,role[keys[0]].__endpoint.secretEnvironmentVariables??[]]));`,path.join(out,'index.cjs')],
   {env:{...process.env,NODE_PATH:path.join(root,'remote','node_modules')}});
  assert.deepEqual(JSON.parse(result),[['aldantePlannerStorageV1'],[]]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('wrong Google subject and stale reauthentication cannot write an individual identity link',async()=>{
 const {identityLinkHandler}=require('../commercial/live/identity-link.cjs');
 const dataAppId='1:8282828282:web:deadae';
 const joined={...manifest,transport:{...manifest.transport,dataAppId}};
 const now=Math.floor(clock()/1000);
 let subject='1234567891',fresh=now-301,writes=0;
 const proof=(project,appId,realm)=>({
  auth:{verifyIdToken:async()=>({aud:project,iss:'https://securetoken.google.com/'+project,uid:realm,
   email:'same@example.test',email_verified:true,auth_time:fresh,
   firebase:{sign_in_provider:'google.com',identities:{'google.com':[realm==='finance'?'1234567890':subject]}}})},
  appCheck:{verifyToken:async()=>({appId})}
 });
 const link=identityLinkHandler({manifest:joined,side:'finance',clock,store:{bind:async()=>{writes++;}},ports:{
  finance:proof(manifest.financial.projectId,manifest.financial.appId,'finance'),
  data:proof(manifest.dataProject,dataAppId,'data')
 }});
 const req={method:'POST',is:()=>true,headers:{origin:manifest.financial.origin}};
 const result=action=>link({...req,rawBody:Buffer.from(JSON.stringify({action,
  financeToken:'valid',dataToken:'valid',financeCheck:'valid',dataCheck:'valid'}))},
 {set(){},status(code){return {json:()=>code};}});
 assert.equal(await result('link'),409);
 fresh=now;
 assert.equal(await result('link'),409);
 subject='1234567890';
 fresh=now-301;
 assert.equal(await result('link'),409);
 assert.equal(writes,0);
 assert.equal(await result('status'),200);
});

test('five exact commercial pages need independent review and publication signatures',()=>{
 const G=require('../commercial/legal-publication.cjs');
 const {prepareIndividualLegal,publicationContext,approvedIndividualLegal}=require('../commercial/live/individual-legal.cjs');
 const origin=manifest.financial.origin;
 const documents=Object.fromEntries(G.PAGES.map(key=>[key,'# Aldante · Documento técnico\n\n## 1. Alcance\n\nPago técnico de 99 MXN.\n']));
 const details={responsible:'Entidad de verificación técnica',address:'Referencia técnica de comprobación',
  privacyEmail:'contacto.aldante@gmail.com',supportEmail:'contacto.aldante@gmail.com',
  fiscalDisclosure:'Facturación manual mediante el servicio del SAT.'};
 const {pages,review}=prepareIndividualLegal({details,documents,origin,css:''});
 const linked={...manifest,legalHash:review.reviewHash};
 const {privateKey,publicKey}=generateKeyPairSync('ed25519');
 const trustedKey=publicKey.export({type:'spki',format:'pem'});
 const context=publicationContext(review,linked);
 function signed(ctx,id){
  const v={...ctx,id,issuedAt:clock()-1,expiresAt:clock()+100};
  v.signature=sign(null,approvalBytes(v),privateKey).toString('base64');
  return v;
 }
 const reviewApproval=signed(context,'1'.repeat(32));
 const publicationApproval=signed({...context,action:'individual-legal-publication',
  commandHash:G.digest(G.canonical([context.commandHash,G.digest(reviewApproval.id)]))},'2'.repeat(32));
 const inputs={pages,review,manifest:linked,reviewApproval,publicationApproval,trustedKey,now:clock()};
 assert.deepEqual(approvedIndividualLegal(inputs),pages);
 assert.throws(()=>approvedIndividualLegal({...inputs,publicationApproval:reviewApproval}));
 assert.throws(()=>approvedIndividualLegal({...inputs,pages:{...pages,terms:pages.terms+' '}}));
 assert.throws(()=>approvedIndividualLegal({...inputs,now:publicationApproval.expiresAt}));
 assert.doesNotMatch(pages.terms,/Revisión privada|VISTA PRIVADA/);
 assert.throws(()=>prepareIndividualLegal({details,documents:{...documents,terms:documents.terms+'Falta aprobar.'},origin,css:''}));
});

function unifiedManifest(){
 const finance='aldante-finance';
 return {...manifest,identityAuthority:'data-v1',financial:{...manifest.financial,projectId:finance,appId:'1:159565677119:web:abc123'},
  storage:{bucket:'aldante-data-planner'},
  accounts:Object.fromEntries(['user','webhook','worker','publisher','receiver','storage'].map(role=>
   [role,'aldante-'+role+'@'+(['receiver','storage'].includes(role)?manifest.dataProject:finance)+'.iam.gserviceaccount.com'])),
  secretVersions:Object.fromEntries(Object.entries(manifest.secretVersions).map(([key,value])=>[key,value.replace('aldante-example',finance)])),
  transport:{...manifest.transport,dataAppId:'1:540357680294:web:def456',signingKeyHash:'a'.repeat(64)}};
}

test('unified Data pins the dedicated bucket without changing the historical manifest contract',()=>{
 const unified=unifiedManifest();
 assert.doesNotThrow(()=>validateManifest(unified));
 const standard={...unified,storage:{bucket:'aldante-data.firebasestorage.app'}};
 assert.throws(()=>validateManifest(standard),/dedicated Aldante Data bucket/);
 assert.throws(()=>validateManifest({...unified,storage:{bucket:'aldante-finance-planner'}}),/dedicated Aldante Data bucket/);
 const {identityAuthority,...historical}=standard;
 assert.doesNotThrow(()=>validateManifest(historical));
});

test('Finanzas uses only the verified Data authority and App Check for both providers',async()=>{
 const m=unifiedManifest();
 assert.throws(()=>validateManifest({...m,transport:{...m.transport,dataAppId:'1:123:web:abc'}}));
 const {handlers}=require('../commercial/live/runtime.cjs');
 const appId=m.transport.dataAppId;
 let claims={aud:m.dataProject,iss:'https://securetoken.google.com/'+m.dataProject,uid:'synthetic',email_verified:true};
 let verifiedApp=appId,revoked=false;
 const {user}=handlers({config:m.financial,project:m.financial.projectId,identityAuthority:{project:m.dataProject,appId},
  verifyAuth:async(_token,check)=>{assert.equal(check,true);if(revoked)throw Error();return claims;},
  verifyAppCheck:async()=>({appId:verifiedApp}),service:{membership:async uid=>({uid})}});
 const req={method:'POST',is:()=>true,headers:{origin:m.financial.origin,authorization:'Bearer fixture','x-firebase-appcheck':'fixture'},
  rawBody:Buffer.from('{}'),body:{action:'membership',uid:'injected'}};
 async function call(){
  const out={};await user(req,{set(){},status(code){out.code=code;return this;},json(body){out.body=body;},end(){}});return out;
 }
 for(const sign_in_provider of ['password','google.com']){
  claims={...claims,firebase:{sign_in_provider}};
  assert.deepEqual(await call(),{code:200,body:{result:{uid:'synthetic'}}});
 }
 claims={...claims,email_verified:false};assert.equal((await call()).code,401);
 claims={...claims,email_verified:true,aud:m.financial.projectId};assert.equal((await call()).code,401);
 claims={...claims,aud:m.dataProject};verifiedApp=m.financial.appId;assert.equal((await call()).code,401);
 verifiedApp=appId;revoked=true;assert.equal((await call()).code,401);
 req.method='OPTIONS';assert.equal((await call()).code,204);
 req.headers.origin='https://foreign.example';assert.equal((await call()).code,403);
 req.method='POST';assert.equal((await call()).code,403);
 req.headers.origin=m.financial.origin;req.method='GET';assert.equal((await call()).code,400);
});

test('signed continuous admission survives RPC counter changes and cannot reset an admitted UID',async()=>{
 const {storageContext,applyStorageControl,admissionState}=require('../commercial/live/data-storage-admin.cjs');
 const {canonical}=require('../commercial/legal-publication.cjs');
 const {hash}=require('../remote/contract.cjs');
 const {blank}=require('./helpers/private-beta.cjs').P;
 const m=unifiedManifest(),f=require('./helpers/lifecycle.cjs').lifecyclePorts();
 const root={release:m.releaseHash,policyHash:hash(JSON.stringify(require('../beta/settings.json').proposal)),
  admitted:1,enabled:true,writesEnabled:true,usage:blank()};
 f.docs.set('aldanteStorage/control',root);
 const command={id:'synthetic-admit-operation',action:'admit-live',uid:'data_NEW',expected:hash(canonical(admissionState(root)))};
 const o={manifest:m,command,db:f.db,clock,...approve(storageContext(m,command))};
 await assert.rejects(applyStorageControl(o),/Verified Data/);
 root.usage.dayRpc=15;
 const run=()=>applyStorageControl({...o,verifyAdmission:async uid=>uid==='data_NEW'});
 const first=await run();
 assert.deepEqual(await run(),first);
 const state=f.docs.get('aldanteStorage/control');
 assert.equal(state.admitted,2);
 assert.equal(state.writesEnabled,true);
 assert.equal(state.usage.dayRpc,15);
 assert.deepEqual(f.docs.get('aldanteStorageUsage/data_NEW'),blank());
 const retry={...command,id:'synthetic-other-operation',expected:hash(canonical(admissionState(state)))};
 await assert.rejects(applyStorageControl({...o,command:retry,...approve(storageContext(m,retry)),verifyAdmission:async()=>true}),/no reset/);
});

test('commercial maintenance lease blocks new requests and releases only its own completed work',async()=>{
 const {withStorageLease}=require('../commercial/live/storage-capacity.cjs');
 const f=require('./helpers/lifecycle.cjs').lifecyclePorts(),m=unifiedManifest(),uid='test-owner';
 const options={db:f.db,release:m.releaseHash,uid};
 f.docs.set('aldanteStorage/control',{release:m.releaseHash,enabled:true});
 f.docs.set('aldanteStorageMembers/'+uid,{uid,enabled:true,version:1});
 let finish;
 const pending=new Promise(resolve=>{finish=resolve;});
 let entered;
 const started=new Promise(resolve=>{entered=resolve;});
 const work=withStorageLease({...options,run:async()=>{entered();await pending;}});
 await started;
 const prefix='users/'+uid+'/lifecycle/';
 assert.equal(Object.keys(f.docs.get(prefix+'leases').active).length,1);
 f.docs.set(prefix+'lock',{operationId:'synthetic-protection'});
 await assert.rejects(withStorageLease({...options,run:()=>assert.fail()}),{code:'unavailable'});
 finish();await work;
 assert.deepEqual(f.docs.get(prefix+'leases').active,{});
 assert(f.docs.has(prefix+'lock'));
});

test('unified Gen2 accepts exact role audiences at the Cloud Run root without changing legacy paths',()=>{
 const m=unifiedManifest();
 m.transport={...m.transport,
  audience:'https://aldante-entitlement-receiver-v1-fixture-uc.a.run.app',
  schedulerAudience:'https://aldante-commercial-reconcile-v1-159565677119.us-central1.run.app',
  publisherJobAudience:'https://aldante-entitlement-publisher-v1-159565677119.us-central1.run.app'};
 assert.doesNotThrow(()=>validateManifest(m));
 const opts={audience:m.transport.audience,caller:m.transport.publisherSubject};
 assert.equal(typeof require('../commercial/live/entitlement-transport.cjs').entitlementReceiver(opts),'function');
 for(const bad of [m.transport.schedulerAudience,m.transport.audience+'?x=1',
  m.transport.audience.replace('aldante-entitlement-receiver-v1-','unrelated-')]){
  assert.throws(()=>validateManifest({...m,transport:{...m.transport,audience:bad}}),/Invalid service audience/);
 }
});

test('private candidate binds the observed direct endpoints and pins two distinct providers without approving operations',()=>{
 const {prepareAcceptance}=require('../scripts/aldante-private-acceptance.cjs');
 const {launchRoutes}=require('../scripts/aldante-launch-routes.cjs');
 const m=unifiedManifest(),routes=launchRoutes();
 m.transport={...m.transport,
  audience:'https://aldante-entitlement-receiver-v1-540357680294.us-central1.run.app',
  schedulerAudience:'https://aldante-commercial-reconcile-v1-159565677119.us-central1.run.app',
  publisherJobAudience:'https://aldante-entitlement-publisher-v1-159565677119.us-central1.run.app',
  dataAppId:'1:540357680294:web:0c412cb9616ef4ec13e867'};
 const observed={storage:routes.storage.url,user:routes.user.url,webhook:routes.webhook.url,
  receiver:m.transport.audience,worker:m.transport.schedulerAudience,publisher:m.transport.publisherJobAudience};
 const accounts=[{uid:'private-fixture-a',provider:'google.com'},{uid:'private-fixture-b',provider:'password'}];
 const plan=prepareAcceptance(m,observed,accounts);
 assert.equal(plan.roles.length,6);
 assert.equal(plan.authorized,false);
 assert(plan.roles.every(row=>row.ingress==='ALLOW_INTERNAL_ONLY'));
 assert.equal(JSON.stringify(plan).includes(accounts[0].uid),false);
 assert.throws(()=>prepareAcceptance(m,{...observed,storage:observed.storage+'/path'},accounts),/Observed endpoints/);
 assert.throws(()=>prepareAcceptance(m,observed,[accounts[0],{...accounts[1],uid:accounts[0].uid}]),/two distinct/);
 assert.throws(()=>prepareAcceptance({...m,fiscalMode:'manual-sat'},observed,accounts),/closed Data-authority/);
});

test('closed manifest assembly binds exact release bytes and legal review without activating a control',()=>{
 const G=require('../commercial/legal-publication.cjs');
 const {prepare}=require('../scripts/prepare-aldante-closed-manifest.cjs');
 const m=unifiedManifest(),release=Buffer.from('synthetic release receipt');
 const input={financial:m.financial,accounts:m.accounts,secretVersions:m.secretVersions,
  endpoints:{receiver:'https://aldante-entitlement-receiver-v1-540357680294.us-central1.run.app',
   worker:'https://aldante-commercial-reconcile-v1-159565677119.us-central1.run.app',
   publisher:'https://aldante-entitlement-publisher-v1-159565677119.us-central1.run.app'},
  subjects:{publisher:m.transport.publisherSubject,scheduler:m.transport.schedulerSubject}};
 const pages=Object.fromEntries(G.PAGES.map(name=>[name,`<html>${name}</html>`]));
 const review={version:'individual-mx-legal-v1',origin:m.financial.origin,
  files:Object.fromEntries(G.PAGES.map(name=>[name,{sha256:G.digest(pages[name]),bytes:Buffer.byteLength(pages[name])}]))};
 review.reviewHash=G.digest(G.canonical(review));
 const {publicKey}=generateKeyPairSync('ed25519');
 const pem=publicKey.export({type:'spki',format:'pem'});
 const closed=prepare(input,release,G.digest(release),review,pages,pem);
 assert.equal(closed.fiscalMode,'pending');
 assert(Object.values(closed.controls).every(value=>value===false));
 assert.throws(()=>prepare(input,release,'0'.repeat(64),review,pages,pem),/release evidence/);
 assert.throws(()=>prepare(input,release,G.digest(release),review,{...pages,terms:'tampered'},pem),/Legal files/);
});
