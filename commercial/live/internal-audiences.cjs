'use strict';

const targets={
 receiver:['aldante-entitlement-receiver-v1','540357680294'],
 worker:['aldante-commercial-reconcile-v1','159565677119'],
 publisher:['aldante-entitlement-publisher-v1','159565677119']
};

function runAudience(role,value){
 if(!Object.hasOwn(targets,role)||typeof value!=='string')return false;
 const [service,number]=targets[role],prefix='https://'+service+'-';
 if(!value.startsWith(prefix))return false;
 const suffix=value.slice(prefix.length);
 return suffix===number+'.us-central1.run.app'||
  suffix.match(/^[a-z0-9]+-uc[.]a[.]run[.]app/)?.[0]===suffix;
}

module.exports={runAudience};
