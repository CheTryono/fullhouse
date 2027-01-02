'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {build}=require('esbuild');
const G=require('../commercial/legal-publication.cjs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');
const {prepareIndividualLegal,approvedIndividualLegal,readLegalPages,writeLegalPages,individualSources}=require('../commercial/live/individual-legal.cjs');
const {verifyApproval}=require('../commercial/live/approval.cjs');
const {launchRoutes}=require('./aldante-launch-routes.cjs');
const {buildPage}=require('./build-private-beta-page.cjs');
const root=path.resolve(__dirname,'..');
function browserContext(manifest,config){
 const {identityHash,manifestHash}=validateManifest(manifest);
 return {action:'individual-hosting-build',identityHash,releaseHash:manifest.releaseHash,
  stateHash:manifestHash,commandHash:G.digest(G.canonical(config))};
}
function approvedConfig(bundle){
 const {manifest,config,hostingApproval,trustedKey}=bundle;
 const context=browserContext(manifest,config);
 verifyApproval(hostingApproval,{trustedKey,now:Date.now(),context});
 const origin=new URL(manifest.financial.origin);
 const fields=['apiKey','authDomain','projectId','appId'];
 function firebase(value,projectId,appId){
  if(!value||Object.keys(value).length!==fields.length||fields.some(key=>typeof value[key]!=='string')||
     !/^AIza[A-Za-z0-9_-]{35}$/.test(value.apiKey)||value.projectId!==projectId||
     value.appId!==appId||![projectId+'.firebaseapp.com',origin.hostname].includes(value.authDomain))
   throw Error('Web application differs from manifest.');
  return Object.fromEntries(fields.map(key=>[key,value[key]]));
 }
 const unified=manifest.identityAuthority==='data-v1';
 const direct=unified&&config?.routes==='gen2-direct-v1';
 const endpoints=direct?launchRoutes():null;
 if(!manifest.storage||!manifest.transport.dataAppId||!config||Object.keys(config).sort().join(',')!==(unified?(direct?'data,dataSiteKey,hostingSite,routes':'data,dataSiteKey,hostingSite'):'data,dataSiteKey,finance,financeSiteKey,hostingSite')
    ||typeof config.hostingSite!=='string'||!/^[a-z][a-z0-9-]{4,29}$/.test(config.hostingSite)||
    !(unified?[config.dataSiteKey]:[config.financeSiteKey,config.dataSiteKey]).every(key=>typeof key==='string'&&/^6L[\w-]{20,200}$/.test(key))||
    config.financeSiteKey===config.dataSiteKey)throw Error('App Check keys differ.');
 return {...(unified?{identityAuthority:'data-v1'}:{config:{firebase:firebase(config.finance,manifest.financial.projectId,manifest.financial.appId)},siteKey:config.financeSiteKey}),
  data:{config:{firebase:firebase(config.data,manifest.dataProject,manifest.transport.dataAppId)},
   siteKey:config.dataSiteKey,...(endpoints?{storageEndpoint:endpoints.storage.url}:{}),linkEndpoint:'https://us-central1-'+manifest.dataProject+'.cloudfunctions.net/aldanteEntitlementReceiverV1/identity'},
  financial:{origin:origin.origin,projectId:manifest.financial.projectId,
   endpoint:endpoints?.user.url??'https://us-central1-'+manifest.financial.projectId+'.cloudfunctions.net/aldanteBillingLiveV1',
   legalHash:manifest.legalHash,legalURL:'/terms/',privacyURL:'/privacy/',supportURL:'/support/'}};
}
async function main(){
 const args=process.argv.slice(2);
 if(![2,4].includes(args.length)||args[0]!=='--out'||args.length===4&&args[2]!=='--approved-bundle')
  throw Error('Use --out NEW_DIRECTORY with optional --approved-bundle PRIVATE_JSON.');
 const bundle=args.length===4?G.privateJSON(args[3]):null;
 let entry,pages;
 if(bundle){
  const {manifest,folder,source,publicData,reviewApproval,publicationApproval,trustedKey}=bundle;
  const parent=fs.realpathSync(path.dirname(path.resolve(args[1])));
  if(parent===root||parent.startsWith(root+path.sep))throw Error('Use a private output directory.');
  const review=G.privateJSON(path.join(folder,'review.json'));
  const regenerated=prepareIndividualLegal({details:G.privateJSON(publicData),documents:individualSources(source),
   origin:manifest.financial.origin,css:fs.readFileSync(path.join(root,'commercial/legal.css'),'utf8')});
  if(G.canonical(regenerated.review)!==G.canonical(review))throw Error('Approved HTML does not match current sources.');
  pages=approvedIndividualLegal({review,manifest,reviewApproval,publicationApproval,trustedKey,pages:readLegalPages(folder)});
  if([reviewApproval.id,publicationApproval.id].includes(bundle.hostingApproval?.id))
   throw Error('Hosting requires a separate approval.');
  entry=approvedConfig(bundle);
 }
 const out=path.resolve(args[1]);
 if(entry)entry.buildId=G.digest(fs.readFileSync(path.join(root,'app.js')));
 // No private file discovery, Firebase configuration, or activation option.
 await buildPage({out,configFile:path.join(out,'configuration-disabled.json'),enabled:false,onboarding:true});
 const index=path.join(out,'index.html');
 fs.writeFileSync(index,require('../commercial/page.cjs').page('staging')
  .replace('./commercial.css','./auth.css')
  .replace('Staging · Datos de cuenta locales. Sin activar almacenamiento remoto.',entry?'Aldante · Acceso comercial por invitación.':'Aldante · Candidato comercial cerrado.')
  .replace(/<script[^>]+src="\.\/runtime-config\.js"[^>]*><\/script>/g,'')
  .replace(/<button id="(?:refresh-plan|safe-report)"[^>]*>[^<]*<\/button>/g,'')
  .replace('src="./auth.js"','src="./live-planner.js"')
  .replace('<section id="workspace"','<section id="live-account" class="subscription-account" hidden aria-label="Mi cuenta"></section><button type="button" id="logout" hidden>Cerrar sesión</button><section id="workspace"'));
 fs.rmSync(path.join(out,'beta.js'));
 fs.rmSync(path.join(out,'beta-config.js'));
 await build({absWorkingDir:root,entryPoints:['commercial/live/planner-entry.ts'],bundle:true,
  target:'es2022',format:'iife',minify:true,define:entry?{ALDANTE_APPROVED_PLANNER:JSON.stringify(entry)}:{},outfile:path.join(out,'live-planner.js')});
 if(pages){
  writeLegalPages(out,pages);
  const hosting={site:bundle.config.hostingSite,public:path.basename(out),ignore:['**/.*'],
   rewrites:[{source:'**',destination:'/index.html'}],headers:[{source:'**',headers:[
    {key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'SAMEORIGIN'},
    {key:'Referrer-Policy',value:'no-referrer'},{key:'Cache-Control',value:'no-store'},
    {key:'Cross-Origin-Opener-Policy',value:'same-origin-allow-popups'}
   ]}]};
  fs.writeFileSync(out+'.firebase.json',JSON.stringify({hosting},null,2)+'\n',{mode:0o600,flag:'wx'});
 }
 console.log(JSON.stringify({closed:!entry,firebaseConfigured:!!entry,legalPages:pages?G.PAGES.length:0,published:false}));
}
if(require.main===module)main().catch(()=>{console.error('Construcción de Hosting bloqueada.');process.exitCode=1;});
module.exports={browserContext};
