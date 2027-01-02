'use strict';
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');
const {runAudience}=require('../commercial/live/internal-audiences.cjs');
const {WORKFLOW}=require('../commercial/live/entitlement-workflow.cjs');

function prepareRelay(endpoints){
 const url=endpoints?.receiver;
 if(!runAudience('receiver',url))throw Error('Expected observed Receiver endpoint.');
 const source={main:{params:['envelope'],steps:[
  {forward:{call:'http.post',args:{url,auth:{type:'OIDC',audience:url},timeout:15,body:'${envelope}'},result:'reply'}},
  {requireConfirmation:{switch:[{condition:'${reply.code != 200 or reply.body.revision != envelope.row.revision}',
   steps:[{reject:{raise:'Receiver did not confirm the exact revision'}}]}]}},
  {confirmed:{return:{revision:'${reply.body.revision}'}}}
 ]}};
 return {workflow:WORKFLOW,principal:'aldante-entitlement-relay@aldante-data.iam.gserviceaccount.com',
  authorized:false,source};
}
if(require.main===module){
 try{
  if(process.argv.length!==4)throw Error();
  save(process.argv[3],prepareRelay(JSON.parse(readPrivate(process.argv[2]))));
 }catch{console.error('Relay de derechos pendiente de evidencia privada.');process.exitCode=1;}
}
module.exports={prepareRelay};
