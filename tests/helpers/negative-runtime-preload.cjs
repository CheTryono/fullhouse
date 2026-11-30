'use strict';
// TEST PROCESS ONLY. Never included in the release or deployed configuration.
const Module=require('node:module'),net=require('node:net'),dns=require('node:dns'),fs=require('node:fs');
const original=Module._load,synthetic=process.env.FULLHOUSE_LOCAL_SYNTHETIC_VERIFY==='1';
const state={outboundAttempts:0,dataClientLoads:0,credentialReads:0,handlerCalls:0,authVerifications:0,appVerifications:0,verificationApps:0};
net.Socket.prototype.connect=()=>{state.outboundAttempts++;throw Error('Outbound socket forbidden in local test');};
dns.lookup=()=>{state.outboundAttempts++;throw Error('Outbound DNS forbidden in local test');};
for(const method of ['readFile','readFileSync','open','openSync','createReadStream']){
 const read=fs[method];fs[method]=function(file,...args){
  if(String(file).includes('application_default_credentials.json')){state.credentialReads++;throw Error('Credential file forbidden in local test');}
  return read.call(this,file,...args);
 };
}
for(const method of ['readFile','open']){
 const read=fs.promises[method];fs.promises[method]=function(file,...args){
  if(String(file).includes('application_default_credentials.json')){state.credentialReads++;throw Error('Credential file forbidden in local test');}
  return read.call(this,file,...args);
 };
}
Module._load=function(name,...args){
 if(/^(?:firebase-admin|@google-cloud)\/(?:firestore|storage)(?:\/|$)/.test(name)){state.dataClientLoads++;throw Error('Data client forbidden in closed local test');}
 const actual=original.call(this,name,...args);
 if(name==='firebase-admin/app')return {...actual,initializeApp:(...a)=>{state.verificationApps++;return actual.initializeApp(...a);}};
 if(name==='firebase-admin/auth')return {...actual,getAuth:(...a)=>{
  const real=synthetic?null:actual.getAuth(...a);
  return {verifyIdToken:async token=>{state.authVerifications++;
   if(!synthetic)return real.verifyIdToken(token);
   if(token==='synthetic-auth-accepted')return {uid:'synthetic-user',email_verified:true};
   throw Error('synthetic auth rejection');
  }};
 }};
 if(name==='firebase-admin/app-check')return {...actual,getAppCheck:(...a)=>{
  const real=synthetic?null:actual.getAppCheck(...a);
  return {verifyToken:async token=>{state.appVerifications++;
   if(!synthetic)return real.verifyToken(token);
   if(token==='synthetic-app-accepted')return {appId:'1:664973716762:web:c8407ddc2d0dc3ef8090a3'};
   throw Error('synthetic app rejection');
  }};
 }};
 if(name==='firebase-functions/v2/https')return {...actual,onCall:(options,handler)=>actual.onCall(options,req=>{state.handlerCalls++;return handler(req);})};
 return actual;
};
process.on('message',message=>{if(message?.type==='local-test-stats')process.send?.({type:'local-test-stats',state:{...state}});});
