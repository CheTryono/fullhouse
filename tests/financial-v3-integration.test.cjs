'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const G=require('../commercial/legal-publication.cjs'),F=require('../commercial/financial-legal-v3.cjs'),P=require('../scripts/financial-staging-plan.cjs'),C=require('../scripts/financial-v3-candidate.cjs'),B=require('../scripts/build-financial-staging-page.cjs'),D=require('../scripts/deploy-financial-hosting.cjs'),H=require('./helpers/financial-v3.cjs');
test('v3 requires separate exact content, protocol and technical grants, then prepares a closed candidate without FIN dates/users',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-fin-integration-'));
 try{
  const f=H.stagingFixture(path.join(dir,'private')),original=fs.readFileSync(f.selection.technicalAuthorizationFile);
  fs.unlinkSync(f.selection.technicalAuthorizationFile);assert.throws(()=>C.prepareClosed(f.selection,{out:path.join(dir,'missing')}));assert(!fs.existsSync(path.join(dir,'missing')));fs.writeFileSync(f.selection.technicalAuthorizationFile,original,{mode:0o600});
  const r=C.prepareClosed(f.selection,{out:path.join(dir,'candidate')});assert.equal(r.legal.material.version,G.TARGET);assert.equal(r.candidate.settings.enabled,false);assert.equal(r.candidate.config.deploymentAuthorized,false);assert.deepEqual(r.candidate.config.testUIDs,[]);assert.equal(r.candidate.createdAtMs,undefined);assert.equal(r.candidate.trialId,undefined);assert.equal(C.loadClosed(path.join(dir,'candidate/candidate.private.json'),f.selection).candidate.candidateHash,r.candidate.candidateHash);
  const ready=F.readiness(f.selection);assert.equal(ready.legalSelectionReady,true);assert.equal(ready.canPrepareClosedCandidate,true);assert.equal(ready.publicationAuthorized,false);assert.equal(ready.canPrepareFIN,false);
  await assert.rejects(B.preparePage(r,{out:path.join(dir,'no-publication'),configFile:path.join(dir,'absent')}));assert(!fs.existsSync(path.join(dir,'no-publication')));
  const publicationFile=f.publication(r.candidate.candidateHash),manifest=await B.preparePage(r,{out:path.join(dir,'page'),configFile:path.join(dir,'absent'),publicationAuthorizationFile:publicationFile});
  const config=fs.readFileSync(path.join(dir,'page/beta-config.js'),'utf8');assert(config.includes('"enabled":false'));assert(!config.includes('"financial":'));
  assert(fs.readFileSync(path.join(dir,'page/privacy/index.html'),'utf8').includes('Información del responsable'));
  for(const bytes of Object.values(r.candidate.files))assert(/^[a-f0-9]{64}$/.test(bytes.sha256));
  const manifestFile=path.join(dir,'candidate/hosting.private.json'),targetFile=path.join(dir,'candidate/candidate.private.json');let deployed=0,network=0;
  await assert.rejects(D.deploy(manifestFile,{selectionFile:f.selectionFile,publicationFile,targetFile,env:{},node:'24.22.1',execute:()=>{deployed++;}}));assert.equal(deployed,0);
  const report=await D.deploy(manifestFile,{selectionFile:f.selectionFile,publicationFile,targetFile,env:{ALDANTE_AUTHORIZE_HOSTING_DEPLOY:G.PROJECT,ALDANTE_APPROVED_HOSTING_ARTIFACT:manifest.artifactHash},node:'24.22.1',execute:(cmd,args)=>{deployed++;assert(args.includes('--only')&&args.includes('hosting'));assert(args.includes(G.PROJECT));assert(!args.includes('functions'));},fetcher:async url=>{network++;const name=new URL(url).pathname.slice(1);const bytes=fs.readFileSync(path.join(dir,'page',name));return{ok:true,arrayBuffer:async()=>bytes};}});assert.equal(report.htmlChecks,6);assert.equal(deployed,1);assert.equal(network,6);assert.equal(report.functionsDeployed,false);
  fs.appendFileSync(path.join(dir,'page/privacy/index.html'),'tampered');assert.throws(()=>D.verify(manifest,f.selection,publicationFile,targetFile));
  assert.throws(()=>C.prepareClosed(f.selection,{out:path.join(dir,'candidate')}));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('v3 trial plan preserves selected evidence across refresh; historical versions/false approvals and changed grants are rejected',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-fin-v3-plan-'));
 try{const f=H.stagingFixture(path.join(dir,'private')),c={version:1,trialId:'11111111-1111-4111-8111-111111111111',createdAtMs:1000,expiresAtMs:3601000,stripeAccountId:P.ACCOUNT,testUIDs:['FIN_LAB_1','FIN_LAB_2'],protectedUIDs:['oldA','oldB','oldC','oldD','oldMail'],secretVersions:Object.fromEntries(P.SECRET_NAMES.map(k=>[k,'1'])),legal:{approved:true,details:f.details}};
  const out=path.join(dir,'trial'),r=P.prepare(c,{out,legalSelection:f.selection}),again=P.prepare(c,{out,legalSelection:r.legalSelection});assert.equal(r.plan.planHash,again.plan.planHash);assert.equal(r.plan.settings.legal.version,G.TARGET);assert(r.plan.legalSelectionBinding.technicalAuthorizationHash);assert.equal(r.legalSelection,f.selection);
  const publicFile=path.join(dir,'public-config.json');fs.writeFileSync(publicFile,JSON.stringify({firebase:{apiKey:'AIza'+'x'.repeat(35),projectId:G.PROJECT,authDomain:G.PROJECT+'.firebaseapp.com',appId:'1:664973716762:web:c8407ddc2d0dc3ef8090a3',storageBucket:G.PROJECT+'.firebasestorage.app',messagingSenderId:'664973716762'}}));
  const publicationFile=f.publication(r.plan.planHash),site=path.join(dir,'trial-site'),manifest=await B.preparePage(r,{out:site,configFile:publicFile,siteKey:'6L'+'x'.repeat(30),publicationAuthorizationFile:publicationFile});
  assert.equal(manifest.financialPlan,r.plan.planHash);assert.equal(manifest.targetKind,'financial-plan');const config=fs.readFileSync(path.join(site,'beta-config.js'),'utf8');assert(config.includes('"financial":{"version":1,"enabled":true'));assert(config.includes('"version":"sandbox-terms-v3"'));assert(!config.includes('FIN_LAB_1'));assert.throws(()=>D.verify(manifest,f.selection,publicationFile,path.join(out,'plan.private.json'))); // Expired synthetic window never deploys.
  assert.throws(()=>F.forCandidate(f.selection,{approved:false,details:f.details}));assert.throws(()=>F.forCandidate({...f.selection,expectedReviewHash:'0'.repeat(64)}));
  const a=JSON.parse(fs.readFileSync(f.selection.technicalAuthorizationFile));a.approvedSourceHash='0'.repeat(64);fs.writeFileSync(f.selection.technicalAuthorizationFile,JSON.stringify(a));assert.throws(()=>P.prepare(c,{out:path.join(dir,'other'),legalSelection:f.selection}));assert(!fs.existsSync(path.join(dir,'other')));
  const old=P.legalFor({legal:{approved:false,details:{}}});assert.equal(old.material.version,'sandbox-terms-v2');assert.equal(old.documentHash,'ad680f0ed1844025ab2fb53c8ecf3beeed740ddc2ffae6437bf29c1c527f3733');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('stale or partial manual grants, protocol versions, project/content changes and altered Hosting approvals fail before producing an output',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-fin-v3-grants-'));
 try{
  const f=H.stagingFixture(path.join(dir,'private'));let n=0;
  for(const [file,patch]of [
   [f.selection.approvalFile,{approvedReviewHash:'0'.repeat(64)}],
   [f.selection.approvalFile,{legalVersion:'sandbox-terms-v2'}],
   [f.selection.protocolApprovalFile,{protocolVersion:'fin-privacy-v0'}],
   [f.selection.protocolApprovalFile,{approvedProtocolHash:'0'.repeat(64)}],
   [f.selection.technicalAuthorizationFile,{project:'another-project'}],
   [f.selection.technicalAuthorizationFile,{approvedReviewHash:'0'.repeat(64)}],
   [f.selection.technicalAuthorizationFile,{approved:true}]
  ]){
   const original=fs.readFileSync(file);fs.writeFileSync(file,JSON.stringify({...JSON.parse(original),...patch}));const out=path.join(dir,'denied-'+n++);assert.throws(()=>C.prepareClosed(f.selection,{out}));assert(!fs.existsSync(out));fs.writeFileSync(file,original);
  }
  const reviewPage=path.join(f.selection.reviewDirectory,'privacy/index.html');
  const original=fs.readFileSync(reviewPage);fs.appendFileSync(reviewPage,'changed');assert.throws(()=>F.forCandidate(f.selection));fs.writeFileSync(reviewPage,original);
  const r=C.prepareClosed(f.selection,{out:path.join(dir,'candidate')}),pub=f.publication(r.candidate.candidateHash),before=fs.readFileSync(pub);
  for(const patch of [{approvedTargetHash:'0'.repeat(64)},{legalVersion:'sandbox-terms-v2'},{approvedSourceHash:'0'.repeat(64)},{deploymentAuthorized:true}]){
   fs.writeFileSync(pub,JSON.stringify({...JSON.parse(before),...patch}));const out=path.join(dir,'no-site-'+n++);await assert.rejects(B.preparePage(r,{out,configFile:path.join(dir,'absent'),publicationAuthorizationFile:pub}));assert(!fs.existsSync(out));
  }
  fs.writeFileSync(pub,before);
  assert.throws(()=>D.gate({artifactHash:'a'.repeat(64)},{ALDANTE_AUTHORIZE_HOSTING_DEPLOY:G.PROJECT,ALDANTE_APPROVED_HOSTING_ARTIFACT:'b'.repeat(64)},'24.22.1'));
  assert.throws(()=>D.gate({artifactHash:'a'.repeat(64)},{ALDANTE_AUTHORIZE_HOSTING_DEPLOY:G.PROJECT,ALDANTE_APPROVED_HOSTING_ARTIFACT:'a'.repeat(64),FIREBASE_AUTH_EMULATOR_HOST:'localhost:9099'},'24.22.1'));
  assert.throws(()=>D.gate({artifactHash:'a'.repeat(64)},{ALDANTE_AUTHORIZE_HOSTING_DEPLOY:G.PROJECT,ALDANTE_APPROVED_HOSTING_ARTIFACT:'a'.repeat(64)},'22.23.5'));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
