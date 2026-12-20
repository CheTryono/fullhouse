'use strict';
const path=require('node:path'),args=process.argv.slice(2);
if(args.length&&!(args.length===2&&args[0]==='--out'))throw Error('Solo --out CARPETA_NUEVA; datos técnicos y pagos simulados.');
require('./build-subscription-demo.cjs').buildDemo({out:path.resolve(args[1]||'dist-financial-staging-v3-demo'),financial:true,legalVersion:'v3'}).then(r=>console.log(JSON.stringify({...r,legalVersion:'sandbox-terms-v3',instructions:'node CARPETA/serve.cjs; a@example.test y b@example.test, contraseñas inventadas; sin cuentas, credenciales o servicios reales.'}))).catch(()=>{console.error('Demo local no compilada; conservar carpeta y revisar.');process.exitCode=1;});
