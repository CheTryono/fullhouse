'use strict';
const {createHandler}=require('../../beta/policy.cjs');
const {dataEntitlements}=require('./entitlement.cjs');
const {validPreferences}=require('../../beta/preferences.cjs');
const {RemoteError}=require('../../remote/contract.cjs');

function storageHandler({manifest,db,bucket,auth,appCheck,publicKey,now}){
 const scope={financeProject:manifest.financial.projectId,dataProject:manifest.dataProject,release:manifest.releaseHash};
 const commercialEntitlement=dataEntitlements({db,scope,trustedKey:publicKey});
 const call=createHandler({db,bucket,now,commercialEntitlement,preferenceValidator:validPreferences,
  dataScope:{appId:manifest.transport.dataAppId,release:manifest.releaseHash}});
 return async(req,res)=>{
  res.set('Cache-Control','private,no-store');
  res.set('Vary','Origin');
  if(req.headers.origin!==manifest.financial.origin)return res.status(403).json({error:{status:'PERMISSION_DENIED'}});
  res.set('Access-Control-Allow-Origin',manifest.financial.origin);
  if(req.method==='OPTIONS'){
   res.set('Access-Control-Allow-Methods','POST');
   res.set('Access-Control-Allow-Headers','Authorization, Content-Type, X-Firebase-AppCheck');
   return res.status(204).end();
  }
  if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>18*1024*1024)
   return res.status(400).json({error:{status:'INVALID_ARGUMENT'}});
  let claims,app;
  try{
   const header=req.headers.authorization,token=req.headers['x-firebase-appcheck'];
   if(typeof header!=='string'||!/^Bearer [\w.-]{1,4096}$/.test(header)||typeof token!=='string'||token.length>4096)throw Error();
   [claims,app]=await Promise.all([auth.verifyIdToken(header.slice(7),true),appCheck.verifyToken(token)]);
   if(claims.aud!==manifest.dataProject||claims.iss!=='https://securetoken.google.com/'+manifest.dataProject||
      claims.email_verified!==true||app.appId!==manifest.transport.dataAppId)throw Error();
  }catch{return res.status(401).json({error:{status:'UNAUTHENTICATED'}});}
  try{
   const body=JSON.parse(req.rawBody);
   return res.status(200).json({result:await call({auth:{uid:claims.uid,token:{email_verified:true}},app,data:body.data})});
  }catch(error){
   const code=error instanceof RemoteError?error.code:'unavailable';
   const http={'permission-denied':403,'invalid-argument':400,'failed-precondition':409,'already-exists':409,
    'resource-exhausted':429,'not-found':404}[code]??503;
   return res.status(http).json({error:{status:code.toUpperCase().replaceAll('-','_')}});
  }
 };
}
module.exports={storageHandler};
