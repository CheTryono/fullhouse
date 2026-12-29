'use strict';
const {stripeBinding}=require('./stripe.cjs');
const {hash}=require('../../remote/contract.cjs');

const token=value=>typeof value==='string'&&/^[A-Za-z0-9_.-]{1,4096}$/.test(value);
const uid=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(value);

function identityLinkHandler({manifest,side,ports,store,clock=Date.now}){
 const {financial,dataProject,releaseHash}=manifest;
 const appIds={finance:financial.appId,data:manifest.transport.dataAppId};
 const projects={finance:financial.projectId,data:dataProject};
 if(!appIds.data||!['finance','data'].includes(side))throw Error('Link identity not configured.');
 return async (req,res)=>{
  res.set('Cache-Control','no-store');
  res.set('Vary','Origin');
  if(req.headers.origin!==financial.origin)return res.status(403).json({error:'ORIGIN'});
  res.set('Access-Control-Allow-Origin',financial.origin);
  if(req.method==='OPTIONS'){
   res.set('Access-Control-Allow-Methods','POST');
   res.set('Access-Control-Allow-Headers','Content-Type');
   return res.status(204).end();
  }
  if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>18000)
   return res.status(400).json({error:'INVALID_LINK_REQUEST'});
  try{
   const {action,financeToken,dataToken,financeCheck,dataCheck}=JSON.parse(req.rawBody);
   if(!['link','revoke','status'].includes(action)||![financeToken,dataToken,financeCheck,dataCheck].every(token))throw Error();
   const [finance,data]=await Promise.all([['finance',financeToken,financeCheck],['data',dataToken,dataCheck]]
    .map(async ([realm,id,check])=>{
     const [claims,app]=await Promise.all([ports[realm].auth.verifyIdToken(id,true),ports[realm].appCheck.verifyToken(check)]);
     const now=Math.floor(clock()/1000);
     const google=claims.firebase?.identities?.['google.com'];
     if(claims.aud!==projects[realm]||claims.iss!=='https://securetoken.google.com/'+projects[realm]||
        claims.email_verified!==true||typeof claims.email!=='string'||!claims.email.includes('@')||
        !uid(claims.uid)||claims.firebase?.sign_in_provider!=='google.com'||!Array.isArray(google)||
        google.length!==1||typeof google[0]!=='string'||!/^\d{5,64}$/.test(google[0])||
        (action!=='status'&&(!Number.isSafeInteger(claims.auth_time)||claims.auth_time>now||now-claims.auth_time>300))||
        app.appId!==appIds[realm])throw Error();
     return {claims,google:google[0]};
    }));
   if(finance.google!==data.google||finance.claims.email!==data.claims.email)throw Error();
   const binding=stripeBinding(financial,finance.claims.uid);
   const pair=hash(JSON.stringify([financial.projectId,dataProject,binding,data.claims.uid]));
   await store.bind({action,binding,pair,dataUid:data.claims.uid,dataProject,release:releaseHash,now:clock()});
   return res.status(200).json({status:action==='link'?'linked':'revoked'});
  }catch{return res.status(409).json({error:'IDENTITY_LINK_UNCONFIRMED'});}
 };
}

function linkStore(db,side){
 if(!['finance','data'].includes(side))throw Error('Link store role differs.');
 const finance=side==='finance';
 return {bind:({action,binding,pair,dataUid,dataProject,release,now})=>db.runTransaction(async tx=>{
  const forward=db.doc((finance?'aldanteLiveV1_entitlementLinks/':'aldanteCommercialEntitlementLinks/')+(finance?binding:dataUid));
  const reverse=db.doc((finance?'aldanteLiveV1_entitlementLinkSubjects/':'aldanteCommercialEntitlementLinkSubjects/')+
   (finance?dataUid:binding));
  const [found,index]=await tx.getAll(forward,reverse);
  const old=found.data(),back=index.data();
  if(action==='status'){
   if(old?.pair!==pair||back?.pair!==pair||old.revoked||back.revoked||old.release!==release)
    throw Error('Link is not current.');
   return;
  }
  if(old&&old.pair!==pair||back&&back.pair!==pair)throw Error('Existing link requires review.');
  if(action==='link'&&(old?.revoked||back?.revoked))throw Error('Revoked binding cannot be reused.');
  if(action==='link'&&old&&back&&old.release===release)return;
  if(action==='revoke'&&old?.revoked&&back?.revoked)return;
  if(action==='link'){
   const [control,member]=await tx.getAll(
    db.doc(finance?'aldanteLiveV1_control/active':'aldanteCommercialIdentityControl/active'),
    db.doc(finance?'aldanteLiveV1_members/'+binding:'aldanteCommercialIdentityMembers/'+dataUid));
   if(control.data()?.identityLinkEnabled!==true||member.data()?.enabled!==true)
    throw Error('Identity linking closed or subject not admitted.');
  }
  const row={binding,pair,dataUid,dataProject,release,updatedAt:now,revoked:action==='revoke'};
  tx.set(forward,row);tx.set(reverse,{pair,revoked:row.revoked});
 })};
}
module.exports={identityLinkHandler,linkStore};
