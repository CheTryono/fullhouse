'use strict';
// Offline artifact inspection. No Firebase, HTTP, CLI, account or deploy operation.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..');
const EXPECTED={projectId:'fullhouse-staging',authDomain:'fullhouse-staging.firebaseapp.com',storageBucket:'fullhouse-staging.firebasestorage.app',messagingSenderId:'664973716762',appId:'1:664973716762:web:c8407ddc2d0dc3ef8090a3'};
const FILES=['app.js','auth.css','auth.js','index.html','legacy-fragment.js','logo.svg','planner-bootstrap.js','planner.html','runtime-config.js','styles.css','vendor/LICENCIA-Y-ATRIBUCION.txt','vendor/react-dom.production.min.js','vendor/react.production.min.js'].sort();
function requireCheck(value,message){if(!value)throw Error(message);}
function inspectArtifact(directory,root=ROOT){
 const dir=path.resolve(directory),assignment=fs.readFileSync(path.join(dir,'runtime-config.js'),'utf8').trim().match(/^window\.FULLHOUSE_AUTH_CONFIG=([\s\S]*);$/);
 requireCheck(assignment,'Configuración generada inesperada.');
 // Read the builder's JSON assignment as data; do not execute an inspected file.
 const config=JSON.parse(assignment[1]);
 requireCheck(config&&Object.keys(config).length===1&&config.firebase,'Se requiere configuración Web real, sin emulador.');
 for(const [key,value]of Object.entries(EXPECTED))requireCheck(config.firebase[key]===value,'Configuración de Staging inesperada: '+key);
 requireCheck(/^AIza[0-9A-Za-z_-]{35}$/.test(config.firebase.apiKey),'Formato de clave Web inesperado; comparar también con Console.');
 requireCheck(Object.keys(config.firebase).every(key=>['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'].includes(key)),'Campos de configuración no permitidos.');
 const entries=fs.readdirSync(dir,{recursive:true,withFileTypes:true});
 requireCheck(entries.every(entry=>entry.isFile()||entry.isDirectory()),'Enlaces o tipos de archivo no permitidos.');
 const files=entries.filter(entry=>entry.isFile()).map(entry=>path.relative(dir,path.join(entry.parentPath,entry.name)).split(path.sep).join('/')).sort();
 requireCheck(JSON.stringify(files)===JSON.stringify(FILES),'El contenido público no coincide con los 13 archivos de Staging habitual.');
 for(const name of files){
  const text=fs.readFileSync(path.join(dir,name),'utf8');
  requireCheck(!/-----BEGIN[^\n]*PRIVATE KEY|"private_key"\s*:|"type"\s*:\s*"service_account"/.test(text),'Contenido privado inesperado.');
  // FULLHOUSE_PRIVATE_BETA in the shared help copy is not a remote adapter.
  if(['auth.js','planner-bootstrap.js','runtime-config.js'].includes(name))requireCheck(!/remoteV1|cloudfunctions\.net/.test(text),'Endpoint o adaptador remoto inesperado.');
 }
 const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'));
 const host=read('firebase.staging.json'),beta=read('beta/settings.json'),remote=read('remote-staging/settings.json');
 requireCheck(host.hosting.public==='dist-staging'&&Object.keys(host).every(key=>['hosting','emulators'].includes(key))&&host.hosting.target===undefined&&(host.hosting.site===undefined||host.hosting.site===EXPECTED.projectId),'Configuración o destino de Hosting inesperado.');
 requireCheck(['remoteEnabled','clientEnabled','externalUsersAuthorized'].every(key=>beta[key]===false)&&remote.remoteEnabled===false,'Los defaults remotos deben permanecer cerrados.');
 const manifest=files.map(name=>({name,bytes:fs.statSync(path.join(dir,name)).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,name))).digest('hex')}));
 return{mode:'offline-build-inspection',project:EXPECTED.projectId,configured:true,emulatorConfigured:false,publicFiles:files.length,remoteEndpointInArtifact:false,repositoryDefaultsClosed:true,realFirebaseInspected:false,apiKeyFidelityRequiresConsoleReview:true,currentActionHandler:'not-inspected',deliveryVerified:false,deploymentAuthorized:false,hostingConfigHash:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'firebase.staging.json'))).digest('hex'),artifactHash:crypto.createHash('sha256').update(JSON.stringify(manifest)).digest('hex'),manifest};
}
module.exports={inspectArtifact};
if(require.main===module){try{if(process.argv.length>3)throw Error('Uso: node scripts/check-auth-email-staging.cjs [directorio]');console.log(JSON.stringify(inspectArtifact(process.argv[2]||path.join(ROOT,'dist-staging')),null,2));}catch{console.error('Inspección offline detenida: no se confirmó el artefacto esperado. Revisa configuración, archivos y defaults; no despliegues. No se imprimen valores inesperados.');process.exitCode=1;}}
