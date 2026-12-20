'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const G=require('../commercial/legal-publication.cjs'),L=require('../commercial/legal-content.cjs');
// Technical bytes only: no invented operator, address, contact or fiscal identity.
const pages=()=>Object.fromEntries(G.PAGES.map(k=>[k,'<!doctype html><html lang="es"><title>Comprobación '+k+'</title><p>Prueba de integridad, no documento publicable.</p></html>']));
const reviewed=(p=pages(),patch={})=>G.reviewOf({legalVersion:G.TARGET,publicDataHash:G.digest('technical-public-data-digest-only'),documentHash:G.digest('technical-document-digest-only'),pages:p,...patch});
const receipt=r=>({format:'aldante-legal-publication-approval',version:1,project:G.PROJECT,legalVersion:G.TARGET,purpose:'publish-legal-documents-only',approvedReviewHash:r.reviewHash});
test('public fields reject blanks, pending values and template markers without inventing personal fixtures',()=>{
 for(const field of G.FIELDS)for(const value of ['', '   ', 'Pendiente', 'DOMICILIO_PENDIENTE', 'nombre-aqui', '[RESPONSABLE POR APROBAR]', 'Nombre por confirmar', 'TODO', 'TBD', 'YOUR_VALUE', '__ADDRESS__', '<REEMPLAZAR>'])assert.throws(()=>G.publicValue(field,value));
 assert.throws(()=>G.publicValue('unknown','not a personal identity'));assert.throws(()=>G.publicValue('address','texto\u202eoculto'));
 assert.throws(()=>G.publicValue('fiscalDisclosure','texto\ud800incorrecto'));
});
test('synthetic/example contacts, private credentials and extra KYC fields cannot enter public projection',()=>{
 for(const field of ['supportEmail','privacyEmail'])for(const value of ['support@example.test','privacy@example.com','mail@localhost','bad email','sk_test_never_a_credential'])assert.throws(()=>G.publicValue(field,value));
 for(const value of ['Synthetic test operator','Nombre ficticio'])assert.throws(()=>G.publicValue('responsible',value));
 assert.throws(()=>G.publicDetails({identityDocument:'must not publish'}));
 assert.throws(()=>G.ownerData({format:'aldante-legal-public-data',version:1,project:G.PROJECT,legalVersion:G.TARGET,publicDetails:{},bankAccount:'must not publish'}));
});
test('field bytes are not silently normalized and domain/name checks do not certify a real identity',()=>{
 assert.throws(()=>G.publicValue('fiscalDisclosure',' texto sin aprobar '));
 assert.equal(G.publicValue('fiscalDisclosure','Todo el contenido de esta prueba es técnico; no acredita identidad.'),'Todo el contenido de esta prueba es técnico; no acredita identidad.');
});
test('publication fingerprint binds version, exact public data, document hash and each of the five HTML pages',()=>{
 const p=pages(),r=reviewed(p);assert.deepEqual(reviewed(p),r);G.verifyApproval(r,receipt(r));
 for(const key of G.PAGES){const changed={...p,[key]:p[key]+' '};assert.notEqual(reviewed(changed).reviewHash,r.reviewHash);assert.throws(()=>G.verifyApproval(reviewed(changed),receipt(r)));}
 for(const field of ['publicDataHash','documentHash'])assert.throws(()=>G.verifyApproval(reviewed(p,{[field]:G.digest('different technical bytes')}),receipt(r)));
 assert.throws(()=>reviewed(p,{legalVersion:'sandbox-terms-v2'}));assert.throws(()=>reviewed({...p,extra:'not permitted'}));
});
test('approval is independent, scope-bound and rejects missing, obsolete, forged or altered reviews',()=>{
 const r=reviewed(),a=receipt(r);assert.throws(()=>G.verifyApproval(r,null));
 for(const patch of [{project:'other'},{legalVersion:'sandbox-terms-v2'},{purpose:'financial-deploy'},{approvedReviewHash:'0'.repeat(64)},{approved:true},{extra:'unexpected'}])assert.throws(()=>G.verifyApproval(r,{...a,...patch}));
 assert.throws(()=>G.verifyApproval({...r,publicDataHash:'0'.repeat(64)},a));assert.throws(()=>G.verifyApproval({...r,project:'other'},a));
 assert(Object.isFrozen(r.files)&&Object.isFrozen(r.files.terms));
});
test('v2 material and its empty draft hash remain exact; v3 remains inactive even with a claimed boolean',()=>{
 const before=L.legalBundle();assert.equal(L.VERSION,'sandbox-terms-v2');assert.equal(before.documentHash,'ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733');
 assert.throws(()=>G.enabled(),/v3 no está activa/);assert.throws(()=>G.candidate({approved:true,material:{version:G.TARGET}}),/v3 no está activa/);
 assert.deepEqual(L.legalBundle(),before);assert(L.html(before,'terms').includes('Fullhouse'));
});
test('Hosting rejects before writing files or reading a private approval, without preparing a financial plan',async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-publication-closed-'));
 try{const out=path.join(temp,'hosting'),B=require('../scripts/build-financial-staging-page.cjs');await assert.rejects(B.preparePage({legal:L.legalBundle()},{out,legalApprovalFile:path.join(temp,'missing.json')}),/v3 no está activa/);assert.deepEqual(fs.readdirSync(temp),[]);fs.mkdirSync(out);fs.writeFileSync(path.join(out,'historical.txt'),'historical technical bytes');await assert.rejects(B.preparePage({legal:L.legalBundle()},{out}),/v3 no está activa/);assert.equal(fs.readFileSync(path.join(out,'historical.txt'),'utf8'),'historical technical bytes');}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('exact file verification catches post-review tampering, additional route resources and symlinks',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-legal-byte-check-')),p=pages(),r=reviewed(p),a=receipt(r);
 try{
  for(const key of G.PAGES){fs.mkdirSync(path.join(temp,key));fs.writeFileSync(path.join(temp,key,'index.html'),p[key]);}
  assert.equal(G.verifySiteFiles(r,temp,a).reviewHash,r.reviewHash);
  fs.appendFileSync(path.join(temp,'privacy/index.html'),'changed');assert.throws(()=>G.verifySiteFiles(r,temp,a));fs.writeFileSync(path.join(temp,'privacy/index.html'),p.privacy);
  fs.writeFileSync(path.join(temp,'privacy/extra.js'),'not allowed');assert.throws(()=>G.verifySiteFiles(r,temp,a));fs.unlinkSync(path.join(temp,'privacy/extra.js'));
  fs.renameSync(path.join(temp,'privacy/index.html'),path.join(temp,'original.html'));fs.symlinkSync(path.join(temp,'original.html'),path.join(temp,'privacy/index.html'));assert.throws(()=>G.verifySiteFiles(r,temp,a));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('private JSON requires a regular private file and never echoes rejected content',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-private-legal-'));
 try{const file=path.join(temp,'input.json');fs.writeFileSync(file,'{"secret_value":"must-not-echo",',{mode:0o600});assert.throws(()=>G.privateJSON(file),e=>!e.message.includes('must-not-echo'));fs.writeFileSync(file,'{}');assert.deepEqual(G.privateJSON(file),{});fs.symlinkSync(file,path.join(temp,'linked.json'));assert.throws(()=>G.privateJSON(path.join(temp,'linked.json')));if(process.platform!=='win32'){fs.chmodSync(file,0o644);assert.throws(()=>G.privateJSON(file));}}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('byte verification rejects invalid UTF-8 even if decoding would produce the same visible text',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-legal-utf8-')),p=pages();p.privacy+='\ufffd';const r=reviewed(p),a=receipt(r);
 try{for(const key of G.PAGES){fs.mkdirSync(path.join(temp,key));fs.writeFileSync(path.join(temp,key,'index.html'),p[key]);}G.verifySiteFiles(r,temp,a);const file=path.join(temp,'privacy/index.html'),raw=fs.readFileSync(file);fs.writeFileSync(file,Buffer.concat([raw.subarray(0,raw.length-3),Buffer.from([0xff])]));assert.equal(fs.readFileSync(file,'utf8'),p.privacy);assert.throws(()=>G.verifySiteFiles(r,temp,a));}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('private paths are separated from Git and Hosting, and missing private data cannot create a review',()=>{
 const C=require('../scripts/legal-publication-review.cjs'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-legal-review-'));
 try{assert.throws(()=>C.privatePath(path.resolve(__dirname,'../README.md')));assert.equal(C.privatePath(path.resolve(__dirname,'../billing/legal-public-data.local.json')),path.resolve(__dirname,'../billing/legal-public-data.local.json'));assert(C.reviewPath(path.resolve(__dirname,'../dist-legal-review-new')));assert.throws(()=>C.reviewPath(path.resolve(__dirname,'../dist-staging')));assert.throws(()=>C.reviewPath(path.resolve(__dirname,'../dist-financial-staging-page')));assert.throws(()=>C.review(path.join(temp,'missing.json'),path.join(temp,'review')),/Publicación legal bloqueada/);assert.deepEqual(fs.readdirSync(temp),[]);}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('CLI default is inert and the Hosting CLI stops before loading a temporal configuration or making plans',()=>{
 const root=path.resolve(__dirname,'..'),before=fs.readdirSync(root).filter(n=>n.startsWith('dist-legal-review'));
 const r=JSON.parse(execFileSync(process.execPath,['scripts/legal-publication-review.cjs'],{cwd:root,encoding:'utf8'}));assert.equal(r.status,'NO_ACTION');assert.equal(r.publicationAuthorized,false);
 assert.throws(()=>execFileSync(process.execPath,['scripts/build-financial-staging-page.cjs'],{cwd:root,encoding:'utf8',stdio:'pipe'}),e=>e.status===2&&String(e.stderr).includes('v3 no está activa'));
 assert.deepEqual(fs.readdirSync(root).filter(n=>n.startsWith('dist-legal-review')),before);
});
test('publication guard and reviewer are covered by the existing future source inventory, without preparing a plan',()=>{
 const sources=require('../scripts/financial-staging-plan.cjs').sourceHashes();
 for(const file of ['commercial/legal-publication.cjs','commercial/legal-content-v3.cjs','scripts/legal-publication-review.cjs','scripts/build-financial-staging-page.cjs'])assert.equal(sources[file],G.digest(fs.readFileSync(path.resolve(__dirname,'..',file))));
});
