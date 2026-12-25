'use strict';
const {createHmac,timingSafeEqual}=require('node:crypto');

// Proposed low-volume provider. Credentials and sender identity must belong to
// the independently approved Live environment.
function createResend({apiKey,from,fetcher=fetch}){
 if(!/^re_[A-Za-z0-9_]+$/.test(apiKey||'')||typeof from!=='string'||!from)throw Error('Unconfigured mail provider.');
 return {async send({to,subject,text,key}){
  if(typeof to!=='string'||typeof subject!=='string'||typeof text!=='string'||
     typeof key!=='string'||!/^[a-f0-9]{64}-[1-3]$/.test(key))throw Error('Invalid mail request.');
  const response=await fetcher('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
   headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':key},
   body:JSON.stringify({from,to:[to],subject,text})
  });
  if(response.status===429)return {status:'transient'};
  if([400,401,403,422].includes(response.status))return {status:'permanent'};
  if(!response.ok)return {status:'uncertain'};
  const data=await response.json();
  return typeof data.id==='string'&&/^[a-z0-9-]{8,80}$/i.test(data.id)?{status:'accepted',id:data.id}:{status:'uncertain'};
 }};
}

function verifyResend(raw,headers,secret,now){
 const stamp=headers?.['svix-timestamp'],id=headers?.['svix-id'],signature=headers?.['svix-signature'];
 if(!Buffer.isBuffer(raw)||raw.length>65536||!Number.isSafeInteger(now)||
    typeof stamp!=='string'||!/^\d{1,12}$/.test(stamp)||Math.abs(Math.floor(now/1000)-Number(stamp))>300||
    typeof id!=='string'||!/^msg_[A-Za-z0-9]{4,120}$/.test(id)||typeof signature!=='string'||signature.length>2048||
    typeof secret!=='string'||!/^whsec_[A-Za-z0-9+/]+={0,2}$/.test(secret))throw Error('Invalid mail signature envelope.');
 const key=Buffer.from(secret.slice(6),'base64');
 if(key.length<24)throw Error('Invalid mail signing key.');
 const expected=createHmac('sha256',key).update(id+'.'+stamp+'.').update(raw).digest();
 if(!signature.split(' ').some(part=>/^v1,[A-Za-z0-9+/]{43}=$/.test(part)&&
   timingSafeEqual(Buffer.from(part.slice(3),'base64'),expected)))throw Error('Invalid mail signature.');
 const event=JSON.parse(raw);
 const providerId=event.data?.email_id;
 const deliveredAt=Date.parse(event.created_at);
 if(typeof providerId!=='string'||!/^[a-z0-9-]{8,80}$/i.test(providerId)||
    !Number.isSafeInteger(deliveredAt)||deliveredAt<=0||deliveredAt>now)throw Error('Invalid mail evidence.');
 if(event.type==='email.delivered')return {providerId,status:'delivered',deliveredAt};
 if(event.type==='email.bounced')return {providerId,status:'bounced'};
 throw Error('Unsupported email event.');
}
module.exports={createResend,verifyResend};
