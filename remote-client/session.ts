import {validData} from '../remote/v1-validator.cjs';
import {resolveScope,type Scope} from './environment';
export const PROJECT='demo-fullhouse-remote';
// Two backups of up to 8 MiB; JSON string escaping can double each one.
export const JOURNAL_LIMIT=34*1024*1024;
// Confirmed + immutable sent candidate + latest unsent snapshot, including JSON escaping.
export const SEQUENCE_LIMIT=52*1024*1024;
interface Sequence {format:'fullhouse-async-work';version:1;project:string;uid:string;scope:string;confirmed:Revision|null;pending:Pending|null;queued:string|null}
type SyncLock=(name:string,work:()=>Promise<void>)=>Promise<boolean>;
interface SessionOptions {asyncSaves?:boolean;lock?:SyncLock;cacheConfirmed?:boolean}
async function browserLock(name:string,work:()=>Promise<void>):Promise<boolean>{
  if(!globalThis.navigator?.locks)throw Object.assign(Error('Este navegador no permite coordinar pestañas.'),{code:'coordination-unavailable'});
  return navigator.locks.request(name,{ifAvailable:true},async lock=>{if(!lock)return false;await work();return true;});
}
export type Phase='pending'|'confirming'|'confirmed'|'error'|'conflict';
export interface Revision {revisionId:string;backup:string;backupHash:string}
export interface Receipt {operationId:string;revisionId:string;sequence:number;baseRevision:string|null;backupHash:string}
export interface Pending {kind:'save'|'restore';operationId:string;baseRevision:string|null;backup:string;restoreRevision?:string}
interface Journal {format:1;project:string;uid:string;scope?:string;confirmed:Revision|null;pending:Pending}
export interface RemoteApi {
  readonly project?:string;
  verifyCandidate?(data:{operationId:string;baseRevision:string|null;backup:string;kind:'save'|'restore';restoreRevision:string|null}):Promise<Receipt>;
  read(id:string|null):Promise<Revision|null>;
  inspect(id:string):Promise<Receipt|null>;
  save(data:{operationId:string;baseRevision:string|null;backup:string}):Promise<Receipt>;
  restore(data:{operationId:string;baseRevision:string|null;restoreRevision:string}):Promise<Receipt>;
}
type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'|'key'|'length'>&{readonly project?:string;readonly uid?:string;ready?:()=>Promise<void>;persist?:(key:string,raw:string)=>Promise<void>;removePersisted?:(key:string,raw:string)=>Promise<void>;archivePersisted?:(key:string,archive:string,raw:string)=>Promise<void>;compareSequence?:(key:string,expected:string|null,raw:string)=>Promise<void>;checkSequence?:(key:string,raw:string)=>Promise<void>;importLegacy?:(key:string,raw:string,hash:string)=>Promise<void>};
const empty=JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}});
const id=(value:unknown):value is string=>typeof value==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(value);
export function canonical(raw:string):string {
  if(typeof raw!=='string'||new TextEncoder().encode(raw).length>8*1024*1024)throw Error('El candidato supera el límite de 8 MiB. Exporta una copia.');
  const value=JSON.parse(raw);if(!validData(value))throw Error('El documento no es un respaldo v1 válido.');return JSON.stringify(value);
}
export async function digest(raw:string):Promise<string>{const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');}
export class RemoteSession {
  phase:Phase='pending';message='Consultando la cuenta…';confirmed:Revision|null=null;observed:Revision|null=null;pending:Pending|null=null;ready=false;
  durability:'memory'|'writing'|'durable'|'error'='memory';
  private journalRaw:string|null=null;private persisting:Promise<void>|null=null;private storageReady=false;
  private prefix:string;private flight:Promise<void>|null=null;private resolving=false;private opening=false;private listeners=new Set<()=>void>();
  readonly project:string;readonly preferencePrefix:string;
  asyncSaves:boolean;private queued:string|null=null;private sequenceRaw:string|null=null;private localConflict=false;private localOutstanding=false;private syncTimer:ReturnType<typeof setTimeout>|null=null;
  private syncLock:SyncLock;
  private cacheConfirmed:boolean;
  constructor(readonly uid:string,private store:Store,private api:RemoteApi,private active:()=>boolean,private makeId:()=>string=()=>crypto.randomUUID(),environment:string|Scope=PROJECT,options:SessionOptions={}){
    const scope=resolveScope(environment);this.project=scope.project;this.preferencePrefix=scope.preferencePrefix;
    if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||(store.project&&store.project!==this.project)||(store.uid&&store.uid!==uid)||(api.project&&api.project!==this.project))throw Error('Cuenta/entorno remoto incompatible.');
    this.prefix=scope.prefix+this.project+':'+uid+':';
    this.cacheConfirmed=options.cacheConfirmed===true;
    this.asyncSaves=options.asyncSaves===true;this.syncLock=options.lock||browserLock;
    if(this.asyncSaves&&(!store.compareSequence||!store.checkSequence||!store.persist))throw Error('El guardado continuo requiere IndexedDB transaccional.');
  }
  onChange(fn:()=>void){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
  private emit(){for(const fn of this.listeners)fn();}
  private requireActive(){if(!this.active())throw Object.assign(Error('La sesión cambió. El candidato sigue perteneciendo a su cuenta original.'),{code:'session-changed'});}
  private key(op:string){return this.prefix+'pending:'+op;}
  private async checkRevision(value:Revision|null):Promise<Revision|null>{
    if(value===null)return null;
    if(!value||typeof value!=='object')throw Error('La respuesta de lectura está incompleta.');
    if(!id(value.revisionId)||canonical(value.backup)!==value.backup||await digest(value.backup)!==value.backupHash)throw Error('La revisión no supera la comprobación de integridad.');
    return {...value};
  }
  listPending():string[]{
    this.requireActive();const result:string[]=[];
    if(this.store.ready&&!this.storageReady)return result;
    for(let n=0;n<this.store.length;n++){const key=this.store.key(n);if(key?.startsWith(this.prefix+'pending:')){const op=key.slice((this.prefix+'pending:').length);if(!id(op))throw Error('Hay una identidad local incompatible. Conserva los originales.');result.push(op);}}
    return result.sort(); // Sorting is for presentation, never authority/selection.
  }
  private load(op:string):Journal {
    const raw=this.store.getItem(this.key(op));if(raw===null)throw Error('No encontramos el candidato solicitado.');
    return this.decode(raw,op);
  }
  private decode(raw:string,op:string):Journal {
    if(new TextEncoder().encode(raw).length>JOURNAL_LIMIT)throw Error('El paquete supera el límite local de recuperación. Conserva el original.');
    const j=JSON.parse(raw) as Journal,p=j.pending;
    // Existing ordinary v1 journals without scope remain compatible. New isolated
    // trials require their exact prefix, including trial identity and account.
    if(j.scope!==undefined&&j.scope!==this.prefix||['fullhouse-storage-trial:','fullhouse-connected-planner:','fullhouse-premium-acceptance:','fullhouse-private-beta:'].some(prefix=>this.prefix.startsWith(prefix))&&j.scope!==this.prefix)throw Error('El paquete pertenece a otro alcance de recuperación.');
    if(j.format!==1||j.project!==this.project||j.uid!==this.uid||!p||p.operationId!==op||!id(op)||!['save','restore'].includes(p.kind)||!(p.baseRevision===null||id(p.baseRevision))||p.baseRevision!==(j.confirmed?.revisionId||null)||(p.kind==='restore'&&!id(p.restoreRevision)))throw Error('El candidato local no pertenece a esta cuenta/base.');
    if(canonical(p.backup)!==p.backup)throw Error('El candidato local fue alterado.');
    return j;
  }
  async open(selected?:string):Promise<void>{
    this.requireActive();if(this.pending||this.busy)throw Error('Resuelve el candidato abierto antes de cargar otro.');this.opening=true;
    try{
      await this.store.ready?.();this.storageReady=true;this.requireActive();
      const ids=this.listPending();
      if(this.asyncSaves){
        const raw=this.store.getItem(this.prefix+'async-work');
        if(raw!==null){
          if(ids.length||selected)throw Error('Hay paquetes anteriores además de una secuencia. Conserva y resuelve cada copia explícitamente.');
          const q=await this.decodeSequence(raw);this.requireActive();this.confirmed=q.confirmed;this.pending=q.pending&&Object.freeze({...q.pending});this.queued=q.queued;this.sequenceRaw=raw;this.durability='durable';this.ready=!!this.pending;
        }else if(ids.length||selected)this.asyncSaves=false; // Recover old immutable journals through their original protocol.
      }
      if(selected&&!ids.includes(selected))throw Error('El candidato seleccionado no existe.');
      if(ids.length>1&&!selected){this.phase='conflict';this.message='Hay varios candidatos locales. Elige uno por su identidad; conservaremos todos.';return;}
      if(selected||ids.length===1){const op=selected||ids[0],j=this.load(op);this.confirmed=await this.checkRevision(j.confirmed);this.requireActive();this.pending=Object.freeze({...j.pending});this.journalRaw=this.store.getItem(this.key(op));this.durability='durable';this.ready=true;}
      const latest=await this.checkRevision(await this.api.read(null));this.requireActive();this.observed=latest;
      if(this.pending){this.phase=(latest?.revisionId||null)===this.pending.baseRevision?'pending':'conflict';this.message='Candidato recuperado. Inspecciona y reintenta para comprobar si llegó al servidor.';}
      else{this.confirmed=latest;if(this.cacheConfirmed&&this.asyncSaves)await this.flushSequence();this.requireActive();this.ready=true;this.phase='confirmed';this.message=latest?'Revisión recibida y verificada.':'Cuenta vacía comprobada en el servidor.';}
    }catch(e){
      this.phase='error';
      const code=(e as {code?:string})?.code;
      if(this.cacheConfirmed&&this.active()&&this.confirmed&&this.sequenceRaw&&
         (code==='transport'&&!this.localConflict)){
        this.ready=true;
        this.message='Copia comprobada de este dispositivo. Los cambios se protegen localmente hasta recuperar la conexión.';
      }else this.message='No pudimos abrir la cuenta. No se han sustituido datos por ejemplos.';
    }
    finally{this.opening=false;this.emit();}
  }
  get workingRaw(){return this.queued||this.pending?.backup||this.confirmed?.backup||empty;}
  get hasPending(){return !!this.pending||!!this.flight||this.resolving||this.localOutstanding;}
  get busy(){return !!this.flight||!!this.persisting||this.resolving||this.opening;}
  get syncState(){return this.durability==='writing'||this.durability==='memory'&&this.hasPending?'protecting':this.phase==='error'||this.phase==='conflict'?'attention':this.flight?'syncing':this.hasPending?'device':'saved';}
  get editable(){return this.asyncSaves&&!this.blocked();}
  blocked():string{if(this.asyncSaves)return !this.active()?'La sesión está inactiva; vuelve a tu cuenta.':!this.ready?'La cuenta aún no está comprobada.':this.resolving||this.opening||this.pending?.kind==='restore'?'Espera a que termine la recuperación.':this.localConflict||this.phase==='conflict'?'Hay un conflicto. Conserva la secuencia y elige una recuperación explícita.':this.durability==='error'?'No se protegió la última copia. Reintenta o expórtala antes de continuar.':'';return !this.active()?'La sesión está inactiva; vuelve a tu cuenta.':!this.ready?'La cuenta aún no está comprobada.':this.hasPending?'Resuelve el candidato pendiente desde el panel remoto antes de guardar otra acción.':'';}
  stage(raw:string,kind:'save'|'restore'='save',restoreRevision?:string):void{
    this.requireActive();const issue=this.blocked();if(issue)throw Error(issue);
    if(this.asyncSaves){this.stageSequence(raw,kind,restoreRevision);return;}
    const operationId=this.makeId();if(!id(operationId))throw Error('Identidad de operación incompatible.');
    const pending:Pending={kind,operationId,baseRevision:this.confirmed?.revisionId||null,backup:canonical(raw),...(kind==='restore'?{restoreRevision}: {})};
    if(kind==='restore'&&!id(restoreRevision))throw Error('Revisión de restauración incompatible.');
    if(this.store.getItem(this.key(operationId))!==null)throw Error('La identidad ya pertenece a otro candidato.');
    const journal:Journal={format:1,project:this.project,uid:this.uid,scope:this.prefix,confirmed:this.confirmed,pending};
    const rawJournal=JSON.stringify(journal);
    if(!this.store.persist)this.store.setItem(this.key(operationId),rawJournal);
    this.journalRaw=rawJournal;this.pending=Object.freeze(pending);this.durability=this.store.persist?'memory':'durable';this.phase='pending';this.message='Candidato preparado; comprueba su copia local y confirmación remota.';
    if(this.store.persist)void this.persistCandidate().catch(()=>{});this.emit();
  }
  private persistCandidate():Promise<void>{
    if(!this.store.persist)return Promise.resolve();if(this.persisting)return this.persisting;
    const p=this.pending,raw=this.journalRaw;if(!p||!raw)return Promise.reject(Error('Falta el candidato local.'));
    this.durability='writing';this.emit();
    this.persisting=Promise.resolve().then(()=>this.store.persist!(this.key(p.operationId),raw)).then(()=>{this.durability='durable';this.emit();}).catch(e=>{this.durability='error';this.phase='error';this.message='No se confirmó la copia local. El candidato sigue en memoria: expórtalo antes de cerrar.';this.emit();throw e;}).finally(()=>{this.persisting=null;this.emit();});return this.persisting;
  }
  retry():Promise<void>{
    if(this.resolving||this.opening)return Promise.reject(Error('Espera a que termine la recuperación o carga.'));
    if(this.flight)return this.flight;
    if(this.asyncSaves){this.flight=this.drainSequence().finally(()=>{this.flight=null;this.emit();});return this.flight;}
    this.flight=this.send().finally(()=>{this.flight=null;this.emit();});return this.flight;
  }
  private async send():Promise<void>{
    const p=this.pending;if(!p)return;
    try{
      await this.persistCandidate();
      this.requireActive();this.phase='confirming';this.message='Comprobando recibo y confirmando con el servidor…';this.emit();
      const expected=await digest(p.backup);this.requireActive();
      let receipt:Receipt|null;try{receipt=await this.api.inspect(p.operationId);}catch(e){if((e as {code?:string}).code!=='failed-precondition'||!this.api.verifyCandidate)throw e;receipt=await this.api.verifyCandidate({operationId:p.operationId,baseRevision:p.baseRevision,backup:p.backup,kind:p.kind,restoreRevision:p.restoreRevision||null});}this.requireActive();
      if(receipt===null){receipt=p.kind==='restore'?await this.api.restore({operationId:p.operationId,baseRevision:p.baseRevision,restoreRevision:p.restoreRevision!}):await this.api.save({operationId:p.operationId,baseRevision:p.baseRevision,backup:p.backup});this.requireActive();}
      if(!receipt||receipt.operationId!==p.operationId||receipt.revisionId!==p.operationId||receipt.baseRevision!==p.baseRevision||!Number.isSafeInteger(receipt.sequence)||receipt.sequence<1||receipt.backupHash!==expected)throw Error('El recibo no corresponde al candidato enviado.');
      // Storage failure here is uncertain locally, not a remote rollback.
      if(this.store.removePersisted){await this.store.removePersisted(this.key(p.operationId),this.journalRaw!);this.requireActive();}else this.store.removeItem(this.key(p.operationId));
      this.confirmed={revisionId:receipt.revisionId,backup:p.backup,backupHash:expected};this.pending=null;this.phase='confirmed';this.message='Guardado confirmado por el servidor y huella verificada.';
    }catch(e){const code=(e as {code?:string}).code;this.phase=code==='failed-precondition'||code==='already-exists'?'conflict':'error';this.message=this.durability==='error'?'Falló la copia local; no se envió este intento. Conserva o exporta el candidato en memoria.':this.phase==='conflict'?'Otra revisión entró en conflicto. Tu candidato sigue intacto; no se sobrescribió automáticamente.':code==='resource-exhausted'?'Se alcanzó una cuota. Tu candidato sigue intacto: consulta el plan, conserva una exportación y contacta con soporte. El reintento inspeccionará el recibo.':code==='permission-denied'?'La cuenta o la acción ya no tienen permiso. Conserva tu candidato; tus revisiones no se borraron.': 'Confirmación no disponible. El commit podría existir: el reintento inspeccionará el recibo y conservará el mismo ID.';}
    this.emit();
  }
  // A sequence is a local protocol only. Remote v1 receipts and candidates are unchanged.
  private encodeSequence():string {
    const raw=JSON.stringify({format:'fullhouse-async-work',version:1,project:this.project,uid:this.uid,scope:this.prefix,confirmed:this.confirmed,pending:this.pending,queued:this.queued} satisfies Sequence);
    if(new TextEncoder().encode(raw).length>SEQUENCE_LIMIT)throw Error('La secuencia supera el límite local. Exporta antes de continuar.');return raw;
  }
  private async decodeSequence(raw:string):Promise<Sequence>{
    if(typeof raw!=='string'||new TextEncoder().encode(raw).length>SEQUENCE_LIMIT)throw Error('Secuencia demasiado grande.');
    const q=JSON.parse(raw) as Sequence;
    if(q.format!=='fullhouse-async-work'||q.version!==1||q.project!==this.project||q.uid!==this.uid||q.scope!==this.prefix||q.queued!==null&&typeof q.queued!=='string'||!q.pending&&q.queued!==null)throw Error('La secuencia no pertenece a esta cuenta/alcance.');
    q.confirmed=await this.checkRevision(q.confirmed);
    if(q.pending)this.decode(JSON.stringify({format:1,project:q.project,uid:q.uid,scope:q.scope,confirmed:q.confirmed,pending:q.pending}),q.pending.operationId);
    if(q.queued!==null&&canonical(q.queued)!==q.queued)throw Error('La copia posterior fue alterada.');return q;
  }
  private newPending(backup:string,kind:'save'|'restore'='save',restoreRevision?:string,baseRevision=this.confirmed?.revisionId||null):Pending{
    const operationId=this.makeId();if(!id(operationId)||operationId===baseRevision||operationId===this.pending?.operationId||this.store.getItem(this.key(operationId))!==null)throw Error('Identidad de operación incompatible o reutilizada.');
    return Object.freeze({kind,operationId,baseRevision,backup,...(kind==='restore'?{restoreRevision}: {})});
  }
  private stageSequence(raw:string,kind:'save'|'restore',restoreRevision?:string){
    if(kind==='restore'&&(this.hasPending||!id(restoreRevision)))throw Error('Resuelve la secuencia antes de restaurar.');
    const backup=canonical(raw);
    if(this.pending){if(kind!=='save')throw Error('No se puede agrupar una restauración.');this.queued=backup;}
    else this.pending=this.newPending(backup,kind,restoreRevision);
    this.localOutstanding=true;this.durability='memory';if(this.phase!=='error')this.phase='pending';
    this.message='Protegiendo cambios en este dispositivo…';void this.flushSequence().catch(()=>{});this.emit();
  }
  private flushSequence():Promise<void>{
    if(this.persisting)return this.persisting;
    this.durability='writing';this.emit();
    this.persisting=Promise.resolve().then(async()=>{
      if(this.localConflict)throw Object.assign(Error('Exporta la copia de esta pestaña y recarga antes de conciliar.'),{code:'local-conflict'});
      while(this.encodeSequence()!==this.sequenceRaw){
        const raw=this.encodeSequence();await this.store.compareSequence!(this.prefix+'async-work',this.sequenceRaw,raw);this.sequenceRaw=raw;
      }
      this.durability='durable';this.localOutstanding=false;
    }).catch(e=>{this.localConflict||=(e as {code?:string}).code==='local-conflict';this.durability='error';this.phase=this.localConflict?'conflict':'error';this.message=this.localConflict?'Otra pestaña cambió la secuencia. Exporta esta copia antes de recargar; no se combinó ni sustituyó trabajo.':'No se confirmó la copia en este dispositivo. Los cambios siguen en memoria: reintenta o exporta antes de cerrar.';throw e;}).finally(()=>{this.persisting=null;this.emit();});return this.persisting;
  }
  // Ordinary edits return immediately, but neither sending nor clearing drafts may precede this barrier.
  async protect():Promise<void>{if(this.asyncSaves)await this.flushSequence();else await this.persistCandidate();}
  syncSoon(){
    if(!this.asyncSaves){void this.retry();return;}
    if(this.syncTimer)clearTimeout(this.syncTimer);
    this.syncTimer=setTimeout(()=>{this.syncTimer=null;if(this.active()&&this.phase!=='error'&&this.phase!=='conflict')void this.retry();},400);
  }
  pauseScheduledSync(){if(this.syncTimer)clearTimeout(this.syncTimer);this.syncTimer=null;}
  private async drainSequence():Promise<void>{
    try{
      this.requireActive();await this.flushSequence();
      const acquired=await this.syncLock('fullhouse-sync:'+this.prefix,async()=>{
        this.requireActive();await this.flushSequence();
        while(this.pending){
          this.requireActive();await this.flushSequence();this.requireActive();await this.store.checkSequence!(this.prefix+'async-work',this.sequenceRaw!);
          const p=this.pending,expected=await digest(p.backup);this.requireActive();this.phase='confirming';this.message='Sincronizando. Puedes seguir trabajando; la confirmación remota está pendiente.';this.emit();
          let receipt:Receipt|null;
          try{receipt=await this.api.inspect(p.operationId);}catch(e){if((e as {code?:string}).code!=='failed-precondition'||!this.api.verifyCandidate)throw e;receipt=await this.api.verifyCandidate({operationId:p.operationId,baseRevision:p.baseRevision,backup:p.backup,kind:p.kind,restoreRevision:p.restoreRevision||null});}
          this.requireActive();
          if(receipt===null){receipt=p.kind==='restore'?await this.api.restore({operationId:p.operationId,baseRevision:p.baseRevision,restoreRevision:p.restoreRevision!}):await this.api.save({operationId:p.operationId,baseRevision:p.baseRevision,backup:p.backup});this.requireActive();}
          if(!receipt||receipt.operationId!==p.operationId||receipt.revisionId!==p.operationId||receipt.baseRevision!==p.baseRevision||!Number.isSafeInteger(receipt.sequence)||receipt.sequence<1||receipt.backupHash!==expected)throw Error('El recibo no corresponde al candidato enviado.');
          await this.flushSequence();this.requireActive();
          // Promote the latest durable tail only after the exact preceding receipt.
          const next=this.queued?this.newPending(this.queued,'save',undefined,receipt.revisionId):null;
          this.confirmed={revisionId:receipt.revisionId,backup:p.backup,backupHash:expected};
          this.pending=next;this.queued=null;this.localOutstanding=true;
          await this.flushSequence();this.requireActive();
        }
        this.phase='confirmed';this.message='Todo guardado: confirmación remota y huella verificadas.';
      });
      if(!acquired){this.phase='error';this.message='Otra pestaña está sincronizando esta cuenta. La copia local permanece protegida; reintenta al terminar.';}
    }catch(e){
      const code=(e as {code?:string}).code;this.localConflict||=code==='local-conflict';this.phase=this.localConflict||code==='failed-precondition'||code==='already-exists'?'conflict':'error';
      if(this.durability!=='error')this.message=this.phase==='conflict'?'Hay un conflicto. Se conserva la secuencia completa; exporta y elige explícitamente qué versión recuperar.':code==='coordination-unavailable'?'Este navegador no permite coordinar pestañas. Los cambios permanecen en este dispositivo; expórtalos o usa un navegador compatible.':code==='permission-denied'?'La cuenta ya no tiene permiso para esta acción. Conserva la secuencia y revisa tu acceso; no se borraron datos.':code==='resource-exhausted'?'Se alcanzó una cuota o límite de capacidad o protección. Conserva la secuencia, consulta el plan y reintenta explícitamente cuando se resuelva.':code==='session-changed'?'La sesión cambió. La secuencia sigue vinculada a la cuenta original; vuelve a ella para inspeccionar el recibo.':'Requiere atención. La confirmación puede existir: conserva los cambios y reintenta para inspeccionar el mismo recibo.';
    }finally{this.emit();}
  }
  private async useServerSequence(){
    if(this.localConflict)throw Error('Otra pestaña cambió la copia local. Exporta esta secuencia y recarga; no sobrescribiremos su trabajo.');
    this.resolving=true;this.emit();
    try{
      const latest=await this.checkRevision(await this.api.read(null));this.requireActive();
      if(this.pending){await this.flushSequence();const raw=this.encodeSequence();await this.store.persist!(this.prefix+'recovery:'+this.pending.operationId,raw);this.requireActive();}
      this.confirmed=latest;this.observed=latest;this.pending=null;this.queued=null;await this.flushSequence();this.requireActive();this.ready=true;this.phase='confirmed';this.message='Versión del servidor cargada. La secuencia anterior completa permanece en recuperación.';
    }finally{this.resolving=false;this.emit();}
  }
  private async recoverSequence(raw:string,consent:boolean){
    this.requireActive();if(!consent||this.hasPending||this.busy)throw Error('La recuperación requiere consentimiento y ninguna secuencia pendiente.');
    this.resolving=true;this.emit();try{const q=await this.decodeSequence(raw);this.requireActive();if(!q.pending)throw Error('El paquete no contiene trabajo pendiente.');this.confirmed=q.confirmed;this.pending=Object.freeze({...q.pending});this.queued=q.queued;this.ready=true;await this.flushSequence();this.phase='pending';this.message='Secuencia recuperada sin enviarla. Reintenta para inspeccionar el recibo original.';}finally{this.resolving=false;this.emit();}
  }
  async preview(revisionId:string):Promise<Revision>{this.requireActive();if(!id(revisionId))throw Error('Identidad de revisión inválida.');const r=await this.checkRevision(await this.api.read(revisionId));this.requireActive();if(!r||r.revisionId!==revisionId)throw Error('No se encontró esa revisión propia.');return r;}
  async restore(revisionId:string,consent:boolean):Promise<void>{if(!consent)throw Error('La restauración requiere confirmación explícita.');if(this.hasPending||this.blocked())throw Error(this.blocked()||'Resuelve primero la secuencia pendiente.');this.resolving=true;this.emit();try{const r=await this.preview(revisionId);this.resolving=false;this.stage(r.backup,'restore',revisionId);}finally{this.resolving=false;this.emit();}}
  async useServer(consent:boolean):Promise<void>{
    this.requireActive();if(!consent||this.busy)throw Error('Confirma la recuperación cuando no haya peticiones en curso.');
    if(this.asyncSaves){await this.useServerSequence();return;}this.resolving=true;this.emit();
    try{const latest=await this.checkRevision(await this.api.read(null));this.requireActive();
    if(this.pending){await this.persistCandidate();this.requireActive();const key=this.key(this.pending.operationId),raw=this.store.getItem(key);if(raw===null)throw Error('Falta la copia local del candidato.');const archive=this.prefix+'recovery:'+this.pending.operationId,old=this.store.getItem(archive);if(old!==null&&old!==raw)throw Error('La copia de recuperación no coincide.');if(this.store.archivePersisted){await this.store.archivePersisted(key,archive,raw);this.requireActive();}else{this.store.setItem(archive,raw);this.store.removeItem(key);}}
    this.confirmed=latest;this.observed=latest;this.pending=null;this.ready=true;this.phase='confirmed';this.message='Versión del servidor cargada por tu indicación. El candidato anterior conserva su copia de recuperación.';
    }finally{this.resolving=false;this.emit();}
  }
  exportCandidate():string{this.requireActive();if(!this.pending&&!(this.asyncSaves&&this.localOutstanding))throw Error('No hay candidato pendiente.');return this.workingRaw;}
  exportPending():string{this.requireActive();if(this.asyncSaves){if(!this.pending&&!this.localOutstanding)throw Error('No hay secuencia pendiente.');return this.encodeSequence();}if(!this.pending||!this.journalRaw)throw Error('No hay paquete pendiente en memoria.');return this.journalRaw;}
  async recoverPacket(raw:string,consent:boolean):Promise<void>{if(typeof raw!=='string'||new TextEncoder().encode(raw).length>SEQUENCE_LIMIT)throw Error('Paquete demasiado grande.');if(this.asyncSaves&&JSON.parse(raw)?.format==='fullhouse-async-work'){await this.recoverSequence(raw,consent);return;}if(typeof raw!=='string'||new TextEncoder().encode(raw).length>JOURNAL_LIMIT)throw Error('Paquete demasiado grande.');const j=JSON.parse(raw);await this.copyLegacy(j?.pending?.operationId,raw,consent);}
  async copyLegacy(op:string,raw:string,consent:boolean):Promise<void>{this.requireActive();if(this.asyncSaves){const j=this.decode(raw,op);await this.recoverSequence(JSON.stringify({format:'fullhouse-async-work',version:1,project:this.project,uid:this.uid,scope:this.prefix,confirmed:j.confirmed,pending:j.pending,queued:null}),consent);return;}if(!consent||this.pending||this.busy||!this.store.importLegacy)throw Error('La copia requiere confirmación y ninguna operación en curso.');this.resolving=true;this.emit();try{const j=this.decode(raw,op);await this.checkRevision(j.confirmed);this.requireActive();await this.store.importLegacy(this.key(op),raw,await digest(raw));this.requireActive();this.resolving=false;await this.open(op);}finally{this.resolving=false;this.emit();}}
  exportOriginal(op:string):string{this.requireActive();if(!id(op))throw Error('Identidad incompatible.');const raw=this.store.getItem(this.key(op));if(raw===null)throw Error('Candidato no encontrado.');return raw;}
  listRecoveries():string[]{this.requireActive();const result:string[]=[];for(let n=0;n<this.store.length;n++){const key=this.store.key(n);if(key?.startsWith(this.prefix+'recovery:')){const op=key.slice((this.prefix+'recovery:').length);if(id(op))result.push(op);}}return result.sort();}
  exportRecoveryPacket(op:string):string{this.requireActive();if(!id(op))throw Error('Copia incompatible.');const raw=this.store.getItem(this.prefix+'recovery:'+op);if(!raw)throw Error('Copia no encontrada.');return raw;}
  exportRecovery(op:string):string{this.requireActive();if(!id(op))throw Error('Copia incompatible.');const raw=this.store.getItem(this.prefix+'recovery:'+op);if(!raw)throw Error('Copia no encontrada.');const j=JSON.parse(raw);if(j.format==='fullhouse-async-work'){if(!this.asyncSaves)throw Error('Secuencia incompatible.');const q=JSON.parse(raw) as Sequence;if(q.project!==this.project||q.uid!==this.uid||q.scope!==this.prefix||q.pending?.operationId!==op)throw Error('Copia de otra cuenta.');return canonical(q.queued||q.pending.backup);}
    if(j.format!==1||j.uid!==this.uid||j.project!==this.project||j.pending.operationId!==op)throw Error('Copia de otra identidad.');return canonical(j.pending.backup);}
}
