'use strict';
// Separate opt-in artifact. Never copied by staging/public builds or workflows.
const fs=require('node:fs'),path=require('node:path'),{build}=require('esbuild');
async function buildTrial({configFile=path.resolve(__dirname,'../staging/firebase-config.local.json'),out=path.resolve(__dirname,'../dist-auth-trial')}={}){
 const root=path.resolve(__dirname,'..'),core=require('../trial/valid-auth-core.cjs'),p=require('./probe-remote-staging-valid.cjs').plan();
 const config=core.publicConfig(JSON.parse(fs.readFileSync(configFile,'utf8')));
 if(fs.existsSync(out))throw Error('El artefacto ya existe: conservarlo y escoger otro destino revisado.');
 fs.mkdirSync(out,{recursive:true});
 fs.copyFileSync(path.join(root,'trial/valid-auth.html'),path.join(out,'index.html'));
 fs.writeFileSync(path.join(out,'trial-config.js'),'window.FULLHOUSE_AUTH_TRIAL_CONFIG='+JSON.stringify(config)+';\nwindow.FULLHOUSE_AUTH_TRIAL_PLAN='+JSON.stringify(p.planHash)+';\n');
 await build({entryPoints:[path.join(root,'trial/valid-auth-browser.js')],bundle:true,outfile:path.join(out,'trial.js'),format:'iife',target:'es2020',minify:true,logLevel:'silent'});
 return {out,planHash:p.planHash,project:core.PROJECT,network:false,deployed:false};
}
module.exports={buildTrial};if(require.main===module)buildTrial().then(r=>console.log(JSON.stringify(r,null,2)),()=>{console.error('Artefacto no preparado: configuración pública o destino no verificados. Sin despliegue.');process.exitCode=1;});
