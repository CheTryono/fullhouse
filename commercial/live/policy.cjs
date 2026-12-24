'use strict';

const {hash}=require('../../remote/contract.cjs');
const sandbox=require('../../billing/settings.json');
const {POLICY}=require('../../billing/commercial-policy.cjs');

const DEFAULTS=Object.freeze({mode:'live',deployment:false,secrets:false,management:false,webhooks:false,checkout:false,admissions:false});
const ACTIONS=Object.keys(DEFAULTS).filter(key=>key!=='mode');
const APPROVALS=['legal','fiscal','privacySupport','renewalDelivery','cancellationRefunds','operationalAcceptance'];
const HEX=/^[a-f0-9]{64}$/;
const ID=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{4,120}$').test(value);
const assert=(condition,message)=>{if(!condition)throw Error(message);};
const keys=(value,expected)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===expected.length&&expected.every(key=>Object.hasOwn(value,key));
const digest=value=>hash(JSON.stringify(value));

function validateIdentity(config, projectObserved) {
 const fields=['mode','projectId','appId','origin','accountId','productId','priceId','portalId','userSecret','reconcileSecret','webhookSecret','userAccount','webhookAccount'];
 assert(keys(config,fields)&&config.mode==='live','Expected an explicit Live identity.');
 assert(typeof config.projectId==='string'&&/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(config.projectId)&&config.projectId===projectObserved&&config.projectId!==sandbox.projectId&&!/(?:demo|staging|sandbox|test)/i.test(config.projectId),'Live project does not match.');
 const origin=new URL(config.origin);
 assert(origin.protocol==='https:'&&origin.origin===config.origin&&!/(?:localhost|staging|sandbox|test)/i.test(origin.hostname)&&origin.hostname.includes('.')&&!/^[\d.]+$/.test(origin.hostname),'Invalid Live origin.');
 assert(typeof config.appId==='string'&&/^1:\d+:web:[0-9a-f]+$/.test(config.appId)&&config.appId.split(':')[1]!==sandbox.appId.split(':')[1],'Live Firebase application does not match.');
 for(const [field,prefix,previous] of [['accountId','acct','acct_1Ukyj3JZxBh02Pkh'],['productId','prod',sandbox.productId],['priceId','price',sandbox.priceId],['portalId','bpc',sandbox.portalConfigurationId]]) {
  assert(ID(config[field],prefix)&&config[field]!==previous,'Live catalog must be isolated.');
 }
 const secretPrefix='projects/'+config.projectId+'/secrets/ALDANTE_STRIPE_LIVE_';
 for(const [field,role] of [['userSecret','USER'],['reconcileSecret','RECONCILE'],['webhookSecret','WEBHOOK']]){
  const value=config[field];
  assert(typeof value==='string'&&value.startsWith(secretPrefix+role+'/versions/')&&/^[1-9][0-9]*$/.test(value.slice((secretPrefix+role+'/versions/').length)),'Live secret must pin a numeric version.');
 }
 for(const [field,role] of [['userAccount','user'],['webhookAccount','webhook']]){
  assert(config[field]==='aldante-billing-'+role+'@'+config.projectId+'.iam.gserviceaccount.com','Live service identities must be distinct.');
 }
 return digest(fields.map(key=>config[key]));
}

function validateCatalog(config,{account,product,price,portal}){
 assert(account?.id===config.accountId&&account.charges_enabled===true&&account.details_submitted===true,'Live Stripe account not verified.');
 assert(product?.id===config.productId&&product.livemode===true&&product.active===true&&product.name==='Aldante Premium','Live product not verified.');
 assert(price?.id===config.priceId&&price.livemode===true&&price.active===true&&price.product===config.productId&&price.tax_behavior==='inclusive'&&price.unit_amount===POLICY.amount&&price.currency===POLICY.currency&&price.type==='recurring'&&price.recurring?.interval===POLICY.interval&&price.recurring?.interval_count===1&&price.recurring?.usage_type==='licensed'&&price.billing_scheme==='per_unit','Live price not verified.');
 assert(portal?.id===config.portalId&&portal.livemode===true&&portal.active===true&&portal.default_return_url===config.origin+'/','Live portal not verified.');
}

// Called after signature, Stripe origin and Customer/UID verification. Scope
// validation never replaces canonical reconciliation before an effect.
function requireEventScope(event,config,customerId){
 assert(event?.livemode===true&&(!Object.hasOwn(event,'account')||event.account===config.accountId)&&ID(event.id,'evt')&&ID(customerId,'cus'),'Live event scope not verified.');
 const object=event.data?.object;
 assert(object?.livemode===true&&object.customer===customerId,'Event belongs to another customer or mode.');
 return digest([config.projectId,config.accountId,customerId,event.id]);
}

// Integrity only. Verify approval authority, authenticity and replay protection
// independently before the executor relies on this check.
function operationAllowed({action,flags=DEFAULTS,identityHash,releaseHash,evidence,approvals,stateHash}){
 assert(ACTIONS.includes(action)&&keys(flags,Object.keys(DEFAULTS))&&flags.mode==='live'&&ACTIONS.every(key=>typeof flags[key]==='boolean'),'Invalid Live controls.');
 if(!flags[action])return false;
 assert([identityHash,releaseHash,stateHash].every(value=>typeof value==='string'&&HEX.test(value)),'Expected exact Live fingerprints.');
 assert(keys(evidence,APPROVALS)&&APPROVALS.every(key=>typeof evidence[key]==='string'&&HEX.test(evidence[key])),'Live evidence incomplete.');
 const prerequisites={deployment:[],secrets:['deployment'],management:['deployment','secrets'],webhooks:['deployment','secrets'],admissions:['deployment','secrets','management','webhooks'],checkout:['deployment','secrets','management','webhooks','admissions']};
 const required=[...prerequisites[action],action];
 return required.every(key=>flags[key]&&approvals&&Object.hasOwn(approvals,key)&&approvals[key]===digest(['aldante-live-v1',key,identityHash,releaseHash,stateHash,ACTIONS.map(name=>flags[name]),APPROVALS.map(name=>evidence[name])]));
}

module.exports={DEFAULTS,validateIdentity,validateCatalog,requireEventScope,operationAllowed};
