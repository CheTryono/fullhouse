'use strict';
// Offline only. There is deliberately no deploy or enable command in this tool.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function bundle(out,{settings,config}){
 const artifact=path.resolve(out,'functions');fs.mkdirSync(artifact,{recursive:true});
 if(fs.readdirSync(artifact).some(n=>!['index.cjs','package.json','package-lock.json','LICENSE-Stripe.txt','.gcloudignore'].includes(n)||!fs.lstatSync(path.join(artifact,n)).isFile()||fs.lstatSync(path.join(artifact,n)).isSymbolicLink()))throw Error('Artefacto ajeno; conservarlo y elegir salida nueva.');
 const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'fullhouse-billing-source-'));
 try{
  // Preserve relative module layout; external SDKs resolve from the pinned root.
  for(const name of ['billing','remote','beta']){fs.mkdirSync(path.join(temp,name));for(const file of fs.readdirSync(path.join(root,name)))if(/\.(?:cjs|json)$/.test(file)&&!file.endsWith('.local.json'))fs.copyFileSync(path.join(root,name,file),path.join(temp,name,file));}
  fs.writeFileSync(path.join(temp,'billing/settings.json'),JSON.stringify(settings));fs.writeFileSync(path.join(temp,'billing/sandbox.json'),JSON.stringify(config));
  const build=esbuild.buildSync({entryPoints:[path.join(temp,'billing/index.cjs')],write:false,absWorkingDir:temp,minify:true,platform:'node',target:'node22',format:'cjs',bundle:true,nodePaths:[path.join(root,'billing/node_modules'),path.join(root,'node_modules')],external:['firebase-admin/*','firebase-functions/*'],legalComments:'none',metafile:true});
  const bytes={'index.cjs':build.outputFiles[0].contents,'package.json':fs.readFileSync(path.join(root,'remote/package.json')),'package-lock.json':fs.readFileSync(path.join(root,'remote/package-lock.json')),'LICENSE-Stripe.txt':fs.readFileSync(path.join(root,'billing/node_modules/stripe/LICENSE'))};
  for(const [name,b]of Object.entries(bytes)){const file=path.join(artifact,name);if(fs.existsSync(file)&&!fs.readFileSync(file).equals(Buffer.from(b)))throw Error('Artefacto distinto conservado; elegir directorio nuevo.');}
  for(const [name,b]of Object.entries(bytes))fs.writeFileSync(path.join(artifact,name),b,{mode:0o600});
  const files=Object.entries(bytes).map(([name,b])=>({name,sha256:sha(b)}));
  const inputs=Object.keys(build.metafile.inputs).filter(n=>!n.includes('node_modules/')).map(n=>path.relative(temp,path.resolve(temp,n))).filter(n=>!n.startsWith('..'));
  return {artifact,build:{metafile:{inputs:Object.fromEntries(inputs.map(n=>[n,{}]))}},files};
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
function prepare(out=path.join(root,'dist-stripe-sandbox')){
 const settings=require('../billing/settings.json'),config=require('../billing/sandbox.json');
 if(settings.enabled!==false||settings.clientEnabled!==false||config.deploymentAuthorized!==false||config.secretMountAuthorized!==false||config.testUIDs.length)throw Error('Este preparador solo produce una release cerrada.');
 require('../billing/runtime.cjs').runtimeCheck(settings,config,{FIREBASE_CONFIG:JSON.stringify({projectId:settings.projectId})},'22.0.0');
 const {artifact,build,files}=bundle(out,{settings,config});
 const sources=[...new Set([...Object.keys(build.metafile.inputs).filter(n=>!n.includes('node_modules/')),'billing/package.json','billing/package-lock.json','scripts/prepare-stripe-sandbox.cjs','scripts/inspect-stripe-sandbox.cjs'])].sort().map(name=>({name,sha256:sha(fs.readFileSync(path.join(root,name)))}));
 const plan={version:1,mode:'OFFLINE_CLOSED_PLAN',project:settings.projectId,region:config.region,functions:[config.userFunction,config.webhookFunction],runtime:'nodejs22',deploymentAuthorized:false,remoteDataEnabled:false,clientEnabled:false,secretMountAuthorized:false,testAccounts:0,settingsHash:sha(JSON.stringify(settings)),runtimeConfigHash:sha(JSON.stringify(config)),stripeSdk:require('../billing/package.json').dependencies.stripe,apiVersion:settings.apiVersion,files,sources,pending:['Stripe Account ID and API verification','Fiscal/legal validation and terms URL','Portal and reminder delivery validation','Owner authorization for secrets/IAM/deploy and each synthetic account'],historicalObservedDataRevision:'remotev1-00014-vog',historicalObservationIsNewAudit:false};
 const result={...plan,planHash:sha(JSON.stringify(plan))};fs.writeFileSync(path.resolve(out,'plan.json'),JSON.stringify(result,null,2)+'\n');return result;
}
if(require.main===module){if(process.argv.length>2)throw Error('Sin opciones de red, despliegue o apertura.');console.log(JSON.stringify(prepare(),null,2));}
module.exports={prepare,bundle};
