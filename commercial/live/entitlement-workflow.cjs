'use strict';

const WORKFLOW='projects/aldante-data/locations/us-central1/workflows/aldante-entitlement-relay';
const API='https://workflowexecutions.googleapis.com/v1/';

function validExecution(name){
 if(typeof name!=='string')return false;
 const canonical=name.replace(/^projects\/540357680294\//,'projects/aldante-data/');
 const prefix=WORKFLOW+'/executions/';
 return canonical.startsWith(prefix)&&/^[A-Za-z0-9_-]{1,128}$/.test(canonical.slice(prefix.length));
}

function workflowRelay(request){
 return {
  async start(envelope){
   const argument=JSON.stringify(envelope);
   if(Buffer.byteLength(argument)>32000)throw Error('Workflow argument too large.');
   const execution=await request('POST',API+WORKFLOW+'/executions',{argument,callLogLevel:'LOG_NONE'});
   if(!validExecution(execution?.name))throw Error('Unexpected relay execution.');
   return execution.name;
  },
  async read(name){
   if(!validExecution(name))throw Error('Unexpected relay execution.');
   const execution=await request('GET',API+name);
   if(execution?.name!==name)throw Error('Relay execution identity changed.');
   if(execution.state==='SUCCEEDED'){
    const {revision}=JSON.parse(execution.result);
    if(!Number.isSafeInteger(revision)||revision<1)throw Error('Unverified relay result.');
    return {revision};
   }
   if(['FAILED','CANCELLED','UNAVAILABLE'].includes(execution.state))return {failed:true};
   return {};
  }
 };
}

module.exports={WORKFLOW,workflowRelay,validExecution};
