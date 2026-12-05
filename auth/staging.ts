import {connectFirebase,validateConfig} from './firebase';
import {createWorkspaceManager} from './workspace';
import {mountAccess} from './experience';
import {mountWelcome} from './welcome';
import {mountPresentation} from '../commercial/presentation';
const root=document.getElementById('auth-view')!,workspaceRoot=document.getElementById('workspace')!,welcomeRoot=document.getElementById('welcome')!;
let priorUid:string|null=null,guideContext:{uid:string;planner:any;active:()=>boolean;frame:HTMLIFrameElement}|null=null;
root.textContent='Preparando tu acceso…';root.setAttribute('aria-busy','true');
let workspace:ReturnType<typeof createWorkspaceManager>|null=null,welcome:ReturnType<typeof mountWelcome>|null=null;
mountPresentation(mode=>access?.select(mode));let access:ReturnType<typeof mountAccess>|undefined;
window.addEventListener('beforeunload',event=>{if(workspace?.hasUnsaved()){event.preventDefault();event.returnValue='';}});
(async()=>{try{
 const config=validateConfig((window as any).FULLHOUSE_AUTH_CONFIG,location.hostname),port=await connectFirebase(config);
 workspace=createWorkspaceManager(workspaceRoot,config.firebase.projectId!,()=>port.user,localStorage);
 (window as any).fullhouseWorkspaceFor=(child:Window)=>{const value=workspace!.workspaceFor(child);if(!value)return null;return{...value,registerPlanner:(planner:any)=>{value.registerPlanner(planner);access?.workspaceReady();if(port.user?.emailVerified){welcome?.dispose();guideContext={uid:port.user.uid,planner,frame:child.frameElement as HTMLIFrameElement,active:()=>port.user?.emailVerified===true&&workspace!.workspaceFor(child)!==null};welcome=mountWelcome(welcomeRoot,config.firebase.projectId!,port.user.uid,localStorage,guideContext.active,planner,access?.newAccount(port.user.uid)===true,guideContext.frame);}}};};
 access=mountAccess(root,{port,kind:'local',canLogout:()=>workspace!.canLogout(),onUser:user=>{if(priorUid!==user?.uid){welcome?.dispose();priorUid=user?.uid||null;}const state=workspace!.session(user);if(state==='recovered'&&user?.emailVerified&&guideContext?.uid===user.uid&&guideContext.active())welcome=mountWelcome(welcomeRoot,config.firebase.projectId!,user.uid,localStorage,guideContext.active,guideContext.planner,access?.newAccount(user.uid)===true,guideContext.frame);workspaceRoot.hidden=!user?.emailVerified||state==='pending-other';document.body.classList.toggle('account-open',!!user?.emailVerified);const note=document.getElementById('account-note')!;note.textContent=state==='pending-other'?'Tu otra cuenta tiene cambios sin terminar. Mantén esta pestaña abierta y vuelve a esa cuenta para recuperarlos.':user?.emailVerified?'Tus datos de esta cuenta se guardan en este navegador. La sincronización remota está cerrada.':'';}});
 if(config.emulatorUrl)document.getElementById('environment-note')!.textContent='Emulador local · Cuentas ficticias, sin entrega de correos reales.';
 }catch{access=mountAccess(root,{port:null,kind:'local'});document.getElementById('environment-note')!.textContent='Acceso sin configurar. No se han abierto datos locales.';}
})();
