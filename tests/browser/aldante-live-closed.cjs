'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
const {buildSync}=require('esbuild');

async function main(){
 const artifact=path.resolve(process.argv[2]);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[],unexpected=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const paths={'/':'index.html','/auth.css':'auth.css','/styles.css':'styles.css','/logo.svg':'logo.svg','/live-planner.js':'live-planner.js'};
    if(url.origin!=='https://aldante.example'||!paths[url.pathname]){
     unexpected.push(url.origin+url.pathname);
     return route.abort();
    }
    return route.fulfill({path:path.join(artifact,paths[url.pathname])});
   });
   await page.goto('https://aldante.example/');
   await page.getByText('La cuenta comercial todavía está cerrada.').waitFor();
   assert.equal(await page.locator('#live-account').isVisible(),false);
   assert.equal(await page.locator('#workspace').isVisible(),false);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.reload();
   await page.getByText('La cuenta comercial todavía está cerrada.').waitFor();
   assert.deepEqual(errors,[]);
   assert.deepEqual(unexpected,[]);
   await page.close();
   console.log(width+'px: closed, reload, no external requests');
  }
  const verification=buildSync({stdin:{contents:`
    import {mountAccess} from './auth/experience';
    let callback;
    const port={user:{uid:'owner-a',email:'owner-a@example.test',emailVerified:false},
     watch(fn){callback=fn;fn(this.user);return ()=>{};},
     async verification(){window.verifications++;},
     async refresh(){this.user={...this.user,emailVerified:true};callback(this.user);},
     async logout(){this.user=null;callback(null);}
    };
    window.verifications=0;
    mountAccess(document.querySelector('main'),{port,kind:'local'});
  `,resolveDir:path.resolve(__dirname,'../..'),sourcefile:'verification.ts'},bundle:true,write:false,format:'iife'}).outputFiles[0].text;
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.route('https://aldante.example/synthetic-verification',route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><main></main></html>'}));
   await page.goto('https://aldante.example/synthetic-verification');
   await page.addScriptTag({content:verification});
   await page.getByRole('heading',{name:'Verifica tu correo',exact:true}).waitFor();
   const resend=page.getByRole('button',{name:'Reenviar verificación'});
   await resend.click();
   await page.getByText(/Puedes solicitar otro correo en/).waitFor();
   assert.equal(await resend.isDisabled(),true);
   assert.equal(await page.evaluate(()=>window.verifications),1);
   await page.getByRole('button',{name:'Ya verifiqué mi correo'}).click();
   await page.getByRole('heading',{name:'Tu espacio personal'}).waitFor();
   assert.equal(await resend.isVisible(),false);
   await page.close();
  }
  console.log('390px and 1440px: simulated email verification, cooldown, and confirmed transition');
  const unifiedAccess=buildSync({stdin:{contents:`
    import {mountAccess} from './auth/experience';
    const user={uid:'data-shared',email:'fixture@example.test',emailVerified:true};
    let watch;
    const calls=window.calls=[];
    const port={user:null,watch(fn){watch=fn;fn(null);return ()=>{};},
      async login(){calls.push('password');this.user=user;watch(user);},
      async reset(){calls.push('reset');},
      async logout(){this.user=null;watch(null);}};
    mountAccess(document.querySelector('main'),{port,kind:'remote',
      google:async()=>{calls.push('google');port.user=user;watch(user);},
      onUser:value=>{window.scope=value?.uid??null;}});
  `,resolveDir:path.resolve(__dirname,'../..'),sourcefile:'unified-access.ts'},bundle:true,write:false,format:'iife'}).outputFiles[0].text;
  {
   const page=await browser.newPage({viewport:{width:390,height:900}});
   await page.route('**/*',route=>route.request().url()==='https://aldante.example/synthetic-unified'?
    route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="es"><main></main></html>'}):route.abort());
   await page.goto('https://aldante.example/synthetic-unified');
   await page.addScriptTag({content:unifiedAccess});
   await page.getByRole('button',{name:'Continuar con Google'}).click();
   await page.getByRole('heading',{name:'Tu espacio personal'}).waitFor();
   assert.equal(await page.evaluate(()=>window.scope),'data-shared');
   await page.getByRole('button',{name:'Cerrar sesión'}).click();
   await page.locator('#email').fill('fixture@example.test');
   await page.locator('#password').fill('synthetic-password');
   await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();
   await page.getByRole('heading',{name:'Tu espacio personal'}).waitFor();
   assert.equal(await page.evaluate(()=>window.scope),'data-shared');
   await page.getByRole('button',{name:'Cerrar sesión'}).click();
   await page.getByRole('button',{name:'Olvidé mi contraseña'}).click();
   await page.locator('#email').fill('fixture@example.test');
   await page.getByRole('button',{name:'Enviar enlace'}).click();
   await page.getByText(/recibirás un enlace/).waitFor();
   assert.deepEqual(await page.evaluate(()=>window.calls),['google','password','reset']);
   await page.close();
  }
  console.log('390px: synthetic Google and password access use one UID and recovery stays interactive');
  const pairFixture=buildSync({stdin:{contents:`
    import {pairedSession} from './commercial/live/paired-session';
    const subject=(uid,email,verified=true)=>({uid,email,emailVerified:verified,getIdToken:async()=>uid});
    const finance={user:subject('finance-a','a@example.test'),check:async()=> 'fin-check',
      async signOut(){this.user=null;window.signouts++;}};
    const data={user:subject('data-a','a@example.test'),check:async()=> 'data-check',
      async signOut(){this.user=null;window.signouts++;}};
    window.signouts=0;
    const touched=new Set();
    let lose=true;
    const channel=pairedSession(finance,data,{finance:'/finance',data:'/data'},async (url,request)=>{
      window.calls.push(url);
      if(JSON.parse(request.body).dataCheck!=='data-check')throw Error();
      touched.add(url);
      if(url==='/finance'&&lose){lose=false;throw Error('lost acknowledgement');}
      return new Response(JSON.stringify({status:'linked'}));
    });
    window.calls=[];
    window.run=(action)=>channel.reconcile(action).then(()=>true,()=>false);
    window.ready=()=>channel.confirmed();
    window.switchUser=(verified=true)=>{data.user=subject('data-b','b@example.test',verified);};
    window.closePair=()=>channel.signOut();
  `,resolveDir:path.resolve(__dirname,'../..'),sourcefile:'pair.ts'},bundle:true,write:false,format:'iife'}).outputFiles[0].text;
  const paired=await browser.newPage({viewport:{width:390,height:900}});
  await paired.route('https://aldante.example/paired',route=>route.fulfill({contentType:'text/html',body:'<main></main>'}));
  await paired.goto('https://aldante.example/paired');
  await paired.addScriptTag({content:pairFixture});
  assert.equal(await paired.evaluate(()=>window.run('link')),false);
  assert.equal(await paired.evaluate(()=>window.ready()),false);
  assert.equal(await paired.evaluate(()=>window.run('status')),true);
  assert.equal(await paired.evaluate(()=>window.ready()),true);
  assert.deepEqual(await paired.evaluate(()=>window.calls),['/data','/finance','/data','/finance']);
  await paired.evaluate(()=>window.switchUser(false));
  assert.equal(await paired.evaluate(()=>window.ready()),false);
  assert.equal(await paired.evaluate(()=>window.run('link')),false);
  assert.equal(await paired.evaluate(()=>window.calls.length),4);
  await paired.evaluate(()=>window.closePair());
  assert.equal(await paired.evaluate(()=>window.signouts),2);
  await paired.close();
  console.log('Synthetic paired identity: partial acknowledgment, recovery, identity mismatch and dual sign-out');
  const page=await browser.newPage({viewport:{width:390,height:900}});
  const server='https://us-central1-aldante-example.cloudfunctions.net/aldanteBillingLiveV1';
  const requests=[];
  const fixture=buildSync({stdin:{contents:`
    import {mountPlannerAccount} from './commercial/live/planner-account';
    const initial={uid:'owner-a',emailVerified:true,getIdToken:async()=> 'owner-a'};
    let notify;
    const port={user:initial,watch(listener){notify=listener;listener(this.user);return ()=>{};}};
    window.changeAccount=()=>{port.user={uid:'owner-b',emailVerified:true,getIdToken:async()=> 'owner-b'};notify(port.user);};
    const transport=async(url,request)=>{
      window.testRequests.push({url,headers:request.headers,body:JSON.parse(request.body)});
      if(JSON.parse(request.body).action==='reconcile')return new Response(JSON.stringify({
        result:{plan:'premium',payment:{renews:true,renewalState:'pending-evidence',paidUntilMs:1800000000000}}
      }),{status:200});
      if(JSON.parse(request.body).action==='initial-status')return new Response(JSON.stringify({result:{
        state:'approved',checkout:true,recover:true,cancel:true,legalHash:'a'.repeat(64),
        approvedId:(port.user.uid==='owner-a'?'aa':'bb')+'000000-1111-2222-3333-444444444444'
      }}),{status:200});
      if(JSON.parse(request.body).action==='initial-recover')return new Response(JSON.stringify({result:{status:'paid'}}),{status:200});
      return new Response('{}',{status:503});
    };
    mountPlannerAccount(document.querySelector('main'),port,{origin:location.origin,projectId:'aldante-example',
      endpoint:'${server}',legalHash:'a'.repeat(64),legalURL:'/terms/'},async()=> 'synthetic-check',transport);
  `,resolveDir:path.resolve(__dirname,'../..'),sourcefile:'fixture.ts'},bundle:true,write:false,format:'iife'}).outputFiles[0].text;
  await page.route('https://aldante.example/synthetic',route=>route.fulfill({contentType:'text/html',
   body:'<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><main></main></html>'}));
  async function load(){
   await page.goto('https://aldante.example/synthetic');
   await page.evaluate(()=>{window.testRequests=[];});
   await page.addScriptTag({content:fixture});
  }
  async function attempt(){
   await page.getByRole('button',{name:'Consultar compra'}).click();
   await page.locator('main').getByRole('checkbox').check();
   await page.getByRole('button',{name:'Comprar un mes de Premium'}).click();
   await page.getByText(/No se pudo confirmar el resultado/).waitFor();
   const seen=await page.evaluate(()=>window.testRequests.at(-1));
   assert.equal(seen.url,server);
   assert.equal(seen.headers['X-Firebase-AppCheck'],'synthetic-check');
   requests.push(seen);
  }
  await load();
  await page.getByRole('button',{name:'Comprobar plan'}).click();
  await page.getByText(/Premium.*Renovación pendiente de acreditación/).waitFor();
  await attempt();
  await load();
  await attempt();
  assert.equal(requests[0].body.id,requests[1].body.id);
  await page.evaluate(()=>window.changeAccount());
  await attempt();
  assert.equal(requests[2].headers.Authorization,'Bearer owner-b');
  assert.notEqual(requests[2].body.id,requests[0].body.id);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.getByRole('button',{name:'Comprobar pago'}).click();
  await page.waitForFunction(()=>window.testRequests.some(entry=>entry.body.action==='initial-recover'));
  await page.close();
  console.log('Synthetic Planner account: durable ID, account switching and closed error state');
  const journey=await browser.newPage({viewport:{width:1440,height:900}});
  journey.setDefaultTimeout(8000);
  journey.setDefaultNavigationTimeout(8000);
  let paid=0,pending=null,expired=false;
  const end=Date.now()+31*86400000;
  const operations=[];
  await journey.exposeFunction('provider',async body=>{
   if(body.action==='reconcile')return paid&&!expired?{plan:'premium',payment:{paidUntilMs:end,renewalState:'not-scheduled'}}:{plan:'free',payment:null};
   if(body.action==='initial-status')return {
    state:pending?'open':paid?'paid':null,reserve:!pending,recover:!!pending,legalHash:'b'.repeat(64),
    completedId:operations.at(-1),preview:paid&&!expired?{fromMs:end,untilMs:end+31*86400000}:null,
    history:operations.map(()=>({amountMinor:9900,currency:'mxn',paidAt:Date.now(),untilMs:end,refundedMinor:0}))
   };
   if(body.action==='initial-reserve'){
    assert.equal(body.accepted,true);
    assert.equal(pending,null);
    pending=body.id;
    return {status:'approved'};
   }
   if(body.action==='initial-open'){
    assert.equal(body.id,pending);
    return {url:'https://checkout.stripe.com/c/pay-synthetic'};
   }
   throw Error('Unexpected payment action.');
  });
  const commercialUi=buildSync({stdin:{contents:`
    import {mountPlannerAccount} from './commercial/live/planner-account';
    const user={uid:'journey-a',emailVerified:true,getIdToken:async()=> 'user-a'};
    const port={user,watch(fn){fn(this.user);return ()=>{};}};
    mountPlannerAccount(document.querySelector('main'),port,{origin:location.origin,projectId:'aldante-example',
      endpoint:'${server}',legalHash:'b'.repeat(64),legalURL:'/terms/',supportURL:'/support/'},
      async()=> 'check-a',async(_url,request)=>new Response(JSON.stringify({result:await window.provider(JSON.parse(request.body))})));
  `,resolveDir:path.resolve(__dirname,'../..'),sourcefile:'journey.ts'},bundle:true,write:false,format:'iife'}).outputFiles[0].text;
  await journey.route('https://aldante.example/journey**',route=>route.fulfill({contentType:'text/html',body:'<main></main>'}));
  await journey.route('https://checkout.stripe.com/**',route=>{
   assert.ok(pending);
   operations.push(pending);
   paid++;
   pending=null;
   return route.fulfill({contentType:'text/html',body:'<a href="https://aldante.example/journey?billing=return">Regresar a Aldante</a>'});
  });
  await journey.goto('https://aldante.example/journey');
  await journey.addScriptTag({content:commercialUi});
  await journey.getByRole('button',{name:'Comprobar plan'}).click();
  await journey.getByText('Plan Gratis.',{exact:true}).waitFor();
  for(const label of ['Comprar un mes de Premium','Extender Premium un mes']){
   await journey.getByRole('button',{name:'Consultar compra'}).click();
   await journey.getByRole('checkbox').check();
   await Promise.all([
    journey.waitForURL('https://checkout.stripe.com/c/pay-synthetic'),
    journey.getByRole('button',{name:label}).click()
   ]);
   await journey.getByRole('link',{name:'Regresar a Aldante'}).click();
   await journey.addScriptTag({content:commercialUi});
   await journey.getByText(/Has vuelto de Checkout/).waitFor();
   await journey.getByRole('button',{name:'Comprobar plan'}).click();
   await journey.getByText(/Plan Premium.*Sin renovación automática/).waitFor();
  }
  assert.equal(new Set(operations).size,2);
  await journey.getByRole('button',{name:'Consultar compra'}).click();
  await journey.getByRole('heading',{name:'Historial de pagos'}).waitFor();
  assert.equal(await journey.getByRole('link',{name:'Solicitar factura'}).getAttribute('href'),'https://aldante.example/support/#seccion-2');
  expired=true;
  await journey.getByRole('button',{name:'Comprobar plan'}).click();
  await journey.getByText('Plan Gratis.',{exact:true}).waitFor();
  await journey.close();
  console.log('Synthetic commercial journey: free, checkout, return, confirmed Premium, extension, invoice and expiration');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
