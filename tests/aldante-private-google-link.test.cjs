'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {privateLink}=require('../auth/private-link-core.cjs');

test('requires a verified A password session, checks canonical UID after Google and preserves B isolation',async()=>{
 let current=null,calls=0,wrongGoogle=false;
 function user(uid,provider){
  return {uid,emailVerified:true,providerData:[],async getIdTokenResult(refresh){
   assert.equal(refresh,true);
   return {claims:{sub:uid,aud:'aldante-data',iss:'https://securetoken.google.com/aldante-data',
    email_verified:true,firebase:{sign_in_provider:provider}}};
  }};
 }
 const flow=privateLink({uidA:'a-user',uidB:'b-user',ports:{
  current:()=>current,
  password:async uid=>({user:current=user(uid,'password')}),
  link:async session=>{calls++;session.providerData=[{providerId:'google.com'}];return {user:session};},
  google:async()=>({user:current=user(wrongGoogle?'b-user':'a-user','google.com')}),
  logout:async()=>{current=null;}
 }});
 await assert.rejects(flow.google(),/Confirm linkage/);
 assert.equal(await flow.password('b-user','synthetic','B'),'b-independent');
 await assert.rejects(flow.link(),/Fresh A password/);
 await flow.logout();
 await assert.rejects(flow.password('b-user','synthetic','A'),/scope/);
 assert.equal(current,null);
 assert.equal(await flow.password('a-user','synthetic','A'),'a-password-verified');
 assert.equal(await flow.link(),'a-linked');
 assert.equal(await flow.link(),'a-linked');
 assert.equal(calls,1);
 await assert.rejects(flow.google(),/close the password session/);
 await flow.logout();
 wrongGoogle=true;
 await assert.rejects(flow.google(),/scope/);
 assert.equal(await flow.google().catch(()=>null),null);
 wrongGoogle=false;
 assert.equal(await flow.google(),'a-google-verified');
});
