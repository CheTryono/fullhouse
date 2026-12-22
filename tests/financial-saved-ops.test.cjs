'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const P=require('../scripts/financial-staging-plan.cjs');
const OPS=require('../scripts/financial-staging-ops.cjs');
const H=require('./helpers/financial.cjs');
const {memoryPorts}=require('./helpers/remote.cjs');
const {setup}=require('./helpers/financial-handoff.cjs');

const digest=x=>P.hash(P.canonical(x));
test('explicit saved CLI validates bytes, config, sources and arguments without regenerating or replacing files',async t=>{
 const out=fs.mkdtempSync(path.join(os.tmpdir(),'financial-saved-'));
 t.after(()=>fs.rmSync(out,{recursive:true,force:true}));
 const config=H.config(),r=P.prepare(config,{out}),file=path.join(out,'plan.private.json');
 const configFile=path.join(out,'config.private.json');
 fs.writeFileSync(configFile,JSON.stringify(config),{mode:0o600});
 const args=['--saved-plan',file,'--config',configFile];
 const snapshots=[file,configFile,path.join(out,'runtime.json'),...Object.keys(r.plan.files).map(n=>path.join(r.plan.artifact,n))];
 const before=snapshots.map(p=>[fs.readFileSync(p),fs.statSync(p).mtimeMs]);
 const result=await OPS.main(['--verify-saved',...args]);
 assert.equal(result.verified,true);
 assert.equal((await OPS.main([])).writes,false);
 assert.deepEqual(snapshots.map(p=>[fs.readFileSync(p),fs.statSync(p).mtimeMs]),before);
 for(const change of [
  p=>p.functions[0].args.push('--allow-unauthenticated'),p=>p.commit='0'.repeat(40),
  p=>p.sourceHashes['billing/service.cjs']='1'.repeat(64),p=>p.expiresAtMs++,
  p=>p.artifact=out,p=>p.files['index.cjs'].sha256='2'.repeat(64)
 ]){
  const p=structuredClone(r.plan);change(p);delete p.planHash;p.planHash=digest(p);
  fs.writeFileSync(file,JSON.stringify(p));await assert.rejects(OPS.main(['--verify-saved',...args]));
 }
 fs.writeFileSync(file,before[0][0]);
 fs.writeFileSync(configFile,JSON.stringify({...config,testUIDs:['wrong','different']}));
 await assert.rejects(OPS.main(['--verify-saved',...args]));fs.writeFileSync(configFile,before[1][0]);
 for(const name of ['runtime.json','functions/index.cjs']){
  const target=path.join(out,name),bytes=fs.readFileSync(target);
  fs.appendFileSync(target,'\n');
  await assert.rejects(OPS.main(['--verify-saved',...args]));
  assert.notDeepEqual(fs.readFileSync(target),bytes);
  fs.writeFileSync(target,bytes);
 }
 const extra=path.join(r.plan.artifact,'extra.txt');fs.writeFileSync(extra,'extra');
 await assert.rejects(OPS.main(['--verify-saved',...args]));fs.unlinkSync(extra);
 const target=path.join(r.plan.artifact,'index.cjs'),moved=path.join(out,'same-index.cjs');
 fs.renameSync(target,moved);fs.symlinkSync(moved,target);
 await assert.rejects(OPS.main(['--verify-saved',...args]));
 await assert.rejects(OPS.main(['--open-management']));
});
test('handoff execution requires the exact action and command before credentials and verified new accounts before committing',async t=>{
 const out=fs.mkdtempSync(path.join(os.tmpdir(),'financial-handoff-'));
 t.after(()=>fs.rmSync(out,{recursive:true,force:true}));
 const {db,docs}=memoryPorts(),{c,command}=await setup(db,docs),r=P.prepare(c,{out});
 let calls=0;
 const env={FULLHOUSE_AUTHORIZE_FINANCIAL:'fullhouse-staging:handoff',FULLHOUSE_APPROVED_FINANCIAL_PLAN:r.plan.planHash,FULLHOUSE_APPROVED_FINANCIAL_COMMAND:digest(command)};
 const opt={command,node:'22.23.5',dirty:()=>'',operator:()=>{calls++;return{token:'synthetic',opts:{}};},portsFor:()=>({db,close:async()=>{}})};
 await assert.rejects(OPS.act('handoff',r,{...opt,env:{...env,FULLHOUSE_APPROVED_FINANCIAL_COMMAND:'0'.repeat(64)}}));
 assert.equal(calls,0);
 await assert.rejects(OPS.act('handoff',r,{...opt,env,checkUsers:async()=>{throw Error('Not verified');}}));
 assert.equal(docs.has('billingTrialArchives/'+command.previousTrialId),false);
 const result=await OPS.act('handoff',r,{...opt,env,checkUsers:async(token,config)=>assert.deepEqual(config.testUIDs,c.testUIDs)});
 assert.equal(result.receiptConfirmed,true);
 assert.equal(result.currentMatchesReceipt,true);
});
test('original expiration still blocks openings while separately approved closed recovery stays available',()=>{
 const p={planHash:'a'.repeat(64),releaseHash:'b'.repeat(64),variant:'closed',createdAtMs:0,expiresAtMs:1};
 const env={FULLHOUSE_APPROVED_FINANCIAL_PLAN:p.planHash,FULLHOUSE_APPROVED_FINANCIAL_RELEASE:p.releaseHash,FULLHOUSE_AUTHORIZE_SECRET_MOUNTS:'none'};
 assert.doesNotThrow(()=>OPS.gate('deploy-user',{plan:p},{...env,FULLHOUSE_AUTHORIZE_FINANCIAL:'fullhouse-staging:deploy-user'},'22.23.5'));
 assert.throws(()=>OPS.gate('open-checkout',{plan:p},{...env,FULLHOUSE_AUTHORIZE_FINANCIAL:'fullhouse-staging:open-checkout'},'22.23.5'));
});
