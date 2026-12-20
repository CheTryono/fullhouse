'use strict';
// Exact closed v3 bundle, real Functions Framework, loopback requests only; no secrets.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net'),{spawn}=require('node:child_process');
const H=require('../helpers/financial-v3.cjs'),C=require('../../scripts/financial-v3-candidate.cjs');
test('Node22 closed v3 candidate starts both packaged endpoints and returns unavailable before credentials or network',async()=>{
 assert.match(process.versions.node,/^22\./);const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-fin-v3-runtime-'));
 try{const f=H.fixture(path.join(temp,'private')),r=C.prepareClosed(f.selection,{out:path.join(temp,'closed')});
  for(const target of ['billingV1','billingWebhookV1']){
   const s=net.createServer();await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));const port=s.address().port;await new Promise(resolve=>s.close(resolve));
   const child=spawn(process.execPath,[path.join(path.dirname(require.resolve('@google-cloud/functions-framework')),'main.js'),'--source='+r.candidate.artifact,'--target='+target,'--signature-type=http'],{env:{PATH:process.env.PATH,NODE_PATH:path.resolve(__dirname,'../../remote/node_modules'),FIREBASE_CONFIG:JSON.stringify({projectId:'fullhouse-staging'}),PORT:String(port)},stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>log+=b);
   try{for(let i=0;i<150&&child.exitCode===null&&!log.includes('Serving function');i++)await new Promise(resolve=>setTimeout(resolve,40));assert.match(log,/Serving function/);const response=await fetch('http://127.0.0.1:'+port,{method:'POST',headers:{origin:'https://fullhouse-staging.web.app','content-type':'application/json'},body:'{"data":{"method":"status","input":{}}}'});assert.equal(response.status,503);assert.equal((await response.json()).error.status,'UNAVAILABLE');}
   finally{if(child.exitCode===null){const exited=new Promise(resolve=>child.once('exit',resolve));child.kill('SIGTERM');await exited;}}
  }
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
