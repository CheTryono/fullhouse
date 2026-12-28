'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createRequire}=require('node:module');
const {execFileSync}=require('node:child_process');
const {randomUUID,sign,createPrivateKey,createPublicKey}=require('node:crypto');
const {buildPlan,approvalContext,requireEmulator,createRunner,PROJECT}=require('../commercial/live/first01-runner.cjs');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {createInitialStripe}=require('../commercial/live/initial-stripe.cjs');
const {firestoreStore}=require('../commercial/live/service.cjs');

const root=path.resolve(__dirname,'..');
const phases=['open','accept','close'];
function custody(dir){
 if(typeof dir!=='string'||!path.isAbsolute(dir)||fs.realpathSync(dir)!==dir||
    dir===root||dir.startsWith(root+path.sep))throw Error('Use private directory outside Git.');
 const st=fs.statSync(dir);
 if(!st.isDirectory()||(st.mode&0o077)!==0||st.uid!==process.getuid())throw Error('Private directory permissions.');
 return {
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

async function main(){
 const [action,directory,pinned,phase,...extra]=process.argv.slice(2);
 if(extra.length||!['plan','sign','diagnose','open','recover','accept','close'].includes(action)||
    action!=='sign'&&phase!==undefined||action==='plan'&&pinned!==undefined||
    action==='sign'&&![...phases,'terms'].includes(phase))throw Error('Unexpected arguments.');
 const files=custody(directory);
 const manifest=JSON.parse(files.read('manifest.local.json'));
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const status=execFileSync('git',['status','--porcelain','--untracked-files=all'],{cwd:root,encoding:'utf8'});
 if(status.trim())throw Error('Use a clean exact checkout.');
 const plan=buildPlan(manifest,files.read('preparation/receipt.local.json'),files.read('preparation/customer-plan.local.json'),files.read('signer.public.pem').toString('utf8'),commit);
 if(action==='plan'){
  console.log(JSON.stringify({status:'plan-only',commit,planHash:plan.planHash,amount:9900,currency:'mxn',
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
  const now=Date.now(),value={...approvalContext(plan,phase),id:randomUUID().replaceAll('-',''),issuedAt:now,expiresAt:now+600000};
  value.signature=sign(null,approvalBytes(value),privateKey).toString('base64');
  files.write(phase+'.approval.local.json',value);
  console.log(JSON.stringify({status:'signed-locally',phase,expiresAt:value.expiresAt}));
  return;
 }
 requireEmulator(process.env);
 const approval=phases.includes(action)?JSON.parse(files.read(action+'.approval.local.json')):undefined;
 const termsProof=['diagnose','open'].includes(action)?JSON.parse(files.read('terms.approval.local.json')):undefined;
 const requireBilling=createRequire(path.join(root,'billing/package.json'));
 let provider={};
 if(action!=='close'){
  const [readKey,checkoutKey]=await readKeys(action==='open'?2:1);
  const Stripe=requireBilling('stripe');
  const observe=createInitialStripe({config:plan.config,secretKey:readKey,Stripe});
  provider=checkoutKey?{...observe,create:createInitialStripe({
   config:plan.config,secretKey:checkoutKey,role:'checkout',Stripe
  }).create}:observe;
 }
 const requireAdmin=createRequire(path.join(root,'remote/package.json'));
 const {initializeApp,deleteApp}=requireAdmin('firebase-admin/app');
 const {getFirestore}=requireAdmin('firebase-admin/firestore');
 const app=initializeApp({projectId:PROJECT});
 const db=getFirestore(app);
 try{
  const runner=createRunner({plan,store:firestoreStore(db),provider,readTerms,
   reserveLocal:planHash=>files.write('checkout-attempt.local.json',{planHash,at:Date.now()})});
  const result=action==='diagnose'?await runner.diagnose(termsProof):await runner[action](approval,termsProof);
  if(action!=='diagnose')files.write(action+'.'+Date.now()+'.'+randomUUID()+'.receipt.local.json',
   {format:'aldante-first01-operation-receipt-v1',planHash:plan.planHash,...result});
  console.log(JSON.stringify({status:result.status,privateReceipt:action!=='diagnose'}));
 }finally{
  await db.terminate();
  await deleteApp(app);
 }
}
main().catch(()=>{
 // Stripe errors and receipt failures can contain credentials, URLs or IDs.
 console.error('FIRST-01 detenido. Revisa la etapa, configuración e inventario privados. Si existe una reserva, conserva el mismo identificador y usa recuperación.');
 process.exitCode=1;
});
