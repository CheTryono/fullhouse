import type {AuthPort} from '../auth/firebase';
import {authError} from '../auth/errors';
import {RemoteSession,JOURNAL_LIMIT,SEQUENCE_LIMIT,digest} from './session';
import {previewLocalErasure,executeLocalErasure,exportLocalErasure,cancelLocalErasure,localErasureDiagnostic,LocalInspectionError,type LocalErasurePlan} from './local-erasure';
import {activityReport,readActivityReport} from './activity-report';
import {confirmedView,readOnlyPort} from './confirmed-view';
import {requestOwnDeletion,reconfirmOwnDeletion,type ExportDecision} from './account-deletion';
import {downloadSegment,segmentReport,type SegmentCursor} from './history-segments';
import {historyArchive,type HistoryArchive} from './history-archive';
import type {Revision} from './session';
import {newPhotoCount} from './photo-recovery';
import {plannerPort} from './planner-port';
import {DurableWorkStore,type DraftRow,type PhotoRow} from './durable-store';
import {DraftCheckpoints} from './drafts';
import preferences from '../beta/preferences.cjs';
export interface WorkspaceOptions {
 authManaged?:boolean; // Optional account presentation owns login; logout guard stays here.
 commercial?:boolean;
 authorizeImages?:(session:RemoteSession)=>Promise<boolean>;
 requestDeletion?:(session:RemoteSession,input:any)=>Promise<any>;
 segment?:(session:RemoteSession,input:any)=>Promise<any>;
 archive?:(session:RemoteSession)=>Promise<HistoryArchive>;
 summary?:(session:RemoteSession)=>string;
 history?:(session:RemoteSession,before:string|null)=>Promise<{rows:Array<{revisionId:string;sequence:number;createdAtMs:number}>;next:string|null}>;
 preferences?:(session:RemoteSession)=>{read():Promise<{revision:number;values:Record<string,string>}>;save(base:number,values:Record<string,string>):Promise<{revision:number;values:Record<string,string>}>};
 refreshConfirmed?:boolean;
 buildId?:string;
 connected?:boolean;
 basePath?:string;
 create:(uid:string,current:()=>any)=>Promise<{session:RemoteSession;store:DurableWorkStore;active:()=>boolean}>;
 images?:(session:RemoteSession)=>boolean;
 onSession?:(context:{session:RemoteSession;store:DurableWorkStore;active:()=>boolean;hasPlanner:()=>boolean})=>void;
 onPlanner?:(context:{planner:any;session:RemoteSession;store:DurableWorkStore;frame:HTMLIFrameElement;active:()=>boolean;busy:()=>boolean;confirm:(title:string,text:string,label:string)=>Promise<boolean>;reload:()=>void;exclusive:<T>(run:()=>Promise<T>)=>Promise<T>})=>void;
}
export function startPlannerWorkspace(access:Promise<Pick<AuthPort,'user'|'watch'|'logout'|'login'>>,options:WorkspaceOptions){
const root=document.getElementById('workspace')!,status=document.getElementById('remote-status')!,login=document.getElementById('login') as HTMLFormElement;
const message=document.getElementById('message')!,leases=new Map<string,Lease>(),retired=new Set<Lease>();
type Port=Pick<AuthPort,'user'|'watch'|'logout'|'login'>;
interface Lease {deletionDecision:''|ExportDecision;segmentCursor:SegmentCursor;segmentComplete:boolean;erasePlan:LocalErasurePlan|null;eraseReport:ReturnType<typeof localErasureDiagnostic>|null;eraseTabs:boolean;eraseExport:boolean;archiveSources:Revision[];archiveFrom:string;archiveTo:string;readerPlanner:any;reader:Revision|null;readerFrame:HTMLIFrameElement|null;recoveryOpen:boolean;active:()=>boolean;uid:string;frame:HTMLIFrameElement;session:RemoteSession;store:DurableWorkStore;drafts:DraftCheckpoints|null;draftRows:DraftRow[];photoRows:PhotoRow[];volatile:Map<string,{file:File;context:PhotoRow['context']}>;legacy:Array<{op:string;raw:string}>;legacyIssue:string;planner:any;tasks:number;resolvers:Array<()=>void>;loaded:boolean;revisionDraft:string;confirming:boolean;revisions:Array<{revisionId:string;sequence:number;createdAtMs:number}>;cursor:string|null}
const preferenceBases=new WeakMap<RemoteSession,number>();
let port:Port,current:Lease|null=null,epoch=0,uiBusy=false;
let pendingConfirmation:{lease:Lease;cancel:()=>void}|null=null;
const valid=(lease:Lease)=>current===lease&&port.user?.uid===lease.uid&&port.user.emailVerified===true&&lease.active();
function button(text:string,run:()=>void,disabled=false){const b=document.createElement('button');b.type='button';b.className='btn secondary';b.textContent=text;b.disabled=disabled;b.onclick=run;return b;}
function download(name:string,raw:string,mime='application/json'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:mime}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function downloadPhoto(name:string,blob:Blob){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function copies(lease:Lease){
  const prefix=lease.store.prefix+'pending:',legacy=[];
  lease.legacyIssue='';
  try{for(let n=0;n<localStorage.length;n++){const key=localStorage.key(n);if(!key?.startsWith(prefix))continue;const op=key.slice(prefix.length),raw=localStorage.getItem(key);if(raw===null)continue;const marker=lease.store.getItem(lease.store.prefix+'legacy:'+op);if(marker!==await digest(raw))legacy.push({op,raw});}lease.legacy=legacy;}
  catch{lease.legacyIssue='No pudimos inspeccionar las copias 3B anteriores. Las escrituras están bloqueadas; no borramos fuentes.';}
  lease.draftRows=lease.drafts?await lease.drafts.list():(await lease.store.drafts()).filter(row=>{try{return JSON.parse(row.raw).hasWork===true;}catch{return true;}});lease.photoRows=await lease.store.photos();if(valid(lease))render();
}
const legacyBlocked=(l:Lease)=>l.legacyIssue||(l.legacy.length?'Hay candidatos 3B en localStorage. Exporta y copia explícitamente cada uno antes de continuar.':'');
async function act(run:()=>Promise<void>,working=''){if(uiBusy)return;uiBusy=true;message.textContent=working;render();try{await run();}catch(e){message.textContent=(e as Error).message;}finally{uiBusy=false;render();}}
function mount(lease:Lease){if(!lease.loaded&&lease.session.ready){lease.loaded=true;lease.frame.src=(options.basePath||'/')+'planner.html';root.append(lease.frame);}}
function refreshPlanner(lease:Lease){if(lease.planner&&!lease.planner.hasUnsavedChanges()){lease.planner.close(true);lease.planner.retryLocalLoad();}}
const sameScope=(lease:Lease)=>valid(lease)&&lease.session.uid===lease.uid&&lease.store.uid===lease.uid&&lease.session.project===lease.store.project;
function sessionHooks(lease:Lease){options.onSession?.({session:lease.session,store:lease.store,active:()=>sameScope(lease),hasPlanner:()=>!!lease.planner});}
function parentConfirmation(lease:Lease,title:string,text:string,label:string):Promise<boolean>{
 if(pendingConfirmation)throw Error('Termina o cancela la confirmación anterior.');
 const dialog=document.createElement('dialog'),heading=document.createElement('h2'),body=document.createElement('p'),scope=document.createElement('p'),cancel=button('Cancelar',()=>finish(false)),accept=button(label,()=>finish(true)),prior=document.activeElement;
 heading.id='fullhouse-account-confirm-title';heading.textContent=title;body.id='fullhouse-account-confirm-text';body.textContent=text;scope.id='fullhouse-account-confirm-scope';scope.textContent='Cuenta: '+(port.user?.email||'cuenta autenticada')+' · Ámbito: '+lease.session.project;
 dialog.setAttribute('aria-labelledby',heading.id);dialog.setAttribute('aria-describedby',body.id+' '+scope.id);dialog.setAttribute('aria-modal','true');dialog.dataset.accountConfirmation='true';Object.assign(dialog.style,{maxWidth:'min(36rem, calc(100vw - 2rem))',padding:'1.25rem',borderRadius:'12px',overflowWrap:'anywhere'});dialog.append(heading,body,scope,cancel,accept);cancel.autofocus=true;
 let settle:(value:boolean)=>void,done=false;const answer=new Promise<boolean>(resolve=>{settle=resolve;});
 function finish(value:boolean){if(done)return;done=true;pendingConfirmation=null;dialog.oncancel=null;dialog.onclose=null;try{if(dialog.open)dialog.close();}catch{}dialog.remove();if(sameScope(lease)&&prior instanceof HTMLElement&&prior.isConnected)prior.focus();settle(value);}
 pendingConfirmation={lease,cancel:()=>finish(false)};dialog.oncancel=event=>{event.preventDefault();finish(false);};dialog.onclose=()=>finish(false);document.body.append(dialog);
 try{dialog.showModal();cancel.focus();}catch{finish(false);throw Error('No se pudo abrir la confirmación. No se autorizó ninguna eliminación.');}return answer;
}
async function confirm(lease:Lease,title:string,text:string,label:string,independent=false){
 if(!sameScope(lease))throw Error('La sesión o el ámbito cambió. No se autorizó la acción; vuelve a comprobar tu cuenta.');
 if(lease.session.asyncSaves)lease.session.pauseScheduledSync();
 lease.confirming=true;let accepted=false;
 try{
  if(independent||!lease.planner)accepted=await parentConfirmation(lease,title,text,label);
  else{if(lease.reader){lease.reader=null;render();}const answer=lease.planner.askConfirm(title,text,label);lease.frame.inert=false;lease.frame.scrollIntoView({block:'center'});accepted=await answer;}
  if(!sameScope(lease))throw Error('La sesión o el ámbito cambió. No se autorizó la acción para la cuenta anterior.');
  if(!accepted)message.textContent='Acción cancelada. No se eliminaron copias ni se autorizó la modificación.';return accepted;
 }finally{lease.confirming=false;render();}
}

function render(){
  status.setAttribute('aria-busy',String(uiBusy));
  const recoveryOpen=current?.recoveryOpen||false;
  status.replaceChildren();
  for(const lease of [...leases.values(),...retired]){if(lease.readerFrame)lease.readerFrame.hidden=!valid(lease)||!lease.reader;lease.frame.hidden=!valid(lease)||!!lease.reader;lease.frame.inert=!valid(lease)||(!lease.confirming&&((lease.session.asyncSaves?!!lease.session.blocked():lease.session.hasPending)||lease.tasks>0||!!legacyBlocked(lease)));}
  if(!current)return;
  const lease=current,s=lease.session;mount(lease);
  const title=document.createElement('strong');title.textContent='Estado remoto: '+({pending:'Pendiente',confirming:'Confirmando',confirmed:'Confirmado',error:'Error',conflict:'Conflicto'}[s.phase]);title.dataset.phase=s.phase;
  if(s.asyncSaves){title.dataset.syncState=s.syncState;title.textContent=({protecting:'Protegiendo cambios',device:'Guardado en este dispositivo',syncing:'Sincronizando',saved:'Todo guardado',attention:'Requiere atención'}[s.syncState]);}
  const detail=document.createElement('p');detail.textContent=s.message;
  const revision=document.createElement('p');revision.textContent='Última revisión confirmada conocida: '+(s.confirmed?.revisionId||'ninguna');
  status.append(title,detail);
  if(lease.reader||s.hasPending&&s.confirmed)status.append(button(lease.reader?'Volver al candidato y recuperación':'Consultar confirmados (solo lectura)',()=>{void act(async()=>{if(lease.reader){lease.reader=null;return;}lease.reader=await confirmedView(s.confirmed,()=>valid(lease));if(lease.readerFrame){lease.readerFrame.remove();lease.readerFrame=null;}if(!lease.readerFrame){lease.readerFrame=document.createElement('iframe');lease.readerFrame.className='planner-frame';lease.readerFrame.title='Revisión confirmada · solo lectura';lease.readerFrame.src=(options.basePath||'/')+'planner.html';root.append(lease.readerFrame);}});},disabledForConsultation()));
  function disabledForConsultation(){return uiBusy||s.busy||lease.tasks>0;}
  if(lease.reader){const n=document.createElement('p');n.textContent='SOLO LECTURA · revisión confirmada conocida '+lease.reader.revisionId+'. Puede ser anterior a la cabeza del servidor. El candidato permanece intacto.';n.dataset.confirmedView='true';status.append(n);for(const [page,label]of [['metas','Ver metas'],['rutinas','Ver rutinas'],['calendario','Ver calendario'],['progreso','Ver progreso']])status.append(button(label,()=>{if(valid(lease)&&lease.reader)lease.readerPlanner?.route(page);},!lease.readerPlanner));}
  if(options.commercial){const p=document.createElement('p');p.textContent=options.summary?.(s)||'Comprobando el plan de la cuenta…';status.append(p);}else status.append(revision);
  if(s.pending){const op=document.createElement('p');op.textContent='Candidato: '+s.pending.operationId;op.dataset.operation=s.pending.operationId;if(!options.commercial)status.append(op);}
  const local=document.createElement('p');local.dataset.local=s.pending?s.durability:'none';local.textContent='Copia local del candidato: '+(s.pending?{memory:'solo en memoria',writing:'escritura en curso; aún no confirmada',durable:'transacción IndexedDB confirmada; no equivale a guardado remoto',error:'falló: sigue en memoria, exporta antes de cerrar'}[s.durability]:'sin candidato');status.append(local);
  const disabled=uiBusy||s.busy||s.phase==='confirming'||lease.tasks>0;
  status.append(button('Reintentar / inspeccionar recibo',()=>{void act(()=>s.retry());},disabled||!s.hasPending));
  if(options.refreshConfirmed&&s.ready&&!s.hasPending)status.append(button('Actualizar desde la nube',()=>{void act(async()=>{
    if(lease.planner?.hasUnsavedChanges())throw Error('Conserva los formularios antes de cargar otra revisión.');
    await s.open();if(valid(lease))refreshPlanner(lease);
  });},disabled));
  if(options.preferences&&s.ready){
    const api=options.preferences(s);
    const localKey=(name:string)=>s.preferencePrefix+s.project+':'+s.uid+':'+name;
    status.append(button('Consultar preferencias en la nube',()=>{void act(async()=>{
      const remote=await api.read();
      if(!valid(lease))return;
      preferenceBases.set(s,remote.revision);
      if(!await confirm(lease,'Usar preferencias de la nube','Puedes conservar las preferencias de este dispositivo o aplicar las de tu cuenta al volver a abrir el Planner.','Usar preferencias',true))return;
      if(!valid(lease)||!preferences.validPreferences(remote.values))throw Error('Preferencias no verificables.');
      for(const [name,value] of Object.entries(remote.values))localStorage.setItem(localKey(name),value);
      message.textContent='Preferencias guardadas en este dispositivo. Se aplican al volver a abrir el Planner.';
    });},disabled));
    status.append(button('Guardar preferencias en la nube',()=>{void act(async()=>{
      const base=preferenceBases.get(s);
      if(base===undefined)throw Error('Consulta primero la revisión de preferencias en la nube.');
      if(!await confirm(lease,'Guardar preferencias','La selección actual de este dispositivo sustituirá las preferencias de la revisión consultada.','Guardar preferencias',true)||!valid(lease))return;
      const values=Object.fromEntries(preferences.preferenceKeys.flatMap((name:string)=>{
       const value=localStorage.getItem(localKey(name));return value===null?[]:[[name,value]];
      }));
      if(!preferences.validPreferences(values))throw Error('Hay preferencias no compatibles. No se enviaron datos.');
      const result=await api.save(base,values);
      if(valid(lease)){preferenceBases.set(s,result.revision);message.textContent='Preferencias confirmadas en la nube.';}
    });},disabled));
  }
  status.append(button('Exportar candidato v1',()=>{try{download('fullhouse-candidato-v1.json',s.exportCandidate());}catch(e){message.textContent=(e as Error).message;}},!s.hasPending));
  status.append(button('Exportar paquete pendiente',()=>{try{download('fullhouse-paquete-pendiente.json',s.exportPending());}catch(e){message.textContent=(e as Error).message;}},!s.hasPending));
  status.append(button('Usar versión del servidor',()=>{void act(async()=>{
    if(lease.planner?.hasUnsavedChanges())throw Error('Conserva primero los formularios y notas sin enviar; no los sustituiremos.');
    if(!await confirm(lease,'Cargar versión del servidor','Se conservará el candidato enviado en una copia local de recuperación. Esto no cancela peticiones que ya estén procesándose en el servidor ni sobrescribe sus datos. Exporta también tu candidato antes de continuar.','Cargar versión'))return;
    await s.useServer(true);refreshPlanner(lease);
  });},disabled));
  const input=document.createElement(options.commercial?'select':'input') as HTMLInputElement|HTMLSelectElement;input.id='revision-id';input.setAttribute('aria-label','Revisión para recuperar');
  if(options.commercial){const empty=document.createElement('option');empty.value='';empty.textContent='Selecciona una revisión anterior';input.append(empty);for(const row of lease.revisions){const o=document.createElement('option');o.value=row.revisionId;o.textContent='Revisión '+row.sequence+' · '+new Date(row.createdAtMs).toLocaleString();input.append(o);}status.append(button('Ver revisiones de recuperación',()=>{void act(async()=>{const result=await options.history!(s,lease.cursor);if(!valid(lease))return;lease.revisions.push(...result.rows.filter(r=>!lease.revisions.some(old=>old.revisionId===r.revisionId)));lease.cursor=result.next;});},disabled||!options.history));}
  else (input as HTMLInputElement).placeholder='ID de una revisión propia';
  input.value=lease.revisionDraft;input.oninput=()=>{lease.revisionDraft=input.value;};input.onchange=input.oninput;status.append(input,button('Consultar y exportar revisión',()=>{void act(async()=>{const r=await s.preview(input.value.trim());if(!valid(lease))return;download('fullhouse-revision-v1.json',r.backup);});},disabled));
  status.append(button('Restaurar revisión',()=>{const id=input.value.trim();void act(async()=>{
    if(lease.planner?.hasUnsavedChanges())throw Error('Conserva primero los formularios o notas sin enviar.');
    if(!await confirm(lease,'Restaurar revisión','Crearemos una revisión nueva. Las revisiones anteriores seguirán disponibles.','Restaurar'))return;
    await s.restore(id,true);refreshPlanner(lease);await s.retry();
  });},disabled||s.hasPending));
  if(options.commercial){
    const note=document.createElement('p');note.textContent='Descarga tu revisión confirmada, sin borradores ni candidatos. Las fechas de informe filtran solo el HTML; JSON y respaldo conservan la fuente completa. No reúne otras revisiones.';status.append(note);
    for(const [label,kind]of [['Descargar historial HTML','html'],['Descargar historial JSON','json'],['Descargar respaldo completo v1','backup']] as const)status.append(button(label,()=>{void act(async()=>{
      const id=s.confirmed?.revisionId;if(!id)throw Error('Todavía no hay una revisión confirmada que descargar.');
      const revision=await s.preview(id);if(!valid(lease))return;
      if(kind==='backup'){download('fullhouse-respaldo-v1.json',revision.backup);return;}
      const report=await activityReport(revision,lease.archiveFrom||lease.archiveTo?{from:lease.archiveFrom,to:lease.archiveTo}:undefined);if(!valid(lease))return;
      download('fullhouse-historial.'+kind,report[kind],kind==='html'?'text/html;charset=utf-8':'application/json');
    });},disabled||!s.confirmed));
  }
  if(!s.ready){status.append(button('Reintentar carga',()=>{void act(()=>s.open());},uiBusy));for(const op of s.listPending()){status.append(button('Recuperar candidato '+op,()=>{void act(async()=>{await s.open(op);mount(lease);});},uiBusy));status.append(button('Exportar paquete local '+op,()=>{download('fullhouse-paquete-recuperacion.json',s.exportOriginal(op));}));}}
  for(const op of s.listRecoveries()){status.append(button('Exportar candidato archivado '+op,()=>{download('fullhouse-recuperacion-candidato-v1.json',s.exportRecovery(op));}));if(s.asyncSaves)status.append(button('Exportar secuencia archivada '+op,()=>{download('fullhouse-secuencia-recuperacion.json',s.exportRecoveryPacket(op));}));}
  if(options.commercial){
    const range=()=>lease.archiveFrom||lease.archiveTo?{from:lease.archiveFrom,to:lease.archiveTo}:undefined;
    for(const [field,label]of [['archiveFrom','Desde'],['archiveTo','Hasta']] as const){const wrap=document.createElement('label'),input=document.createElement('input');wrap.textContent=label+' (período del informe HTML) ';input.type='date';input.value=lease[field];input.oninput=()=>{lease[field]=input.value;};wrap.append(input);status.append(wrap);}
    if(options.segment){status.append(button(lease.segmentComplete?'Exportación por tramos completada':'Descargar siguiente tramo histórico (JSON y HTML)',()=>{void act(async()=>{const report=await downloadSegment(input=>options.segment!(s,input),lease.uid,lease.segmentCursor,()=>valid(lease),range());if(!valid(lease))return;lease.archiveSources=report.sources;download('fullhouse-tramo-'+report.manifestHash.slice(0,12)+'.json',report.json);download('fullhouse-tramo-'+report.manifestHash.slice(0,12)+'.html',report.html,'text/html;charset=utf-8');lease.segmentCursor=report.next;lease.segmentComplete=report.complete;message.textContent='Tramo verificado: '+report.sources.length+' fuentes y '+report.gaps+' fuentes técnicas ya retiradas. '+(report.complete?'Fin del inventario seleccionado. ':'Quedan tramos: vuelve a pulsar para continuar. ')+'El JSON conserva fuentes exactas; la descarga no prueba custodia permanente.';});},disabled||lease.segmentComplete));status.append(button('Reiniciar selección de tramos',()=>{lease.segmentCursor={after:null,throughSequence:null};lease.segmentComplete=false;render();},disabled));}
    if(options.archive)status.append(button('Descargar archivo histórico disponible',()=>{void act(async()=>{const value=await options.archive!(s);if(!valid(lease))return;const report=await historyArchive(value,range());if(!valid(lease))return;lease.archiveSources=report.sources;download('fullhouse-archivo-historico.json',report.json);download('fullhouse-archivo-historico.html',report.html,'text/html;charset=utf-8');message.textContent='Fuentes verificadas: el HTML reúne registros repetidos y conserva sus valores distintos. JSON y respaldos mantienen las fuentes completas. Verifica y custodia las copias; no se eliminó información.';});},disabled));
    const offline=document.createElement('label'),archiveFile=document.createElement('input');offline.textContent='Consultar archivo histórico local (sin importar al Planner) ';archiveFile.type='file';archiveFile.accept='.json,application/json';archiveFile.onchange=()=>{const file=archiveFile.files?.[0];if(!file)return;void act(async()=>{if(file.size>48*1024*1024)throw Error('Archivo fuera del presupuesto de consulta.');const raw=await file.text();if(!valid(lease))return;const value=JSON.parse(raw),report=value?.format==='fullhouse-history-segment'?await segmentReport(value,lease.uid,range()):value?.format==='fullhouse-activity-report'?await readActivityReport(value,range()):await historyArchive(value,range());if(!valid(lease))return;lease.archiveSources=report.sources;download('fullhouse-archivo-consulta.html',report.html,'text/html;charset=utf-8');message.textContent='Archivo verificado; HTML solicitado. No se importó información ni se modificó el candidato.';});};offline.append(archiveFile);status.append(offline);
    if(lease.archiveSources.length){const select=document.createElement('select');select.setAttribute('aria-label','Fuente del archivo para respaldo v1');for(const [i,source]of lease.archiveSources.entries()){const o=document.createElement('option');o.value=String(i);o.textContent='Fuente verificada '+(i+1);select.append(o);}status.append(select,button('Descargar respaldo v1 de esta fuente',()=>{if(valid(lease))download('fullhouse-fuente-v1.json',lease.archiveSources[Number(select.value)].backup);}));}
  }
  if(options.requestDeletion){const label=document.createElement('label'),select=document.createElement('select');label.textContent='Antes de solicitar eliminar la cuenta de ensayo: ';select.setAttribute('aria-label','Decisión de exportación de cuenta');for(const [value,text]of [['','Elige una opción'],['downloaded','He verificado mi copia exportada'],['declined','Renuncio a descargar otra copia']]){const o=document.createElement('option');o.value=value;o.textContent=text;select.append(o);}select.value=lease.deletionDecision;select.onchange=()=>{lease.deletionDecision=select.value as ''|ExportDecision;};label.append(select);status.append(label,button('Solicitar eliminación de mi cuenta de ensayo',()=>{void act(async()=>{if(!lease.deletionDecision)throw Error('Confirma la copia o renuncia explícita.');if(!await confirm(lease,'Solicitar eliminación de cuenta','Registraremos tu solicitud. Requiere acceso reciente; no elimina datos ni fotos ahora. Un operador revisará y autorizará la eliminación física por separado.','Confirmar solicitud'))return;const result=await requestOwnDeletion(s,lease.store,input=>options.requestDeletion!(s,input),lease.deletionDecision,()=>valid(lease));if(valid(lease))message.textContent='Solicitud confirmada: '+result.operationId+'. No se eliminaron datos ni fotografías. Conserva este ID para el operador.';});},disabled||s.hasPending));}
  if(options.requestDeletion&&lease.store.getItem(lease.store.prefix+'account-delete-request'))status.append(button('Reconfirmar eliminación con una solicitud nueva',()=>{void act(async()=>{
    if(!lease.deletionDecision)throw Error('Confirma tu decisión de exportación.');const prior=JSON.parse(lease.store.getItem(lease.store.prefix+'account-delete-request')!);
    if(!await confirm(lease,'Nueva solicitud de eliminación','Úsalo solo después de inspeccionar la solicitud anterior caducada. Conservaremos su ID y crearemos otra solicitud con consentimiento nuevo. Sal y vuelve a entrar para reautenticarte; el servidor exige acceso de los últimos cinco minutos. No elimina datos ahora.','Reconfirmar solicitud'))return;
    const result=await reconfirmOwnDeletion(s,lease.store,input=>options.requestDeletion!(s,input),lease.deletionDecision,()=>valid(lease),prior.operationId,true);if(valid(lease))message.textContent='Nueva solicitud confirmada: '+result.operationId+'. La anterior se conserva; no se eliminaron datos.';
  });},disabled||s.hasPending));
  if(options.commercial){
    status.append(button('Preparar eliminación local de esta cuenta',()=>{void act(async()=>{
      if(s.busy||s.asyncSaves&&s.hasPending||lease.tasks)throw Error('Resuelve la sincronización o recuperación antes de preparar la eliminación local.');if(lease.erasePlan)cancelLocalErasure(lease.erasePlan);lease.erasePlan=null;lease.eraseTabs=false;lease.eraseExport=false;let factory:IDBFactory|undefined;
      try{factory=lease.store.localDatabaseFactory();await lease.drafts?.flush();let storage:Storage;try{storage=localStorage;}catch{throw new LocalInspectionError('localstorage-inaccessible');}lease.erasePlan=await previewLocalErasure(factory,s.project,lease.uid,lease.store.databaseName,()=>valid(lease),storage);lease.eraseReport=localErasureDiagnostic(null,factory);if(valid(lease))message.textContent='Revisión local preparada. Todavía no se eliminaron copias; descarga y revisa el alcance antes de confirmar.';}
      catch(e){lease.eraseReport=localErasureDiagnostic(e,factory);throw e;}
    },'Comprobando las copias locales de esta cuenta… No cierres la página; todavía no se elimina nada.');},disabled));
    if(lease.eraseReport)status.append(button('Descargar diagnóstico de almacenamiento local',()=>{if(valid(lease))download('fullhouse-diagnostico-local.json',JSON.stringify(lease.eraseReport,null,2));},disabled));
    if(lease.erasePlan){const plan=lease.erasePlan,p=document.createElement('p');p.textContent='Eliminación local: '+plan.records+' copias en '+plan.databases.length+' bases; '+plan.photoBytes+' bytes de originales. No elimina nube, otras cuentas ni fullhouse-v01. '+(plan.enumerationComplete?'':'Solo se pudo inspeccionar la base actual; otras bases no verificadas.');status.append(p);
     status.append(button('Descargar copias locales antes de eliminar',()=>{void act(async()=>{download('fullhouse-recuperacion-local-privada.json',await exportLocalErasure(plan));message.textContent='Descarga de recuperación solicitada. Comprueba el archivo antes de aceptar su custodia; no se eliminaron datos.';},'Preparando la exportación local… No cierres la página.');},disabled));
     for(const [field,text]of [['eraseTabs','He cerrado las otras pestañas de esta cuenta'],['eraseExport','He conservado mis copias o renuncio expresamente a conservarlas']] as const){const label=document.createElement('label'),checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=lease[field];checkbox.onchange=()=>{lease[field]=checkbox.checked;};label.append(checkbox,text);status.append(label);}
     status.append(button('Eliminar copias locales revisadas',()=>{void act(async()=>{if(s.asyncSaves&&s.hasPending)throw Error('Resuelve la secuencia antes de eliminar copias locales.');if(!lease.eraseTabs||!lease.eraseExport)throw Error('Confirma cierre de pestañas y conservación o renuncia antes de eliminar.');if(!await confirm(lease,'Eliminar copias locales de esta cuenta','Eliminará candidatos, borradores y originales de los ámbitos revisados de esta cuenta en este navegador. No elimina nube, otras cuentas ni el Planner local anterior.','Eliminar copias locales',true))return;lease.drafts?.pause();try{const result=await executeLocalErasure(plan,{consent:true,otherTabsClosed:true,active:()=>valid(lease),storage:localStorage});download('fullhouse-eliminacion-local-comprobacion.json',JSON.stringify({format:'fullhouse-local-erasure-report-v1',version:1,source:'client-observation',uidHash:await digest(lease.uid),planHash:plan.planHash,...result}));for(const l of [...leases.values(),...retired])if(l.uid===lease.uid){l.drafts?.pause();l.store.close();l.frame.remove();l.readerFrame?.remove();leases.delete(l.uid);retired.delete(l);}current=null;await port.logout();message.textContent=(result.enumerationComplete?'Copias locales revisadas eliminadas. ':'Ámbito actual eliminado; otras bases no verificadas. ')+'Sesión cerrada. Otros dispositivos y exportaciones no se borraron.';}catch(e){lease.drafts?.resume();lease.erasePlan=null;throw e;}});},disabled));
    }
  }
  const recovery=document.createElement('details'),summary=document.createElement('summary');recovery.open=recoveryOpen;summary.textContent='Recuperación local y borradores';summary.onclick=event=>{event.preventDefault();lease.recoveryOpen=!lease.recoveryOpen;render();};recovery.append(summary);status.append(recovery);
  if(legacyBlocked(lease)){const p=document.createElement('p');p.textContent=legacyBlocked(lease);recovery.append(p);if(lease.legacy.length)recovery.open=true;}
  for(const item of lease.legacy){recovery.append(button('Exportar paquete anterior '+item.op,()=>download('fullhouse-paquete-3B.json',item.raw)));recovery.append(button('Copiar paquete anterior '+item.op,()=>{void act(async()=>{if(!await confirm(lease,'Copiar candidato anterior','Copiamos el paquete de esta cuenta a IndexedDB sin eliminar localStorage. No se enviará hasta que inspecciones el recibo.','Copiar'))return;await s.copyLegacy(item.op,item.raw,true);await copies(lease);refreshPlanner(lease);});},disabled||s.hasPending));}
  if(lease.drafts){const p=document.createElement('p');p.dataset.draft=lease.drafts.status;p.textContent=lease.drafts.message;recovery.append(p);
    recovery.append(button('Proteger borrador ahora',()=>{void act(()=>lease.drafts!.flush());}),button('Exportar borrador actual',()=>{void act(async()=>{const raw=await lease.drafts!.exportCurrent();if(valid(lease))download('fullhouse-borrador-recuperacion.json',raw);});}));
  }
  recovery.append(button('Consultar copias locales',()=>{void act(()=>copies(lease));}));
  const label=document.createElement('label'),file=document.createElement('input');label.textContent='Recuperar paquete pendiente de esta cuenta ';file.type='file';file.accept='.json,application/json';file.disabled=disabled||s.hasPending;file.onchange=()=>{const selected=file.files?.[0];if(!selected)return;void act(async()=>{if(selected.size>(s.asyncSaves?SEQUENCE_LIMIT:JOURNAL_LIMIT))throw Error('El paquete supera el límite de recuperación.');if(lease.planner?.hasUnsavedChanges())throw Error('Conserva primero los borradores abiertos.');const raw=await selected.text();if(!valid(lease))throw Error('La sesión cambió. Conserva el archivo.');if(!await confirm(lease,'Recuperar paquete pendiente','Solo admite el mismo proyecto y UID. Conserva su operación y base, sin enviarlo automáticamente ni sobrescribir el servidor. No es una importación de datos locales.','Recuperar paquete'))return;await s.recoverPacket(raw,true);refreshPlanner(lease);});};label.append(file);recovery.append(label);
  for(const row of lease.draftRows){
    const label=row.id+' / '+row.generation,p=document.createElement('p');p.textContent='Borrador '+label;recovery.append(p);
    recovery.append(button('Exportar borrador '+label,()=>download('fullhouse-borrador-recuperacion.json',row.raw)),button('Recuperar borrador '+label,()=>{void act(async()=>{if(!await confirm(lease,'Recuperar borrador','No lo enviaremos. Solo se recupera automáticamente si coinciden cuenta, base, datos, versión de interfaz y zona. Los campos numéricos sin confirmar y revisiones de otro día se mostrarán como texto para copia manual.','Recuperar'))return;const result=await lease.drafts!.restore(row,true);if(!valid(lease))return;message.textContent=result.manual.length?'Texto para recuperar manualmente: '+result.manual.join('\n'):'Borrador recuperado; todavía sin enviar.';});},disabled||!lease.drafts||s.hasPending),button('Eliminar copia de borrador '+label,()=>{void act(async()=>{if(row.id===lease.drafts?.id)throw Error('La copia activa se actualiza automáticamente; no se elimina desde aquí.');if(await confirm(lease,'Eliminar copia local','Eliminará únicamente esta copia del borrador, no registros confirmados. Exporta primero si quieres conservarla.','Eliminar copia')){await lease.store.deleteDraft(row);await copies(lease);}});}));
  }
  for(const row of lease.photoRows){const p=document.createElement('p');p.textContent='Original fotográfico recuperable: '+row.name+' · '+row.context.eventId+' · '+row.context.date+' · '+row.size+' bytes. No acredita que esté adjunto a la actividad.';recovery.append(p,button('Descargar original '+row.id,()=>downloadPhoto(row.name,row.blob)));}
  for(const [id,item] of lease.volatile){const p=document.createElement('p');p.textContent='Foto solo en memoria: '+item.file.name+'. Descárgala antes de cerrar; no fue adjuntada.';recovery.append(p,button('Descargar foto pendiente '+id,()=>downloadPhoto(item.file.name,item.file)),button('Reintentar copia de foto '+id,()=>{void act(async()=>{await lease.store.savePhoto(id,item.context,item.file);lease.volatile.delete(id);await copies(lease);});}));}
  recovery.append(button('Consultar espacio del navegador',()=>{void act(async()=>{const estimate=await navigator.storage?.estimate?.();message.textContent=estimate?'Uso aproximado del origen: '+estimate.usage+' / '+estimate.quota+' bytes. No garantiza espacio para la próxima escritura.':'Estimación no disponible.';});}),button('Solicitar conservación del almacenamiento',()=>{void act(async()=>{const granted=await navigator.storage?.persist?.();message.textContent=granted?'El navegador concedió almacenamiento persistente; aún puedes perderlo al borrar el sitio o el perfil.':'El navegador no concedió persistencia. Conserva exportaciones externas.';});}));
}
(window as any).fullhouseWorkspaceFor=(child:Window)=>{
  const lease=current;if(!lease||!valid(lease))return null;
  if(lease.readerFrame?.contentWindow===child&&lease.reader)return readOnlyPort(lease.reader,()=>valid(lease)&&!!lease.reader,planner=>{lease.readerPlanner=planner;planner.setState({guideOpen:false});const doc=lease.readerFrame!.contentDocument!;const protect=()=>{for(const input of Array.from(doc.querySelectorAll('textarea,input[type=text],input[type=number]')))(input as HTMLInputElement).readOnly=true;for(const input of Array.from(doc.querySelectorAll('input[type=file]')))(input as HTMLInputElement).disabled=true;};new MutationObserver(protect).observe(doc.body,{childList:true,subtree:true});protect();render();});
  if(lease.frame.contentWindow!==child)return null;
  const workspace=plannerPort(lease.session,localStorage,()=>valid(lease),planner=>{
    if(lease.planner)return;lease.planner=planner;lease.drafts=new DraftCheckpoints(planner,lease.session,lease.store,options.buildId??(window as any).FullhouseLabBuild,lease.frame.contentDocument!);lease.drafts.onChange(()=>{if(valid(lease)){const label=status.querySelector<HTMLElement>('[data-draft]');if(label){label.dataset.draft=lease.drafts!.status;label.textContent=lease.drafts!.message;}}});
    if(options.connected){
      // Default connected trial is Free-only; the opt-in acceptance hook supplies images.
      if(!options.commercial&&!options.images?.(lease.session))planner.saveEvidence=async()=>{planner.notice('Las nuevas fotografías en la nube requieren Premium. Este ensayo permite texto; tus fotografías anteriores se conservan.');};
      if(!options.commercial)planner.importData=(event:any)=>{event.target.value='';planner.notice('La importación está desactivada en este ensayo. No se han asociado datos locales a tu cuenta.');};
      planner.reset=()=>{planner.notice('No se restablecen datos desde el ensayo conectado. Usa las revisiones y la recuperación explícita.');};
      const evidence=planner.evidenceSection.bind(planner),react=(lease.frame.contentWindow as any).React;
      if(!options.commercial&&!options.images?.(lease.session))planner.evidenceSection=(...args:any[])=>{const section=evidence(...args);return react.cloneElement(section,{},react.createElement('p',{className:'caption'},'Gratis: sin nuevas fotos en la nube. Fotografías Premium pendientes de validación.'),section.props.children[1]);};
      const labels=()=>{const doc=lease.frame.contentDocument!,pill=doc.querySelector('.topbar .pill');if(pill?.textContent?.includes('Datos locales'))pill.textContent=options.commercial?'Cuenta en la nube · estado arriba':'Ensayo remoto · estado en panel superior';};
      new MutationObserver(labels).observe(lease.frame.contentDocument!.body,{childList:true,subtree:true});labels();
    }
    if(lease.session.asyncSaves){
      // Destructive/replacement actions remain explicit, separate from ordinary edits.
      for(const name of ['importData','deleteGoal','deleteRoutine','deleteEvent','deleteEvidence']){
        const original=planner[name]?.bind(planner);if(original)planner[name]=(...args:any[])=>{if(lease.session.hasPending||lease.session.busy){planner.notice('Espera a la confirmación remota o resuelve la recuperación antes de restaurar o eliminar. Tus cambios se conservan.');return;}return original(...args);};
      }
    }
    const photo=planner.saveEvidence,wait=planner.waitForWorkspaceSession?.bind(planner);let photoChecks=0,photoDenied=false;
    if(options.authorizeImages){
      planner.waitForWorkspaceSession=async()=>{await wait?.();if(photoChecks&&(!valid(lease)||!await options.authorizeImages!(lease.session))){photoDenied=true;throw Error('El permiso de fotografía cambió durante el procesamiento.');}};
      const section=planner.evidenceSection.bind(planner),react=(lease.frame.contentWindow as any).React;
      planner.evidenceSection=(...args:any[])=>{const view=section(...args);if(options.images?.(lease.session))return view;const children=react.Children.toArray(view.props.children);return react.cloneElement(view,{},react.createElement('p',{className:'caption','data-photo-access':'blocked'},'Las nuevas fotografías requieren Premium. Tus fotos anteriores se conservan.'),...children.slice(1));};
    }
    planner.saveEvidence=async(e:any,date:string,stepId:string,file:File)=>{
      if(!valid(lease)||lease.session.blocked()||legacyBlocked(lease))return;
      if(options.connected&&!(options.authorizeImages?await options.authorizeImages(lease.session):options.images?.(lease.session))){if(options.commercial)planner.notice('Las nuevas fotografías en la nube requieren Premium. Las fotografías guardadas siguen disponibles.');else await photo(e,date,stepId,file);return;}
      if(!valid(lease))return;const id=crypto.randomUUID(),context={eventId:e.id,date,stepId,baseRevision:lease.session.confirmed?.revisionId||null};lease.volatile.set(id,{file,context});lease.tasks++;render();
      try{await lease.store.savePhoto(id,context,file);lease.volatile.delete(id);await copies(lease);if(!valid(lease))await new Promise<void>(resolve=>lease.resolvers.push(resolve));if(!valid(lease))return;if(options.authorizeImages&&!await options.authorizeImages(lease.session)){planner.notice('Premium ya no permite esta foto. El original quedó en este dispositivo, disponible en Guardado y recuperación.');return;}photoChecks++;photoDenied=false;try{await photo(e,date,stepId,file);}finally{photoChecks--;}if(photoDenied)planner.notice('El permiso cambió mientras preparábamos la foto. Conservamos el original en este dispositivo; no se añadió una fotografía nueva.');}
      catch{message.textContent='No se completó la foto. Conserva o descarga el original desde recuperación; no afirmamos que esté adjunta.';}
      finally{lease.tasks--;render();}
    };
    options.onPlanner?.({planner,session:lease.session,store:lease.store,frame:lease.frame,active:()=>valid(lease),busy:()=>lease.tasks>0,confirm:(title,text,label)=>confirm(lease,title,text,label),reload:()=>refreshPlanner(lease),exclusive:async<T>(run:()=>Promise<T>)=>{if(!valid(lease)||lease.tasks||lease.session.busy||lease.planner.hasUnsavedChanges())throw Error('Espera a que terminen las operaciones y conserva los formularios sin enviar.');lease.session.pauseScheduledSync();lease.tasks++;render();try{return await run();}finally{lease.tasks--;render();}}});
    void copies(lease).catch(()=>{message.textContent='No pudimos consultar las copias locales.';});render();
  },()=>valid(lease)?Promise.resolve():new Promise<void>(resolve=>lease.resolvers.push(resolve)));
  return {...workspace,storage:{...workspace.storage,setItem:(name:string,value:string)=>{if(name==='fullhouse-v01'&&legacyBlocked(lease))throw Error(legacyBlocked(lease));if(name==='fullhouse-v01'&&options.authorizeImages&&newPhotoCount(value,lease.session.workingRaw)&&!options.images?.(lease.session))throw Error('El permiso de fotografías cambió. Conserva el original y revisa la recuperación; no se enviará una foto nueva sin autorización.');workspace.storage.setItem(name,value);}},persistence:{...workspace.persistence,blocked:()=>legacyBlocked(lease)||workspace.persistence.blocked()}};
};
if(!options.authManaged)login.onsubmit=event=>{event.preventDefault();const email=(document.getElementById('email') as HTMLInputElement).value,password=(document.getElementById('password') as HTMLInputElement).value;void act(async()=>{try{const auth=await access;await auth.login(email,password);}catch(e){throw Error(authError(e));}finally{(document.getElementById('password') as HTMLInputElement).value='';}});};
const closeAccount=async(finish:()=>Promise<void>=()=>port.logout())=>{
 if(current){const lease=current;
  if(options.connected){
   if(lease.session.asyncSaves)lease.session.pauseScheduledSync();
   if(lease.tasks||lease.volatile.size||lease.session.busy)throw Error('Estamos terminando una operación. Espera un momento antes de salir.');
   await lease.drafts?.flush();
   if(lease.drafts?.unprotected||lease.session.pending&&lease.session.durability!=='durable')throw Error('No se confirmó la copia local; exporta antes de cerrar.');
   if((lease.session.hasPending||lease.planner?.hasUnsavedChanges())&&!await confirm(lease,'Cerrar conservando trabajo','Los cambios que ya protegimos en este dispositivo seguirán asociados a esta cuenta. Al volver podrás revisarlos antes de enviarlos. Conserva también una descarga y no borres los datos del sitio.','Cerrar conservando'))return;
   if(lease.tasks||lease.session.busy)throw Error('La operación cambió durante la confirmación. Espera y vuelve a confirmar el cierre.');
  }else{
   if(lease.session.hasPending||lease.tasks||lease.volatile.size||lease.planner?.hasUnsavedChanges())throw Error('Tus cambios siguen aquí. Guarda o descarga lo pendiente antes de salir.');
   await lease.drafts?.flush();if(lease.drafts?.unprotected)throw Error('No se confirmó la copia local; expórtala antes de salir.');
  }
 }
 await finish();
};
document.getElementById('logout')!.onclick=()=>{void act(()=>closeAccount());};
window.addEventListener('beforeunload',e=>{if([...leases.values(),...retired].some(l=>l.session.hasPending||l.tasks||l.volatile.size||l.drafts?.unprotected||l.planner?.hasUnsavedChanges())){e.preventDefault();e.returnValue='';}});
const flush=()=>{for(const l of [...leases.values(),...retired])void l.drafts?.flush();};window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
void access.then(value=>{
  port=value;port.watch(user=>{void openUser(user).catch(()=>{message.textContent='No pudimos comprobar la cuenta o abrir su almacén. No se cargaron ejemplos ni datos locales.';});},()=>{pendingConfirmation?.cancel();current=null;render();message.textContent='No pudimos comprobar la sesión; los borradores anteriores siguen aislados.';});
  async function openUser(user:Port['user']){
    pendingConfirmation?.cancel();
    const token=++epoch;current=null;const account=document.getElementById('account-summary');if(account)account.textContent=user?.emailVerified?'Cuenta conectada: '+user.email:'Sin cuenta verificada conectada.';for(const l of [...leases.values(),...retired]){void l.drafts?.flush();if(l.erasePlan){cancelLocalErasure(l.erasePlan);l.erasePlan=null;}l.frame.hidden=true;l.frame.inert=true;if(l.readerFrame)l.readerFrame.hidden=true;/* Keep leases until page close: timers and IDB operations may still own work. */}if(!options.authManaged)login.hidden=!!user?.emailVerified;status.replaceChildren();
    if(!user?.emailVerified){message.textContent=user?'Verifica tu correo antes de abrir el planificador.':options.commercial?'Accede con tu cuenta invitada a la beta privada.':'Accede con una de las dos cuentas de ensayo verificadas.';return;}
    let lease=leases.get(user.uid);
    if(lease&&lease.active()){current=lease;sessionHooks(lease);for(const resolve of lease.resolvers.splice(0))resolve();render();return;}
    if(lease){retired.add(lease);leases.delete(user.uid);}
    const remote=await options.create(user.uid,()=>port.user);
    if(token!==epoch||port.user!==user)return;
    const frame=document.createElement('iframe');frame.className='planner-frame';frame.title=options.commercial?'Aldante · tu planificador':'Planificador remoto de laboratorio';frame.hidden=true;
    lease={deletionDecision:'',segmentCursor:{after:null,throughSequence:null},segmentComplete:false,erasePlan:null,eraseReport:null,eraseTabs:false,eraseExport:false,archiveSources:[],archiveFrom:'',archiveTo:'',readerPlanner:null,reader:null,readerFrame:null,recoveryOpen:false,active:remote.active,uid:user.uid,frame,planner:null,tasks:0,resolvers:[],loaded:false,revisionDraft:'',confirming:false,revisions:[],cursor:null,session:remote.session,store:remote.store,drafts:null,draftRows:[],photoRows:[],volatile:new Map(),legacy:[],legacyIssue:'Comprobando las copias locales anteriores…'};
    const owned=lease;
    leases.set(user.uid,lease);current=lease;sessionHooks(lease);
    lease.session.onChange(()=>{if(valid(owned))render();});
    void lease.session.open().then(async()=>{await copies(owned);if(token===epoch&&valid(owned)){mount(owned);render();}}).catch(()=>{if(valid(owned)){message.textContent='No se pudo abrir IndexedDB; no se habilitan escrituras. Conservamos las fuentes.';render();}});
  }
}).catch(()=>{message.textContent='No pudimos iniciar el almacenamiento remoto.';});
return {closeAccount};
}
