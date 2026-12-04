'use strict';
// Civil labels, independent of host timezone and elapsed local milliseconds.
const {parseBackup,hash,fail}=require('../remote/contract.cjs');
function civil(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const y=+value.slice(0,4),m=+value.slice(5,7),d=+value.slice(8),v=new Date(0);v.setUTCHours(0,0,0,0);v.setUTCFullYear(y,m-1,d);
 return y>=100&&y<=9999&&v.toISOString().slice(0,10)===value?value:null;
}
function previous(day,n){if(!civil(day)||!Number.isSafeInteger(n)||n<0)fail('invalid-argument','Fecha civil inválida.');const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-n);const v=d.toISOString().slice(0,10);if(!civil(v))fail('invalid-argument','Ventana fuera del dominio 0100–9999.');return v;}
function today(ms,zone){
 if(!Number.isSafeInteger(ms)||typeof zone!=='string'||zone.length>100)fail('invalid-argument','Reloj o zona no verificables.');
 try{const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms),get=k=>parts.find(p=>p.type===k).value,v=get('year')+'-'+get('month')+'-'+get('day');if(civil(v))return v;}catch{}
 fail('invalid-argument','Zona o fecha no verificables.');
}
function compact(raw,{nowMs,zone,tier,previousTier=null,downgradedAtMs=null}){
 if(!['free','premium'].includes(tier)||![null,'free','premium'].includes(previousTier))fail('invalid-argument','Plan no verificable.');
 const day=today(nowMs,zone),days=tier==='premium'?365:30,cutoff=previous(day,days-1);
 // A transition without provenance never grants permission to purge.
 const downgrade=previousTier==='premium'&&tier==='free';
 if(downgrade&&(!Number.isSafeInteger(downgradedAtMs)||downgradedAtMs<0||downgradedAtMs>nowMs||nowMs-downgradedAtMs<30*86400000))return {status:'grace',day,cutoff,days,zone,backup:JSON.stringify(parseBackup(raw)),removed:[],reason:'Gracia de 30 días o fecha de downgrade sin verificar.'};
 const data=parseBackup(raw),removed=[];
 const expired=value=>{const date=civil(value);return date!==null&&date<cutoff;};
 for(const key of Object.keys(data.logs))if(expired(key.slice(key.lastIndexOf('@')+1))&&key.includes('@')){removed.push({kind:'log',key});delete data.logs[key];}
 for(const g of data.goals){g.history=g.history.filter((h,index)=>{if(expired(h.date)){removed.push({kind:'progress',key:g.id,index});return false;}return true;});}
 for(const key of Object.keys(data.dayReviews||{}))if(expired(key)){removed.push({kind:'day-review',key});delete data.dayReviews[key];}
 const backup=JSON.stringify(data);return {status:'eligible',day,cutoff,days,zone,backup,backupHash:hash(backup),removed};
}
module.exports={civil,previous,today,compact};
// Maintenance is explicit, so an unchanged expired fact may remain in the head
// until that job runs. Do not block today's text solely for retaining that fact.
function expiredFacts(raw,result){const d=parseBackup(raw),out=new Map();for(const r of result.removed){const value=r.kind==='log'?d.logs[r.key]:r.kind==='day-review'?d.dayReviews[r.key]:d.goals.find(g=>g.id===r.key)?.history[r.index];const key=JSON.stringify([r.kind,r.key,hash(JSON.stringify(value))]);out.set(key,(out.get(key)||0)+1);}return out;}
function preservesExpired(candidate,base,options){const a=compact(candidate,options);if(a.status!=='eligible'||!a.removed.length)return true;const previous=expiredFacts(base,compact(base,options));for(const [key,count]of expiredFacts(candidate,a))if(count>(previous.get(key)||0))return false;return true;}
module.exports.preservesExpired=preservesExpired;
