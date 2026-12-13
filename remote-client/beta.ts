// Normal account UX. Operator configuration is fixed at build time, not form input.
import {getApp,setLogLevel} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {connectFirebase,type RuntimeConfig} from '../auth/firebase';
import {authError} from '../auth/errors';
import {stagingWorkspace} from './staging';
import {startPlannerWorkspace} from './planner-workspace';
import type {RemoteSession} from './session';
import core from '../trial/valid-auth-core.cjs';
import {mountAccess} from '../auth/experience';
import {mountWelcome,closeWelcome} from '../auth/welcome';
import {mountPresentation} from '../commercial/presentation';
import {mountFinancialWorkspace} from '../commercial/subscription-workspace';
const boot=(window as any).FullhouseSpaceBoot;
const $=(id:string)=>document.getElementById(id)!,c=(window as any).FULLHOUSE_PRIVATE_BETA;
function planText(status:any){const l=status.limits;return (status.tier==='premium'?'Premium':'Gratis')+': '+l.goals+' metas activas, '+l.routines+' rutinas y '+l.steps+' pasos/rutina, incluidas alternativas. Historial de actividades previsto: '+l.activityDays+' días; '+(status.retention?.enforced?'última ventana aplicada: '+(status.retention?.window?.days??'sin dato')+' días; archivo separado. ':'todavía no se recortan datos. ')+'Reserva efectiva conservadora: '+(status.usage.reservedBytes/1048576).toFixed(2)+' / '+(status.effectiveRetainedBytes/1048576)+' MiB; no es una medida de espacio físico. '+(status.legacyLimited?'Esta cuenta conserva el presupuesto del ensayo anterior: '+status.legacyRemaining+' operaciones restantes. ':'')+(status.writesEnabled?'':'Escrituras pausadas. ')+(status.tier==='free'?'Nuevas fotos requieren Premium. ':'')+'Las fotos existentes se conservan.'+(status.maintenance?.required?' Mantenimiento de almacenamiento pendiente; conserva tus copias.':'')+(status.retention?.technicalNotice?' Aviso: algunas revisiones técnicas podrán retirarse a partir de '+new Date(status.retention.technicalNotice.notBeforeMs).toLocaleDateString('es-MX')+'. Descarga y verifica tus tramos históricos. El plazo no autoriza un borrado automático.':'');}
const views=new WeakMap<RemoteSession,{status:any;api:any}>();
const welcomeContexts=new Map<string,{planner:any;active:()=>boolean;frame:HTMLIFrameElement}>();
function download(raw:string){const u=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='fullhouse-beta-comprobacion.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function start(){
 let experience:ReturnType<typeof mountAccess>|undefined,welcomeOwner:string|null=null,financial:ReturnType<typeof mountFinancialWorkspace>|undefined;
 if(c?.onboarding===true){$('auth-view').textContent='Preparando tu acceso…';mountPresentation(mode=>experience?.select(mode));if(c.enabled!==true)experience=mountAccess($('auth-view'),{port:null,kind:'remote'});}
 if(c?.version!==1||c.enabled!==true){boot?.finish('closed');$('message').textContent='La beta privada todavía no está disponible. Tus datos locales no se han modificado.';const closedLogin=document.getElementById('login');if(closedLogin)closedLogin.hidden=true;return;}
 let factory:IDBFactory|undefined;try{factory=globalThis.indexedDB;}catch{/* DurableWorkStore will block unprotected saves. */}
 core.environment(location.origin,globalThis);const config=core.publicConfig(c.publicConfig) as RuntimeConfig;if(!/^6L[\w-]{20,200}$/.test(c.siteKey||''))throw Error('Configuración pública de App Check pendiente.');
 setLogLevel('silent');const port=await connectFirebase(config);let appCheck:ReturnType<typeof initializeAppCheck>|undefined;
 const getApplicationToken=async()=>{appCheck??=initializeAppCheck(getApp(),{provider:new ReCaptchaEnterpriseProvider(c.siteKey),isTokenAutoRefreshEnabled:true});return (await getToken(appCheck,false)).token;};
 if(c.financial?.enabled===true)financial=mountFinancialWorkspace(port,c.financial,{projectId:config.firebase.projectId!,appId:config.firebase.appId!,authDomain:config.firebase.authDomain!,storageBucket:config.firebase.storageBucket!,enabled:true,appCheckSiteKey:c.siteKey},getApplicationToken,factory);
 if(c.onboarding===true){experience=mountAccess($('auth-view'),{port,kind:'remote',externalLogout:true,onActionEnd:mode=>location.replace(location.pathname+(mode?'?access='+mode:'')),onUser:user=>{if(!user?.emailVerified)boot?.finish(user?'verification':'absent');if(welcomeOwner!==(user?.uid||null)){closeWelcome($('welcome'));welcomeOwner=user?.uid||null;}document.body.classList.toggle('account-open',!!user?.emailVerified);$('workspace').hidden=!user?.emailVerified;$('beta-tools').hidden=!user?.emailVerified;if(!user?.emailVerified){$('welcome').replaceChildren();$('welcome').hidden=true;}}});if(experience.hasAction()){boot?.finish('action');return;}}
 if(!experience){
 const action=new URLSearchParams(location.search),code=action.get('oobCode'),mode=action.get('mode');
 if(code){
  const finish=document.createElement('button');finish.type='button';finish.className='btn';finish.textContent=mode==='verifyEmail'?'Confirmar correo':'Guardar nueva contraseña';
  let password:HTMLInputElement|undefined;if(mode==='resetPassword'){password=document.createElement('input');password.type='password';password.autocomplete='new-password';password.minLength=8;password.maxLength=128;password.placeholder='Nueva contraseña';password.setAttribute('aria-label','Nueva contraseña');$('account-actions').append(password);}
  $('login').hidden=true;$('account-actions').append(finish);finish.onclick=()=>{void(async()=>{try{finish.disabled=true;if(mode==='verifyEmail')await port.apply(code);else if(mode==='resetPassword'&&password&&password.value.length>=8){await port.resetEmail(code);await port.confirmReset(code,password.value);await port.logout();}else throw Error('Enlace o contraseña no compatibles.');history.replaceState(null,'',location.pathname);$('message').textContent='Operación completada. Vuelve al acceso de Fullhouse.';if(password)password.value='';password?.remove();finish.textContent='Volver al acceso';finish.onclick=()=>location.replace(location.pathname);}catch(e){$('message').textContent=authError(e);}finally{finish.disabled=false;}})();};return;
 }
 $('safe-report').onclick=()=>{$('message').textContent='Inicia sesión con una cuenta verificada para descargar su comprobación.';};
 const run=async(fn:()=>Promise<unknown>)=>{try{await fn();}catch(e){$('message').textContent=authError(e);}finally{(document.getElementById('password') as HTMLInputElement).value='';}};
 $('register').onclick=()=>{const email=$('email') as HTMLInputElement,password=$('password') as HTMLInputElement;if(!email.reportValidity())return;if(password.value.length<8){$('message').textContent='La contraseña debe tener al menos ocho caracteres.';return;}void run(async()=>{await port.register(email.value.trim(),password.value);await port.verification();$('message').textContent='Cuenta creada. Verifica el correo; el acceso a datos requiere una invitación del administrador.';});};
 $('reset-password').onclick=()=>{const email=$('email') as HTMLInputElement;if(email.reportValidity())void run(async()=>{await port.reset(email.value.trim());$('message').textContent='Si existe una cuenta, recibirás el enlace de recuperación.';});};
 $('verify-email').onclick=()=>{void run(()=>port.verification());};$('refresh-email').onclick=()=>{void run(()=>port.refresh());};
 port.watch(user=>{for(const id of ['verify-email','refresh-email'])$(id).hidden=!user||user.emailVerified;for(const id of ['register','reset-password'])$(id).hidden=!!user;},()=>{});
 }
 startPlannerWorkspace(Promise.resolve(port),{authManaged:!!experience,commercial:true,connected:true,basePath:new URL('./',location.href).pathname,images:s=>views.get(s)?.status?.tier==='premium',authorizeImages:async s=>{const entry=views.get(s);if(!entry)return false;try{const status=await entry.api.status();entry.status=status;return status.tier==='premium'&&status.writesEnabled===true;}catch{entry.status=null;return false;}},summary:s=>{
  const status=views.get(s)?.status;if(!status)return 'No pudimos actualizar el plan. Conserva tus copias locales y contacta con soporte.';
  return planText(status);
 },requestDeletion:c.lifecycle===true?(s,input)=>views.get(s)!.api.requestDeletion(input):undefined,segment:c.lifecycle===true?(s,input)=>views.get(s)!.api.historySegment(input):undefined,archive:c.lifecycle===true?async(s)=>views.get(s)!.api.archiveHistory():undefined,history:async(s,before)=>views.get(s)!.api.history(before),create:async(uid,current)=>{
  const f=config.firebase;let workspace:Awaited<ReturnType<typeof stagingWorkspace>>;try{workspace=await stagingWorkspace({projectId:f.projectId!,appId:f.appId!,authDomain:f.authDomain!,storageBucket:f.storageBucket!,enabled:true,appCheckSiteKey:c.siteKey},location.origin,uid,current,async()=>{
   appCheck??=initializeAppCheck(getApp(),{provider:new ReCaptchaEnterpriseProvider(c.siteKey),isTokenAutoRefreshEnabled:true});return (await getToken(appCheck,false)).token;
  },factory,fetch,undefined,true,undefined,true,c.lifecycle===true);}catch(e){boot?.finish('recovery');throw e;}
  try{views.set(workspace.session,{status:await workspace.beta!.status(),api:workspace.beta});}catch(e){views.set(workspace.session,{status:null,api:workspace.beta});$('message').textContent=(e as Error).message;}
  return workspace;
 },onSession:ctx=>{
  const checkBoot=()=>{if(ctx.active()&&['error','conflict'].includes(ctx.session.phase))boot?.finish('recovery');};ctx.session.onChange(checkBoot);checkBoot();
  const previous=welcomeContexts.get(ctx.session.uid);if(experience&&ctx.hasPlanner()&&previous?.active())mountWelcome($('welcome'),config.firebase.projectId!,ctx.session.uid,localStorage,previous.active,previous.planner,experience.newAccount(ctx.session.uid),previous.frame);
  $('safe-report').onclick=()=>{if(!ctx.active()){$('message').textContent='La sesión cambió o terminó. No se descargó información de la cuenta anterior.';return;}
   const entry=views.get(ctx.session);try{download(JSON.stringify({format:'fullhouse-private-beta-report-v1',source:'client-observations-owner-review-required',authenticatedSession:true,phase:ctx.session.phase,syncState:ctx.session.syncState,asyncSaves:ctx.session.asyncSaves,durable:ctx.session.durability,hasPending:ctx.session.hasPending,hasConfirmed:!!ctx.session.confirmed,remoteReady:ctx.session.ready,plannerMounted:ctx.hasPlanner(),plan:entry?.status?.tier??'unknown',writesEnabled:entry?.status?.writesEnabled??null,publicPlannerUntouched:true,financial:financial?.report()||{enabled:false}}));$('message').textContent='Descarga de comprobación solicitada. Es una observación del cliente, no una confirmación remota ni de eliminación.';}catch{$('message').textContent='No se pudo preparar la descarga; conserva las copias y vuelve a intentarlo.';}
  };
 },onPlanner:ctx=>{
  experience?.workspaceReady();boot?.finish('restored');
  if(experience){welcomeContexts.set(ctx.session.uid,{planner:ctx.planner,active:ctx.active,frame:ctx.frame});mountWelcome($('welcome'),config.firebase.projectId!,ctx.session.uid,localStorage,ctx.active,ctx.planner,experience.newAccount(ctx.session.uid),ctx.frame);}
  let before=ctx.session.confirmed?.revisionId;ctx.session.onChange(()=>{if(ctx.active()&&ctx.session.phase==='confirmed'&&before!==ctx.session.confirmed?.revisionId){before=ctx.session.confirmed?.revisionId;const entry=views.get(ctx.session)!;void entry.api.status().then((s:any)=>{if(ctx.active())entry.status=s;}).catch(()=>{entry.status=null;});}});
  $('refresh-plan').onclick=()=>{const entry=views.get(ctx.session)!;void entry.api.status().then((s:any)=>{if(ctx.active()){entry.status=s;$('message').textContent=planText(s);}}).catch((e:Error)=>{$('message').textContent=e.message;});};

 }});
}
void start().catch(()=>{boot?.fail('No pudimos iniciar tu espacio. Reintenta sin borrar los datos de Fullhouse.');$('message').textContent='No se pudo iniciar Fullhouse. Contacta con soporte; no se importaron ni sobrescribieron datos.';});
