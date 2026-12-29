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
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
