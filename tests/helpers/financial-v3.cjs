'use strict';
// Synthetic fixture only, never owner data/authorization. Created under a disposable test directory.
const fs=require('node:fs'),path=require('node:path'),G=require('../../commercial/legal-publication.cjs'),V3=require('../../commercial/legal-content-v3.cjs'),F=require('../../commercial/financial-legal-v3.cjs'),C=require('../../scripts/legal-publication-review.cjs');
function fixture(dir){
 fs.mkdirSync(dir,{recursive:true,mode:0o700});const write=(name,value)=>{const file=path.join(dir,name);fs.writeFileSync(file,JSON.stringify(value,null,2),{mode:0o600});return file;};
 const details={responsible:'IDENTIDAD_TECNICA_FIN_LAB',address:'UBICACION_TECNICA_FIN_LAB',supportEmail:V3.CONTACT,privacyEmail:V3.CONTACT,fiscalDisclosure:V3.fiscalText()};
 const publicDataFile=write('data.json',{format:'aldante-legal-public-data',version:1,project:G.PROJECT,legalVersion:G.TARGET,publicDetails:details}),reviewDirectory=path.join(dir,'review');
 const review=C.review(publicDataFile,reviewDirectory),protocol=F.protocol();
 const approvalFile=write('content.json',{format:'aldante-legal-publication-approval',version:1,project:G.PROJECT,legalVersion:G.TARGET,purpose:'publish-legal-documents-only',approvedReviewHash:review.reviewHash});
 const protocolApprovalFile=write('protocol.json',{format:'aldante-fin-privacy-protocol-approval',version:1,project:G.PROJECT,purpose:'FIN-synthetic-protocol-only',protocolVersion:protocol.version,approvedProtocolHash:protocol.hash});
 const technicalAuthorizationFile=write('technical.json',{format:'aldante-financial-v3-authorization',version:1,project:G.PROJECT,legalVersion:G.TARGET,purpose:'prepare-financial-v3-candidate',approvedReviewHash:review.reviewHash,approvedProtocolHash:protocol.hash,approvedSourceHash:F.sourceHash()});
 const selection={format:'aldante-financial-legal-selection',version:2,project:G.PROJECT,legalVersion:G.TARGET,publicDataFile,reviewDirectory,approvalFile,expectedReviewHash:review.reviewHash,protocolApprovalFile,technicalAuthorizationFile};
 const selectionFile=write('selection.json',selection);
 const publication=(targetHash)=>write('publication.json',{format:'aldante-financial-v3-publication-authorization',version:1,project:G.PROJECT,legalVersion:G.TARGET,purpose:'prepare-hosting-v3',approvedReviewHash:review.reviewHash,approvedSourceHash:F.sourceHash(),approvedTargetHash:targetHash});
 return {details,selection,selectionFile,write,publication,review};
}
module.exports={fixture};
// New public presentation has its own synthetic receipt and grants; private evidence is preserved.
function stagingFixture(dir){
 const f=fixture(dir),S=require('../../commercial/legal-staging-v3.cjs'),R=require('../../scripts/legal-staging-review.cjs'),publicReviewDirectory=path.join(dir,'public-review'),result=R.prepare(f.selection,publicReviewDirectory);
 const publicApprovalFile=f.write('public-content.json',{format:'aldante-staging-public-approval',version:1,project:G.PROJECT,legalVersion:G.TARGET,presentation:S.PRESENTATION,purpose:'approve-staging-public-content-only',approvedReviewHash:result.reviewHash});
 const technicalAuthorizationFile=f.write('public-technical.json',{format:'aldante-financial-v3-authorization',version:2,project:G.PROJECT,legalVersion:G.TARGET,presentation:S.PRESENTATION,purpose:'prepare-financial-v3-public-candidate',approvedReviewHash:f.review.reviewHash,approvedPublicReviewHash:result.reviewHash,approvedProtocolHash:F.protocol().hash,approvedSourceHash:F.sourceHash()});
 const selection={...f.selection,version:3,publicReviewDirectory,publicApprovalFile,expectedPublicReviewHash:result.reviewHash,technicalAuthorizationFile},selectionFile=f.write('public-selection.json',selection);
 const publication=targetHash=>f.write('public-publication.json',{format:'aldante-financial-v3-publication-authorization',version:2,project:G.PROJECT,legalVersion:G.TARGET,presentation:S.PRESENTATION,purpose:'prepare-staging-public-hosting-v3',approvedReviewHash:result.reviewHash,approvedPrivateReviewHash:f.review.reviewHash,approvedSourceHash:F.sourceHash(),approvedTargetHash:targetHash});
 return{...f,privateSelection:f.selection,privateSelectionFile:f.selectionFile,selection,selectionFile,publication,publicReview:result};
}
module.exports.stagingFixture=stagingFixture;
