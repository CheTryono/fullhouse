'use strict';
// No default private-file discovery, no configuration FIN, clock, UUID, account or plan.
const G=require('../commercial/legal-publication.cjs'),C=require('./legal-publication-review.cjs'),F=require('../commercial/financial-legal-v3.cjs');
function run(args){
 if(!args.length)return F.readiness();
 if(args.length===1&&args[0]==='--public-source-hash')return{project:G.PROJECT,sourceHash:F.sourceHash(),protocol:F.protocol(),privateFilesRead:false,authorizationsCreated:false};
 if(args.length!==2||args[0]!=='--selection')throw Error('Usa el diagnóstico sin argumentos o --selection ARCHIVO_PRIVADO. No prepara planes.');
 try{return F.readiness(G.privateJSON(C.privatePath(args[1])));}catch{return F.invalidSelectionReport();}
}
module.exports={run};
if(require.main===module){try{console.log(JSON.stringify(run(process.argv.slice(2)),null,2));}catch{console.error('Argumentos no admitidos; no se leyó configuración FIN ni se prepararon planes.');process.exitCode=2;}}
