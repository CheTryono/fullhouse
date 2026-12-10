import type {AuthPort} from '../auth/firebase';
import {mountAccess} from '../auth/experience';
import {mountPresentation} from './presentation';
import {mountWelcome,closeWelcome} from '../auth/welcome';
import {startPlannerWorkspace} from '../remote-client/planner-workspace';
import {RemoteSession} from '../remote-client/session';
import {subscriptionDemoScope} from '../remote-client/environment';
import {DurableWorkStore} from '../remote-client/durable-store';
import {subscriptionStartup} from './subscription-startup';
import {subscriptionPanel} from './subscription-panel';
if(location.hostname!=='127.0.0.1'||(window as any).FULLHOUSE_BILLING_DEMO!==true)throw Error('Solo demostración local.');
const $=(id:string)=>document.getElementById(id)!,project='demo-fullhouse-remote',scope=subscriptionDemoScope(location.origin);
let user:any=null,token='',generation=0,panel:ReturnType<typeof subscriptionPanel>|null=null;const observers=new Set<(u:any)=>void>(),statuses=new WeakMap<RemoteSession,any>();
async function request(kind:string,data:any={},sessionToken=token){const response=await fetch('/api',{method:'POST',headers:{'content-type':'application/json','x-fullhouse-demo':sessionToken},body:JSON.stringify({kind,...data})}),value=await response.json();if(value?.error)throw Object.assign(Error(value.error.message),{code:value.error.code});return value;}
const publish=()=>{for(const fn of observers)fn(user);};
const creating=new Set<string>(),startup=subscriptionStartup($('workspace'),publish,()=>creating.has(generation+':'+user?.uid));
async function login(email:string){if(!/^[a-z0-9._+-]+@example\.test$/i.test(email))throw{code:'auth/invalid-email'};const r=await request('login',{email});generation++;token=r.token;user={uid:r.uid,email,emailVerified:true};publish();return user;}
const port={get user(){return user;},watch(fn:(u:any)=>void){observers.add(fn);fn(user);return()=>observers.delete(fn);},login,register:login,async logout(){await request('logout');generation++;token='';user=null;publish();},async verification(){},async refresh(){publish();},async reset(){throw{code:'auth/operation-not-allowed'};}} as unknown as AuthPort;
let experience:ReturnType<typeof mountAccess>;mountPresentation(mode=>experience.select(mode));
const subscription=document.createElement('section');subscription.id='subscription-account';subscription.hidden=true;$('beta-tools').after(subscription);
let presentationScope='';const hint=document.createElement('p');hint.id='subscription-demo-help';hint.textContent='Entra directamente con a@example.test o cualquier correo ficticio @example.test y una contraseña inventada. No hace falta registrar la cuenta: la verificación del correo es automática en esta demostración. No enviamos correos ni usamos Firebase real.';
experience=mountAccess($('auth-view'),{port,kind:'demo',externalLogout:true,onUser:u=>{const key=generation+':'+(u?.uid||'');if(presentationScope===key)return;presentationScope=key;startup.account(u?.emailVerified?()=>user?.uid===u.uid&&generation+':'+u.uid===key:null);hint.hidden=!!u;panel?.dispose();panel=null;closeWelcome($('welcome'));document.body.classList.toggle('account-open',!!u?.emailVerified);$('workspace').hidden=!u;$('beta-tools').hidden=!u;subscription.hidden=!u;}});
$('login').before(hint);$('login').setAttribute('aria-describedby',hint.id);
function report(value:any){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));a.href=url;a.download='fullhouse-pagos-simulados.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
startPlannerWorkspace(Promise.resolve(port),{authManaged:true,commercial:true,connected:true,basePath:'/',images:s=>statuses.get(s)?.tier==='premium',summary:s=>{const v=statuses.get(s);return v?(v.tier==='premium'?'Premium':'Gratis')+' · '+v.limits.goals+' metas activas. Guardados sin cuota comercial. Servidor local simulado.':'Consultando límites…';},history:(s,before)=>request('workspace',{method:'history',input:{before}}),create:async(uid,current)=>{
 const t=token,epoch=generation,active=()=>current()?.uid===uid&&generation===epoch&&token===t;const call=async(method:string,input:any)=>{if(!active())throw Error('La sesión cambió.');const r=await request('workspace',{method,input},t);if(!active())throw Error('Respuesta de otra sesión.');return r;};
 const api={project,read:(revisionId:string|null)=>call('read',{revisionId}),inspect:(operationId:string)=>call('inspect',{operationId}),save:(input:any)=>call('save',input),restore:(input:any)=>call('restore',input)};
 const key=epoch+':'+uid;creating.add(key);let localReady=false;
 try{let factory:IDBFactory|undefined;try{factory=globalThis.indexedDB;}catch{/* A denied getter is not an empty database. */}
  const store=new DurableWorkStore(uid,factory,scope.database,undefined,scope);await store.ready();localReady=true;
  if(!active())throw Error('La sesión cambió.');const session=new RemoteSession(uid,store,api,active,()=>crypto.randomUUID(),scope,{asyncSaves:true});statuses.set(session,await call('status',{}));return{session,store,active};
 }catch(e){if(active())startup.failed(localReady?'No pudimos comprobar los datos del servidor local. Conservamos las copias. Mantén abierto el servidor y reintenta.':(e as Error).name==='QuotaExceededError'?'El navegador no tiene espacio para abrir las copias. No borres los datos de Fullhouse; conserva tus descargas y reintenta después de liberar otro espacio.':'El navegador no permitió abrir las copias de esta cuenta. No borramos ni sustituimos datos. Cierra otras pestañas de esta demostración y reintenta en este mismo perfil. No borres los datos del sitio.');throw e;}finally{creating.delete(key);}
 },onSession:ctx=>{startup.attach(ctx);$('safe-report').onclick=()=>{if(ctx.active())void request('report').then(r=>{if(ctx.active())report({...r,localDurability:ctx.session.durability,hasPending:ctx.session.hasPending,plannerMounted:ctx.hasPlanner(),startupPhase:startup.state()});}).catch(e=>$('message').textContent=e.message);};},onPlanner:ctx=>{
 experience.workspaceReady();$('message').textContent='';mountWelcome($('welcome'),project,ctx.session.uid,localStorage,ctx.active,ctx.planner,experience.newAccount(ctx.session.uid),ctx.frame);
 const refresh=async()=>{const v=await request('workspace',{method:'status',input:{}});if(ctx.active()){statuses.set(ctx.session,v);ctx.planner.setState({});}};
 panel=subscriptionPanel(subscription,(method,input)=>request('billing',{method,input}),ctx.active,refresh);
 $('refresh-plan').onclick=()=>{void panel?.refresh();};
 const tools=document.createElement('details');tools.className='billing-simulation';tools.innerHTML='<summary>Ensayo de pagos · solo simulación</summary><p>No se cobra ni se contacta con Stripe o Firebase. El reloj de facturación es compartido por las cuentas ficticias de este servidor.</p>';for(const [action,label]of [['renew','Avanzar y renovar pago'],['fail','Simular impago'],['refund','Reembolsar período'],['dispute','Abrir disputa'],['won','Resolver disputa a favor'],['end-period','Avanzar al final del período'],['close-backend','Cerrar backend simulado'],['open-backend','Reabrir backend simulado']]){const b=document.createElement('button');b.type='button';b.className='btn secondary';b.textContent=label;b.onclick=()=>{b.disabled=true;void request('simulate',{action,sessionId:null}).then(()=>panel?.refresh()).catch(e=>$('message').textContent=e.message).finally(()=>b.disabled=false);};tools.append(b);}subscription.append(tools);startup.ready();
 }});
