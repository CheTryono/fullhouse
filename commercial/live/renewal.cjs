'use strict';

const {hash}=require('../../remote/contract.cjs');
const DAY=86400000;
const ZONE='America/Mexico_City';
const TARGET_DAYS=7;
const REVIEW_MINIMUM_DAYS=5;
const MAX_ATTEMPTS=3;

const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'});
function dayAt(ms){
 if(!Number.isSafeInteger(ms)||ms<=0||ms>8640000000000000)throw Error('Invalid notice time.');
 const parts=Object.fromEntries(calendar.formatToParts(ms).map(({type,value})=>[type,value]));
 return Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day))/DAY;
}
function schedule(scope,renewalAt,now){
 if(typeof scope!=='string'||!/^([a-f0-9]{64})$/.test(scope))throw Error('Invalid subscription scope.');
 const renewalDay=dayAt(renewalAt);
 if(now>=renewalAt)throw Error('Renewal already reached.');
 const remaining=renewalDay-dayAt(now);
 return {id:hash(JSON.stringify(['live-renewal-v1',scope,renewalAt])),renewalAt,scheduledDay:renewalDay-TARGET_DAYS,
  state:remaining<REVIEW_MINIMUM_DAYS?'review':'scheduled',attempt:0,revision:0,lastAt:now,delivery:null};
}

// Store the result under compare-and-set on revision before sending. A sending
// record survives a lost ack and requires reconciliation, never a blind retry.
function transition(row,{expectedRevision,type,at,attempt}){
 if(!row||row.revision!==expectedRevision||at<row.lastAt)throw Error('Notice has changed.');
 const remaining=dayAt(row.renewalAt)-dayAt(at);
 const next={...row,revision:row.revision+1,lastAt:at};
 const awaitingSend=['scheduled','failed-transient'].includes(row.state);
 if(type==='withdraw'&&awaitingSend)return {...next,state:'withdrawn'};
 if(type==='begin'&&awaitingSend){
  if(remaining>TARGET_DAYS)throw Error('Notice is not due.');
  if(remaining<REVIEW_MINIMUM_DAYS||row.attempt>=MAX_ATTEMPTS)return {...next,state:'review'};
  return {...next,attempt:row.attempt+1,state:'sending'};
 }
 if(attempt!==row.attempt||attempt<1)throw Error('Notice attempt does not match.');
 if(row.state==='sending'&&type==='accepted')return {...next,state:'provider-accepted'};
 if(row.state==='sending'&&type==='confirmed-transient-failure')return {...next,state:'failed-transient'};
 if(row.state==='sending'&&type==='confirmed-permanent-failure')return {...next,state:'review'};
 if(row.state==='provider-accepted'&&type==='delivery-failed')return {...next,state:'review'};
 if(row.state==='provider-accepted'&&type==='delivered')return {...next,state:'delivered',delivery:remaining>=REVIEW_MINIMUM_DAYS?'before-review-threshold':'late'};
 throw Error('Invalid notice transition.');
}

module.exports={ZONE,TARGET_DAYS,REVIEW_MINIMUM_DAYS,schedule,transition};
