'use strict';
const fs=require('node:fs'),path=require('node:path'),R=require('./storage-trial-release.cjs'),{canonical}=require('./remote-staging-recovery.cjs');
const CONFIG=path.join(R.ROOT,'staging/premium-trial.local.json'),INVENTORY=path.join(R.ROOT,'staging/premium-inventory.local.json'),OUT=path.join(R.ROOT,'dist-premium-trial-release');
const CLOSED={revision:'remotev1-00005-wag',buildId:'aadeaa64-196a-42e4-82e1-bc3c72a2919d',digest:'sha256:3ba0197a28d5b61ba9a355a8f9f2d693903003e62a7fbbc379d11530058ea612'};
function base(c){const {premiumSlot,restoreSlot,thirdUid,...v}=c;return v;}
function config(c){R.configCheck(base(c),c.createdAtMs);if(!['A','B'].includes(c.premiumSlot)||!['A','B'].includes(c.restoreSlot)||typeof c.thirdUid!=='string'||!/^[\w-]{1,128}$/.test(c.thirdUid)||c.uids.includes(c.thirdUid)||c.trialId==='2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f')throw Error('Dos UID previos, slots explícitos y tercer UID distinto fuera de allowlist.');return c;}
function load(file){const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink()||s.size>32768)throw Error('Archivo privado incompatible.');return JSON.parse(fs.readFileSync(file,'utf8'));}
function inventoryPlan(c){config(c);const controls=Object.fromEntries(['package.json','package-lock.json','remote/package-lock.json','scripts/premium-trial-plan.cjs','scripts/premium-trial-controls.cjs','scripts/premium-trial-ops.cjs','scripts/storage-trial-observe.cjs'].map(f=>[f,R.hash(fs.readFileSync(path.join(R.ROOT,f)))]));const p={mode:'PLAN_ONLY_NO_NETWORK',project:'fullhouse-staging',closed:CLOSED,accounts:2,outsideAccount:1,configHash:R.hash(canonical(c)),controls};p.inventoryHash=R.hash(canonical(p));return p;}
function prepare(c=config(load(CONFIG)),inventory=load(INVENTORY),{out=OUT,allowStale=false,ms=Date.now()}={}){
 const ip=inventoryPlan(c);if(!inventory||inventory.kind!=='premium-inventory-v1'||inventory.inventoryHash!==ip.inventoryHash||inventory.canStart!==true||!/^[a-f0-9]{64}$/.test(inventory.stateHash||'')||!Number.isSafeInteger(inventory.observedAtMs)||!allowStale&&(ms<inventory.observedAtMs||ms-inventory.observedAtMs>15*60*1000))throw Error('Falta inventario compatible, reciente y con capacidad. No se acepta un plan sin lectura previa.');
 const release=R.prepare(base(c),{out,ms:c.createdAtMs,profile:'premium-acceptance-v1'});release.config=c;
 release.plan.acceptance={inventoryHash:ip.inventoryHash,stateHash:inventory.stateHash,inventoryObservedAtMs:inventory.observedAtMs,premiumSlot:c.premiumSlot,restoreSlot:c.restoreSlot,thirdUidHash:R.hash(c.thirdUid),capacity:inventory.capacity,accounts:2,maxWindowMs:7200000,backupBytes:65536,photoSourceBytes:4096};
 const {planHash,...p}=release.plan;release.plan.planHash=R.hash(canonical(p));return release;
}
module.exports={CONFIG,INVENTORY,OUT,CLOSED,base,config,load,inventoryPlan,prepare};
