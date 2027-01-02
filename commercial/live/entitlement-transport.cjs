'use strict';
const {readPush}=require('./entitlement-pubsub.cjs');
const {publishEntitlement}=require('./entitlement.cjs');
const {runAudience}=require('./internal-audiences.cjs');
const {stripeBinding}=require('./stripe.cjs');

function endpoint(value){
 if(runAudience('receiver',value))return value;
 const url=new URL(value);
 if(url.protocol!=='https:'||url.username||url.password||url.hash||url.search||url.href!==value||
    !/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+$/.test(url.pathname))
  throw Error('Exact HTTPS entitlement endpoint required.');
 return value;
}

// Inject a Google ID token verifier that checks the signature and audience.
// Claim checks add exact caller identity and expiration constraints.
async function authorizedOIDC(req,{audience,caller,verifyIdToken,clock=Date.now}){
 try{
  const token=req.headers.authorization;
  if(typeof token!=='string'||!/^Bearer [A-Za-z0-9_.-]{1,8192}$/.test(token))return false;
  const identity=await verifyIdToken(token.slice(7),audience);
  return identity?.sub===caller&&identity.aud===audience&&
   ['accounts.google.com','https://accounts.google.com'].includes(identity.iss)&&
   Number.isSafeInteger(identity.exp)&&identity.exp>Math.floor(clock()/1000);
 }catch{return false;}
}

function entitlementReceiver({audience,caller,verifyIdToken,entitlements,publish,enabled=false,clock=Date.now}){
 endpoint(audience);
 if(typeof caller!=='string'||!/^\d{10,32}$/.test(caller))throw Error('Expected stable service account subject.');
 return async (req,res)=>{
  res.set('Cache-Control','no-store');
  if(!enabled)return res.status(503).json({error:'ENTITLEMENTS_CLOSED'});
  if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>100000)
   return res.status(400).json({error:'INVALID_ENVELOPE'});
  if(!await authorizedOIDC(req,{audience,caller,verifyIdToken,clock}))
   return res.status(401).json({error:'UNAUTHORIZED_PUBLISHER'});
  try{
   const envelope=publish?readPush(req.rawBody,'projection'):JSON.parse(req.rawBody);
   const accepted=await entitlements.accept(envelope.row.uid,envelope,{ignoreSuperseded:!!publish});
   if(publish){
    const {uid,binding,revision,release}=envelope.row;
    if(accepted!=='superseded')await publish('confirmation',{uid,binding,revision,release});
    return res.status(204).end();
   }
   return res.status(200).json({revision:envelope.row.revision});
  }catch{return res.status(409).json({error:'ENTITLEMENT_REVIEW_REQUIRED'});}
 };
}

function confirmationReceiver({audience,caller,verifyIdToken,store,scope,config,clock=Date.now}){
 if(!runAudience('publisher',audience)||!/^\d{10,32}$/.test(caller??''))throw Error('Invalid confirmation identity.');
 return async(req,res)=>{
  res.set('Cache-Control','no-store');
  if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>100000)
   return res.status(400).json({error:'INVALID_ENVELOPE'});
  if(!await authorizedOIDC(req,{audience,caller,verifyIdToken,clock}))
   return res.status(401).json({error:'UNAUTHORIZED_CONFIRMATION'});
  try{
   const receipt=readPush(req.rawBody,'confirmation');
   const {uid,binding,revision,release}=receipt;
   if(Object.keys(receipt).sort().join(',')!=='binding,release,revision,uid'||
      typeof uid!=='string'||!/^[-\w]{1,128}$/.test(uid)||binding!==stripeBinding(config,uid)||
      release!==scope.release||!Number.isSafeInteger(revision)||revision<1)throw Error();
   await store.transaction(async tx=>{
    const current=await tx.get('entitlementOutbox',binding);
    if(!current||current.uid!==uid||revision>current.revision)throw Error();
    if(revision===current.revision&&!current.delivered)
     tx.put('entitlementOutbox',binding,{...current,delivered:true,publishPending:false,deliveredAt:clock()});
   });
   return res.status(204).end();
  }catch{return res.status(409).json({error:'CONFIRMATION_REVIEW_REQUIRED'});}
 };
}

function entitlementDelivery({store,config,scope,privateKey,url,getIdToken,fetcher=fetch,publish,clock=Date.now,enabled=false}){
 endpoint(url);
 return async uid=>{
  if(!enabled)throw Error('Entitlement transport is closed.');
  const binding=stripeBinding(config,uid),pending=await store.get('entitlementOutbox',binding);
  if(!pending||pending.uid!==uid||pending.delivered||(publish&&pending.publishPending!==true))return false;
  const envelope=await publishEntitlement({store,config,scope,financeUid:uid,privateKey});
  if(envelope.row.revision<pending.revision)throw Error('Entitlement ledger is behind outbox.');
  if(publish){
   if(envelope.row.revision!==pending.revision)throw Error('Entitlement projection revision changed.');
   const messageId=await publish('projection',envelope);
   return store.transaction(async tx=>{
    const current=await tx.get('entitlementOutbox',binding);
    if(current?.uid!==uid||current.revision!==envelope.row.revision||current.delivered||current.publishPending!==true)
     return false;
    tx.put('entitlementOutbox',binding,{...current,publishPending:false,queuedAt:clock(),messageId});
    return true;
   });
  }else{
   const token=await getIdToken(url);
   if(typeof token!=='string'||! /^[A-Za-z0-9_.-]{1,8192}$/.test(token))throw Error('Missing transport identity.');
   const reply=await fetcher(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(envelope)});
   if(!reply.ok||(await reply.json()).revision!==envelope.row.revision)throw Error('Entitlement delivery unconfirmed.');
  }
  return store.transaction(async tx=>{
   const current=await tx.get('entitlementOutbox',binding);
   if(current?.revision!==envelope.row.revision||current.uid!==uid)return false;
   if(!current.delivered)tx.put('entitlementOutbox',binding,{...current,delivered:true,deliveredAt:clock()});
   return true;
  });
 };
}
module.exports={entitlementReceiver,entitlementDelivery,confirmationReceiver,authorizedOIDC};
