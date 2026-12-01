'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),P=require('../../scripts/connected-planner-ops.cjs');
function setup(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-connected-')),now=Date.now(),config={version:1,trialId:'a5276792-ab01-4acc-a238-ccff340f96d7',createdAtMs:now-1000,expiresAtMs:now-1000+7200000,uids:['synthetic_planner_A','synthetic_planner_B']};
 const release=P.prepare(config,{out:path.join(dir,'release')}),runtime=require(path.join(release.plan.artifact,'storage-runtime.cjs'));
 const owned=ports=>{ports.docs.set('stagingControl/remoteV1',{trialId:config.trialId,expiresAtMs:config.expiresAtMs,uidHashes:[...release.settings.trial.uidHashes],enabled:true,writesEnabled:true});config.uids.forEach((uid,i)=>ports.docs.set('stagingAccess/'+uid,{trialId:config.trialId,slot:i?'B':'A',enabled:true}));};
 return {dir,config,release,runtime,owned,cleanup:()=>fs.rmSync(dir,{recursive:true,force:true})};
}
module.exports={setup};
