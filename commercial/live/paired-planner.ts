import {initializeApp} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {getAuth,GoogleAuthProvider,signInWithPopup} from 'firebase/auth';
import {mountAccess} from '../../auth/experience';
import {connectFirebase,validateConfig,type AuthPort} from '../../auth/firebase';
import {startPlannerWorkspace} from '../../remote-client/planner-workspace';
import {commercialWorkspace} from '../../remote-client/staging';
import type {RemoteSession} from '../../remote-client/session';
import {googleSession} from './google-session';
import {pairedSession} from './paired-session';
import {mountPlannerAccount} from './planner-account';

type Financial=Parameters<typeof mountPlannerAccount>[2];
export interface PairedPlannerConfig {
  identityAuthority?:'data-v1';
  config:unknown;
  siteKey:string;
  buildId:string;
  data:{config:unknown;siteKey:string;linkEndpoint:string;storageEndpoint?:string};
  financial:Financial;
}

export async function startPairedPlanner(entry:PairedPlannerConfig,access:HTMLElement,root:HTMLElement,account:HTMLElement){
  if(entry.identityAuthority==='data-v1')return startUnifiedPlanner(entry,access,root,account);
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
  const storagePort={
    get user(){return workspaceAuth.user;},
    watch:workspaceAuth.watch,
    async login(){throw Error('Usa el acceso con Google.');},
    logout:async()=>link.signOut()
  };
  const workspace=plannerWorkspace({data,entry,storagePort,check:workspaceAuth.check});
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
    const dataVisible=!!storagePort.user?.emailVerified;
    const visible=active&&dataVisible;
    root.hidden=!dataVisible;
    document.getElementById('beta-tools')!.hidden=!dataVisible;
    account.hidden=!visible;
    document.body.classList.toggle('account-open',dataVisible);
    if(visible&&!disposeAccount){
      disposeAccount=mountPlannerAccount(account,finance,entry.financial,finance.check,fetch,indexedDB);
    }else if(!visible&&disposeAccount){
      disposeAccount();disposeAccount=undefined;
    }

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
    link.invalidate();
    render();
    await finance.authenticate();
    status.textContent='Continúa con la misma cuenta de Google en el acceso al Planner.';
  });
  button('Confirmar acceso al Planner',async()=>{
    link.invalidate();
    render();
    await workspaceAuth.authenticate();
    if(finance.user)await confirmLink();
  });
  async function confirmLink(){
    try{await link.reconcile('status');}
    catch{await link.reconcile('link');}
    blocked=false;
    status.textContent='Tus dos accesos están confirmados.';
  }
  button('Comprobar o recuperar vínculo',confirmLink);
  button('Desvincular accesos',async()=>{
    if(!confirm('¿Desvincular ambos accesos? Tus datos y recibos se conservan.'))return;
    blocked=true;
    await link.reconcile('revoke');
    status.textContent='El vínculo se retiró. Puedes conservar el acceso a tus datos.';
  });
  button('Cerrar sesión',async()=>{
    await workspace.closeAccount(async()=>{blocked=true;await storagePort.logout();status.textContent='Sesiones cerradas.';});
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
  window.addEventListener('pagehide',event=>{
    if(!event.persisted){link.invalidate();stopFinance();stopData();disposeAccount?.();}
  });
}

function plannerWorkspace({data,entry,storagePort,check}:{data:string;entry:PairedPlannerConfig;
 storagePort:Pick<AuthPort,'user'|'watch'|'logout'|'login'>;check:()=>Promise<string>}){
  type API=NonNullable<Awaited<ReturnType<typeof commercialWorkspace>>['beta']>;
  const views=new WeakMap<RemoteSession,{api:API;premium:boolean;preferences:Awaited<ReturnType<typeof commercialWorkspace>>['preferences']}>();
  return startPlannerWorkspace(Promise.resolve(storagePort),{
    authManaged:true,commercial:true,connected:true,refreshConfirmed:true,buildId:entry.buildId,
    preferences:session=>views.get(session)!.preferences,
    create:async(uid,current)=>{
      const remote=await commercialWorkspace(data,uid,current,check,indexedDB,undefined,entry.data.storageEndpoint);
      const api=remote.beta!;
      const view={api,premium:false,preferences:remote.preferences};
      views.set(remote.session,view);
      void api.status().then(state=>{view.premium=state.tier==='premium';}).catch(()=>{});
      return remote;
    },
    images:s=>views.get(s)?.premium===true,
    authorizeImages:async s=>{
      const view=views.get(s);
      if(!view)return false;
      try{
        const state=await view.api.status();
        view.premium=state.tier==='premium'&&state.writesEnabled===true;
        return view.premium;
      }catch{view.premium=false;return false;}
    },
    summary:()=> 'Tus fotos anteriores y revisiones se conservan.',
    history:(s,before)=>views.get(s)!.api.history(before)
  });
}

async function startUnifiedPlanner(entry:PairedPlannerConfig,access:HTMLElement,root:HTMLElement,account:HTMLElement){
  const config=validateConfig(entry.data.config,location.hostname);
  const data=config.firebase.projectId;
  if(config.emulatorUrl||data!=='aldante-data'||!/^1:540357680294:web:[a-f0-9]+$/.test(config.firebase.appId??'')||
     !/^6L[\w-]{20,200}$/.test(entry.data.siteKey)||location.origin!==entry.financial.origin||
     entry.financial.projectId!=='aldante-finance')throw Error('La autoridad de Datos no está verificada.');
  const app=initializeApp(config.firebase,'aldante-commercial-unified');
  const port=await connectFirebase(config,false,app);
  let appCheck:ReturnType<typeof initializeAppCheck>|undefined;
  const check=async()=>{
    appCheck??=initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(entry.data.siteKey),isTokenAutoRefreshEnabled:true});
    return (await getToken(appCheck,false)).token;
  };
  // The workspace and the account panel share the verified Data UID.
  const actions=new URLSearchParams(location.search);
  let actionActive=actions.has('mode')&&actions.has('oobCode');
  const storagePort={
    get user(){return actionActive?null:port.user;},
    watch(listener:Parameters<typeof port.watch>[0],error:Parameters<typeof port.watch>[1]){
      return port.watch(user=>listener(actionActive?null:user),error);
    },
    login:port.login,logout:port.logout
  };
  let disposeAccount:(()=>void)|undefined;
  const workspace=plannerWorkspace({data,entry,storagePort,check});
  function render(user:typeof port.user){
    const visible=!actionActive&&user?.emailVerified===true;
    root.hidden=!visible;
    account.hidden=!visible;
    document.getElementById('beta-tools')!.hidden=!visible;
    document.body.classList.toggle('account-open',visible);
    if(visible&&!disposeAccount)disposeAccount=mountPlannerAccount(account,port,entry.financial,check,fetch,indexedDB);
    if(!visible&&disposeAccount){disposeAccount();disposeAccount=undefined;}
  }
  const experience=mountAccess(access,{port,kind:'remote',onUser:render,externalLogout:true,
    google:async()=>{await signInWithPopup(getAuth(app),new GoogleAuthProvider());},
    onActionEnd:()=>{actionActive=false;render(port.user);void port.refresh().catch(()=>{});}
  });
  const logout=access.querySelector<HTMLButtonElement>('#logout');
  if(logout)logout.onclick=()=>{
    void workspace.closeAccount(port.logout).catch(error=>{
      const feedback=access.querySelector('.access-feedback');
      if(feedback)feedback.textContent=error instanceof Error?error.message:'No se pudo cerrar la sesión.';
    });
  };
  window.addEventListener('pagehide',event=>{if(!event.persisted){experience.dispose();disposeAccount?.();}});
}
