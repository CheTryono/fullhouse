import type {RemoteSession} from '../remote-client/session';
interface Context {session:RemoteSession;active:()=>boolean;hasPlanner:()=>boolean}
// Only the downloadable demo. A verified data receipt is not proof that its UI loaded.
export function subscriptionStartup(workspace:HTMLElement,reopen:()=>void,opening:()=>boolean){
 const box=document.createElement('section'),title=document.createElement('strong'),text=document.createElement('p'),retry=document.createElement('button'),diagnostic=document.createElement('button');
 box.id='subscription-startup';box.className='billing-startup';box.hidden=true;box.setAttribute('role','status');box.setAttribute('aria-live','polite');
 retry.type=diagnostic.type='button';retry.className=diagnostic.className='btn secondary';retry.textContent='Reintentar apertura';diagnostic.textContent='Descargar diagnóstico de acceso';box.append(title,text,retry,diagnostic);document.getElementById('account-summary')!.after(box);
 const summary=document.getElementById('sync-summary')!,message=document.getElementById('message')!;
 let valid=()=>false,context:Context|null=null,frame:HTMLIFrameElement|null=null,phase='signed-out',failure:{code:string;area:string}|null=null,epoch=0,off=()=>{},timer:ReturnType<typeof setTimeout>|undefined;
 const observer=new MutationObserver(watchFrame);
 function cancel(){clearTimeout(timer);off();off=()=>{};observer.disconnect();frame?.removeEventListener('load',loaded);frame=null;}
 function show(next:string,detail:string,failed=false){if(!valid())return;phase=next;box.hidden=false;box.dataset.phase=next;box.setAttribute('aria-busy',String(!failed));title.textContent=failed?'Tu espacio necesita atención':'Preparando tu espacio';text.textContent=detail;retry.hidden=!failed;retry.disabled=false;summary.hidden=true;}
 function waiting(detail:string){show('opening',detail);message.textContent='';clearTimeout(timer);const e=epoch;timer=setTimeout(()=>{if(e===epoch&&valid()&&phase!=='ready')show('waiting','La apertura está tardando. No borres los datos del sitio. Puedes reintentar; tus copias anteriores se conservan.',true);},10000);}
 function fail(detail:string,reason?:{code:string;area:string}){failure=reason||{code:'unavailable',area:'planner'};clearTimeout(timer);show('error',detail,true);}
 function ready(){if(!valid())return;cancel();phase='ready';box.hidden=true;summary.hidden=false;message.textContent='';}
 function loaded(){if(!valid()||phase==='ready')return;if(context?.hasPlanner()&&document.body.classList.contains('workspace-open'))ready();else fail('No se pudo cargar el Planner. Comprueba que extrajiste todo el ZIP. Puedes reintentar la carga sin borrar tus copias ni cerrar el servidor.');}
 function watchFrame(){if(!valid()||phase==='ready')return;const next=workspace.querySelector<HTMLIFrameElement>('iframe.planner-frame:not([hidden])');if(!next||next===frame)return;frame?.removeEventListener('load',loaded);frame=next;frame.addEventListener('load',loaded);}
 retry.onclick=()=>{if(!valid())return;retry.disabled=true;if(opening()){waiting('La apertura anterior todavía está en curso. Cierra otras pestañas de la demostración si bloquean el almacén; no abrimos otra copia en paralelo.');return;}
  if(context?.active()){
   if(context.hasPlanner()){
    const recovery=document.getElementById('commercial-recovery') as HTMLDetailsElement|null;if(recovery)recovery.open=true;
    fail('El Planner ya inició parcialmente. Conserva o exporta lo pendiente desde Guardado y recuperación antes de recargar. No sustituimos su trabajo.');return;
   }
   if(context.session.busy){waiting('La apertura anterior todavía está en curso. Espera o cierra otras pestañas de esta demostración; no se inicia una segunda apertura.');return;}
   waiting('Volviendo a comprobar las copias y el Planner…');
   if(context.session.ready&&frame?.isConnected&&!frame.hidden&&frame.parentElement===workspace){frame.src='/planner.html';return;}
   const c=context,e=epoch;void c.session.open().then(()=>{if(e===epoch&&c.active()&&!c.session.ready)fail('No pudimos comprobar las copias y el servidor. Conserva tus descargas y reintenta en este mismo perfil.');}).catch(()=>{if(e===epoch&&c.active())fail('La apertura no se pudo completar. Conserva o exporta lo pendiente desde Guardado y recuperación.');});return;
  }
  waiting('Volviendo a abrir las copias de esta cuenta…');reopen();
 };
 diagnostic.onclick=()=>{if(!valid())return;const value={format:'fullhouse-demo-access-diagnostic',version:1,realServices:false,phase,failure,sessionPhase:context?.session.phase||null,hasPending:context?.session.hasPending??false,authenticated:true,remoteReady:context?.session.ready??false,plannerMounted:context?.hasPlanner()??false,workspaceVisible:document.body.classList.contains('workspace-open'),secureContext:window.isSecureContext,indexedDBAvailable:(()=>{try{return typeof indexedDB?.open==='function';}catch{return false;}})()};const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='fullhouse-demo-acceso.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
 return{
  account(active:(()=>boolean)|null){epoch++;cancel();failure=null;context=null;valid=active||(()=>false);if(!active){phase='signed-out';box.hidden=true;summary.hidden=false;return;}waiting('Abriendo las copias de esta cuenta en el navegador…');},
  failed:fail,
  attach(c:Context){if(!valid()||!c.active())return;off();context=c;waiting('Copias locales abiertas. Comprobando los datos y cargando el Planner…');observer.observe(workspace,{childList:true});watchFrame();if(c.hasPlanner()&&document.body.classList.contains('workspace-open')){ready();return;}off=c.session.onChange(()=>{if(!valid()||!c.active()||phase==='ready')return;if(!c.session.ready&&['error','conflict'].includes(c.session.phase))fail('No pudimos abrir el espacio con seguridad. Consulta Guardado y recuperación; las copias pendientes se conservan.');});},
  ready,
  state:()=>phase
 };
}
