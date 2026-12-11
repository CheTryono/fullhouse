// Preparatory financial port. Not imported by any public Hosting build and not
// dependent on a Planner, data permission, local journal or subscription cache.
interface User {uid:string;emailVerified:boolean;getIdTokenResult():Promise<{token:string;claims:{aud?:unknown;iss?:unknown;sub?:unknown}}>}
export function sandboxBilling(options:{enabled:boolean;project:string;appId:string;origin:string;endpoint:string},current:()=>User|null,appCheck:()=>Promise<string>,request:typeof fetch=fetch){
 if(options.enabled!==true||options.project!=='fullhouse-staging'||options.appId!=='1:664973716762:web:c8407ddc2d0dc3ef8090a3'||options.origin!=='https://fullhouse-staging.web.app'||options.endpoint!=='https://us-central1-fullhouse-staging.cloudfunctions.net/billingV1')throw Error('El ensayo financiero permanece cerrado.');
 const owner=current();if(!owner?.emailVerified)throw Error('Inicia sesión y verifica tu correo.');
 const active=()=>current()===owner&&owner.emailVerified;
 return async(method:'status'|'checkout'|'portal'|'reconcile',input:unknown={})=>{
  if(!active())throw Error('La cuenta cambió. Vuelve a acceder a tu suscripción.');
  const token=await owner.getIdTokenResult();if(!active()||token.claims.aud!==options.project||token.claims.iss!=='https://securetoken.google.com/'+options.project||token.claims.sub!==owner.uid)throw Error('La sesión no corresponde a esta cuenta y proyecto.');
  const app=await appCheck();if(!active()||!token.token||!app)throw Error('No pudimos verificar la sesión y la aplicación.');
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),30000);
  try{
   const response=await request(options.endpoint,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+token.token,'X-Firebase-AppCheck':app},body:JSON.stringify({data:{method,input}}),signal:abort.signal}),json=await response.json();
   if(!active())throw Error('La respuesta pertenece a otra sesión. No se utilizará.');
   if(!response.ok||json.error||!Object.hasOwn(json,'result'))throw Object.assign(Error('No se confirmó la operación financiera. Conserva el identificador y consulta su estado antes de reintentar.'),{code:json.error?.status||'UNAVAILABLE'});
   return json.result;
  }finally{clearTimeout(timer);}
 };
}
