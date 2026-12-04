import {digest} from './session';
type Row={key:string;owner:string;raw?:string;blob?:Blob;[key:string]:any};
export interface LocalErasurePlan {project:string;uid:string;planHash:string;databases:string[];records:number;photoBytes:number;enumerationComplete:boolean}
const sealed=new WeakMap<LocalErasurePlan,Array<{db:IDBDatabase;rows:Record<string,Row[]>;prefixes:string[];photoHashes:Map<string,string>}>>();
const storagePlans=new WeakMap<LocalErasurePlan,Array<[string,string|null]>>();
const escaped=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function prefixFor(name:string,project:string,uid:string){
 const fixed:Record<string,string>={'fullhouse-lab-work-v1':'fullhouse-remote-lab-v1:','fullhouse-staging-work-v1':'fullhouse-remote-staging-v1:','fullhouse-lab-connected-planner-v1':'fullhouse-connected-planner:v1:','fullhouse-private-beta-v1':'fullhouse-private-beta:v1:'};
 if(name==='fullhouse-lab-work-v1'&&project!=='demo-fullhouse-remote'||name==='fullhouse-staging-work-v1'&&project!=='fullhouse-staging')return null;
 let prefix=fixed[name];const match=/^fullhouse-lab-(storage-trial|premium-acceptance)-([a-f0-9-]{36})$/.exec(name);if(!prefix&&match)prefix=(match[1]==='storage-trial'?'fullhouse-storage-trial:':'fullhouse-premium-acceptance:')+match[2]+':';return prefix?prefix+project+':'+uid+':':null;
}
export function ownsLocalKey(key:string,project:string,uid:string){if(key.startsWith('fullhouse-account-local-v1:'+encodeURIComponent(project)+':'+encodeURIComponent(uid)+':'))return true;return new RegExp('^fullhouse-(?:remote-(?:lab|staging)-(?:v1|pref)|connected-planner(?:-pref)?:v1|private-beta(?:-pref)?:v1|premium-(?:acceptance|pref):[a-f0-9-]{36}|storage-trial(?:-pref)?:[a-f0-9-]{36}):'+escaped(project)+':'+escaped(uid)+':').test(key);}
const INSPECTION_MS=8000;
type InspectionCode='idb-unavailable'|'inventory-inaccessible'|'inspection-timeout'|'database-blocked'|'database-unreadable'|'localstorage-inaccessible';
export class LocalInspectionError extends Error {constructor(readonly code:InspectionCode){super(({ 'idb-unavailable':'IndexedDB no está disponible para comprobar las copias locales.', 'inventory-inaccessible':'No pudimos consultar el inventario de IndexedDB; no significa que las bases estén vacías.', 'inspection-timeout':'La comprobación local no terminó a tiempo.', 'database-blocked':'Una base local está bloqueada. Cierra las otras pestañas de esta cuenta.', 'database-unreadable':'No pudimos leer una base local o su esquema no es compatible.', 'localstorage-inaccessible':'No pudimos comprobar las copias de localStorage.' }[code])+' No se eliminaron datos. Conserva las copias y vuelve a preparar la revisión; no borres los datos del sitio para resolver este aviso.');this.name='LocalInspectionError';}}
function bounded<T>(task:Promise<T>,ms:number,code:InspectionCode='inspection-timeout'):Promise<T>{return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new LocalInspectionError(code)),ms);task.then(resolve,reject).finally(()=>clearTimeout(timer));});}
function open(factory:IDBFactory,name:string,ms:number):Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 let q:IDBOpenDBRequest,abandoned=false;const timer=setTimeout(()=>stop('inspection-timeout'),ms);
 function stop(code:InspectionCode){abandoned=true;clearTimeout(timer);reject(new LocalInspectionError(code));}
 try{q=factory.open(name);}catch{stop('database-unreadable');return;}
 q.onupgradeneeded=()=>{q.transaction?.abort();stop('database-unreadable');};
 q.onerror=()=>stop('database-unreadable');q.onblocked=()=>stop('database-blocked');
 q.onsuccess=()=>{clearTimeout(timer);if(abandoned){q.result.close();return;}resolve(q.result);};
 });}
function read(db:IDBDatabase,owner:string,ms:number):Promise<Record<string,Row[]>>{return new Promise((resolve,reject)=>{
 let tx:IDBTransaction;const out:Record<string,Row[]>={},timer=setTimeout(()=>{try{tx?.abort();}catch{}reject(new LocalInspectionError('inspection-timeout'));},ms);
 try{const stores=['journals','drafts','photos'];if(stores.some(s=>!db.objectStoreNames.contains(s)))throw Error('Unknown schema');tx=db.transaction(stores);for(const name of stores){const q=tx.objectStore(name).index('owner').getAll(owner);q.onsuccess=()=>{out[name]=q.result;};}tx.oncomplete=()=>{clearTimeout(timer);resolve(out);};tx.onabort=()=>{clearTimeout(timer);reject(new LocalInspectionError('database-unreadable'));};}catch{clearTimeout(timer);reject(new LocalInspectionError('database-unreadable'));}
 });}
