'use strict';
// Future FIN selection only. Neither visual acceptance nor a content receipt enables this route.
const path=require('node:path'),G=require('./legal-publication.cjs'),V3=require('./legal-content-v3.cjs'),C=require('../scripts/legal-publication-review.cjs');
const ROOT=path.resolve(__dirname,'..'),CANDIDATE_ENABLED=false;
const PRIVATE_STAGES=['private-data','exact-content-approval','five-htmls'];
const OPERATIONS=Object.freeze([
 {id:'privacy-scope',before:'sandbox-review',pending:'Revisar identidad/domicilio públicos, datos/finalidades, proveedores/transferencias y conservación del ensayo; aprobar el alcance real sin declarar cumplimiento.'},
 {id:'arco',before:'sandbox-review',pending:'Definir responsable de atención manual, solicitud/representación, identidad proporcional por vía segura, seguimiento, respuesta y plazos legales verificados.'},
 {id:'limit-use-disclosure',before:'sandbox-review',pending:'Definir opciones reales, recepción por el buzón, alcance/restricciones, registro y comunicación de la resolución; no prometer controles inexistentes.'},
 {id:'notice-changes',before:'sandbox-review',pending:'Decidir dónde se conserva cada versión y cómo se comunican cambios/consentimientos; publicación de un archivo no prueba entrega.'},
 {id:'renewal-notices',before:'live',pending:'Comprobar cálculo y entrega con anticipación mínima de cinco días naturales comunicada por el propietario; objetivo interno siete. La ventana de 48 horas no acredita una renovación mensual ni cinco días de aviso.'},
 {id:'immediate-cancellation',before:'live',pending:'Resolver cancelación inmediata, fin de renovaciones, cese del servicio y efectos económicos. at_period_end no demuestra equivalencia jurídica; no cambiar la lógica sin revisión.'}
].map(Object.freeze));
function fail(){throw Error('Selección financiera v3 bloqueada: revisa versión, datos, cinco HTML y aprobación exacta.');}
function selection(value){
 const keys=['format','version','project','legalVersion','publicDataFile','reviewDirectory','approvalFile','expectedReviewHash'];
 if(!value||Array.isArray(value)||![Object.prototype,null].includes(Object.getPrototypeOf(value))||Object.keys(value).sort().join(',')!==keys.sort().join(','))fail();
 if(value.format!=='aldante-financial-legal-selection'||value.version!==1||value.project!==G.PROJECT||value.legalVersion!==G.TARGET||typeof value.expectedReviewHash!=='string'||! /^[a-f0-9]{64}$/.test(value.expectedReviewHash))fail();
 for(const key of ['publicDataFile','reviewDirectory','approvalFile'])if(typeof value[key]!=='string'||!value[key]||value[key].length>2048||value[key]!==value[key].trim()||/[\u0000-\u001f\u007f]/.test(value[key]))fail();
 return value;
}
const privateFile=file=>C.privatePath(path.resolve(ROOT,file));
// Pure metadata binding for synthetic checks too. It is not identity verification or a publication grant.
function bindReviewedContent(request,review,approval){
 selection(request);G.verifyApproval(review,approval);
 if(review.project!==request.project||review.legalVersion!==request.legalVersion||review.reviewHash!==request.expectedReviewHash)fail();
 return Object.freeze({project:G.PROJECT,legalVersion:G.TARGET,reviewHash:review.reviewHash,documentHash:review.documentHash,publicationAuthorized:false});
}
function inspectedSelection(request,completed=()=>{}){
 selection(request);
 const {details}=G.ownerData(G.privateJSON(privateFile(request.publicDataFile))),current=V3.prepareReview(details);completed('private-data');
 const binding=bindReviewedContent(request,current.review,G.privateJSON(privateFile(request.approvalFile)));completed('exact-content-approval');
 const snapshot=C.verifiedReview(path.resolve(ROOT,request.reviewDirectory),privateFile(request.approvalFile));
 if(snapshot.review.reviewHash!==binding.reviewHash||G.canonical(snapshot.material.details)!==G.canonical(details))fail();completed('five-htmls');
 return snapshot;
}
function assertCandidateAllowed(request){
 selection(request);
 if(!CANDIDATE_ENABLED)throw Error('Selección v3 para candidato FIN deshabilitada. La aprobación de contenido no abre Hosting ni autoriza un plan.');
}
function forCandidate(request,legal){
 assertCandidateAllowed(request); // Before reading private files or writing a financial artifact.
 try{
  const snapshot=inspectedSelection(request);
  if(legal?.approved!==true||G.canonical(G.publicDetails(legal.details))!==G.canonical(snapshot.material.details))fail();
  return {material:snapshot.material,approved:true,documentHash:snapshot.review.documentHash,urls:Object.fromEntries(G.PAGES.map(k=>[k,require('../billing/legal.cjs').ORIGIN+'/'+k+'/'])),publicationReview:snapshot.review,publicationPages:snapshot.pages};
 }catch{fail();} // Do not propagate a filesystem path or personal value to a future caller.
}
function readiness(request){
 const checks=[
  {id:'visual-design',status:'owner-accepted',detail:'Solo presentación; no aprobación jurídica, publicación o consentimiento financiero.'},
  {id:'reviewed-texts',status:'not-verified'},
  {id:'historical-v2',status:'not-verified'},
  ...PRIVATE_STAGES.map(id=>({id,status:'not-inspected',detail:{'private-data':'Ficha actual: estructura y coincidencia con los textos revisados; no certifica identidad.','exact-content-approval':'Aprobación manual ligada a versión y huella completa, distinta de conformidad visual.','five-htmls':'Cinco archivos actuales coincidentes con ficha, textos, CSS y aprobación.'}[id]})),
  {id:'v3-candidate-route',status:CANDIDATE_ENABLED?'requires-review':'disabled'},
  {id:'hosting-publication',status:'blocked'},
  {id:'financial-defaults',status:'not-verified'}
 ];
 const set=(id,status)=>{checks.find(c=>c.id===id).status=status;};
 try{const docs=V3.sources();if(V3.VERSION!==G.TARGET||G.PAGES.some(k=>!docs[k].startsWith('# Aldante · ')))fail();set('reviewed-texts','prepared');}catch{}
 try{const old=require('./legal-content.cjs');if(old.VERSION==='sandbox-terms-v2'&&old.legalBundle().documentHash==='ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733')set('historical-v2','preserved');}catch{}
 try{G.enabled();set('hosting-publication','unexpected-open');}catch{}
 try{const s=require('../billing/settings.json'),c=require('../billing/sandbox.json');if(s.enabled===false&&s.clientEnabled===false&&c.deploymentAuthorized===false&&c.secretMountAuthorized===false&&Array.isArray(c.testUIDs)&&!c.testUIDs.length)set('financial-defaults','closed');}catch{}
 if(request!==undefined){
  let next=0;
  try{inspectedSelection(request,id=>{set(id,'verified-locally');next++;});}
  catch{set(PRIVATE_STAGES[Math.min(next,PRIVATE_STAGES.length-1)],'not-verified');}
 }
 const privateBlockers=checks.filter(c=>PRIVATE_STAGES.includes(c.id)&&c.status!=='verified-locally').map(c=>c.id+'-'+c.status);
 return {format:'aldante-financial-legal-readiness',version:1,mode:'READ_ONLY_OFFLINE',project:G.PROJECT,checks,operationalPending:OPERATIONS,finBlockers:[...privateBlockers,'v3-candidate-route-disabled','hosting-publication-not-authorized','sandbox-operating-procedures-not-approved','independent-FIN-window-and-account-authorization-required'],privateInspectionRequested:request!==undefined,identityVerified:false,canPrepareFIN:false,publicationAuthorized:false,financialConsentAccepted:false,writes:false,network:false};
}
function invalidSelectionReport(){return readiness(null);}
module.exports={CANDIDATE_ENABLED,OPERATIONS,selection,bindReviewedContent,assertCandidateAllowed,forCandidate,readiness,invalidSelectionReport};
