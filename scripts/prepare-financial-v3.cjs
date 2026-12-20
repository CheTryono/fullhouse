'use strict';
const path=require('node:path'),G=require('../commercial/legal-publication.cjs'),F=require('../commercial/financial-legal-v3.cjs'),P=require('./financial-staging-plan.cjs'),C=require('./financial-v3-candidate.cjs');
async function run(args){
 if(!args.length)return F.readiness();
 const action=args[0],opts={};if((args.length-1)%2)throw Error('Argumentos incompletos.');for(let i=1;i<args.length;i+=2){if(!['--selection','--out','--candidate','--publication-authorization','--config','--site-key-file'].includes(args[i])||opts[args[i]]!==undefined)throw Error('Opción no admitida.');opts[args[i]]=args[i+1];}
 if(!opts['--selection'])throw Error('Selección explícita requerida; Hosting solo admite edición pública versión3.');const selection=F.selection(G.privateJSON(F.privateFile(opts['--selection'])));
 if(action==='--closed-candidate'&&Object.keys(opts).sort().join(',')==='--out,--selection'){const r=C.prepareClosed(selection,{out:opts['--out']});return{status:'closed-financial-v3-candidate-prepared',candidateHash:r.candidate.candidateHash,windowConfigured:false,accountsConfigured:false,deploymentAuthorized:false};}
 if(action==='--check-candidate'&&Object.keys(opts).sort().join(',')==='--candidate,--selection'){const r=C.loadClosed(opts['--candidate'],selection);return{status:'closed-financial-v3-candidate-verified',candidateHash:r.candidate.candidateHash,deploymentAuthorized:false};}
 if(['--hosting-candidate','--hosting-plan'].includes(action)&&opts['--out']&&opts['--publication-authorization']){
  const allowed=action==='--hosting-candidate'?['--candidate','--selection','--out','--publication-authorization','--config']:['--selection','--out','--publication-authorization','--config','--site-key-file'];if(Object.keys(opts).some(k=>!allowed.includes(k)))throw Error('Opciones ajenas al candidato.');
  const r=action==='--hosting-candidate'?C.loadClosed(opts['--candidate'],selection):P.prepare(P.load(),{out:path.join(P.ROOT,'dist-financial-staging'),legalSelection:selection});
  const siteKey=opts['--site-key-file']?G.privateJSON(F.privateFile(opts['--site-key-file'])).siteKey:undefined;
  const manifest=await require('./build-financial-staging-page.cjs').preparePage(r,{out:opts['--out'],configFile:opts['--config'],siteKey,publicationAuthorizationFile:opts['--publication-authorization']});
  return{status:'v3-hosting-candidate-prepared',artifactHash:manifest.artifactHash,files:Object.keys(manifest.files).length,deploymentAuthorized:false};
 }
 throw Error('Solo candidato cerrado, su comprobación y Hosting autorizado; sin red ni despliegue.');
}
module.exports={run};if(require.main===module)run(process.argv.slice(2)).then(r=>console.log(JSON.stringify(r,null,2))).catch(()=>{console.error('Preparación v3 detenida: revisar archivos, versiones y autorizaciones privadas; no se desplegó.');process.exitCode=2;});
