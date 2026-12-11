'use strict';
// Offline only. There is deliberately no deploy or enable command in this tool.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function prepare(out=path.join(root,'dist-stripe-sandbox')){
 const settings=require('../billing/settings.json'),config=require('../billing/sandbox.json');
 if(settings.enabled!==false||settings.clientEnabled!==false||config.deploymentAuthorized!==false||config.secretMountAuthorized!==false||config.testUIDs.length)throw Error('Este preparador solo produce una release cerrada.');
 require('../billing/runtime.cjs').runtimeCheck(settings,config,{FIREBASE_CONFIG:JSON.stringify({projectId:settings.projectId})},'22.0.0');
 const artifact=path.resolve(out,'functions');fs.mkdirSync(artifact,{recursive:true});
 // Stripe is bundled from its separate, pinned package. Admin/Functions use the
 // unchanged Node22 backend lock, avoiding a second dependency resolution.
 if(fs.readdirSync(artifact).some(n=>!['index.cjs','package.json','package-lock.json','LICENSE-Stripe.txt'].includes(n)||!fs.lstatSync(path.join(artifact,n)).isFile()))throw Error('El directorio contiene archivos ajenos al manifiesto; consérvalo y usa una carpeta nueva.');
 const build=esbuild.buildSync({entryPoints:[path.join(root,'billing/index.cjs')],outfile:path.join(artifact,'index.cjs'),platform:'node',target:'node22',format:'cjs',bundle:true,external:['firebase-admin/*','firebase-functions/*'],legalComments:'none',metafile:true});
 for(const name of ['package.json','package-lock.json'])fs.copyFileSync(path.join(root,'remote',name),path.join(artifact,name));
 fs.copyFileSync(path.join(root,'billing/node_modules/stripe/LICENSE'),path.join(artifact,'LICENSE-Stripe.txt'));
 const files=['index.cjs','package-lock.json','package.json','LICENSE-Stripe.txt'].map(name=>({name,sha256:sha(fs.readFileSync(path.join(artifact,name)))}));
 const sources=[...new Set([...Object.keys(build.metafile.inputs).filter(n=>!n.includes('node_modules/')),'billing/package.json','billing/package-lock.json','scripts/prepare-stripe-sandbox.cjs','scripts/inspect-stripe-sandbox.cjs'])].sort().map(name=>({name,sha256:sha(fs.readFileSync(path.join(root,name)))}));
 const plan={version:1,mode:'OFFLINE_CLOSED_PLAN',project:settings.projectId,region:config.region,functions:[config.userFunction,config.webhookFunction],runtime:'nodejs22',deploymentAuthorized:false,remoteDataEnabled:false,clientEnabled:false,secretMountAuthorized:false,testAccounts:0,settingsHash:sha(JSON.stringify(settings)),runtimeConfigHash:sha(JSON.stringify(config)),stripeSdk:require('../billing/package.json').dependencies.stripe,apiVersion:settings.apiVersion,files,sources,pending:['Stripe Account ID and API verification','Fiscal/legal validation and terms URL','Portal and reminder delivery validation','Owner authorization for secrets/IAM/deploy and each synthetic account'],historicalObservedDataRevision:'remotev1-00014-vog',historicalObservationIsNewAudit:false};
 const result={...plan,planHash:sha(JSON.stringify(plan))};fs.writeFileSync(path.resolve(out,'plan.json'),JSON.stringify(result,null,2)+'\n');return result;
}
if(require.main===module){if(process.argv.length>2)throw Error('Sin opciones de red, despliegue o apertura.');console.log(JSON.stringify(prepare(),null,2));}
module.exports={prepare};
