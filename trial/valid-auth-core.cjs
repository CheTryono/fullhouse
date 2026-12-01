'use strict';
// Pure browser protocol. No credentials in plans, tickets or reports.
const PROJECT='fullhouse-staging',NUMBER='664973716762',APP='1:664973716762:web:c8407ddc2d0dc3ef8090a3';
const ORIGINS=['https://fullhouse-staging.web.app','https://fullhouse-staging.firebaseapp.com'];
const CASES=Object.freeze([
 {id:'valid-both',auth:'valid',app:'valid',http:503,rpc:'UNAVAILABLE'},
 {id:'invalid-auth-valid-app',auth:'invalid',app:'valid',http:401,rpc:'UNAUTHENTICATED'},
 {id:'valid-auth-missing-app',auth:'valid',app:'missing',http:401,rpc:'UNAUTHENTICATED'},
 {id:'valid-auth-invalid-app',auth:'valid',app:'invalid',http:401,rpc:'UNAUTHENTICATED'},
 {id:'missing-auth-valid-app',auth:'missing',app:'valid',http:503,rpc:'UNAVAILABLE'}
]);
const BODY=JSON.stringify({data:{method:'read',input:{revisionId:null}}});
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function stop(){throw Error('Ensayo detenido: consentimiento, identidad, cierre o respuesta no verificables.');}
function exact(o,keys){if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).sort().join()!==[...keys].sort().join())stop();}
function endpoint(url){
 if(url==='https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1')return true;
 try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname==='/'&&(/^remotev1-[a-z0-9]+-uc\.a\.run\.app$/.test(u.hostname)||u.hostname===`remotev1-${NUMBER}.us-central1.run.app`);}catch{return false;}
}
function ticketCheck(t,planHash,now=Date.now()){
 exact(t,['kind','project','planHash','runId','endpoint','fingerprint','issuedAt','expiresAt']);
 if(t.kind!=='closed-auth-preflight-v1'||t.project!==PROJECT||!/^[a-f0-9]{64}$/.test(planHash)||t.planHash!==planHash||!UUID.test(t.runId)||!endpoint(t.endpoint)||!/^[a-f0-9]{64}$/.test(t.fingerprint)||!Number.isSafeInteger(t.issuedAt)||!Number.isSafeInteger(t.expiresAt)||t.expiresAt-t.issuedAt!==15*60*1000||now<t.issuedAt||now>=t.expiresAt)stop();
 return t;
}
function environment(origin,global){
 if(!ORIGINS.includes(origin)||global.FIREBASE_APPCHECK_DEBUG_TOKEN!==undefined||global.FIREBASE_AUTH_EMULATOR_HOST!==undefined)stop();
 // Page-local only: the pinned App Check SDK otherwise caches JWTs in IndexedDB.
 // Do not open, clear or alter existing origin databases.
 Object.defineProperty(global,'indexedDB',{value:undefined,configurable:false,writable:false});
 if(global.indexedDB!==undefined)stop();
}
function publicConfig(c){
 exact(c,['firebase']);const f=c.firebase;
 if(!f||Object.keys(f).some(k=>!['apiKey','projectId','authDomain','appId','storageBucket','messagingSenderId','measurementId'].includes(k))||Object.values(f).some(v=>typeof v!=='string'||!v||/-----BEGIN|private_key|service_account/.test(v))||!/^AIza[\w-]{30,50}$/.test(f.apiKey||'')||f.projectId!==PROJECT||f.appId!==APP||f.authDomain!==PROJECT+'.firebaseapp.com'||f.storageBucket!==PROJECT+'.firebasestorage.app'||f.messagingSenderId!==NUMBER)stop();
 return c;
}
function claims(token,decode){
 if(typeof token!=='string'||token.length>16384||!/^[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+$/.test(token))stop();
 try{return JSON.parse(decode(token.split('.')[1]));}catch{stop();}
}
function identities(auth,app,uid,decode,now){
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid||''))stop();
 const a=claims(auth,decode),p=claims(app,decode),fresh=c=>Number.isSafeInteger(c.exp)&&Number.isSafeInteger(c.iat)&&c.iat*1000<=now+60000&&c.exp*1000>now+30000;
 if(a.aud!==PROJECT||a.iss!==`https://securetoken.google.com/${PROJECT}`||a.sub!==uid||a.email_verified!==true||a.firebase?.sign_in_provider!=='password'||!fresh(a)||p.iss!==`https://firebaseappcheck.googleapis.com/${NUMBER}`||!Array.isArray(p.aud)||!p.aud.includes(`projects/${PROJECT}`)||p.aud.length>2||new Set(p.aud).size!==p.aud.length||p.aud.some(v=>![`projects/${PROJECT}`,`projects/${NUMBER}`].includes(v))||p.sub!==APP||!fresh(p))stop();
 return {authIdentityMatches:true,emailVerified:true,appIdentityMatches:true,claimsFresh:true,localClaimsAreNotSignatureVerification:true};
}
async function rpcResponse(r){
 if(!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')||''))stop();
 const declared=r.headers.get('content-length');if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>8192))stop();
 const reader=r.body.getReader(),parts=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192)stop();parts.push(value);}}
 finally{await reader.cancel().catch(()=>{});}
 const bytes=new Uint8Array(size);let at=0;for(const b of parts){bytes.set(b,at);at+=b.length;}
 const j=JSON.parse(new TextDecoder().decode(bytes));
 exact(j,['error']);if(!j.error||!['UNAVAILABLE','UNAUTHENTICATED'].includes(j.error.status))stop();
 return j.error.status; // Never return server messages or arbitrary payloads.
}
async function run({ticket,planHash,origin,consent,expectedUid,port,request,decode,now=Date.now,onRecord=()=>{}}){
 const t=ticketCheck(ticket,planHash,now());if(consent!==true||!ORIGINS.includes(origin))stop();
 const report={kind:'closed-auth-report-v1',ticket:{...t},status:'stopped',identity:null,cases:[],remoteEnabled:false,clientEnabled:false,userActivationAuthorized:false};
 try{
  const user=port.current();if(!user||user.uid!==expectedUid||user.emailVerified!==true)stop();
  const auth=await port.authToken(),app=await port.appToken();
  report.identity=identities(auth,app,expectedUid,decode,now());
  for(const c of CASES){
   ticketCheck(t,planHash,now());if(port.current()!==user||user.uid!==expectedUid||user.emailVerified!==true)stop();
   // Expiration and exact identities must still hold for every request.
   identities(auth,app,expectedUid,decode,now());
   const headers={'Content-Type':'application/json'};
   if(c.auth!=='missing')headers.Authorization='Bearer '+(c.auth==='valid'?auth:'fullhouse-trial-invalid-auth');
   if(c.app!=='missing')headers['X-Firebase-AppCheck']=c.app==='valid'?app:'fullhouse-trial-invalid-appcheck';
   const result={case:c.id,http:null,rpc:null,expected:false};report.cases.push(result);
   const r=await request(t.endpoint,{method:'POST',headers,body:BODY,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
   result.http=r.status;result.rpc=await rpcResponse(r);result.expected=result.http===c.http&&result.rpc===c.rpc;
   if(port.current()!==user||!result.expected)stop();
   onRecord({...result});
  }
  report.status='browser-cases-confirmed-awaiting-postflight';
 }catch{report.status='stopped';}
 finally{try{await port.dispose();}catch{report.status='stopped';}}
 return report;
}
function reportCheck(r,hash,now=Date.now()){
 exact(r,['kind','ticket','status','identity','cases','remoteEnabled','clientEnabled','userActivationAuthorized']);ticketCheck(r.ticket,hash,now);
 if(r.kind!=='closed-auth-report-v1'||r.remoteEnabled!==false||r.clientEnabled!==false||r.userActivationAuthorized!==false||r.status!=='browser-cases-confirmed-awaiting-postflight'||JSON.stringify(r.identity)!==JSON.stringify({authIdentityMatches:true,emailVerified:true,appIdentityMatches:true,claimsFresh:true,localClaimsAreNotSignatureVerification:true})||!Array.isArray(r.cases)||r.cases.length!==5||Object.keys(r.cases).length!==5)stop();
 for(let i=0;i<CASES.length;i++){const c=r.cases[i],e=CASES[i];exact(c,['case','http','rpc','expected']);if(c.case!==e.id||c.http!==e.http||c.rpc!==e.rpc||c.expected!==true)stop();}
 return r;
}
module.exports={PROJECT,NUMBER,APP,ORIGINS,CASES,BODY,UUID,endpoint,environment,publicConfig,ticketCheck,identities,run,reportCheck};
