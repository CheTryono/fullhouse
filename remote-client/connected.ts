// Opt-in, separate artifact only. No user or API is contacted before consent.
import {getApp,setLogLevel} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {connectFirebase} from '../auth/firebase';
import {stagingWorkspace} from './staging';
import {digest} from './session';
import {startPlannerWorkspace} from './planner-workspace';
import core from '../trial/valid-auth-core.cjs';
import {AcceptanceUI} from './acceptance-ui';
declare const FULLHOUSE_PREMIUM_ACCEPTANCE:boolean;
const $=(id:string)=>document.getElementById(id)!,settings=(window as any).FULLHOUSE_CONNECTED_PLANNER;
let factory:IDBFactory|undefined;try{factory=globalThis.indexedDB;}catch{/* The durable store reports unavailable capacity and blocks Planner. */}
let started=false,endpoint='';
function check(recoveryOnly=false){
 if(!settings||settings.kind!=='connected-planner-v1'||!core.UUID.test(settings.trialId)||!/^[a-f0-9]{64}$/.test(settings.planHash)||!Array.isArray(settings.uidHashes)||settings.uidHashes.length!==2||settings.uidHashes.some((x:unknown)=>typeof x!=='string'||!/^[a-f0-9]{64}$/.test(x))||settings.uidHashes[0]===settings.uidHashes[1]||!Number.isSafeInteger(settings.expiresAtMs)||!recoveryOnly&&Date.now()>=settings.expiresAtMs)throw Error('El ensayo no está preparado o venció.');
 if(typeof FULLHOUSE_PREMIUM_ACCEPTANCE!=='undefined'&&FULLHOUSE_PREMIUM_ACCEPTANCE){const a=settings.acceptance;if(!a||Object.keys(a).sort().join()!=='premiumSlot,restoreSlot,thirdUidHash'||!['A','B'].includes(a.premiumSlot)||!['A','B'].includes(a.restoreSlot)||!/^[a-f0-9]{64}$/.test(a.thirdUidHash)||settings.uidHashes.includes(a.thirdUidHash))throw Error('Contrato de aceptación incompatible.');}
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
 const acceptance=typeof FULLHOUSE_PREMIUM_ACCEPTANCE!=='undefined'&&FULLHOUSE_PREMIUM_ACCEPTANCE&&settings.acceptance?new AcceptanceUI({...settings,...settings.acceptance},()=>port.user?.uid||null):null;
 let app:ReturnType<typeof initializeAppCheck>|undefined;
 let requests=0;
 const request:typeof fetch=async(url,opts)=>{
  check();if(url!=='https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'||++requests>120||typeof opts?.body!=='string'||new TextEncoder().encode(opts.body).length>512*1024)throw Error('Límite del ensayo alcanzado. Conserva el candidato.');
  const command=JSON.parse(opts.body).data,observer=acceptance?.observer();await observer?.before(command.method,command.input);
  const response=await fetch(endpoint,{...opts,referrerPolicy:'no-referrer'});
  const reader=response.body?.getReader();if(!reader)throw Error('Respuesta vacía.');const chunks:Uint8Array[]= [];let size=0;
  try{while(true){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>512*1024)throw Error('Respuesta fuera del límite del ensayo.');chunks.push(r.value);}}finally{await reader.cancel().catch(()=>{});}
  const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
  const result=new Response(bytes,{status:response.status,headers:response.headers});return observer?observer.after(command.method,command.input,result):result;
 };
 $('access').hidden=false;$('preparation').hidden=true;
 const make=async(uid:string,current:()=>any)=>{
  const f=config.firebase;
  return stagingWorkspace({projectId:f.projectId,appId:f.appId,authDomain:f.authDomain,storageBucket:f.storageBucket,enabled:true,appCheckSiteKey:site},location.origin,uid,current,async()=>{
   check();const user=port.user;if(!user)throw Error('Falta la sesión.');const auth=await user.getIdToken();check();
   app??=initializeAppCheck(getApp(),{provider:new ReCaptchaEnterpriseProvider(site),isTokenAutoRefreshEnabled:false});const token=await getToken(app,false);
   core.identities(auth,token.token,uid,(s:string)=>atob(s.replace(/-/g,'+').replace(/_/g,'/')),Date.now());return token.token;
  },factory,request,undefined,true,acceptance?settings.trialId:undefined);
 };
 if(acceptance){const outside=document.createElement('button');outside.type='button';outside.className='btn secondary';outside.id='outside-probe';outside.textContent='Tercer UID: una lectura negativa al servidor';outside.hidden=true;$('controls').before(outside);
  port.watch(user=>{outside.hidden=true;acceptance.render();if(user?.emailVerified)void digest(user.uid).then(hash=>{if(port.user===user)outside.hidden=hash!==settings.acceptance.thirdUidHash;});},()=>{outside.hidden=true;});
  outside.onclick=()=>{void(async()=>{outside.disabled=true;try{check();const user=port.user;if(!user||await digest(user.uid)!==settings.acceptance.thirdUidHash)throw Error();const key='fullhouse-outside-probe:'+settings.trialId;if(sessionStorage.getItem(key))throw Error();sessionStorage.setItem(key,'attempted');const workspace=await make(user.uid,()=>port.user);let code='';try{await workspace.api.read(null);}catch(e){code=(e as any).code;}finally{workspace.store.close();}if(port.user!==user||code!=='permission-denied')throw Error();const raw=JSON.stringify({format:'fullhouse-outside-report-v1',trialId:settings.trialId,planHash:settings.planHash,slot:'outside',source:'client-observations-owner-review-required',case:'outside-allowlist',status:'verified',code:'permission-denied'}),url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='fullhouse-outside-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('message').textContent='Verificado: permission-denied del servidor con Auth/App Check. Informe descargado; no se abrió almacén.';}catch{$('message').textContent='Tercer UID no verificado. No repetir automáticamente ni abrir un almacén.';}})();};
 }
 startPlannerWorkspace(access,{connected:true,basePath:new URL('./',location.href).pathname,images:session=>!!acceptance?.isPremium(session),onPlanner:ctx=>acceptance?.planner(ctx),create:async(uid,current)=>{
  check(true);if(!settings.uidHashes.includes(await digest(uid)))throw Error('Cuenta fuera de las dos identidades autorizadas.');
  const workspace=await make(uid,current);if(acceptance)await acceptance.workspace(workspace,settings.uidHashes.indexOf(await digest(uid))===0?'A':'B');return workspace;
 }});
 }catch{const reason='Conexión detenida: revisa consentimiento, informe, plan y configuración. No se importaron datos locales. Si el inicio falló después de confirmar, recarga para reintentar.';$('message').textContent=reason;$('preparation-error').textContent=reason;}})();};
