import {DurableWorkStore} from '../remote-client/durable-store';
// Reuses account-scoped durable journals. No tokens, session URLs, Customer IDs or cards.
export function financialCommands(store:DurableWorkStore,active:()=>boolean){
 const prefix=store.prefix+'financial-operation:';
 const check=()=>{if(!active())throw Error('La cuenta cambió. No se iniciará otro pago.');};
 async function prepare(method:string,input:any){check();if(!['checkout','portal'].includes(method))throw Error('Operación incompatible.');await store.ready();check();const key=prefix+method,prior=store.getItem(key);let command=input;
  if(prior){const v=JSON.parse(prior);if(v.version!==1||v.project!==store.project||v.owner!==store.owner||v.method!==method||typeof v.input?.operationId!=='string'||JSON.stringify(v.input.consent)!==JSON.stringify(input.consent))throw Error('Hay una operación pendiente con otras condiciones. Consérvala y consulta su estado; no se sustituirá.');command=v.input;}
  const raw=JSON.stringify({version:1,project:store.project,owner:store.owner,method,input:command});await store.persist(key,raw);check();return command;
 }
 async function complete(method:string,input:any){check();const raw=store.getItem(prefix+method);if(!raw||JSON.stringify(JSON.parse(raw).input)!==JSON.stringify(input))throw Error('La operación pendiente cambió; conserva su identificador.');await store.removePersisted(prefix+method,raw);check();}
 return {prepare,complete,pending:()=>['checkout','portal'].filter(m=>!!store.getItem(prefix+m)),async export(){await store.ready();check();return JSON.stringify({format:'fullhouse-financial-pending-v1',version:1,commands:['checkout','portal'].map(m=>store.getItem(prefix+m)).filter(Boolean).map(v=>JSON.parse(v!))},null,2);}};
}