export function localErasureDiagnostic(error:unknown,factory?:IDBFactory){
 let globalIndexedDB='inaccessible';try{globalIndexedDB=typeof globalThis.indexedDB;}catch{}
 return {format:'fullhouse-local-storage-report-v1',version:1,scope:'current-origin-account-preview',secureContext:globalThis.isSecureContext===true,topLevel:typeof window!=='undefined'?window===window.top:null,globalIndexedDB,capturedFactoryAvailable:!!factory,inspection:error?'incomplete':'reviewed',reason:error instanceof LocalInspectionError?error.code:error?'storage-inaccessible':null,deletionPerformed:false};
}
const blobHash=async(b:Blob)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
const signature=(r:Row)=>JSON.stringify({...r,blob:r.blob?{size:r.blob.size,type:r.blob.type}:undefined});
export async function previewLocalErasure(factory:IDBFactory|undefined,project:string,uid:string,currentDatabase:string,active:()=>boolean,storage?:Storage,{timeoutMs=INSPECTION_MS}:{timeoutMs?:number}={}):Promise<LocalErasurePlan>{
 if(!['fullhouse-staging','demo-fullhouse-remote'].includes(project)||!/^[-\w]{1,128}$/.test(uid)||!active())throw Error('Cuenta inactiva o proyecto incompatible.');
 if(!Number.isSafeInteger(timeoutMs)||timeoutMs<10||timeoutMs>30000)throw Error('Plazo de inspección incompatible.');
 try{if(!factory||typeof factory.open!=='function')throw Error('Missing factory');}catch{throw new LocalInspectionError('idb-unavailable');}
 const scopes:Array<{db:IDBDatabase;rows:Record<string,Row[]>;prefixes:string[];photoHashes:Map<string,string>}>=[];let records=0,photoBytes=0;
 try{
  let enumerated=false,names:string[];
  try{enumerated=typeof factory.databases==='function';const list=enumerated?await bounded(factory.databases(),timeoutMs):[{name:currentDatabase}];if(!Array.isArray(list)||list.some(x=>typeof x?.name!=='string'))throw Error('Invalid inventory');names=list.map(x=>x.name!);if(!names.includes(currentDatabase))throw Error('Current database was not observed');}
  catch(e){throw e instanceof LocalInspectionError?e:new LocalInspectionError('inventory-inaccessible');}
  const hashes=[];
  for(const name of [...new Set(names)].sort()){
   if(!active())throw Error('La sesión cambió; no se eliminaron datos.');const prefix=prefixFor(name,project,uid);if(!prefix)continue;
   const db=await open(factory,name,timeoutMs),scope={db,rows:{} as Record<string,Row[]>,prefixes:[prefix],photoHashes:new Map<string,string>()};scopes.push(scope);
   const rows=await read(db,project+':'+uid,timeoutMs);scope.rows=rows;
   for(const list of Object.values(rows))for(const r of list){if(r.owner!==project+':'+uid||!r.key.startsWith(prefix))throw Error('Fila fuera de alcance. No se eliminaron datos.');records++;const photo=r.blob?await bounded(blobHash(r.blob),timeoutMs):null;if(photo)scope.photoHashes.set(r.key,photo);hashes.push([name,r.key,await digest(signature(r)),photo]);if(r.blob)photoBytes+=r.blob.size;}
  }
  const local:Array<[string,string|null]>=[];
  try{if(!storage)throw Error('Unavailable storage');for(let i=0;i<storage.length;i++){const k=storage.key(i)!;if(ownsLocalKey(k,project,uid)){const raw=storage.getItem(k);local.push([k,raw]);hashes.push(['localStorage',k,await digest(raw||'')]);records++;}}}catch{throw new LocalInspectionError('localstorage-inaccessible');}
  local.sort((a,b)=>a[0]<b[0]?-1:1);
  if(!active())throw Error('La sesión cambió; no se eliminaron datos.');const plan={project,uid,planHash:await digest(JSON.stringify(hashes)),databases:scopes.map(s=>s.db.name),records,photoBytes,enumerationComplete:enumerated};sealed.set(plan,scopes);storagePlans.set(plan,local);return Object.freeze(plan);
 }catch(e){for(const s of scopes)s.db.close();throw e;}
}
export async function executeLocalErasure(plan:LocalErasurePlan,{consent,otherTabsClosed,active,storage}:{consent:boolean;otherTabsClosed:boolean;active:()=>boolean;storage:Storage}){
 const scopes=sealed.get(plan);if(!scopes||!consent||!otherTabsClosed||!active())throw Error('Falta plan propio, consentimiento o cierre de otras pestañas.');const owner=plan.project+':'+plan.uid,completed=[];
 function checkStorage(){const rows:Array<[string,string|null]>=[];for(let i=0;i<storage.length;i++){const key=storage.key(i)!;if(ownsLocalKey(key,plan.project,plan.uid))rows.push([key,storage.getItem(key)]);}rows.sort((a,b)=>a[0]<b[0]?-1:1);if(JSON.stringify(rows)!==JSON.stringify(storagePlans.get(plan)||[]))throw Error('localStorage cambió; preparar otra vista previa.');return rows;}
 try{checkStorage();for(const s of scopes){if(!active())throw Error('La sesión cambió.');await new Promise<void>((resolve,reject)=>{
 const tx=s.db.transaction(['journals','drafts','photos'],'readwrite'),actual:Record<string,Row[]>={};let count=0,state:'reading'|'checking'|'ready'|'failed'='reading';
 function commit(){for(const key of Object.keys(actual))for(const row of actual[key])tx.objectStore(key).delete(row.key);const prefix=s.prefixes[0],prior=actual.journals.find(r=>r.key===prefix+'work-epoch'),epoch=Number(prior?.raw||'0');if(!Number.isSafeInteger(epoch)||epoch<0){tx.abort();return;}tx.objectStore('journals').put({key:prefix+'work-epoch',owner,raw:String(epoch+1)});}
 // Keep the transaction alive while WebCrypto verifies blobs. Mutations are
 // queued only inside a subsequent IDB callback, never in an inactive async gap.
 function pump(){const q=tx.objectStore('journals').get(s.prefixes[0]+'work-epoch');q.onsuccess=()=>{if(state==='failed'){tx.abort();return;}if(state==='ready'){commit();return;}pump();};}
 for(const name of ['journals','drafts','photos']){const q=tx.objectStore(name).index('owner').getAll(owner);q.onsuccess=()=>{actual[name]=q.result;if(++count!==3)return;state='checking';pump();void(async()=>{for(const key of Object.keys(actual))if(JSON.stringify(actual[key].map(signature))!==JSON.stringify(s.rows[key].map(signature)))throw Error('Contenido cambió.');for(const row of actual.photos)if(!row.blob||await blobHash(row.blob)!==s.photoHashes.get(row.key))throw Error('Original fotográfico cambió.');if(!active())throw Error('Cuenta cambió.');state='ready';})().catch(()=>{state='failed';});};}
 tx.oncomplete=()=>resolve();tx.onabort=()=>reject(Error('Copia cambió o transacción abortada. No se declara borrado local completo.'));
 });const remaining=await read(s.db,owner,INSPECTION_MS),epochKey=s.prefixes[0]+'work-epoch';if(remaining.drafts.length||remaining.photos.length||remaining.journals.some(r=>r.key!==epochKey||r.owner!==owner)||remaining.journals.length!==1)throw Error('No se verificó la ausencia de copias de trabajo.');completed.push(s.db.name);}
 const keys=checkStorage();for(const [key,value]of keys){if(storage.getItem(key)!==value)throw Error('Copia localStorage cambió.');storage.removeItem(key);}for(const [key]of keys)if(storage.getItem(key)!==null)throw Error('No se pudo comprobar localStorage.');
 return {status:plan.enumerationComplete?'local-account-erasure-confirmed':'local-current-scope-erasure-confirmed',completed,remainingWorkRecords:0,verifiedEpochs:completed.length,enumerationComplete:plan.enumerationComplete,otherOriginsAndOfflineDevices:'not-remotely-erased',retained:'epoch-only-to-fence-stale-writers'};
 }catch{throw Error('Eliminación local incompleta. Ámbitos terminados: '+completed.length+'. Volver a inventariar y confirmar; otras cuentas no se borraron.');}finally{sealed.delete(plan);storagePlans.delete(plan);for(const s of scopes)s.db.close();}
}

