'use strict';
const {createHandler}=require('../../beta/policy.cjs');
const {dataEntitlements}=require('./entitlement.cjs');
const {validPreferences}=require('../../beta/preferences.cjs');
const {capacityDb,withStorageLease}=require('./storage-capacity.cjs');
const {createLifecycle}=require('../../lifecycle/service.cjs');
const {RemoteError,packBackup,hash,fail}=require('../../remote/contract.cjs');

function storageHandler({manifest,db,bucket,auth,appCheck,publicKey,now}){
 const scope={financeProject:manifest.financial.projectId,dataProject:manifest.dataProject,release:manifest.releaseHash,...(manifest.identityAuthority==='data-v1'?{unifiedAccount:manifest.financial.accountId}:{})};
 const commercialEntitlement=dataEntitlements({db,scope,trustedKey:publicKey});
 const unified=manifest.identityAuthority==='data-v1';
 const archiveBucket=unified?createLifecycle({db,bucket,now}).archiveBucket:bucket;
 async function footprint(uid,kind,command,reservation){
  const previous=await db.doc(`aldanteStorageUsage/${uid}/reservations/${reservation.id}`).get();
  if(previous.exists){
   if(previous.data().fingerprint!==reservation.fingerprint)fail('already-exists','El ID pertenece a otro comando.');
   return previous.data().bytes;
  }
  if(kind!=='save')return reservation.bytes;
  const packed=packBackup(command.backup);
  let bytes=packed.snapshot.length;
  for(const [sha,expected] of packed.photos){
   const file=bucket.file(`users/${uid}/photos/${sha}.dataurl`);
   try{
    const [metadata]=await file.getMetadata();
    if(Number(metadata.size)!==expected.length)fail('data-loss','Fotografía existente no verificable.');
    const [actual]=await file.download();
    if(actual.length!==expected.length||hash(actual)!==sha)fail('data-loss','Fotografía existente no verificable.');
   }catch(error){if(error.code!==404)throw error;bytes+=expected.length;}
  }
  return bytes;
 }
 function handler(store,objects){
  return createHandler({db:store,bucket:objects,now,commercialEntitlement,preferenceValidator:validPreferences,
   ...(unified?{reservationFootprint:footprint}:{}),
   dataScope:{appId:manifest.transport.dataAppId,release:manifest.releaseHash}});
 }
 const historical=handler(db,bucket);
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
      typeof claims.uid!=='string'||!/^[-\w]{1,128}$/.test(claims.uid)||claims.email_verified!==true||(unified&&!['google.com','password'].includes(claims.firebase?.sign_in_provider))||app.appId!==manifest.transport.dataAppId)throw Error();
  }catch{return res.status(401).json({error:{status:'UNAUTHENTICATED'}});}
  try{
   const body=JSON.parse(req.rawBody);
   const request={auth:{uid:claims.uid,token:{email_verified:true}},app,data:body.data};
   const result=unified?await withStorageLease({db,uid:claims.uid,release:manifest.releaseHash,
    run:()=>handler(capacityDb(db,claims.uid),archiveBucket)(request)}):await historical(request);
   return res.status(200).json({result});
  }catch(error){
   const code=error instanceof RemoteError?error.code:'unavailable';
   const http={'permission-denied':403,'invalid-argument':400,'failed-precondition':409,'already-exists':409,
    'resource-exhausted':429,'not-found':404}[code]??503;
   return res.status(http).json({error:{status:code.toUpperCase().replaceAll('-','_')}});
  }
 };
}
module.exports={storageHandler};
