'use strict';

const channels=Object.freeze({
 projection:{topic:'projects/aldante-data/topics/aldante-entitlement-projections',
  subscription:'projects/aldante-data/subscriptions/aldante-entitlement-projections-push'},
 confirmation:{topic:'projects/aldante-finance/topics/aldante-entitlement-confirmations',
  subscription:'projects/aldante-finance/subscriptions/aldante-entitlement-confirmations-push'}
});

function publishTo(request){
 return async (channel,value)=>{
  if(!Object.hasOwn(channels,channel))throw Error('Unexpected entitlement topic.');
  const bytes=Buffer.from(JSON.stringify(value));
  if(bytes.length>64000)throw Error('Entitlement message too large.');
  const receipt=await request('https://pubsub.googleapis.com/v1/'+channels[channel].topic+':publish',
   {messages:[{data:bytes.toString('base64')}]});
  if(!Array.isArray(receipt?.messageIds)||receipt.messageIds.length!==1||
     !/^\d{1,64}$/.test(receipt.messageIds[0]))throw Error('Unverified Pub/Sub publish receipt.');
  return receipt.messageIds[0];
 };
}

function readPush(raw,channel){
 const parsed=JSON.parse(raw);
 const data=parsed?.message?.data;
 if(parsed?.subscription!==channels[channel].subscription||
    typeof data!=='string'||data.length>86000||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))
  throw Error('Unexpected entitlement subscription or payload.');
 const bytes=Buffer.from(data,'base64');
 if(bytes.toString('base64')!==data)throw Error('Invalid entitlement payload encoding.');
 return JSON.parse(bytes);
}

module.exports={channels,publishTo,readPush};
