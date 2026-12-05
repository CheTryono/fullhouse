// Commercial presentation adapter. No Planner data, persistence or public guide is changed.
import {accountStorage} from './workspace';
const leases=new WeakMap<HTMLElement,()=>void>();
export function closeWelcome(root:HTMLElement){leases.get(root)?.();leases.delete(root);}
export function welcomeKey(project:string,uid:string){if(!project||!uid)throw Error('Cuenta no comprobada.');return 'fullhouse-account-local-v1:'+encodeURIComponent(project)+':'+encodeURIComponent(uid)+':'+encodeURIComponent('fullhouse-commercial-welcome-v1');}
export function mountWelcome(root:HTMLElement,project:string,uid:string,source:Pick<Storage,'getItem'|'setItem'>,active:()=>boolean,planner:any,newAccount=false,frame?:HTMLIFrameElement){
 closeWelcome(root);
 const storage=accountStorage(source,project,uid,active),launcher=document.getElementById('commercial-guide') as HTMLButtonElement|null;
 let step=0,open=newAccount,disposed=false,stored=false,warning='',mode:'guide'|'context'='guide',topic='inicio';
 let contextHost:HTMLElement|null=null,lastModal=false;
 const originalGuide=planner.openGuide,originalHelp=planner.openHelp;
 const win=frame?.contentWindow as any,child=frame?.contentDocument,reactDOM=win?.ReactDOM;
 const small=()=>window.matchMedia('(max-width:999px)').matches;
 try{const raw=storage.getItem('fullhouse-commercial-welcome-v1');if(raw){const p=JSON.parse(raw);if(p.version===1&&Number.isInteger(p.step)&&p.step>=0&&p.step<5&&typeof p.open==='boolean'){step=p.step;open=p.open;stored=true;}}}catch{warning='No pudimos leer tus preferencias de bienvenida. Tus actividades no cambiaron.';}
 const steps=[
  ['Bienvenido a Fullhouse','Elige lo que te importa y avanza a tu ritmo. Esta guía es opcional. No crearemos contenido por ti.','Ver mis metas',()=>planner.route('metas')],
  ['Tu primera meta','Describe algo que quieras conseguir y cómo observarás tu avance. Puedes cerrar el formulario sin guardar.','Crear una meta',()=>planner.openGoal()],
  ['De la intención a la acción','Una actividad reserva un momento; una rutina reúne pasos que puedes repetir.','Crear una rutina',()=>planner.openRoutine()],
  ['Organiza tu día','Revisa tu calendario y programa una actividad cuando tú decidas.','Crear una actividad',()=>planner.openEvent()],
  ['Reconoce tus avances','Registra tus avances desde Metas o Mi día. Descarga los informes confirmados desde las opciones de guardado de la cuenta.','Ver mi progreso',()=>planner.route('progreso')]
 ] as const;
 function save(){if(!active())return;try{storage.setItem('fullhouse-commercial-welcome-v1',JSON.stringify({version:1,step,open}));warning='';}catch{warning='La preferencia no quedó guardada en este navegador. Puedes volver a abrir la guía.';}}
 function clearContext(){if(contextHost&&reactDOM)reactDOM.unmountComponentAtNode(contextHost);contextHost=null;}
 function close(persist=true){open=false;if(persist)save();render();launcher?.focus();}
 function show(context=false){if(!active()||disposed)return;if(small()&&planner.state.confirmDialog){planner.notice('Termina la confirmación que tienes abierta. Después puedes volver a consultar la guía.');return;}open=true;mode=context?'context':'guide';render();root.querySelector<HTMLElement>('h2')?.focus();}
 function button(text:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.className='btn secondary';b.textContent=text;b.onclick=()=>{if(!active()){closeWelcome(root);return;}fn();};return b;}
 function text(tag:string,value:string,cls=''){const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;}
 function render(){
  clearContext();root.replaceChildren();root.hidden=disposed||!active()||!open;root.dataset.expanded=String(!root.hidden);
  if(launcher){launcher.disabled=disposed||!active();launcher.setAttribute('aria-expanded',String(!root.hidden));launcher.setAttribute('aria-controls',root.id);}
  if(root.hidden)return;
  const card=document.createElement('section');card.className='welcome-card';card.setAttribute('aria-label','Guía de bienvenida');
  const top=document.createElement('header');top.className='welcome-top';
  top.append(text('small',mode==='context'?'AYUDA DE ESTA SECCIÓN':'Paso '+(step+1)+' de 5'));
  const tools=document.createElement('div');tools.className='welcome-tools';
  const minimize=button('−',()=>close());minimize.setAttribute('aria-label','Minimizar guía');minimize.title='Minimizar guía';
  const skip=button('Omitir',()=>close());skip.setAttribute('aria-label','Omitir por ahora');tools.append(minimize,skip);top.append(tools);
  const body=document.createElement('div');body.className='welcome-body';
  const heading=text('h2',mode==='context'?'Ayuda contextual':steps[step][0]);heading.tabIndex=-1;body.append(heading);
  const actions=document.createElement('div');actions.className='welcome-actions';actions.setAttribute('aria-label','Acciones de este paso');
  if(mode==='guide'){
   body.append(text('p',steps[step][1]));
   const perform=(fn:()=>void)=>{if(planner.canNavigate())fn();};
   actions.append(button(steps[step][2],()=>perform(steps[step][3])));
   if(step===2)actions.append(button('Programar una actividad',()=>perform(()=>planner.openEvent())));
  }else{
   contextHost=document.createElement('div');contextHost.className='welcome-context';body.append(contextHost);
   if(reactDOM&&planner.helpBody){reactDOM.render(planner.helpBody(),contextHost);for(const line of Array.from(contextHost.querySelectorAll('.help-line p')))if(line.textContent==='Tus fotografías se comprimen y permanecen en el almacenamiento de este navegador. Exporta respaldos con frecuencia.')line.textContent=(window as any).FULLHOUSE_ONBOARDING_DEMO?'Esta demostración conserva sus datos solo en memoria. Se pierden al recargar.':(window as any).FULLHOUSE_PRIVATE_BETA?.enabled===true?'El respaldo de fotografías requiere confirmación del guardado remoto. Si hay cambios pendientes, conserva tu copia local y tus exportaciones.':'Esta cuenta conserva sus datos en este navegador. Descarga tus respaldos con frecuencia.';}
   else contextHost.append(text('p','Puedes consultar esta sección desde la guía de bienvenida.'));
   if(['rutinas','horario','calendario'].includes(topic))body.append(text('p','Si una actividad ya tiene registros, Fullhouse protege esa información y puede pedirte crear una copia para preparar cambios.','field-hint'));
   actions.append(button('Volver a la guía',()=>{mode='guide';render();}));
  }
  if(warning)body.append(text('p',warning,'field-hint'));
  const footer=document.createElement('footer');footer.className='welcome-navigation';
  const previous=button('Anterior',()=>{step--;save();render();(root.querySelector<HTMLButtonElement>('#welcome-previous:not(:disabled)')||root.querySelector<HTMLButtonElement>('#welcome-next'))?.focus();}),next=button(step===4?'Terminar guía':'Continuar',()=>{if(step<4)step++;else open=false;save();render();(open?root.querySelector<HTMLButtonElement>('#welcome-next'):launcher)?.focus();});
  previous.id='welcome-previous';next.id='welcome-next';previous.disabled=mode!=='guide'||step===0;next.disabled=mode!=='guide';footer.append(previous,next);card.append(top,body,actions,footer);root.append(card);
 }
 // Reuse contextual content and existing ? entry points in this leased iframe only.
 const openGuide=()=>show();
 const openHelp=(value:string)=>{if(!active())return;topic=value;planner.setState({helpTopic:value,helpOpen:false,guideOpen:false},()=>show(true));};
 planner.openGuide=openGuide;planner.openHelp=openHelp;planner.setState({guideOpen:false,helpOpen:false});
 const embeddedStyle=child?.createElement('style');
 if(embeddedStyle){embeddedStyle.dataset.commercialLayout='true';embeddedStyle.textContent='.confirmation-backdrop{padding:12px}.confirmation-dialog{max-height:calc(100dvh - 24px);overflow-y:auto}';child!.head.append(embeddedStyle);}
 const update=()=>{if(!active()||disposed)return;const modal=!!planner.state.modal,confirming=!!planner.state.confirmDialog;if(modal||confirming){const recovery=document.getElementById('commercial-recovery') as HTMLDetailsElement|null;if(recovery)recovery.open=false;const demo=document.querySelector<HTMLDetailsElement>('.demo-toolbar details');if(demo)demo.open=false;}if(small()&&open&&(confirming||modal&&!lastModal&&mode==='guide')){open=false;render();}lastModal=modal;};
 const observer=child?new MutationObserver(update):null;observer?.observe(child!.body,{childList:true,subtree:true});
 const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();close();}};root.addEventListener('keydown',key);
 const launch=()=>show();if(launcher)launcher.onclick=launch;
 const resize=()=>{update();};window.addEventListener('resize',resize);
 const dispose=()=>{disposed=true;observer?.disconnect();window.removeEventListener('resize',resize);root.removeEventListener('keydown',key);clearContext();embeddedStyle?.remove();if(planner.openGuide===openGuide)planner.openGuide=originalGuide;if(planner.openHelp===openHelp)planner.openHelp=originalHelp;if(launcher?.onclick===launch){launcher.onclick=null;launcher.disabled=true;launcher.setAttribute('aria-expanded','false');}root.replaceChildren();root.hidden=true;};
 leases.set(root,dispose);render();update();return{dispose,existingPreference:stored};
}
