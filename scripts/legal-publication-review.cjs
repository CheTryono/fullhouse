'use strict';
// Separate from financial preparation: no clocks, UID, financial config or plans.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),G=require('../commercial/legal-publication.cjs');
const ROOT=path.resolve(__dirname,'..');
function noSymlinks(file){
 const absolute=path.resolve(file);let current=path.parse(absolute).root;
 for(const part of absolute.slice(current.length).split(path.sep).filter(Boolean)){
  current=path.join(current,part);
  try{if(fs.lstatSync(current).isSymbolicLink())throw Error('Enlace no permitido en la ruta privada.');}
  catch(e){if(e.code!=='ENOENT')throw Error('Ruta privada incompatible; revisa permisos y enlaces.');}
 }
}
function privatePath(file,directory=false){
 const absolute=path.resolve(file),relative=path.relative(ROOT,absolute);
 noSymlinks(absolute);
 if(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)){
  try{execFileSync('git',['check-ignore','-q','--',relative+(directory?path.sep:'')],{cwd:ROOT,stdio:'pipe'});}catch{throw Error('Usa un archivo privado fuera de Git o una ruta ignorada.');}
 }
 return absolute;
}
function check(file){const {details,publicDataHash}=G.ownerData(G.privateJSON(privatePath(file)));require('../commercial/legal-content-v3.cjs').validateDetails(details);return {status:'public-data-structurally-checked',publicDataHash,textsCompatible:true,identityVerified:false,publicationAuthorized:false};}
function reviewPath(file){
 const destination=privatePath(file,true),relative=path.relative(ROOT,destination);
 if(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)&&!/^dist-legal-review(?:[-A-Za-z0-9_.]*)$/.test(relative.split(path.sep)[0]))throw Error('La revisión privada debe usar dist-legal-review*, nunca una carpeta Hosting.');
 return destination;
}
function review(file,out){
 const {details}=G.ownerData(G.privateJSON(privatePath(file))),V3=require('../commercial/legal-content-v3.cjs');
 const result=V3.prepareReview(details),destination=reviewPath(out);
 if(fs.existsSync(destination))throw Error('Conserva la revisión anterior y elige una carpeta privada nueva.');
 try{
  fs.mkdirSync(destination,{mode:0o700});
  for(const key of G.PAGES){const dir=path.join(destination,key);fs.mkdirSync(dir,{mode:0o700});fs.writeFileSync(path.join(dir,'index.html'),result.pages[key],{flag:'wx',mode:0o600});}
  fs.writeFileSync(path.join(destination,'review.private.json'),JSON.stringify({...result.review,publicDetails:details,publicationAuthorized:false},null,2)+'\n',{flag:'wx',mode:0o600});
 }catch{throw Error('Revisión privada incompleta: conserva la carpeta y elige otra nueva; no se autoriza publicar.');}
 return {status:'private-review-only',reviewHash:result.review.reviewHash,publicationAuthorized:false};
}
// Internal snapshot for consumers; personal values must never be printed by a CLI.
function verifiedReview(out,approvalFile){
 const destination=reviewPath(out),stored=G.privateJSON(privatePath(path.join(destination,'review.private.json')));
 if(fs.readdirSync(destination).sort().join(',')!==[...G.PAGES,'review.private.json'].sort().join(','))throw Error('La carpeta de revisión contiene archivos no previstos.');
 const {publicDetails,publicationAuthorized,...previous}=stored;
 if(publicationAuthorized!==false)throw Error('Una vista privada no autoriza publicación.');
 const current=require('../commercial/legal-content-v3.cjs').prepareReview(publicDetails);
 if(G.canonical(previous)!==G.canonical(current.review))throw Error('La revisión cambió; conserva la anterior y revisa otra nueva.');
 G.verifySiteFiles(current.review,destination,G.privateJSON(privatePath(approvalFile)));
 return Object.freeze({material:current.material,review:current.review,pages:current.pages});
}
function verifyReview(out,approvalFile){
 const {review}=verifiedReview(out,approvalFile);
 return {status:'private-review-approval-matches',reviewHash:review.reviewHash,contentApprovalMatches:true,publicationAuthorized:false,deploymentAuthorized:false};
}
module.exports={privatePath,reviewPath,check,review,verifiedReview,verifyReview};
if(require.main===module){try{
 const args=process.argv.slice(2);let result;
 if(!args.length)result={status:'NO_ACTION',usage:['--check ARCHIVO_PRIVADO','--review ARCHIVO_PRIVADO --out CARPETA_PRIVADA_NUEVA','--verify-review CARPETA_PRIVADA --approval APROBACION_PRIVADA','--verify-site CARPETA --manifest MANIFIESTO_PRIVADO --approval APROBACION_PRIVADA'],publicationAuthorized:false};
 else if(args.length===2&&args[0]==='--check')result=check(args[1]);
 else if(args.length===4&&args[0]==='--review'&&args[2]==='--out')result=review(args[1],args[3]);
 else if(args.length===4&&args[0]==='--verify-review'&&args[2]==='--approval')result=verifyReview(args[1],args[3]);
 else if(args.length===6&&args[0]==='--verify-site'&&args[2]==='--manifest'&&args[4]==='--approval'){
  G.enabled();const manifest=G.privateJSON(privatePath(args[3]));
  if(manifest.site!==G.PROJECT||!manifest.legalPublication||manifest.legalHash!==manifest.legalPublication.documentHash)throw Error('Manifiesto legal incompatible.');
  const checked=G.verifySiteFiles(manifest.legalPublication,args[1],G.privateJSON(privatePath(args[5])));
  result={status:'legal-bytes-verified',reviewHash:checked.reviewHash,deploymentAuthorized:false};
 }
 else throw Error('Solo comprobación o revisión privada; sin planes financieros ni aprobaciones automáticas.');
 console.log(JSON.stringify(result));
}catch(e){console.error(e.message);process.exitCode=2;}}
