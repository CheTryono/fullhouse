'use strict';
// Separate operator tool. Never imported by the Planner, Hosting or Functions.
const {createHash}=require('node:crypto'),{priceCheck}=require('./policy.cjs');
const TARGET=Object.freeze({accountId:'acct_1Ukyj3JZxBh02Pkh',productId:'prod_VmqjeSaj3zZ9iI',priceId:'price_1UlH2DJZxBh02Pkh8B1zKm9x',amount:9900,currency:'mxn',interval:'month',intervalCount:1});
const API='2026-11-18.endive',SDK='23.3.0';
const READ=Object.freeze({expand:Object.freeze(['currency_options'])});
const UPDATE=Object.freeze({tax_behavior:'inclusive'});
const hash=x=>createHash('sha256').update(x).digest('hex');
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x;}
const digest=x=>hash(JSON.stringify(canonical(x)));
function publicPrice(p){const x=JSON.parse(JSON.stringify(p));delete x.lastResponse;return x;}
function stablePrice(p){const x=publicPrice(p);delete x.tax_behavior;return x;}
class Stop extends Error{constructor(status){super(status);this.status=status;}}
const stop=status=>{throw new Stop(status);};
function modeObject(v){if(!v||v.deleted||v.livemode!==false)stop('sandbox-object-required');return v;}
function checkProduct(p){modeObject(p);if(p.id!==TARGET.productId||p.object!=='product'||p.active!==true)stop('product-precondition-mismatch');}
function checkPrice(p){
 modeObject(p);if(p.object!=='price')stop('price-precondition-mismatch');
 try{priceCheck({...p,product:typeof p.product==='string'?p.product:p.product?.id},{priceId:TARGET.priceId,productId:TARGET.productId,currency:TARGET.currency,monthlyAmount:TARGET.amount});}catch{stop('price-precondition-mismatch');}
 if(p.recurring.trial_period_days!=null||p.currency_options&&Object.keys(p.currency_options).some(k=>k!=='mxn'))stop('price-scope-requires-review');
 if(!['unspecified','inclusive','exclusive'].includes(p.tax_behavior))stop('tax-behavior-indeterminate');
}
function makeClient(secretKey,httpClient){
 if(!/^rk_test_[A-Za-z0-9]+$/.test(secretKey||''))stop('restricted-test-key-required');
 const Stripe=require('stripe');if(require('./node_modules/stripe/package.json').version!==SDK||require('./node_modules/stripe/cjs/apiVersion.js').ApiVersion!==API)stop('sdk-version-mismatch');
 return new Stripe(secretKey,{apiVersion:API,maxNetworkRetries:0,timeout:15000,...(httpClient?{httpClient}:{})});
}
// Dependency injection is solely for local tests; the CLI cannot select SDK/host.
async function execute({sdk,plan,record,verifyOnly=false,clock=Date.now}){
 let attempted=false;
 const base={version:1,operationId:plan.operationId,planHash:plan.planHash,mode:'test',requestTaxBehavior:'inclusive'};
 const good=(status,extra={})=>({...base,status,verified:true,...extra});
 const checkAccount=async()=>{const a=await sdk.accounts.retrieve();if(a?.id!==TARGET.accountId)stop('account-mismatch');};
 const getPrice=async()=>{const p=await sdk.prices.retrieve(TARGET.priceId,READ);checkPrice(p);return p;};
 async function finalCheck(before,productHash){
  await checkAccount();const product=await sdk.products.retrieve(TARGET.productId);checkProduct(product);
  const after=await getPrice();
  if(after.tax_behavior!=='inclusive')stop('inclusive-not-observed');
  if(digest(stablePrice(after))!==before||digest(publicPrice(product))!==productHash)stop('other-parameters-changed');
  return {priceHash:digest(publicPrice(after)),stablePriceHash:before,productHash,taxBehavior:'inclusive',otherPriceParametersUnchanged:true};
 }
 try{
  const prior=await record.read();
  if(verifyOnly){
   if(!prior||prior.version!==1||prior.operationId!==plan.operationId||prior.planHash!==plan.planHash||!['write-intent','complete'].includes(prior.phase)||! /^[a-f0-9]{64}$/.test(prior.stablePriceHash)||! /^[a-f0-9]{64}$/.test(prior.productHash))stop('recovery-record-required');
   const proof=await finalCheck(prior.stablePriceHash,prior.productHash);
   const result=good('tax-inclusive-recovery-verified',{...proof,writes:false,writeAttempted:false,priorWriteMayHaveOccurred:true});
   if(prior.phase!=='complete')await record.complete({...prior,phase:'complete',recovery:result,verifiedAtMs:clock()});
   return result;
  }
  if(prior)stop('read-only-recovery-required');
  await checkAccount();const product=await sdk.products.retrieve(TARGET.productId);checkProduct(product);
  const first=await getPrice(),stable=digest(stablePrice(first)),productHash=digest(publicPrice(product));
  if(first.tax_behavior==='exclusive')stop('exclusive-price-blocked');
  if(first.tax_behavior==='inclusive')return good('tax-inclusive-already-set',{...await finalCheck(stable,productHash),writes:false,writeAttempted:false});
  // Stripe has no conditional-update/CAS for a Price. Narrow the race and detect
  // all observed net differences afterwards; never rewrite another parameter.
  const current=await getPrice();
  if(digest(stablePrice(current))!==stable)stop('preconditions-changed');
  if(current.tax_behavior==='exclusive')stop('exclusive-price-blocked');
  if(current.tax_behavior==='inclusive')return good('tax-inclusive-already-set',{...await finalCheck(stable,productHash),writes:false,writeAttempted:false});
  const intent={version:1,operationId:plan.operationId,planHash:plan.planHash,phase:'write-intent',beforeTaxBehavior:'unspecified',beforePriceHash:digest(publicPrice(current)),stablePriceHash:stable,productHash,preparedAtMs:clock()};
  // Must be exclusive and durable before the sole possible POST. Any existing
  // intent fences a second process/retry, including a crashed original process.
  await record.intent(intent);
  attempted=true;
  const response=await sdk.prices.update(TARGET.priceId,UPDATE,{idempotencyKey:'fh_tax_'+hash(plan.planHash+':'+plan.operationId)});
  checkPrice(response);
  if(response.tax_behavior!=='inclusive')stop('update-response-mismatch');
  // POST response need not include GET expansions. Only the fresh GET with the
  // same expansion may prove that all other returned parameters are unchanged.
  const proof=await finalCheck(stable,productHash);
  const result=good('tax-inclusive-update-verified',{...proof,writes:true,writeAttempted:true});
  await record.complete({...intent,phase:'complete',result,verifiedAtMs:clock()});
  return result;
 }catch(e){
  return{...base,status:attempted?'tax-update-uncertain':verifyOnly?'tax-recovery-not-verified':'tax-update-stopped',reason:e instanceof Stop?e.status:'provider-or-local-operation-failed',verified:false,writes:attempted?null:false,writeAttempted:attempted,priceMayHaveChanged:attempted||verifyOnly||e?.status==='read-only-recovery-required',requiresReadOnlyRecovery:attempted||e?.status==='read-only-recovery-required'};
 }
}
module.exports={TARGET,API,SDK,READ,UPDATE,digest,hash,makeClient,execute,Stop};
