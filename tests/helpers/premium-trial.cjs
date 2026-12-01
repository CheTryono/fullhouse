'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),P=require('../../scripts/premium-trial-plan.cjs'),C=require('../../scripts/premium-trial-controls.cjs'),R=require('../../scripts/storage-trial-release.cjs'),{memoryPorts}=require('./remote.cjs');
const text=note=>JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{},dayReviews:{'2030-01-07':{note,closedAt:'2030-01-07T00:00:00Z'}}});
async function setup(){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-premium-')),now=Date.now(),config={version:1,trialId:'a1fd5984-0ddf-4aaa-9b31-845082a2c2be',createdAtMs:now-1000,expiresAtMs:now-1000+7200000,uids:['synthetic_premium_A','synthetic_free_B'],premiumSlot:'A',restoreSlot:'B',thirdUid:'synthetic_outside_C'},ports=memoryPorts();
 const base=R.prepare(P.base(config),{out:path.join(dir,'seed'),profile:'planner-v1'}),service=require(path.join(base.plan.artifact,'media.cjs')).createMediaService({...ports,trialUids:config.uids});
 for(const [i,uid]of config.uids.entries()){await service.save({uid,token:{email_verified:true}},{operationId:'prior_pr43_revision_'+i,baseRevision:null,backup:text('Prior synthetic '+i)});ports.docs.set('stagingAccess/'+uid,{trialId:C.PREVIOUS,slot:i?'B':'A',enabled:false,usage:{minute:1,minuteRpc:1,day:1,dayRpc:40,dayOperations:4,totalOperations:4,reservedBytes:(i?20:40)*1024*1024,dayReadBytes:4000}});}
 ports.docs.set('stagingControl/remoteV1',{trialId:C.PREVIOUS,expiresAtMs:now-1,uidHashes:config.uids.map(R.hash),enabled:false,writesEnabled:false});
 const inventory={kind:'premium-inventory-v1',inventoryHash:P.inventoryPlan(config).inventoryHash,observedAtMs:now,...await C.inspect(ports.db,config,now)},release=(()=>{if(!inventory.canStart)throw Error('Synthetic inventory: '+inventory.issues.join(','));return P.prepare(config,inventory,{out:path.join(dir,'release')});})(),runtime=require(path.join(release.plan.artifact,'storage-runtime.cjs'));
 return {dir,config,ports,inventory,release,runtime,text,cleanup:()=>fs.rmSync(dir,{recursive:true,force:true})};
}
module.exports={setup,text};
