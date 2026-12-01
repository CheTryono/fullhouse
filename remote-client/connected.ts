// Opt-in, separate artifact only. No user or API is contacted before consent.
import {getApp,setLogLevel} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {connectFirebase} from '../auth/firebase';
import {stagingWorkspace} from './staging';
import {digest} from './session';
import {startPlannerWorkspace} from './planner-workspace';
import core from '../trial/valid-auth-core.cjs';
const $=(id:string)=>document.getElementById(id)!,settings=(window as any).FULLHOUSE_CONNECTED_PLANNER;
let factory:IDBFactory|undefined;try{factory=globalThis.indexedDB;}catch{/* The durable store reports unavailable capacity and blocks Planner. */}
let started=false,endpoint='';
function check(recoveryOnly=false){
 if(!settings||settings.kind!=='connected-planner-v1'||!core.UUID.test(settings.trialId)||!/^[a-f0-9]{64}$/.test(settings.planHash)||!Array.isArray(settings.uidHashes)||settings.uidHashes.length!==2||settings.uidHashes.some((x:unknown)=>typeof x!=='string'||!/^[a-f0-9]{64}$/.test(x))||settings.uidHashes[0]===settings.uidHashes[1]||!Number.isSafeInteger(settings.expiresAtMs)||!recoveryOnly&&Date.now()>=settings.expiresAtMs)throw Error('El ensayo no está preparado o venció.');
 core.publicConfig((window as any).FULLHOUSE_CONNECTED_FIREBASE);
 if(!core.ORIGINS.includes(location.origin)||(window as any).FIREBASE_APPCHECK_DEBUG_TOKEN!==undefined||(window as any).FIREBASE_AUTH_EMULATOR_HOST!==undefined)throw Error('Entorno de staging incompatible.');
}
$('prepare').onclick=()=>{if(started)return;void (async()=>{try{
 check(true);if(!($('consent') as HTMLInputElement).checked||($('plan-hash') as HTMLInputElement).value!==settings.planHash)throw Error('Confirma el plan exacto antes de conectar.');
 const site=($('site-key') as HTMLInputElement).value;if(!/^6L[\w-]{20,200}$/.test(site))throw Error('Falta la clave pública Enterprise aprobada.');
 const observation=($('observation') as HTMLTextAreaElement).value;if(observation.length>16384)throw Error('Informe fuera de presupuesto.');
 const observed=JSON.parse(observation),checks=['function-and-build','release-env-capacity','single-ready-revision','runtime-env-and-scaling','source-bytes','image-and-build-link','owned-endpoint'];
 if(observed.planHash!==settings.planHash||observed.releaseHash!==settings.releaseHash||observed.trialId!==settings.trialId||observed.verified!==true||!['deploy-verified','planner-observed'].includes(observed.status)||!Array.isArray(observed.checks)||observed.checks.length!==7||checks.some(name=>observed.checks.filter((c:any)=>c.name===name&&c.status==='verified').length!==1)||!core.endpoint(observed.endpoint))throw Error('Falta el resultado oficial de despliegue/inspección del plan exacto.');
 endpoint=observed.endpoint;
 started=true;($('prepare') as HTMLButtonElement).disabled=true;
 // Keep credentials in memory. Reuse the saved IDB factory for account work only.
 core.environment(location.origin,globalThis);setLogLevel('silent');
 const config=(window as any).FULLHOUSE_CONNECTED_FIREBASE,access=connectFirebase(config,true),port=await access;
 let app:ReturnType<typeof initializeAppCheck>|undefined;
 let requests=0;
 const request:typeof fetch=async(url,opts)=>{
  check();if(url!=='https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'||++requests>120||typeof opts?.body!=='string'||new TextEncoder().encode(opts.body).length>512*1024)throw Error('Límite del ensayo alcanzado. Conserva el candidato.');
  const response=await fetch(endpoint,{...opts,referrerPolicy:'no-referrer'});
  const reader=response.body?.getReader();if(!reader)throw Error('Respuesta vacía.');const chunks:Uint8Array[]= [];let size=0;
  try{while(true){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>512*1024)throw Error('Respuesta fuera del límite del ensayo.');chunks.push(r.value);}}finally{await reader.cancel().catch(()=>{});}
  const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
  return new Response(bytes,{status:response.status,headers:response.headers});
 };
 $('access').hidden=false;$('preparation').hidden=true;
 startPlannerWorkspace(access,{connected:true,basePath:new URL('./',location.href).pathname,create:async(uid,current)=>{
  check(true);if(!settings.uidHashes.includes(await digest(uid)))throw Error('Cuenta fuera de las dos identidades autorizadas.');
  const f=config.firebase;
  return stagingWorkspace({projectId:f.projectId,appId:f.appId,authDomain:f.authDomain,storageBucket:f.storageBucket,enabled:true,appCheckSiteKey:site},location.origin,uid,current,async()=>{
   check();const user=port.user;if(!user)throw Error('Falta la sesión.');const auth=await user.getIdToken();check();
   app??=initializeAppCheck(getApp(),{provider:new ReCaptchaEnterpriseProvider(site),isTokenAutoRefreshEnabled:false});const token=await getToken(app,false);
   core.identities(auth,token.token,uid,(s:string)=>atob(s.replace(/-/g,'+').replace(/_/g,'/')),Date.now());return token.token;
  },factory,request,undefined,true);
 }});
 }catch{const reason='Conexión detenida: revisa consentimiento, informe, plan y configuración. No se importaron datos locales. Si el inicio falló después de confirmar, recarga para reintentar.';$('message').textContent=reason;$('preparation-error').textContent=reason;}})();};
