'use strict';
// Focused, synthetic only. No emulators, browser, tokens or cloud services.
const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../scripts/approved-closed-release.cjs'),P=require('../scripts/premium-trial-plan.cjs'),O=require('../scripts/premium-trial-ops.cjs'),C=require('../scripts/premium-trial-controls.cjs'),{setup}=require('./helpers/premium-trial.cjs'),{isolatedAuthorizedModule}=require('./helpers/gcloud-closed.cjs');
const all=[];after(()=>all.forEach(x=>x.cleanup()));
const observation=patch=>({verified:true,...A.IDENTITY,checks:A.CHECKS.map(name=>({name,status:'verified'})),...patch});
async function fixture(){const x=await setup();all.push(x);return x;}
function options(x,action){const calls=[];return {calls,version:'22.23.5',env:{FULLHOUSE_AUTHORIZE_PREMIUM_TRIAL:'fullhouse-staging:'+action,FULLHOUSE_APPROVED_PREMIUM_INVENTORY:P.inventoryPlan(x.config).inventoryHash,FULLHOUSE_APPROVED_PREMIUM_PLAN:x.release.plan.planHash,FULLHOUSE_APPROVED_PREMIUM_RELEASE:action==='rollback'?A.HASH:x.release.plan.releaseHash},operator:()=>({token:'synthetic-only',opts:{}}),portsFor:()=>({...x.ports,close:async()=>{}}),inspect:async(_token,target)=>{assert.equal(target.plan.releaseHash,A.HASH);return observation();},execute:args=>{calls.push(args);return '{}';}};}
test('approved provider reconstructs exact patched code while historical evidence remains read-only',()=>{
 const x=isolatedAuthorizedModule();all.push({cleanup:()=>fs.rmSync(x.dir,{recursive:true,force:true})});fs.copyFileSync(path.resolve(__dirname,'../remote-staging/settings.json'),path.join(x.dir,'remote-staging/settings.json'));
 const provider=require(path.join(x.dir,'scripts/approved-closed-release.cjs')),r=provider.approved();assert.equal(r.plan.releaseHash,A.HASH);assert.equal(r.env.FULLHOUSE_REMOTE_STAGING_ENABLED,'0');assert.equal(r.env.FULLHOUSE_STAGING_TEST_UIDS,'');assert.equal(r.plan.historicalReadOnly,false);assert.equal(Object.keys(r.plan.files).length,11);assert(!r.plan.args.some(a=>/allow-unauthenticated|compute@/.test(a)));assert.equal(JSON.parse(fs.readFileSync(path.join(r.plan.artifact,'package-lock.json'))).packages['node_modules/websocket-driver'].version,'0.8.3');
 const h=require('../scripts/historical-closed-release.cjs').historical();assert.equal(h.plan.releaseHash,'1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af');assert.equal(h.plan.args,undefined);assert.equal(JSON.parse(fs.readFileSync(path.join(h.plan.artifact,'package-lock.json'))).packages['node_modules/websocket-driver'].version,'0.8.0');
 fs.appendFileSync(path.join(x.dir,'remote/package-lock.json'),' ');assert.throws(()=>provider.approved(),/bytes locales/);
});
test('baseline requires 00006, exact build/digest/fingerprint/endpoint and all seven unique checks',()=>{
 assert.equal(P.CLOSED,A.IDENTITY);assert.equal(A.assertBaseline(observation()).revision,'remotev1-00006-pex');
 for(const patch of [A.PREVIOUS,{revision:'unknown'},{buildId:'00000000-0000-4000-8000-000000000000'},{digest:'sha256:'+'a'.repeat(64)},{fingerprint:'a'.repeat(64)},{endpoint:'https://other.invalid/'},{verified:false},{checks:[]},{checks:Array(7).fill({name:A.CHECKS[0],status:'verified'})}])assert.throws(()=>A.assertBaseline(observation(patch)));
});
test('offline inventory pins corrected release/identity and rejects the previous inventory hash',async()=>{
 const x=await fixture(),p=P.inventoryPlan(x.config);assert.equal(p.closedReleaseHash,A.HASH);assert.equal(p.closed.revision,'remotev1-00006-pex');assert(p.controls['scripts/approved-closed-release.cjs']);const report={...x.inventory,inventoryHash:'0'.repeat(64)};assert.throws(()=>P.prepare(x.config,report,{out:path.join(x.dir,'stale')}));
});
test('inventory succeeds read-only on approved identity; historical/unknown/altered base cannot transition controls',async()=>{
 const x=await fixture(),initial=JSON.stringify([...x.ports.docs]);assert.equal((await O.act('inventory',x.config,null,options(x,'inventory'))).canStart,true);assert.equal(JSON.stringify([...x.ports.docs]),initial);
 for(const patch of [A.PREVIOUS,{revision:'unknown'},{fingerprint:'b'.repeat(64)},{digest:'sha256:'+'b'.repeat(64)},{checks:[]}]){const opts=options(x,'transition');opts.inspect=async()=>observation(patch);await assert.rejects(O.act('transition',x.config,x.release,opts));assert.equal(opts.calls.length,0);assert.equal(JSON.stringify([...x.ports.docs]),initial);}
});
test('approved preflight and independent deploy consent permit one synthetic deployment with closed controls',async()=>{
 const x=await fixture();await O.act('transition',x.config,x.release,options(x,'transition'));const opts=options(x,'deploy');opts.inspect=async(_token,target)=>{assert([A.HASH,x.release.plan.releaseHash].includes(target.plan.releaseHash));return observation();};
 const bad={...opts,env:{...opts.env,FULLHOUSE_APPROVED_PREMIUM_RELEASE:'0'.repeat(64)}};await assert.rejects(O.act('deploy',x.config,x.release,bad));assert.equal(opts.calls.length,0);await O.act('deploy',x.config,x.release,opts);assert.equal(opts.calls.length,1);assert(!opts.calls[0].some(a=>/allow-unauthenticated|compute@|set-iam-policy/.test(a)));assert.equal(x.ports.docs.get('stagingControl/remoteV1').enabled,false);assert.equal(x.ports.docs.get('stagingControl/remoteV1').writesEnabled,false);
});
test('rollback requires closed controls/revoked grant and exact patched hash; accepts new verified revision identity',async()=>{
 const x=await fixture();await O.act('transition',x.config,x.release,options(x,'transition'));const initial=JSON.stringify([...x.ports.docs]);
 const opts=options(x,'rollback');opts.inspect=async(_token,target)=>{assert([A.HASH,x.release.plan.releaseHash].includes(target.plan.releaseHash));return observation({revision:'remotev1-00008-synthetic',buildId:'synthetic-new-build',fingerprint:'c'.repeat(64),digest:'sha256:'+'c'.repeat(64)});};
 for(const hash of [require('../scripts/historical-closed-release.cjs').HASH,'0'.repeat(64)])await assert.rejects(O.act('rollback',x.config,x.release,{...opts,env:{...opts.env,FULLHOUSE_APPROVED_PREMIUM_RELEASE:hash}}));assert.equal(opts.calls.length,0);
 await C.grant(x.ports.db,x.config);await assert.rejects(O.act('rollback',x.config,x.release,opts));await C.grant(x.ports.db,x.config,true);
 x.ports.docs.get('stagingControl/remoteV1').enabled=true;await assert.rejects(O.act('rollback',x.config,x.release,opts));x.ports.docs.get('stagingControl/remoteV1').enabled=false;assert.equal(opts.calls.length,0);
 const result=await O.act('rollback',x.config,x.release,opts);assert.equal(result.releaseHash,A.HASH);assert.equal(result.revision,'remotev1-00008-synthetic');assert.equal(opts.calls.length,1);assert.deepEqual(opts.calls[0],require('../scripts/storage-trial-ops.cjs').approvedClosedRelease().plan.args);assert(!opts.calls[0].includes('--allow-unauthenticated'));
 const grantKey='billingEntitlements/'+x.config.uids[0],after=JSON.parse(JSON.stringify([...x.ports.docs])).filter(([key])=>key!==grantKey);assert.equal(JSON.stringify(after),initial);
 const verified=await O.act('verify-closed',x.config,x.release,{...options(x,'verify-closed'),inspect:opts.inspect});assert.equal(verified.releaseHash,A.HASH);assert.equal(verified.revision,'remotev1-00008-synthetic');
});
test('uncertain rollback is never retried and failed verification cannot be reported as confirmed',async()=>{
 const x=await fixture();await O.act('transition',x.config,x.release,options(x,'transition'));const initial=JSON.stringify([...x.ports.docs]),opts=options(x,'rollback');opts.inspect=async()=>observation();opts.execute=args=>{opts.calls.push(args);throw Error('synthetic interruption');};await assert.rejects(O.act('rollback',x.config,x.release,opts),/interruption/);assert.equal(opts.calls.length,1);assert.equal(JSON.stringify([...x.ports.docs]),initial);
 await assert.rejects(O.act('verify-closed',x.config,x.release,{...options(x,'verify-closed'),inspect:async()=>observation({verified:false})}));assert.equal(JSON.stringify([...x.ports.docs]),initial);
});
