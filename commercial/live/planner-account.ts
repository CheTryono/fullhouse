import {operationJournal} from './operation-journal';
import type {AccountPort} from './google-session';
import {mountLiveAccount,type LiveAccountView} from './account';

type LiveOptions = {origin:string; projectId:string; endpoint:string; legalHash:string; legalURL:string; privacyURL?:string; supportURL?:string};

function externalURL(value:string,hostname:string):string{
  const url=new URL(value);
  if(url.protocol!=='https:'||url.host!==hostname||url.username||url.password)throw Error('Enlace no verificable.');
  return url.href;
}

// For an explicitly reviewed Live Planner entry only. Neither the historical
// Planner nor the standalone closed account build supplies these options.
export function mountPlannerAccount(root:HTMLElement,port:AccountPort,options:LiveOptions,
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
    price.textContent='Un mes de Premium cuesta $99 MXN, impuestos incluidos. Pago individual, sin renovación automática.';
    const terms=document.createElement('a');
    terms.href=options.legalURL;
    terms.textContent='Consultar condiciones vigentes';
    const helpLinks=[];
    for(const [label,value] of [['Privacidad',options.privacyURL],['Soporte',options.supportURL]] as const){
      if(!value)continue;
      const target=new URL(value,location.origin);
      if(target.origin!==location.origin||target.username||target.password||target.protocol!=='https:')continue;
      const link=document.createElement('a');
      link.href=target.href;
      link.textContent=label;
      helpLinks.push(link);
      if(label==='Soporte'){
        const invoice=document.createElement('a');
        const destination=new URL(target.href);
        destination.hash='seccion-2';
        invoice.href=destination.href;
        invoice.textContent='Solicitar factura';
        helpLinks.push(invoice);
      }
    }
    const consent=document.createElement('label');
    const check=document.createElement('input');
    check.type='checkbox';
    consent.append(check,document.createTextNode(' Acepto las condiciones vigentes para este pago.'));
    const history=document.createElement('section');
    history.setAttribute('aria-label','Historial de pagos');
    history.hidden=true;
    const feedback=document.createElement('p');
    feedback.setAttribute('role','status');
    type Purchase = {state:string|null;checkout:boolean;reserve?:boolean;recover:boolean;cancel:boolean;legalHash:string|null;approvedId:string|null;completedId?:string|null;preview?:{fromMs:number;untilMs:number}|null;history?:{amountMinor:number;currency:string;paidAt:number;untilMs:number;refundedMinor:number;definitiveDisputeLoss:boolean;receiptUrl?:string|null}[]};
    let purchase:Purchase|undefined;
    let journal:ReturnType<typeof operationJournal>|undefined;
    try{journal=operationJournal(factory??globalThis.indexedDB,options.projectId,user.uid);}catch{/* Fail closed before a write. */}
    const button=(label:string)=>{
      const item=document.createElement('button');
      item.type='button';
      item.textContent=label;
      return item;
    };
    const open=button('Comprar un mes de Premium');
    const preview=document.createElement('p');
    const date=new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'America/Mexico_City'});
    const recover=button('Comprobar pago');
    const cancel=button('Mantener renovación desactivada');
    const refresh=button('Consultar compra');
    const messages:Record<string,string>={
      approved:'Hay una compra disponible para tu cuenta.',
      pending:'La compra está pendiente de comprobación.',
      open:'Hay una sesión de pago pendiente.',
      paid:'El pago está confirmado. Comprueba tu plan para consultar su vigencia.',
      expired:'La sesión de pago venció.',
      review:'El pago requiere revisión. Contacta con soporte antes de intentar otro pago.'
    };
    const returnStatus=new URL(location.href).searchParams.get('billing');
    feedback.textContent=returnStatus==='return'||returnStatus==='cancel'?
      'Has vuelto de Checkout. Consulta la compra para comprobar su estado.':'';
    function render(){
      open.hidden=consent.hidden=!(journal&&(purchase?.reserve||purchase?.checkout&&purchase.approvedId)&&purchase.legalHash===options.legalHash);
      recover.hidden=purchase?.recover!==true;
      cancel.hidden=purchase?.cancel!==true;
    }
    async function update(){
      purchase=await call<Purchase>('initial-status');
      if(!current())return;
      if(purchase.completedId&&journal)await journal.resolve('initial-checkout',purchase.completedId);
      if(!current())return;
      const estimate=purchase.preview;
      preview.textContent=estimate&&[estimate.fromMs,estimate.untilMs].every(ms=>Number.isSafeInteger(ms)&&ms>0&&ms<=8640000000000000)?
        'Vigencia estimada si pagas ahora: del '+date.format(estimate.fromMs)+' al '+date.format(estimate.untilMs)+'.':'';
      open.textContent=estimate&&estimate.fromMs>Date.now()?'Extender Premium un mes':'Comprar un mes de Premium';
      feedback.textContent=messages[purchase.state??'']??'No hay una compra disponible para esta cuenta.';
      history.replaceChildren();
      const records=(Array.isArray(purchase.history)?purchase.history:[]).filter(record=>record.currency==='mxn'&&
        Number.isSafeInteger(record.amountMinor)&&[record.paidAt,record.untilMs]
          .every(ms=>Number.isSafeInteger(ms)&&ms>0&&ms<=8640000000000000));
      history.hidden=records.length===0;
      if(!history.hidden){
        const heading=document.createElement('h2');
        heading.textContent='Historial de pagos';
        history.append(heading);
      }
      for(const record of records){
        const detail=document.createElement('p');
        const amount=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(record.amountMinor/100);
        const state=record.definitiveDisputeLoss?'Disputa resuelta.':record.refundedMinor>0?
          record.refundedMinor===record.amountMinor?'Reembolso total.':'Reembolso parcial.':'Pago confirmado.';
        detail.textContent=amount+' MXN · '+date.format(record.paidAt)+' · '+state+' Fin del período: '+date.format(record.untilMs)+'.';
        if(record.receiptUrl){
          try{
            const receipt=document.createElement('a');
            receipt.href=externalURL(record.receiptUrl,'invoice.stripe.com');
            receipt.textContent='Comprobante de Stripe (no es un CFDI)';
            detail.append(' ',receipt);
          }catch{/* A receipt with an unverified destination must stay hidden. */}
        }
        history.append(detail);
      }
    }
    function bind(control:HTMLButtonElement,run:()=>Promise<void>){
      control.onclick=async()=>{
        if(!current())return;
        const buttons=[open,recover,cancel,refresh];
        buttons.forEach(item=>{item.disabled=true;});
        try{await run();}
        catch{if(current())feedback.textContent='No se pudo confirmar el resultado. Consulta tu compra antes de intentar otro pago.';}
        finally{if(current()){render();buttons.forEach(item=>{item.disabled=false;});}}
      };
    }
    bind(refresh,update);
    bind(open,async()=>{
      if(!check.checked){feedback.textContent='Revisa y acepta las condiciones antes de pagar.';return;}
      const approvedId=purchase?.approvedId;
      if((!approvedId&&!purchase?.reserve)||purchase?.legalHash!==options.legalHash||!journal)throw Error('Compra no autorizada.');
      const id=await journal.acquire('initial-checkout',options.legalHash,approvedId??undefined);
      if(!current())return;
      const command={id,accepted:true,legalHash:options.legalHash};
      if(!approvedId)await call('initial-reserve',command);
      const data=await call<{url:string}>('initial-open',command);
      if(current())location.assign(externalURL(data.url,'checkout.stripe.com'));
    });
    bind(recover,async()=>{
      const data=await call<{url?:string;status:string}>('initial-recover');
      if(!current())return;
      await update();
      if(data.url&&current()){
        const link=document.createElement('a');
        link.href=externalURL(data.url,'checkout.stripe.com');
        link.textContent='Volver al pago pendiente';
        feedback.append(' ',link);
      }
    });
    bind(cancel,async()=>{
      if(!confirm('¿Mantener desactivada la renovación? Si el pago ya se confirmó, conservarás el período pagado.'))return;
      await call('initial-cancel',{accepted:true});
      await update();
      if(current())feedback.textContent='La renovación seguirá desactivada. Si existe un pago pendiente, comprueba su estado.';
    });
    render();
    root.append(price,preview,terms,...helpLinks,consent,refresh,open,recover,cancel,feedback,history);
    dispose=()=>{calls.abort();unmount();};
  },clear);
  return ()=>{stop();clear();};
}
