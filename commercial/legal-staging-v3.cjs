'use strict';
// Separate public-Staging edition. Never accepts private HTML as input or alters private rendering.
const fs=require('node:fs'),path=require('node:path'),G=require('./legal-publication.cjs'),V=require('./legal-content-v3.cjs');
const ROOT=path.resolve(__dirname,'..'),VERSION=G.TARGET,PRESENTATION='staging-public-v1',MODE='STAGING_PUBLIC_SANDBOX_ONLY';
const SOURCES=Object.freeze(Object.fromEntries(G.PAGES.map(k=>[k,'docs/legal-staging-v3/'+k+'.md'])));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fail=()=>{throw Error('Documentos públicos de Staging bloqueados: revisar edición, procedencia, archivos y aprobación nueva exacta.');};
function exact(v,keys){if(!v||Array.isArray(v)||![Object.prototype,null].includes(Object.getPrototypeOf(v))||Object.keys(v).sort().join(',')!==[...keys].sort().join(','))fail();}
const hashOK=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
function sources(){return Object.fromEntries(G.PAGES.map(k=>{const b=fs.readFileSync(path.join(ROOT,SOURCES[k])),s=b.toString('utf8');if(!Buffer.from(s).equals(b)||!s.startsWith('# Aldante · ')||/BORRADOR|VISTA PRIVADA|Revisión privada|propuesta, inactiva|Sin aprobación|Codex|\]\(README\.md(?:#[^)]*)?\)|#revision|#fuentes/.test(s))fail();return[k,s];}));}
function renderDocument(markdown,key,details,css){
 if(markdown!==sources()[key])fail(); // A private draft cannot be rewrapped as a public document.
 // Reuse the reviewed Markdown escaping/section parser, then take ONLY numbered sections
 // rendered from the separate public source. The private wrapper is never a publication input.
 const generated=V.renderDocument(markdown,key,details,css),start=generated.indexOf('<section id="seccion-1">'),stop=generated.indexOf('<section id="responsable">',start),other=generated.indexOf('<section id="fuentes">',start),end=Math.min(stop,other);
 if(start<0||end<start)fail();const body=generated.slice(start,end),headings=[...markdown.matchAll(/^## (.+)$/gm)].map(x=>x[1]);
 if((body.match(/<section id="seccion-/g)||[]).length!==headings.length)fail();
 const names={terms:'Términos',privacy:'Privacidad',subscriptions:'Suscripción',refunds:'Reembolsos',support:'Ayuda'},nav=G.PAGES.map(k=>'<a '+(k===key?'aria-current="page" ':'')+'href="../'+k+'/index.html">'+names[k]+'</a>').join(''),title=markdown.split('\n')[0].slice(2),identityTitle=key==='privacy'?'Información del responsable':'Datos del responsable';
 const identity='<section id="responsable"><h2>'+identityTitle+'</h2><p>El responsable es una persona física en México. Aldante es el nombre del producto y no sustituye su identidad legal.</p><dl><dt>Nombre legal completo</dt><dd>'+esc(details.responsible)+'</dd><dt>Domicilio</dt><dd>'+esc(details.address)+'</dd>'+(key==='privacy'?'<dt>Correo de privacidad</dt><dd>'+esc(details.privacyEmail)+'</dd>':'')+'</dl></section>';
 return '<!doctype html><html lang="es" data-legal-presentation="'+PRESENTATION+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>'+esc(title)+'</title><style>'+css+'</style></head><body><header><strong class="brand">ALDANTE</strong><span>Staging · Stripe Sandbox · '+VERSION+'</span></header><div class="layout"><nav class="documents" aria-label="Cinco documentos">'+nav+'</nav><main id="contenido"><h1>'+esc(title)+'</h1><aside id="alcance">ENTORNO DE PRUEBAS. Solo dos cuentas controladas FIN-1/FIN-2 y contenido sintético. Sin dinero real ni clientes externos. Publicar estos documentos no abre el ensayo; su inicio requiere autorización independiente.</aside><nav class="index" aria-label="Índice de este documento"><ol>'+headings.map((s,i)=>'<li><a href="#seccion-'+(i+1)+'">'+esc(s.replace(/^\d+\.\s+/,''))+'</a></li>').join('')+'</ol><p><a href="#responsable">'+identityTitle+'</a></p></nav>'+body+identity+'<footer><a href="#contenido">Volver al principio</a><p>Aldante · Staging · Solo ensayo Sandbox · Sin cobros reales</p>'+nav+'</footer></main></div></body></html>';
}
function reviewOf({privateReviewHash,publicDataHash,documentHash,pages}){
 if(![privateReviewHash,publicDataHash,documentHash].every(hashOK))fail();
 const files=G.reviewOf({legalVersion:VERSION,publicDataHash,documentHash,pages}).files;
 const body={format:'aldante-staging-public-review',version:1,project:G.PROJECT,legalVersion:VERSION,presentation:PRESENTATION,mode:MODE,privateReviewHash,publicDataHash,documentHash,files};return Object.freeze({...body,reviewHash:G.digest(G.canonical(body))});
}
function verifyApproval(review,approval){
 exact(review,['format','version','project','legalVersion','presentation','mode','privateReviewHash','publicDataHash','documentHash','files','reviewHash']);const{reviewHash,...raw}=review;
 if(review.format!=='aldante-staging-public-review'||review.version!==1||review.project!==G.PROJECT||review.legalVersion!==VERSION||review.presentation!==PRESENTATION||review.mode!==MODE||![reviewHash,review.privateReviewHash,review.publicDataHash,review.documentHash].every(hashOK)||G.digest(G.canonical(raw))!==reviewHash)fail();
 exact(approval,['format','version','project','legalVersion','presentation','purpose','approvedReviewHash']);
 if(approval.format!=='aldante-staging-public-approval'||approval.version!==1||approval.project!==G.PROJECT||approval.legalVersion!==VERSION||approval.presentation!==PRESENTATION||approval.purpose!=='approve-staging-public-content-only'||approval.approvedReviewHash!==reviewHash)fail();
}
function prepareReview(publicDetails,privateReviewHash){
 if(!hashOK(privateReviewHash))fail();const details=V.validateDetails(publicDetails),documents=sources(),css=fs.readFileSync(path.join(ROOT,'commercial/legal.css'),'utf8');
 // Fiscal wording remains exactly the private statement, only its heading/presentation changes.
 const paragraph=documents.terms.split('## 5. Alcance fiscal del ensayo\n\n')[1]?.split('\n## ')[0].trim().replace(/\n/g,' ');if(paragraph!==details.fiscalDisclosure)fail();
 const material=Object.freeze({version:VERSION,presentation:PRESENTATION,mode:MODE,details,documents,cssHash:G.digest(css)}),pages=Object.freeze(Object.fromEntries(G.PAGES.map(k=>[k,renderDocument(documents[k],k,details,css)]))),review=reviewOf({privateReviewHash,publicDataHash:G.digest(G.canonical(details)),documentHash:G.digest(G.canonical(material)),pages});
 return{material,pages,review,publicationAuthorized:false,deploymentAuthorized:false};
}
function verifySiteFiles(review,site,approval){
 verifyApproval(review,approval);const root=fs.realpathSync(site),pages={};if(fs.lstatSync(site).isSymbolicLink())fail();
 for(const key of G.PAGES){const dir=path.join(root,key),file=path.join(dir,'index.html'),d=fs.lstatSync(dir),s=fs.lstatSync(file);if(!d.isDirectory()||d.isSymbolicLink()||!s.isFile()||s.isSymbolicLink()||s.size>2*1024*1024||fs.realpathSync(dir)!==dir||fs.readdirSync(dir).sort().join(',')!=='index.html')fail();const b=fs.readFileSync(file),text=b.toString('utf8');if(!Buffer.from(text).equals(b)||!text.includes('data-legal-presentation="'+PRESENTATION+'"')||/VISTA PRIVADA|Revisión privada|Solo revisión privada/.test(text))fail();pages[key]=text;}
 const current=reviewOf({...review,pages});if(current.reviewHash!==review.reviewHash)fail();return current;
}
module.exports={VERSION,PRESENTATION,MODE,SOURCES,sources,renderDocument,reviewOf,verifyApproval,prepareReview,verifySiteFiles};
