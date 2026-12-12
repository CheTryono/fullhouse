'use strict';
const {fail}=require('../remote/contract.cjs'),{checkSettings,id}=require('./policy.cjs');
// No credentials, network, Admin initialization or side effects at module load.
function runtimeCheck(settings,config,env=process.env,node=process.versions.node){
 checkSettings(settings);
 if(['deploymentAuthorized','secretMountAuthorized'].some(k=>typeof config[k]!=='boolean'))fail('failed-precondition','Autorizaciones de despliegue no verificables.');
 if(!node.startsWith('22.')||config.version!==1||config.region!=='us-central1'||config.minInstances!==0||config.maxInstances!==1||config.concurrency!==1||config.memory!=='512MiB'||config.timeoutSeconds!==120)fail('failed-precondition','Runtime de pagos incompatible.');
 if(Object.keys(env).some(k=>/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG/i.test(k)&&env[k])||env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||/--(?:inspect|require|import|loader)/.test(env.NODE_OPTIONS||''))fail('failed-precondition','No se admite emulación o depuración insegura en Sandbox.');
 const projects=['GCLOUD_PROJECT','GOOGLE_CLOUD_PROJECT','GCP_PROJECT'].filter(k=>env[k]).map(k=>env[k]);
 if(env.FIREBASE_CONFIG){let f;try{f=JSON.parse(env.FIREBASE_CONFIG);}catch{fail('failed-precondition','Configuración Firebase no verificable.');}if(!f||f.projectId!==settings.projectId)fail('failed-precondition','Configuración de otro proyecto.');projects.push(f.projectId);}
 if(!projects.length||projects.some(p=>p!==settings.projectId))fail('failed-precondition','Proyecto de ejecución contradictorio o ausente.');
 if(!Array.isArray(config.testUIDs)||config.testUIDs.length>2||new Set(config.testUIDs).size!==config.testUIDs.length||config.testUIDs.some(u=>typeof u!=='string'||! /^[A-Za-z0-9_-]{1,128}$/.test(u)))fail('failed-precondition','Allowlist financiera inválida.');
 if(config.userFunction!=='billingV1'||config.webhookFunction!=='billingWebhookV1'||config.userServiceAccount!=='fullhouse-billing-user@fullhouse-staging.iam.gserviceaccount.com'||config.webhookServiceAccount!=='fullhouse-billing-webhook@fullhouse-staging.iam.gserviceaccount.com'||config.userSecretName!=='FULLHOUSE_STRIPE_SANDBOX_USER_KEY'||config.reconcileSecretName!=='FULLHOUSE_STRIPE_SANDBOX_RECONCILE_KEY'||config.webhookSecretName!=='FULLHOUSE_STRIPE_SANDBOX_WEBHOOK')fail('failed-precondition','Identidades de pagos no aprobadas.');
 if(settings.enabled&&(settings.stripeAccountId!=='acct_1Ukyj3JZxBh02Pkh'||settings.productId!=='prod_VmqjeSaj3zZ9iI'||settings.priceId!=='price_1UlH2DJZxBh02Pkh8B1zKm9x'||settings.portalConfigurationId!=='bpc_1UlHJ7JZxBh02Pkh2ukoe1ie'))fail('failed-precondition','Catálogo Stripe distinto del Sandbox revisado.');
 if(settings.enabled&&(config.deploymentAuthorized!==true||config.secretMountAuthorized!==true||!id(settings.stripeAccountId,'acct')||!config.testUIDs.length))fail('failed-precondition','Faltan autorizaciones independientes de Sandbox.');
 return true;
}
const HTTP={'invalid-argument':400,'unauthenticated':401,'permission-denied':403,'not-found':404,'already-exists':409,'aborted':409,'resource-exhausted':429,'failed-precondition':412,'unavailable':503,'data-loss':500};
function handlers({settings,config,gateway}){
 const reply=(res,n,body)=>res.status(n).json(body);
 const error=(res,e)=>{const code=Object.hasOwn(HTTP,e?.code)?e.code:'unavailable';return reply(res,HTTP[code],{error:{status:code.replaceAll('-','_').toUpperCase(),message:code==='unauthenticated'?'Verifica tu sesión y la aplicación.':code==='resource-exhausted'?'Espera antes de reintentar.':'No se pudo completar la operación. Conserva su identificador y revisa el estado antes de reintentar.'}});};
 const closed=()=>{if(!settings.enabled||!config.deploymentAuthorized||!config.secretMountAuthorized)fail('unavailable','Sandbox cerrado.');};
 return{
  async user(req,res){
   res.set('Cache-Control','no-store');res.set('Vary','Origin');
   if(req.headers.origin!==settings.returnOrigin)return error(res,{code:'permission-denied'});
   res.set('Access-Control-Allow-Origin',settings.returnOrigin);
   if(req.method==='OPTIONS'){res.set('Access-Control-Allow-Methods','POST');res.set('Access-Control-Allow-Headers','Authorization, Content-Type, X-Firebase-AppCheck');return res.status(204).end();}
   try{closed();if(!settings.clientEnabled)fail('unavailable','Cliente cerrado.');if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>16384||!req.body||Object.keys(req.body).join(',')!=='data')fail('invalid-argument','Solicitud inválida.');
    const result=await(await gateway('user')).user({authorization:req.headers.authorization,appCheck:req.headers['x-firebase-appcheck'],origin:req.headers.origin,data:req.body.data});return reply(res,200,{result});
   }catch(e){return error(res,e);}
  },
  async webhook(req,res){
   res.set('Cache-Control','no-store');try{closed();if(req.method!=='POST'||!req.is('application/json')||!Buffer.isBuffer(req.rawBody)||req.rawBody.length>262144)fail('invalid-argument','Webhook inválido.');
    const result=await(await gateway('webhook')).webhook(req.rawBody,req.headers['stripe-signature']);return reply(res,200,result);
   }catch(e){return error(res,e);}
  }
 };
}
module.exports={runtimeCheck,handlers};
