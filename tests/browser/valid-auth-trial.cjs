'use strict';
// Real pinned Web SDK in Chromium, ALL network intercepted. Not real attestation.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const core=require('../../trial/valid-auth-core.cjs'),probe=require('../../scripts/probe-remote-staging-valid.cjs'),negative=require('../../scripts/probe-remote-staging-negative.cjs');
const uid='synthetic_browser_uid',tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-valid-browser-'));
const config={firebase:{apiKey:'AIza'+'a'.repeat(35),projectId:core.PROJECT,appId:core.APP,authDomain:core.PROJECT+'.firebaseapp.com',storageBucket:core.PROJECT+'.firebasestorage.app',messagingSenderId:core.NUMBER}};
let stage='build';
function jwt(claims){return 'eyJhbGciOiJSUzI1NiJ9.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.c3ludGhldGlj';}
(async()=>{let browser;try{
 const file=path.join(tmp,'public.json');fs.writeFileSync(file,JSON.stringify(config));const out=path.join(tmp,'page');await require('../../scripts/build-valid-auth-trial.cjs').buildTrial({configFile:file,out});
 browser=await chromium.launch({executablePath:process.env.FULLHOUSE_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 for(const width of [1280,390]){
  const context=await browser.newContext({viewport:{width,height:920},serviceWorkers:'block'}),page=await context.newPage(),requests=[],unknown=[],errors=[];let posts=0,emissions=0;
  const at=Date.now(),time={iat:Math.floor(at/1000)-10,exp:Math.floor(at/1000)+3600};
  const auth=jwt({...time,iss:'https://securetoken.google.com/'+core.PROJECT,aud:core.PROJECT,sub:uid,email:'controlled@example.test',email_verified:true,auth_time:time.iat,firebase:{sign_in_provider:'password'}});
  const app=jwt({...time,iss:'https://firebaseappcheck.googleapis.com/'+core.NUMBER,aud:['projects/'+core.PROJECT,'projects/'+core.NUMBER],sub:core.APP});
  page.on('pageerror',()=>errors.push('pageerror'));
  await context.route('**/*',async route=>{
   const request=route.request(),u=new URL(request.url());requests.push(u.hostname+u.pathname);
   if(u.origin===core.ORIGINS[0]){
    const name=u.pathname==='/auth-trial/'?'index.html':u.pathname.split('/').pop();
    if(['index.html','trial.js','trial-config.js'].includes(name))return route.fulfill({path:path.join(out,name),contentType:name.endsWith('.js')?'application/javascript':'text/html'});
   }
   if(u.hostname==='identitytoolkit.googleapis.com'&&u.pathname==='/v1/accounts:signInWithPassword')return route.fulfill({json:{localId:uid,email:'controlled@example.test',emailVerified:true,idToken:auth,refreshToken:'synthetic-memory-only-refresh',expiresIn:'3600',registered:true}});
   if(u.hostname==='identitytoolkit.googleapis.com'&&u.pathname==='/v1/accounts:lookup')return route.fulfill({json:{users:[{localId:uid,email:'controlled@example.test',emailVerified:true,providerUserInfo:[{providerId:'password',rawId:'controlled@example.test',email:'controlled@example.test'}]}]}});
   if(u.hostname==='securetoken.googleapis.com'&&u.pathname==='/v1/token')return route.fulfill({json:{access_token:auth,expires_in:'3600',token_type:'Bearer',refresh_token:'synthetic-memory-only-refresh',id_token:auth,user_id:uid,project_id:core.NUMBER}});
   if(u.hostname==='www.google.com'&&u.pathname==='/recaptcha/enterprise.js')return route.fulfill({contentType:'application/javascript',body:'let syntheticCallback;window.grecaptcha={enterprise:{ready:fn=>fn(),render:(_id,options)=>{syntheticCallback=options.callback;return 0;},execute:async()=>{syntheticCallback();return "synthetic-provider-response";}}};'});
   if(['content-firebaseappcheck.googleapis.com','firebaseappcheck.googleapis.com'].includes(u.hostname)&&u.pathname===`/v1/projects/${core.PROJECT}/apps/${core.APP}:exchangeRecaptchaEnterpriseToken`){emissions++;return route.fulfill({json:{token:app,ttl:'3600s'}});}
   if(request.url()===negative.ENDPOINT){
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':core.ORIGINS[0],'access-control-allow-methods':'POST','access-control-allow-headers':'content-type,authorization,x-firebase-appcheck'}});
    assert.equal(request.method(),'POST');assert.equal(request.postData(),core.BODY);const c=core.CASES[posts++],headers=request.headers();
    assert.equal(headers.authorization,c.auth==='missing'?undefined:'Bearer '+(c.auth==='valid'?auth:'fullhouse-trial-invalid-auth'));
    assert.equal(headers['x-firebase-appcheck'],c.app==='missing'?undefined:c.app==='valid'?app:'fullhouse-trial-invalid-appcheck');
    return route.fulfill({status:c.http,headers:{'access-control-allow-origin':core.ORIGINS[0]},json:{error:{status:c.rpc,message:'synthetic only'}}});
   }
   unknown.push(u.hostname+u.pathname);return route.abort('blockedbyclient');
  });
  stage='page-load';await page.goto(core.ORIGINS[0]+'/auth-trial/');assert.equal(requests.filter(s=>!s.startsWith('fullhouse-staging.web.app/')).length,0,'no SDK network before consent');
  const ticket={kind:'closed-auth-preflight-v1',project:core.PROJECT,planHash:probe.plan().planHash,runId:'303e7ebb-8c46-40d9-8094-b73c41eec2ae',endpoint:negative.ENDPOINT,fingerprint:'a'.repeat(64),issuedAt:at,expiresAt:at+900000};
  stage='form';await page.locator('#ticket').fill(JSON.stringify({status:'preflight-verified',ticket}));await page.locator('#hash').fill(ticket.planHash);await page.locator('#site').fill('6L'+'a'.repeat(38));await page.locator('#uid').fill(uid);await page.locator('#email').fill('controlled@example.test');await page.locator('#password').fill('Synthetic-Only-Password');await page.locator('#consent').check();
  await page.getByRole('button',{name:'Ejecutar una sola vez y cerrar sesión'}).focus();await page.keyboard.press('Enter');
  stage='run';await page.waitForFunction(()=>document.getElementById('results').textContent.includes('browser-cases-confirmed-awaiting-postflight')||document.getElementById('status').textContent.startsWith('DETENIDO'),undefined,{timeout:10000});
  const text=await page.locator('#results').textContent();
  if(!text||JSON.parse(text).status==='stopped')console.log(JSON.stringify({syntheticDiagnostic:true,status:await page.locator('#status').textContent(),identity:text?JSON.parse(text).identity:null,unknown,endpointPosts:posts,appCheckExchanges:emissions,pageErrors:errors.length,requestPaths:requests}));
  stage='report';const report=JSON.parse(await page.locator('#results').textContent());core.reportCheck(report,ticket.planHash);stage='request-counts';assert.equal(posts,5);assert.equal(emissions,1);assert.equal(errors.length,0);assert.deepEqual(unknown,[]);
  stage='memory';
  assert.equal(await page.locator('#password').inputValue(),'');assert.equal(await page.locator('#email').inputValue(),'');
  const storage=await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length,indexedDB:typeof indexedDB}));assert.deepEqual(storage,{local:0,session:0,indexedDB:'undefined'});
  stage='layout';assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth),true,'no horizontal overflow');
  // Reload starts without a session, report, tokens or SDK network activity.
  stage='reload';const count=requests.filter(s=>!s.startsWith('fullhouse-staging.web.app/')).length;await page.reload();assert.equal(await page.locator('#results').textContent(),'');assert.equal(requests.filter(s=>!s.startsWith('fullhouse-staging.web.app/')).length,count);
  await context.close();console.log(JSON.stringify({width,status:'synthetic-browser-passed',endpointPosts:posts,appCheckExchanges:emissions,realNetwork:false}));
 }
}finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true});}})().catch(()=>{console.error('Synthetic browser flow failed at '+stage+'; no real endpoint or credential requests were permitted.');process.exitCode=1;});
