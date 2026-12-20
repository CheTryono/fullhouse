'use strict';
// Closed preparation before FIN accounts/window. No secret, account, clock or deploy is initialized.
const fs=require('node:fs'),path=require('node:path'),G=require('../commercial/legal-publication.cjs'),F=require('../commercial/financial-legal-v3.cjs'),P=require('./financial-staging-plan.cjs');
function settingsFor(legal){return {...structuredClone(require('../billing/settings.json')),enabled:false,clientEnabled:false,legal:{version:G.TARGET,approved:true,documentHash:legal.documentHash,urls:legal.urls}};}
function fileInventory(artifact){return Object.fromEntries(fs.readdirSync(artifact).sort().map(name=>{if(!['index.cjs','package.json','package-lock.json','LICENSE-Stripe.txt'].includes(name))throw Error('Artefacto cerrado con archivos ajenos.');const file=path.join(artifact,name),s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink())throw Error('Artefacto no regular.');const bytes=fs.readFileSync(file);return[name,{sha256:G.digest(bytes),size:bytes.length}];}));}
function prepareClosed(legalSelection,{out}={}){
 const legal=F.forCandidate(legalSelection),settings=settingsFor(legal),config=structuredClone(require('../billing/sandbox.json'));
 if(config.deploymentAuthorized!==false||config.secretMountAuthorized!==false||config.testUIDs.length)throw Error('Defaults deben seguir cerrados.');
 if(!out||fs.existsSync(path.resolve(out)))throw Error('Elegir una carpeta privada nueva; no sobrescribir candidatos.');out=path.resolve(out);
 require('../billing/runtime.cjs').runtimeCheck(settings,config,{FIREBASE_CONFIG:JSON.stringify({projectId:G.PROJECT})},'22.0.0');
 const {artifact}=require('./prepare-stripe-sandbox.cjs').bundle(out,{settings,config});
 const content={format:'aldante-financial-v3-candidate',version:1,mode:'CLOSED_CANDIDATE_NO_WINDOW',project:G.PROJECT,artifact,settings,config,legalHash:legal.documentHash,reviewHash:legal.publicationReview.reviewHash,authorizationBinding:legal.authorizationBinding,sourceHash:F.sourceHash(),files:fileInventory(artifact),deploymentAuthorized:false,userAdmissionAuthorized:false};
 const candidate={...content,candidateHash:G.digest(G.canonical(content))};P.write(path.join(out,'candidate.private.json'),JSON.stringify(candidate,null,2)+'\n');return{candidate,legal,legalSelection};
}
function loadClosed(file,legalSelection){
 const candidate=G.privateJSON(F.privateFile(file)),{candidateHash,...raw}=candidate,legal=F.forCandidate(legalSelection),out=path.dirname(path.resolve(file));
 if(candidateHash!==G.digest(G.canonical(raw))||candidate.format!=='aldante-financial-v3-candidate'||candidate.version!==1||candidate.mode!=='CLOSED_CANDIDATE_NO_WINDOW'||candidate.project!==G.PROJECT||candidate.artifact!==path.join(out,'functions')||candidate.sourceHash!==F.sourceHash()||candidate.legalHash!==legal.documentHash||candidate.reviewHash!==legal.publicationReview.reviewHash||candidate.deploymentAuthorized!==false||candidate.userAdmissionAuthorized!==false||G.canonical(candidate.authorizationBinding)!==G.canonical(legal.authorizationBinding)||G.canonical(candidate.settings)!==G.canonical(settingsFor(legal))||G.canonical(candidate.config)!==G.canonical(require('../billing/sandbox.json'))||G.canonical(candidate.files)!==G.canonical(fileInventory(candidate.artifact)))throw Error('Candidato cerrado distinto, antiguo o alterado; conservarlo y preparar otro autorizado.');
 return{candidate,legal,legalSelection};
}
module.exports={prepareClosed,loadClosed};
