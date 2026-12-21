'use strict';
// A separate deployment consent is required even after publication preparation was approved.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),G=require('../commercial/legal-publication.cjs'),F=require('../commercial/financial-legal-v3.cjs');
function gate(manifest,env,node){
 if(!node.startsWith('24.')||env.ALDANTE_AUTHORIZE_HOSTING_DEPLOY!==G.PROJECT||env.ALDANTE_APPROVED_HOSTING_ARTIFACT!==manifest.artifactHash)throw Error('Faltan Node24 y autorización independiente del Hosting exacto.');
 if(env.NODE_OPTIONS||env.GOOGLE_APPLICATION_CREDENTIALS||env.FIREBASE_TOKEN||env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||Object.keys(env).some(k=>env[k]&&/EMULATOR|FIREBASE_DEBUG|APPCHECK_DEBUG|CLOUDSDK_AUTH_|CLOUDSDK_API_ENDPOINT_OVERRIDES_/.test(k)))throw Error('Entorno de despliegue no admitido.');
}
function verify(manifest,selection,publicationFile,targetFile){
 const {artifactHash,...body}=manifest,target=G.privateJSON(F.privateFile(targetFile)),{candidateHash,planHash,...raw}=target;
 if(manifest.version!==1||manifest.mode!=='OFFLINE_HOSTING_CANDIDATE'||manifest.site!==G.PROJECT||artifactHash!==G.digest(G.canonical(body))||(candidateHash||planHash)!==G.digest(G.canonical(raw))||manifest.financialPlan!==(candidateHash||planHash)||target.project!==G.PROJECT||manifest.sourceHash!==F.sourceHash())throw Error('Manifiesto/objetivo/fuentes distintos; no desplegar.');
 if(manifest.targetKind==='closed-candidate'){if(target.mode!=='CLOSED_CANDIDATE_NO_WINDOW'||target.settings.enabled!==false||target.settings.clientEnabled!==false||target.config.deploymentAuthorized!==false||target.config.secretMountAuthorized!==false||target.config.testUIDs.length)throw Error('El candidato no está cerrado.');}
 else if(manifest.targetKind!=='financial-plan'||Date.now()<target.createdAtMs||Date.now()>target.expiresAtMs)throw Error('Plan financiero ausente o ventana vencida.');
 const authorized=F.authorizeHosting(selection,publicationFile,manifest.financialPlan);
 if(authorized.review.reviewHash!==manifest.legalPublication?.reviewHash)throw Error('Documentos no coinciden.');
 F.verifyHostingSite(selection,authorized.review,manifest.out);
 const files={};function walk(dir,prefix=''){for(const name of fs.readdirSync(dir).sort()){const file=path.join(dir,name),st=fs.lstatSync(file);if(st.isSymbolicLink())throw Error('Enlace no permitido.');if(st.isDirectory())walk(file,prefix+name+'/');else if(st.isFile()){const b=fs.readFileSync(file);files[prefix+name]={sha256:G.digest(b),size:b.length};}else throw Error('Recurso no regular.');}}walk(manifest.out);
 if(G.canonical(files)!==G.canonical(manifest.files))throw Error('Recursos modificados tras aprobación.');
 const configFile=F.privateFile(manifest.hostingConfigFile),bytes=fs.readFileSync(configFile),config=JSON.parse(bytes);
 if(G.digest(bytes)!==manifest.hostingConfigHash||Object.keys(config).join(',')!=='hosting'||config.hosting.site!==G.PROJECT||path.resolve(config.hosting.public)!==manifest.out)throw Error('Configuración Hosting distinta.');
 return configFile;
}
async function deploy(manifestFile,{selectionFile,publicationFile,targetFile,env=process.env,node=process.versions.node,execute=execFileSync,fetcher=fetch}={}){
 const manifest=G.privateJSON(F.privateFile(manifestFile));gate(manifest,env,node);
 const selection=F.selection(G.privateJSON(F.privateFile(selectionFile))),configFile=verify(manifest,selection,publicationFile,targetFile);
 try{
  execute(path.resolve(__dirname,'../node_modules/.bin/firebase'),['deploy','--project',G.PROJECT,'--config',configFile,'--only','hosting'],{cwd:path.resolve(__dirname,'..'),stdio:'pipe',timeout:1200000,maxBuffer:1024*1024});
  for(const name of ['index.html',...G.PAGES.map(k=>k+'/index.html')]){const response=await fetcher('https://'+G.PROJECT+'.web.app/'+name,{redirect:'error',signal:AbortSignal.timeout(15000)});if(!response.ok||G.digest(Buffer.from(await response.arrayBuffer()))!==manifest.files[name]?.sha256)throw Error('HTML no confirmado.');}
  return{status:'financial-hosting-published-and-html-verified',site:G.PROJECT,htmlChecks:6,functionsDeployed:false};
 }catch{throw Error('STOPPED: Hosting puede haberse publicado; inspeccionar antes de repetir. Sin reintento o reversión automática.');}
}
function verifyLocal(manifestFile,{selectionFile,publicationFile,targetFile}){const manifest=G.privateJSON(F.privateFile(manifestFile)),selection=F.selection(G.privateJSON(F.privateFile(selectionFile)));verify(manifest,selection,publicationFile,targetFile);return{status:'staging-public-hosting-verified-locally',filesVerified:Object.keys(manifest.files).length,legalHTMLVerified:5,presentation:manifest.legalPublication.presentation,network:false,deploymentAuthorized:false};}
module.exports={gate,verify,verifyLocal,deploy};
if(require.main===module){const args=process.argv.slice(2);if(!args.length)console.log(JSON.stringify({mode:'PLAN_ONLY_NO_NETWORK',deploymentAuthorized:false,requires:'Independent consent, exact Hosting hash, private selection/publication/target; no deploy by default.'}));else if(args.length===9&&['--deploy','--verify'].includes(args[0])&&args[1]==='--manifest'&&args[3]==='--selection'&&args[5]==='--publication-authorization'&&args[7]==='--target')Promise.resolve().then(()=> (args[0]==='--verify'?verifyLocal:deploy)(args[2],{selectionFile:args[4],publicationFile:args[6],targetFile:args[8]})).then(r=>console.log(JSON.stringify(r))).catch(()=>{console.error('Hosting detenido; no repetir automáticamente ni exponer archivos privados.');process.exitCode=2;});else{console.error('Argumentos no admitidos.');process.exitCode=2;}}
