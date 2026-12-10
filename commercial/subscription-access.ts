// One account-bound, server-confirmed view for account UI and sensitive operations.
export interface SubscriptionSnapshot {billing:any;data:any}
export function subscriptionAccess(ports:{billing:(reconcile:boolean)=>Promise<any>;status:()=>Promise<any>;active:()=>boolean},now=Date.now){
 let snapshot:SubscriptionSnapshot|null=null,version=0,until=0,flight:Promise<SubscriptionSnapshot>|null=null,reconcileNext=false,disposed=false,error='';const listeners=new Set<()=>void>();
 const active=()=>!disposed&&ports.active(),emit=()=>{if(active())for(const fn of listeners)fn();};
 function validate(b:any,d:any){if(!b||!d||!['free','premium'].includes(b.plan)||!['free','premium'].includes(d.tier)||b.plan!==d.tier||!b.limits||!d.limits||['goals','routines','steps'].some(k=>b.limits[k]!==d.limits[k]))throw Error('El servidor no devolvió permisos coherentes. Conserva tus cambios y vuelve a comprobar.');}
 function invalidate(){version++;snapshot=null;until=0;emit();}
 async function refresh(reconcile=false):Promise<SubscriptionSnapshot>{
  if(!active())throw Error('La cuenta cambió.');reconcileNext||=reconcile;
  if(flight)return flight;
  snapshot=null;emit();
  flight=(async()=>{for(;;){const ticket=version,r=reconcileNext;reconcileNext=false;const b=await ports.billing(r),d=await ports.status();if(!active())throw Error('La cuenta cambió.');if(ticket!==version||reconcileNext)continue;validate(b,d);snapshot={billing:b,data:d};until=now()+15000;error='';emit();return snapshot;}})().catch(e=>{if(active()){snapshot=null;error='No pudimos confirmar tu plan. Las nuevas fotografías quedan pausadas; tus datos se conservan.';emit();}throw e;}).finally(()=>{flight=null;});return flight;
 }
 async function authorizePhotos(){
  if(!active())return false;const ticket=version;
  try{const d=await ports.status();if(!active())return false;if(ticket!==version){const next=await refresh();return active()&&next.data.tier==='premium';}
   if(!snapshot||d.tier!==snapshot.billing.plan){invalidate();const next=await refresh();return active()&&next.data.tier==='premium';}
   validate(snapshot.billing,d);snapshot={billing:snapshot.billing,data:d};until=now()+15000;error='';emit();return d.tier==='premium';
  }catch{if(active()){invalidate();error='No pudimos comprobar el permiso de fotografías. Conserva el original y reintenta con conexión.';emit();}return false;}
 }
 return{refresh,authorizePhotos,invalidate,read:()=>active()?snapshot:null,error:()=>error,canPhotos:()=>active()&&!!snapshot&&snapshot.data.tier==='premium'&&until>now(),subscribe(fn:()=>void){listeners.add(fn);return()=>listeners.delete(fn);},dispose(){disposed=true;version++;snapshot=null;listeners.clear();}};
}
export type SubscriptionAccess=ReturnType<typeof subscriptionAccess>;
