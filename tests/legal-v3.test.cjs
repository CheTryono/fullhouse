'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const G=require('../commercial/legal-publication.cjs'),V3=require('../commercial/legal-content-v3.cjs'),C=require('../scripts/legal-publication-review.cjs');
// Escaping fixtures are technical strings, not invented personal identities. They are never accepted as owner data or used for publication.
const technical=Object.fromEntries(G.FIELDS.map(k=>[k,'bytes de prueba <script> sin identidad & " >']));
const documents=V3.sources();
const pages=()=>Object.fromEntries(G.PAGES.map(k=>[k,V3.renderDocument(documents[k],k,technical,'body{color:black}') ]));
test('five v3 documents are the exact reviewed Markdown, without changing active v2 or its legal hash',()=>{
 assert.equal(V3.VERSION,'sandbox-terms-v3');assert.equal(V3.MODE,'PRIVATE_REVIEW_ONLY');
 assert.deepEqual(Object.keys(documents),G.PAGES);
 for(const k of G.PAGES)assert.equal(documents[k],fs.readFileSync(path.resolve(__dirname,'..',V3.SOURCES[k]),'utf8'));
 const old=require('../commercial/legal-content.cjs');assert.equal(old.VERSION,'sandbox-terms-v2');assert.equal(old.legalBundle().documentHash,'ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733');
 assert.throws(()=>G.enabled(),/v3 no está activa/);
});
test('v3 renders headings, the article 15 matrix and offline links while retaining unresolved legal issues',()=>{
 const p=pages();for(const html of Object.values(p)){assert(html.startsWith('<!doctype html>'));assert(html.includes('ALDANTE'));assert(html.includes('VISTA PRIVADA PARA REVISIÓN'));assert(html.includes('Sin vigencia comercial'));assert(html.includes('id="seccion-1"'));assert(!html.includes('[NOMBRE LEGAL EXACTO'));assert(!html.includes('[DOMICILIO EXACTO'));}
 assert(p.privacy.includes('<table>')&&p.privacy.includes('Medios y procedimiento ARCO'));
 assert(p.privacy.includes('Ningún requisito se declara cumplido'));
 assert(p.subscriptions.includes('cinco días naturales')&&p.subscriptions.includes('cancelación inmediata'));
 assert(p.terms.includes('pendientes de revisión')&&!p.terms.includes('RESICO'));
 assert(p.support.includes(V3.CONTACT));
 for(const [key,html]of Object.entries(p))for(const m of html.matchAll(/href="([^"]+)"/g)){
  if(m[1].startsWith('#'))assert(html.includes('id="'+m[1].slice(1)+'"'),key+' '+m[1]);
  else assert(G.PAGES.some(k=>m[1]==='../'+k+'/index.html'),m[1]);
 }
});
test('terms and privacy begin with the service and user; the legal identity is retained at the end',()=>{
 const details=Object.freeze({...technical,responsible:'IDENTIDAD_TECNICA',address:'DIRECCION_TECNICA.'});
 const terms=V3.renderDocument(documents.terms,'terms',details,''),privacy=V3.renderDocument(documents.privacy,'privacy',details,'');
 const first=terms.split('<section id="responsable">')[0];
 assert(first.includes('Aldante y alcance del ensayo')&&first.includes('Este ensayo privado utiliza exclusivamente'));
 assert(!first.includes(details.responsible)&&!first.includes(details.address));
 assert(terms.includes('<h2>Datos del responsable</h2>')&&terms.includes('<dd>'+details.responsible+'</dd>')&&terms.includes('<dd>'+details.address+'</dd>'));
 assert(terms.includes('persona física en México'));
 const initialPrivacy=privacy.split('<section id="seccion-2">')[0];assert(initialPrivacy.includes('Tu privacidad en Aldante'));assert(!initialPrivacy.includes(details.responsible)&&!initialPrivacy.includes(details.address));
 assert(privacy.includes('<h2>Información del responsable</h2>'));assert(privacy.indexOf('id="responsable"')>privacy.indexOf('id="fuentes"'));
});
test('all five documents retain complete identity once; privacy has one final contact and terms keeps the fiscal disclosure once',()=>{
 const details=Object.freeze({...technical,responsible:'IDENTIDAD_TECNICA_COMPLETA',address:'DIRECCION_TECNICA.',supportEmail:V3.CONTACT,privacyEmail:V3.CONTACT,fiscalDisclosure:V3.fiscalText()});
 const before=G.digest(G.canonical(details));
 for(const key of G.PAGES){
  const html=V3.renderDocument(documents[key],key,details,''),data=html.match(/<section id="responsable">([\s\S]*?)<\/section>/)[1];
  for(const value of [details.responsible,details.address,V3.CONTACT])assert.equal(html.split(value).length-1,1,key+' '+value);
  assert(data.includes('<dd>'+details.responsible+'</dd>')&&data.includes('<dd>'+details.address+'</dd>'));
  assert.equal((data.match(/<dd>/g)||[]).length,key==='privacy'?3:2);
  if(key==='privacy'){assert(data.includes('<dt>Correo de privacidad</dt><dd>'+V3.CONTACT+'</dd>'));assert(html.includes('href="#responsable">Información del responsable</a>'));}
  if(key==='terms')assert.equal(html.split(details.fiscalDisclosure).length-1,1);
 }
 assert.equal(G.digest(G.canonical(details)),before);
});
test('all five indexes display a single automatic number and keep every section target and numbered heading',()=>{
 for(const [key,html]of Object.entries(pages())){
  const index=html.match(/<nav class="index"[^>]*><ol>(.*?)<\/ol>/)[1];
  const links=[...index.matchAll(/<li><a href="#seccion-(\d+)">([^<]+)<\/a><\/li>/g)];
  const headings=[...html.matchAll(/<section id="seccion-(\d+)"><h2>([^<]+)<\/h2>/g)];
  assert.equal(links.length,headings.length,key);assert(links.length>0);
  for(let i=0;i<links.length;i++){assert.equal(links[i][1],headings[i][1]);assert.equal(Number(links[i][1]),i+1);assert(!/^\d+\./.test(links[i][2]));assert.equal(headings[i][2],(i+1)+'. '+links[i][2]);}
  assert(html.includes('</ol><p><a href="#responsable">'+(key==='privacy'?'Información del responsable':'Datos del responsable')+'</a></p></nav>'));
 }
});
test('address punctuation skips only an adjacent template period, including emphasis, without normalizing input bytes',()=>{
 const slot='[DOMICILIO EXACTO POR APORTAR PRIVADAMENTE Y APROBAR]';
 for(const address of ['DIRECCION_TECNICA','DIRECCION_TECNICA.','SEGMENTO. DIRECCION_TECNICA.','DIRECCION_TECNICA..']){
  const details=Object.freeze({...technical,address}),before=JSON.stringify(details),beforeHash=G.digest(G.canonical(details)),terminal=address.endsWith('.')?'':'.';
  const privacy=V3.renderDocument(documents.privacy,'privacy',details,'');
  assert(privacy.includes('<dd>'+address+'</dd>'));assert(!privacy.includes('<strong>'+address+'</strong>..'));
  for(const sentence of [slot+'. Fin.','**'+slot+'**. Fin.','**'+slot+'.** Fin.']){
   const md='# Aldante · Comprobación\n\n## 1. Puntuación\n\n'+sentence;
   const html=V3.renderDocument(md,'privacy',details,'');
   const paragraph=html.match(/id="seccion-1"><h2>[^<]*<\/h2><p>(.*?)<\/p>/)[1].replace(/<\/?strong>/g,'');
   assert.equal(paragraph,address+terminal+' Fin.');
  }
  assert.equal(JSON.stringify(details),before);assert.equal(G.digest(G.canonical(details)),beforeHash);
 }
});
test('personal bytes and Markdown-like input stay text, with no script, form, resource or remote request',()=>{
 const html=V3.renderDocument(documents.terms,'terms',{...technical,responsible:'[x](https://not-used.invalid) <img src=x onerror=x>'},'');
 assert(html.includes('[x](https://not-used.invalid) &lt;img src=x onerror=x&gt;'));
 assert(!/<(?:script|iframe|img|form|link)\b/i.test(html));assert(html.includes("default-src 'none'"));assert(!/(?:src|href)="https?:/.test(html));
 assert(html.includes('&lt;script&gt;'));
});
test('unreviewed links, unresolved new slots and unsupported image syntax fail closed',()=>{
 for(const suffix of ['\n\n[externo](https://not-used.invalid)', '\n\n[nuevo](javascript:alert)', '\n\n[RESPONSABLE PENDIENTE]', '\n\n![imagen](x)'])assert.throws(()=>V3.renderDocument(documents.terms+suffix,'terms',technical,''));
 assert.throws(()=>V3.renderDocument(documents.terms,'other',technical,''));
});
test('fiscal projection comes from the exact reviewed paragraph, not a new fiscal claim',()=>{
 const expected=documents.terms.split('## 5. Declaración fiscal propuesta para el ensayo\n\n')[1].split('\n## ')[0].trim().replace(/\n/g,' ');
 assert.equal(V3.fiscalText(),expected);assert(G.publicValue('fiscalDisclosure',expected));assert(!expected.includes('RESICO'));
 assert.throws(()=>V3.fiscalText({terms:'no fiscal section'}));
});
test('reviewed contacts and fiscal wording must match exactly; a compatible text is still not a complete owner identity',()=>{
 const text={supportEmail:V3.CONTACT,privacyEmail:V3.CONTACT,fiscalDisclosure:V3.fiscalText()};V3.assertReviewedText(text);
 for(const patch of [{supportEmail:V3.CONTACT.toUpperCase()},{privacyEmail:V3.CONTACT.toUpperCase()},{fiscalDisclosure:text.fiscalDisclosure+' '},{fiscalDisclosure:'texto diferente'}])assert.throws(()=>V3.assertReviewedText({...text,...patch}));
 assert.throws(()=>V3.validateDetails(text)); // No invented name/address to pass the identity fields.
});
test('incomplete or claimed-approved input cannot create a private review or authorize Hosting',async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-v3-closed-'));
 try{
  const file=path.join(temp,'owner.json'),base={format:'aldante-legal-public-data',version:1,project:G.PROJECT,legalVersion:G.TARGET,publicDetails:{}};
  for(const value of [base,{...base,approved:true},{...base,project:'other'},{...base,legalVersion:'sandbox-terms-v2'}]){
   fs.writeFileSync(file,JSON.stringify(value),{mode:0o600});assert.throws(()=>C.check(file));assert.throws(()=>C.review(file,path.join(temp,'preview')));assert(!fs.existsSync(path.join(temp,'preview')));
  }
  assert.throws(()=>V3.prepareReview({...technical,approved:true}));
  const B=require('../scripts/build-financial-staging-page.cjs');await assert.rejects(B.preparePage({legal:{approved:true,material:{version:V3.VERSION}}},{out:path.join(temp,'hosting')}),/v3 no está activa/);assert(!fs.existsSync(path.join(temp,'hosting')));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('technical v3 HTML fingerprints detect file, public data, text and CSS changes; even a matching content receipt cannot publish',()=>{
 const p=pages(),metadata={legalVersion:V3.VERSION,publicDataHash:G.digest('technical data only'),documentHash:G.digest('technical text only')},r=G.reviewOf({...metadata,pages:p});
 const a={format:'aldante-legal-publication-approval',version:1,project:G.PROJECT,legalVersion:V3.VERSION,purpose:'publish-legal-documents-only',approvedReviewHash:r.reviewHash};G.verifyApproval(r,a);
 for(const k of G.PAGES){const next=G.reviewOf({...metadata,pages:{...p,[k]:p[k]+' '}});assert.throws(()=>G.verifyApproval(next,a));}
 for(const field of ['publicDataHash','documentHash'])assert.throws(()=>G.verifyApproval(G.reviewOf({...metadata,[field]:G.digest('changed'),pages:p}),a));
 const styled={...p,terms:V3.renderDocument(documents.terms,'terms',technical,'body{color:blue}')};assert.throws(()=>G.verifyApproval(G.reviewOf({...metadata,pages:styled}),a));
 assert.throws(()=>G.candidate({approved:true,material:{version:V3.VERSION},documentHash:r.documentHash}),/v3 no está activa/);
});
test('private data, review and approval cannot traverse symbolic parents or a Hosting folder',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-v3-path-'));
 try{fs.mkdirSync(path.join(temp,'real'));fs.symlinkSync(path.join(temp,'real'),path.join(temp,'linked'),'dir');for(const file of [path.join(temp,'linked/data.json'),path.join(temp,'linked/review')])assert.throws(()=>C.privatePath(file),/Ruta privada/);assert.throws(()=>C.reviewPath(path.resolve(__dirname,'../dist-staging')));}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('private approval verification rejects a claimed publication flag and incomplete data without granting a content approval',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-v3-approval-'));
 try{for(const key of G.PAGES)fs.mkdirSync(path.join(temp,key));const file=path.join(temp,'review.private.json');fs.writeFileSync(file,JSON.stringify({publicationAuthorized:true}),{mode:0o600});assert.throws(()=>C.verifyReview(temp,path.join(temp,'missing.json')),/no autoriza publicación/);fs.writeFileSync(file,JSON.stringify({publicationAuthorized:false,publicDetails:{}}));assert.throws(()=>C.verifyReview(temp,path.join(temp,'missing.json')));}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('CLI errors and default plan expose no private field values and create no automatic approval',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-v3-cli-')),root=path.resolve(__dirname,'..');
 try{const file=path.join(temp,'owner.json');fs.writeFileSync(file,JSON.stringify({privateContent:'NEVER_ECHO_OWNER_DATA'}),{mode:0o600});assert.throws(()=>execFileSync(process.execPath,['scripts/legal-publication-review.cjs','--check',file],{cwd:root,encoding:'utf8',stdio:'pipe'}),e=>e.status===2&&!String(e.stderr).includes('NEVER_ECHO_OWNER_DATA'));assert.deepEqual(fs.readdirSync(temp),['owner.json']);const info=JSON.parse(execFileSync(process.execPath,['scripts/legal-publication-review.cjs'],{cwd:root,encoding:'utf8'}));assert.equal(info.publicationAuthorized,false);}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
