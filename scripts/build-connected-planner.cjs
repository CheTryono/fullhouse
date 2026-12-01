'use strict';
// Build only. Never publishes, authenticates, enables controls or opens data.
const fs=require('node:fs'),path=require('node:path'),{build}=require('esbuild'),R=require('./storage-trial-release.cjs'),core=require('../trial/valid-auth-core.cjs');
async function buildPage(release,{configFile=path.join(R.ROOT,'staging/firebase-config.local.json'),out=path.join(R.ROOT,'dist-connected-planner-page')}={}){
 if(release.plan.profile!=='planner-v1')throw Error('Se requiere el plan específico del Planner.');
 const config=core.publicConfig(JSON.parse(fs.readFileSync(configFile,'utf8')));
 require('node:child_process').execFileSync(process.execPath,[path.join(R.ROOT,'scripts/check-build.cjs')],{cwd:R.ROOT,stdio:'pipe'});
 if(fs.existsSync(out))throw Error('Artefacto anterior conservado; revisa antes de reconstruir.');fs.mkdirSync(out,{recursive:true});
 for(const file of ['app.js','styles.css','logo.svg'])fs.copyFileSync(path.join(R.ROOT,file),path.join(out,file));fs.cpSync(path.join(R.ROOT,'vendor'),path.join(out,'vendor'),{recursive:true});
 fs.copyFileSync(path.join(R.ROOT,'staging/auth.css'),path.join(out,'auth.css'));
 const intro='<section id="preparation"><h1>Fullhouse · Planner conectado de ensayo</h1><p id="preparation-error" role="alert"></p><p>Solo dos cuentas autorizadas y datos sintéticos. No importa información local. Duración máxima: dos horas. Después solo exportación de copias locales autenticadas.</p><label>Hash del plan aprobado <input id="plan-hash" autocomplete="off"></label><label>Resultado JSON oficial del deploy/inspect de este plan <textarea id="observation" rows="3" maxlength="16384" autocomplete="off"></textarea></label><label>Clave pública Enterprise <input id="site-key" autocomplete="off"></label><label><input type="checkbox" id="consent"> Confirmo la autorización independiente del ensayo y de sus acciones.</label><button type="button" id="prepare" class="btn">Preparar conexión</button></section>';
 const html=fs.readFileSync(path.join(R.ROOT,'remote-client/index.html'),'utf8').replace('<header>',intro+'<div id="access" hidden><header>').replace('Fullhouse · solo laboratorio demo','Fullhouse · ensayo conectado Gratis').replace('<form id="login">','<p id="account-summary" role="status"></p><form id="login">').replace('Datos sintéticos. Sin servicios reales. Los candidatos locales no son guardados remotos confirmados.','Cuenta de ensayo. Los candidatos locales todavía no son guardados remotos confirmados. Nuevas fotos Premium pendientes.').replace('<script src="/lab-build.js"></script>','</div><script src="/connected-config.js"></script>').replace('/remote-lab.js','/connected-planner.js');
 fs.writeFileSync(path.join(out,'index.html'),html.replaceAll('href="/','href="./').replaceAll('src="/','src="./'));
 const view={kind:'connected-planner-v1',trialId:release.plan.trialId,planHash:release.plan.planHash,releaseHash:release.plan.releaseHash,expiresAtMs:release.plan.expiresAtMs,uidHashes:release.settings.trial.uidHashes};
 const buildId=R.hash(Object.entries(release.plan.controls).sort().map(([k,v])=>k+':'+v).join('\n'));
 fs.writeFileSync(path.join(out,'connected-config.js'),'window.FULLHOUSE_CONNECTED_FIREBASE='+JSON.stringify(config)+';\nwindow.FULLHOUSE_CONNECTED_PLANNER='+JSON.stringify(view)+';\nwindow.FullhouseLabBuild='+JSON.stringify(buildId)+';\n');
 const planner=fs.readFileSync(path.join(R.ROOT,'index.html'),'utf8').replace('<script>React.Fragment = function(props) { return props.children; };</script>','<script src="legacy-fragment.js"></script>').replace(/<script src="app\.js[^\"]*"><\/script>/,'<script src="planner-bootstrap.js"></script>');
 fs.writeFileSync(path.join(out,'planner.html'),planner);fs.writeFileSync(path.join(out,'legacy-fragment.js'),'React.Fragment=function(props){return props.children;};\n');
 await Promise.all([build({entryPoints:[path.join(R.ROOT,'remote-client/connected.ts')],bundle:true,outfile:path.join(out,'connected-planner.js'),format:'iife',target:'es2022',minify:true,logLevel:'silent'}),build({entryPoints:[path.join(R.ROOT,'auth/planner-bootstrap.ts')],bundle:true,outfile:path.join(out,'planner-bootstrap.js'),format:'iife',target:'es2020',minify:true,logLevel:'silent'})]);
 return {out,planHash:release.plan.planHash,deployed:false};
}
module.exports={buildPage};
if(require.main===module){const {prepare}=require('./connected-planner-ops.cjs');buildPage(prepare()).then(r=>console.log(JSON.stringify(r)),()=>{console.error('No se preparó el artefacto aislado. Sin publicación.');process.exitCode=2;});}
