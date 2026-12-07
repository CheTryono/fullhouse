// Optional commercial tour: scoped preferences and existing Planner actions, no data edits.
import {accountStorage} from './workspace';
import {mountPlannerChrome} from './planner-chrome';
import {tourPosition,type TourRect} from './tour-position';
const leases=new WeakMap<HTMLElement,()=>void>();
export function closeWelcome(root:HTMLElement){leases.get(root)?.();leases.delete(root);}
export function welcomeKey(project:string,uid:string){if(!project||!uid)throw Error('Cuenta no comprobada.');return 'fullhouse-account-local-v1:'+encodeURIComponent(project)+':'+encodeURIComponent(uid)+':'+encodeURIComponent('fullhouse-commercial-welcome-v1');}
export function mountWelcome(root:HTMLElement,project:string,uid:string,source:Pick<Storage,'getItem'|'setItem'>,active:()=>boolean,planner:any,newAccount=false,frame?:HTMLIFrameElement){
 closeWelcome(root);if(!frame?.contentDocument||!active())return{dispose:()=>{},existingPreference:false};
 const storage=accountStorage(source,project,uid,active),child=frame.contentDocument,win=frame.contentWindow as any,reactDOM=win.ReactDOM;
 const chrome=mountPlannerChrome(planner,frame,active),panel=child.createElement('aside');panel.className='commercial-tour';panel.id='commercial-welcome';panel.setAttribute('aria-label','Guía de bienvenida');panel.setAttribute('role','region');child.body.append(panel);root.hidden=true;
 let step=0,open=newAccount,disposed=false,stored=false,warning='',mode:'guide'|'context'='guide',contextHost:HTMLElement|null=null,target:HTMLElement|null=null,raf=0;
 const originalGuide=planner.openGuide,originalHelp=planner.openHelp;
 try{const raw=storage.getItem('fullhouse-commercial-welcome-v1');if(raw){const p=JSON.parse(raw);if(p.version===1&&Number.isInteger(p.step)&&p.step>=0&&p.step<5&&typeof p.open==='boolean'){step=p.step;open=p.open;stored=true;}}}catch{warning='No pudimos leer tus preferencias de bienvenida. Tus actividades no cambiaron.';}
 const steps=[
  {page:'inicio',title:'Tu recorrido empieza aquí',text:'Metas, rutinas y tiempo para lo que importa. Puedes explorar a tu ritmo, minimizar esta guía o saltar cualquier paso.',why:'Fullhouse reúne intención, acciones y seguimiento. Tú decides qué guardar.',action:'Explorar el inicio',control:''},
  {page:'metas',title:'Una meta para orientarte',text:'Ve a Metas y utiliza Crear meta. Escribe lo que quieres conseguir y elige cómo observar tus avances.',why:'Puedes dividir una meta en submetas y registrar avances después. No es necesario crear nada para continuar.',action:'Ir a Metas',control:'Crear meta'},
  {page:'rutinas',title:'Acciones que puedes repetir',text:'Ve a Rutinas y utiliza Nueva rutina. Añade sus pasos y alternativas; después podrás programarla desde sus controles.',why:'Una rutina define qué hacer y en qué orden. Su configuración y tus registros se protegen por separado.',action:'Ir a Rutinas',control:'Nueva rutina'},
  {page:'horario',title:'Dale un lugar en tu día',text:'Ve a Horario y utiliza Añadir bloque. Elige una fecha y hora o vincula una rutina. Calendario reúne tus fechas importantes.',why:'Revisa el intervalo y guarda solo cuando estés conforme. Las actividades registradas conservan sus protecciones.',action:'Ir a Horario',control:'Añadir bloque'},
  {page:'progreso',title:'Reconoce tus avances',text:'Consulta Progreso, registra lo realizado desde Mi día o una meta y conserva tus notas. En Mi cuenta encontrarás guardado, recuperación e informes cuando estén disponibles.',why:'El tiempo planificado y las actividades registradas cuentan cosas distintas. No necesitas completar nada para terminar esta guía.',action:'Ir a Progreso',control:''}
 ];
 function save(){if(!active())return;try{storage.setItem('fullhouse-commercial-welcome-v1',JSON.stringify({version:1,step,open}));warning='';}catch{warning='La preferencia no quedó guardada. Puedes reabrir la guía.';}}
 function unhighlight(){target?.classList.remove('commercial-tour-target');target=null;}
 function clear(){if(contextHost)reactDOM?.unmountComponentAtNode(contextHost);contextHost=null;unhighlight();}
 function close(persist=true){open=false;if(persist)save();render();child.querySelector<HTMLButtonElement>('.guide-top-button')?.focus();}
 function show(context=false){if(disposed||!active())return;if(planner.state.confirmDialog){planner.notice('Termina la confirmación y vuelve a abrir la guía.');return;}open=true;mode=context?'context':'guide';render();panel.querySelector<HTMLElement>('h2')?.focus();}
 function node(tag:string,value:string,cls=''){const e=child.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;}
 function button(text:string,fn:()=>void,label?:string){const b=child.createElement('button');b.type='button';b.className='btn secondary';b.textContent=text;if(label)b.setAttribute('aria-label',label);b.onclick=()=>{if(!active()){closeWelcome(root);return;}fn();};return b;}
 function render(){clear();panel.replaceChildren();panel.hidden=!open||disposed||!active();if(panel.hidden)return;
  const top=child.createElement('header');top.className='commercial-tour-top';top.append(node('span',mode==='context'?'AYUDA CONTEXTUAL':'APRENDE A TU RITMO','guide-tag'));
  const tools=child.createElement('div');tools.className='commercial-tour-tools';tools.append(button('−',()=>close(),'Minimizar guía'),button('Omitir',()=>close(),'Omitir por ahora'));top.append(tools);
  const dots=child.createElement('div');dots.className='guide-progress';dots.setAttribute('aria-hidden','true');for(let n=0;n<5;n++)dots.append(node('span','',n<=step?'guide-dot active':'guide-dot'));
  const body=child.createElement('div');body.className='commercial-tour-body';const h=node('h2',mode==='context'?'Ayuda de esta sección':steps[step].title);h.tabIndex=-1;body.append(node('p',mode==='context'?'Consulta y vuelve a tu trabajo.':'Paso '+(step+1)+' de 5','guide-section-label'),h);
  const actions=child.createElement('div');actions.className='commercial-tour-actions';actions.setAttribute('aria-label','Acciones de este paso');
  if(mode==='guide'){body.append(node('p',steps[step].text),node('p',steps[step].why,'guide-why'));actions.append(button(steps[step].action,()=>{if(planner.canNavigate())planner.route(steps[step].page);schedule();}));}
  else{contextHost=child.createElement('div');body.append(contextHost);if(reactDOM&&planner.helpBody){reactDOM.render(planner.helpBody(),contextHost);for(const line of Array.from(contextHost.querySelectorAll('.help-line p')))if(line.textContent==='Tus fotografías se comprimen y permanecen en el almacenamiento de este navegador. Exporta respaldos con frecuencia.')line.textContent=(window as any).FULLHOUSE_ONBOARDING_DEMO?'Esta demostración conserva sus datos solo en memoria. Se pierden al recargar.':(window as any).FULLHOUSE_PRIVATE_BETA?.enabled===true?'Las fotografías requieren confirmación del guardado remoto. Conserva tus copias mientras haya cambios pendientes.':'Los datos de esta cuenta se conservan en este navegador. Descarga respaldos con frecuencia.';}actions.append(button('Volver a la guía',()=>{mode='guide';render();}));}
  if(warning)body.append(node('p',warning,'caption'));
  const footer=child.createElement('footer');footer.className='commercial-tour-navigation';const prev=button('Anterior',()=>{step--;save();render();panel.querySelector<HTMLButtonElement>(step===0?'#welcome-next':'#welcome-previous')?.focus();}),next=button(step===4?'Terminar guía':'Continuar',()=>{if(step<4)step++;else open=false;save();render();if(open)panel.querySelector<HTMLButtonElement>('#welcome-next')?.focus();else child.querySelector<HTMLButtonElement>('.guide-top-button')?.focus();});prev.id='welcome-previous';next.id='welcome-next';prev.disabled=step===0||mode==='context';next.disabled=mode==='context';footer.append(prev,next);panel.append(top,dots,body,actions,footer);place();
 }
 function visible(e:HTMLElement){const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<win.innerHeight&&r.right>0&&r.left<win.innerWidth;}
 function rect(e:HTMLElement):TourRect{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};}
 function place(){if(disposed||!open||!active())return;if(planner.state.confirmDialog||document.querySelector('dialog[open]')){open=false;render();return;}
  unhighlight();const spec=steps[step],candidates=mode==='guide'&&planner.state.page===spec.page&&spec.control?Array.from(child.querySelectorAll<HTMLElement>('.heading-row button')).filter(e=>e.textContent?.trim()===spec.control):Array.from(child.querySelectorAll<HTMLElement>('[data-guide-nav="'+spec.page+'"]'));target=candidates.find(visible)||null;if(target)target.classList.add('commercial-tour-target');
  const obstacles=Array.from(child.querySelectorAll<HTMLElement>('.sidebar,.modal,.confirmation-dialog,.calendar-inspector,.friendly-menu,.heading-row button')).filter(visible).map(rect);if(target)obstacles.push(rect(target));
  const head=child.querySelector<HTMLElement>('.topbar'),nav=child.querySelector<HTMLElement>('.mobile-nav');const top=Math.max(12,(head?.getBoundingClientRect().bottom||76)+8),bottom=nav&&visible(nav)?win.innerHeight-nav.getBoundingClientRect().top+12:12;
  panel.style.width='';let bounds=panel.getBoundingClientRect(),position=tourPosition(win.innerWidth,win.innerHeight,{width:bounds.width,height:bounds.height},obstacles,Math.min(top,100),bottom);if(!position&&win.innerWidth>=1000){panel.style.width='300px';bounds=panel.getBoundingClientRect();position=tourPosition(win.innerWidth,win.innerHeight,{width:bounds.width,height:bounds.height},obstacles,Math.min(top,100),bottom);}
  if(!position){open=false;render();planner.notice('Minimizamos la guía para dejar libres los controles. Puedes reabrirla desde el botón de ayuda.');return;}
  panel.style.left=position.x+'px';panel.style.top=position.y+'px';panel.dataset.target=target?.textContent?.trim()||'';
 }
 function schedule(){if(raf||disposed)return;raf=win.requestAnimationFrame(()=>{raf=0;place();});}
 const openGuide=()=>show(),openHelp=(topic:string)=>{if(active())planner.setState({helpTopic:topic,helpOpen:false,guideOpen:false},()=>show(true));};planner.openGuide=openGuide;planner.openHelp=openHelp;planner.setState({guideOpen:false,helpOpen:false});
 const observer=new MutationObserver(schedule);observer.observe(child.body,{childList:true,subtree:true});child.addEventListener('scroll',schedule,true);win.addEventListener('resize',schedule);win.visualViewport?.addEventListener('resize',schedule);
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};panel.addEventListener('keydown',key);
 const launcher=document.getElementById('commercial-guide') as HTMLButtonElement|null;if(launcher){launcher.disabled=false;launcher.onclick=openGuide;}
 function dispose(){if(disposed)return;disposed=true;observer.disconnect();if(raf)win.cancelAnimationFrame(raf);child.removeEventListener('scroll',schedule,true);win.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('resize',schedule);clear();panel.remove();chrome.dispose();if(planner.openGuide===openGuide)planner.openGuide=originalGuide;if(planner.openHelp===openHelp)planner.openHelp=originalHelp;if(launcher?.onclick===openGuide){launcher.onclick=null;launcher.disabled=true;}root.hidden=true;}
 leases.set(root,dispose);render();return{dispose,existingPreference:stored};
}
