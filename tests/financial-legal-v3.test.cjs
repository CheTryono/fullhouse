'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const G=require('../commercial/legal-publication.cjs'),V3=require('../commercial/legal-content-v3.cjs'),F=require('../commercial/financial-legal-v3.cjs'),P=require('../scripts/financial-staging-plan.cjs');
// Metadata only: these are technical bytes, not an owner identity or a real approval file.
const pages=Object.fromEntries(G.PAGES.map(k=>[k,'<!doctype html><p>Bytes técnicos '+k+'</p>']));
const review=G.reviewOf({legalVersion:G.TARGET,publicDataHash:G.digest('technical data'),documentHash:G.digest('technical documents'),pages});
const request={format:'aldante-financial-legal-selection',version:1,project:G.PROJECT,legalVersion:G.TARGET,publicDataFile:'/not-opened/data.json',reviewDirectory:'/not-opened/review',approvalFile:'/not-opened/approval.json',expectedReviewHash:review.reviewHash};
const receipt={format:'aldante-legal-publication-approval',version:1,project:G.PROJECT,legalVersion:G.TARGET,purpose:'publish-legal-documents-only',approvedReviewHash:review.reviewHash};
test('exact v3 metadata can bind to the financial scope but cannot enable a candidate or publication',()=>{
 const binding=F.bindReviewedContent(request,review,receipt);assert.equal(binding.documentHash,review.documentHash);assert.equal(binding.publicationAuthorized,false);assert(Object.isFrozen(binding));
 assert.equal(F.CANDIDATE_ENABLED,false);assert.throws(()=>F.forCandidate(request,{approved:true}),/deshabilitada/);assert.throws(()=>G.enabled(),/v3 no está activa/);
});
test('old versions, projects, boolean approvals and extra/private fields cannot select v3',()=>{
 for(const patch of [{version:2},{legalVersion:'sandbox-terms-v2'},{project:'other'},{approved:true},{visualAccepted:true},{secret:'never accepted'},{expectedReviewHash:''},{expectedReviewHash:[review.reviewHash]}])assert.throws(()=>F.selection({...request,...patch}));
 for(const patch of [{purpose:'financial-deploy'},{legalVersion:'sandbox-terms-v2'},{approvedReviewHash:'0'.repeat(64)},{approved:true}])assert.throws(()=>F.bindReviewedContent(request,review,{...receipt,...patch}));
 assert.throws(()=>F.bindReviewedContent(request,review,null));
});
test('stale approval, selected hash, public data and changed HTML or document bytes are rejected',()=>{
 assert.throws(()=>F.bindReviewedContent({...request,expectedReviewHash:'f'.repeat(64)},review,receipt));
 for(const patch of [{publicDataHash:G.digest('other data')},{documentHash:G.digest('other documents')},{pages:{...pages,privacy:pages.privacy+' '}}]){
  const altered=G.reviewOf({legalVersion:G.TARGET,publicDataHash:review.publicDataHash,documentHash:review.documentHash,pages,...patch});assert.throws(()=>F.bindReviewedContent(request,altered,receipt));
 }
});
test('legacy legal selection remains v2 and preserves its exact empty draft hash',()=>{
 const old=P.legalFor({legal:{approved:false,details:{}}});assert.equal(old.material.version,'sandbox-terms-v2');assert.equal(old.documentHash,'ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733');
 assert.deepEqual(old,require('../commercial/legal-content.cjs').legalBundle());
});
test('financial v3 hook stops before configuration, private reads or any artifact/plan write',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-fin-v3-closed-')),original=G.privateJSON;let reads=0;
 try{G.privateJSON=()=>{reads++;throw Error('should not read');};assert.throws(()=>P.prepare({},{out:temp,legalSelection:request}),/deshabilitada/);assert.throws(()=>P.legalFor({legal:{approved:true}},request),/deshabilitada/);assert.equal(reads,0);assert.deepEqual(fs.readdirSync(temp),[]);}finally{G.privateJSON=original;fs.rmSync(temp,{recursive:true,force:true});}
});
test('default readiness is public-only, read-only, redacted and never turns visual acceptance into a grant',()=>{
 const original=G.privateJSON;let reads=0;
 try{G.privateJSON=()=>{reads++;throw Error('private access forbidden');};const r=F.readiness();assert.equal(reads,0);assert.equal(r.privateInspectionRequested,false);assert.equal(r.checks.find(c=>c.id==='visual-design').status,'owner-accepted');assert.equal(r.checks.find(c=>c.id==='historical-v2').status,'preserved');assert.equal(r.checks.find(c=>c.id==='reviewed-texts').status,'prepared');for(const k of ['canPrepareFIN','publicationAuthorized','financialConsentAccepted','writes','network','identityVerified'])assert.equal(r[k],false);for(const id of ['private-data','exact-content-approval','five-htmls'])assert.equal(r.checks.find(c=>c.id===id).status,'not-inspected');assert(!JSON.stringify(r).includes(review.reviewHash));}finally{G.privateJSON=original;}
});
test('diagnostic identifies missing operational decisions separately for Sandbox and live payments',()=>{
 const r=F.readiness();assert(r.finBlockers.includes('sandbox-operating-procedures-not-approved'));assert(!r.finBlockers.some(x=>x.includes('visual')));
 for(const id of ['privacy-scope','arco','limit-use-disclosure','notice-changes'])assert.equal(r.operationalPending.find(x=>x.id===id).before,'sandbox-review');
 for(const id of ['renewal-notices','immediate-cancellation'])assert.equal(r.operationalPending.find(x=>x.id===id).before,'live');
});
test('malformed or absent opt-in selection is unverified without echoing its paths or hashes',()=>{
 const r=F.readiness({...request,expectedReviewHash:'NEVER_PRINT_HASH',publicDataFile:'NEVER_PRINT_PATH'}),text=JSON.stringify(r);
 assert.equal(r.canPrepareFIN,false);assert.equal(r.privateInspectionRequested,true);assert(!text.includes('NEVER_PRINT'));assert.equal(r.checks.find(c=>c.id==='private-data').status,'not-verified');
 const missing=F.readiness(request);assert.equal(missing.checks.find(c=>c.id==='private-data').status,'not-verified');assert.equal(missing.checks.find(c=>c.id==='five-htmls').status,'not-inspected');
});
test('CLI default cannot discover real local files; opt-in invalid input reports no personal values or private fingerprints',()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-fin-v3-cli-')),script=path.resolve(__dirname,'../scripts/check-financial-legal-readiness.cjs');
 try{const file=path.join(temp,'selection.json');fs.writeFileSync(file,JSON.stringify({...request,secret:'NEVER_ECHO_PRIVATE_VALUE',expectedReviewHash:'e'.repeat(64)}),{mode:0o600});
  const initial=JSON.parse(execFileSync(process.execPath,[script],{cwd:temp,encoding:'utf8'}));assert.equal(initial.privateInspectionRequested,false);
  const output=execFileSync(process.execPath,[script,'--selection',file],{cwd:temp,encoding:'utf8'});assert(!output.includes('NEVER_ECHO_PRIVATE_VALUE'));assert(!output.includes('e'.repeat(64)));assert(!output.includes(file));assert.equal(JSON.parse(output).canPrepareFIN,false);assert.deepEqual(fs.readdirSync(temp),['selection.json']);
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
test('future financial source inventory binds the v3 adapter, readiness tool and each reviewed document without making a plan',()=>{
 const hashes=P.sourceHashes();
 for(const file of ['commercial/financial-legal-v3.cjs','scripts/check-financial-legal-readiness.cjs',...Object.values(V3.SOURCES)])assert.equal(hashes[file],G.digest(fs.readFileSync(path.resolve(__dirname,'..',file))));
 assert(!Object.keys(hashes).some(f=>f.endsWith('.local.json')));
});