export function cancelLocalErasure(plan:LocalErasurePlan){const scopes=sealed.get(plan);sealed.delete(plan);storagePlans.delete(plan);for(const s of scopes||[])s.db.close();}
export async function exportLocalErasure(plan:LocalErasurePlan){const scopes=sealed.get(plan);if(!scopes)throw Error('Plan local no vigente.');let bytes=0;const records=[];for(const s of scopes)for(const [store,rows]of Object.entries(s.rows))for(const r of rows){bytes+=r.blob?.size||new TextEncoder().encode(r.raw||'').length;if(bytes>48*1024*1024)throw Error('La exportación conjunta supera 48 MiB. Conserva paquetes y originales por separado antes de eliminar.');let body:string|undefined;if(r.blob){const a=new Uint8Array(await r.blob.arrayBuffer());let binary='';for(let i=0;i<a.length;i+=8192)binary+=String.fromCharCode(...a.subarray(i,i+8192));body=btoa(binary);}records.push({database:s.db.name,store,row:{...r,blob:undefined},...(body?{photoBase64:body}: {})});}return JSON.stringify({format:'fullhouse-private-local-recovery',version:1,project:plan.project,uid:plan.uid,manifestHash:plan.planHash,localStorage:storagePlans.get(plan)||[],records});}
