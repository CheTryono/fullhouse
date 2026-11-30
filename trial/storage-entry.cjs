'use strict';
const settings=require('./settings.json'),trial=require('./storage-runtime.cjs');
// Expiry closes requests, not container startup: recovery must remain inspectable.
trial.validate(settings,process.env,process.versions.node,settings.trial?.createdAtMs);
const {onCall,HttpsError}=require('firebase-functions/v2/https'),{RemoteError}=require('./contract.cjs');
let handler;
exports.remoteV1=onCall({region:settings.region,serviceAccount:settings.serviceAccount,minInstances:0,maxInstances:1,concurrency:1,cpu:'gcf_gen1',memory:'512MiB',timeoutSeconds:60,enforceAppCheck:true,consumeAppCheckToken:false,cors:settings.origins,invoker:'public'},async request=>{
 try{
  request.rawRequest?.res?.setHeader('Cache-Control','private,no-store');
  trial.authorize(request,settings,process.env,process.versions.node,Date.now());
  if(!handler){const {initializeApp}=require('firebase-admin/app'),{getFirestore,Timestamp}=require('firebase-admin/firestore'),{getStorage}=require('firebase-admin/storage');const app=initializeApp({projectId:settings.projectId,storageBucket:settings.bucket});handler=trial.createTrialHandler({db:getFirestore(app),bucket:getStorage(app).bucket(),now:()=>Timestamp.now(),settings,env:process.env,version:process.versions.node});}
  return await handler(request);
 }catch(e){if(e instanceof RemoteError)throw new HttpsError(e.code,e.message);if(e instanceof HttpsError)throw e;throw new HttpsError('unavailable','Confirmación no disponible. Conserva candidato e inspecciona recibo.');}
});
