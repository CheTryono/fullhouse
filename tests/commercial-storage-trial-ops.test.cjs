'use strict';
const {test,after}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {setup,ownedControls}=require('./helpers/storage-trial.cjs'),{setup:oldSetup,fixture,zipFiles}=require('./helpers/deployed-release.cjs'),{memoryPorts}=require('./helpers/remote.cjs');
const O=require('../scripts/storage-trial-observe.cjs'),ops=require('../scripts/storage-trial-ops.cjs'),negative=require('../scripts/probe-remote-staging-negative.cjs'),R=require('../scripts/storage-trial-release.cjs'),id=require('../scripts/remote-staging-build-identity.cjs');
const x=setup(),old=oldSetup();after(()=>{x.cleanup();fs.rmSync(old.dir,{recursive:true,force:true});});
function base(){const d=fixture(old);d.fn.url=negative.ENDPOINT;d.fn.serviceConfig.revision=negative.REVISION;d.revision.metadata.name=negative.REVISION;d.service.status.latestReadyRevisionName=negative.REVISION;d.service.status.latestCreatedRevisionName=negative.REVISION;d.service.status.traffic[0].revisionName=negative.REVISION;d.revision.status.imageDigest=d.revision.status.imageDigest.replace('sha256:'+'a'.repeat(64),negative.DIGEST);return {function:d.fn,service:d.service,revision:d.revision};}
function evidence(release=x.release){const d=fixture(old),f=d.fn,r=d.revision,s=d.service,revision='remotev1-00002-trial',buildId='bbd162ab-02d2-48c3-960f-1cd61bba80c7';
 f.labels['fullhouse-release']=release.plan.releaseHash.slice(0,32);f.serviceConfig.environmentVariables={...release.env};f.serviceConfig.revision=revision;f.url=negative.ENDPOINT;
 f.buildConfig.build=`projects/${id.NUMBER}/locations/${id.REGION}/builds/${buildId}`;const source={bucket:`gcf-v2-sources-${id.NUMBER}-${id.REGION}`,object:'remoteV1/function-source.zip',generation:'12345'};f.buildConfig.source={storageSource:{...source}};f.buildConfig.sourceProvenance={resolvedStorageSource:{...source}};
 r.metadata.name=revision;r.spec.containers[0].name='worker';r.metadata.annotations['run.googleapis.com/build-id']=JSON.stringify({worker:buildId});r.spec.containers[0].env=Object.entries(release.env).map(([name,value])=>({name,value}));s.status.latestReadyRevisionName=revision;s.status.latestCreatedRevisionName=revision;s.status.traffic[0].revisionName=revision;
 return {function:f,service:s,revision:r,build:{name:f.buildConfig.build,id:buildId,projectId:id.PROJECT,status:'SUCCESS',serviceAccount:id.BUILD_RESOURCE},image:{uri:r.status.imageDigest,name:require('../scripts/verify-remote-staging-release.cjs').imageIdentity(r.status.imageDigest).name,imageSizeBytes:'1000'},zip:zipFiles(Object.entries(release.plan.files).map(([name])=>[name,fs.readFileSync(path.join(release.plan.artifact,name))]))};
}
test('new release verifier checks only affected official linkage, exact ZIP, env and capacity; documented representations retained',()=>{
 const d=evidence(),r=O.assess(d,x.release);assert.equal(r.verified,true);assert.equal(r.checks.length,7);assert.equal(r.endpoint,negative.ENDPOINT);
 delete d.function.buildConfig.source.storageSource.generation;d.image.name=d.image.name.replace('projects/'+id.PROJECT,'projects/'+id.NUMBER);d.build.name=d.build.name.replace('projects/'+id.NUMBER,'projects/'+id.PROJECT);d.service.metadata.annotations={'run.googleapis.com/maxScale':'60'};assert.equal(O.assess(d,x.release).verified,true);
});
test('wrong writer/project/state, ZIP, image, annotation, capacity, env or ambiguous traffic never verifies',()=>{
 const changes=[d=>d.build.serviceAccount='default-compute',d=>d.build.projectId='wrong',d=>d.function.state='FAILED',d=>d.zip=Buffer.from('truncated'),d=>d.image.uri+='wrong',d=>d.revision.spec.containers[0].image=d.revision.spec.containers[0].image.replace('/remotev1:', '/other:'),d=>d.revision.metadata.annotations['run.googleapis.com/build-id']='wrong',d=>d.function.serviceConfig.maxInstanceCount=2,d=>d.function.serviceConfig.environmentVariables.FULLHOUSE_REMOTE_STAGING_ENABLED='0',d=>d.revision.spec.containers[0].env.push({name:'SECRET_UNEXPECTED',value:'must-not-print'}),d=>d.service.status.traffic.push({revisionName:'other',percent:0}),d=>delete d.service.metadata.generation];
 for(const change of changes){const d=evidence();change(d);const r=O.assess(d,x.release);assert.equal(r.verified,false);assert(!JSON.stringify(r).includes('must-not-print'));for(const uid of x.config.uids)assert(!JSON.stringify(r).includes(uid));}
});
function options(action,{interrupted=false,allow=true,observed=true}={}){
 const ports=memoryPorts();ownedControls(ports,x,{enabled:false,writesEnabled:false,bEnabled:false});ports.close=async()=>{};const commands=[];let getters=0;
 const initial=base(),fetcher=async url=>{getters++;const key=Object.entries(negative.METADATA).find(([,v])=>v===url)?.[0];return new Response(allow?JSON.stringify(initial[key]):'denied',{status:allow?200:403});};
 return {ports,commands,getters:()=>getters,opts:{env:{FULLHOUSE_AUTHORIZE_STORAGE_TRIAL:'fullhouse-staging:'+action,FULLHOUSE_APPROVED_STORAGE_PLAN:x.release.plan.planHash,FULLHOUSE_APPROVED_STORAGE_RELEASE:action==='rollback'?require('../scripts/verify-remote-staging-release.cjs').EXPECTED.releaseHash:x.release.plan.releaseHash},nodeVersion:'22.23.5',
  getOperator:()=>({token:'SYNTHETIC_OPERATOR_IN_RAM',opts:{stdio:['ignore','pipe','pipe']}}),createPorts:()=>ports,fetcher,
  inspect:async()=>({verified:observed,checks:[{name:'synthetic',status:observed?'verified':'blocked'}]}),execute:(args,opts)=>{commands.push({args,opts});if(interrupted)throw Error('SECRET_FAILURE');return '{}';}}};
}
test('explicit deployment uses only dedicated identities with controls disabled; missing permissions or changed state performs no deploy',async()=>{
 const h=options('deploy'),r=await ops.act('deploy',x.release,h.opts);assert.equal(r.status,'trial-deployed-controls-closed');assert.equal(h.commands.length,1);const args=h.commands[0].args;assert(args.includes('--runtime=nodejs22'));assert(args.includes('--build-service-account='+id.BUILD_RESOURCE));assert(args.includes('--run-service-account='+id.RUNTIME));assert(args.includes('--docker-repository='+id.REPOSITORY));assert(args.includes('--stage-bucket='+id.SOURCE_BUCKET));assert(!args.includes('--allow-unauthenticated'));
 const denied=options('deploy',{allow:false});await assert.rejects(ops.act('deploy',x.release,denied.opts));assert.equal(denied.commands.length,0);
 const changed=options('deploy');changed.ports.docs.get('stagingControl/remoteV1').enabled=true;await assert.rejects(ops.act('deploy',x.release,changed.opts));assert.equal(changed.commands.length,0);
});
test('interrupted or unverifiable deployment is never retried/removed; rollback requires closed controls and exact approved hash',async()=>{
 for(const opt of [{interrupted:true},{observed:false}]){const h=options('deploy',opt);await assert.rejects(ops.act('deploy',x.release,h.opts));assert.equal(h.commands.length,1);assert.equal(h.commands.some(c=>c.args.includes('delete')),false);}
 const h=options('rollback'),r=await ops.act('rollback',x.release,h.opts);assert.equal(r.status,'known-closed-release-verified');assert.equal(h.commands.length,1);assert(!h.commands[0].args.includes('--allow-unauthenticated'));
 const bad=options('rollback');bad.opts.env.FULLHOUSE_APPROVED_STORAGE_RELEASE='0'.repeat(64);let operators=0;bad.opts.getOperator=()=>{operators++;throw Error();};await assert.rejects(ops.act('rollback',x.release,bad.opts));assert.equal(operators,0);
});
test('operator profile never falls back to ADC/default project or impersonation; tokens are not printed in results',()=>{
 const execute=(version,cfg)=>args=>args[0]==='version'?JSON.stringify({'Google Cloud SDK':version}):args[0]==='config'?JSON.stringify(cfg):'SYNTHETIC_TOKEN';
 assert.equal(ops.operator({},execute('592.0.0',{core:{project:id.PROJECT}})).token,'SYNTHETIC_TOKEN');
 for(const cfg of [{core:{project:'other'}},{core:{project:id.PROJECT},auth:{impersonate_service_account:'other'}},{core:{project:id.PROJECT,log_http:true}}])assert.throws(()=>ops.operator({},execute('592.0.0',cfg)));
 assert.throws(()=>ops.operator({},execute('593.0.0',{core:{project:id.PROJECT}})));
});
test('isolated page build excludes actual UID/secret configuration and is not part of ordinary Hosting/Pages builds',async()=>{
 const file=path.join(x.dir,'web.json');fs.writeFileSync(file,JSON.stringify({firebase:{apiKey:'AIza'+'a'.repeat(35),projectId:id.PROJECT,authDomain:id.PROJECT+'.firebaseapp.com',appId:x.release.settings.appId,storageBucket:id.PROJECT+'.firebasestorage.app',messagingSenderId:id.NUMBER}}));
 const out=path.join(x.dir,'page');await require('../scripts/build-storage-trial-page.cjs').buildPage(x.release,{configFile:file,out});assert.deepEqual(fs.readdirSync(out).sort(),['index.html','storage-config.js','storage-trial.js']);const cfg=fs.readFileSync(path.join(out,'storage-config.js'),'utf8');for(const uid of x.config.uids)assert(!cfg.includes(uid));
 for(const file of ['scripts/build-auth-staging.cjs','.github/workflows/pages.yml'])assert(!fs.readFileSync(path.join(R.ROOT,file),'utf8').includes('storage-trial'));
});
