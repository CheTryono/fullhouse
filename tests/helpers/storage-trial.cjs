'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const R=require('../../scripts/storage-trial-release.cjs'),{fixtures}=require('../../trial/storage-cases.cjs');
function setup(){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-storage-trial-test-')),now=Date.now(),config={version:1,trialId:'d899f246-889f-4f78-a14a-69d2c0f007a4',createdAtMs:now-1000,expiresAtMs:now-1000+7200000,uids:['synthetic_trial_A','synthetic_trial_B']};
 const release=R.prepare(config,{out:path.join(dir,'artifact')}),runtime=require(path.join(release.plan.artifact,'storage-runtime.cjs'));
 return {dir,now,config,release,runtime,fixture:slot=>fixtures(config.trialId,slot),auth:slot=>({uid:config.uids[slot==='A'?0:1],token:{email_verified:true}}),cleanup:()=>fs.rmSync(dir,{recursive:true,force:true})};
}
function ownedControls(ports,x,{enabled=true,writesEnabled=true,bEnabled=true}={}){
 ports.docs.set('stagingControl/remoteV1',{trialId:x.config.trialId,expiresAtMs:x.config.expiresAtMs,uidHashes:x.release.settings.trial.uidHashes,enabled,writesEnabled});
 x.config.uids.forEach((uid,i)=>ports.docs.set('stagingAccess/'+uid,{trialId:x.config.trialId,slot:i===0?'A':'B',enabled:i===0?enabled:bEnabled}));
}
module.exports={setup,ownedControls};
