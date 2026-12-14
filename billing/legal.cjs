'use strict';
const {hash,fail}=require('../remote/contract.cjs');
const ORIGIN='https://fullhouse-staging.web.app',PATHS=['terms','privacy','subscriptions','refunds','support'];
function approval(value){
 if(!value||value.approved!==true||! /^[a-f0-9]{64}$/.test(value.documentHash||'')||!value.urls||Object.keys(value.urls).sort().join(',')!==[...PATHS].sort().join(',')||PATHS.some(p=>value.urls[p]!==ORIGIN+'/'+p+'/'))fail('failed-precondition','Las condiciones y los datos del responsable siguen en revisión. No se abrirá un pago.');
 return value;
}
function consent(value,legal){approval(legal);if(value.legalHash!==legal.documentHash)fail('failed-precondition','Las condiciones cambiaron. Vuelve a leerlas antes de contratar.');return legal.documentHash;}
module.exports={ORIGIN,PATHS,approval,consent,hash};
