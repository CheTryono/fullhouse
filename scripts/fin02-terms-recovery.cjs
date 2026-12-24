'use strict';
// Independent administrator. The saved deployment checkout and artifacts stay read-only.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('./financial-staging-plan.cjs'),Recovery=require('./financial-checkout-recovery.cjs');
const R=require('./inspect-financial-staging-release.cjs'),O=require('./financial-staging-observe.cjs');
const I=require('./remote-staging-build-identity.cjs'),OLD=require('./storage-trial-ops.cjs');
const {privatePath}=require('./legal-publication-review.cjs'),{privateJSON}=require('../commercial/legal-publication.cjs');
const {binding,priceCheck}=require('../billing/policy.cjs');
const {createStripe}=require('../billing/stripe-adapter.cjs');
const digest=value=>P.hash(P.canonical(value));
const same=(a,b)=>P.canonical(a)===P.canonical(b);
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const FLAGS=['--plan','--inspect','--retire','--receipt'];
const PAGES=['index','terms','privacy','subscriptions','refunds','support'];

function context(planFile,configFile){
 const saved=privatePath(planFile),p=privateJSON(saved),c=P.configCheck(privateJSON(privatePath(configFile)));
 const {planHash,...body}=p;
 const artifact=privatePath(path.join(path.dirname(saved),'functions'),true);
 const files=['.gcloudignore','LICENSE-Stripe.txt','index.cjs','package-lock.json','package.json'];
 if(!hex(planHash)||planHash!==digest(body)||
    p.releaseHash!==digest({files:p.files,settings:p.settings,config:p.config,env:p.env,sources:p.sourceHashes,commit:p.commit})||
    p.version!==1||p.mode!=='PLAN_ONLY_NO_NETWORK'||p.project!==I.PROJECT||p.region!==I.REGION||p.variant!=='trial'||
    p.configHash!==digest(c)||p.trialId!==c.trialId||p.createdAtMs!==c.createdAtMs||p.expiresAtMs!==c.expiresAtMs||
    !same(p.config?.testUIDs,c.testUIDs)||!same(p.protectedUIDs,c.protectedUIDs)||!same(p.secretVersions,c.secretVersions)||
    p.settings?.stripeAccountId!==c.stripeAccountId||p.settings?.enabled!==true||p.settings?.apiVersion!=='2026-11-18.endive'||
    !same(p.functions?.map(f=>f.name).sort(),['billingV1','billingWebhookV1'])||p.artifact!==artifact||
    !same(Object.keys(p.files||{}).sort(),files)||!same(fs.readdirSync(artifact).sort(),files))
  throw Error('Plan guardado, configuración o inventario de artefacto incompatibles.');
 require('../billing/legal.cjs').approval(p.settings.legal);
 for(const name of files){
  const file=privatePath(path.join(artifact,name)),stat=fs.lstatSync(file);
  if(!stat.isFile()||stat.size!==p.files[name].size||P.hash(fs.readFileSync(file))!==p.files[name].sha256)
   throw Error('Bytes distintos de los aprobados.');
 }
 const runtime=privatePath(path.join(path.dirname(saved),'runtime.json'));
 if(!fs.lstatSync(runtime).isFile()||fs.readFileSync(runtime,'utf8')!==P.canonical(p.env))
  throw Error('Entorno local distinto del aprobado.');
 return {r:{plan:p,privateConfig:c},toolHash:digest({format:'fin02-terms-recovery-v1',planHash,releaseHash:p.releaseHash,sources:P.sourceHashes()})};
}
function dashboard(r,v){
 const expected=r.plan.settings.legal.urls,hook=r.plan.functions.find(f=>f.name==='billingWebhookV1').endpoint;
 const events=['checkout.session.completed','invoice.paid','customer.subscription.updated','customer.subscription.deleted'];
 return v?.stripeAccountId===r.privateConfig.stripeAccountId&&v.mode==='test'&&v.websiteURL===r.plan.settings.returnOrigin+'/'&&v.termsURL===expected.terms&&
  v.privacyURL===expected.privacy&&v.webhookURL===hook&&v.webhookEnabled===true&&
  v.webhookApiVersion===r.plan.settings.apiVersion&&Array.isArray(v.webhookEvents)&&
  events.every(type=>v.webhookEvents.includes(type)||v.webhookEvents.includes('*'))&&v.checkoutPortalReviewComplete===true&&
  PAGES.every(name=>hex(v.hostingSHA256?.[name]));
}

const transientHTTP=new Set([408,425,429,500,502,503,504]);
const transientTransport=new Set(['ECONNRESET','ECONNREFUSED','EPIPE','EAI_AGAIN','ENETUNREACH','EHOSTUNREACH','UND_ERR_SOCKET']);
const timeoutCodes=new Set(['ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT']);

