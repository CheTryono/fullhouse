import {initializeApp,deleteApp,setLogLevel} from 'firebase/app';
import {initializeAuth,inMemoryPersistence,signInWithEmailAndPassword,signOut,getIdToken} from 'firebase/auth';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {validateConfig} from '../auth/firebase';
import {authError} from '../auth/errors';
import core from './valid-auth-core.cjs';
const $=id=>document.getElementById(id),status=$('status');let used=false,report;
// No Firebase initialization or provider script/network activity on page load.
$('trial').addEventListener('submit',async event=>{
 event.preventDefault();if(used)return;let app,auth;
 try{
  core.environment(location.origin,globalThis);
  const config=core.publicConfig(validateConfig(globalThis.FULLHOUSE_AUTH_TRIAL_CONFIG,location.hostname));
  const expectedHash=globalThis.FULLHOUSE_AUTH_TRIAL_PLAN;
  if($('hash').value!==expectedHash)throw Error();
  const preflight=JSON.parse($('ticket').value),ticket=core.ticketCheck(preflight.ticket,expectedHash);
  if(preflight.status!=='preflight-verified'||!$('consent').checked||!/^6L[\w-]{20,200}$/.test($('site').value))throw Error();
  const expectedUid=$('uid').value;if(!/^[A-Za-z0-9_-]{1,128}$/.test(expectedUid))throw Error();
  used=true;$('fields').disabled=true;status.textContent='Confirmando credenciales y cinco casos; sin guardado de datos.';
  setLogLevel('silent');app=initializeApp(config.firebase,'fullhouse-closed-auth-trial');
  // Never initialize getAuth's default persistent adapters, even temporarily.
  auth=initializeAuth(app,{persistence:inMemoryPersistence});
  const password=$('password').value;$('password').value='';
  await signInWithEmailAndPassword(auth,$('email').value,password);
  if(auth.currentUser?.uid!==expectedUid||auth.currentUser.emailVerified!==true)throw Error();
  const check=initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider($('site').value),isTokenAutoRefreshEnabled:false});
  report=await core.run({ticket,planHash:expectedHash,origin:location.origin,consent:true,expectedUid,
   port:{current:()=>auth.currentUser,authToken:()=>getIdToken(auth.currentUser),appToken:async()=>{const r=await getToken(check,true);if(r.error)throw Error();return r.token;},dispose:()=>signOut(auth)},
   request:fetch,decode:part=>atob(part.replace(/-/g,'+').replace(/_/g,'/')),
   onRecord:r=>{status.textContent=`${r.case}: ${r.http} ${r.rpc}`;}});
  $('results').textContent=JSON.stringify(report,null,2);$('download').hidden=false;
  status.textContent=report.status==='stopped'?'DETENIDO. No reintentar automáticamente.':'Cinco casos esperados. Falta postflight de Cloud Shell. Backend cerrado; no es una confirmación de datos.';
 }catch(error){status.textContent='DETENIDO. '+authError(error)+' No hay confirmación del ensayo; no reintentes automáticamente.';}
 finally{
  $('password').value='';$('email').value='';
  try{if(auth)await signOut(auth);if(app)await deleteApp(app);}catch{status.textContent='DETENIDO: cierre de sesión no confirmado. Cierra esta pestaña.';if(report){report.status='stopped';$('results').textContent=JSON.stringify(report,null,2);}}
 }
});
$('download').addEventListener('click',()=>{if(!report)return;const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='fullhouse-closed-auth-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
