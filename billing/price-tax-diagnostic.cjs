'use strict';
// Read-only analysis; the original writer and its canonicalization stay intact.
const T=require('./price-tax-update.cjs'),{priceCheck,id}=require('./policy.cjs'),settings=require('./settings.json');
const ORIGINAL_HASH='aa07eaacec9bfc8b5fc12597994c370758f021e9e028d64807c7830d4a09b130';
const OPERATION='89264103-723f-4bc7-8cca-b0b32cfbcdb1';
const EVENT='evt_1UlKPBJZxBh02PkhXOxjELZM',CREATED=Date.parse('2026-12-11T03:21:56Z')/1000;
const body=p=>{const x=JSON.parse(JSON.stringify(p));delete x.lastResponse;return x;};
const stable=p=>{const x=body(p);delete x.tax_behavior;return x;};
const same=(a,b)=>T.digest(a)===T.digest(b);
function journalCheck(j){if(!j||j.version!==1||j.operationId!==OPERATION||j.planHash!==ORIGINAL_HASH||j.phase!=='write-intent'||j.beforeTaxBehavior!=='unspecified'||!['beforePriceHash','stablePriceHash','productHash'].every(k=>/^[a-f0-9]{64}$/.test(j[k])))throw Error('Original uncertain journal required.');}
function productValid(p){return !!p&&!p.deleted&&p.object==='product'&&p.id===T.TARGET.productId&&p.livemode===false&&p.active===true;}
function priceValid(p){try{if(!p||p.deleted||p.object!=='price'||p.livemode!==false)return false;priceCheck({...p,product:typeof p.product==='string'?p.product:p.product?.id},{priceId:T.TARGET.priceId,productId:T.TARGET.productId,currency:T.TARGET.currency,monthlyAmount:T.TARGET.amount});return p.recurring.trial_period_days==null&&(!p.currency_options||Object.keys(p.currency_options).every(k=>k==='mxn'));}catch{return false;}}
function hypotheses(price,product,j){
 const root=body(price);root.tax_behavior='unspecified';
 const mirror=body(root),option=price.currency_options?.mxn;
 const mirrorEligible=price.tax_behavior==='inclusive'&&option&&typeof option==='object'&&!Array.isArray(option)&&option.tax_behavior==='inclusive'&&Object.keys(price.currency_options).length===1;
 if(mirrorEligible)mirror.currency_options.mxn.tax_behavior='unspecified';
 return{priceStableMatches:T.digest(stable(price))===j.stablePriceHash,productMatches:T.digest(body(product))===j.productHash,rootOnlyBeforeFullMatches:T.digest(root)===j.beforePriceHash,
  mxnMirrorCandidateEligible:!!mirrorEligible,mxnMirrorBeforeStableMatches:!!mirrorEligible&&T.digest(stable(mirror))===j.stablePriceHash,mxnMirrorBeforeFullMatches:!!mirrorEligible&&T.digest(mirror)===j.beforePriceHash};
}
function eventCheck(e){
 const p=e?.data?.object,previous=e?.data?.previous_attributes;
 const checks={identity:e?.id===EVENT,type:e?.type==='price.updated',sandbox:e?.livemode===false&&!e?.account,apiVersion:e?.api_version===T.API,time:e?.created===CREATED,
  price:priceValid(p)&&p.tax_behavior==='inclusive',previousRootOnly:!!previous&&Object.keys(previous).length===1&&previous.tax_behavior==='unspecified',
  requestMatches:e?.request?.idempotency_key==='fh_tax_'+T.hash(ORIGINAL_HASH+':'+OPERATION)};
 const priorKeys=previous&&typeof previous==='object'?Object.keys(previous).sort().join(','):'';
 return{status:Object.values(checks).every(Boolean)?'valid':'not-verified',checks,createdUTC:Number.isSafeInteger(e?.created)&&e.created>=0&&e.created<=253402300799?new Date(e.created*1000).toISOString():null,previousChangeShape:priorKeys==='tax_behavior'?'root-tax-only':priorKeys==='currency_options,tax_behavior'?'root-and-currency-options':priorKeys?'other-fields-present':'missing',requestKeyPresent:typeof e?.request?.idempotency_key==='string',renderedApiVersion:typeof e?.api_version==='string'&&/^20[0-9]{2}-[0-9]{2}-[0-9]{2}(?:\.[a-z]+)?$/.test(e.api_version)?e.api_version:'unrecognized',typeRepresentation:e?.type==='price.updated'?'price.updated':e?.type==='v1.price.updated'?'v1.price.updated-label':'unrecognized'};
}
function portalChecks(p){const f=p?.features;return{identity:!!p&&!p.deleted&&p.id===settings.portalConfigurationId,sandbox:p?.livemode===false,active:p?.active===true,returnURL:p?.default_return_url===settings.returnOrigin+'/',cancellationAtPeriodEnd:f?.subscription_cancel?.enabled===true&&f.subscription_cancel.mode==='at_period_end',noProration:f?.subscription_cancel?.proration_behavior==='none',noSubscriptionUpdate:f?.subscription_update?.enabled===false,noPause:f?.subscription_pause?.enabled===false,noCustomerUpdate:f?.customer_update?.enabled===false,paymentMethodUpdate:f?.payment_method_update?.enabled===true,invoiceHistory:f?.invoice_history?.enabled===true};}
const portalValid=p=>Object.values(portalChecks(p)).every(Boolean);
function methodsChecks(pm,pmId){return{identity:!!pm&&!pm.deleted&&id(pm.id,'pmc'),sandbox:pm?.livemode===false,active:pm?.active===true,standalone:pm?.application===null,referenceMatches:!!pm&&(!pmId||pm.id===pmId),cardAvailable:pm?.card?.available===true,cardOn:pm?.card?.display_preference?.value==='on',otherMethodsOff:!!pm&&!Object.entries(pm).some(([k,v])=>v&&typeof v==='object'&&'display_preference'in v&&!['card','apple_pay','google_pay'].includes(k)&&v.display_preference?.value!=='off')};}
const methodsValid=(pm,id)=>Object.values(methodsChecks(pm,id)).every(Boolean);
function changedPaths(before,after,kind){
 const keys=kind==='price'?['active','billing_scheme','created','currency','currency_options','custom_unit_amount','id','livemode','lookup_key','metadata','nickname','object','product','recurring','tax_behavior','tiers','tiers_mode','transform_quantity','type','unit_amount','unit_amount_decimal']:['active','created','default_price','description','id','images','livemode','marketing_features','metadata','name','object','package_dimensions','shippable','statement_descriptor','tax_code','type','unit_label','updated','url'];
 const a=body(before),b=body(after),different=k=>Object.hasOwn(a,k)!==Object.hasOwn(b,k)||Object.hasOwn(a,k)&&!same(a[k],b[k]);
 const all=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(different),known=all.filter(k=>keys.includes(k));
 if(known.includes('currency_options')&&a.currency_options?.mxn&&b.currency_options?.mxn&&Object.keys(a.currency_options).length===1&&Object.keys(b.currency_options).length===1){
  const fields=['tax_behavior','unit_amount','unit_amount_decimal','custom_unit_amount','tiers'];const x=a.currency_options.mxn,y=b.currency_options.mxn;
  const delta=[...new Set([...Object.keys(x),...Object.keys(y)])].filter(k=>Object.hasOwn(x,k)!==Object.hasOwn(y,k)||Object.hasOwn(x,k)&&!same(x[k],y[k]));
  if(delta.every(k=>fields.includes(k))){known.splice(known.indexOf('currency_options'),1);known.push(...delta.map(k=>'currency_options.mxn.'+k));}
 }
 return{knownPaths:known.sort(),unknownRootParameterCount:all.filter(k=>!keys.includes(k)).length};
}
function historical(evidence,j){
 if(!evidence)return{provided:false,originalFailure:{price:null,product:null},cause:'not-proven-without-original-post-GETs'};
 const before=evidence.priceBefore?.body,pBefore=evidence.productBefore?.body,after=evidence.priceAfter?.body,pAfter=evidence.productAfter?.body;
 const beforeMatched=!!before&&T.digest(body(before))===j.beforePriceHash&&T.digest(stable(before))===j.stablePriceHash;
 const productBeforeMatched=!!pBefore&&T.digest(body(pBefore))===j.productHash;
 const priceComparable=!!after&&priceValid(after)&&after.tax_behavior==='inclusive',productComparable=!!pAfter&&productValid(pAfter);
 const priceMismatch=priceComparable?T.digest(stable(after))!==j.stablePriceHash:null,productMismatch=productComparable?T.digest(body(pAfter))!==j.productHash:null;
 let specificMirrorOnly=null;
 if(beforeMatched&&after){const h=hypotheses(after,pBefore||{},j);specificMirrorOnly=priceValid(before)&&priceValid(after)&&before.tax_behavior==='unspecified'&&h.mxnMirrorBeforeFullMatches&&h.mxnMirrorBeforeStableMatches;}
 return{provided:true,provenance:'owner-supplied-private-GET-bodies',beforePriceMatches:beforeMatched,beforeProductMatches:productBeforeMatched,
  originalFailure:{price:priceMismatch,product:productMismatch},postGETsComplete:priceComparable&&productComparable,priceDifferenceOnlyTwoTaxPaths:specificMirrorOnly,
  suppliedPostPriceDifferences:beforeMatched&&priceComparable?changedPaths(before,after,'price'):null,suppliedPostProductDifferences:productBeforeMatched&&productComparable?changedPaths(pBefore,pAfter,'product'):null,
  conflictsWithNarrowReconciliation:!!before&&!beforeMatched||!!pBefore&&!productBeforeMatched||!!after&&(!priceComparable||priceMismatch&&!specificMirrorOnly)||!!pAfter&&(!productComparable||productMismatch),
  cause:after&&pAfter?(priceMismatch&&productMismatch?'price-and-product-mismatch':priceMismatch?'price-mismatch':productMismatch?'product-mismatch':'no-mismatch-in-supplied-post-GETs'):'not-proven-without-original-post-GETs'};
}
function evidenceCheck(value){
 if(!value||value.format!=='fullhouse-stripe-price-tax-GET-evidence-v1'||Object.keys(value).some(k=>!['format','priceBefore','productBefore','priceAfter','productAfter'].includes(k)))throw Error('Evidence format unsupported; omit credentials/headers.');
 for(const name of ['priceBefore','productBefore','priceAfter','productAfter'])if(value[name]){const x=value[name];if(!x||Object.keys(x).sort().join(',')!=='apiVersion,body,parameters'||x.apiVersion!==T.API||!same(x.parameters,name.startsWith('price')?T.READ:{})||!x.body||typeof x.body!=='object'||Array.isArray(x.body))throw Error('Same API/query/body is required.');}
 return value;
}
function readOnlyClient(sdk){return Object.freeze({account:()=>sdk.accounts.retrieve(),product:()=>sdk.products.retrieve(T.TARGET.productId),price:()=>sdk.prices.retrieve(T.TARGET.priceId,T.READ),event:()=>sdk.events.retrieve(EVENT),portal:()=>sdk.billingPortal.configurations.retrieve(settings.portalConfigurationId),methods:id=>id?sdk.paymentMethodConfigurations.retrieve(id):sdk.paymentMethodConfigurations.list({limit:20})});}
async function diagnose({read,journal,evidence=null}){
 journalCheck(journal);if(evidence)evidenceCheck(evidence);
 const report={version:1,writes:false,originalOperationId:OPERATION,originalPlanHash:ORIGINAL_HASH,originalUncertaintyPreserved:true,historical:historical(evidence,journal)};
 const take=async fn=>{try{return{ok:true,value:await fn()};}catch(e){return{ok:false,httpStatus:[400,401,403,404,409,429,500,502,503,504].includes(e?.statusCode)?e.statusCode:null};}};
 const a=await take(read.account);report.account={status:a.ok&&a.value?.id===T.TARGET.accountId?'valid':'not-verified'};
 if(report.account.status!=='valid')return{...report,status:'account-blocked',currentPrice:{status:'not-checked'},event:{status:'not-checked'},portal:{status:'not-checked'},methods:{status:'not-checked'},reconciliation:{status:'indeterminate',reconciled:false}};
 const product=await take(read.product),price=await take(read.price),event=await take(read.event),portal=await take(read.portal);
 report.currentProduct={status:product.ok&&productValid(product.value)?'valid':'not-verified'};
 const mxnMatches=price.ok&&(!price.value?.currency_options?.mxn||price.value.currency_options.mxn.tax_behavior==='inclusive');
 report.currentPrice={status:price.ok&&priceValid(price.value)&&price.value.tax_behavior==='inclusive'&&mxnMatches?'valid':'not-verified',inclusive:price.ok&&price.value.tax_behavior==='inclusive',scopeVerified:price.ok&&priceValid(price.value),defaultCurrencyTaxCompatible:mxnMatches,taxBehavior:!price.ok?'not-read':['inclusive','exclusive','unspecified'].includes(price.value?.tax_behavior)?price.value.tax_behavior:price.value?.tax_behavior===null?'null':'missing-or-unrecognized'};
 report.event=event.ok?eventCheck(event.value):{status:'not-verified',httpStatus:event.httpStatus};
 report.portal={status:portal.ok&&portalValid(portal.value)?'valid':'not-verified',checks:portal.ok?portalChecks(portal.value):null,httpStatus:portal.ok?null:portal.httpStatus};
 report.methods={status:'not-checked'};
 if(portal.ok&&portal.value?.id===settings.portalConfigurationId&&portal.value.livemode===false&&!portal.value.deleted){
  const pmId=portal.value.features?.payment_method_update?.payment_method_configuration;
  if(pmId==null||id(pmId,'pmc')){
   const pm=await take(()=>read.methods(pmId));let selected=null,inventoryComplete=false,uniqueSelection=false;
   if(pm.ok&&pmId){selected=pm.value;inventoryComplete=true;uniqueSelection=true;}
   else if(pm.ok&&pm.value?.has_more===false&&Array.isArray(pm.value.data)&&pm.value.data.length<=20){inventoryComplete=true;const defaults=pm.value.data.filter(x=>x?.is_default===true&&x.application===null);uniqueSelection=defaults.length===1;if(uniqueSelection)selected=defaults[0];}
   report.methods={status:methodsValid(selected,pmId)?'valid':'not-verified',selection:pmId?'explicit':'unique-default',inventoryComplete,uniqueSelection,checks:methodsChecks(selected,pmId),httpStatus:pm.ok?null:pm.httpStatus};
  }
 }
 const scoped=report.currentProduct.status==='valid'&&report.currentPrice.status==='valid';
 const comparablePrice=price.ok&&price.value?.id===T.TARGET.priceId&&price.value.object==='price'&&price.value.livemode===false,comparableProduct=product.ok&&product.value?.id===T.TARGET.productId&&product.value.object==='product'&&product.value.livemode===false;
 report.comparison=comparablePrice&&comparableProduct?hypotheses(price.value,product.value,journal):{priceStableMatches:comparablePrice?T.digest(stable(price.value))===journal.stablePriceHash:null,productMatches:comparableProduct?T.digest(body(product.value))===journal.productHash:null};
 report.currentDifferencesFromExportedBefore={price:report.historical.beforePriceMatches&&comparablePrice?changedPaths(evidence.priceBefore.body,price.value,'price'):null,product:report.historical.beforeProductMatches&&comparableProduct?changedPaths(evidence.productBefore.body,product.value,'product'):null};
 const h=report.comparison,provenance=report.event.status==='valid'&&!report.historical.conflictsWithNarrowReconciliation;
 const strict=scoped&&h.productMatches&&h.priceStableMatches&&h.rootOnlyBeforeFullMatches;
 const mirror=scoped&&h.productMatches&&!h.priceStableMatches&&h.mxnMirrorBeforeStableMatches&&h.mxnMirrorBeforeFullMatches;
 report.reconciliation={status:provenance&&strict?'reconciled-exact-baseline':provenance&&mirror?'reconciled-default-MXN-tax-projection':'indeterminate',reconciled:provenance&&(strict||mirror),
  acceptedDifferencePaths:provenance&&mirror?['tax_behavior','currency_options.mxn.tax_behavior']:provenance&&strict?['tax_behavior']:[],
  causalAbsenceOfOtherWritersProven:false};
 report.status=report.reconciliation.reconciled&&report.portal.status==='valid'&&report.methods.status==='valid'?'read-only-checks-confirmed':'read-only-checks-incomplete';
 return report;
}
module.exports={ORIGINAL_HASH,OPERATION,EVENT,CREATED,body,stable,journalCheck,evidenceCheck,hypotheses,eventCheck,portalChecks,portalValid,methodsChecks,methodsValid,changedPaths,historical,readOnlyClient,diagnose};
