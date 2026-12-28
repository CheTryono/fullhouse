'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const {execFileSync}=require('node:child_process');
const {randomUUID,sign,createPrivateKey,createPublicKey}=require('node:crypto');
const {buildPlan,approvalContext,requireEmulator,createRunner,PROJECT}=require('../commercial/live/first01-runner.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {createInitialStripe}=require('../commercial/live/initial-stripe.cjs');
const {repair,repairContext,ORIGINAL_COMMITS,ERROR_TEXT}=require('../commercial/live/first01-repair.cjs');
const {firestoreStore}=require('../commercial/live/service.cjs');

const root=path.resolve(__dirname,'..');
const phases=['open','accept','close'];
function custody(dir){
 if(typeof dir!=='string'||!path.isAbsolute(dir)||fs.realpathSync(dir)!==dir||
    dir===root||dir.startsWith(root+path.sep))throw Error('Use private directory outside Git.');
 const st=fs.statSync(dir);
 if(!st.isDirectory()||(st.mode&0o077)!==0||st.uid!==process.getuid())throw Error('Private directory permissions.');
 return {
  exists:name=>fs.existsSync(path.join(dir,name)),
  read(name){
   const file=path.join(dir,name);
   if(fs.realpathSync(file)!==file)throw Error('Private file must not use symbolic links.');
   const fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
   try{
    const stat=fs.fstatSync(fd);
    if(!stat.isFile()||(stat.mode&0o077)!==0||stat.uid!==process.getuid()||stat.size>1024*1024)
     throw Error('Private file permissions.');
    return fs.readFileSync(fd);
   }finally{fs.closeSync(fd);}
  },
  write(name,data){fs.writeFileSync(path.join(dir,name),JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});}
 };
}
async function readKeys(count){
 let received='';
 for await(const chunk of process.stdin){
  received+=chunk.toString();
  if(received.length>1024)throw Error('Invalid key input.');
 }
 const keys=received.trim().split(/\r?\n/);
 if(keys.length!==count||new Set(keys).size!==count||keys.some(key=>!/^rk_test_[A-Za-z0-9]{12,250}$/.test(key)))
  throw Error('Distinct restricted test keys are required on stdin.');
 return keys;
}
async function readTerms(url){
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'});
 if(!response.ok||!response.body||!/^text\/(?:html|plain)(?:;|$)/i.test(response.headers.get('content-type')||''))
  throw Error('Published terms unavailable.');
 const chunks=[];
 let length=0;
 for await(const chunk of response.body){
  length+=chunk.byteLength;
  if(length>1024*1024)throw Error('Published terms exceed limit.');
  chunks.push(chunk);
 }
 return Buffer.concat(chunks);
}

