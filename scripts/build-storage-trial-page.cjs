'use strict';
const fs=require('node:fs'),path=require('node:path'),{build}=require('esbuild'),R=require('./storage-trial-release.cjs');
async function buildPage(release,{configFile=path.join(R.ROOT,'staging/firebase-config.local.json'),out=path.join(R.ROOT,'dist-storage-trial-page')}={}){
 const config=require('../trial/valid-auth-core.cjs').publicConfig(JSON.parse(fs.readFileSync(configFile,'utf8')));
 if(fs.existsSync(out))throw Error('Página previa conservada: revisar antes de reconstruir.');fs.mkdirSync(out,{recursive:true});
 fs.copyFileSync(path.join(R.ROOT,'trial/storage-browser.html'),path.join(out,'index.html'));
 const view={trialId:release.plan.trialId,expiresAtMs:release.plan.expiresAtMs,planHash:release.plan.planHash,releaseHash:release.plan.releaseHash,uidHashes:release.settings.trial.uidHashes};
 fs.writeFileSync(path.join(out,'storage-config.js'),'window.FULLHOUSE_STORAGE_FIREBASE='+JSON.stringify(config)+';\nwindow.FULLHOUSE_STORAGE_TRIAL='+JSON.stringify(view)+';\n');
 await build({entryPoints:[path.join(R.ROOT,'trial/storage-browser.js')],bundle:true,outfile:path.join(out,'storage-trial.js'),format:'iife',target:'es2020',minify:true,logLevel:'silent'});return {out,planHash:release.plan.planHash,deployed:false};
}
module.exports={buildPage};if(require.main===module)buildPage(R.prepare(R.loadConfig())).then(r=>console.log(JSON.stringify(r)),()=>{console.error('Página no preparada. Sin publicación; revisar configuración/artefacto local.');process.exitCode=2;});
