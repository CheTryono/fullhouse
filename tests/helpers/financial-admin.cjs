'use strict';
// All identities/configuration/receipts here are disposable synthetic fixtures.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const P=require('../../scripts/financial-staging-plan.cjs'),A=require('../../scripts/financial-staging-admin.cjs'),R=require('../../scripts/inspect-financial-staging-release.cjs'),C=require('../../scripts/financial-staging-controls.cjs'),O=require('../../scripts/financial-staging-observe.cjs'),H=require('./financial.cjs'),{memoryPorts}=require('./remote.cjs'),{metadata}=require('./financial-metadata.cjs');
function fixture({expired=false,legal=true}={}){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-admin-')),now=Date.now(),cfg={...H.config(),createdAtMs:now-(expired?3600000:1000),expiresAtMs:now+(expired?-1000:3600000)},originalCfg=JSON.stringify(cfg);let time=now;
 const built=P.prepare(cfg,{out:path.join(dir,'artifact')}),sources={...P.sourceHashes()};sources['scripts/financial-staging-observe.cjs']=P.hash(execFileSync('git',['show',R.EXPECTED.base+':scripts/financial-staging-observe.cjs'],{encoding:'utf8'}));delete sources['scripts/inspect-financial-staging-release.cjs'];delete sources['scripts/financial-staging-admin.cjs'];
 const body={...built.plan,sourceHashes:sources,commit:R.EXPECTED.base};delete body.planHash;if(!legal)body.settings.legal.approved=false;body.releaseHash=P.hash(P.canonical({files:body.files,settings:body.settings,config:body.config,env:body.env,sources,commit:body.commit}));body.functions=body.functions.map(f=>({...f,args:f.args.map(v=>v.startsWith('--update-labels=')?'--update-labels=fullhouse-financial='+body.releaseHash.slice(0,32):v)}));
 const plan={...body,planHash:P.hash(P.canonical(body))},anchors={...R.EXPECTED,planHash:plan.planHash,releaseHash:plan.releaseHash},planFile=path.join(dir,'saved-plan.json'),configFile=path.join(dir,'saved-config.json');fs.writeFileSync(planFile,JSON.stringify(plan),{mode:0o600});fs.writeFileSync(configFile,originalCfg,{mode:0o600});
 const load=(pf=planFile,cf=configFile)=>{const p=R.validatePlan(JSON.parse(fs.readFileSync(pf)),anchors),c=A.validateConfig(JSON.parse(fs.readFileSync(cf)),p);return{r:{plan:p,privateConfig:c},binding:A.binding(p),fileHashes:[P.hash(fs.readFileSync(pf)),P.hash(fs.readFileSync(cf))]};};
 const ports=memoryPorts(),db=ports.db,writes=[],txOptions=[];let lost=false,afterCommit=null,beforeGuard=null;
 const run=db.runTransaction.bind(db);db.runTransaction=async(fn,options)=>{
  txOptions.push(options||{});if(options?.maxAttempts===1&&beforeGuard){const hook=beforeGuard;beforeGuard=null;await hook();}
  let changed=false;const result=await run(async tx=>fn({...tx,set:(ref,data)=>{changed=true;writes.push(ref.key);return tx.set(ref,data);}}));
  if(changed&&options?.maxAttempts===1){if(afterCommit)afterCommit();if(lost){lost=false;throw Error('Synthetic lost commit acknowledgement');}}
  return result;
 };
 ports.docs.set(C.ROOT,{version:1,mode:'test',trialId:cfg.trialId,scopeHash:P.hash(P.canonical(cfg.testUIDs)),enabled:false,checkoutEnabled:false,managementEnabled:false,webhookEnabled:false});
 for(const uid of cfg.testUIDs){ports.docs.set('billingAccess/'+uid,{version:1,trialId:cfg.trialId,enabled:false,synthetic:true});ports.docs.set('privateBetaMembers/'+uid,{version:1,admissionId:'synthetic_admission_'+uid,synthetic:true,enabled:true});ports.docs.set('privateBetaUsage/'+uid,{version:1,reservedBytes:42,totalOperations:3});}
 ports.docs.set('privateBeta/control',{version:1,policyHash:P.hash(JSON.stringify(require('../../beta/settings.json').proposal)),enabled:true,writesEnabled:true,admissionsEnabled:false,externalUsersAuthorized:false,admitted:6,usage:{reservedBytes:999}});
 C.protectedPaths(cfg).forEach((k,i)=>ports.docs.set(k,{syntheticProtectedValue:i}));
 const clock=()=>time,requests=[],operatorCalls=[],inspectionCalls=[];let inspectHook=null,serial=0;
 const inspect=async(token,r,name,fetcher)=>{inspectionCalls.push(name);if(inspectHook){const special=await inspectHook(name,r);if(special)return special;}const m=metadata(r,name);m.function.serviceConfig.environmentVariables.LOG_EXECUTION_ID='true';m.revision.spec.containers[0].env.push({name:'LOG_EXECUTION_ID',value:'true'});return O.assess(m,r,name);};
 const option={load,clock,node:'22.23.5',dirty:()=>'',operator:(env,execute)=>{operatorCalls.push(true);return{token:'SYNTHETIC_TOKEN',opts:{}};},portsFor:()=>({...ports,close:async()=>{}}),inspect,fetcher:()=>{requests.push('unexpected-real-fetch');throw Error('No actual requests');}};
 const auth=(kind,e)=>({ALDANTE_AUTHORIZE_FINANCIAL_ADMIN:'fullhouse-staging:'+(kind==='execute'?e.command.action:kind),ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL:load().binding.toolHash,...(e?{ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE:e.snapshot.stateHash,ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND:e.commandHash}:{})});
 async function command(action,id){serial++;id=id||'synthetic_admin_operation_'+serial;const ctx=load(),s=await A.observe(ctx,db,clock()),e=A.makeCommand(ctx,s,action,id,clock()),file=path.join(dir,'command-'+serial+'.json');fs.writeFileSync(file,JSON.stringify(e),{mode:0o600});return{e,file};}
 const perform=async(kind,cmd,patch={})=>A.perform(kind,planFile,configFile,{...option,commandFile:cmd?.file,env:patch.env||auth(kind,cmd?.e),...patch});
 return{...ports,dir,cfg,plan,planFile,configFile,load,clock,setTime:v=>time=v,writes,txOptions,operatorCalls,inspectionCalls,requests,auth,command,perform,option,loseAck:()=>{lost=true;},afterCommit:f=>afterCommit=f,beforeGuard:f=>beforeGuard=f,inspectHook:f=>inspectHook=f,close:()=>fs.rmSync(dir,{recursive:true,force:true})};
}
module.exports={fixture};
