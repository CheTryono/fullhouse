'use strict';
// Local HTML with technical strings only. No owner file, review manifest or approval is read/created.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('../../commercial/legal-publication.cjs'),V3=require('../../commercial/legal-staging-v3.cjs'),CONTACT=require('../../commercial/legal-content-v3.cjs').CONTACT;
(async()=>{
 const documents=V3.sources(),origin='http://127.0.0.1:5173',fixtures=new Map();let browser,checks=0;
 const technical=Object.freeze({responsible:'IDENTIDAD_TECNICA',address:'DIRECCION_TECNICA.',supportEmail:CONTACT,privacyEmail:CONTACT,fiscalDisclosure:'TEXTO_TECNICO'});
 const network=[],errors=[],viewports=[{width:1280,height:900},{width:390,height:844}];
 try{
  for(const key of G.PAGES)fixtures.set(origin+'/'+key+'/index.html',V3.renderDocument(documents[key],key,technical,fs.readFileSync(path.resolve(__dirname,'../../commercial/legal.css'),'utf8')));
  browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  for(const viewport of viewports){
   const context=await browser.newContext({viewport,offline:true});
   // All local fixture responses are supplied in RAM. No server, owner directory or real endpoint is used.
   await context.route('**/*',route=>{const body=fixtures.get(route.request().url());if(body!==undefined)return route.fulfill({status:200,contentType:'text/html; charset=utf-8',body});network.push(route.request().url());return route.abort();});
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/terms/index.html');
   for(const [position,key] of G.PAGES.entries()){
    if(position){await page.locator('nav.documents a[href="../'+key+'/index.html"]').click();await page.waitForURL(origin+'/'+key+'/index.html');}
    assert(await page.locator('html[data-legal-presentation=staging-public-v1]').count());assert.equal(await page.locator('#revision').count(),0);assert.equal(await page.locator('#fuentes').count(),0);assert((await page.locator('#alcance').innerText()).includes('Sin dinero real'));checks+=4;
    const identityTitle=key==='privacy'?'Información del responsable':'Datos del responsable';
    assert.equal(await page.locator('#responsable h2').textContent(),identityTitle);
    const links=await page.locator('.index li').evaluateAll(items=>items.map(li=>({href:li.querySelector('a').getAttribute('href'),label:li.textContent,marker:getComputedStyle(li).listStyleType})));
    assert(links.length>0);
    for(const [i,link]of links.entries()){
     assert.equal(link.marker,'decimal');assert(!/^\d+\./.test(link.label));assert.equal(link.href,'#seccion-'+(i+1));
     await page.locator('.index a').nth(i).click();assert.equal(await page.evaluate(()=>location.hash),link.href);
     assert.equal(await page.locator(link.href+' h2').textContent(),(i+1)+'. '+link.label);checks++;
    }
    await page.locator('.index a[href="#responsable"]').click();assert.equal(await page.evaluate(()=>location.hash),'#responsable');checks++;
    assert.deepEqual(await page.locator('#responsable dd').allTextContents(),key==='privacy'?[technical.responsible,technical.address,CONTACT]:[technical.responsible,technical.address]);
    const text=await page.locator('main').innerText();
    for(const value of [technical.responsible,technical.address,CONTACT])assert.equal(text.split(value).length-1,1,key+' '+value);
    if(key==='terms'||key==='privacy'){const initial=await page.locator('#seccion-1').innerText();assert(!initial.includes(technical.responsible)&&!initial.includes(technical.address));}
    checks++;
   }
   await context.close();
  }
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'synthetic-staging-public-v3-navigation-confirmed',transport:'in-memory-local-fixtures',networkDisabled:true,directFileOpeningTested:false,documents:5,viewports,checks,externalRequests:network.length,pageErrors:errors.length}));
 }finally{if(browser)await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
