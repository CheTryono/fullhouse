import {operationJournal} from './operation-journal';
import type {AuthPort} from '../../auth/firebase';
import {mountLiveAccount,type LiveAccountView} from './account';

type LiveOptions = {origin:string; projectId:string; endpoint:string; legalHash:string; legalURL:string};

function externalURL(value:string,hostname:string):string{
  const url=new URL(value);
  if(url.protocol!=='https:'||url.host!==hostname||url.username||url.password)throw Error('Enlace no verificable.');
  return url.href;
}

// For an explicitly reviewed Live Planner entry only. Neither the historical
// Planner nor the standalone closed account build supplies these options.
export function mountPlannerAccount(root:HTMLElement,port:AuthPort,options:LiveOptions,
  appCheck:()=>Promise<string>,fetcher:typeof fetch=fetch,factory?:IDBFactory){
  if(location.origin!==options.origin||!(/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/).test(options.projectId)||
    /(?:staging|sandbox|test|demo)/i.test(options.projectId)||
    options.endpoint!=='https://us-central1-'+options.projectId+'.cloudfunctions.net/aldanteBillingLiveV1'||
    !/^[a-f0-9]{64}$/.test(options.legalHash)||new URL(options.legalURL,location.origin).origin!==location.origin)
    throw Error('La cuenta comercial sigue cerrada.');

  let dispose=()=>{};
  function clear(){dispose();root.replaceChildren();}
  const stop=port.watch(user=>{
    clear();
    if(!user?.emailVerified)return;
    const calls=new AbortController();
    const current=()=>!calls.signal.aborted&&port.user===user&&user.emailVerified;
    const call=async<T>(action:string,body:Record<string,unknown>={}):Promise<T>=>{
      if(!current())throw Error('La sesión cambió.');
      const [token,check]=await Promise.all([user.getIdToken(),appCheck()]);
      if(!current()||!token||!check)throw Error('La sesión cambió.');
      const response=await fetcher(options.endpoint,{method:'POST',redirect:'error',cache:'no-store',
        signal:calls.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,'X-Firebase-AppCheck':check},
        body:JSON.stringify({...body,action})});
      if(!response.ok)throw Error('No se confirmó el resultado.');
      const json=await response.json();
      if(!current()||!json||typeof json.result!=='object'||!json.result)throw Error('Resultado no verificable.');
      return json.result as T;
    };
    const unmount=mountLiveAccount(root,()=>call<LiveAccountView>('reconcile'),current);
    const price=document.createElement('p');
    price.textContent='Precio propuesto de Premium: $99 MXN al mes, impuestos incluidos.';
    const terms=document.createElement('a');
    terms.href=options.legalURL;
    terms.textContent='Consultar condiciones vigentes';
    const consent=document.createElement('label');
    const check=document.createElement('input');
    check.type='checkbox';
    consent.append(check,document.createTextNode(' Acepto las condiciones vigentes para contratar.'));
    const feedback=document.createElement('p');
    feedback.setAttribute('role','status');
    const buttons:HTMLButtonElement[]=[];
    let journal:ReturnType<typeof operationJournal>|undefined;
    try{journal=operationJournal(factory??globalThis.indexedDB,options.projectId,user.uid);}catch{/* Fail closed before a write. */}
    const actionButton=(label:string,name:'checkout'|'portal'|'cancel-renewal',host?:string)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      buttons.push(button);
      root.append(button);
      button.onclick=async()=>{
        if(!current())return;
        if(name==='checkout'&&!check.checked){feedback.textContent='Revisa y acepta las condiciones antes de contratar.';return;}
        if(name==='cancel-renewal'&&!confirm('¿Cancelar la próxima renovación? Conservas Premium durante el período pagado.'))return;
        let id:string|undefined;
        buttons.forEach(control=>{control.disabled=true;});
        feedback.textContent='Comprobando el resultado.';
        try{
          if(!journal)throw Error('Registro financiero no disponible.');
          id=await journal.acquire(name,name==='checkout'?options.legalHash:null);
          if(!current())return;
          const data=await call<{url?:string;status?:string;renews?:boolean}>(name,{id,
            ...(name==='checkout'?{accepted:true,legalHash:options.legalHash}:name==='cancel-renewal'?{accepted:true}:{})});
          if(!current())return;
          if(name==='checkout'&&['expired-unpaid','subscription-ended','completed-paid'].includes(data.status??'')){
            await journal.resolve(name,id);
            if(current())feedback.textContent='Resultado confirmado. Comprueba tu plan antes de iniciar otra operación.';
          }else if(host){
            const target=externalURL(data.url??'',host);
            if(name==='portal')await journal.resolve(name,id);
            if(current())location.assign(target);
          }else{
            if(data.renews!==false)throw Error('Cancelación sin confirmar.');
            await journal.resolve(name,id);
            if(current())feedback.textContent='Renovación cancelada. Comprueba tu plan para ver la vigencia.';
          }
        }catch{
          if(current())feedback.textContent=id?'El resultado requiere revisión. Conserva la referencia '+id+' y comprueba tu plan antes de volver a actuar.':
            'No se pudo proteger el identificador en este dispositivo. Revisa el registro local antes de actuar.';
        }finally{
          if(current())buttons.forEach(control=>{control.disabled=false;});
        }
      };
    };
    root.append(price,terms,consent);
    actionButton('Obtener Premium','checkout','checkout.stripe.com');
    actionButton('Gestionar suscripción','portal','billing.stripe.com');
    actionButton('Cancelar renovación','cancel-renewal');
    root.append(feedback);
    dispose=()=>{calls.abort();unmount();};
  },clear);
  return ()=>{stop();clear();};
}
