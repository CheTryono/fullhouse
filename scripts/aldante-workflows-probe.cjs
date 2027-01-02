'use strict';

const path=require('node:path');
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');
const {PROJECTS}=require('./aldante-bootstrap02.cjs');
const targets=require('./aldante-gen2-targets.cjs');

function validRunUrl(project,role,url){
 const [owner,service]=targets[role]??[];
 if(project!==owner||typeof url!=='string'||!url.startsWith('https://'+service+'-'))return false;
 const suffix=url.slice(('https://'+service+'-').length);
 return suffix===PROJECTS[project]+'.us-central1.run.app'||suffix.match(/^[a-z0-9]+-uc[.]a[.]run[.]app/)?.[0]===suffix;
}

function observeTarget(project,role,run,policy){
 const service=targets[role]?.[1],meta=run?.metadata,status=run?.status;
 const traffic=status?.traffic;
 if(!validRunUrl(project,role,status?.url)||meta?.name!==service||
    ![project,PROJECTS[project]].includes(meta.namespace)||
    meta.annotations?.['run.googleapis.com/ingress']!=='internal'||
    meta.annotations?.['run.googleapis.com/invoker-iam-disabled']==='true'||
    typeof status.latestReadyRevisionName!=='string'||!status.latestReadyRevisionName.startsWith(service+'-')||
    status.latestReadyRevisionName!==status.latestCreatedRevisionName||
    !Array.isArray(traffic)||traffic.length!==1||traffic[0].percent!==100||traffic[0].tag||
    traffic[0].revisionName!==status.latestReadyRevisionName||
    typeof policy?.etag!=='string'||!policy.etag||!Array.isArray(policy.bindings??[])||
    (policy.bindings??[]).some(binding=>binding.members?.some(member=>['allUsers','allAuthenticatedUsers'].includes(member))))
  throw Error('Unverified target observation.');
 return {role,service,url:status.url,revision:status.latestReadyRevisionName};
}

function workflows(project,urls){
 const roles=Object.keys(targets).filter(role=>targets[role][0]===project);
 if(!roles.length||!urls||Object.keys(urls).length!==roles.length||
    roles.some(role=>!validRunUrl(project,role,urls[role]))||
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
  const args=process.argv.slice(2);
  if(args[0]==='target'){
   const [,project,role,run,policy]=args;
   if(args.length!==5)throw Error();
   const read=file=>JSON.parse(readPrivate(file));
   console.log(JSON.stringify(observeTarget(project,role,read(run),read(policy))));
  }else{
   const [project,urls,output,...extra]=args;
   if(!urls||!output||extra.length)throw Error();
   const plan=workflows(project,JSON.parse(readPrivate(urls)));
   save(path.resolve(output),plan);
  }
 }catch{console.error('Workflow de sonda rechazado. Comprueba el proyecto y las URLs privadas.');process.exitCode=1;}
}
module.exports={workflows,validRunUrl,observeTarget};
