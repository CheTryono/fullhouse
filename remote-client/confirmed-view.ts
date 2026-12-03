import {canonical,digest,type Revision} from './session';
// Separate Planner lifetime: never replace the candidate's state or journal.
export async function confirmedView(revision:Revision|null,active:()=>boolean){
 if(!active()||!revision)throw Error('Todavía no hay una revisión confirmada conocida para consultar.');
 const raw=canonical(revision.backup);if(raw!==revision.backup||await digest(raw)!==revision.backupHash||!active())throw Error('No pudimos verificar la copia confirmada de esta cuenta.');
 return Object.freeze({...revision});
}
export function readOnlyPort(revision:Revision,active:()=>boolean,register:(planner:any)=>void){
 const message='Consulta de datos confirmados en solo lectura. Tu candidato y borradores siguen separados; vuelve a recuperación para resolverlos.';
 const check=()=>{if(!active())throw Error('La sesión cambió; consulta cerrada.');};
 return {storage:{getItem(name:string){check();return name==='fullhouse-v01'?revision.backup:null;},setItem(){check();throw Error(message);}},persistence:{blocked:()=>message,hasPending:()=>false,queuedMessage:message,waitForSession:async()=>{check();}},registerPlanner(planner:any){check();
  // Boundary protections remain even for actions reached through keyboard or JS.
  for(const method of ['save','saveEvidence','importData','reset','retryPending','openGoal','openRoutine','openEvent','openProgress'])if(typeof planner[method]==='function')planner[method]=()=>{planner.notice(message);return false;};
  register(planner);
 }};
}
