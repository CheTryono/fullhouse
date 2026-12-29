'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const {privateJSON}=require('../commercial/legal-publication.cjs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');
const {verifyApproval}=require('../commercial/live/approval.cjs');
const {fiscalContext,annotationContext,exportFiscalRegister,recordFiscalAnnotation}=require('../commercial/live/fiscal-register.cjs');
const {firestoreStore}=require('../commercial/live/service.cjs');

async function main(args){
 const [verb,kind,manifestFile,requestFile,approvalFile,keyFile,file]=args;
 if(!['export','annotation'].includes(kind)||!['review','authorized'].includes(verb)||
    args.length!==(verb==='review'?4:kind==='export'?7:6))throw Error();
 const manifest=privateJSON(manifestFile),request=privateJSON(requestFile);
 const {identityHash}=validateManifest(manifest),releaseHash=manifest.releaseHash;
 const command=(kind==='export'?fiscalContext:annotationContext)(request,identityHash,releaseHash);
 if(verb==='review')return {network:false,command};
 if(process.env.FIRESTORE_EMULATOR_HOST||process.env.GOOGLE_APPLICATION_CREDENTIALS)
  throw Error('Use the approved keyless operator.');
 const approval=privateJSON(approvalFile),trustedKey=fs.readFileSync(keyFile,'utf8');
 verifyApproval(approval,{trustedKey,now:Date.now(),context:command});
 let output;
 if(kind==='export'){
  output=path.resolve(file);
  const parent=fs.realpathSync(path.dirname(output)),root=fs.realpathSync(path.join(__dirname,'..'));
  if(parent===root||parent.startsWith(root+path.sep)||fs.existsSync(output))throw Error('Private new output required.');
 }
 const admin=createRequire(path.join(__dirname,'..','remote','package.json'));
 const {initializeApp,deleteApp}=admin('firebase-admin/app');
 const app=initializeApp({projectId:manifest.financial.projectId});
 const db=admin('firebase-admin/firestore').getFirestore(app);
 try{
  const authority={approval,trustedKey,identityHash,releaseHash};
  if(kind==='annotation'){
   const revision=await recordFiscalAnnotation({...authority,store:firestoreStore(db),change:request});
   return {status:'fiscal-annotation-recorded',revision};
  }
  const result=await exportFiscalRegister({...authority,db,range:request});
  fs.writeFileSync(output,JSON.stringify(result)+'\n',{mode:0o600,flag:'wx'});
  return {status:'private-fiscal-export-written',rows:result.rows.length,more:!!result.next};
 }finally{await db.terminate();await deleteApp(app);}
}
main(process.argv.slice(2)).then(value=>console.log(JSON.stringify(value)),()=>{
 console.error('Operación fiscal detenida. Comprueba la evidencia, el rango, los permisos y la autorización.');
 process.exitCode=1;
});
