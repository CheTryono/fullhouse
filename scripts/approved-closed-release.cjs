'use strict';
// Owner-confirmed on 34f113f. Local preparation only; no network or activation.
const fs=require('node:fs'),path=require('node:path'),g=require('./remote-staging-gcloud.cjs');
const HASH='ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15';
const IDENTITY=Object.freeze({revision:'remotev1-00006-pex',buildId:'9bf53cfa-0ffd-4aa2-8313-3790aac60ed4',digest:'sha256:40924e1833944a3881af7091a972749cb1d1b18d151a0b510b9000422f9ae988',fingerprint:'26dcecc66e24a5289560e38995ce21959368b614adc3d85cf4c868d5bfdb59cc',endpoint:'https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'});
const PREVIOUS=Object.freeze({revision:'remotev1-00005-wag',buildId:'aadeaa64-196a-42e4-82e1-bc3c72a2919d',digest:'sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612'});
const CHECKS=Object.freeze(['function-and-build','release-env-capacity','single-ready-revision','runtime-env-and-scaling','source-bytes','image-and-build-link','owned-endpoint']);
function assertVerified(r){if(r?.verified!==true||!Array.isArray(r.checks)||r.checks.length!==CHECKS.length||CHECKS.some(name=>r.checks.filter(c=>c.name===name&&c.status==='verified').length!==1))throw Error('Faltan siete controles de release verificables.');return r;}
function assertBaseline(r){assertVerified(r);if(Object.entries(IDENTITY).some(([k,v])=>r[k]!==v))throw Error('Identidad cerrada corregida distinta, histórica o incompleta.');return r;}
function approved({out=path.resolve(__dirname,'../dist-remote-gcloud-closed-approved')}={}){
 const p=g.prepare({out,env:{}});g.verifyPlan(p,{expectedOut:out});
 if(p.releaseHash!==HASH)throw Error('Los bytes locales no son la release cerrada corregida aprobada. No sustituir hashes.');
 return {plan:{...p,args:p.args.filter(a=>a!=='--allow-unauthenticated'),files:Object.fromEntries(Object.entries(p.hashes).map(([name,sha256])=>[name,{sha256,size:fs.statSync(path.join(p.artifact,name)).size}])),historicalReadOnly:false},env:g.ENV};
}
module.exports={HASH,IDENTITY,PREVIOUS,CHECKS,assertVerified,assertBaseline,approved};
