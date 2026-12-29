'use strict';
const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createRequire}=require('node:module'),{pipeline}=require('node:stream/promises');
const H=require('../scripts/historical-closed-release.cjs'),P=require('../scripts/premium-trial-plan.cjs'),{memoryPorts}=require('./helpers/remote.cjs');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fullhouse-dependency-security-'));after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
// Builders have legacy shared stage directories: give this suite its own source
// checkout so test-file parallelism cannot mutate another suite's artifact.
const source=path.resolve(__dirname,'..'),isolated=path.join(tmp,'checkout');
for(const dir of ['scripts','trial','remote','remote-staging','security'])fs.cpSync(path.join(source,dir),path.join(isolated,dir),{recursive:true,filter:file=>!file.split(path.sep).includes('node_modules')&&!/\.env|\.local\./.test(path.basename(file))});
for(const name of ['package.json','package-lock.json','firebase.remote-staging.json','staging/remote-config.example.json']){fs.mkdirSync(path.dirname(path.join(isolated,name)),{recursive:true});fs.copyFileSync(path.join(source,name),path.join(isolated,name));}
// Exercise the historical executor with the original media bytes. Current
// commercial source drift must not be accepted as an approved rollback.
fs.copyFileSync(path.join(isolated,'security/closed-1e930e8a/media.snapshot.cjs'),path.join(isolated,'remote-staging/media.cjs'));
const D=require(path.join(isolated,'scripts/closed-dependency-release.cjs'));
test('reviewed publisher and native builder resolve tar 8 without a global override',()=>{
 const root=require('../package-lock.json'),remote=require('../remote/package-lock.json'),pkg=require('../package.json');assert.equal(root.packages['node_modules/cross-spawn'].version,'7.1.2');for(const l of [root,remote])assert.equal(l.packages['node_modules/websocket-driver'].version,'0.8.3');assert.equal(pkg.devDependencies['firebase-tools'],'16.0.1');assert.equal(require('../remote/package.json').engines.node,'22');assert.equal(Object.hasOwn(pkg.overrides,'tar'),false);
 for(const parent of ['firebase-tools','node-gyp']){const req=createRequire(require.resolve(parent+'/package.json'));assert.equal(req('tar/package.json').version,'8.2.3');assert.equal(typeof req('tar').extract,'function');}
});
test('tar 8 supports file creation and the native builder file and iterator inputs',async()=>{
 const req=createRequire(require.resolve('firebase-tools/package.json')),tar=req('tar'),src=path.join(tmp,'src'),a=path.join(tmp,'archive.tgz');fs.mkdirSync(src);fs.writeFileSync(path.join(src,'synthetic.txt'),'bounded synthetic archive');await tar.create({gzip:true,file:a,cwd:src,portable:true},['synthetic.txt']);
 for(const mode of ['file','stream','sync']){const dest=path.join(tmp,mode);fs.mkdirSync(dest);if(mode==='file')await tar.extract({file:a,cwd:dest});else if(mode==='stream')await pipeline(fs.createReadStream(a),async source=>{await tar.extract({input:source.iterator({destroyOnReturn:false}),cwd:dest});});else tar.extractSync({file:a,cwd:dest});assert.equal(fs.readFileSync(path.join(dest,'synthetic.txt'),'utf8'),'bounded synthetic archive');}
 const invalid=path.join(tmp,'not-a-directory');fs.writeFileSync(invalid,'kept');assert.throws(()=>tar.extractSync({file:a,cwd:invalid}));assert.equal(fs.readFileSync(invalid,'utf8'),'kept');
});
test('WebSocket post-close input does not accumulate and UUID CJS consumers still generate valid events',()=>{
 for(const parent of [path.resolve(__dirname,'../package.json'),path.resolve(__dirname,'../remote/package.json')]){const req=createRequire(parent),driver=req('websocket-driver').client('ws://synthetic.invalid');driver.on('error',()=>{});driver.close();for(let n=0;n<20;n++)driver.parse(Buffer.alloc(4096));assert.equal(driver._reader.getSize(),0);}
 for(const parent of ['cloudevents','gaxios']){const req=createRequire(require.resolve(parent)),uuid=req('uuid');assert.equal(uuid.validate(uuid.v4()),true);assert.throws(()=>uuid.v5('synthetic',uuid.v5.DNS,Buffer.alloc(1)));}
 const {CloudEvent}=require('cloudevents');assert.match(new CloudEvent({source:'/synthetic',type:'test'}).id,/^[a-f0-9-]{36}$/);
 // Cloud Shell can force ANSI coloring even when stdout is captured.
 const spawn=require('cross-spawn').sync(process.execPath,['-p','2+2'],{
  encoding:'utf8',env:{...process.env,FORCE_COLOR:'0'},
 });
 assert.equal(spawn.status,0);
 assert.equal(spawn.stdout.trim(),'4');
});
test('browser bundle excludes Node RTDB/WebSocket transport; installed SDK tree is not bundle reachability',async()=>{
 const r=await require('esbuild').build({entryPoints:[path.resolve(__dirname,'../auth/staging.ts'),path.resolve(__dirname,'../remote-client/connected.ts')],bundle:true,outdir:path.join(tmp,'unused'),write:false,metafile:true,define:{FULLHOUSE_PREMIUM_ACCEPTANCE:'true'},logLevel:'silent'});assert(!Object.keys(r.metafile.inputs).some(x=>/node_modules\/(?:faye-websocket|websocket-driver|@firebase\/database)/.test(x)));
});
test('historical hash/11 files remain exact without deploy args; candidate is different and closed',()=>{
 const historical=H.historical(),candidate=D.prepare();assert.equal(historical.plan.releaseHash,H.HASH);assert.equal(Object.keys(historical.plan.files).length,11);assert.equal(historical.plan.args,undefined);assert.equal(candidate.plan.releaseHash,'ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15');assert.notEqual(candidate.plan.releaseHash,H.HASH);assert.throws(()=>require('../scripts/approved-closed-release.cjs').approved({out:path.join(tmp,'current')}),/bytes locales/);assert.equal(candidate.env.FULLHOUSE_REMOTE_STAGING_ENABLED,'0');assert.equal(candidate.env.FULLHOUSE_STAGING_TEST_UIDS,'');assert(!candidate.plan.args.some(a=>/allow-unauthenticated|compute@/.test(a)));
 const out=path.join(tmp,'historical'),copy=H.historical({out});fs.appendFileSync(path.join(out,'package-lock.json'),' ');assert.throws(()=>H.historical({out}),/changed/);assert.equal(copy.plan.releaseHash,H.HASH);
});
test('closed patch requires action, release and plan approval; exact base and controls are read, no writes or retries',async()=>{
 const r=D.prepare(),ports=memoryPorts(),ref='stagingControl/remoteV1',control={trialId:'2ff0bd5b-f0a1-4817-9f3f-68c32d755a9f',uidHashes:['a'.repeat(64),'b'.repeat(64)],enabled:false,writesEnabled:false};ports.docs.set(ref,{...control});let operators=0,executions=0,drift=false,interrupt=false;
 const opts=action=>({version:'22.23.5',env:{FULLHOUSE_AUTHORIZE_CLOSED_DEPENDENCIES:'fullhouse-staging:'+action,FULLHOUSE_APPROVED_CLOSED_DEPENDENCIES:r.plan.releaseHash,FULLHOUSE_APPROVED_CLOSED_DEPENDENCIES_PLAN:r.plan.planHash},operator:()=>{operators++;return {token:'synthetic',opts:{}};},portsFor:()=>({...ports,close:async()=>{}}),inspect:async(_token,target)=>({verified:true,...require('../scripts/approved-closed-release.cjs').PREVIOUS,revision:drift?'unexpected':require('../scripts/approved-closed-release.cjs').PREVIOUS.revision}),execute:args=>{executions++;assert.deepEqual(args,r.plan.args);if(interrupt)throw Error('uncertain');}});
 for(const patch of [{FULLHOUSE_APPROVED_CLOSED_DEPENDENCIES:'0'.repeat(64)},{FULLHOUSE_APPROVED_CLOSED_DEPENDENCIES_PLAN:'0'.repeat(64)},{FULLHOUSE_AUTHORIZE_CLOSED_DEPENDENCIES:'fullhouse-staging:verify'}])await assert.rejects(D.act('deploy',r,{...opts('deploy'),env:{...opts('deploy').env,...patch}}));assert.equal(operators,0);await assert.rejects(D.act('deploy',{...r,plan:{...r.plan,deploymentAuthorized:false}},opts('deploy')),/deploy flag disabled/);await assert.rejects(D.act('deploy',r,{...opts('deploy'),version:'24.22.1'}));await assert.rejects(D.act('deploy',r,{...opts('deploy'),env:{...opts('deploy').env,FIRESTORE_EMULATOR_HOST:'127.0.0.1:8088'}}));assert.equal(operators,0);
 drift=true;await assert.rejects(D.act('deploy',r,opts('deploy')));assert.equal(executions,0);drift=false;assert.equal((await D.act('inspect-base',r,opts('inspect-base'))).verified,true);assert.equal((await D.act('deploy',r,opts('deploy'))).premiumTrialStillBlocked,true);assert.equal(executions,1);assert.deepEqual(ports.docs.get(ref),control);await assert.rejects(D.act('verify',r,{...opts('verify'),inspect:async()=>({verified:false})}));assert.equal(executions,1);interrupt=true;await assert.rejects(D.act('deploy',r,opts('deploy')));assert.equal(executions,2);assert.deepEqual(ports.docs.get(ref),control);
 ports.docs.get(ref).enabled=true;await assert.rejects(D.act('deploy',r,opts('deploy')));assert.equal(executions,2);
});
