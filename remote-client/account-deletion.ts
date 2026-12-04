import type {RemoteSession} from './session';
import type {DurableWorkStore} from './durable-store';
export type ExportDecision='downloaded'|'declined';
export async function requestOwnDeletion(session:RemoteSession,store:DurableWorkStore,send:(input:any)=>Promise<any>,decision:ExportDecision,active:()=>boolean,makeId=()=>crypto.randomUUID()){
 if(!active()||session.uid!==store.uid||session.project!==store.project||session.hasPending||session.busy||!['downloaded','declined'].includes(decision))throw Error('Resuelve pendientes y confirma la opción de exportación con tu cuenta activa.');
 await store.ready();if(!active())throw Error('La cuenta cambió.');const key=store.prefix+'account-delete-request',previous=store.getItem(key),value=previous?JSON.parse(previous):{version:1,uid:session.uid,project:session.project,operationId:makeId(),decision};
 if(value.version!==1||value.uid!==session.uid||value.project!==session.project||!(/^[A-Za-z0-9_-]{16,80}$/).test(value.operationId)||value.decision!==decision)throw Error('Existe una solicitud distinta; conserva su identidad antes de conciliar.');
 const raw=JSON.stringify(value);await store.persist(key,raw);if(!active())throw Error('La solicitud quedó en su cuenta original; no se envió con otra sesión.');
 const response=await send({operationId:value.operationId,consent:'DELETE_MY_ACCOUNT',exportOffered:true,exportDecision:decision});if(!active())throw Error('Respuesta de una sesión anterior; conserva la solicitud.');
 if(response?.status!=='deletion-request-recorded'||response.operationId!==value.operationId||response.exportOffered!==true)throw Error('No se confirmó la solicitud; conserva su ID para inspección.');return {operationId:value.operationId,status:'request-confirmed-no-physical-deletion'};
}

// Explicit new consent only. Old request stays immutable in a recovery row;
// no clock rewrite, automatic renewal or id replacement after an uncertain send.
export async function reconfirmOwnDeletion(session:RemoteSession,store:DurableWorkStore,send:(input:any)=>Promise<any>,decision:ExportDecision,active:()=>boolean,priorOperationId:string,consent:boolean,makeId=()=>crypto.randomUUID()){
 if(!consent||!active()||session.hasPending||session.busy||session.uid!==store.uid||session.project!==store.project)throw Error('Reconﬁrma tu cuenta, consentimiento y pendientes antes de una solicitud nueva.');
 await store.ready();const key=store.prefix+'account-delete-request',raw=store.getItem(key);if(!raw)throw Error('Inspecciona primero la solicitud anterior; no se genera otra identidad automáticamente.');const prior=JSON.parse(raw);
 if(prior.version!==1||prior.uid!==session.uid||prior.project!==session.project||prior.operationId!==priorOperationId||!(/^[A-Za-z0-9_-]{16,80}$/).test(priorOperationId))throw Error('La solicitud anterior cambió o pertenece a otra cuenta.');
 if(!active())throw Error('La sesión cambió.');await store.archivePersisted(key,store.prefix+'account-delete-request-history:'+priorOperationId,raw);
 // A lost response after this point must use requestOwnDeletion, which reuses
 // the newly persisted ID. The operator inspects that receipt before another renewal.
 return requestOwnDeletion(session,store,send,decision,active,makeId);
}
