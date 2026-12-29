'use strict';

const zone='America/Mexico_City';
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',
 hour:'numeric',minute:'numeric',second:'numeric',fractionalSecondDigits:3,hourCycle:'h23'});
function parts(ms){
 return Object.fromEntries(formatter.formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
}
const utc=p=>Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second,p.fractionalSecond);
const valid=ms=>Number.isSafeInteger(ms)&&ms>=Date.UTC(2026,0,1)&&ms<Date.UTC(2100,0,1);

// Proposal for individual payments. A valid civil time is required; never
// silently move a paid boundary when the time-zone rules do not map it exactly.
function proposedPaidPeriod(paidAt,priorEnd=null){
 if(!valid(paidAt)||priorEnd!==null&&!valid(priorEnd))throw Error('Unverified period boundary.');
 const fromMs=Math.max(paidAt,priorEnd??paidAt);
 const p=parts(fromMs);
 const month=new Date(Date.UTC(p.year,p.month+1,0));
 const target=utc({...p,year:month.getUTCFullYear(),month:month.getUTCMonth()+1,day:Math.min(p.day,month.getUTCDate())});
 let untilMs=target;
 for(let i=0;i<3&&utc(parts(untilMs))!==target;i++)untilMs+=target-utc(parts(untilMs));
 if(!valid(untilMs)||untilMs<=fromMs||utc(parts(untilMs))!==target)throw Error('Month boundary requires review.');
 return {fromMs,untilMs,zone,automaticRenewal:false};
}
module.exports={proposedPaidPeriod};
