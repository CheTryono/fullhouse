'use strict';

const path=require('node:path');
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');
const targets=require('./aldante-gen2-targets.cjs');

function workflows(project,urls){
 const roles=Object.keys(targets).filter(role=>targets[role][0]===project);
 if(!roles.length||!urls||Object.keys(urls).length!==roles.length||
    roles.some(role=>typeof urls[role]!=='string'||!/^https:\/\/[a-z0-9-]+\.run\.app$/.test(urls[role]))||
    new Set(Object.values(urls)).size!==roles.length)throw Error('Invalid probe scope.');
 const expr=value=>'${'+value+'}';
 const done=(role,http,closed)=>({role,http,closed});
 const source={
  main:{steps:[
   {execution:{assign:[{executionId:expr('sys.get_env("GOOGLE_CLOUD_WORKFLOW_EXECUTION_ID")')}]}},
   ...roles.map(role=>({['probe_'+role]:{call:'probe',args:{role,url:urls[role],executionId:expr('executionId')},result:role}})),
   {finish:{return:{executionId:expr('executionId'),results:roles.map(expr)}}}
  ]},
  probe:{params:['role','url','executionId'],steps:[
   {invoke:{try:{steps:[
    {callOnce:{call:'http.get',args:{url:expr('url'),timeout:15,
     headers:{'User-Agent':expr('"aldante-closed-probe/" + executionId + "/" + role')},
     auth:{type:'OIDC',audience:expr('url')}},result:'response'}},
    {unexpected:{return:done(expr('role'),expr('response.code'),false)}}
   ]},except:{as:'err',steps:[
    {readCode:{assign:[{code:expr('map.get(err, "code")')}]}},
    {require503:{switch:[{condition:expr('code != 503'),return:done(expr('role'),expr('code'),false)}]}},
    {readBody:{assign:[{body:expr('map.get(err, "body")')}]}},
    {decode:{try:{steps:[
     {decodeString:{switch:[{condition:expr('get_type(body) == "string" or get_type(body) == "bytes"'),
      steps:[{parseBody:{assign:[{body:expr('json.decode(body)')}]}}]}]}}
    ]},except:{as:'invalid',steps:[{badJson:{return:done(expr('role'),503,false)}}]}}},
    {requireObject:{switch:[{condition:expr('get_type(body) != "map"'),return:done(expr('role'),503,false)}]}},
    {exact:{return:done(expr('role'),503,expr('len(keys(body)) == 1 and map.get(body, "error") == "LIVE_CLOSED"'))}}
   ]}}}
  ]}
 };
 return {source,project,name:'aldante-closed-probe',principal:`aldante-closed-probe@${project}.iam.gserviceaccount.com`,
  invokers:roles.map(role=>targets[role][1]),authorized:false};
}

if(require.main===module){
 try{
  const [project,urls,output,...extra]=process.argv.slice(2);
  if(!urls||!output||extra.length)throw Error();
  const plan=workflows(project,JSON.parse(readPrivate(urls)));
  save(path.resolve(output),plan);
 }catch{console.error('Workflow de sonda rechazado. Comprueba el proyecto y las URLs privadas.');process.exitCode=1;}
}
module.exports={workflows};
