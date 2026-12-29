import {validateConfig} from '../../auth/firebase';
import {createWorkspaceManager} from '../../auth/workspace';
import {googleSession} from './google-session';
import {pairedSession} from './paired-session';
import {mountPlannerAccount} from './planner-account';

type Financial=Parameters<typeof mountPlannerAccount>[2];
export interface PairedPlannerConfig {
  config:unknown;
  siteKey:string;
  data:{config:unknown;siteKey:string;linkEndpoint:string};
  financial:Financial;
}

export async function startPairedPlanner(entry:PairedPlannerConfig,access:HTMLElement,root:HTMLElement,account:HTMLElement){
  const financeConfig=validateConfig(entry.config,location.hostname);
  const dataConfig=validateConfig(entry.data.config,location.hostname);
  const fin=financeConfig.firebase.projectId??'',data=dataConfig.firebase.projectId??'';
  const production=(project:string)=>/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project)&&
    !/(?:staging|sandbox|test|demo|fullhouse)/i.test(project);
  if(location.origin!==entry.financial.origin||financeConfig.emulatorUrl||dataConfig.emulatorUrl||
     !production(fin)||!production(data)||fin===data||fin!==entry.financial.projectId||
     financeConfig.firebase.appId?.split(':')[1]===dataConfig.firebase.appId?.split(':')[1]||
     ![entry.siteKey,entry.data.siteKey].every(key=>/^6L[\w-]{20,200}$/.test(key))||entry.siteKey===entry.data.siteKey||
     entry.financial.endpoint!=='https://us-central1-'+fin+'.cloudfunctions.net/aldanteBillingLiveV1'||
     entry.data.linkEndpoint!=='https://us-central1-'+data+'.cloudfunctions.net/aldanteEntitlementReceiverV1/identity')
    throw Error('Los proyectos comerciales no están verificados.');
  const [finance,workspaceAuth]=await Promise.all([googleSession(financeConfig.firebase,entry.siteKey,'finance'),
    googleSession(dataConfig.firebase,entry.data.siteKey,'data')]);
  const link=pairedSession(finance,workspaceAuth,{finance:entry.financial.endpoint+'/identity',data:entry.data.linkEndpoint});
  const workspace=createWorkspaceManager(root,data,()=>link.confirmed()?workspaceAuth.user:null,localStorage);
  Object.defineProperty(window,'fullhouseWorkspaceFor',{value:(child:Window)=>workspace.workspaceFor(child)});
  const title=document.createElement('h2');
  title.textContent='Tu cuenta de Aldante';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  status.textContent='Inicia sesión con Google y usa esa misma cuenta al abrir tu espacio.';
  const controls=document.createElement('div');
  access.replaceChildren(title,status,controls);
  let disposeAccount:(()=>void)|undefined;
  let busy=false;
  let observed=false;
  let watchedPair='';
  let blocked=false;
  function render(){
    const active=!blocked&&link.confirmed();
    const phase=workspace.session(active?workspaceAuth.user:null);
    const visible=active&&phase!=='pending-other';
    root.hidden=account.hidden=!visible;
    document.body.classList.toggle('account-open',visible);
    if(visible&&!disposeAccount){
      disposeAccount=mountPlannerAccount(account,finance,entry.financial,finance.check,fetch,indexedDB);
    }else if(!visible&&disposeAccount){
      disposeAccount();disposeAccount=undefined;
    }
    if(phase==='pending-other')status.textContent='Vuelve a la cuenta anterior para recuperar sus cambios.';
  }
  function button(label:string,job:()=>Promise<void>){
    const control=document.createElement('button');
    control.className='btn secondary';
    control.type='button';
    control.textContent=label;
    control.onclick=async()=>{
      if(busy)return;
      busy=true;
      const buttons=Array.from(controls.querySelectorAll('button'));
      buttons.forEach(item=>{item.disabled=true;});
      try{await job();}
      catch{status.textContent='No se confirmó la operación. Revisa las cuentas e inténtalo de nuevo.';}
      finally{busy=false;buttons.forEach(item=>{item.disabled=false;});render();}
    };
    controls.append(control);
  }
  button('Confirmar acceso a Mi cuenta',async()=>{
    if(!workspace.canLogout())return;
    link.invalidate();
    render();
    await finance.authenticate();
    status.textContent='Continúa con la misma cuenta de Google en el acceso al Planner.';
  });
  button('Confirmar acceso al Planner',async()=>{
    if(!workspace.canLogout())return;
    link.invalidate();
    render();
    await workspaceAuth.authenticate();
    await confirmLink();
  });
  async function confirmLink(){
    try{await link.reconcile('status');}
    catch{await link.reconcile('link');}
    blocked=false;
    status.textContent='Tus dos accesos están confirmados.';
  }
  button('Comprobar o recuperar vínculo',async()=>{if(workspace.canLogout())await confirmLink();});
  button('Desvincular accesos',async()=>{
    if(!workspace.canLogout()||!confirm('¿Desvincular ambos accesos? Tus datos y recibos se conservan.'))return;
    blocked=true;
    await link.reconcile('revoke');
    await link.signOut();
    status.textContent='Los accesos quedaron desvinculados.';
  });
  button('Cerrar sesión',async()=>{
    if(!workspace.canLogout())return;
    blocked=true;
    await link.signOut();
    status.textContent='Sesiones cerradas.';
  });
  function changed(){
    const next=JSON.stringify([finance.user?.uid,workspaceAuth.user?.uid,finance.user?.emailVerified,workspaceAuth.user?.emailVerified]);
    if(next===watchedPair)return;
    watchedPair=next;
    link.invalidate();
    render();
    if(!observed&&!busy&&!blocked&&finance.user?.emailVerified&&workspaceAuth.user?.emailVerified){
      observed=true;
      void link.reconcile('status').then(()=>{
        status.textContent='Tus dos accesos están confirmados.';
        render();
      },()=>{status.textContent='Comprueba el vínculo para recuperar tu espacio.';});
    }
  }
  const stopFinance=finance.watch(changed,()=>{link.invalidate();render();});
  const stopData=workspaceAuth.watch(changed,()=>{link.invalidate();render();});
  window.addEventListener('beforeunload',event=>{if(workspace.hasUnsaved()){event.preventDefault();event.returnValue='';}});
  window.addEventListener('pagehide',event=>{
    if(!event.persisted){link.invalidate();stopFinance();stopData();disposeAccount?.();}
  });
}
