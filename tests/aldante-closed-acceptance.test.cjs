'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {assess,remaining}=require('../scripts/aldante-closed-acceptance.cjs');

const base='projects/aldante-data/locations/us-central1',project='540357680294';
const id='aldante-planner-storage-v1',runtime='aldante-storage@aldante-data.iam.gserviceaccount.com';
const builder='projects/aldante-data/serviceAccounts/aldante-builder@aldante-data.iam.gserviceaccount.com';
const zip=Buffer.from('synthetic zip');
const expected={target:'storage',digest:'sha256:'+'a'.repeat(64),generation:'1798668629699456',
 revision:id+'-00001-puf',buildId:'3895079c-7150-43c7-8896-0854cc95a58d',zipSha256:createHash('sha256').update(zip).digest('hex')};
const imagePath='functions/'+id,uri='us-central1-docker.pkg.dev/aldante-data/aldante-functions/'+imagePath+'@'+expected.digest;
const source={bucket:'gcf-v2-sources-'+project+'-us-central1',object:id+'/function-source.zip',generation:expected.generation};
const ready={conditions:[{type:'Ready',status:'True'}]};
function fixture(){
 return {
  fn:{name:base+'/functions/'+id,state:'ACTIVE',environment:'GEN_2',
   buildConfig:{entryPoint:'aldantePlannerStorageV1',runtime:'nodejs22',serviceAccount:builder,
    dockerRepository:base+'/repositories/aldante-functions',build:base+'/builds/'+expected.buildId,
    sourceProvenance:{resolvedStorageSource:source}},
   serviceConfig:{service:base+'/services/'+id,revision:expected.revision,serviceAccountEmail:runtime,
    ingressSettings:'ALLOW_INTERNAL_ONLY',maxInstanceCount:1,maxInstanceRequestConcurrency:1,timeoutSeconds:30,availableMemory:'256M'}},
  build:{name:base+'/builds/'+expected.buildId,id:expected.buildId,projectId:'aldante-data',
   status:'SUCCESS',serviceAccount:builder,results:{images:null},sourceProvenance:{resolvedStorageSource:null}},
  service:{metadata:{name:id,namespace:project,annotations:{'run.googleapis.com/ingress':'internal'}},
   status:{...ready,traffic:[{revisionName:expected.revision,percent:100}],
    latestReadyRevisionName:expected.revision,latestCreatedRevisionName:expected.revision}},
  revision:{metadata:{name:expected.revision,namespace:project,labels:{'serving.knative.dev/service':id}},
   status:{...ready,imageDigest:uri},spec:{serviceAccountName:runtime,containerConcurrency:1,timeoutSeconds:30,
    containers:[{image:uri,resources:{limits:{memory:'256Mi'}}}]}},
  image:{name:base+'/repositories/aldante-functions/dockerImages/'+encodeURIComponent(imagePath+'@'+expected.digest),
   uri,imageSizeBytes:'1000'},policy:{etag:'direct-read'},
  object:{...source,name:source.object,size:String(zip.length)}
 };
}

test('correlates exact digest and source with null build results, without claiming an invocation',()=>{
 const result=assess(expected,fixture(),zip);
 assert.equal(result.status,'control-plane-correlated');
 assert.equal(result.missingBuildImages,true);
 assert.equal(result.missingBuildResolvedSource,true);
 assert.equal(result.liveClosedResponseVerified,false);
});

test('blocks inconsistent registry digest, missing source, public binding and changed build',()=>{
 const evidence=fixture();
 evidence.image.uri=uri.replace('sha256:a','sha256:b');
 delete evidence.fn.buildConfig.sourceProvenance;
 evidence.policy.bindings=[{role:'roles/run.invoker',members:['allUsers']}];
 evidence.build.id='other';
 assert.deepEqual(assess(expected,evidence,zip).failed,['buildIdentity','artifactRegistry','sourceLink','directPolicy']);
});
test('keeps future managed object names exact and provisional across both projects',()=>{
 const rows=remaining();
 assert.equal(rows.length,5);
 assert.equal(rows.filter(row=>row.project==='aldante-finance').length,4);
 for(const row of rows){
  assert.equal(row.provisioningAuthorized,false);
  assert.equal(row.candidateCondition,`resource.name == 'projects/_/buckets/${row.managedBucket}/objects/${row.functionId}/function-source.zip'`);
 }
});
