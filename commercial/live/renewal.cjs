'use strict';

const {hash}=require('../../remote/contract.cjs');
const DAY=86400000;
const ZONE='America/Mexico_City';
const TARGET_DAYS=7;
const REVIEW_MINIMUM_DAYS=5;
const MAX_ATTEMPTS=3;

const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'});
function checkTime(ms){
 if(!Number.isSafeInteger(ms)||ms<=0||ms>8640000000000000)throw Error('Invalid notice time.');
}
function dayAt(ms){
 checkTime(ms);
 const parts=Object.fromEntries(calendar.formatToParts(ms).map(({type,value})=>[type,value]));
 return Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day))/DAY;
}
function noticeId(scope,renewalAt){
 if(typeof scope!=='string'||!/^([a-f0-9]{64})$/.test(scope))throw Error('Invalid subscription scope.');
 checkTime(renewalAt);
 return hash(JSON.stringify(['live-renewal-v1',scope,renewalAt]));
}
function schedule(scope,renewalAt,now){
 const id=noticeId(scope,renewalAt);
 const renewalDay=dayAt(renewalAt);
 const today=dayAt(now);
 if(now>=renewalAt)throw Error('Renewal already reached.');
 const remaining=renewalDay-today;
 return {id,renewalAt,scheduledDay:renewalDay-TARGET_DAYS,
  state:remaining<REVIEW_MINIMUM_DAYS?'review':'scheduled',attempt:0,revision:0,createdAt:now,lastAt:now,attemptStartedAt:null,deliveredAt:null,delivery:null};
}

const STATES=['scheduled','sending','provider-accepted','failed-transient','delivered','review','withdrawn'];
const count=(value,max)=>Number.isSafeInteger(value)&&value>=0&&value<=max;
const deliveryClass=(renewalAt,deliveredAt)=>dayAt(renewalAt)-dayAt(deliveredAt)>=REVIEW_MINIMUM_DAYS?'before-review-threshold':'late';

function checkRow(row){
 if(!row||!STATES.includes(row.state)||!count(row.attempt,MAX_ATTEMPTS)||
    !count(row.revision,Number.MAX_SAFE_INTEGER-1))throw Error('Invalid notice record.');
 const renewalDay=dayAt(row.renewalAt);
 checkTime(row.createdAt);
 checkTime(row.lastAt);
 const needsAttempt=['sending','provider-accepted','failed-transient','delivered'].includes(row.state);
 const age=row.revision-row.attempt*2;
 const validRevision={scheduled:[0],sending:[-1],'provider-accepted':[0],'failed-transient':[0],
  delivered:[0,1],review:[0,1],withdrawn:[1]}[row.state].includes(age);
 if(row.createdAt>=row.renewalAt||row.lastAt<row.createdAt||row.scheduledDay!==renewalDay-TARGET_DAYS||
    !validRevision||(needsAttempt&&row.attempt===0)||(row.state==='scheduled'&&
    (row.attempt!==0||row.revision!==0||row.lastAt!==row.createdAt||renewalDay-dayAt(row.createdAt)<REVIEW_MINIMUM_DAYS))){
  throw Error('Invalid notice history.');
 }
 if(row.attempt===0){
  if(row.attemptStartedAt!==null)throw Error('Unexpected attempt time.');
 }else{
  const days=renewalDay-dayAt(row.attemptStartedAt);
  if(row.attemptStartedAt<row.createdAt||row.attemptStartedAt>row.lastAt||
     days<REVIEW_MINIMUM_DAYS||days>TARGET_DAYS)throw Error('Invalid attempt time.');
 }
 if(row.state==='delivered'){
  checkTime(row.deliveredAt);
  if(row.deliveredAt<row.attemptStartedAt||row.deliveredAt>row.lastAt||
     row.delivery!==deliveryClass(row.renewalAt,row.deliveredAt))throw Error('Invalid delivery history.');
 }else if(row.deliveredAt!==null||row.delivery!==null)throw Error('Unexpected delivery evidence.');
}

function isTimelyDelivery(row){
 checkRow(row);
 return row.state==='delivered'&&row.delivery==='before-review-threshold'&&!row.deliveryReview;
}

// Persist with compare-and-set before sending. 'at' is the monotonic recorded
// receipt time. 'deliveredAt' is supplied only from authenticated evidence.
function transition(row,command){
 checkRow(row);
 if(!command||typeof command!=='object'||Array.isArray(command))throw Error('Invalid notice command.');
 const {expectedRevision,type,at,attempt,deliveredAt}=command;
 checkTime(at);
 if(!count(expectedRevision,Number.MAX_SAFE_INTEGER-1)||row.revision!==expectedRevision||
    at<row.lastAt)throw Error('Notice has changed.');
 if(!count(attempt,MAX_ATTEMPTS)||attempt!==row.attempt)throw Error('Notice attempt does not match.');
 if(type!=='delivered'&&Object.hasOwn(command,'deliveredAt'))throw Error('Unexpected delivery time.');
 const remaining=dayAt(row.renewalAt)-dayAt(at);
 const next={...row,revision:row.revision+1,lastAt:at};
 const awaitingSend=['scheduled','failed-transient'].includes(row.state);
 if(type==='withdraw'&&awaitingSend)return {...next,state:'withdrawn'};
 if(type==='begin'&&awaitingSend){
  if(remaining>TARGET_DAYS)throw Error('Notice is not due.');
  if(remaining<REVIEW_MINIMUM_DAYS||row.attempt>=MAX_ATTEMPTS)return {...next,state:'review'};
  return {...next,attempt:row.attempt+1,attemptStartedAt:at,state:'sending'};
 }
 if(row.state==='sending'&&type==='accepted')return {...next,state:'provider-accepted'};
 if(row.state==='sending'&&type==='confirmed-transient-failure')return {...next,state:'failed-transient'};
 if(row.state==='sending'&&type==='confirmed-permanent-failure')return {...next,state:'review'};
 if(row.state==='provider-accepted'&&type==='delivery-failed')return {...next,state:'review'};
 // Delivery evidence can arrive before the send acknowledgement.
 if(['sending','provider-accepted'].includes(row.state)&&type==='delivered'){
  checkTime(deliveredAt);
  if(deliveredAt<row.attemptStartedAt||deliveredAt>at)throw Error('Invalid delivery time.');
  return {...next,state:'delivered',deliveredAt,delivery:deliveryClass(row.renewalAt,deliveredAt)};
 }
 throw Error('Invalid notice transition.');
}

module.exports={ZONE,TARGET_DAYS,REVIEW_MINIMUM_DAYS,noticeId,schedule,transition,isTimelyDelivery};
