'use strict';
// Offline default. Authorized modes perform three metadata GETs, no endpoint POSTs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const negative=require('./probe-remote-staging-negative.cjs'),g=require('./remote-staging-gcloud.cjs'),{canonical}=require('./remote-staging-recovery.cjs'),core=require('../trial/valid-auth-core.cjs');
const root=path.resolve(__dirname,'..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function plan(){
 g.closed(undefined,undefined,{});
 const files=['scripts/probe-remote-staging-valid.cjs','scripts/probe-remote-staging-negative.cjs','scripts/build-valid-auth-trial.cjs','scripts/verify-remote-staging-release.cjs','scripts/remote-staging-release-shapes.cjs','trial/valid-auth-core.cjs','trial/valid-auth-browser.js','trial/valid-auth.html','auth/firebase.ts','auth/errors.ts','package-lock.json'];
 const p={mode:'PLAN_ONLY_NO_NETWORK',project:core.PROJECT,appId:core.APP,origins:core.ORIGINS,revision:negative.REVISION,imageDigest:negative.DIGEST,
  releaseHash:require('./verify-remote-staging-release.cjs').localRelease().releaseHash,
  controls:Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(path.join(root,f)))])),
  cases:core.CASES,body:core.BODY,limits:{posts:5,requestBytes:512,responseBytes:8192,timeoutMs:10000,preflightMinutes:15},
  requires:'Independent owner authorization for configuration/account/page publication and trial. CLI FULLHOUSE_AUTHORIZE_VALID_PROBE=fullhouse-staging + FULLHOUSE_APPROVED_VALID_PLAN=<hash>; browser exact hash + explicit consent.',
  metadata:'Reuse PR37 closure checks: 3 GET before, 3 after. No infrastructure audit, negatives, operator token in browser or data methods.',
  remoteEnabled:false,clientEnabled:false,userActivationAuthorized:false};
 return {...p,planHash:sha(canonical(p))};
}
async function observe({mode,runId,report,env=process.env,nodeVersion=process.versions.node,execute=(a,o)=>execFileSync('gcloud',a,o),getToken,fetcher=fetch,now=Date.now}={}){
 const p=plan();
 if(env.FULLHOUSE_AUTHORIZE_VALID_PROBE!==core.PROJECT||env.FULLHOUSE_APPROVED_VALID_PLAN!==p.planHash||nodeVersion.split('.')[0]!=='22'||!['before','after'].includes(mode))throw Error('Autorización/hash/Node22/modo no verificados.');
 g.closed(undefined,undefined,env);if(env.NODE_OPTIONS||env.NODE_TLS_REJECT_UNAUTHORIZED&&env.NODE_TLS_REJECT_UNAUTHORIZED!=='1')throw Error('Proceso/TLS inseguro.');
 if(mode==='before'&&!core.UUID.test(runId)||mode==='after'&&!core.reportCheck(report,p.planHash,now()))throw Error('Identidad de ensayo/informe no verificada.');
 const opts={encoding:'utf8',env:{...env,CLOUDSDK_CORE_DISABLE_PROMPTS:'1',CLOUDSDK_CORE_DISABLE_USAGE_REPORTING:'1',CLOUDSDK_COMPONENT_MANAGER_DISABLE_UPDATE_CHECK:'1'},stdio:['ignore','pipe','pipe'],timeout:20000,maxBuffer:1024*1024};
 if(JSON.parse(execute(['version','--format=json'],opts))['Google Cloud SDK']!==g.SDK_VERSION)throw Error('SDK no revisado.');
 const config=JSON.parse(execute(['config','list','--format=json'],opts));
 if(config.core?.project!==core.PROJECT||Object.values(config.api_endpoint_overrides||{}).some(Boolean)||['credential_file_override','access_token_file','impersonate_service_account'].some(k=>config.auth?.[k])||[true,'true','True'].includes(config.core?.log_http))throw Error('Perfil CLI no permitido.');
 const token=getToken?getToken():execute(['auth','print-access-token','--quiet'],opts).trim();if(typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))throw Error('Sin sesión autorizada.');
 const m=await negative.metadata(token,fetcher);
 const out={mode,project:core.PROJECT,planHash:p.planHash,status:'blocked',checks:m.checks,observations:m.observations,remoteEnabled:false,clientEnabled:false,userActivationAuthorized:false};
 if(!m.verified)return out;
 if(mode==='before'){
  const issuedAt=now();return {...out,status:'preflight-verified',ticket:{kind:'closed-auth-preflight-v1',project:core.PROJECT,planHash:p.planHash,runId,endpoint:m.endpoint,fingerprint:m.fingerprint,issuedAt,expiresAt:issuedAt+15*60*1000}};
 }
 const unchanged=report.ticket.fingerprint===m.fingerprint&&report.ticket.endpoint===m.endpoint;
 return {...out,status:unchanged?'closed-auth-appcheck-confirmed':'blocked',unchanged,runId:report.ticket.runId,cases:report.cases,
  evidenceLimits:'Local claim checks are not signature proof. HTTP is not proof of zero writes or isolation. Missing Auth + valid App Check is masked by closure.'};
}
module.exports={plan,observe};
if(require.main===module)(async()=>{
 const args=process.argv.slice(2);
 if(!args.length||args.length===1&&args[0]==='--plan')return console.log(JSON.stringify(plan(),null,2));
 let result;
 if(args.length===2&&args[0]==='--before')result=await observe({mode:'before',runId:args[1]});
 else if(args.length===2&&args[0]==='--after'){
  const file=fs.lstatSync(args[1]);if(!file.isFile()||file.isSymbolicLink()||file.size>32768)throw Error('Informe incompatible.');
  result=await observe({mode:'after',report:JSON.parse(fs.readFileSync(args[1],'utf8'))});
 }else throw Error('Solo --plan, --before UUID o --after informe público. Sin tokens o URLs libres.');
 console.log(JSON.stringify(result,null,2));if(result.status==='blocked')process.exitCode=2;
})().catch(()=>{console.error('STOPPED: no se han verificado consentimiento, plan, entorno o metadata. Sin reintento automático.');process.exitCode=2;});
