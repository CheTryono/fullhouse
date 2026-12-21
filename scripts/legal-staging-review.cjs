'use strict';
const fs=require('node:fs'),path=require('node:path'),G=require('../commercial/legal-publication.cjs'),S=require('../commercial/legal-staging-v3.cjs'),C=require('./legal-publication-review.cjs');
const ROOT=path.resolve(__dirname,'..'),MANIFEST='staging-review.private.json';
function reviewPath(out){const dest=C.privatePath(out,true),rel=path.relative(ROOT,dest);if(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)&&!/^dist-legal-staging-review[-A-Za-z0-9_.]*$/.test(rel.split(path.sep)[0]))throw Error('Usar una carpeta nueva dist-legal-staging-review*, separada de las revisiones históricas.');return dest;}
function source(selection){return require('../commercial/financial-legal-v3.cjs').privateReviewForStaging(selection);}
function prepare(selection,out){
 const original=source(selection),r=S.prepareReview(original.material.details,original.review.reviewHash),dest=reviewPath(out);
 if(fs.existsSync(dest))throw Error('Conservar la revisión anterior; elegir otra carpeta.');
 fs.mkdirSync(dest,{mode:0o700});for(const k of G.PAGES){fs.mkdirSync(path.join(dest,k),{mode:0o700});fs.writeFileSync(path.join(dest,k,'index.html'),r.pages[k],{flag:'wx',mode:0o600});}fs.writeFileSync(path.join(dest,MANIFEST),JSON.stringify(r.review,null,2)+'\n',{flag:'wx',mode:0o600});
 return{status:'staging-public-edition-review-prepared',reviewHash:r.review.reviewHash,privateReviewHash:r.review.privateReviewHash,presentation:S.PRESENTATION,publicationAuthorized:false,deploymentAuthorized:false};
}
function verifiedReview(out,original,approvalFile){
 const dir=reviewPath(out),stored=G.privateJSON(C.privatePath(path.join(dir,MANIFEST))),current=S.prepareReview(original.material.details,original.review.reviewHash);
 if(fs.readdirSync(dir).sort().join(',')!==[...G.PAGES,MANIFEST].sort().join(',')||G.canonical(stored)!==G.canonical(current.review))throw Error('Revisión pública distinta de sus fuentes/procedencia actuales.');
 S.verifySiteFiles(current.review,dir,G.privateJSON(C.privatePath(approvalFile)));return current;
}
function loadSelection(file){const F=require('../commercial/financial-legal-v3.cjs');return F.selection(G.privateJSON(F.privateFile(file)));}
function run(args){
 if(!args.length)return{mode:'READ_ONLY_NO_ACTION',publicationAuthorized:false,deploymentAuthorized:false};
 if(args.length===5&&args[0]==='--prepare'&&args[1]==='--selection'&&args[3]==='--out')return prepare(loadSelection(args[2]),args[4]);
 if(args.length===7&&args[0]==='--verify'&&args[1]==='--selection'&&args[3]==='--review'&&args[5]==='--approval'){const r=verifiedReview(args[4],source(loadSelection(args[2])),args[6]);return{status:'staging-public-content-approval-matches',reviewHash:r.review.reviewHash,presentation:S.PRESENTATION,htmlChecks:5,publicationAuthorized:false,deploymentAuthorized:false};}
 throw Error('Solo preparar edición pública o cotejar aprobación exacta, sin planes o red.');
}
module.exports={prepare,verifiedReview,run,reviewPath};
if(require.main===module){try{console.log(JSON.stringify(run(process.argv.slice(2)),null,2));}catch{console.error('Revisión pública detenida; conservar archivos y comprobar versión, fuentes y autorizaciones privadas.');process.exitCode=2;}}
