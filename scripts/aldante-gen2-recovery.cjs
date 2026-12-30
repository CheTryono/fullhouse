'use strict';

const {createHash}=require('node:crypto');
const {canonical}=require('../commercial/legal-publication.cjs');
const {managedSource,verifyManagedFunction,readPrivate,save}=require('./aldante-bootstrap03.cjs');
const digest=value=>createHash('sha256').update(value).digest('hex');

function recovery(input,fn,bytes){
 const source=managedSource(input);
 verifyManagedFunction(fn,source);
 if(bytes.length!==source.size||digest(bytes)!==source.sha256)throw Error('Source digest differs.');
 const config=fn.serviceConfig,build=fn.buildConfig;
 const runtime=`aldante-${input.target}@${source.project}.iam.gserviceaccount.com`;
 if(config?.serviceAccountEmail!==runtime||config.ingressSettings!=='ALLOW_INTERNAL_ONLY'||
    (config.secretEnvironmentVariables??[]).length||(config.secretVolumes??[]).length||
    Object.entries(config.environmentVariables??{}).some(([key,value])=>key!=='LOG_EXECUTION_ID'||value!=='true')||
    Object.keys(build.environmentVariables??{}).length||build.runtime!=='nodejs22'||
    build.dockerRepository!==`projects/${source.project}/locations/us-central1/repositories/aldante-functions`||
    fn.eventTrigger)throw Error('Closed settings differ.');
 return {authorized:false,updateMask:'buildConfig.source',expectedStateSha256:digest(canonical(fn)),
  sourceSha256:source.sha256,body:{name:source.functionName,buildConfig:{source:{storageSource:{
   bucket:source.bucket,object:source.object,generation:source.generation
  }}}}};
}

if(require.main===module){
 try{
  const [action,input,observed,zip,output,...extra]=process.argv.slice(2);
  if(!['prepare','check'].includes(action)||!output||extra.length)throw Error();
  const result=recovery(JSON.parse(readPrivate(input)),JSON.parse(readPrivate(observed)),readPrivate(zip,32*1024*1024));
  if(action==='prepare')save(output,result);
  else if(canonical(JSON.parse(readPrivate(output)))!==canonical(result))throw Error();
  else console.log('recovery-preconditions-match');
 }catch{console.error('gen2-recovery-preconditions-rejected');process.exitCode=1;}
}
module.exports={recovery};
