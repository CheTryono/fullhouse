'use strict';
// Real Chromium storage and Planner; no Firebase endpoints. Core's real global
// hiding policy is bundled, not mocked away. No fixture account is used remotely.
const {chromium}=require('playwright'),{build}=require('esbuild'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-local-idb-'));let browser;
(async()=>{try{
 const source=`import {startPlannerWorkspace} from './remote-client/planner-workspace';import {RemoteSession,digest} from './remote-client/session';import {DurableWorkStore} from './remote-client/durable-store';import core from './trial/valid-auth-core.cjs';
 const captured=globalThis.indexedDB;core.environment('https://fullhouse-staging.web.app',globalThis);let mode='healthy';(window as any).fixtureMode=(v:string)=>{mode=v;};
 const raw=JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}}),user={uid:'synthetic_E',emailVerified:true},port={user,watch:f=>f(user),logout:async()=>{},login:async()=>{}};window.FullhouseLabBuild='synthetic-IDB-availability';
 startPlannerWorkspace(Promise.resolve(port) as any,{commercial:true,connected:true,create:async()=>{
 const store=new DurableWorkStore(user.uid,captured),other=new DurableWorkStore('synthetic_D',captured);await store.ready();await other.ready();await store.persist(store.prefix+'recovery:original','private candidate bytes');await store.saveDraft('original-note',0,'private original note');await store.savePhoto('original-photo',{eventId:'own',date:'2030-01-01',stepId:'',baseRevision:null},new File(['private-photo-bytes'],'original.png',{type:'image/png'}));await other.persist(other.prefix+'recovery:original','D original');
 const real=store.localDatabaseFactory.bind(store);store.localDatabaseFactory=()=>{
  if(mode==='missing')return undefined as any;
  if(mode==='denied')return {open:captured.open.bind(captured),databases:async()=>{throw new DOMException('Synthetic forbidden','SecurityError');}} as any;
  if(mode==='blocked')return {databases:captured.databases.bind(captured),open:()=>{const q:any={};queueMicrotask(()=>q.onblocked());return q;}} as any;
  if(mode==='timeout')return {open:captured.open.bind(captured),databases:()=>new Promise(()=>{})} as any;
  if(mode==='open-denied')return {databases:captured.databases.bind(captured),open:()=>{throw new DOMException('Synthetic denied','SecurityError');}} as any;
  if(mode==='partial')return {open:captured.open.bind(captured)} as any;return real();
 };
 (window as any).protectedCopies=async()=>({candidate:store.getItem(store.prefix+'recovery:original'),notes:(await store.drafts()).filter(r=>r.id==='original-note').map(r=>r.raw),photos:await Promise.all((await store.photos()).map(async p=>({id:p.id,hash:await digest(await p.blob.text())}))),other:other.getItem(other.prefix+'recovery:original'),v1:localStorage.getItem('fullhouse-v01')});
 const session=new RemoteSession(user.uid,store,{read:async()=>({revisionId:'local_availability_001',backup:raw,backupHash:await digest(raw)}),inspect:async()=>null},()=>true);return {session,store,active:()=>true};}});`;
 await build({stdin:{contents:source,resolveDir:root,loader:'ts'},bundle:true,outfile:path.join(dir,'workspace.js'),format:'iife',target:'es2022',logLevel:'silent'});
 await build({entryPoints:[path.join(root,'auth/planner-bootstrap.ts')],bundle:true,outfile:path.join(dir,'planner-bootstrap.js'),format:'iife',target:'es2022',logLevel:'silent'});
 const html=fs.readFileSync(path.join(root,'remote-client/index.html'),'utf8').replace('/lab-build.js','/empty.js').replace('/remote-lab.js','/workspace.js'),planner=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script src="app\.js[^"]*"><\/script>/,'<script src="planner-bootstrap.js"></script>');
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 for(const width of [1280,390]){
 const ctx=await browser.newContext({viewport:{width,height:1000},serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
 await ctx.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!=='https://fullhouse-lab.invalid'){errors.push('Unexpected network');return route.abort();}const name=u.pathname.slice(1);if(!name)return route.fulfill({body:html,contentType:'text/html'});if(name==='planner.html')return route.fulfill({body:planner,contentType:'text/html'});if(name==='empty.js')return route.fulfill({body:'',contentType:'application/javascript'});const file=['workspace.js','planner-bootstrap.js'].includes(name)?path.join(dir,name):name==='auth.css'?path.join(root,'staging/auth.css'):path.join(root,name);if((!file.startsWith(root+'/')&&!file.startsWith(dir+'/'))||!fs.existsSync(file))return route.fulfill({status:404,body:''});return route.fulfill({path:file,contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':name.endsWith('.svg')?'image/svg+xml':'text/plain'});});
 await ctx.addInitScript(()=>localStorage.setItem('fullhouse-v01','LOCAL LEGACY INTACT'));
 await page.goto('https://fullhouse-lab.invalid/');await page.waitForFunction(()=>document.querySelector('[data-phase]')?.getAttribute('data-phase')==='confirmed');const before=await page.evaluate(()=>protectedCopies());
 assert.equal(await page.evaluate(()=>isSecureContext),true);assert.equal(await page.evaluate(()=>typeof indexedDB),'undefined');assert.equal(await page.evaluate(()=>Object.getOwnPropertyDescriptor(window,'indexedDB').configurable),false);
 const prepare=()=>page.getByRole('button',{name:'Preparar eliminación local de esta cuenta',exact:true});
 for(const [mode,expected]of [['healthy','Revisión local preparada'],['missing','IndexedDB no está disponible'],['denied','inventario de IndexedDB'],['blocked','está bloqueada'],['open-denied','No pudimos leer'],['timeout','no terminó a tiempo'],['partial','Revisión local preparada'],['healthy','Revisión local preparada']]){
  await page.evaluate(v=>fixtureMode(v),mode);await prepare().click();
  if(mode==='timeout'){await page.waitForFunction(()=>document.getElementById('remote-status').getAttribute('aria-busy')==='true');assert(await prepare().isDisabled());assert((await page.locator('#message').textContent()).includes('Comprobando'));}
  await page.waitForFunction(text=>document.getElementById('message').textContent.includes(text),expected);await page.waitForFunction(()=>document.getElementById('remote-status').getAttribute('aria-busy')==='false');
  if(['healthy','partial'].includes(mode)){
   assert.equal(await page.getByRole('button',{name:'Eliminar copias locales revisadas',exact:true}).count(),1);if(mode==='partial')assert((await page.locator('#remote-status').textContent()).includes('Solo se pudo inspeccionar la base actual'));
  }else{
   assert.equal(await page.getByRole('button',{name:'Eliminar copias locales revisadas',exact:true}).count(),0);const waiting=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar diagnóstico de almacenamiento local',exact:true}).click();const d=await waiting,report=JSON.parse(fs.readFileSync(await d.path(),'utf8'));assert.equal(report.deletionPerformed,false);assert.equal(report.inspection,'incomplete');assert.equal(report.globalIndexedDB,'undefined');assert.equal(report.secureContext,true);assert.equal(report.topLevel,true);assert(!JSON.stringify(report).includes('private'));assert(!JSON.stringify(report).includes('synthetic_E'));
  }
  assert.deepEqual(await page.evaluate(()=>protectedCopies()),before);assert.equal(await page.evaluate(()=>typeof indexedDB),'undefined');
 }
 assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log(JSON.stringify({status:'local-storage-availability-browser-passed',viewports:[1280,390],realRequests:false,cases:['real-core-global-hidden-captured-factory-works','missing-capability','SecurityError-enumeration','blocked-open','denied-open','timeout-no-false-empty','partial-API-explicit','progress-and-double-action-disabled','safe-report','retry-and-original-copies-intact'],javascriptErrors:0}));
}finally{await browser?.close();fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
