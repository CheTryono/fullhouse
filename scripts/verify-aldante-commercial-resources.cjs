'use strict';
const {privateJSON}=require('../commercial/legal-publication.cjs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');

function assess(manifest,observed){
 const verified=validateManifest(manifest);
 const f=observed?.finance,d=observed?.data;
 const roles=observed?.roles;
 const jobs=observed?.jobs;
 const firestore=realm=>realm?.database?.type==='FIRESTORE_NATIVE'&&
  realm.database.location===realm.approvedLocation&&!!realm.approvedLocation;
 const apps=(realm,project,appId)=>realm?.projectId===project&&realm.appId===appId&&
  realm.auth?.googleEnabled===true&&realm.auth.authorizedOrigin===manifest.financial.origin&&
  realm.appCheck?.provider==='recaptcha-enterprise'&&realm.appCheck.appId===appId;
 const job=(value,audience)=>value?.state==='PAUSED'&&value.method==='POST'&&value.uri===audience&&
  value.audience===audience&&value.subject===manifest.transport.schedulerSubject;
 const checks={
  finance:apps(f,manifest.financial.projectId,manifest.financial.appId)&&firestore(f),
  data:!!manifest.transport.dataAppId&&apps(d,manifest.dataProject,manifest.transport.dataAppId)&&firestore(d),
  storage:d?.bucket?.projectId===manifest.dataProject&&d.bucket.location===d.approvedBucketLocation&&
   !!d.approvedBucketLocation&&d.bucket.publicAccessPrevention==='enforced'&&d.bucket.uniformAccess===true,
  hosting:f?.hosting?.projectId===manifest.financial.projectId&&f.hosting.origin===manifest.financial.origin&&
   typeof f.hosting.site==='string'&&/^[a-z][a-z0-9-]{4,29}$/.test(f.hosting.site),
  runtimes:Object.entries(manifest.accounts).every(([role,identity])=>roles?.[role]?.serviceAccount===identity&&
   roles[role].ingressVerified===true),
  secrets:Object.entries(manifest.secretVersions).every(([role,version])=>observed?.secretVersions?.[role]?.reference===version&&
   observed.secretVersions[role].state==='ENABLED'),
  rightsPublisher:observed?.publisherSubject===manifest.transport.publisherSubject,
  scheduler:job(jobs?.worker,manifest.transport.schedulerAudience)&&job(jobs?.publisher,manifest.transport.publisherJobAudience),
  monitoring:observed?.monitoring?.policyEnabled===true&&observed.monitoring.channelsConfirmed===true,
  controls:observed?.controls?.checkout===false&&observed.controls.admissions===false
 };
 return {status:Object.values(checks).every(Boolean)?'metadata-matches':'metadata-incomplete',
  network:false,manifestHash:verified.manifestHash,checks};
}
if(require.main===module){
 try{
  if(process.argv.length!==4)throw Error();
  const result=assess(privateJSON(process.argv[2]),privateJSON(process.argv[3]));
  console.log(JSON.stringify(result));
  if(result.status!=='metadata-matches')process.exitCode=1;
 }catch{console.error('Inventario comercial no verificable.');process.exitCode=1;}
}
module.exports={assess};
