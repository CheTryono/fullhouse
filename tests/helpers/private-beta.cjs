'use strict';
const {memoryPorts}=require('./remote.cjs'),{hash}=require('../../remote/contract.cjs'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-private-beta-')),release=require('../../scripts/build-private-beta.cjs').prepare({out:dir}),P=require(path.join(release.plan.artifact,'beta-policy.cjs')),A=require(path.join(release.plan.artifact,'beta-admin.cjs')),M=require(path.join(release.plan.artifact,'media.cjs'));
process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
const text=()=>JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}}),goal=(id,status='pending')=>({id,title:id,desc:'',parentId:'',color:'#ffffff',current:0,target:0,unit:'',history:[],status}),step=id=>({id,title:id,min:1}),routine=(id,n=1)=>({id,title:id,desc:'',steps:Array.from({length:n},(_,i)=>step(id+'-s'+i))});
function setup(options={}){
 const ports=options.ports||memoryPorts(),settings=structuredClone(require('../../beta/settings.json'));settings.remoteEnabled=true;settings.policyApproved=true;Object.assign(settings.proposal,options.proposal||{});
 const time=Date.UTC(2030,0,7),clock=()=>time,usage=P.blank();
 ports.docs?.set(P.ROOT,{version:1,policyHash:hash(JSON.stringify(settings.proposal)),enabled:true,writesEnabled:true,admissionsEnabled:true,admitted:2,allocatedBytes:2*settings.proposal.allocationBytes,usage,externalUsersAuthorized:false});
 for(const uid of ['beta_A','beta_B']){ports.docs?.set('privateBetaMembers/'+uid,{version:1,admissionId:'synthetic_admission_'+uid,enabled:true,synthetic:true,legacyOperationsCap:0,legacyBytesCap:0});ports.docs?.set('privateBetaUsage/'+uid,P.blank());}
 const handler=P.createHandler({...ports,settings,env:{FULLHOUSE_REMOTE_STAGING_ENABLED:'1',FULLHOUSE_PRIVATE_BETA_ENABLED:'1'},clock,fault:options.fault});
 const call=(uid,method,input,patch={})=>handler({auth:{uid,token:{email_verified:true}},app:{appId:P.APP},data:{method,input},...patch});
 const grant=uid=>ports.docs.set('billingEntitlements/'+uid,{version:1,uid,tier:'premium',source:'payments-backend',status:'active',revision:'server-confirmed-test',validFromMs:time-1,validUntilMs:time+60000});
 return {...ports,settings,call,grant,clock};
}
module.exports={setup,text,goal,step,routine,P,A,M,release};
