'use strict';
const {onRequest}=require('firebase-functions/v2/https');
const settings=require('./settings.json'),config=require('./sandbox.json'),{runtimeCheck,handlers}=require('./runtime.cjs');
runtimeCheck(settings,config);
const instances=new Map();
async function gateway(kind){
 if(instances.has(kind))return instances.get(kind);
 const {initializeApp,getApps}=require('firebase-admin/app'),{getFirestore}=require('firebase-admin/firestore'),{getAuth}=require('firebase-admin/auth'),{getAppCheck}=require('firebase-admin/app-check');
 if(!getApps().length)initializeApp({projectId:settings.projectId});
 const secret=process.env[kind==='user'?config.userSecretName:config.reconcileSecretName];if(! /^rk_test_[A-Za-z0-9]+$/.test(secret||'')||process.env[kind==='user'?config.reconcileSecretName:config.userSecretName])throw Error('Credencial restringida ausente o responsabilidades cruzadas.');
 const db=getFirestore(),provider=require('./stripe-adapter.cjs').createStripe({settings,secretKey:secret,role:kind});
 const service=require('./service.cjs').createBilling({db,provider,settings:{...settings,testUIDs:config.testUIDs},sandbox:true});
 const instance=require('./gateway.cjs').createGateway({service,settings,webhookSecret:process.env[config.webhookSecretName],verifyIdToken:(t,r)=>getAuth().verifyIdToken(t,r),verifyAppCheckToken:t=>getAppCheck().verifyToken(t)});
 instances.set(kind,instance);return instance;
}
const h=handlers({settings,config,gateway}),options={region:config.region,minInstances:config.minInstances,maxInstances:config.maxInstances,concurrency:config.concurrency,memory:config.memory,cpu:'gcf_gen1',timeoutSeconds:config.timeoutSeconds,invoker:'public'};
// Closed builds mount no secrets. The webhook is public at transport only; its
// raw-body signature is mandatory. The user endpoint verifies Auth + App Check.
exports.billingV1=onRequest({...options,serviceAccount:config.userServiceAccount,secrets:config.secretMountAuthorized?[config.userSecretName]:[]},h.user);
exports.billingWebhookV1=onRequest({...options,serviceAccount:config.webhookServiceAccount,secrets:config.secretMountAuthorized?[config.reconcileSecretName,config.webhookSecretName]:[]},h.webhook);
