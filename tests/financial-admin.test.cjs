'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const A=require('../scripts/financial-staging-admin.cjs'),P=require('../scripts/financial-staging-plan.cjs'),R=require('../scripts/inspect-financial-staging-release.cjs'),C=require('../scripts/financial-staging-controls.cjs'),{fixture}=require('./helpers/financial-admin.cjs');
const dataRoot='privateBeta/control';
test('new admin tool binds exact PR68 inspector, original config/plan and distinct write scope; old readback hash cannot authorize it',async()=>{
 const f=fixture();try{const ctx=f.load(),current=P.sourceHashes(),old={...current};delete old['scripts/financial-staging-admin.cjs'];const readonly=R.sourceBinding(ctx.r.plan,old);assert.notEqual(ctx.binding.toolHash,readonly.toolHash);assert.equal(ctx.r.plan.configHash,P.hash(P.canonical(ctx.r.privateConfig)));assert.throws(()=>A.context(f.planFile,f.configFile));
 for(const key of ['billing/service.cjs','scripts/financial-staging-ops.cjs','scripts/financial-staging-observe.cjs','scripts/inspect-financial-staging-release.cjs'])assert.throws(()=>A.binding(ctx.r.plan,{...current,[key]:'0'.repeat(64)}));assert.throws(()=>A.binding(ctx.r.plan,{...current,'scripts/extra.cjs':'0'.repeat(64)}));
 const idle=JSON.parse(execFileSync(process.execPath,['scripts/financial-staging-admin.cjs'],{encoding:'utf8'}));assert.equal(idle.mode,'PLAN_ONLY_NO_NETWORK');assert.equal(idle.transitionsExecuted,false);
 await assert.rejects(f.perform('inspect',null,{env:{ALDANTE_AUTHORIZE_FINANCIAL_READBACK:'fullhouse-staging',ALDANTE_APPROVED_FINANCIAL_READBACK:readonly.toolHash}}));assert.equal(f.operatorCalls.length,0);
 }finally{f.close();}
});
test('inspect is coherent and read-only; a new command discloses management, webhook and two-account access before any opening',async()=>{
 const f=fixture();try{const inspected=await f.perform('inspect');assert.equal(inspected.writes,false);assert(inspected.snapshot.financialScope);assert(inspected.snapshot.data.membersValid);assert.equal(inspected.snapshot.data.admitted,6);assert.equal(f.writes.length,0);assert.equal(f.inspectionCalls.length,0);
 const c=await f.command('open-management');assert(c.e.effect.includes('webhook'));assert(c.e.effect.includes('FIN-1/FIN-2'));assert(c.e.effect.includes('Checkout queda cerrado'));assert.equal(c.e.command.expectedStateHash,c.e.snapshot.financialHash);assert.notEqual(c.e.snapshot.stateHash,'d97ab5f61a18302032765d3c34f6dfa0c3b9bca081cb7089ab20f5890f2a064e');
 }finally{f.close();}
});
test('management then separately approved Checkout each re-inspect both 7/7 chains; only original control/access/receipt writes occur',async()=>{
 const f=fixture();try{const before=[fs.readFileSync(f.planFile,'utf8'),fs.readFileSync(f.configFile,'utf8')],protectedBefore=JSON.stringify(C.protectedPaths(f.cfg).map(k=>[k,f.docs.get(k)])),dataBefore=JSON.stringify(f.docs.get(dataRoot));
 const m=await f.command('open-management'),mr=await f.perform('execute',m);assert.equal(mr.verified,true,JSON.stringify(mr));assert.equal(mr.newTransitionExecuted,true);assert.deepEqual(mr.servicesReinspected,['billingV1','billingWebhookV1']);assert.equal(f.docs.get(C.ROOT).checkoutEnabled,false);assert.equal(f.docs.get(C.ROOT).webhookEnabled,true);for(const u of f.cfg.testUIDs)assert.equal(f.docs.get('billingAccess/'+u).enabled,true);
 const checkout=await f.command('open-checkout'),cr=await f.perform('execute',checkout);assert.equal(cr.verified,true,JSON.stringify(cr));assert.equal(f.docs.get(C.ROOT).checkoutEnabled,true);assert.deepEqual(f.inspectionCalls,['billingV1','billingWebhookV1','billingV1','billingWebhookV1']);assert.equal(f.writes.length,8);assert(f.writes.every(k=>[C.ROOT,...f.cfg.testUIDs.map(u=>'billingAccess/'+u)].includes(k)||k.startsWith('billingAdminOperations/')));assert(f.txOptions.filter(o=>o.maxAttempts).every(o=>o.maxAttempts===1));
 assert.equal(JSON.stringify(f.docs.get(dataRoot)),dataBefore);assert.equal(JSON.stringify(C.protectedPaths(f.cfg).map(k=>[k,f.docs.get(k)])),protectedBefore);assert.equal(fs.readFileSync(f.planFile,'utf8'),before[0]);assert.equal(fs.readFileSync(f.configFile,'utf8'),before[1]);assert(!JSON.stringify(cr).includes(f.cfg.testUIDs[0]));
 }finally{f.close();}
});
test('missing/mismatched per-operation consent, state, command or tool and changed plan/config fail before access',async()=>{
 const f=fixture();try{const m=await f.command('open-management'),env=f.auth('execute',m.e);for(const patch of [{env:{}},{env:{...env,ALDANTE_AUTHORIZE_FINANCIAL_ADMIN:'fullhouse-staging:open-checkout'}},{env:{...env,ALDANTE_APPROVED_FINANCIAL_ADMIN_TOOL:'0'.repeat(64)}},{env:{...env,ALDANTE_APPROVED_FINANCIAL_ADMIN_STATE:'0'.repeat(64)}},{env:{...env,ALDANTE_APPROVED_FINANCIAL_ADMIN_COMMAND:'0'.repeat(64)}},{env:{...env,GOOGLE_APPLICATION_CREDENTIALS:'do-not-read'}},{node:'24.22.1'},{dirty:()=> 'modified'}])await assert.rejects(f.perform('execute',m,patch));assert.equal(f.operatorCalls.length,0);assert.equal(f.writes.length,0);
 const original=fs.readFileSync(f.planFile);const p=JSON.parse(original);p.expiresAtMs++;fs.writeFileSync(f.planFile,JSON.stringify(p));await assert.rejects(f.perform('execute',m,{env}));fs.writeFileSync(f.planFile,original);
 const c=JSON.parse(fs.readFileSync(f.configFile));c.testUIDs[0]='other';fs.writeFileSync(f.configFile,JSON.stringify(c));await assert.rejects(f.perform('execute',m,{env}));assert.equal(f.operatorCalls.length,0);
 }finally{f.close();}
});
test('fresh data/financial/protected state is required; legitimate saves invalidate the old snapshot without resets',async()=>{
 for(const mutate of [f=>f.docs.get(dataRoot).usage.reservedBytes++,f=>f.docs.get(C.ROOT).webhookEnabled=true,f=>f.docs.get(C.protectedPaths(f.cfg)[0]).syntheticProtectedValue++,f=>f.docs.get('privateBetaMembers/'+f.cfg.testUIDs[0]).synthetic=false]){const f=fixture();try{const m=await f.command('open-management');mutate(f);const r=await f.perform('execute',m);assert.equal(r.verified,false);assert.equal(r.writeAttempted,false);assert.equal(f.writes.length,0);assert.equal(f.inspectionCalls.length,0);}finally{f.close();}}
 const f=fixture();try{const m=await f.command('open-management');f.docs.get(dataRoot).usage.reservedBytes++;const updated=await f.command('open-management',m.e.command.operationId);assert.notEqual(updated.e.snapshot.stateHash,m.e.snapshot.stateHash);assert.notEqual(updated.e.commandHash,m.e.commandHash);assert.equal((await f.perform('execute',updated)).verified,true);}finally{f.close();}
});
test('an incomplete, crossed or changed second function prevents writes; metadata is not borrowed from the earlier real inspection',async()=>{
 for(const variant of ['blocked','six','wrong-name']){const f=fixture();try{const m=await f.command('open-management');f.inspectHook(async name=>name==='billingWebhookV1'?{function:variant==='wrong-name'?'billingV1':name,verified:true,checks:['function-build','runtime-secrets','single-ready-revision','run-capacity-env','source-bytes','image-provenance','transport-invoker'].slice(variant==='six'?1:0).map((n,i)=>({name:n,status:variant==='blocked'&&i===3?'blocked':'verified'}))}:null);const r=await f.perform('execute',m);assert.equal(r.verified,false);assert.equal(r.writeAttempted,false);assert.equal(f.writes.length,0);assert.deepEqual(f.inspectionCalls,['billingV1','billingWebhookV1']);}finally{f.close();}}
});
test('state, window and inspection freshness are rechecked at transaction time, not merely before the network reads',async()=>{
 for(const change of ['data','protected','expire','stale']){const f=fixture();try{const m=await f.command('open-management');f.inspectHook(async name=>{if(name==='billingWebhookV1'){if(change==='data')f.docs.get(dataRoot).usage.reservedBytes++;if(change==='protected')f.docs.get(C.protectedPaths(f.cfg)[0]).syntheticProtectedValue++;if(change==='expire')f.setTime(f.plan.expiresAtMs);if(change==='stale')f.setTime(f.clock()+120001);}return null;});const r=await f.perform('execute',m);assert.equal(r.verified,false);assert.equal(r.writeAttempted,false);assert.equal(f.writes.length,0);}finally{f.close();}}
});
test('open-checkout retains data, synthetic memberships, closed admissions and original legal validation',async()=>{
 for(const change of ['paused','admissions','external','member','legal']){const f=fixture({legal:change!=='legal'});try{const m=await f.command('open-management');assert.equal((await f.perform('execute',m)).verified,true);if(change==='paused')f.docs.get(dataRoot).writesEnabled=false;if(change==='admissions')f.docs.get(dataRoot).admissionsEnabled=true;if(change==='external')f.docs.get(dataRoot).externalUsersAuthorized=true;if(change==='member')f.docs.get('privateBetaMembers/'+f.cfg.testUIDs[1]).synthetic=false;
  if(change==='legal'){const c=await f.command('open-checkout'),r=await f.perform('execute',c);assert.equal(r.verified,false);assert.equal(f.writes.length,4);}else await assert.rejects(f.command('open-checkout'));assert.equal(f.docs.get(C.ROOT).checkoutEnabled,false);
 }finally{f.close();}}
});
test('after expiry openings are rejected but pause/close remain separately authorized, monotonic and receipt-backed',async()=>{
 const f=fixture({expired:true});try{for(const action of ['open-management','open-checkout'])await assert.rejects(f.command(action));await assert.rejects(f.command('pause'));Object.assign(f.docs.get(C.ROOT),{enabled:true,managementEnabled:true,webhookEnabled:true,checkoutEnabled:true});for(const u of f.cfg.testUIDs)f.docs.get('billingAccess/'+u).enabled=true;
 const pause=await f.command('pause'),pr=await f.perform('execute',pause);assert.equal(pr.verified,true,JSON.stringify(pr));assert.equal(f.docs.get(C.ROOT).checkoutEnabled,false);assert.equal(f.docs.get(C.ROOT).managementEnabled,true);assert.equal(f.docs.get(C.ROOT).webhookEnabled,true);
 const close=await f.command('close'),cr=await f.perform('execute',close);assert.equal(cr.verified,true);assert.deepEqual(f.inspectionCalls,[]);assert.equal(f.docs.get(C.ROOT).enabled,false);assert.equal(f.docs.get(C.ROOT).webhookEnabled,false);assert(f.cfg.testUIDs.every(u=>f.docs.get('billingAccess/'+u).enabled===false));assert.equal((await f.perform('receipt',close)).receiptConfirmed,true);
 }finally{f.close();}
});
test('lost acknowledgement is not retried; the same receipt can be read and duplicated without writes or new identities',async()=>{
 const f=fixture();try{const m=await f.command('open-management');f.loseAck();const r=await f.perform('execute',m);assert.equal(r.verified,false);assert.equal(r.writeAttempted,true);assert.equal(r.writes,null);assert.equal(r.requiresReceiptInspection,true);assert.equal(f.writes.length,4);const receipt=await f.perform('receipt',m);assert.equal(receipt.receiptConfirmed,true);assert.equal(receipt.currentMatchesReceipt,true);assert.equal(receipt.writes,false);assert.equal(receipt.toolProvenanceInReceipt,false);const duplicate=await f.perform('execute',m);assert.equal(duplicate.writes,false);assert.equal(duplicate.newTransitionExecuted,false);assert.equal(f.writes.length,4);
 const close=await f.command('close');assert.equal((await f.perform('execute',close)).verified,true);const earlier=await f.perform('receipt',m);assert.equal(earlier.receiptConfirmed,true);assert.equal(earlier.currentMatchesReceipt,false);assert.equal(earlier.verified,false);assert.equal(f.writes.length,8);
 }finally{f.close();}
});
test('receipt races are read idempotently; foreign receipts and post-write changes never masquerade as current confirmation',async()=>{
 const f=fixture();try{const m=await f.command('open-management');f.beforeGuard(()=>C.transition(f.db,f.cfg,m.e.command));const r=await f.perform('execute',m);assert.equal(r.receiptConfirmed,true);assert.equal(r.writes,false);assert.equal(r.newTransitionExecuted,false);assert.equal(f.writes.length,4);
 }finally{f.close();}
 const g=fixture();try{const m=await g.command('open-management');g.docs.set('billingAdminOperations/'+m.e.command.operationId,{version:1,fingerprint:'wrong',result:{}});const r=await g.perform('execute',m);assert.equal(r.verified,false);assert.equal(r.writeAttempted,false);assert.equal(g.writes.length,0);}finally{g.close();}
 const h=fixture();try{const m=await h.command('open-management');h.afterCommit(()=>{h.docs.get(dataRoot).usage.reservedBytes++;});const r=await h.perform('execute',m);assert.equal(r.receiptConfirmed,true);assert.equal(r.dataSnapshotUnchanged,false);assert.equal(r.verified,false);assert.equal(h.writes.length,4);}finally{h.close();}
});
test('expiry before execution denies access; missing receipts stay uncertain and read-only after expiry',async()=>{
 const f=fixture();try{const m=await f.command('open-management');f.setTime(f.plan.expiresAtMs);await assert.rejects(f.perform('execute',m));assert.equal(f.operatorCalls.length,0);const r=await f.perform('receipt',m);assert.equal(r.status,'financial-admin-receipt-not-found');assert.equal(r.receiptConfirmed,false);assert.equal(r.verified,false);assert.equal(r.writes,false);assert.equal(f.writes.length,0);assert.equal(f.inspectionCalls.length,0);
 }finally{f.close();}
});
test('local provenance changes during inspection stop before writes, including unchanged JSON with different file bytes',async()=>{
 for(const kind of ['file','tool']){const f=fixture();try{const m=await f.command('open-management');let altered=false;f.inspectHook(async name=>{if(name==='billingV1'){if(kind==='file')fs.appendFileSync(f.configFile,'\n');else altered=true;}return null;});const base=f.option.load,load=(...a)=>{const ctx=base(...a);return altered?{...ctx,binding:{...ctx.binding,toolHash:'0'.repeat(64)}}:ctx;};const r=await f.perform('execute',m,{load});assert.equal(r.verified,false);assert.equal(r.writeAttempted,false);assert.equal(f.writes.length,0);
 }finally{f.close();}}
});
test('transaction guard denies historical/user-data writes and incomplete commits without changing stored documents',async()=>{
 for(const target of ['protected','user','incomplete']){const f=fixture();try{const m=await f.command('close'),ctx=f.load(),before=JSON.stringify([...f.docs]),attempt={writeAttempted:false},guard=A.guardedDatabase(f.db,ctx,m.e,{clock:f.clock,recheck:()=>{},evidence:[],attempt});await assert.rejects(guard.runTransaction(async tx=>{const key=target==='protected'?C.protectedPaths(f.cfg)[0]:target==='user'?'users/'+f.cfg.testUIDs[0]+'/storage/head':C.ROOT;tx.set(guard.doc(key),{forbidden:true});}));assert.equal(JSON.stringify([...f.docs]),before);assert.equal(f.txOptions.filter(o=>o.maxAttempts===1).length,1);
 }finally{f.close();}}
});
test('an aborted transition is not retried, and contradictory receipt flags remain blocked',async()=>{
 const f=fixture();try{const m=await f.command('open-management');let calls=0;f.beforeGuard(()=>{calls++;throw Object.assign(Error('Synthetic aborted transaction'),{code:10});});const r=await f.perform('execute',m);assert.equal(r.verified,false);assert.equal(r.noAutomaticRetry,true);assert.equal(calls,1);assert.equal(f.writes.length,0);assert.equal(f.txOptions.filter(o=>o.maxAttempts===1).length,1);
 }finally{f.close();}
 const g=fixture();try{const m=await g.command('open-management');assert.equal((await g.perform('execute',m)).verified,true);g.docs.get('billingAdminOperations/'+m.e.command.operationId).result.webhookEnabled=false;const r=await g.perform('receipt',m);assert.equal(r.verified,false);assert.equal(r.writeAttempted,false);assert.equal(g.writes.length,4);
 }finally{g.close();}
});
