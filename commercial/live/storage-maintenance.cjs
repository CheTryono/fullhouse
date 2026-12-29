'use strict';

const {validateManifest}=require('./individual-config.cjs');
const {verifyApproval}=require('./approval.cjs');
const {canonical}=require('../legal-publication.cjs');
const {hash,isId}=require('../../remote/contract.cjs');
const {createLifecycle}=require('../../lifecycle/service.cjs');
const {createBatches}=require('../../lifecycle/batches.cjs');
const {dataEntitlements}=require('./entitlement.cjs');
const defaults=require('../../lifecycle/settings.json');

function maintenanceContext(manifest,{uid,operationId,planHash}){
 const {identityHash,manifestHash}=validateManifest(manifest);
 if(manifest.identityAuthority!=='data-v1'||!/^[-\w]{1,128}$/.test(uid??'')||!isId(operationId)||
    !/^[a-f0-9]{64}$/.test(planHash??''))throw Error('Invalid commercial maintenance scope.');
 return {action:'aldante-storage-compaction',identityHash,releaseHash:manifest.releaseHash,
  stateHash:planHash,commandHash:hash(canonical([manifestHash,uid,operationId]))};
}

// Administrative factory only: never mounted on the browser-callable function.
// Ports must already be pinned to the Data project and its approved bucket.
function storageMaintenance({manifest,db,bucket,now,clock=Date.now,trustedKey,publicKey}){
 validateManifest(manifest);
 if(manifest.identityAuthority!=='data-v1'||require('./individual-host.cjs').keyHash(publicKey)!==manifest.transport.signingKeyHash)
  throw Error('Commercial maintenance identity differs.');
 const {releaseHash:release,dataProject,financial}=manifest;
 const entitlement=dataEntitlements({db,scope:{release,dataProject,financeProject:financial.projectId,
  unifiedAccount:financial.accountId},trustedKey:publicKey});
 const lifecycle=createLifecycle({db,bucket,now,clock,settings:{...defaults,enabled:true,physicalDeletionAuthorized:true}});
 const batches=createBatches({db,bucket,now,clock,lifecycle,commercial:{release,entitlement}});
 async function preview(uid,operationId){
  if(!/^[-\w]{1,128}$/.test(uid??'')||!isId(operationId))throw Error('Invalid maintenance subject.');
  const member=(await db.doc('aldanteStorageMembers/'+uid).get()).data();
  if(member?.uid!==uid||member.enabled!==true)throw Error('Maintenance subject not admitted.');
  return batches.preview({uid,token:{email_verified:true}},{operationId});
 }
 function authorize(plan,approval){
  batches.verify(plan);
  verifyApproval(approval,{trustedKey,now:clock(),context:maintenanceContext(manifest,plan)});
  return {operationId:plan.operationId,planHash:plan.planHash,consent:true,physicalDeletion:true};
 }
 return {preview,start:(plan,approval)=>batches.start(plan,authorize(plan,approval)),
  step:(plan,approval)=>batches.step(plan,authorize(plan,approval))};
}
module.exports={maintenanceContext,storageMaintenance};
