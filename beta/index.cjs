'use strict';
const settings=require('./settings.json'),beta=require('./beta-settings.json');
require('./policy.cjs').runtimeCheck(process.env,settings);
const P=require('./beta-policy.cjs');P.settingsCheck(beta);
const {onCall,HttpsError}=require('firebase-functions/v2/https'),{RemoteError}=require('./contract.cjs');let handler;
exports.remoteV1=onCall({region:settings.region,serviceAccount:settings.serviceAccount,minInstances:0,maxInstances:1,concurrency:1,cpu:'gcf_gen1',memory:'512MiB',timeoutSeconds:60,enforceAppCheck:true,consumeAppCheckToken:false,cors:settings.origins,invoker:'public'},async request=>{
 try{
  request.rawRequest?.res?.setHeader('Cache-Control','private,no-store');
  if(!settings.remoteEnabled||!beta.remoteEnabled||!beta.policyApproved||process.env.FULLHOUSE_REMOTE_STAGING_ENABLED!=='1'||process.env.FULLHOUSE_PRIVATE_BETA_ENABLED!=='1')throw new HttpsError('unavailable','La beta privada está cerrada.');
  // Auth and App Check precede Admin initialization, including missing Auth.
  require('./contract.cjs').identity(request.auth);if(request.app?.appId!==P.APP||request.app.alreadyConsumed)throw new HttpsError('permission-denied','Aplicación no verificada.');
  if(process.env.FULLHOUSE_FINANCIAL_UIDS!==undefined){let uids;try{uids=JSON.parse(process.env.FULLHOUSE_FINANCIAL_UIDS);}catch{throw new HttpsError('unavailable','Ámbito de ensayo no verificable.');}if(!Array.isArray(uids)||uids.length!==2||new Set(uids).size!==2||uids.some(u=>typeof u!=='string'||! /^[A-Za-z0-9_-]{1,128}$/.test(u))||!uids.includes(request.auth.uid))throw new HttpsError('permission-denied','Cuenta fuera del ensayo financiero.');}
  if(!handler){const {initializeApp}=require('firebase-admin/app'),{getFirestore,Timestamp}=require('firebase-admin/firestore'),{getStorage}=require('firebase-admin/storage');const app=initializeApp({projectId:settings.projectId,storageBucket:settings.bucket});handler=P.createHandler({db:getFirestore(app),bucket:getStorage(app).bucket(),now:()=>Timestamp.now(),settings:beta,env:process.env});}
  return await handler(request);
 }catch(e){if(e instanceof HttpsError)throw e;if(e instanceof RemoteError)throw new HttpsError(e.code,e.message);throw new HttpsError('unavailable','Confirmación no disponible. Conserva tu candidato y revisa el recibo.');}
});
