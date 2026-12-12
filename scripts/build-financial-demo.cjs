'use strict';
const path=require('node:path');
if(process.argv.length!==2)throw Error('Sin opciones de servicios reales.');
require('./build-subscription-demo.cjs').buildDemo({out:path.resolve(__dirname,'../dist-financial-staging-demo'),financial:true}).then(r=>console.log(JSON.stringify({...r,instructions:'node dist-financial-staging-demo/serve.cjs; abrir http://127.0.0.1:5173; solo a@example.test y b@example.test, contraseñas ficticias. Ejecución local, no Stripe Sandbox.'})),e=>{console.error(e.message);process.exitCode=2;});
