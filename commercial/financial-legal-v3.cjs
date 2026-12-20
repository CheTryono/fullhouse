'use strict';
// Future FIN selection only. Neither visual acceptance nor a content receipt enables this route.
const fs=require('node:fs'),path=require('node:path'),G=require('./legal-publication.cjs'),V3=require('./legal-content-v3.cjs'),C=require('../scripts/legal-publication-review.cjs');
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
 const keys=['format','version','project','legalVersion','publicDataFile','reviewDirectory','approvalFile','expectedReviewHash',...(value?.version>=2?['technicalAuthorizationFile','protocolApprovalFile']:[]),...(value?.version===3?['publicReviewDirectory','publicApprovalFile','expectedPublicReviewHash']:[])];
 if(!value||Array.isArray(value)||![Object.prototype,null].includes(Object.getPrototypeOf(value))||Object.keys(value).sort().join(',')!==keys.sort().join(','))fail();
 if(value.format!=='aldante-financial-legal-selection'||![1,2,3].includes(value.version)||value.project!==G.PROJECT||value.legalVersion!==G.TARGET||typeof value.expectedReviewHash!=='string'||! /^[a-f0-9]{64}$/.test(value.expectedReviewHash))fail();
 if(value.version===3&&! /^[a-f0-9]{64}$/.test(value.expectedPublicReviewHash||''))fail();
 for(const key of keys.filter(k=>k.endsWith('File')||k.endsWith('Directory')))if(typeof value[key]!=='string'||!value[key]||value[key].length>2048||value[key]!==value[key].trim()||/[\u0000-\u001f\u007f]/.test(value[key]))fail();
 return value;
}
const privateFile=file=>C.privatePath(path.resolve(ROOT,file));
function protocol(){const file='docs/COMMERCIAL_FIN_PRIVACY_PROTOCOL.md';return{version:'fin-privacy-v1',file,hash:G.digest(fs.readFileSync(path.join(ROOT,file)))};}
function sourceHash(){return G.digest(G.canonical(require('../scripts/financial-staging-plan.cjs').sourceHashes()));}
function exact(value,keys){if(!value||Array.isArray(value)||Object.keys(value).sort().join(',')!==[...keys].sort().join(','))fail();}
function protocolApproval(request){
 const p=protocol(),a=G.privateJSON(privateFile(request.protocolApprovalFile));
 exact(a,['format','version','project','purpose','protocolVersion','approvedProtocolHash']);
 if(a.format!=='aldante-fin-privacy-protocol-approval'||a.version!==1||a.project!==G.PROJECT||a.purpose!=='FIN-synthetic-protocol-only'||a.protocolVersion!==p.version||a.approvedProtocolHash!==p.hash)fail();
 return {...p,approvalHash:G.digest(G.canonical(a))};
}
function technicalApproval(request){
 const p=protocolApproval(request),a=G.privateJSON(privateFile(request.technicalAuthorizationFile)),isPublic=request.version===3;
 exact(a,['format','version','project','legalVersion','purpose','approvedReviewHash','approvedProtocolHash','approvedSourceHash',...(isPublic?['presentation','approvedPublicReviewHash']:[])]);
 if(a.format!=='aldante-financial-v3-authorization'||a.version!==(isPublic?2:1)||a.project!==G.PROJECT||a.legalVersion!==G.TARGET||a.purpose!==(isPublic?'prepare-financial-v3-public-candidate':'prepare-financial-v3-candidate')||a.approvedReviewHash!==request.expectedReviewHash||a.approvedProtocolHash!==p.hash||a.approvedSourceHash!==sourceHash())fail();
 if(isPublic&&(a.presentation!==require('./legal-staging-v3.cjs').PRESENTATION||a.approvedPublicReviewHash!==request.expectedPublicReviewHash))fail();
 return Object.freeze({protocolVersion:p.version,protocolHash:p.hash,protocolApprovalHash:p.approvalHash,sourceHash:a.approvedSourceHash,technicalAuthorizationHash:G.digest(G.canonical(a)),...(isPublic?{presentation:a.presentation,publicReviewHash:a.approvedPublicReviewHash}:{})});
}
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
 if(![2,3].includes(request.version))throw Error('Selección v3 para candidato FIN deshabilitada para referencias antiguas; requiere autorización técnica independiente.');
 try{return technicalApproval(request);}catch{fail();}
}
function forCandidate(request,legal){
 const authorizationBinding=assertCandidateAllowed(request); // Before reading the personal fields or writing an artifact.
 try{
  const original=inspectedSelection(request),snapshot=request.version===3?require('../scripts/legal-staging-review.cjs').verifiedReview(path.resolve(ROOT,request.publicReviewDirectory),original,privateFile(request.publicApprovalFile)):original;
  if(request.version===3&&snapshot.review.reviewHash!==request.expectedPublicReviewHash)fail();
  if(legal!==undefined&&(legal?.approved!==true||G.canonical(G.publicDetails(legal.details))!==G.canonical(snapshot.material.details)))fail();
  return {material:snapshot.material,approved:true,documentHash:snapshot.review.documentHash,urls:Object.fromEntries(G.PAGES.map(k=>[k,require('../billing/legal.cjs').ORIGIN+'/'+k+'/'])),publicationReview:snapshot.review,publicationPages:snapshot.pages,authorizationBinding};
 }catch{fail();} // Do not propagate a filesystem path or personal value to a future caller.
}
function authorizeHosting(request,authorizationFile,targetHash,legal){
 if(request.version!==3)throw Error('Hosting bloqueado: una revisión privada no es una edición pública de Staging.');
 const S=require('./legal-staging-v3.cjs'),selected=forCandidate(request,legal===undefined?undefined:{approved:legal.approved,details:legal.material?.details||legal.details}),a=G.privateJSON(privateFile(authorizationFile));
 if(legal&&(legal.material?.version!==G.TARGET||legal.material?.mode!==S.MODE||legal.documentHash!==selected.documentHash))fail();
 exact(a,['format','version','project','legalVersion','presentation','purpose','approvedReviewHash','approvedPrivateReviewHash','approvedSourceHash','approvedTargetHash']);
 if(a.format!=='aldante-financial-v3-publication-authorization'||a.version!==2||a.project!==G.PROJECT||a.legalVersion!==G.TARGET||a.presentation!==S.PRESENTATION||a.purpose!=='prepare-staging-public-hosting-v3'||a.approvedReviewHash!==selected.publicationReview.reviewHash||a.approvedPrivateReviewHash!==request.expectedReviewHash||a.approvedSourceHash!==sourceHash()||! /^[a-f0-9]{64}$/.test(targetHash||'')||a.approvedTargetHash!==targetHash)fail();
 return{pages:selected.publicationPages,review:selected.publicationReview,urls:selected.urls,sourceHash:selected.authorizationBinding.sourceHash,hostingPreparationAuthorized:true,deploymentAuthorized:false};
}
function verifyHostingSite(request,review,out){if(request.version!==3||review.reviewHash!==request.expectedPublicReviewHash)fail();return require('./legal-staging-v3.cjs').verifySiteFiles(review,out,G.privateJSON(privateFile(request.publicApprovalFile)));}

