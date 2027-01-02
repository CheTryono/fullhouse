'use strict';

const {createPublicKey,sign,verify}=require('node:crypto');
const {stripeBinding}=require('./stripe.cjs');
const HEX=/^[a-f0-9]{64}$/;
const UID=/^[A-Za-z0-9_-]{1,128}$/;
const project=/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/;
const instant=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
const fields=['financeProject','dataProject','release','binding','uid','revision','fromMs','untilMs','active'];
const multiFields=[...fields.slice(0,6),'periods'];
const bytes=row=>{
 const multi=Object.hasOwn(row,'periods'),names=multi?multiFields:fields;
 return Buffer.from(JSON.stringify([multi?'aldante-entitlement-v2':'aldante-entitlement-v1',
  names.map(key=>key==='periods'?row.periods.map(item=>[item.fromMs,item.untilMs]):row[key])]));
};
function effectivePeriod(intervals,at){
 const valid=intervals.filter(item=>item.active!==false).sort((a,b)=>a.fromMs-b.fromMs);
 const current=valid.findIndex(item=>item.fromMs<=at&&at<item.untilMs);
 if(current<0)return null;
 const result={fromMs:valid[current].fromMs,untilMs:valid[current].untilMs};
 for(const next of valid.slice(current+1)){
  if(next.fromMs>result.untilMs)break;
  result.untilMs=Math.max(result.untilMs,next.untilMs);
 }
 return result;
}

function scopeCheck(scope){
 if(!scope||typeof scope.financeProject!=='string'||typeof scope.dataProject!=='string'||!project.test(scope.financeProject)||!project.test(scope.dataProject)||
    scope.financeProject===scope.dataProject||!HEX.test(scope.release))throw Error('Invalid entitlement scope.');
}
function check(row,scope,uid,binding){
 const multi=Array.isArray(row?.periods),names=multi?multiFields:fields;
 const interval=item=>instant(item?.fromMs)&&instant(item?.untilMs)&&item.untilMs>item.fromMs;
 if(!row||Object.keys(row).length!==names.length||names.some(key=>!Object.hasOwn(row,key))||
    fields.slice(0,3).some(key=>row[key]!==scope[key])||typeof uid!=='string'||!UID.test(uid)||row.uid!==uid||
    !HEX.test(binding)||row.binding!==binding||!Number.isSafeInteger(row.revision)||row.revision<1||
    (multi?(row.periods.length>1001||!row.periods.every(item=>Object.keys(item??{}).length===2&&interval(item))):
     (!interval(row)||typeof row.active!=='boolean')))
  throw Error('Invalid entitlement snapshot.');
}

// The financial publisher reads only the canonical ledger. Links are
// provisioned by an operator who has verified both Firebase subjects.
async function publishEntitlement({store,config,scope,financeUid,privateKey}){
 scopeCheck(scope);
 if(config.mode!=='live'||config.projectId!==scope.financeProject||typeof financeUid!=='string'||!UID.test(financeUid))
  throw Error('Incorrect financial identity.');
 const binding=stripeBinding(config,financeUid);
 const row=await store.transaction(async tx=>{
  const link=await tx.get('entitlementLinks',binding);
  const ledger=await tx.get('entitlementLedger',binding);
  if(!ledger||(!link?scope.unifiedAccount!==config.accountId:
     link.revoked===true||link.dataProject!==scope.dataProject||link.release!==scope.release))
   throw Error('No canonical entitlement to publish.');
  const dataUid=link?.dataUid??financeUid;
  const periods=Array.isArray(ledger.intervals)?ledger.intervals.filter(item=>item.active===true)
   .map(({fromMs,untilMs})=>({fromMs,untilMs})):null;
  const snapshot={financeProject:scope.financeProject,dataProject:scope.dataProject,release:scope.release,binding,uid:dataUid,revision:ledger.revision,...(periods?{periods}:
   {fromMs:ledger.fromMs,untilMs:ledger.untilMs,active:ledger.active})};
  check(snapshot,scope,dataUid,binding);
  return snapshot;
 });
 if(privateKey?.asymmetricKeyType!=='ed25519'||privateKey.type!=='private')throw Error('Expected publication key.');
 return {row,signature:sign(null,bytes(row),privateKey).toString('base64')};
}

function dataEntitlements({db,scope,trustedKey}){
 scopeCheck(scope);
 const key=createPublicKey(trustedKey);
 if(key.asymmetricKeyType!=='ed25519')throw Error('Expected verification key.');
 const ref=uid=>db.doc('aldanteCommercialEntitlements/'+uid);
 const bindingFor=(linked,uid)=>linked?.binding??(scope.unifiedAccount&&
  stripeBinding({projectId:scope.financeProject,accountId:scope.unifiedAccount},uid));
 const link=uid=>db.doc('aldanteCommercialEntitlementLinks/'+uid);
 function validated(envelope,uid,binding){
  const {row,signature}=envelope??{};
  check(row,scope,uid,binding);
  if(typeof signature!=='string'||!/^[A-Za-z0-9+/]{86}==$/.test(signature)||
     !verify(null,bytes(row),key,Buffer.from(signature,'base64')))throw Error('Invalid entitlement signature.');
  return row;
 }
 return {
  // Server-only receiver. No finance service account writes the data project.
  async accept(uid,envelope,{ignoreSuperseded=false}={}){
   if(typeof uid!=='string'||!UID.test(uid))throw Error('Invalid receiving subject.');
   return db.runTransaction(async tx=>{
    const [linked,previous]=await tx.getAll(link(uid),ref(uid));
    if(linked.data()?.revoked===true)throw Error('Entitlement link revoked.');
    const binding=bindingFor(linked.data(),uid);
    const row=validated(envelope,uid,binding);
    const stored=previous.data();
    if(stored){
     const prior=validated(stored,uid,binding);
     if(prior.revision>row.revision){
      if(ignoreSuperseded)return 'superseded';
      throw Error('Stale entitlement.');
     }
     if(prior.revision===row.revision){
      if(!bytes(row).equals(bytes(prior)))throw Error('Conflicting entitlement.');
      return false;
     }
    }
    tx.set(ref(uid),{row,signature:envelope.signature});
    return true;
   });
  },
  async read(tx,uid,at){
   if(!instant(at)||typeof uid!=='string'||!UID.test(uid))return null;
   const get=doc=>tx?tx.get(doc):doc.get();
   const [linked,current]=await Promise.all([get(link(uid)),get(ref(uid))]);
   if(!current.exists||linked.data()?.revoked===true)return null;
   let row;
   try{row=validated(current.data(),uid,bindingFor(linked.data(),uid));}catch{return null;}
   const period=effectivePeriod(row.periods??[row],at);
   return period?
    {version:1,uid,tier:'premium',source:'payments-backend',status:'active',
     revision:String(row.revision),validFromMs:period.fromMs,validUntilMs:period.untilMs}:null;
  }
 };
}
module.exports={publishEntitlement,dataEntitlements,effectivePeriod};
