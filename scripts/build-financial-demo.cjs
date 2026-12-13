'use strict';
const path=require('node:path'),args=process.argv.slice(2);
if(args.length&&!(args.length===2&&args[0]==='--out'))throw Error('Solo --out CARPETA_NUEVA; sin opciones de servicios reales.');
const out=path.resolve(args[1]||path.join(__dirname,'../dist-financial-staging-demo'));
require('./build-subscription-demo.cjs').buildDemo({out,financial:true}).then(r=>console.log(JSON.stringify({...r,instructions:'node '+path.relative(process.cwd(),out)+'/serve.cjs; abrir http://127.0.0.1:5173; solo a@example.test y b@example.test, contraseñas ficticias. Ejecución local, no Stripe Sandbox.'})),e=>{console.error(e.message);process.exitCode=2;});
