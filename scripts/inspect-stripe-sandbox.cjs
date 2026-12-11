'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function verifyPlan(plan){const{planHash,...body}=plan;if(sha(JSON.stringify(body))!==planHash||plan.mode!=='OFFLINE_CLOSED_PLAN'||plan.project!=='fullhouse-staging'||plan.deploymentAuthorized!==false||plan.clientEnabled!==false)throw Error('Plan cerrado no verificable.');return planHash;}
function verifySources(plan,read=fs.readFileSync){
 if(!Array.isArray(plan.sources)||!plan.sources.length)throw Error('Falta manifiesto de fuentes.');
 for(const s of plan.sources){if(! /^(billing|remote|beta|scripts)\/[A-Za-z0-9_./-]+$/.test(s.name)||s.name.includes('..')||sha(read(s.name))!==s.sha256)throw Error('Las fuentes aprobadas cambiaron. Regenera y revisa el plan.');}
 if(require('../billing/package.json').dependencies.stripe!==plan.stripeSdk||require('../billing/node_modules/stripe/package.json').version!==plan.stripeSdk)throw Error('SDK distinto del aprobado.');
}
function inspectionPlan(plan,local){
 require('../remote/contract.cjs').fields(local,['stripeAccountId']);
 if(! /^acct_[A-Za-z0-9]{3,120}$/.test(local.stripeAccountId))throw Error('Confirma primero el Account ID exacto con el propietario.');
 const p={version:1,mode:'READ_ONLY_STRIPE_CONFIGURATION',project:'fullhouse-staging',sourcePlanHash:verifyPlan(plan),stripeAccountId:local.stripeAccountId,writes:false,operations:['accounts.retrieve','products.retrieve','prices.retrieve','billingPortal.configurations.retrieve','paymentMethodConfigurations.list or retrieve']};return{...p,planHash:sha(JSON.stringify(p))};
}
async function main(argv=process.argv.slice(2),env=process.env){
 if(!argv.length)return{mode:'PLAN_ONLY',network:false,writes:false,requires:'Confirm Account ID in ignored billing/sandbox.local.json, run --plan offline, then obtain separate owner authorization + exact inspection plan hash. No credentials read in plan mode.'};
 if(argv.length===1&&argv[0]==='--plan'){
  const p=inspectionPlan(JSON.parse(fs.readFileSync('dist-stripe-sandbox/plan.json')),JSON.parse(fs.readFileSync('billing/sandbox.local.json')));fs.writeFileSync('dist-stripe-sandbox/inspection-plan.json',JSON.stringify(p,null,2)+'\n');return p;
 }
 if(argv.length!==3||argv[0]!=='--run'||argv[1]!=='--approved-plan'||! /^[a-f0-9]{64}$/.test(argv[2])||env.FULLHOUSE_AUTHORIZE_STRIPE_INSPECTION!=='fullhouse-staging')throw Error('Falta consentimiento independiente y hash completo.');
 const plan=JSON.parse(fs.readFileSync('dist-stripe-sandbox/plan.json')),local=JSON.parse(fs.readFileSync('billing/sandbox.local.json')),expected=inspectionPlan(plan,local),approved=JSON.parse(fs.readFileSync('dist-stripe-sandbox/inspection-plan.json'));
 if(JSON.stringify(expected)!==JSON.stringify(approved)||approved.planHash!==argv[2])throw Error('El plan o el Account ID aprobado cambiaron.');
 const settings=require('../billing/settings.json'),config=require('../billing/sandbox.json');
 if(sha(JSON.stringify(settings))!==plan.settingsHash||sha(JSON.stringify(config))!==plan.runtimeConfigHash)throw Error('Configuración modificada desde el plan.');
 verifySources(plan);
 const provider=require('../billing/stripe-adapter.cjs').createStripe({settings:{...settings,enabled:true,stripeAccountId:local.stripeAccountId},secretKey:env.FULLHOUSE_STRIPE_INSPECTION_KEY});
 await provider.verifyConfiguration();
 return{mode:'AUTHORIZED_READ_ONLY_CONFIGURATION_CHECK',project:'fullhouse-staging',verified:true,accountMatches:true,productPricePortalVerified:true,writes:false,mailDeliveryVerified:false,settingsStillClosed:settings.enabled===false&&settings.clientEnabled===false};
}
if(require.main===module)main().then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{const own=e instanceof require('../remote/contract.cjs').RemoteError;console.error(JSON.stringify({status:'inspection-stopped',reason:own?e.message:'Revisa autorización, plan, configuración privada y compatibilidad; no se publica la respuesta del proveedor.',writes:false}));process.exitCode=1;});
module.exports={main,verifyPlan,inspectionPlan,verifySources};
