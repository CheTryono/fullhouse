'use strict';
// Isolated private review only. The active v2 generator and publication gate do not import this module.
const fs=require('node:fs'),path=require('node:path'),G=require('./legal-publication.cjs');
const VERSION=G.TARGET,MODE='PRIVATE_REVIEW_ONLY',CONTACT='contacto.aldante@gmail.com';
const ROOT=path.resolve(__dirname,'..'),SOURCES=Object.freeze(Object.fromEntries(G.PAGES.map(k=>[k,'docs/legal-v3/'+k+'.md'])));
const SLOTS=Object.freeze({'[NOMBRE LEGAL EXACTO POR APORTAR PRIVADAMENTE Y APROBAR]':'responsible','[DOMICILIO EXACTO POR APORTAR PRIVADAMENTE Y APROBAR]':'address'});
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fail(){throw Error('Revisión privada v3 bloqueada: revisa los textos, campos y contactos. No se publicaron documentos.');}
function read(file){const raw=fs.readFileSync(path.join(ROOT,file)),text=raw.toString('utf8');if(!Buffer.from(text,'utf8').equals(raw))fail();return text;}
function sources(){return Object.freeze(Object.fromEntries(G.PAGES.map(k=>[k,read(SOURCES[k])])));}
function fiscalText(documents=sources()){
 const parts=documents.terms.split('## 5. Declaración fiscal propuesta para el ensayo\n\n');
 if(parts.length!==2)fail();const text=parts[1].split('\n## ')[0].trim().replace(/\n/g,' ');
 if(!text)fail();return text;
}
function href(target){
 if(target==='#responsable')return '#responsable';
 if(target==='README.md')return '#revision';
 if(target==='README.md#fuentes-y-alcance-jurídico')return '#fuentes';
 const key=G.PAGES.find(k=>target===k+'.md');if(!key)fail();return '../'+key+'/index.html';
}
function inline(text,details){
 const pattern=/\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]\n]+)\]\(([^)\n]+)\)|(\[NOMBRE LEGAL EXACTO POR APORTAR PRIVADAMENTE Y APROBAR\]|\[DOMICILIO EXACTO POR APORTAR PRIVADAMENTE Y APROBAR\])/g;
 const addressSlot=Object.keys(SLOTS).find(slot=>SLOTS[slot]==='address');
 let result='',previous=0;
 for(const match of text.matchAll(pattern)){
  result+=esc(text.slice(previous,match.index));
  if(match[1]!==undefined)result+='<strong>'+inline(match[1],details)+'</strong>';
  else if(match[2]!==undefined)result+='<code>'+esc(match[2])+'</code>';
  else if(match[3]!==undefined)result+='<a href="'+href(match[4])+'">'+esc(match[3])+'</a>';
  else result+=esc(details[SLOTS[match[5]]]); // Never parse a personal value as Markdown/HTML.
  previous=match.index+match[0].length;
  // Suppress only the template's adjacent period; keep every byte of the address.
  if(text[previous]==='.'&&details.address.endsWith('.')&&(match[5]===addressSlot||match[1]?.endsWith(addressSlot)))previous++;
 }
 return result+esc(text.slice(previous));
}
function structure(markdown){
 if(!markdown.startsWith('# Aldante · ')||markdown.includes('!['))fail();
 let unfilled=markdown;for(const slot of Object.keys(SLOTS))unfilled=unfilled.split(slot).join('');
 unfilled=unfilled.replace(/\[[^\]\n]+\]\([^)\n]+\)/g,'');
 if(/\[[^\]\n]*\]|\{\{|\$\{|__[A-Z_]+__|\b(?:TODO|TBD)\b/.test(unfilled))fail();
 const sections=[...markdown.matchAll(/^## (.+)$/gm)].map(m=>m[1]);if(!sections.length)fail();
 return {title:markdown.split('\n')[0].slice(2),sections};
}
// Pure presentation function for escaped technical fixtures too; it never validates identity or authorizes anything.
function renderDocument(markdown,key,details,css,individual=false){
 const publicIndividual=individual==='public-individual';
 if(!G.PAGES.includes(key))fail();const {title,sections}=structure(markdown),lines=markdown.split('\n');
 let body='',paragraph=[],table=[],section=false,index=0;
 const flushParagraph=()=>{if(paragraph.length){body+='<p>'+inline(paragraph.join(' '),details)+'</p>';paragraph=[];}};
 const flushTable=()=>{
  if(!table.length)return;
  const cells=line=>line.slice(1,-1).split('|').map(x=>inline(x.trim(),details));
  if(table.length<3||!/^\|[ :|-]+\|$/.test(table[1]))fail();
  const headings=cells(table[0]);body+='<div style="overflow-x:auto"><table><thead><tr>'+headings.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>';
  for(const row of table.slice(2)){const values=cells(row);if(values.length!==headings.length)fail();body+='<tr>'+values.map(x=>'<td>'+x+'</td>').join('')+'</tr>';}
  body+='</tbody></table></div>';table=[];
 };
 for(const line of lines.slice(1)){
  if(line.startsWith('## ')){flushParagraph();flushTable();if(section)body+='</section>';section=true;body+='<section id="seccion-'+(++index)+'"><h2>'+inline(line.slice(3),details)+'</h2>';}
  else if(!line.trim()){flushParagraph();flushTable();}
  else if(line.startsWith('|')){flushParagraph();table.push(line);}
  else{flushTable();paragraph.push(line);}
 }
 flushParagraph();flushTable();if(section)body+='</section>';
 const nav=G.PAGES.map(k=>'<a '+(k===key?'aria-current="page" ':'')+'href="../'+k+'/index.html">'+esc({terms:'Términos',privacy:'Privacidad',subscriptions:individual?'Pagos individuales':'Suscripción',refunds:'Reembolsos',support:'Ayuda'}[k])+'</a>').join('');
 const identityTitle=key==='privacy'?'Información del responsable':'Datos del responsable';
 const identityKeys=key==='privacy'?['responsible','address','privacyEmail']:individual?(key==='support'?['supportEmail']:key==='terms'?['responsible','address']:[]):['responsible','address'];
 const fields={responsible:key==='privacy'?'Nombre legal completo':'Responsable',address:'Domicilio',privacyEmail:'Correo de privacidad',supportEmail:'Correo de soporte'};
 const identity=identityKeys.length?'<section id="responsable"><h2>'+esc(identityTitle)+'</h2><p>'+(['terms','privacy'].includes(key)?(publicIndividual?'Aldante es el nombre del servicio.':'El responsable previsto es una persona física en México. El nombre Aldante no sustituye su identidad. '):'')+(publicIndividual?'':'Estos datos son privados durante la revisión; la publicación requiere otra autorización.')+'</p><dl>'+identityKeys.map(k=>'<dt>'+esc(fields[k])+'</dt><dd>'+esc(details[k])+'</dd>').join('')+'</dl></section>':'';
 const sourcesNote=individual?'':'<section id="fuentes"><h2>Fuentes y alcance de la revisión</h2><p>Fuentes de LFPC, LFPDPPP y Stripe México comunicadas por el propietario. Los intentos anteriores de Codex devolvieron HTTP 403, sin obtener su contenido. No hay verificación jurídica independiente. ARCO, limitación de uso/divulgación, comunicación de cambios, avisos y cancelación mantienen las cuestiones abiertas descritas en estos textos.</p></section>';
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>'+esc(title)+'</title><style>'+css+'</style></head><body><header><strong class="brand">ALDANTE</strong><span>'+(publicIndividual?'Pagos individuales':'Revisión privada · '+(individual?'Pagos individuales · borrador':VERSION))+'</span></header><div class="layout"><nav class="documents" aria-label="Cinco documentos">'+nav+'</nav><main id="contenido"><h1>'+esc(title)+'</h1>'+(publicIndividual?'':'<aside id="revision">VISTA PRIVADA PARA REVISIÓN. No es una aprobación jurídica, de publicación o financiera. '+(individual?'No hay fecha de entrada en vigor.':'V3 permanece inactiva; no hay fecha de entrada en vigor. Revisa los cinco documentos y los datos que se mostrarían públicamente. Ningún booleano o vista previa abre Checkout.')+'</aside>')+'<nav class="index" aria-label="Índice de este documento"><ol>'+sections.map((s,i)=>'<li><a href="#seccion-'+(i+1)+'">'+esc(s.replace(/^\d+\.\s+/,''))+'</a></li>').join('')+'</ol>'+(identity?'<p><a href="#responsable">'+esc(identityTitle)+'</a></p>':'')+'</nav>'+body+(key==='privacy'?sourcesNote+identity:identity+sourcesNote)+'<footer><a href="#contenido">Volver al principio</a>'+(publicIndividual?'':'<p>Aldante · Solo revisión privada · Sin vigencia comercial</p>')+nav+'</footer></main></div></body></html>';
}
function assertReviewedText(details,documents=sources()){
 // Do not silently publish a different contact or fiscal statement from the reviewed drafts.
 if(details.supportEmail!==CONTACT||details.privacyEmail!==CONTACT||details.fiscalDisclosure!==fiscalText(documents))fail();
}
function validateDetails(publicDetails,documents=sources()){
 const details=Object.freeze(G.publicDetails(publicDetails));assertReviewedText(details,documents);
 return details;
}
function prepareReview(publicDetails){
 const documents=sources(),details=validateDetails(publicDetails,documents),css=read('commercial/legal.css');
 const material=Object.freeze({version:VERSION,mode:MODE,details,documents,cssHash:G.digest(css)});
 const pages=Object.freeze(Object.fromEntries(G.PAGES.map(k=>[k,renderDocument(documents[k],k,details,css)])));
 const review=G.reviewOf({legalVersion:VERSION,publicDataHash:G.digest(G.canonical(details)),documentHash:G.digest(G.canonical(material)),pages});
 return {material,pages,review,publicationAuthorized:false};
}
module.exports={VERSION,MODE,CONTACT,SOURCES,sources,fiscalText,assertReviewedText,validateDetails,renderDocument,prepareReview};
