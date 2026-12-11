'use strict';
const fs=require('node:fs'),path=require('node:path'),{randomUUID}=require('node:crypto');
const root=path.resolve(__dirname,'..'),T=require('../billing/price-tax-update.cjs');
const FILE='dist-stripe-sandbox/price-tax-plan.json';
const SOURCES=['billing/price-tax-update.cjs','scripts/stripe-sandbox-price-tax.cjs','billing/policy.cjs','billing/settings.json','billing/sandbox.json','billing/commercial-policy.cjs','billing/package.json','billing/package-lock.json','remote/contract.cjs','remote/v1-validator.cjs'];
function checkClosed(){const s=require('../billing/settings.json'),c=require('../billing/sandbox.json');if(s.enabled!==false||s.clientEnabled!==false||s.projectId!=='fullhouse-staging'||s.currency!==T.TARGET.currency||s.interval!==T.TARGET.interval||s.mode!=='test'||s.apiVersion!==T.API||s.priceId!==T.TARGET.priceId||s.productId!==T.TARGET.productId||s.monthlyAmount!==T.TARGET.amount||c.deploymentAuthorized!==false||c.secretMountAuthorized!==false||c.testUIDs.length)throw Error('Conservar configuración cerrada.');}
function makePlan(local,operationId=randomUUID()){
 require('../remote/contract.cjs').fields(local,['stripeAccountId']);if(local.stripeAccountId!==T.TARGET.accountId||! /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(operationId))throw Error('Cuenta u operación no aprobada.');checkClosed();
 const p={version:1,mode:'SANDBOX_PRICE_TAX_CONDITIONAL_UPDATE',project:'fullhouse-staging',operationId,target:T.TARGET,apiVersion:T.API,stripeSdk:T.SDK,readParameters:T.READ,update:T.UPDATE,writeOnlyFrom:'unspecified',noWriteWhen:'inclusive',blockWhen:'exclusive',automaticRetries:0,maximumPosts:1,servicesRemainClosed:true,irreversibleTaxClassification:true,sources:SOURCES.map(name=>({name,sha256:T.hash(fs.readFileSync(path.join(root,name)))}))};return{...p,planHash:T.digest(p)};
}
function verifyPlan(p,approved){const {planHash,...body}=p;if(planHash!==approved||T.digest(body)!==planHash||T.digest(makePlan({stripeAccountId:p.target?.accountId},p.operationId))!==T.digest(p))throw Error('El plan/hash/código cambió.');return p;}
function durableNew(file,value){
 const fd=fs.openSync(file,'wx',0o600);try{fs.writeFileSync(fd,JSON.stringify(value,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
 const directory=fs.openSync(path.dirname(file),'r');try{fs.fsyncSync(directory);}finally{fs.closeSync(directory);}
}
function fileRecord(file){return{
 async read(){if(!fs.existsSync(file))return null;return JSON.parse(fs.readFileSync(file));},
 async intent(value){try{durableNew(file,value);}catch(e){if(e.code==='EEXIST')throw new T.Stop('read-only-recovery-required');throw e;}},
 async complete(value){
  const prior=JSON.parse(fs.readFileSync(file));if(prior.planHash!==value.planHash||prior.operationId!==value.operationId||prior.phase!=='write-intent')throw Error('Registro ajeno o finalizado.');
  const temp=file+'.tmp-'+randomUUID();durableNew(temp,value);fs.renameSync(temp,file);
  const directory=fs.openSync(path.dirname(file),'r');try{fs.fsyncSync(directory);}finally{fs.closeSync(directory);}
 }
};}
async function main(args=process.argv.slice(2),env=process.env){
 if(!args.length)return{mode:'PLAN_ONLY',network:false,credentialRead:false,writeExecuted:false,next:'--plan prepares a separate local conditional-write plan. No operation is authorized by an old inspection hash.'};
 if(args[0]==='--plan'&&(args.length===1||args.length===3&&args[1]==='--operation-id')){
  const requestedId=args[2];
  const local=JSON.parse(fs.readFileSync('billing/sandbox.local.json'));let p;
  if(fs.existsSync(FILE)){p=JSON.parse(fs.readFileSync(FILE));verifyPlan(p,p.planHash);if(local.stripeAccountId!==p.target.accountId||requestedId&&requestedId!==p.operationId)throw Error('Configuración local u operación distinta.');}
  else {p=makePlan(local,requestedId);fs.mkdirSync(path.dirname(FILE),{recursive:true});durableNew(FILE,p);}
  return{mode:p.mode,operationId:p.operationId,planHash:p.planHash,writeExecuted:false,credentialRead:false,network:false};
 }
 const verify=args[0]==='--verify';
 if(args.length!==3||!['--run','--verify'].includes(args[0])||args[1]!=='--approved-plan'||! /^[a-f0-9]{64}$/.test(args[2])||env[verify?'FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_VERIFY':'FULLHOUSE_AUTHORIZE_STRIPE_PRICE_TAX_UPDATE']!=='fullhouse-staging')throw Error('Falta autorización independiente de esta operación y hash completo.');
 if(!process.versions.node.startsWith('22.')||env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Node22/TLS/runtime no verificables.');
 const p=verifyPlan(JSON.parse(fs.readFileSync(FILE)),args[2]);
 const local=JSON.parse(fs.readFileSync('billing/sandbox.local.json'));require('../remote/contract.cjs').fields(local,['stripeAccountId']);if(local.stripeAccountId!==p.target.accountId)throw Error('Cuenta local cambiada.');
 const record=fileRecord('dist-stripe-sandbox/price-tax-'+p.planHash+'.journal.json');
 if(!verify&&await record.read())return{status:'read-only-recovery-required',verified:false,writeAttempted:false,writeExecuted:false};
 const sdk=T.makeClient(env.FULLHOUSE_STRIPE_PRICE_TAX_KEY);
 return T.execute({sdk,plan:p,record,verifyOnly:verify});
}
if(require.main===module)main().then(x=>{console.log(JSON.stringify(x,null,2));if(x.verified===false)process.exitCode=1;}).catch(()=>{console.error(JSON.stringify({status:'tax-command-stopped',reason:'Revisar autorización, plan, runtime, configuración y clave restringida; no se imprime el error privado.',writeExecuted:false}));process.exitCode=1;});
module.exports={makePlan,verifyPlan,main,fileRecord};