function readiness(request){
 const checks=[
  {id:'visual-design',status:'owner-accepted',detail:'Solo presentación; no aprobación jurídica, publicación o consentimiento financiero.'},
  {id:'reviewed-texts',status:'not-verified'},
  {id:'historical-v2',status:'not-verified'},
  ...PRIVATE_STAGES.map(id=>({id,status:'not-inspected',detail:{'private-data':'Ficha actual: estructura y coincidencia con los textos revisados; no certifica identidad.','exact-content-approval':'Aprobación manual ligada a versión y huella completa, distinta de conformidad visual.','five-htmls':'Cinco archivos actuales coincidentes con ficha, textos, CSS y aprobación.'}[id]})),
  {id:'v3-candidate-route',status:'authorization-required'},
  {id:'privacy-protocol-approval',status:'not-inspected'},
  {id:'technical-authorization',status:'not-inspected'},
  {id:'hosting-publication',status:'blocked'},
  {id:'financial-defaults',status:'not-verified'}
 ];
 const set=(id,status)=>{checks.find(c=>c.id===id).status=status;};
 try{const docs=V3.sources();if(V3.VERSION!==G.TARGET||G.PAGES.some(k=>!docs[k].startsWith('# Aldante · ')))fail();set('reviewed-texts','prepared');}catch{}
 try{const old=require('./legal-content.cjs');if(old.VERSION==='sandbox-terms-v2'&&old.legalBundle().documentHash==='ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733')set('historical-v2','preserved');}catch{}
 try{G.enabled();set('hosting-publication','unexpected-open');}catch{}
 try{const s=require('../billing/settings.json'),c=require('../billing/sandbox.json');if(s.enabled===false&&s.clientEnabled===false&&c.deploymentAuthorized===false&&c.secretMountAuthorized===false&&Array.isArray(c.testUIDs)&&!c.testUIDs.length)set('financial-defaults','closed');}catch{}
 let legalReady=false;
 if(request!==undefined){
  let next=0,stage='private-data';
  try{inspectedSelection(request,id=>{set(id,'verified-locally');next++;stage=PRIVATE_STAGES[Math.min(next,PRIVATE_STAGES.length-1)];});if(request.version>=2){stage='privacy-protocol-approval';protocolApproval(request);set(stage,'verified-locally');stage='technical-authorization';technicalApproval(request);set(stage,'verified-locally');if(request.version===3){stage='five-htmls';forCandidate(request);}set('v3-candidate-route',request.version===3?'public-staging-authorized-for-closed-preparation':'private-only-no-hosting');legalReady=true;}}
  catch{set(stage,'not-verified');}
 }
 const privateBlockers=checks.filter(c=>PRIVATE_STAGES.includes(c.id)&&c.status!=='verified-locally').map(c=>c.id+'-'+c.status);
 return {format:'aldante-financial-legal-readiness',version:1,mode:'READ_ONLY_OFFLINE',project:G.PROJECT,checks,operationalPending:OPERATIONS,finBlockers:[...privateBlockers,...(legalReady?[]:['v3-technical-authorization-required','sandbox-operating-procedures-not-approved']),'hosting-publication-not-authorized','independent-FIN-window-and-account-authorization-required'],privateInspectionRequested:request!==undefined,identityVerified:false,legalSelectionReady:legalReady,canPrepareClosedCandidate:legalReady,canPrepareFIN:false,publicationAuthorized:false,financialConsentAccepted:false,writes:false,network:false};
}
function invalidSelectionReport(){return readiness(null);}
module.exports={CANDIDATE_ENABLED,OPERATIONS,selection,bindReviewedContent,assertCandidateAllowed,forCandidate,authorizeHosting,readiness,invalidSelectionReport,protocol,sourceHash,privateFile,privateReviewForStaging:inspectedSelection,verifyHostingSite};
