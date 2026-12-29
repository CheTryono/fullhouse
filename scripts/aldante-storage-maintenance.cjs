'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const {privateJSON}=require('../commercial/legal-publication.cjs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');
const {maintenanceContext,storageMaintenance}=require('../commercial/live/storage-maintenance.cjs');
const {keyHash}=require('../commercial/live/individual-host.cjs');
const {verifyApproval}=require('../commercial/live/approval.cjs');

function privatePlan(file){
 const stat=fs.lstatSync(file);
 if(!stat.isFile()||stat.isSymbolicLink()||(stat.mode&0o077)||stat.size>128*1024*1024)throw Error();
 return JSON.parse(fs.readFileSync(file,'utf8'));
}

async function run([action,manifestPath,inputPath,publicPath,privatePath,trustedPath,...rest]){
 if(rest.length||!['preview','review','start','step'].includes(action))throw Error();
 const manifest=privateJSON(manifestPath);
 validateManifest(manifest);
 if(manifest.identityAuthority!=='data-v1')throw Error();
 if(action==='review'){
  if(publicPath||privatePath||trustedPath)throw Error();
  return {...maintenanceContext(manifest,privatePlan(inputPath)),network:false};
 }
 const publicKey=fs.readFileSync(publicPath,'utf8');
 if(keyHash(publicKey)!==manifest.transport.signingKeyHash)throw Error();
 let plan,approval,trustedKey;
 if(action!=='preview'){
  plan=privatePlan(inputPath);approval=privateJSON(privatePath);trustedKey=fs.readFileSync(trustedPath,'utf8');
  verifyApproval(approval,{trustedKey,now:Date.now(),context:maintenanceContext(manifest,plan)});
 }
 if(['GOOGLE_APPLICATION_CREDENTIALS','FIRESTORE_EMULATOR_HOST','FIREBASE_STORAGE_EMULATOR_HOST','STORAGE_EMULATOR_HOST']
    .some(name=>process.env[name]))throw Error();
 const requireAdmin=createRequire(path.join(__dirname,'../remote/package.json'));
 const {initializeApp,deleteApp}=requireAdmin('firebase-admin/app');
 const app=initializeApp({projectId:manifest.dataProject});
 const {getFirestore,Timestamp}=requireAdmin('firebase-admin/firestore');
 const db=getFirestore(app);
 try{
  const bucket=requireAdmin('firebase-admin/storage').getStorage(app).bucket(manifest.storage.bucket);
  const [metadata]=await bucket.getMetadata();
  if(metadata.name!==manifest.storage.bucket||String(metadata.projectNumber)!=='540357680294')throw Error();
  const maintenance=storageMaintenance({manifest,db,bucket,now:Timestamp.now,publicKey,trustedKey});
  if(action==='preview'){
   if(trustedPath)throw Error();
   const {uid,operationId}=privateJSON(inputPath);
   const result=await maintenance.preview(uid,operationId);
   fs.writeFileSync(privatePath,JSON.stringify(result),{flag:'wx',mode:0o600});
   return {status:'preview-written',planHash:result.planHash};
  }
  const result=await maintenance[action](plan,approval);
  return {phase:result.phase,complete:result.complete,planHash:result.planHash,
   ...(result.complete?{capacity:result.capacity}: {})};
 }finally{await db.terminate();await deleteApp(app);}
}
run(process.argv.slice(2)).then(value=>console.log(JSON.stringify(value)),()=>{
 console.error('Mantenimiento detenido. Conserva el plan, inspecciona el job y confirma la fase antes de continuar.');
 process.exitCode=1;
});