let stage='arguments';
async function main(){
 const [action,directory,pinned,phase,...extra]=process.argv.slice(2);
 if(extra.length||!['plan','repair-plan','sign','diagnose','open','repair','recover','recover-original','accept','close'].includes(action)||
    action!=='sign'&&phase!==undefined||['plan','repair-plan'].includes(action)&&pinned!==undefined||
    action==='sign'&&![...phases,'terms','repair'].includes(phase))throw Error('Unexpected arguments.');
 stage='private-plan';
 const files=custody(directory);
 const manifest=JSON.parse(files.read('manifest.local.json'));
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const status=execFileSync('git',['status','--porcelain','--untracked-files=all'],{cwd:root,encoding:'utf8'});
 if(status.trim())throw Error('Use a clean exact checkout.');
 const preparation=files.read('preparation/receipt.local.json');
 const customerPlan=files.read('preparation/customer-plan.local.json');
 const publicKey=files.read('signer.public.pem').toString('utf8');
 const build=(source,head)=>buildPlan(source,preparation,customerPlan,publicKey,head);
 let plan=build(manifest,commit),repairInput=null;
 if(action!=='plan'&&files.exists('repair-input.local.json')){
  const request=JSON.parse(files.read('repair-input.local.json'));
  if(!ORIGINAL_COMMITS.includes(request.originalCommit)||!Object.hasOwn(request,'window')||
     request.window!==null&&(!request.window||Object.keys(request.window).length!==3||
      !['fromMs','untilMs','checkoutUntilMs'].every(key=>Object.hasOwn(request.window,key))))throw Error('Repair inputs differ.');
  const original=build(manifest,request.originalCommit);
  const current=build({...manifest,...(request.window??{})},commit);
  repairInput={original,current,evidence:request.evidence,marker:JSON.parse(files.read('checkout-attempt.local.json')),
   originalApproval:JSON.parse(files.read('open.approval.local.json'))};
  repairContext(repairInput);
  const continueOriginal=['recover','accept','close','sign'].includes(action)&&pinned===original.planHash&&phase!=='repair';
  plan=action==='recover-original'||continueOriginal?original:current;
 }
 if(['repair','repair-plan','recover-original'].includes(action)&&!repairInput||repairInput&&action==='open'||
    phase==='repair'&&!repairInput||repairInput&&phase==='open')throw Error('Repair phase or inputs missing.');
 const approvalFile=name=>(repairInput?(plan===repairInput.original?'original-stage.':'repair-stage.'):'')+
  name+'.approval.local.json';
 if(['plan','repair-plan'].includes(action)){
  console.log(JSON.stringify({status:action==='plan'?'plan-only':'repair-plan-only',commit,planHash:plan.planHash,amount:9900,currency:'mxn',
   project:PROJECT,zone:'America/Mexico_City',periodStart:plan.input.fromMs,periodEnd:plan.input.untilMs,
   checkoutUntil:plan.checkoutUntilMs,writes:false}));
  return;
 }
 if(pinned!==plan.planHash)throw Error('Approve the exact plan hash.');
 if(action==='sign'){
  const privateKey=createPrivateKey(files.read('signer.private.pem'));
  if(privateKey.asymmetricKeyType!=='ed25519'||
     !createPublicKey(privateKey).export({type:'spki',format:'der'}).equals(createPublicKey(plan.authority.trustedKey).export({type:'spki',format:'der'})))
   throw Error('Signing identity differs.');
  const now=Date.now(),value={...(phase==='repair'?repairContext(repairInput).proofContext:approvalContext(plan,phase)),id:randomUUID().replaceAll('-',''),issuedAt:now,expiresAt:now+600000};
  value.signature=sign(null,approvalBytes(value),privateKey).toString('base64');
  files.write(approvalFile(phase),value);
  console.log(JSON.stringify({status:'signed-locally',phase,expiresAt:value.expiresAt}));
  return;
 }
 requireEmulator(process.env);
 const approval=[...phases,'repair'].includes(action)?JSON.parse(files.read(approvalFile(action))):undefined;
 const termsProof=['diagnose','open','repair'].includes(action)?JSON.parse(files.read(approvalFile('terms'))):undefined;
 const requireBilling=createRequire(path.join(root,'billing/package.json'));
 let provider={};
 if(action!=='close'){
  const [readKey,checkoutKey]=await readKeys(['open','repair'].includes(action)?2:1);
  const Stripe=requireBilling('stripe');
  const observe=createInitialStripe({config:plan.config,secretKey:readKey,Stripe});
  provider=observe;
  if(checkoutKey){
   const checkout=createInitialStripe({config:plan.config,secretKey:checkoutKey,role:'checkout',Stripe});
   provider={...observe,create:(scope,key)=>checkout.create(scope,key,{beforePost:()=>{stage='checkout-post';}})};
  }
 }
 const requireAdmin=createRequire(path.join(root,'remote/package.json'));
 const {initializeApp,deleteApp}=requireAdmin('firebase-admin/app');
 const {getFirestore}=requireAdmin('firebase-admin/firestore');
 const app=initializeApp({projectId:PROJECT});
 const db=getFirestore(app);
 try{
  const runner=createRunner({plan,store:firestoreStore(db),provider,readTerms,
   reserveLocal:planHash=>files.write('checkout-attempt.local.json',{planHash,at:Date.now()})});
  stage=action;
  let result;
  if(action==='repair')result=await repair({...repairInput,store:firestoreStore(db),provider,readTerms,approval,termsProof,
   reserveLocal:value=>files.write('checkout-repair-attempt.local.json',value)});
  else if(action==='diagnose')result=await runner.diagnose(termsProof);
  else if(action==='recover-original')result=await runner.recover();
  else result=await runner[action](approval,termsProof);
  if(action!=='diagnose')files.write(action+'.'+Date.now()+'.'+randomUUID()+'.receipt.local.json',
   {format:'aldante-first01-operation-receipt-v1',planHash:plan.planHash,...result});
  console.log(JSON.stringify({status:result.status,privateReceipt:action!=='diagnose'}));
 }finally{
  await db.terminate();
  await deleteApp(app);
 }
}
main().catch(error=>{
 const status=error?.statusCode??error?.raw?.statusCode;
 const parameter=error?.param??error?.raw?.param;
 const exact=(error?.message===ERROR_TEXT||error?.raw?.message===ERROR_TEXT)&&status===400;
 const grpc=Number.isInteger(error?.code)&&[4,7,9,10,13,14].includes(error.code)?error.code:null;
 const providerError=Number.isInteger(status)&&status>=400&&status<=599;
 const category=exact?'known-endive-rejection':providerError?(status>=500?'provider-uncertain':'provider-rejected'):
  grpc!==null?'firestore-transaction':error?.type==='StripeConnectionError'||stage==='checkout-post'?'provider-uncertain':'validation';
 console.error(JSON.stringify({status:'stopped',stage,category,
  ...(providerError?{httpStatus:status}:{}),...(grpc!==null?{firestoreCode:grpc}:{}),
  ...(exact||parameter==='payment_method_options[card][setup_future_usage]'?{parameter:'payment_method_options[card][setup_future_usage]'}:{})}));
 process.exitCode=1;
});
