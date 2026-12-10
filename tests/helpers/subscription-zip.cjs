'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),script=path.join(root,'scripts/package-subscription-demo.py');
async function distribution(temp){
 let archive=process.env.FULLHOUSE_BILLING_ZIP;
 if(!archive){const build=path.join(temp,'build');await require('../../scripts/build-subscription-demo.cjs').buildDemo({out:build});archive=path.join(temp,'demo.zip');execFileSync('python3',[script,build,archive]);}
 // Owner-reported Defender alert: static investigation only, never execute this archive.
 if(require('node:crypto').createHash('sha256').update(fs.readFileSync(archive)).digest('hex')==='22026c80592296ae14462b56f85277d1dd951ec699b3bba28852690e528f5300')throw Error('ZIP 594dad0 señalado por Defender: no ejecutarlo. Construye la revisión nueva desde fuentes verificadas.');
 const out=path.join(temp,'extracted');execFileSync('python3',[script,'--extract',path.resolve(archive),out]);
 // A preload reproduces Windows relative separators while using the same ZIP on Linux.
 const preload=path.join(temp,'windows-relative.cjs');fs.writeFileSync(preload,"const path=require('node:path'),relative=path.relative;path.relative=(a,b)=>relative(a,b).replaceAll('/','\\\\');\n");
 return{out,archive,preload};
}
module.exports={distribution};
