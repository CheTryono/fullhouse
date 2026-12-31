// Preparatory adapter only. Not imported by either public Hosting build.
import {stagingScope,stagingTrialScope,connectedPlannerScope,acceptanceScope,privateBetaScope,commercialDataScope,type Scope,type StagingConfig} from './environment';
import {RemoteSession,type RemoteApi} from './session';
import {DurableWorkStore} from './durable-store';
interface User {uid:string;emailVerified:boolean;getIdTokenResult():Promise<{token:string;claims:{aud?:unknown;iss?:unknown;sub?:unknown}}>}
export async function stagingWorkspace(config:StagingConfig,origin:string,uid:string,current:()=>User|null,appCheck:()=>Promise<string>,factory?:IDBFactory,request:typeof fetch=fetch,trial?:{id:string;makeId:()=>string},connected=false,acceptance?:string,beta=false,lifecycle=false){
 if(beta&&(trial||acceptance||!connected))throw Error('No mezclar beta y ensayos.');
 if(connected&&trial)throw Error('No se mezclan candidatos de PR41 y del Planner conectado.');
 if(acceptance&&(trial||!connected))throw Error('No mezclar espacios de ensayo.');
 const scope=beta?privateBetaScope(config,origin):acceptance?acceptanceScope(config,origin,acceptance):connected?connectedPlannerScope(config,origin):trial?stagingTrialScope(config,origin,trial.id):stagingScope(config,origin);
 return makeWorkspace(scope,'https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1',
  uid,current,appCheck,factory,request,beta,lifecycle,trial?.makeId);
}
export function commercialWorkspace(project:string,uid:string,current:()=>User|null,
 appCheck:()=>Promise<string>,factory?:IDBFactory,request:typeof fetch=fetch,approvedEndpoint?:string){
 const scope=commercialDataScope(project);
 if(approvedEndpoint!==undefined&&(project!=='aldante-data'||
    approvedEndpoint!=='https://us-central1-aldante-data.cloudfunctions.net/aldante-planner-storage-v1'))
  throw Error('Endpoint comercial no autorizado.');
 return makeWorkspace(scope,approvedEndpoint??'https://us-central1-'+project+'.cloudfunctions.net/aldantePlannerStorageV1',
  uid,current,appCheck,factory,request,true,false,undefined,true);
}
async function makeWorkspace(scope:Scope,endpoint:string,uid:string,current:()=>User|null,
 appCheck:()=>Promise<string>,factory:IDBFactory|undefined,request:typeof fetch,beta:boolean,lifecycle:boolean,
 makeId:()=>string=()=>crypto.randomUUID(),commercial=false){
 const owner=current();
 if(!owner||owner.uid!==uid||!owner.emailVerified)throw Error('Inicia sesión con la cuenta original y verifica su correo.');
 const active=()=>current()===owner&&owner.emailVerified===true;
 const credentials=async()=>{
  const result=await owner.getIdTokenResult();if(!active())throw Error('La sesión cambió antes de abrir o enviar datos.');
  if(result.claims.aud!==scope.project||result.claims.iss!=='https://securetoken.google.com/'+scope.project||result.claims.sub!==uid)throw Error('La cuenta pertenece a otro proyecto. No se abrirá su almacén ni se enviará el candidato.');return result.token;
 };
 // Authenticate the project/subject before constructing or opening a local journal.
 await credentials();
 const call=async(method:string,input:unknown)=>{
  if(!active())throw Error('La sesión original está inactiva.');
  const token=await credentials();
  const appToken=await appCheck().catch(error=>{
   if(commercial&&['appCheck/fetch-network-error','auth/network-request-failed'].includes(error?.code))
    throw Object.assign(Error('No hay conexión para verificar App Check.'),{code:'transport'});
   throw error;
  });if(!active())throw Error('La sesión cambió antes de enviar.');if(!token||!appToken)throw Error('Falta Auth o App Check.');
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),30000);
  try{const response=await request(endpoint,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+token,'X-Firebase-AppCheck':appToken},body:JSON.stringify({data:{method,input}}),signal:abort.signal}).catch(error=>{if(commercial)throw Object.assign(Error('Conexión no disponible.'),{code:'transport'});throw error;});const json=await response.json();if(current()!==owner||!active())throw Error('La respuesta pertenece a otra sesión; conserva el candidato original.');if(json.error)throw Object.assign(Error(({PERMISSION_DENIED:'Tu cuenta no tiene acceso o esta acción requiere Premium. Conserva el candidato.',RESOURCE_EXHAUSTED:'Se alcanzó una cuota. Conserva el candidato; consulta tu plan y contacta con soporte.',UNAVAILABLE:'Servicio temporalmente cerrado o no disponible. Conserva el candidato.',FAILED_PRECONDITION:'Otra sesión o política cambió. Conserva el candidato y concilia.'} as Record<string,string>)[json.error.status]||'El servidor no confirmó la operación. Conserva el candidato.'),{code:String(json.error.status||'unknown').toLowerCase().replaceAll('_','-')});if(!response.ok||!Object.hasOwn(json,'result'))throw Error('Confirmación incompleta.');return json.result;}finally{clearTimeout(timer);}
 };
 const api:RemoteApi={project:scope.project,read:revisionId=>call('read',{revisionId}),inspect:operationId=>call('inspect',{operationId}),save:input=>call('save',input),restore:input=>call('restore',input),...(lifecycle?{verifyCandidate:(input:any)=>call('verifyCandidate',input)}:{})};
 const store=new DurableWorkStore(uid,factory,scope.database,undefined,scope),session=new RemoteSession(uid,store,api,active,makeId,scope,{asyncSaves:beta,cacheConfirmed:commercial});
 return {session,store,api,preferences:{read:()=>call('preferences',{}),save:(base:number,values:Record<string,string>)=>call('savePreferences',{base,values})},project:scope.project,active,...(beta?{beta:{status:()=>call('status',{}),history:(before:string|null)=>call('history',{before}),archiveHistory:()=>call('archiveHistory',{}),historySegment:(input:any)=>call('historySegment',input),pressure:()=>call('pressure',{}),requestDeletion:(input:any)=>call('requestDeletion',input)}}:{})};
}
