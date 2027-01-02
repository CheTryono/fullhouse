'use strict';

const {createHash}=require('node:crypto');
const {canonical}=require('../commercial/legal-publication.cjs');
const {channels}=require('../commercial/live/entitlement-pubsub.cjs');
const {runAudience}=require('../commercial/live/internal-audiences.cjs');
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');

const identities=Object.freeze({
 projection:{role:'receiver',email:'aldante-projection-push@aldante-data.iam.gserviceaccount.com',
  uniqueId:'112922409563324991445',path:''},
 confirmation:{role:'publisher',email:'aldante-confirmation-push@aldante-finance.iam.gserviceaccount.com',
  uniqueId:'108328749050318137817',path:'/entitlement-ack'}
});

function subscriptionPlan(observed){
 const proposals=Object.entries(identities).map(([channel,identity])=>{
  const audience=observed?.[identity.role];
  if(!runAudience(identity.role,audience))throw Error('Expected exact observed default Cloud Run URL.');
  const {topic,subscription}=channels[channel];
  return {channel,role:identity.role,subscription,pushIdentity:{email:identity.email,uniqueId:identity.uniqueId},
   body:{topic,pushConfig:{pushEndpoint:audience+identity.path,
    oidcToken:{serviceAccountEmail:identity.email,audience}},
   ackDeadlineSeconds:30,messageRetentionDuration:'604800s',expirationPolicy:{}}};
 });
 const plan={authorized:false,network:false,requiredIngress:'ALLOW_INTERNAL_ONLY',proposals};
 return {...plan,reviewHash:createHash('sha256').update(canonical(plan)).digest('hex')};
}

if(require.main===module){
 try{
  const [input,output,...extra]=process.argv.slice(2);
  if(!input||!output||extra.length)throw Error();
  save(output,subscriptionPlan(JSON.parse(readPrivate(input))));
 }catch{console.error('Plan de suscripciones sin verificar.');process.exitCode=1;}
}
module.exports={subscriptionPlan};
