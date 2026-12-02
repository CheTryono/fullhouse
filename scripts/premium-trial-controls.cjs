'use strict';
// Directed transition from PR43. No reset, deletion, entitlement adoption or IAM.
const R=require('./storage-trial-release.cjs'),{canonical}=require('./remote-staging-recovery.cjs'),C=require('./storage-trial-controls.cjs');
let media;const ledgerCheck=value=>{media??=require(require('node:path').join(require('./storage-trial-ops.cjs').approvedClosedRelease().plan.artifact,'media.cjs'));return media.evaluate({candidate:{bindings:{},sources:new Map(),textBytes:0},ledger:value,uid:'inventory-only',ms:Date.now()}).ledger;};
const PREVIOUS='2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f',CAP=64*1024*1024;
const norm=x=>x&&typeof x.toMillis==='function'?{millis:x.toMillis()}:Array.isArray(x)?x.map(norm):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,norm(v)])):x;
const fingerprint=s=>R.hash(canonical(s.map(x=>x.exists?norm(x.data()):null)));
function refs(db,c){return [db.doc('stagingControl/remoteV1'),...c.uids.map(u=>db.doc('stagingAccess/'+u)),...c.uids.map(u=>db.doc(`users/${u}/storage/head`)),...c.uids.map(u=>db.doc('billingEntitlements/'+u)),...c.uids.map(u=>db.doc(`users/${u}/mediaUsage/head`))];}
async function snapshot(db,c,tx){const r=refs(db,c),s=tx?await tx.getAll(...r):await Promise.all(r.map(x=>x.get()));const revs=s.slice(3,5).map((h,i)=>db.doc(`users/${c.uids[i]}/revisions/${h.exists&&/^[\w-]{16,80}$/.test(h.data().revisionId)?h.data().revisionId:'unverifiable-head'}`));return [...s,...(tx?await tx.getAll(...revs):await Promise.all(revs.map(x=>x.get())))];}
function assess(s,c,ms=Date.now()){
 const issues=[],check=(ok,reason)=>{if(!ok)issues.push(reason);},root=s[0]?.data();
 check(s.length===11&&s.slice(0,5).every(x=>x.exists),'missing-controls-or-heads');
 check(root?.trialId===PREVIOUS&&root.enabled===false&&root.writesEnabled===false&&JSON.stringify(root.uidHashes)===JSON.stringify(c.uids.map(R.hash)),'previous-controls-not-owned-and-closed');
 const capacity=[];
 for(let i=0;i<2;i++){
  const slot=i?'B':'A',a=s[i+1]?.data(),h=s[i+3]?.data(),grant=s[i+5],ledger=s[i+7],rev=s[i+9]?.data(),q=a?.usage,keys=['minute','minuteRpc','day','dayRpc','dayOperations','totalOperations','reservedBytes','dayReadBytes'];
  check(a?.trialId===PREVIOUS&&a.slot===slot&&a.enabled===false,slot+':access-not-owned-and-closed');
  check(q&&Object.keys(q).sort().join()===[...keys].sort().join()&&keys.every(k=>Number.isSafeInteger(q[k])&&q[k]>=0),slot+':usage-unverified');
  check(grant&&!grant.exists,slot+':existing-entitlement-requires-review');
  try{check(ledger.exists&&ledgerCheck(ledger.data()).complete===true,slot+':media-inventory-incomplete');}catch{issues.push(slot+':media-inventory-unverified');}
  check(h?.uid===c.uids[i]&&h.format===1&&Number.isSafeInteger(h.sequence)&&h.sequence>0&&rev?.uid===h.uid&&rev.revisionId===h.revisionId&&rev.sequence===h.sequence&&/^[a-f0-9]{64}$/.test(rev.backupHash||'')&&/^[a-f0-9]{64}$/.test(rev.snapshotHash||'')&&Number.isSafeInteger(rev.snapshotBytes)&&rev.snapshotBytes>0&&rev.snapshotBytes<=32768&&rev.photoCount===0,slot+':textual-base-unverified-or-too-large');
  const operations=(c.restoreSlot===slot?5:0)+(c.premiumSlot===slot?4:1),bytes=(c.restoreSlot===slot?17*1024*1024:0)+(operations-(c.restoreSlot===slot?1:0))*128*1024;
  const item={slot,remainingOperations:Math.min(24-(q?.totalOperations??24),24-(q?.day===Math.floor(ms/86400000)?q.dayOperations:0)),remainingDownloadBytes:8*1024*1024-(q?.day===Math.floor(ms/86400000)?q.dayReadBytes:0),neededDownloadBytes:2*1024*1024,remainingReservedBytes:CAP-(q?.reservedBytes??CAP),remainingRpc:240-(q?.day===Math.floor(ms/86400000)?q.dayRpc:0),neededOperations:operations,neededReservedBytes:bytes};capacity.push(item);
  check(item.remainingOperations>=operations&&item.remainingReservedBytes>=bytes&&item.remainingRpc>=80&&item.remainingDownloadBytes>=item.neededDownloadBytes,slot+':insufficient-capacity-no-reset');
 }
 return {canStart:issues.length===0,issues,capacity,stateHash:fingerprint(s),previousTrialId:PREVIOUS,heads:s.slice(3,5).map((h,i)=>({slot:i?'B':'A',revisionId:h.data()?.revisionId??null,backupHash:s[i+9]?.data()?.backupHash??null})),usagePreserved:true};
}
async function inspect(db,c,ms=Date.now()){return assess(await snapshot(db,c),c,ms);}
async function transition(db,c,expected){await db.runTransaction(async tx=>{const s=await snapshot(db,c,tx),a=assess(s,c);if(!a.canStart||a.stateHash!==expected)throw Error('Estado o capacidad cambió; no se reinicia ni sobrescribe.');const r=refs(db,c);tx.set(r[0],{...s[0].data(),previousTrialId:PREVIOUS,trialId:c.trialId,expiresAtMs:c.expiresAtMs,enabled:false,writesEnabled:false});for(let i=1;i<3;i++)tx.set(r[i],{...s[i].data(),previousTrialId:PREVIOUS,trialId:c.trialId,enabled:false});});return {status:'acceptance-transitioned-disabled',...await C.state(db,c)};}
function grantValue(c,status='active'){return {version:1,uid:c.uids[c.premiumSlot==='A'?0:1],tier:'premium',source:'staging-owner',status,revision:c.trialId,validFromMs:c.createdAtMs,validUntilMs:Math.min(c.expiresAtMs,c.createdAtMs+3600000)};}
async function grant(db,c,revoke=false){const expected=grantValue(c),ref=db.doc('billingEntitlements/'+expected.uid),root=db.doc('stagingControl/remoteV1');await db.runTransaction(async tx=>{const [s,control]=await tx.getAll(ref,root);if(!control.exists||control.data().trialId!==c.trialId)throw Error('Control ajeno; no tocar derechos.');if(s.exists&&canonical(s.data())!==canonical(expected)&&canonical(s.data())!==canonical(grantValue(c,'revoked')))throw Error('Derecho ajeno o modificado; no se sobrescribe.');
 if(revoke){if(s.exists)tx.set(ref,grantValue(c,'revoked'));}
 else{if(Date.now()<c.createdAtMs||Date.now()>=expected.validUntilMs||control.data().enabled||control.data().writesEnabled||s.exists&&s.data().status!=='active')throw Error('Grant solo antes de abrir, dentro de ventana; no se reactiva un revocado.');if(!s.exists)tx.create(ref,expected);}
 });return {status:revoke?'temporary-grant-revoked-or-absent':'temporary-grant-confirmed',slot:c.premiumSlot,revision:c.trialId};}
async function grantClosed(db,c){const g=await db.doc('billingEntitlements/'+grantValue(c).uid).get();if(g.exists&&canonical(g.data())!==canonical(grantValue(c,'revoked')))throw Error('Primero revocar explícitamente el grant propio; no tocar derechos ajenos.');}
module.exports={PREVIOUS,CAP,inspect,assess,transition,grant,grantValue,grantClosed};
