// Visual history is retained; only fresh, account-bound data replies authorize photos.
export interface SubscriptionSnapshot {billing:any;data:any}
export function subscriptionAccess(ports:{billing:(reconcile:boolean)=>Promise<any>;status:()=>Promise<any>;active:()=>boolean},now=Date.now,timing:{timeoutMs?:number;pollMs?:number}={}){
 const timeoutMs=timing.timeoutMs??8000,pollMs=timing.pollMs??15000;
 let snapshot:SubscriptionSnapshot|null=null,last:SubscriptionSnapshot|null=null,rights:any=null,rightsUntil=0,version=0,flight:Promise<SubscriptionSnapshot>|null=null,dataFlight:Promise<any>|null=null,reconcileNext=false,disposed=false,checkedAt=-Infinity,retryAt=0,dataRetryAt=0,failures=0,error='',photoError='',code='',area='';
 const listeners=new Set<()=>void>(),active=()=>!disposed&&ports.active(),emit=()=>{if(active())for(const fn of listeners)fn();};
 const fault=(message:string,code:string,area='billing')=>Object.assign(Error(message),{code,area});
 function validateData(d:any){if(!d||!['free','premium'].includes(d.tier)||!d.limits||['goals','routines','steps'].some(k=>!Number.isSafeInteger(d.limits[k])||d.limits[k]<1))throw fault('El almacén no devolvió permisos verificables.','incoherent','storage');}
 function validate(b:any,d:any){validateData(d);if(!b||!['free','premium'].includes(b.plan)||b.plan!==d.tier||!b.limits||['goals','routines','steps'].some(k=>b.limits[k]!==d.limits[k]))throw fault('El servidor no devolvió permisos coherentes. Conserva tus cambios y vuelve a comprobar.','incoherent');}
 function clearRights(){rights=null;rightsUntil=0;}
 function primeData(d:any){if(!active())return;validateData(d);rights=d;rightsUntil=now()+pollMs;photoError='';emit();}
 function invalidate(){version++;snapshot=null;clearRights();emit();}
 async function bounded<T>(work:()=>Promise<T>,source:string):Promise<T>{let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([Promise.resolve().then(work),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(fault('La comprobación tardó demasiado. Tus copias se conservan.','deadline-exceeded',source)),timeoutMs);})]);}finally{clearTimeout(timer);}}
 const paused=()=>fault('Espera antes de volver a consultar; reintentaremos automáticamente.','retry-wait',area||'billing');
 async function data(){if(dataFlight)return dataFlight;dataFlight=bounded(ports.status,'storage').finally(()=>{dataFlight=null;});return dataFlight;}
 async function refresh(reconcile=false):Promise<SubscriptionSnapshot>{
  if(!active())throw fault('La cuenta cambió.','session-changed');
  if(flight){reconcileNext||=reconcile;return flight;}
  if(now()<retryAt)throw paused();
  reconcileNext||=reconcile;
  // Keep the last confirmed visual plan during this check; it is never a grant.
  flight=(async()=>{for(let attempt=0;attempt<3;attempt++){
   const ticket=version,r=reconcileNext;reconcileNext=false;
   const b=await bounded(()=>ports.billing(r),'billing'),d=await data();
   if(!active())throw fault('La cuenta cambió.','session-changed');
   if(ticket!==version||reconcileNext)continue;
   validate(b,d);snapshot={billing:b,data:d};last=snapshot;primeData(d);checkedAt=now();retryAt=0;dataRetryAt=0;failures=0;error='';code='';area='';emit();return snapshot;
  }throw fault('El plan cambió durante la comprobación. Volveremos a consultarlo.','superseded');})().catch(e=>{
   if(active()){snapshot=null;failures++;code=e.code||'unavailable';area=e.area||'billing';if(area==='storage'||code==='incoherent')clearRights();retryAt=now()+(code==='resource-exhausted'?61000:Math.min(60000,5000*2**Math.min(failures-1,4)));error=code==='resource-exhausted'?'Se alcanzó el límite técnico de consultas. Esperaremos y volveremos a comprobar; tus datos se conservan.':'No pudimos actualizar el plan. Mostramos la última comprobación disponible; el almacén verificará cada nueva foto.';emit();}throw e;
  }).finally(()=>{flight=null;if(active())emit();});emit();return flight;
 }
 async function check(){if(!active())return;if(flight)return flight;if(now()<retryAt||snapshot&&now()-checkedAt<pollMs)return;return refresh();}
 async function authorizePhotos(){
  if(!active()||now()<dataRetryAt)return false;const ticket=version;
  try{const d=await data();if(!active()||ticket!==version)return false;primeData(d);dataRetryAt=0;
   if(!snapshot||d.tier!==snapshot.billing.plan){try{await refresh();}catch{/* Data authorization is independent of financial display availability. */}}
   return active()&&!!rights&&rights.tier==='premium'&&rights.writesEnabled!==false&&rightsUntil>now();
  }catch(e){if(active()){clearRights();snapshot=null;const c=(e as any).code;dataRetryAt=now()+(c==='resource-exhausted'?61000:5000);photoError=c==='resource-exhausted'?'El almacén alcanzó un límite técnico. Conserva el original y espera antes de reintentar.':'No pudimos comprobar el permiso de fotografías. Conserva el original y reintenta con conexión.';emit();}return false;}
 }
 return{refresh,check,authorizePhotos,invalidate,primeData,read:()=>active()?snapshot:null,display:()=>active()?last:null,data:()=>active()&&rightsUntil>now()?rights:null,error:()=>error||photoError,
  state:()=>({checking:!!flight,stale:!snapshot||now()-checkedAt>=pollMs,code,area,retryInMs:Math.max(0,retryAt-now()),dataRetryInMs:Math.max(0,dataRetryAt-now())}),
  canPhotos:()=>active()&&!!rights&&rights.tier==='premium'&&rights.writesEnabled!==false&&rightsUntil>now(),subscribe(fn:()=>void){listeners.add(fn);return()=>listeners.delete(fn);},dispose(){disposed=true;version++;snapshot=null;last=null;clearRights();listeners.clear();}};
}
export type SubscriptionAccess=ReturnType<typeof subscriptionAccess>;
