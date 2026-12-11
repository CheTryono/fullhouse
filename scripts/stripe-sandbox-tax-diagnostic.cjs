'use strict';
const fs=require('node:fs'),path=require('node:path'),T=require('../billing/price-tax-update.cjs'),W=require('./stripe-sandbox-price-tax.cjs'),D=require('../billing/price-tax-diagnostic.cjs');
const ORIGINAL='dist-stripe-sandbox/price-tax-plan.json',JOURNAL='dist-stripe-sandbox/price-tax-'+D.ORIGINAL_HASH+'.journal.json',EVIDENCE='billing/price-tax-get-evidence.local.json',PLAN='dist-stripe-sandbox/price-tax-diagnostic-plan.json';
const FILES=['billing/price-tax-diagnostic.cjs','scripts/stripe-sandbox-tax-diagnostic.cjs','billing/price-tax-update.cjs','scripts/stripe-sandbox-price-tax.cjs','billing/stripe-adapter.cjs','billing/policy.cjs','billing/settings.json','billing/sandbox.json','billing/commercial-policy.cjs','billing/package.json','billing/package-lock.json','remote/contract.cjs','remote/v1-validator.cjs'];
function load(file){const b=fs.readFileSync(file);if(b.length>4*1024*1024)throw Error('Evidence too large.');return{value:JSON.parse(b),sha256:T.hash(b)};}
function originals(){const p=load(ORIGINAL),j=load(JOURNAL);W.verifyPlan(p.value,D.ORIGINAL_HASH);D.journalCheck(j.value);return{p,j};}
function makePlan(){
 // No credential/env access in planning.
 const {p,j}=originals(),e=fs.existsSync(EVIDENCE)?load(EVIDENCE):null;if(e)D.evidenceCheck(e.value);
 const local=load('billing/sandbox.local.json');if(Object.keys(local.value).join(',')!=='stripeAccountId'||local.value.stripeAccountId!==T.TARGET.accountId)throw Error('Original account required.');
 const x={version:1,mode:'STRIPE_SANDBOX_TAX_DIAGNOSTIC_READ_ONLY',target:T.TARGET,eventId:D.EVENT,apiVersion:T.API,stripeSdk:T.SDK,writes:false,maximumPosts:0,methods:['GET'],
  original:{planHash:D.ORIGINAL_HASH,operationId:D.OPERATION,planFileSha256:p.sha256,journalSha256:j.sha256},
  optionalGETEvidence:e?{file:EVIDENCE,sha256:e.sha256}:null,readParameters:T.READ,reconciliationRule:{version:1,rootOnlyOrExactDefaultMXNProjection:true,allowedTaxPaths:['tax_behavior','currency_options.mxn.tax_behavior'],beforeTax:'unspecified',afterTax:'inclusive',requireOriginalFullAndStablePriceHashes:true,requireOriginalProductHash:true,requireOriginalEventAndIdempotency:true,mutatesOriginalJournal:false},sources:FILES.map(name=>({name,sha256:T.hash(fs.readFileSync(path.resolve(__dirname,'..',name)))}))};
 return{...x,planHash:T.digest(x)};
}
function verifyPlan(plan,approved){const{planHash,...rest}=plan;if(approved!==planHash||T.digest(rest)!==planHash||T.digest(makePlan())!==T.digest(plan))throw Error('Read plan/evidence/source changed.');return plan;}
function writeNew(file,value){const fd=fs.openSync(file,'wx',0o600);try{fs.writeFileSync(fd,JSON.stringify(value,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}}
async function main(args=process.argv.slice(2),env=process.env){
 if(!args.length)return{mode:'PLAN_ONLY',network:false,credentialsRead:false,writes:false,requires:'Original Cloud Shell plan and unchanged uncertain journal. --plan is offline. New full hash and separate authorization are required for --run.'};
 if(args.length===1&&args[0]==='--plan'){
  if(!fs.existsSync(ORIGINAL)||!fs.existsSync(JOURNAL))return{status:'original-evidence-required',originalPlanPresent:fs.existsSync(ORIGINAL),originalJournalPresent:fs.existsSync(JOURNAL),network:false,credentialsRead:false,writes:false};
  const p=makePlan();if(fs.existsSync(PLAN)){const previous=load(PLAN);verifyPlan(previous.value,previous.value.planHash);if(T.digest(previous.value)!==T.digest(p))throw Error('Preserve the existing plan.');}else writeNew(PLAN,p);
  return{mode:p.mode,planHash:p.planHash,originalPlanHash:D.ORIGINAL_HASH,originalJournalBound:true,optionalGETEvidence:!!p.optionalGETEvidence,credentialsRead:false,network:false,writes:false};
 }
 if(args.length!==3||args[0]!=='--run'||args[1]!=='--approved-plan'||! /^[a-f0-9]{64}$/.test(args[2])||env.FULLHOUSE_AUTHORIZE_STRIPE_TAX_DIAGNOSTIC!=='fullhouse-staging')throw Error('New independent read consent/hash required.');
 if(!process.versions.node.startsWith('22.')||env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Node22/TLS required.');
 const p=verifyPlan(load(PLAN).value,args[2]),{p:original,j}=originals();
 if(original.sha256!==p.original.planFileSha256||j.sha256!==p.original.journalSha256)throw Error('Original evidence changed before read.');
 const privateEvidence=p.optionalGETEvidence?load(EVIDENCE):null;
 if(privateEvidence&&privateEvidence.sha256!==p.optionalGETEvidence.sha256)throw Error('Optional evidence changed before read.');
 const evidence=privateEvidence?.value||null;
 const sdk=T.makeClient(env.FULLHOUSE_STRIPE_TAX_DIAGNOSTIC_KEY);
 const report=await D.diagnose({read:D.readOnlyClient(sdk),journal:j.value,evidence});
 const unchanged=T.hash(fs.readFileSync(ORIGINAL))===p.original.planFileSha256&&T.hash(fs.readFileSync(JOURNAL))===p.original.journalSha256&&(!p.optionalGETEvidence||T.hash(fs.readFileSync(EVIDENCE))===p.optionalGETEvidence.sha256);
 report.diagnosticPlanHash=p.planHash;report.originalFilesUnchanged=unchanged;report.originalEvidenceHashes={planFileSha256:p.original.planFileSha256,journalSha256:p.original.journalSha256,optionalGETEvidenceSha256:p.optionalGETEvidence?.sha256||null};
 if(!unchanged){report.status='evidence-changed-during-read';report.reconciliation={status:'indeterminate',reconciled:false};}
 const out='dist-stripe-sandbox/price-tax-diagnostic-'+p.planHash+'.report-'+require('node:crypto').randomUUID()+'.json';writeNew(out,report);
 return{...report,privateReportFile:out};
}
if(require.main===module)main().then(r=>{console.log(JSON.stringify(r,null,2));if(r.status&&r.status!=='read-only-checks-confirmed')process.exitCode=1;}).catch(()=>{console.error(JSON.stringify({status:'read-diagnostic-stopped',reason:'Check original plan/journal, optional GET file, code, consent, runtime and read-only key; no private error is printed.',writes:false}));process.exitCode=1;});
module.exports={ORIGINAL,JOURNAL,EVIDENCE,PLAN,makePlan,verifyPlan,main};
