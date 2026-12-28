'use strict';
const PROJECT='demo-aldante-first01';
const prepared=new WeakMap();

function first01Config(config,{uid,customerId,binding}){
 if(config.mode!=='first-sandbox'||config.projectId!==PROJECT||
    typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||
    typeof customerId!=='string'||!/^cus_[A-Za-z0-9]{3,120}$/.test(customerId)||
    typeof binding!=='string'||!/^[a-f0-9]{64}$/.test(binding))throw Error('Invalid FIRST-01 binding.');
 const isolated=Object.freeze({...config});
 prepared.set(isolated,Object.freeze({uid,customerId,binding}));
 return isolated;
}

function preparedBinding(config,uid,customerId){
 const scope=prepared.get(config);
 if(!scope){
  if(config.projectId===PROJECT)throw Error('FIRST-01 binding capability missing.');
  return null;
 }
 if(scope.uid!==uid||customerId!==undefined&&scope.customerId!==customerId)
  throw Error('FIRST-01 binding belongs to another identity.');
 return scope.binding;
}

module.exports={PROJECT,first01Config,preparedBinding};
