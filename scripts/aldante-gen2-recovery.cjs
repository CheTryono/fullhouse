'use strict';

const {createHash}=require('node:crypto');
const {canonical}=require('../commercial/legal-publication.cjs');
const {managedSource,verifyManagedFunction,readPrivate,save}=require('./aldante-bootstrap03.cjs');
const {closedFunction}=require('./aldante-closed-function.cjs');
const originalDataSha='360480b0e688fad59ed94231f11cc767146b1f61c2f97e32730b9c938285446d';
const digest=value=>createHash('sha256').update(value).digest('hex');

function approvedConfiguration(input,source,originalBytes,approvedSha){
 if(!Buffer.isBuffer(originalBytes)||typeof approvedSha!=='string'||!/^[a-f0-9]{64}$/.test(approvedSha)||
    (input.target==='storage'&&approvedSha!==originalDataSha)||digest(originalBytes)!==approvedSha)
  throw Error('Original creation digest differs.');
 const original=JSON.parse(originalBytes),storage=original?.buildConfig?.source?.storageSource;
 const expected=closedFunction(input.target,{...storage,dedicatedRepository:'aldante-functions'},source.sha256).request;
 if(canonical(original)!==canonical(expected))throw Error('Original closed settings differ.');
 return original.serviceConfig;
}

function recovery(input,fn,bytes,{originalBytes,approvedSha}={}){
 const source=managedSource(input);
 verifyManagedFunction(fn,source);
 if(bytes.length!==source.size||digest(bytes)!==source.sha256)throw Error('Source digest differs.');
 const config=fn.serviceConfig,build=fn.buildConfig;
 const runtime=`aldante-${input.target}@${source.project}.iam.gserviceaccount.com`;
 if(Object.keys(build.environmentVariables??{}).length||build.runtime!=='nodejs22'||
    build.dockerRepository!==`projects/${source.project}/locations/us-central1/repositories/aldante-functions`||
    fn.eventTrigger)throw Error('Closed settings differ.');
 let restore;
 if(!Object.hasOwn(fn,'serviceConfig')){
  restore=approvedConfiguration(input,source,originalBytes,approvedSha);
 }else{
  if(originalBytes!==undefined||approvedSha!==undefined)throw Error('Service configuration already exists.');
  if(config?.serviceAccountEmail!==runtime||config.ingressSettings!=='ALLOW_INTERNAL_ONLY'||
     (config.secretEnvironmentVariables??[]).length||(config.secretVolumes??[]).length||
     Object.entries(config.environmentVariables??{}).some(([key,value])=>key!=='LOG_EXECUTION_ID'||value!=='true'))
   throw Error('Closed settings differ.');
 }
 return {authorized:false,updateMask:restore?'buildConfig.source,serviceConfig':'buildConfig.source',
  expectedStateSha256:digest(canonical(fn)),sourceSha256:source.sha256,
  ...(restore?{observedServiceConfig:'absent',originalCreationSha256:approvedSha}:{}),
  body:{name:source.functionName,buildConfig:{source:{storageSource:{
   bucket:source.bucket,object:source.object,generation:source.generation
  }}},...(restore?{serviceConfig:restore}:{})}};
}

if(require.main===module){
 try{
  const [action,input,observed,zip,output,...extra]=process.argv.slice(2);
  if(!['prepare','check'].includes(action)||!output||![0,2].includes(extra.length))throw Error();
  const original=extra.length?{originalBytes:readPrivate(extra[0]),approvedSha:extra[1]}:undefined;
  const result=recovery(JSON.parse(readPrivate(input)),JSON.parse(readPrivate(observed)),readPrivate(zip,32*1024*1024),original);
  if(action==='prepare')save(output,result);
  else if(canonical(JSON.parse(readPrivate(output)))!==canonical(result))throw Error();
  else console.log('recovery-preconditions-match');
 }catch{console.error('gen2-recovery-preconditions-rejected');process.exitCode=1;}
}
module.exports={recovery};
