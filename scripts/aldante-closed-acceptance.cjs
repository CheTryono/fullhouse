'use strict';

const path=require('node:path');
const {createHash}=require('node:crypto');
const {readPrivate}=require('./aldante-bootstrap03.cjs');
const {PROJECTS}=require('./aldante-bootstrap02.cjs');
const targets=require('./aldante-gen2-targets.cjs');

const ready=value=>value?.status?.conditions?.some(c=>c.type==='Ready'&&c.status==='True');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

function assess(expected,evidence,zip){
 if(!Object.hasOwn(targets,expected?.target)||!/^sha256:[a-f0-9]{64}$/.test(expected.digest??'')||
    !/^[a-f0-9]{64}$/.test(expected.zipSha256??'')||!(/^[a-f0-9-]{36}$/).test(expected.buildId??'')||
    typeof expected.generation!=='string'||!/^[1-9][0-9]{0,23}$/.test(expected.generation))
  throw Error('Invalid expected identity.');
 const [project,id,entryPoint]=targets[expected.target],number=PROJECTS[project];
 if(typeof expected.revision!=='string'||!expected.revision.startsWith(id+'-')||!/^[a-z0-9-]+$/.test(expected.revision))
  throw Error('Invalid expected revision.');
 const {fn,build,service,revision,image,policy,object}=evidence;
 const c=fn?.serviceConfig,b=fn?.buildConfig,r=revision?.spec;
 const inProject=(value,suffix)=>[project,number].some(p=>value===`projects/${p}/locations/us-central1/${suffix}`);
 const account=(value,role)=>[project,number].some(p=>value===`projects/${p}/serviceAccounts/aldante-${role}@${project}.iam.gserviceaccount.com`);
 const traffic=service?.status?.traffic,isNamespace=v=>[project,number].includes(v?.metadata?.namespace);
 const oneRevision=Array.isArray(traffic)&&traffic.length===1&&traffic[0].percent===100&&!traffic[0].tag&&
  traffic[0].revisionName===expected.revision&&service.status.latestReadyRevisionName===expected.revision&&
  service.status.latestCreatedRevisionName===expected.revision;
 const repository=`us-central1-docker.pkg.dev/${project}/aldante-functions/`;
 const uri=revision?.status?.imageDigest;
 const imagePath=typeof uri==='string'&&uri.startsWith(repository)&&uri.endsWith('@'+expected.digest)?
  uri.slice(repository.length):null;
 const resourcePrefix=typeof image?.name==='string'&&[project,number].find(p=>
  image.name.startsWith(`projects/${p}/locations/us-central1/repositories/aldante-functions/dockerImages/`));
 let imageResource=null;
 if(resourcePrefix){
  try{imageResource=decodeURIComponent(image.name.split('/dockerImages/')[1]);}catch{/* unsupported resource encoding */}
 }
 const managed=`gcf-v2-sources-${number}-us-central1`,objectName=`${id}/function-source.zip`;
 const resolved=[b?.sourceProvenance?.resolvedStorageSource,build?.sourceProvenance?.resolvedStorageSource].filter(Boolean);
 const sourceMatches=s=>s?.bucket===managed&&s?.object===objectName&&s?.generation===expected.generation;
 const resolvedMatch=resolved.length?resolved.every(sourceMatches):sourceMatches(b?.source?.storageSource)||sourceMatches(build?.source?.storageSource);
 const reportedImages=build?.results?.images;
 const runtime=`aldante-${expected.target}@${project}.iam.gserviceaccount.com`;
 const container=r?.containers?.[0];
 const checks={
  functionBuild:inProject(fn?.name,'functions/'+id)&&fn.state==='ACTIVE'&&fn.environment==='GEN_2'&&!fn.eventTrigger&&
   b?.entryPoint===entryPoint&&b.runtime==='nodejs22'&&account(b.serviceAccount,'builder')&&
   inProject(b.dockerRepository,'repositories/aldante-functions')&&inProject(b.build,'builds/'+expected.buildId),
  buildIdentity:build?.id===expected.buildId&&[project,number].includes(build.projectId)&&build.status==='SUCCESS'&&
   inProject(build.name,'builds/'+expected.buildId)&&account(build.serviceAccount,'builder'),
  activeRevision:inProject(c?.service,'services/'+id)&&
   (c?.revision===expected.revision||inProject(c?.revision,`services/${id}/revisions/${expected.revision}`)||
    c?.revision===`namespaces/${number}/revisions/${expected.revision}`||c?.revision===`namespaces/${project}/revisions/${expected.revision}`)&&
   service?.metadata?.name===id&&isNamespace(service)&&isNamespace(revision)&&ready(service)&&ready(revision)&&oneRevision&&
   revision?.metadata?.name===expected.revision&&revision.metadata.labels?.['serving.knative.dev/service']===id,
  artifactRegistry:!!imagePath&&imageResource===imagePath&&image.uri===uri&&Number(image.imageSizeBytes)>0&&
   (container?.image===uri||typeof container?.image==='string'&&!container.image.includes('@')&&
    container.image.replace(/:[^/:]+$/,'')===uri.split('@')[0]),
  optionalBuildImages:reportedImages==null||Array.isArray(reportedImages)&&
   (!reportedImages.length||reportedImages.some(i=>i.digest===expected.digest&&i.name?.replace(/:[^/:]+$/,'')===uri?.split('@')[0])),
  sourceLink:resolvedMatch,
  sourceBytes:object?.bucket===managed&&object.name===objectName&&object.generation===expected.generation&&
   Number(object.size)===zip.length&&zip.length>0&&hash(zip)===expected.zipSha256,
  closedRuntime:c?.serviceAccountEmail===runtime&&r?.serviceAccountName===runtime&&c.ingressSettings==='ALLOW_INTERNAL_ONLY'&&
   service?.metadata?.annotations?.['run.googleapis.com/ingress']==='internal'&&
   service.metadata.annotations['run.googleapis.com/invoker-iam-disabled']!=='true'&&
   (c.minInstanceCount??0)===0&&c.maxInstanceCount===1&&
   c.maxInstanceRequestConcurrency===1&&r.containerConcurrency===1&&c.timeoutSeconds===30&&r.timeoutSeconds===30&&
   ['256M','256Mi'].includes(c.availableMemory)&&['256M','256Mi'].includes(container?.resources?.limits?.memory)&&
   !c.secretEnvironmentVariables?.length&&!c.secretVolumes?.length&&r.containers.length===1&&!r.volumes?.length&&
   !revision.metadata.annotations?.['run.googleapis.com/secrets']&&
   !(container.env??[]).some(v=>v.valueFrom||v.valueSource)&&!(container.envFrom??[]).length,
  directPolicy:typeof policy?.etag==='string'&&policy.etag.length>0&&Array.isArray(policy.bindings??[])&&
   !(policy.bindings??[]).some(binding=>binding.members?.some(member=>['allUsers','allAuthenticatedUsers'].includes(member)))
 };
 const failed=Object.keys(checks).filter(key=>!checks[key]);
 return {status:failed.length?'review-required':'control-plane-correlated',failed,
  missingBuildImages:!reportedImages?.length,missingBuildResolvedSource:!build?.sourceProvenance?.resolvedStorageSource,
  signedAttestationVerified:false,effectiveInvokerVerified:false,liveClosedResponseVerified:false};
}

