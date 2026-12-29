'use strict';
const fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
const {privateJSON}=require('../commercial/legal-publication.cjs');
const {verifyApproval}=require('../commercial/live/approval.cjs');
const {storageContext,applyStorageControl}=require('../commercial/live/data-storage-admin.cjs');
async function main([action,m,c,a,k,...rest]){
 if(rest.length||action!=='review'&&action!=='authorized')throw Error();
 const manifest=privateJSON(m),command=privateJSON(c),context=storageContext(manifest,command);
 if(action==='review'&&!a&&!k)return {...context,network:false};
 if(action!=='authorized'||process.env.FIRESTORE_EMULATOR_HOST||process.env.GOOGLE_APPLICATION_CREDENTIALS)throw Error();
 const approval=privateJSON(a),trustedKey=fs.readFileSync(k,'utf8');
 verifyApproval(approval,{trustedKey,now:Date.now(),context});
 const requireAdmin=createRequire(path.join(__dirname,'..','remote','package.json'));
 const {initializeApp,deleteApp}=requireAdmin('firebase-admin/app');
 const app=initializeApp({projectId:manifest.dataProject});
 const db=requireAdmin('firebase-admin/firestore').getFirestore(app);
 const verifyAdmission=async uid=>{
  const user=await requireAdmin('firebase-admin/auth').getAuth(app).getUser(uid);
  return user.uid===uid&&!user.disabled&&user.emailVerified;
 };
 try{return await applyStorageControl({manifest,command,approval,trustedKey,db,verifyAdmission});}
 finally{await db.terminate();await deleteApp(app);}
}
main(process.argv.slice(2)).then(data=>console.log(JSON.stringify(data)),()=>{
 console.error('Operación de almacenamiento detenida. Inspecciona el control y el recibo antes de reintentar.');
 process.exitCode=1;
});
