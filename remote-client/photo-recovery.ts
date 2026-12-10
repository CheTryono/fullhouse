import {RemoteSession,canonical,digest,type Revision,type Receipt} from './session';
const binding=(key:string,p:any)=>JSON.stringify([key,p.id,p.kind,p.stepId||'',p.createdAt,p.src]);
export function photoBindings(raw:string){const d=JSON.parse(canonical(raw)),set=new Set<string>();for(const [key,log]of Object.entries<any>(d.logs))for(const p of log.evidences||[])set.add(binding(key,p));return set;}
export function newPhotoCount(raw:string,base:string){const old=photoBindings(base);return [...photoBindings(raw)].filter(k=>!old.has(k)).length;}
export function withoutUnconfirmedPhotos(raw:string,base:string){const d=JSON.parse(canonical(raw)),old=photoBindings(base);let removed=0;for(const [key,log]of Object.entries<any>(d.logs))if(log.evidences)log.evidences=log.evidences.filter((p:any)=>{if(old.has(binding(key,p)))return true;removed++;return false;});return{backup:canonical(JSON.stringify(d)),removed};}
export async function preparePhotoRecovery(s:RemoteSession,ports:{read:()=>Promise<Revision|null>;inspect:(id:string)=>Promise<Receipt|null>;active:()=>boolean}){
 if(!ports.active()||s.busy||!s.pending||s.pending.kind!=='save')throw Error('Espera a que termine el envío y conserva la secuencia pendiente.');
 s.pauseScheduledSync();await s.protect();const packet=s.exportPending(),raw=s.workingRaw,operation=s.pending.operationId;
 const receipt=await ports.inspect(operation);if(receipt)throw Error('Ya existe un recibo. Reintenta su confirmación antes de preparar otra copia.');
 const head=await ports.read();if(!ports.active()||s.exportPending()!==packet)throw Error('La cuenta o los cambios pendientes cambiaron. No se modificó la copia.');
 if((head?.revisionId||null)!==s.pending.baseRevision)throw Error('Otra revisión cambió la base. Conserva la secuencia y resuelve el conflicto explícitamente.');
 if(head&&await digest(head.backup)!==head.backupHash)throw Error('La revisión del servidor no pudo verificarse.');
 const base=head?.backup||JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}}),copy=withoutUnconfirmedPhotos(raw,base);
 if(!copy.removed)throw Error('No hay fotos nuevas que separar. Consulta el plan y la recuperación habitual.');
 return{packet,raw,head,copy,operation};
}
export async function applyPhotoRecovery(s:RemoteSession,plan:Awaited<ReturnType<typeof preparePhotoRecovery>>,active:()=>boolean,consent:boolean){
 if(!consent||!active()||s.busy||s.exportPending()!==plan.packet)throw Error('Confirma la copia revisada sin nuevas modificaciones.');
 await s.useServer(true);if(!active())throw Error('La cuenta cambió. La secuencia anterior se conserva en recuperación.');
 if((s.confirmed?.revisionId||null)!==(plan.head?.revisionId||null)||s.confirmed?.backupHash!==plan.head?.backupHash)throw Error('La base cambió durante la recuperación. La secuencia original quedó archivada; no se combinó ni se envió otra copia.');
 s.stage(plan.copy.backup);await s.protect();return{removed:plan.copy.removed,newOperation:s.pending!.operationId,archivedOperation:plan.operation};
}