async function publicHTML(fetcher,target,wanted){
 if(!hex(wanted))return {verified:false,reason:'invalid-expected-hash',attempts:0};
 const failures=[];
 for(let attempts=1;attempts<=3;attempts++){
  let failure,retry=false;
  const signal=AbortSignal.timeout(12000);
  try{
   // Manual mode exposes the status without following the Location header.
   const res=await fetcher(target,{method:'GET',redirect:'manual',credentials:'omit',signal});
   if(res.redirected||res.status!==200){
    const redirected=res.redirected||res.status>=300&&res.status<400;
    failure={reason:redirected?'redirect':'http',httpStatus:res.status};
    retry=!redirected&&transientHTTP.has(res.status);
    try{await res.body?.cancel();}catch{}
   }else if(!res.body||!/^text\/html(?:;|$)/i.test(res.headers.get('content-type')||'')){
    try{await res.body?.cancel();}catch{}
    failure={reason:'invalid-content'};
   }else{
    const reader=res.body.getReader(),chunks=[];let size=0;
    try{
     for(;;){
      const {done,value}=await reader.read();if(done)break;
      size+=value.length;
      if(size>2*1024*1024){try{await reader.cancel();}catch{}failure={reason:'size-limit'};break;}
      chunks.push(Buffer.from(value));
     }
    }finally{reader.releaseLock();}
    if(!failure){
     if(P.hash(Buffer.concat(chunks))===wanted)return {verified:true,attempts,failures};
     failure={reason:'hash-mismatch'};
    }
   }
  }catch(error){
   const code=error?.cause?.code||error?.code;
   const timeout=signal.aborted||error?.name==='TimeoutError'||timeoutCodes.has(code);
   failure={reason:timeout?'timeout':'transport'};
   retry=timeout||transientTransport.has(code);
  }
  failures.push(failure);
  if(!retry||attempts===3)return {verified:false,attempts,...failure,failures};
 }
}

// Only retrieve/list calls. Any object or incomplete page blocks this narrow
// recovery for a customer that has never completed a Checkout.
async function preflight(r,command,proof,{api,adapter,fetcher=fetch}){
 const s=r.plan.settings,customer=command.evidence.customerId;
 const check=async(label,fn)=>{try{return {label,verified:(await fn())===true};}catch{return {label,verified:false};}};
 const empty=result=>result?.has_more===false&&Array.isArray(result.data)&&result.data.length===0;
 const filter={customer,limit:1};
 const results=await Promise.all([
  check('public-details-and-webhook-dashboard',()=>dashboard(r,proof)),
  check('sandbox-account-and-card-capability',async()=>{
   const a=await api.accounts.retrieve();
   return a.id===s.stripeAccountId&&a.charges_enabled===true&&a.capabilities?.card_payments==='active';
  }),
  check('price-and-inclusive-tax',async()=>{
   const price=await api.prices.retrieve(s.priceId);
   priceCheck({...price,product:typeof price.product==='string'?price.product:price.product?.id},s);
   return price.livemode===false&&price.tax_behavior==='inclusive';
  }),
  check('product',async()=>{
   const product=await api.products.retrieve(s.productId);
   return product.id===s.productId&&product.active===true&&product.livemode===false;
  }),
  check('portal',async()=>{await adapter.verifyConfiguration('portal');return true;}),
  check('default-checkout-card-configuration',async()=>{
   const page=await api.paymentMethodConfigurations.list({limit:20});
   if(page?.has_more!==false||!Array.isArray(page.data))return false;
   const rows=page.data.filter(x=>x.is_default===true&&x.application===null);
   return rows.length===1&&rows[0].livemode===false&&rows[0].active===true&&
    rows[0].card?.available===true&&rows[0].card.display_preference?.value==='on';
  }),
  check('sandbox-customer-binding',async()=>{
   const c=await api.customers.retrieve(customer);
   return c.id===customer&&!c.deleted&&c.livemode===false&&c.metadata?.fullhouse_binding===binding(s,command.uid);
  }),
  check('no-checkout-sessions',async()=>empty(await api.checkout.sessions.list(filter))),
  check('no-subscriptions',async()=>empty(await api.subscriptions.list({...filter,status:'all'}))),
  check('no-invoices',async()=>empty(await api.invoices.list(filter))),
  check('no-payment-intents',async()=>empty(await api.paymentIntents.list(filter))),
  check('no-charges',async()=>empty(await api.charges.list(filter)))
 ]);
 for(const name of PAGES){
  const label='public-'+name;
  let target;
  try{target=new URL(name==='index'?s.returnOrigin+'/index.html':s.legal.urls[name]);}catch{}
  if(!target||target.protocol!=='https:'||target.origin!==s.returnOrigin||target.username||target.password){
   results.push({label,verified:false,reason:'invalid-url',attempts:0});
   continue;
  }
  results.push({label,...await publicHTML(fetcher,target,proof?.hostingSHA256?.[name])});
 }
 return {verified:results.every(x=>x.verified),checks:results};
}

