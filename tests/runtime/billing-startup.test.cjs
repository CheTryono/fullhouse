'use strict';
const{test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),net=require('node:net');
const {prepare}=require('../../scripts/prepare-stripe-sandbox.cjs');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function port(){const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const p=s.address().port;await new Promise(r=>s.close(r));return p;}
async function framework(target,work){
 assert.match(process.versions.node,/^22\./,'Ejecutar esta prueba con Node 22.');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-billing-startup-')),p=await port();prepare(dir);
 const source=path.join(dir,'functions'),env={PATH:process.env.PATH,NODE_PATH:path.resolve(__dirname,'../../remote/node_modules'),FIREBASE_CONFIG:JSON.stringify({projectId:'fullhouse-staging'}),PORT:String(p)};
 const child=spawn(process.execPath,[path.join(path.dirname(require.resolve('@google-cloud/functions-framework')),'main.js'),'--source='+source,'--target='+target,'--signature-type=http'],{env,stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);
 try{for(let i=0;i<120&&!output.includes('Serving function');i++){if(child.exitCode!==null)throw Error(output);await pause(50);}assert.match(output,/Serving function/);await work('http://127.0.0.1:'+p);assert(!output.includes('Error:'),output);}finally{child.kill('SIGTERM');await new Promise(r=>child.exitCode!==null?r():child.once('exit',r));fs.rmSync(dir,{recursive:true,force:true});}
}
test('packaged Node22 user endpoint boots without GCLOUD_PROJECT and remains closed before credentials/network',async()=>framework('billingV1',async url=>{const r=await fetch(url,{method:'POST',headers:{origin:'https://fullhouse-staging.web.app','content-type':'application/json'},body:JSON.stringify({data:{method:'status',input:{}}})});assert.equal(r.status,503);assert.equal((await r.json()).error.status,'UNAVAILABLE');}));
test('packaged independent webhook starts and rejects all work while closed',async()=>framework('billingWebhookV1',async url=>{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:'{}'});assert.equal(r.status,503);assert.equal((await r.json()).error.status,'UNAVAILABLE');}));
