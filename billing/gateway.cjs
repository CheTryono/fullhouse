'use strict';
const Stripe=require('stripe'),{hash,fail}=require('../remote/contract.cjs');
// Explicitly injected verifiers are the Firebase Admin Auth/App Check verifiers, not browser claims.
function createGateway({service,settings,webhookSecret,verifyIdToken,verifyAppCheckToken}){
 const enabled=()=>{if(settings.enabled!==true)fail('unavailable','Pagos cerrados.');};
 return{
  async user({authorization,appCheck,origin,data}){enabled();if(settings.clientEnabled!==true)fail('unavailable','Cliente de pagos cerrado.');if(origin!==settings.returnOrigin)fail('permission-denied','Origen no autorizado.');if(!/^Bearer [^\s]+$/.test(authorization||'')||!appCheck)fail('unauthenticated','Se requiere una sesión y una aplicación verificadas.');let auth,app;try{auth=await verifyIdToken(authorization.slice(7),true);app=await verifyAppCheckToken(appCheck);}catch{fail('unauthenticated','La sesión o aplicación no pudo verificarse.');}if(auth.sub&&auth.sub!==auth.uid||auth.aud!==settings.projectId||auth.iss!=='https://securetoken.google.com/'+settings.projectId||app.appId!==settings.appId)fail('permission-denied','Identidad de otro proyecto o aplicación.');return service.call({auth:{uid:auth.uid,token:auth},app,data});},
  async webhook(rawBody,signature){enabled();if(!Buffer.isBuffer(rawBody)||rawBody.length>262144||typeof signature!=='string'||signature.length>2048||typeof webhookSecret!=='string'||!webhookSecret.startsWith('whsec_'))fail('invalid-argument','Entrega de webhook inválida.');let event;try{event=Stripe.webhooks.constructEvent(rawBody,signature,webhookSecret,300);}catch{fail('unauthenticated','Firma de webhook inválida.');}if(event.api_version!==settings.apiVersion)fail('failed-precondition','Versión del webhook distinta de la aprobada.');return service.webhook(event,hash(rawBody));}
 };
}
module.exports={createGateway};
