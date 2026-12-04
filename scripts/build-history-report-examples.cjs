'use strict';
// Offline only. Uses deterministic, synthetic fixtures. No config/SDK/services.
const fs=require('node:fs'),path=require('node:path'),{buildSync}=require('esbuild'),F=require('../tests/fixtures/history-report.cjs');
const root=path.resolve(__dirname,'..'),m={exports:{}};
new Function('module','exports','require',buildSync({entryPoints:[path.join(root,'remote-client/history-archive.ts')],bundle:true,write:false,format:'cjs',platform:'node',target:'node22',logLevel:'silent'}).outputFiles[0].text)(m,m.exports,require);
async function buildExamples(out=path.join(root,'examples/history')){
 const x=F.examples();fs.mkdirSync(out,{recursive:true});const results=[];
 for(const [name,input,range]of [['monthly',x.monthly,x.range],['years',x.wide,undefined]]){const before=JSON.stringify(input),r=await m.exports.historyArchive(input,range);if(JSON.stringify(input)!==before)throw Error('El exportador modificó una fuente.');const html=r.html.replace('<body>','<body><aside class="notice" style="margin:1rem auto;max-width:1050px">EJEMPLO · Datos e imágenes completamente sintéticos. No corresponde a ninguna persona.</aside>');const file=path.join(out,name+'.html');fs.writeFileSync(file,html);results.push({name,file,sources:input.sources.length,summary:r.summary,bytes:Buffer.byteLength(html)});}
 return{mode:'OFFLINE_SYNTHETIC_ONLY',results,realCalls:false};
}
module.exports={buildExamples};if(require.main===module)buildExamples().then(r=>console.log(JSON.stringify(r,null,2)),e=>{console.error(e);process.exitCode=1;});
