'use strict';
// Offline publication consent. This does not approve a contract, identify a person,
// open Checkout, or replace any historical legal hash/financial consent.
const crypto=require('node:crypto'),fs=require('node:fs');
const PROJECT='fullhouse-staging',TARGET='sandbox-terms-v3';
const FIELDS=Object.freeze(['responsible','address','supportEmail','privacyEmail','fiscalDisclosure']);
const PAGES=Object.freeze(['terms','privacy','subscriptions','refunds','support']);
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
function fail(){throw Error('Publicación legal bloqueada: revisa versión, campos públicos y aprobación exacta. No se publicaron documentos.');}
function exact(value,keys){if(!value||typeof value!=='object'||Array.isArray(value)||![Object.prototype,null].includes(Object.getPrototypeOf(value))||Object.keys(value).sort().join(',')!==[...keys].sort().join(','))fail();}
function canonical(value){if(value===null||typeof value!=='object')return JSON.stringify(value);if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';}
function publicValue(field,value){
 if(!FIELDS.includes(field)||typeof value!=='string'||value.length<3||value.length>1000||value!==value.trim()||Buffer.from(value,'utf8').toString('utf8')!==value||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(value))fail();
 const folded=value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 const words=folded.replace(/[_-]+/g,' ');
 if(/\b(?:pendiente|tbd|placeholder|changeme|reemplazar|completar|unknown)\b|\b(?:nombre|domicilio|direccion|correo|email|responsable|datos)\s+(?:aqui|here)\b/i.test(words))fail();
 if(/\b(?:pendiente|tbd|placeholder|changeme|reemplazar|completar|unknown)\b|^todo$|\bTODO[:_]|por[\s_-]+(?:aprobar|confirmar|definir|completar|proporcionar)|(?:YOUR|REPLACE|CHANGEME)[_\s]|\[[^\]]*\]|<[^>]*>|__[A-Z_]+__|\b(?:sk|rk)_(?:test|live)_|\bwhsec_|-----BEGIN|private_key|service_account/i.test(folded))fail();
 if(['responsible','address'].includes(field)&&/\b(?:fictici\w*|synthetic|dummy|ejemplo|example)\b/i.test(folded))fail();
 if(field.endsWith('Email')){
  if(value.length>254||! /^[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(value))fail();
  const domain=value.split('@')[1].toLowerCase();
  if(/(?:^|\.)(?:test|invalid|example|localhost)$/.test(domain)||/(?:^|\.)example\.(?:com|net|org)$/.test(domain))fail();
 }
 return value; // No normalization of the approved bytes.
}
function publicDetails(details){exact(details,FIELDS);return Object.fromEntries(FIELDS.map(k=>[k,publicValue(k,details[k])]));}
function ownerData(value){
 exact(value,['format','version','project','legalVersion','publicDetails']);
 if(value.format!=='aldante-legal-public-data'||value.version!==1||value.project!==PROJECT||value.legalVersion!==TARGET)fail();
 const details=publicDetails(value.publicDetails);
 return {details,publicDataHash:digest(canonical(details))};
}
function privateJSON(file){
 try{
  const st=fs.lstatSync(file);if(!st.isFile()||st.isSymbolicLink()||st.size>64*1024||process.platform!=='win32'&&(st.mode&0o077)!==0)fail();
  const raw=fs.readFileSync(file),text=raw.toString('utf8');if(raw.length>64*1024||!Buffer.from(text,'utf8').equals(raw))fail();return JSON.parse(text);
 }catch{fail();}
}
// Pure fingerprinting is separate from identity validation; a matching hash alone
// never authorizes publication. The complete gate below always validates both.
function reviewOf({legalVersion,publicDataHash,documentHash,pages}){
 if(legalVersion!==TARGET||![publicDataHash,documentHash].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))fail();
 exact(pages,PAGES);
 const files=Object.fromEntries(PAGES.map(k=>{if(typeof pages[k]!=='string'||!pages[k]||Buffer.byteLength(pages[k])>2*1024*1024)fail();return[k,{sha256:digest(pages[k]),bytes:Buffer.byteLength(pages[k])}];}));
 for(const item of Object.values(files))Object.freeze(item);Object.freeze(files);
 const content={format:'aldante-legal-publication-review',version:1,project:PROJECT,legalVersion,publicDataHash,documentHash,files};
 return Object.freeze({...content,reviewHash:digest(canonical(content))});
}
function verifyApproval(review,approval){
 exact(review,['format','version','project','legalVersion','publicDataHash','documentHash','files','reviewHash']);
 const {reviewHash,...content}=review;
 if(review.format!=='aldante-legal-publication-review'||review.version!==1||review.project!==PROJECT||review.legalVersion!==TARGET||reviewHash!==digest(canonical(content)))fail();
 exact(approval,['format','version','project','legalVersion','purpose','approvedReviewHash']);
 if(approval.format!=='aldante-legal-publication-approval'||approval.version!==1||approval.project!==PROJECT||approval.legalVersion!==TARGET||approval.purpose!=='publish-legal-documents-only'||approval.approvedReviewHash!==review.reviewHash)fail();
}
function enabled(){if(require('./legal-content.cjs').VERSION!==TARGET)throw Error('Publicación legal bloqueada: v3 no está activa. v2 permanece intacta.');}
function candidate(legal){
 enabled();
 if(legal?.material?.version!==TARGET||legal.approved!==true)fail();
 const L=require('./legal-content.cjs'),details=publicDetails(legal.material.details),trusted=L.legalBundle({approved:true,details});
 if(legal.documentHash!==trusted.documentHash||JSON.stringify(legal.material)!==JSON.stringify(trusted.material)||canonical(legal.urls)!==canonical(trusted.urls))fail();
 function noMarkers(value){if(typeof value==='string'&&/\[[^\]]*\]|\{\{[^}]*\}\}|\$\{[^}]*\}|__[A-Z_]+__|\b(?:TBD|TODO)\b/.test(value))fail();else if(value&&typeof value==='object')for(const child of Object.values(value))noMarkers(child);}
 noMarkers(trusted.material.documents);
 const pages=Object.freeze(Object.fromEntries(PAGES.map(k=>[k,L.html(trusted,k)])));
 return {pages,review:reviewOf({legalVersion:TARGET,publicDataHash:digest(canonical(details)),documentHash:trusted.documentHash,pages})};
}
function authorize(legal,approvalFile){
 const result=candidate(legal);verifyApproval(result.review,privateJSON(approvalFile));return result;
}
function verifySiteFiles(review,site,approval){
 const path=require('node:path'),root=fs.realpathSync(site),pages={};
 if(fs.lstatSync(site).isSymbolicLink())fail();
 for(const key of PAGES){
  const dir=path.join(root,key),file=path.join(dir,'index.html'),d=fs.lstatSync(dir),s=fs.lstatSync(file);
  if(d.isSymbolicLink()||!d.isDirectory()||s.isSymbolicLink()||!s.isFile()||s.size>2*1024*1024||fs.realpathSync(dir)!==dir||fs.readdirSync(dir).sort().join(',')!=='index.html')fail();
  const raw=fs.readFileSync(file),text=raw.toString('utf8');if(!Buffer.from(text,'utf8').equals(raw))fail();pages[key]=text;
 }
 const current=reviewOf({legalVersion:review.legalVersion,publicDataHash:review.publicDataHash,documentHash:review.documentHash,pages});
 if(current.reviewHash!==review.reviewHash)fail();verifyApproval(current,approval);return current;
}
module.exports={PROJECT,TARGET,FIELDS,PAGES,digest,canonical,publicValue,publicDetails,ownerData,privateJSON,reviewOf,verifyApproval,enabled,candidate,authorize,verifySiteFiles};
