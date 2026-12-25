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
  appCheck:()=>Promise<string>,fetcher:typeof fetch=fetch){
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
    const ids=new Map<string,string>();
    const actionButton=(label:string,name:string,host?:string)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      buttons.push(button);
      root.append(button);
      button.onclick=async()=>{
        if(!current())return;
        if(name==='checkout'&&!check.checked){feedback.textContent='Revisa y acepta las condiciones antes de contratar.';return;}
        if(name==='cancel-renewal'&&!confirm('¿Cancelar la próxima renovación? Conservas Premium durante el período pagado.'))return;
        const id=ids.get(name)??crypto.randomUUID();
        ids.set(name,id);
        buttons.forEach(control=>{control.disabled=true;});
        feedback.textContent='Comprobando el resultado.';
        try{
          const data=await call<{url?:string}>(name,{id,
            ...(name==='checkout'?{accepted:true,legalHash:options.legalHash}:name==='cancel-renewal'?{accepted:true}:{})});
          if(!current())return;
          if(host)location.assign(externalURL(data.url??'',host));
          else feedback.textContent='Renovación cancelada. Comprueba tu plan para ver la vigencia.';
          ids.delete(name);
        }catch{
          if(current())feedback.textContent='El resultado requiere revisión. Conserva la referencia '+id+' y comprueba tu plan antes de volver a actuar.';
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
