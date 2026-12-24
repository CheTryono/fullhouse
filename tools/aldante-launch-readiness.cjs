'use strict';
// Offline checklist. No provider SDK, environment activation or deployment path.
const fs=require('node:fs');
const {privatePath}=require('../scripts/legal-publication-review.cjs');
const {privateJSON}=require('../commercial/legal-publication.cjs');
const settings=require('../billing/settings.json');
const sandbox=require('../billing/sandbox.json');
const live=require('../commercial/live/policy.cjs');
const renewal=require('../commercial/live/renewal.cjs');

const REQUIRED=Object.freeze({
 'legal-publication':'Textos Live exactos, identidad y aprobación de publicación',
 'privacy-and-support':'ARCO, limitación, cambios del aviso y soporte operativo',
 'tax-and-price':'Clasificación, impuestos, facturación y precio final aprobados',
 'live-catalog-and-identity':'Cuenta, marca, datos públicos, moneda, catálogo y Portal Live',
 'live-isolation':'Proyecto, runtimes, claves, webhook y datos segregados de Sandbox',
 'live-runtime':'Implementación Live revisada con Auth, App Check, permisos y límites',
 'renewal-delivery':'Aviso recibido a tiempo, evidencia y política ante ausencia de entrega',
 'cancellation':'Cancelación inmediata y fin del período pagado definidos y probados por separado',
 'refunds-and-disputes':'Política y operación de reembolsos, disputas y derechos',
 'release-approvals':'Versión, configuración, autorizaciones y cierre revisados',
 'operator-rehearsal':'Observabilidad, soporte y recuperación sin duplicar cobros',
 'live-acceptance':'Aceptación Live separada antes de admitir clientes'
});
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)&&new Set(value).size>1;
function report(evidence={}){
 if(!evidence||typeof evidence!=='object'||Array.isArray(evidence)||
    Object.keys(evidence).some(name=>!Object.hasOwn(REQUIRED,name)||!hex(evidence[name])))
  throw Error('Usa solo identificadores del checklist y huellas privadas completas.');
 const closed=settings.enabled===false&&settings.clientEnabled===false&&settings.mode==='test'&&
  sandbox.deploymentAuthorized===false&&sandbox.secretMountAuthorized===false&&sandbox.testUIDs.length===0&&
  Object.entries(live.DEFAULTS).every(([key,value])=>key==='mode'?value==='live':value===false);
 const checks=Object.entries(REQUIRED).map(([id,criterion])=>({id,criterion,status:Object.hasOwn(evidence,id)?'reference-for-review':'pending'}));
 return {mode:'OFFLINE_REVIEW_ONLY',closed,liveImplemented:false,activationAuthorized:false,
  preparation:{identityAndCatalogValidator:true,exactActionGate:true,renewalStateMachine:true},
  renewal:{minimumCalendarDaysForLegalReview:renewal.REVIEW_MINIMUM_DAYS,
   targetCalendarDays:renewal.TARGET_DAYS,
   providerEventIsDelivery:false},checks};
}
function main(args){
 if(args.length===0)return report();
 if(args.length!==2||args[0]!=='--evidence')throw Error('Solo --evidence ARCHIVO_PRIVADO.');
 return report(privateJSON(privatePath(args[1])));
}
if(require.main===module){
 try{const result=main(process.argv.slice(2));console.log(JSON.stringify(result,null,2));if(!result.closed)process.exitCode=2;}
 catch{console.error('Checklist local detenido. Revisa el formato y los permisos del archivo privado.');process.exitCode=2;}
}
module.exports={main};
