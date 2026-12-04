'use strict';
const fs=require('node:fs'),path=require('node:path'),{build}=require('esbuild'),root=path.resolve(__dirname,'..');
async function buildDemo({out=path.join(root,'dist-onboarding')}={}){
 if(fs.existsSync(out))throw Error('La carpeta ya existe; elige --out con una carpeta nueva para conservarla.');
 fs.mkdirSync(out,{recursive:true});for(const file of ['app.js','styles.css','logo.svg'])fs.copyFileSync(path.join(root,file),path.join(out,file));fs.cpSync(path.join(root,'vendor'),path.join(out,'vendor'),{recursive:true});
 fs.copyFileSync(path.join(root,'scripts/serve-commercial-onboarding.cjs'),path.join(out,'serve.cjs'));
 fs.writeFileSync(path.join(out,'LEEME.txt'),'FULLHOUSE - DEMOSTRACION LOCAL\nSolo datos ficticios, en memoria; sin Firebase.\nCon Node 22 o 24 instalado: abre una terminal en esta carpeta y ejecuta node serve.cjs\nAbre http://127.0.0.1:5173 . Ctrl+C detiene el servidor. No necesita npm ni Internet.\nUsa un correo ficticio @example.test y una clave inventada. Los cambios se pierden al recargar.\nLos correos en emails/ son HTML autonomos de vista previa, no mensajes entregados.\n');
 fs.copyFileSync(path.join(root,'commercial/commercial.css'),path.join(out,'commercial.css'));
 const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; connect-src \'none\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; frame-src \'self\'; base-uri \'none\'; form-action \'none\'">';
 fs.writeFileSync(path.join(out,'index.html'),require('../commercial/page.cjs').page('demo').replace('<head>','<head>'+csp));
 const backup=require('../tests/fixtures/history-report.cjs').examples().monthly.sources[0].backup;
 fs.writeFileSync(path.join(out,'demo-config.js'),'window.FULLHOUSE_ONBOARDING_DEMO='+JSON.stringify({mode:'synthetic-memory-only',project:'demo-fullhouse-onboarding',backup})+';\n');
 fs.writeFileSync(path.join(out,'demo-planner.html'),fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<head>','<head>'+csp).replace('<script>React.Fragment = function(props) { return props.children; };</script>','<script src="legacy-fragment.js"></script>').replace(/<script src="app\.js[^\"]*"><\/script>/,'<script src="demo-bootstrap.js"></script>'));
 fs.writeFileSync(path.join(out,'legacy-fragment.js'),'React.Fragment=function(props){return props.children;};\n');
 await Promise.all([build({entryPoints:[path.join(root,'commercial/demo.ts')],bundle:true,outfile:path.join(out,'demo.js'),format:'iife',target:'es2022',logLevel:'silent'}),build({entryPoints:[path.join(root,'auth/planner-bootstrap.ts')],bundle:true,outfile:path.join(out,'demo-bootstrap.js'),format:'iife',target:'es2022',logLevel:'silent'})]);
 require('../commercial/emails.cjs').writeEmails(path.join(out,'emails'));return{out,mode:'synthetic-memory-only',realRequests:false};
}
module.exports={buildDemo};if(require.main===module){const args=process.argv.slice(2);if(args.length&&!(args.length===2&&args[0]==='--out'))throw Error('Solo --out CARPETA_NUEVA.');buildDemo(args.length?{out:path.resolve(args[1])}:{}).then(r=>console.log(JSON.stringify(r)),e=>{console.error(e.message);process.exitCode=1;});}
