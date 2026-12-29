'use strict';
const {validateIdentity,DEFAULTS}=require('./policy.cjs');
const {verifyWebhook}=require('./stripe.cjs');

function handlers({config,project,service,verifyAuth,verifyAppCheck,webhookSecret,clock=Date.now,commercialPayments=false,privateFirstPurchase,initialPurchase,initialEvents,identityAuthority}={}){
 if(config?.model==='individual-mx-v1')require('./individual-config.cjs').individualIdentity(config,project);
 else if(config)validateIdentity(config,project);
 const endpoint=(req,res)=>{
  res.set('Cache-Control','no-store');
  return res.status(503).json({error:'LIVE_CLOSED'});
 };
 if(!config||!service)return {user:endpoint,webhook:endpoint};
 return {
  async user(req,res){
   res.set('Cache-Control','no-store');
   res.set('Vary','Origin');
   if(req.headers.origin!==config.origin)return res.status(403).json({error:'ORIGIN'});
   res.set('Access-Control-Allow-Origin',config.origin);
   if(req.method==='OPTIONS'){
    res.set('Access-Control-Allow-Methods','POST');
    res.set('Access-Control-Allow-Headers','Authorization, Content-Type, X-Firebase-AppCheck');
    return res.status(204).end();
   }
   if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>8192)return res.status(400).json({error:'ENVELOPE'});
   let uid;
   try{
    const authorization=req.headers.authorization;
    const appToken=req.headers['x-firebase-appcheck'];
    if(typeof authorization!=='string'||!/^Bearer [\w.-]{1,4096}$/.test(authorization)||typeof appToken!=='string'||appToken.length>4096)throw Error();
    const [session,app]=await Promise.all([verifyAuth(authorization.slice(7),true),verifyAppCheck(appToken)]);
    const authorityProject=identityAuthority?.project??project;
    const authorityApp=identityAuthority?.appId??config.appId;
    if(session.aud!==authorityProject||session.iss!=='https://securetoken.google.com/'+authorityProject||
      (identityAuthority&&(!/^[A-Za-z0-9_-]{1,128}$/.test(session.uid??'')||
       !['google.com','password'].includes(session.firebase?.sign_in_provider)))||
      session.email_verified!==true||typeof session.uid!=='string'||!session.uid||app.appId!==authorityApp)throw Error();
    uid=session.uid;
    if(identityAuthority?.authorize)await identityAuthority.authorize(uid);
   }catch{return res.status(401).json({error:'AUTH_OR_APP_CHECK'});}
   try{
    const {action, ...data}=req.body||{};
    if(typeof action==='string'&&action.startsWith('initial-')){
     if(!initialPurchase)return res.status(503).json({error:'INITIAL_PURCHASE_CLOSED'});
     await service.authorizeInitialPurchase(uid);
     const result=await initialPurchase.command(uid,action,data);
     return res.status(200).json({result});
    }
    if(config.model==='individual-mx-v1'&&!['membership','reconcile'].includes(action))
     return res.status(503).json({error:'INDIVIDUAL_ONLY'});
    if(action==='private-checkout'){
     if(typeof privateFirstPurchase!=='function')return res.status(503).json({error:'PRIVATE_PURCHASE_UNVERIFIED'});
     return res.status(200).json({result:await privateFirstPurchase(uid,data)});
    }
    if(!commercialPayments&&action==='checkout')return res.status(503).json({error:'RENEWAL_PREVENTION_UNVERIFIED'});
    const result=action==='membership'||action==='reconcile'?await service.membership(uid,action==='reconcile'):await service.command(uid,{...data,action});
    return res.status(200).json({result});
   }catch{return res.status(409).json({error:'LIVE_REVIEW_REQUIRED'});}
  },
  async webhook(req,res){
   res.set('Cache-Control','no-store');
   if(req.method!=='POST'||!req.is('application/json'))return res.status(400).json({error:'ENVELOPE'});
   let event;
   try{event=verifyWebhook(req.rawBody,req.headers['stripe-signature'],webhookSecret,clock());}
   catch{return res.status(400).json({error:'SIGNATURE_OR_SCOPE'});}
   try{
    const accepted=initialEvents&&await initialEvents(event,req.rawBody);
    if(!accepted&&config.model!=='individual-mx-v1')await service.event(event,req.rawBody);
    return res.status(200).json({received:true});
   }catch{return res.status(503).json({error:'LIVE_REVIEW_REQUIRED'});}
  }
 };
}

// The packaged entry always selects this path. It reads no environment
// credentials and loads no provider, including when invoked by the framework.
const closed=()=>handlers();
module.exports={handlers,closed,DEFAULTS};
