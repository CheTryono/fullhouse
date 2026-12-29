'use strict';
const fs=require('node:fs');
const path=require('node:path');
const G=require('../legal-publication.cjs');
const {renderDocument}=require('../legal-content-v3.cjs');
const {validateManifest}=require('./individual-config.cjs');
const {verifyApproval}=require('./approval.cjs');

function prepareIndividualLegal({details,documents,origin,css}){
 const publicDetails=G.publicDetails(details);
 const url=new URL(origin);
 if(url.protocol!=='https:'||url.origin!==origin)throw Error('Invalid commercial origin.');
 if(Object.keys(documents).sort().join(',')!==[...G.PAGES].sort().join(','))throw Error('Five documents required.');
 const pages=Object.fromEntries(G.PAGES.map(key=>{
  const draft=documents[key];
  if(typeof draft!=='string'||Buffer.byteLength(draft)>65536||
     /\b(?:para revisión del responsable|antes de publicar|se propone|falta aprobar|requiere[n]? aprobación|debe[n]? aprobar|se confirmarán|propuesta:)\b/i.test(draft))
   throw Error('Document still contains review instructions.');
  return [key,renderDocument(draft,key,publicDetails,css,'public-individual')];
 }));
 const files=Object.fromEntries(G.PAGES.map(key=>[key,{sha256:G.digest(pages[key]),bytes:Buffer.byteLength(pages[key])}]));
 const review={version:'individual-mx-legal-v1',origin,publicDataHash:G.digest(G.canonical(publicDetails)),
  documentHash:G.digest(G.canonical(documents)),files};
 return {pages,review:{...review,reviewHash:G.digest(G.canonical(review))}};
}

function publicationContext(review,manifest){
 const {identityHash}=validateManifest(manifest);
 const {reviewHash,...body}=review;
 if(review.version!=='individual-mx-legal-v1'||review.origin!==manifest.financial.origin||
    reviewHash!==manifest.legalHash||reviewHash!==G.digest(G.canonical(body))||
    Object.keys(review.files).sort().join(',')!==[...G.PAGES].sort().join(','))
  throw Error('Legal review differs from manifest.');
 return {action:'individual-legal-review',identityHash,releaseHash:manifest.releaseHash,
  stateHash:reviewHash,commandHash:G.digest(G.canonical(review.files))};
}

function approvedIndividualLegal({review,pages,manifest,reviewApproval,publicationApproval,trustedKey,now=Date.now()}){
 const context=publicationContext(review,manifest);
 const reviewReceipt=verifyApproval(reviewApproval,{trustedKey,now,context});
 const publicationReceipt=verifyApproval(publicationApproval,{trustedKey,now,context:{
  ...context,action:'individual-legal-publication',commandHash:G.digest(G.canonical([context.commandHash,reviewReceipt]))
 }});
 if(publicationReceipt===reviewReceipt)throw Error('Separate publication consent required.');
 if(Object.keys(pages).sort().join(',')!==[...G.PAGES].sort().join(','))throw Error('Incomplete legal HTML.');
 for(const key of G.PAGES){
  const file=review.files[key],html=pages[key];
  if(typeof html!=='string'||Buffer.byteLength(html)!==file.bytes||G.digest(html)!==file.sha256||
     html.includes('VISTA PRIVADA PARA REVISIÓN'))throw Error('Legal HTML differs.');
 }
 return pages;
}

function individualSources(directory){
 return Object.fromEntries(G.PAGES.map(key=>{
  const file=path.join(directory,key+'.md'),stat=fs.lstatSync(file);
  if(!stat.isFile()||stat.size>65536)throw Error('Unverifiable legal text.');
  return [key,fs.readFileSync(file,'utf8')];
 }));
}

function readLegalPages(folder){
 return Object.fromEntries(G.PAGES.map(key=>{
  const file=path.join(folder,key,'index.html'),stat=fs.lstatSync(file);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size>200000)throw Error('Unverifiable document.');
  return [key,fs.readFileSync(file,'utf8')];
 }));
}
function writeLegalPages(folder,pages){
 for(const key of G.PAGES){
  const dir=path.join(folder,key);
  fs.mkdirSync(dir,{mode:0o700});
  fs.writeFileSync(path.join(dir,'index.html'),pages[key],{flag:'wx',mode:0o600});
 }
}
module.exports={prepareIndividualLegal,publicationContext,approvedIndividualLegal,readLegalPages,writeLegalPages,individualSources};
