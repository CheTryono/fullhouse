'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {build}=require('esbuild');
const {buildPage}=require('./build-private-beta-page.cjs');
const root=path.resolve(__dirname,'..');
async function main(){
 const args=process.argv.slice(2);
 if(args.length!==2||args[0]!=='--out')throw Error('Use --out NEW_DIRECTORY.');
 const out=path.resolve(args[1]);
 // No private file discovery, Firebase configuration, or activation option.
 await buildPage({out,configFile:path.join(out,'configuration-disabled.json'),enabled:false,onboarding:true});
 const index=path.join(out,'index.html');
 fs.writeFileSync(index,require('../commercial/page.cjs').page('staging')
  .replace('./commercial.css','./auth.css')
  .replace('Staging · Datos de cuenta locales. Sin activar almacenamiento remoto.','Aldante · Candidato comercial cerrado.')
  .replace(/<script[^>]+src="\.\/runtime-config\.js"[^>]*><\/script>/g,'')
  .replace('src="./auth.js"','src="./live-planner.js"')
  .replace('<section id="workspace"','<section id="live-account" class="subscription-account" hidden aria-label="Mi cuenta"></section><section id="workspace"'));
 fs.rmSync(path.join(out,'beta.js'));
 fs.rmSync(path.join(out,'beta-config.js'));
 await build({absWorkingDir:root,entryPoints:['commercial/live/planner-entry.ts'],bundle:true,
  target:'es2022',format:'iife',minify:true,outfile:path.join(out,'live-planner.js')});
 console.log(JSON.stringify({out,closed:true,firebaseConfigured:false}));
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