function gate(action,ctx,command,proof,env,node){
 const p=ctx.r.plan;
 if(!FLAGS.slice(1).includes(action)||!node.startsWith('22.')||
    env.ALDANTE_AUTHORIZE_FIN02_TERMS!==I.PROJECT+':'+action.slice(2)||
    env.ALDANTE_APPROVED_FIN02_TOOL!==ctx.toolHash||
    env.ALDANTE_APPROVED_FIN02_PLAN!==p.planHash||
    env.ALDANTE_APPROVED_FIN02_COMMAND!==digest(command)||
    action!=='--receipt'&&env.ALDANTE_APPROVED_FIN02_DASHBOARD!==digest(proof))
  throw Error('Faltan las aprobaciones independientes de acción, herramienta y evidencia.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||
    env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1'||
    Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_|CLOUDSDK_CORE_LOG_HTTP|STRIPE.*(?:KEY|SECRET|TOKEN)/.test(k)))
  throw Error('Entorno de credenciales o depuración no admitido.');
 Recovery.validate(ctx.r,command,p.planHash,{endiveTerms:true});
}
const clockWithin=(p,clock)=>{const now=clock();if(now<p.createdAtMs||now>=p.expiresAtMs)throw Error('Ventana FIN-02 vencida o aún no iniciada.');};

async function execute(action,ctx,command,proof,{
 env=process.env,node=process.versions.node,clock=Date.now,recheck=()=>ctx,
 dirty=()=>execFileSync('git',['status','--porcelain','--untracked-files=normal'],{cwd:P.ROOT,encoding:'utf8'}),
 operator=OLD.operator,portsFor=OLD.portsFor,inspect=O.inspect,check=preflight,
 getStripe
}={}){
 const r=ctx.r,p=r.plan,opts={endiveTerms:true,clock},planHash=p.planHash;
 gate(action,ctx,command,proof,env,node);
 if(dirty().trim())throw Error('Checkout de la herramienta con cambios pendientes.');
 if(action==='--retire')clockWithin(p,clock);
 const {ALDANTE_FIN02_CATALOG_CREDENTIAL:unused,...cliEnv}=env;
 const {token}=operator(cliEnv,(args,o)=>execFileSync('gcloud',args,o)),ports=portsFor(token);
 try{
  const state=await Recovery.observe(ports.db,r,command,planHash,opts);
  if(action==='--receipt'||state.receiptConfirmed)return {...state,verified:state.originalOperationRetired};
  if(action==='--inspect'){
   const preflight=await check(r,command,proof,getStripe());
   return {...state,preflight,verified:state.eligible&&preflight.verified};
  }
  if(!state.eligible||state.stateHash!==command.expectedStateHash)return {...state,verified:false};
  const started=clock();
  for(const name of ['billingV1','billingWebhookV1']){
   const result=await inspect(token,r,name);
   if(!R.complete(result,name)||result.releaseHash!==p.releaseHash)throw Error('Release guardada sin 7/7 en ambas Functions.');
  }
  const checkResult=await check(r,command,proof,getStripe());
  if(!checkResult.verified)return {...state,preflight:checkResult,verified:false};
  if(clock()-started>120000||recheck().toolHash!==ctx.toolHash)throw Error('Inspección vencida o archivos cambiados.');
  clockWithin(p,clock);
  return await Recovery.retire(ports.db,r,command,planHash,opts);
 }finally{await ports.close();}
}

async function main(args){
 const [action,plan,config,commandFile,dashboardFile]=args;
 if(!action)return {mode:'PLAN_ONLY_NO_NETWORK',writes:false};
 if(!FLAGS.includes(action)||args.length!==(action==='--receipt'?4:5))
  throw Error('Uso: --plan|--inspect|--retire PLAN CONFIG COMANDO DASHBOARD, o --receipt PLAN CONFIG COMANDO.');
 const load=()=>context(plan,config),ctx=load(),command=privateJSON(privatePath(commandFile));
 const proof=dashboardFile?privateJSON(privatePath(dashboardFile)):null;
 Recovery.validate(ctx.r,command,ctx.r.plan.planHash,{endiveTerms:true});
 if(action==='--plan')return {mode:'PLAN_ONLY_NO_NETWORK',writes:false,toolHash:ctx.toolHash,planHash:ctx.r.plan.planHash,
  commandHash:digest(command),dashboardHash:proof?digest(proof):null,expiresAtMs:ctx.r.plan.expiresAtMs};
 return execute(action,ctx,command,proof,{
  recheck:load,getStripe:()=>{
   const credential=process.env.ALDANTE_FIN02_CATALOG_CREDENTIAL;
   if(!/^(sk|rk)_test_[A-Za-z0-9]+$/.test(credential||''))throw Error('Credencial Sandbox original requerida para las lecturas.');
   const Stripe=require(require.resolve('stripe',{paths:[path.join(P.ROOT,'billing')]}));
   const settings=ctx.r.plan.settings,api=new Stripe(credential,{apiVersion:settings.apiVersion,maxNetworkRetries:0,timeout:15000});
   return {api,adapter:createStripe({settings,secretKey:credential,sdk:api})};
  }
 });
}
module.exports={context,dashboard,publicHTML,preflight,gate,execute,main};
if(require.main===module)main(process.argv.slice(2)).then(result=>{
 console.log(JSON.stringify(result,null,2));
 if(result.verified===false||process.argv[2]==='--receipt'&&!result.originalOperationRetired)process.exitCode=2;
}).catch(()=>{console.error('Conciliación detenida. Conserva el ID y consulta el recibo antes de decidir.');process.exitCode=2;});
