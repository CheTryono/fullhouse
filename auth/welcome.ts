// Optional UI preferences only: never evidence that an account itself is new.
import {accountStorage} from './workspace';
const leases=new WeakMap<HTMLElement,()=>void>();
let presentationOwner:symbol|null=null;
function plannerPresentation(frame:HTMLIFrameElement|undefined,active:()=>boolean){
 if(!frame?.contentDocument)return()=>{};
 const owner=Symbol(),doc=frame.contentDocument;presentationOwner=owner;
 const update=()=>{if(presentationOwner===owner)document.body.classList.toggle('planner-interaction',active()&&!!doc.querySelector('.modal-backdrop,.confirmation-backdrop'));};
 const observer=new MutationObserver(update);observer.observe(doc.body,{childList:true,subtree:true});update();
 return()=>{observer.disconnect();if(presentationOwner===owner){presentationOwner=null;document.body.classList.remove('planner-interaction');}};
}
export function closeWelcome(root:HTMLElement){leases.get(root)?.();leases.delete(root);}
export function welcomeKey(project:string,uid:string){if(!project||!uid)throw Error('Cuenta no comprobada.');return 'fullhouse-account-local-v1:'+encodeURIComponent(project)+':'+encodeURIComponent(uid)+':'+encodeURIComponent('fullhouse-commercial-welcome-v1');}
export function mountWelcome(root:HTMLElement,project:string,uid:string,source:Pick<Storage,'getItem'|'setItem'>,active:()=>boolean,planner:any,newAccount=false,frame?:HTMLIFrameElement){
 leases.get(root)?.();const storage=accountStorage(source,project,uid,active);let step=0,open=newAccount,disposed=false,stored=false,warning='';
 try{const raw=storage.getItem('fullhouse-commercial-welcome-v1');if(raw){const p=JSON.parse(raw);if(p.version===1&&Number.isInteger(p.step)&&p.step>=0&&p.step<5&&typeof p.open==='boolean'){step=p.step;open=p.open;stored=true;}}}catch{warning='No pudimos leer tus preferencias de bienvenida. Tus actividades no cambiaron.';}
 // Suppress the legacy automatic tutorial only in this account's embedded Planner.
 planner.setState({guideOpen:false});
 const steps=[['Bienvenido a Fullhouse','Elige lo que te importa y avanza a tu ritmo. Esta guía es opcional. No crearemos contenido por ti.','Ver mis metas',()=>planner.route('metas')],['Tu primera meta','Describe algo que quieras conseguir y cómo observarás tu avance. Puedes cerrar el formulario sin guardar.','Crear una meta',()=>planner.openGoal()],['De la intención a la acción','Una actividad reserva un momento; una rutina reúne pasos que puedes repetir.','Crear una rutina',()=>planner.openRoutine()],['Organiza tu día','Revisa tu calendario y programa una actividad cuando tú decidas.','Crear una actividad',()=>planner.openEvent()],['Reconoce tus avances','Registra tus avances desde Metas o Mi día. Los informes confirmados se descargan desde el panel de la cuenta.','Ver mi progreso',()=>planner.route('progreso')]] as const;
 function save(){if(!active())return;try{storage.setItem('fullhouse-commercial-welcome-v1',JSON.stringify({version:1,step,open}));warning='';}catch{warning='La preferencia no quedó guardada en este navegador. Puedes volver a abrir la guía.';}}
 function button(text:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.className='btn secondary';b.textContent=text;b.onclick=()=>{if(!active()){root.replaceChildren();return;}fn();};return b;}
 function render(){root.replaceChildren();root.hidden=disposed||!active();if(root.hidden)return;const help=button('Guía de bienvenida',()=>{open=true;render();});root.append(help);if(!open)return;const card=document.createElement('section');card.className='welcome-card';card.setAttribute('aria-label','Guía de bienvenida');const h=document.createElement('h2'),p=document.createElement('p'),count=document.createElement('small');h.textContent=steps[step][0];p.textContent=steps[step][1];count.textContent='Paso '+(step+1)+' de 5';card.append(count,h,p,button(steps[step][2],()=>{if(!planner.canNavigate())return;steps[step][3]();}));if(step===2)card.append(button('Programar una actividad',()=>{if(planner.canNavigate())planner.openEvent();}));if(step>0)card.append(button('Anterior',()=>{step--;save();render();}));card.append(button(step===4?'Terminar guía':'Continuar',()=>{if(step<4)step++;else open=false;save();render();}),button('Omitir por ahora',()=>{open=false;save();render();}));if(warning){const w=document.createElement('p');w.setAttribute('role','status');w.textContent=warning;card.append(w);}root.append(card);}
 const stopPresentation=plannerPresentation(frame,active);
 const dispose=()=>{stopPresentation();disposed=true;root.replaceChildren();root.hidden=true;};leases.set(root,dispose);render();return{dispose,existingPreference:stored};
}