function remaining(){
 return Object.entries(targets).filter(([role])=>role!=='storage').map(([target,[project,id,entryPoint]])=>({
  target,project,region:'us-central1',functionId:id,entryPoint,
  builder:`aldante-builder@${project}.iam.gserviceaccount.com`,
  managedBucket:`gcf-v2-sources-${PROJECTS[project]}-us-central1`,
  observedPatternObject:`${id}/function-source.zip`,
  candidateCondition:`resource.name == 'projects/_/buckets/gcf-v2-sources-${PROJECTS[project]}-us-central1/objects/${id}/function-source.zip'`,
  role:`projects/${project}/roles/AldanteBootstrap03Source`,provisioningAuthorized:false
 }));
}

if(require.main===module){
 try{
  const [action,dir,...extra]=process.argv.slice(2);
  if(action==='remaining'&&!dir)console.log(JSON.stringify(remaining()));
  else if(action==='assess'&&dir&&!extra.length){
   const get=name=>JSON.parse(readPrivate(path.join(dir,name+'.json')));
   const report=assess(get('expected'),Object.fromEntries(
    ['fn','build','service','revision','image','policy','object'].map(name=>[name,get(name)])),
   readPrivate(path.join(dir,'source.zip'),32*1024*1024));
   console.log(JSON.stringify(report));
   if(report.failed.length)process.exitCode=1;
  }else throw Error();
 }catch{console.error('closed-acceptance-evidence-rejected');process.exitCode=1;}
}
module.exports={assess,remaining};
