import {getApp} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {connectFirebase,validateConfig} from '../../auth/firebase';
import {createWorkspaceManager} from '../../auth/workspace';
import {mountAccess} from '../../auth/experience';
import {mountPresentation} from '../presentation';
import {mountPlannerAccount} from './planner-account';

type Options = Parameters<typeof mountPlannerAccount>[2];
type Entry = { enabled: boolean; config:unknown; siteKey:string; financial:Options };
const entry = (window as Window & {ALDANTE_LIVE_PLANNER?:Entry}).ALDANTE_LIVE_PLANNER;
const accessRoot = document.getElementById('auth-view')!;
const workspaceRoot = document.getElementById('workspace')!;
const accountRoot = document.getElementById('live-account')!;
const note = document.getElementById('environment-note')!;
let access: ReturnType<typeof mountAccess> | undefined;
mountPresentation(mode => access?.select(mode));

async function start(){
  if(entry?.enabled!==true){
    access=mountAccess(accessRoot,{port:null,kind:'local'});
    note.textContent='La cuenta comercial todavía está cerrada.';
    return;
  }
  const config=validateConfig(entry.config,location.hostname);
  if(config.emulatorUrl||config.firebase.projectId!==entry.financial.projectId||
    location.origin!==entry.financial.origin||!/^6L[\w-]{20,200}$/.test(entry.siteKey)||
    !config.firebase.projectId||/(?:staging|sandbox|test|demo)/i.test(config.firebase.projectId))
    throw Error('Configuración aislada pendiente.');
  const factory=globalThis.indexedDB;
  const port=await connectFirebase(config);
  const workspace=createWorkspaceManager(workspaceRoot,config.firebase.projectId,()=>port.user,localStorage);
  let appCheck:ReturnType<typeof initializeAppCheck>|undefined;
  const getApplicationToken=async()=>{
    appCheck??=initializeAppCheck(getApp(),{provider:new ReCaptchaEnterpriseProvider(entry.siteKey),isTokenAutoRefreshEnabled:true});
    return (await getToken(appCheck,false)).token;
  };
  const stop=mountPlannerAccount(accountRoot,port,entry.financial,getApplicationToken,fetch,factory);
  Object.defineProperty(window,'fullhouseWorkspaceFor',{value:(child:Window)=>{
    const current=workspace.workspaceFor(child);
    if(!current)return null;
    return {...current,registerPlanner:(planner:Parameters<typeof current.registerPlanner>[0])=>{
      current.registerPlanner(planner);
      access?.workspaceReady();
    }};
  }});
  access=mountAccess(accessRoot,{port,kind:'local',canLogout:()=>workspace.canLogout(),onUser:user=>{
    const state=workspace.session(user);
    const visible=!!user?.emailVerified&&state!=='pending-other';
    workspaceRoot.hidden=!visible;
    accountRoot.hidden=!visible;
    document.body.classList.toggle('account-open',visible);
    note.textContent=state==='pending-other'?'Vuelve a la cuenta anterior para recuperar sus cambios.':'';
  }});
  window.addEventListener('beforeunload',event=>{if(workspace.hasUnsaved()){event.preventDefault();event.returnValue='';}});
  window.addEventListener('pagehide',event=>{if(!event.persisted)stop();});
}
void start().catch(()=>{
  workspaceRoot.hidden=true;
  accountRoot.hidden=true;
  access=mountAccess(accessRoot,{port:null,kind:'local'});
  note.textContent='No pudimos comprobar la configuración comercial.';
});
