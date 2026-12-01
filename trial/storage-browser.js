import {initializeApp,deleteApp,setLogLevel} from 'firebase/app';
import {initializeAuth,inMemoryPersistence,signInWithEmailAndPassword,signOut,getIdToken} from 'firebase/auth';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {stagingWorkspace} from '../remote-client/staging';
import {digest,canonical} from '../remote-client/session';
import core from './valid-auth-core.cjs';
import corpus from './storage-cases.cjs';
const $=id=>document.getElementById(id),view=globalThis.FULLHOUSE_STORAGE_TRIAL,dbFactory=globalThis.indexedDB;
let auth,app,workspace,slot,fixture,nextId,endpoint,check,used=false,requests=0,busy=false;
const records=[];const decode=p=>atob(p.replace(/-/g,'+').replace(/_/g,'/'));
function assert(ok){if(!ok)throw Error('trial-check-failed');}
function render(){const s=workspace?.session;$('summary').textContent=s?JSON.stringify({slot,phase:s.phase,durability:s.durability,confirmed:s.confirmed?.revisionId||null,confirmedHash:s.confirmed?.backupHash||null,pending:s.pending?.operationId||null,message:s.message},null,2):'';}
function record(name,ok,details={}){records.push({case:name,verified:!!ok,...details});$('evidence').textContent=JSON.stringify({trialId:view.trialId,planHash:view.planHash,slot,records},null,2);}
function download(name,raw){const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function tokens(){assert(auth.currentUser?.emailVerified&&Date.now()<view.expiresAtMs);const token=await getIdToken(auth.currentUser),r=await getToken(check,false);if(r.error)throw Error();core.identities(token,r.token,auth.currentUser.uid,decode,Date.now());return {token,app:r.token};}
async function bounded(url,opts){
 assert(url==='https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'&&++requests<=64&&Date.now()<view.expiresAtMs&&new TextEncoder().encode(opts.body).length<16384);
 const response=await fetch(endpoint,{...opts,redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
 assert(/^application\/json(?:;|$)/i.test(response.headers.get('content-type')||''));
 const reader=response.body.getReader(),parts=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;assert(size<=32768);parts.push(value);}}finally{await reader.cancel().catch(()=>{});}
 const body=new Uint8Array(size);let n=0;for(const part of parts){body.set(part,n);n+=part.length;}
 if($('lose').checked&&JSON.parse(opts.body).data.method==='save'){$('lose').checked=false;record('simulated-lost-acknowledgement',true);throw Error('ack-discarded-locally');}
 return new Response(body,{status:response.status,headers:{'content-type':'application/json'}});
}
async function raw(method,input,missing=false){const t=await tokens(),headers={'content-type':'application/json','X-Firebase-AppCheck':t.app};if(!missing)headers.authorization='Bearer '+t.token;
 const r=await bounded('https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1',{method:'POST',headers,body:JSON.stringify({data:{method,input}}),signal:AbortSignal.timeout(30000)}),j=await r.json();
 if(j.error)throw Object.assign(Error('rpc-denied'),{code:String(j.error.status).toLowerCase().replaceAll('_','-')});assert(r.ok&&Object.hasOwn(j,'result'));return j.result;
}
async function denied(fn,code){let caught=false;try{await fn();}catch(e){assert(e.code===code);caught=true;}assert(caught);}
async function verifiedRead(){const r=await workspace.api.read(null);if(r){assert(canonical(r.backup)===r.backup&&await digest(r.backup)===r.backupHash&&Object.values(fixture.backups).includes(r.backup));}return r;}
async function unchanged(fn){const before=await verifiedRead();await fn();const after=await verifiedRead();assert(JSON.stringify(before)===JSON.stringify(after));}
async function connect(event){
 event.preventDefault();if(used)return;
 try{
  core.environment(location.origin,globalThis);core.publicConfig(globalThis.FULLHOUSE_STORAGE_FIREBASE);
  const observed=JSON.parse($('observation').value);assert($('consent').checked&&$('hash').value===view.planHash&&observed.planHash===view.planHash&&observed.trialId===view.trialId&&observed.verified===true&&observed.checks?.length===7&&observed.checks.every(c=>c.status==='verified')&&observed.releaseHash===view.releaseHash&&Date.now()<view.expiresAtMs);
  endpoint=observed.endpoint;assert(endpoint==='https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'||/^https:\/\/remotev1-[a-z0-9]+-uc\.a\.run\.app\/$/.test(endpoint)||endpoint==='https://remotev1-664973716762.us-central1.run.app/');
  slot=$('slot').value;const uid=$('uid').value;assert(await digest(uid)===view.uidHashes[slot==='A'?0:1]);assert(/^6L[\w-]{20,200}$/.test($('site').value));
  used=true;$('credentials').disabled=true;setLogLevel('silent');app=initializeApp(globalThis.FULLHOUSE_STORAGE_FIREBASE.firebase,'fullhouse-storage-trial');auth=initializeAuth(app,{persistence:inMemoryPersistence});
  const password=$('password').value;$('password').value='';await signInWithEmailAndPassword(auth,$('email').value,password);assert(auth.currentUser.uid===uid&&auth.currentUser.emailVerified);
  check=initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider($('site').value),isTokenAutoRefreshEnabled:false});await tokens();
  fixture=corpus.fixtures(view.trialId,slot);
  const f=globalThis.FULLHOUSE_STORAGE_FIREBASE.firebase;
  workspace=await stagingWorkspace({projectId:f.projectId,appId:f.appId,authDomain:f.authDomain,storageBucket:f.storageBucket,enabled:true,appCheckSiteKey:$('site').value},location.origin,uid,()=>auth.currentUser,async()=> (await tokens()).app,dbFactory,bounded,{id:view.trialId,makeId:()=>nextId});
  workspace.session.onChange(render);await workspace.session.open();render();$('actions').disabled=false;$('status').textContent='Cuenta conectada al laboratorio; cada prueba requiere su acción explícita.';
 }catch{ $('status').textContent='DETENIDO: configuración, credenciales o preparación no verificadas. Sin reintento automático.';try{if(auth)await signOut(auth);if(app)await deleteApp(app);}catch{}}
 finally{$('password').value='';$('email').value='';$('uid').value='';}
}
$('login').addEventListener('submit',connect);
async function action(name){
 const s=workspace.session,api=workspace.api,peer=corpus.fixtures(view.trialId,slot==='A'?'B':'A');
 if(['first','second','race1','race2'].includes(name)){if(name==='first')assert(s.ready&&!s.confirmed);if(name==='second')assert(s.confirmed?.revisionId===fixture.ids.first);nextId=fixture.ids[name];s.stage(fixture.backups[name]);await s.retry();if(s.phase==='confirmed'){const r=await verifiedRead();assert(r.revisionId===nextId&&r.backup===fixture.backups[name]);record(name,true,{revisionId:r.revisionId,backupHash:r.backupHash});}else record(name,false,{phase:s.phase,pendingPreserved:!!s.pending});}
 else if(name==='retry'){const p=s.pending;assert(p);await s.retry();assert(s.phase==='confirmed'&&s.confirmed.revisionId===p.operationId);const r=await api.inspect(p.operationId);assert(r&&r.backupHash===await digest(p.backup));record(name,true,{operationId:p.operationId});}
 else if(name==='read'){const r=await verifiedRead();record(name,true,{revisionId:r?.revisionId||null,backupHash:r?.backupHash||null});}
 else if(name==='history'){for(const k of ['first','second']){const r=await s.preview(fixture.ids[k]);assert(r.backup===fixture.backups[k]);}record(name,true);}
 else if(name==='duplicate'){await unchanged(async()=>{const a=await api.inspect(fixture.ids.first);assert(a);const b=await api.save({operationId:fixture.ids.first,baseRevision:null,backup:fixture.backups.first});assert(JSON.stringify(a)===JSON.stringify(b));});record(name,true);}
 else if(name==='reuse'){assert(await api.inspect(fixture.ids.first));await unchanged(()=>denied(()=>api.save({operationId:fixture.ids.first,baseRevision:null,backup:fixture.backups.second}),'already-exists'));record(name,true);}
 else if(name==='isolation'){await unchanged(async()=>{await denied(()=>api.read(peer.ids.first),'not-found');assert(await api.inspect(peer.ids.first)===null);const base=await verifiedRead();await denied(()=>api.restore({operationId:fixture.ids.foreignrestore,baseRevision:base?.revisionId||null,restoreRevision:peer.ids.first}),'permission-denied');});record(name,true);}
 else if(name==='missing'){await denied(()=>raw('read',{revisionId:null},true),'unauthenticated');record(name,true);}
 else if(name==='injection'){await unchanged(()=>denied(()=>raw('read',{revisionId:null,uid:'forbidden-injected-owner'}),'invalid-argument'));record(name,true);}
 else if(name==='disabled'){assert(slot==='B');await denied(()=>api.read(null),'permission-denied');record(name,true);}
 else if(name==='restore'){assert(confirm('Crear una revisión nueva con el contenido de la primera, conservando las posteriores y cualquier candidato pendiente?'));nextId=fixture.ids.restore;await s.restore(fixture.ids.first,true);await s.retry();assert(s.phase==='confirmed'&&s.confirmed.revisionId===fixture.ids.restore);const r=await verifiedRead();assert(r.backup===fixture.backups.first);const old=await s.preview(fixture.ids.second);assert(old.backup===fixture.backups.second);record(name,true,{revisionId:r.revisionId,backupHash:r.backupHash});}
 else if(name==='freephoto'){await unchanged(async()=>{const base=await verifiedRead();await denied(()=>api.save({operationId:fixture.ids.freephoto,baseRevision:base?.revisionId||null,backup:fixture.backups.freephoto}),'permission-denied');});record(name,true);}
 else if(name==='paused'){assert(confirm('El propietario ya ejecutó --pause. Comprobar rechazo de save manteniendo read/inspect?'));await unchanged(async()=>{const base=await verifiedRead();await denied(()=>api.save({operationId:fixture.ids.race2,baseRevision:base?.revisionId||null,backup:fixture.backups.race2}),'unavailable');assert(await api.inspect(fixture.ids.first));});record(name,true);}
 else if(name==='closed'){await denied(()=>api.read(null),'permission-denied');await denied(()=>api.inspect(fixture.ids.first),'permission-denied');record(name,true);}
 else if(name==='server'){assert(confirm('Archivar el candidato sin borrarlo y cargar la revisión del servidor?'));await s.useServer(true);record(name,true);}
 else if(name==='pending'){download('fullhouse-trial-pending.private.json',s.exportPending());record('pending-exported-private',true);}
 else if(name==='recover'){assert(confirm('Recuperar exclusivamente este paquete privado propio del ensayo?'));const file=$('packet').files[0];assert(file&&file.size<=34*1024*1024);await s.recoverPacket(await file.text(),true);record('pending-recovered',true);}
 else if(name==='evidence')download('fullhouse-storage-trial-evidence.json',JSON.stringify({trialId:view.trialId,planHash:view.planHash,slot,records,requests},null,2));
 else if(name==='logout'){assert(!s.busy&&(!s.pending||s.durability==='durable'||confirm('El candidato aún no es durable. Exportarlo antes de cerrar. Continuar?')));await signOut(auth);await deleteApp(app);workspace.store.close();$('actions').disabled=true;$('status').textContent='Sesión cerrada. Pendientes durables conservados exclusivamente en su ensayo/UID.';}
 render();
}
$('actions').addEventListener('click',async event=>{const button=event.target.closest('button[data-action]');if(!button||busy)return;busy=true;$('actions').disabled=true;try{await action(button.dataset.action);}catch(e){record(button.dataset.action,false,{reason:['failed-precondition','already-exists','permission-denied','unauthenticated','unavailable','not-found','invalid-argument','resource-exhausted'].includes(e?.code)?e.code:'unverified-stop'});$('status').textContent='DETENIDO: prueba no confirmada. Conserva pendientes; inspecciona recibos. No repetir automáticamente.';}finally{busy=false;if(auth?.currentUser)$('actions').disabled=false;render();}});
addEventListener('beforeunload',event=>{if(workspace?.session.hasPending){event.preventDefault();event.returnValue='';}});
