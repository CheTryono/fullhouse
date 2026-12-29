'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {generateKeyPairSync,sign,createHash}=require('node:crypto');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {approvalBytes}=require('../commercial/live/approval.cjs');
const {prepare,context,probe,execute,iamReview,artifacts,main}=require('../scripts/aldante-protection.cjs');

const data='aldante-data',finance='aldante-finance';
const db=p=>({name:'projects/'+p+'/databases/(default)',locationId:'us-central1',type:'FIRESTORE_NATIVE',
 databaseEdition:'STANDARD',deleteProtectionState:'DELETE_PROTECTION_ENABLED',uid:p===data?
 '2ba7c955-fdb8-4090-b2fa-261f4b7d7130':'9c284e79-d90f-47a5-ab16-d172827a5448'});
const proof={sha:'a'.repeat(64),json:name=>name.endsWith('-database.json')?db(name.replace('-database.json','')):
 name.endsWith('-default-build.json')?{serviceAccountEmail:'synthetic@example.iam.gserviceaccount.com'}:[]};

async function fixture(group='rules-finance'){
 const project=group==='rules-data'?data:finance;
 const name='projects/'+project+'/rulesets/new',source=artifacts();
 let release=null,indexes=[],accounts={},now=1000,fail;
 const records=new Map(),writes=[];
 const ports={
  project:async p=>({projectId:p,lifecycleState:'ACTIVE',projectNumber:p===data?'540357680294':'159565677119'}),
  database:async p=>db(p),release:async()=>release,ruleset:async()=>({name,source}),indexes:async()=>indexes,
  builder:async p=>accounts[p]??null,
  async createRuleset(){writes.push('ruleset');if(fail==='ruleset')throw Object.assign(Error('private'),{code:'write-uncertain'});return {name};},
  async publish(step){
   writes.push('release');release={name:'projects/'+step.project+'/releases/cloud.firestore',rulesetName:name,updateTime:'now'};
  },
  async createIndex(step){
   writes.push('index');
   indexes=[{...step.body,name:step.parent+'/indexes/a',state:'CREATING'}];
  },
  async createBuilder(step){
   writes.push('builder');accounts[step.project]={email:'aldante-builder@'+step.project+'.iam.gserviceaccount.com',
    displayName:'Aldante commercial builder',uniqueId:'12345678901234'};
  }
 };
 const expected=prepare(group,proof,await probe(group,ports));
 const keys=generateKeyPairSync('ed25519');
 const approval={...context(expected,expected),id:'a'.repeat(32),issuedAt:900,expiresAt:3000};
 approval.signature=sign(null,approvalBytes(approval),keys.privateKey).toString('base64');
 const journal={
  read:step=>records.get(step.id),
  reserve:step=>{assert(!records.has(step.id));records.set(step.id,{});},
  pinOperation:(step,value)=>{records.get(step.id).operation=value;},
  confirm:(step,value)=>{records.get(step.id).confirmed=value;}
 };
 return {ports,expected,writes,fail:value=>{fail=value;},ready:()=>{indexes[0].state='READY';},
  time:value=>{now=value;},run:options=>execute(expected,expected,{mode:'apply',approval,
   trustedKey:keys.publicKey.export({format:'pem',type:'spki'}),ports,journal,clock:()=>now,sleep:async()=>{},...options})};
}
test('Finance builds an additive index once and status verifies it after approval expiry',async()=>{
 const f=await fixture();
 assert.deepEqual(f.expected.steps.map(step=>step.kind),['ruleset','release','index']);
 assert.equal((await f.run()).status,'protection-pending');
 assert.equal((await f.run()).status,'protection-pending');
 f.ready();f.time(5000);
 assert.equal((await f.run({mode:'status'})).status,'protection-verified');
 await assert.rejects(f.run(),/approval-expired/);
 assert.deepEqual(f.writes,['ruleset','release','index']);
});
test('lost ruleset reply fences mutation and Data does not propose an index',async()=>{
 const f=await fixture('rules-data');
 assert.deepEqual(f.expected.steps.map(step=>step.kind),['ruleset','release']);
 f.fail('ruleset');
 await assert.rejects(f.run(),error=>error.code==='write-uncertain'&&!JSON.stringify(error).includes('private'));
 await assert.rejects(f.run(),/ruleset-identity-unconfirmed/);
 assert.deepEqual(f.writes,['ruleset']);
});
test('wrong database UID, changed active release and permission denial stop before mutation',async()=>{
 const f=await fixture('rules-data');
 f.ports.database=async p=>({...db(p),uid:'foreign'});
 await assert.rejects(f.run(),/scope-mismatch/);
 f.ports.database=async p=>db(p);
 f.ports.release=async()=>{throw Object.assign(Error('private response'),{code:'permission-denied'});};
 await assert.rejects(f.run(),/permission-denied/);
 const name='projects/aldante-data/rulesets/third-party';
 f.ports.release=async()=>({name:'projects/aldante-data/releases/cloud.firestore',rulesetName:name,updateTime:'different'});
 f.ports.ruleset=async()=>({name,source:artifacts()});
 await assert.rejects(f.run(),/state-drift/);
 assert.equal(f.writes.length,0);
});
test('builders confirm unique identities without repositories or role grants',async()=>{
 const f=await fixture('builders');
 assert.equal((await f.run()).status,'protection-verified');
 assert.equal((await f.run({mode:'status'})).confirmed,2);
 assert.deepEqual(f.writes,['builder','builder']);
});
test('IAM review emits exact additive candidate and leaves unrelated policy private',()=>{
 const record={resource:'projects/aldante-data',policy:{etag:'snapshot',bindings:[
  {role:'roles/viewer',members:['user:private@example.test']}
 ]}};
 const review=iamReview('finance-user-auth',record,'b'.repeat(64));
 assert.deepEqual(review.permissions,['firebaseauth.users.get']);
 assert.equal(review.delta.length,1);
 assert.equal(review.effectiveAccess,'unverified');
 assert(!JSON.stringify(review).includes('private@example.test'));
 assert.throws(()=>iamReview('finance-user-auth',{...record,resource:'projects/aldante-finance'},'b'.repeat(64)),/iam-proposal-unverified/);
});

test('a changed plan fails before any provider interaction',async()=>{
 const f=await fixture();
 const changed={...f.expected,steps:f.expected.steps.slice(1)};
 assert.throws(()=>context(changed,f.expected),/scope-mismatch/);
 await assert.rejects(execute(changed,f.expected,{mode:'status',ports:{}}),/scope-mismatch/);
 assert.equal(f.writes.length,0);
});

test('IAM does not widen an existing conditional match',()=>{
 const policy={resource:'projects/aldante-data',policy:{etag:'snapshot',bindings:[
  {role:'projects/aldante-data/roles/aldanteReadAuth',
   members:['serviceAccount:aldante-user@aldante-finance.iam.gserviceaccount.com'],condition:{expression:'false'}}
 ]}};
 const result=iamReview('finance-user-auth',policy,'a'.repeat(64));
 assert.equal(result.conditionalMatch,true);
 assert.deepEqual(result.delta,[]);
});

function evidenceTree(t){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aldante-protection-fixture-'));
 t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
 const dir=path.join(temp,'evidence');
 fs.mkdirSync(dir,{mode:0o700});
 const write=(file,value)=>{
  fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
  fs.writeFileSync(file,value,{mode:0o600});
 };
 const hash=value=>createHash('sha256').update(value).digest('hex');
 const entries=[];
 const put=(name,bytes)=>{
  write(path.join(dir,name),bytes);
  entries.push(hash(bytes)+'  ./'+name);
 };
 for(const p of [data,finance]){
  for(const suffix of ['database','default-build','accounts','artifacts','indexes']){
   const name=p+'-'+suffix+'.json';
   put(name,JSON.stringify(proof.json(name)));
  }
 }
 put('data-bucket.json','{}');
 put('data-bucket-iam.json','{}');
 put('data-storage-identity.json','{}');
 put('launch.json','[]');
 put('launch.log','');
 for(const group of ['data','finance']){
  put('artifacts/'+group+'/firestore.rules',artifacts().files[0].content);
  const index=group==='data'?'data/firestore.indexes.json':'firestore.indexes.json';
  put('artifacts/'+group+'/firestore.indexes.json',
   fs.readFileSync(path.join(__dirname,'../commercial/live',index)));
 }
 const sums=(lines=entries)=>{
  const bytes=lines.join('\n')+'\n';
  write(path.join(dir,'SHA256SUMS'),bytes);
  return hash(bytes);
 };
 return {temp,dir,entries,write,hash,sums,inventorySha:sums()};
}

test('nested genuine-layout evidence works for inventory, prepare and review of all three groups',async t=>{
 const tree=evidenceTree(t),{dir,temp,inventorySha}=tree;
 const original=fs.readFileSync(path.join(dir,'SHA256SUMS'));
 for(const group of ['rules-data','rules-finance','builders']){
  const f=await fixture(group);
  const observation=path.join(temp,group+'.observed.json'),plan=path.join(temp,group+'.plan.json');
  await main(['inventory',group,observation],{ports:f.ports,inventorySha});
  const before=fs.readFileSync(observation);
  await assert.rejects(main(['inventory',group,observation],{ports:f.ports,inventorySha}),/output-exists/);
  assert.deepEqual(fs.readFileSync(observation),before);
  const prepared=await main(['prepare',group,dir,observation,plan],{inventorySha});
  const reviewed=await main(['review',group,dir,observation,plan],{inventorySha});
  assert.equal(reviewed.scope.releaseHash,prepared.planHash);
  assert.deepEqual(reviewed.steps,f.expected.steps);
  await assert.rejects(main(['prepare',group,dir,observation,plan],{inventorySha}),/output-exists/);
  assert.equal(f.writes.length,0);
 }
 assert.deepEqual(fs.readFileSync(path.join(dir,'SHA256SUMS')),original);
 assert(!fs.readdirSync(temp).some(name=>name.startsWith('.aldante-output-')));
});

test('inventory failures publish no partial file and can resume at the same destination',async t=>{
 const {temp,inventorySha}=evidenceTree(t);
 const group='rules-data',f=await fixture(group),output=path.join(temp,'observed.json');
 const release=f.ports.release;
 f.ports.release=async()=>{throw Error('query unavailable');};
 await assert.rejects(main(['inventory',group,output],{ports:f.ports,inventorySha}));
 assert(!fs.existsSync(output));
 f.ports.release=release;
 await main(['inventory',group,output],{ports:f.ports,inventorySha});
 assert.equal(JSON.parse(fs.readFileSync(output)).uid,db(data).uid);
});

test('tampered bytes or checksums cannot create or review a plan',async t=>{
 const tree=evidenceTree(t),{temp,dir,inventorySha}=tree;
 const group='rules-data',f=await fixture(group);
 const observation=path.join(temp,'observed.json'),plan=path.join(temp,'plan.json');
 await main(['inventory',group,observation],{ports:f.ports,inventorySha});
 await main(['prepare',group,dir,observation,plan],{inventorySha});
 const artifact=path.join(dir,'artifacts/data/firestore.rules');
 fs.appendFileSync(artifact,'\n');
 await assert.rejects(main(['review',group,dir,observation,plan],{inventorySha}),/evidence-unverified/);
 const next=path.join(temp,'next.json');
 await assert.rejects(main(['prepare',group,dir,observation,next],{inventorySha}),/evidence-unverified/);
 assert(!fs.existsSync(next));
 tree.write(artifact,artifacts().files[0].content);
 const misreported=tree.sums(tree.entries.map(line=>line.endsWith('/data/firestore.rules')?'f'.repeat(64)+line.slice(64):line));
 await assert.rejects(main(['review',group,dir,observation,plan],{inventorySha}),/evidence-unverified/);
 await assert.rejects(main(['review',group,dir,observation,plan],{inventorySha:misreported}),/evidence-unverified/);
});

test('rejects escapes, noncanonical paths, duplicate aliases and links despite matching checksums',async t=>{
 const tree=evidenceTree(t),{temp,dir,entries,hash}=tree;
 const group='rules-data',f=await fixture(group);
 const observation=path.join(temp,'observed.json'),plan=path.join(temp,'plan.json');
 await main(['inventory',group,observation],{ports:f.ports});
 const bytes='{}';
 const outside=path.join(temp,'outside.json');
 tree.write(outside,bytes);
 for(const name of ['../outside.json','artifacts/data/../../../outside.json',outside,
  'artifacts/./data/firestore.rules','artifacts//data/firestore.rules',
  'artifacts\\data\\firestore.rules','././launch.json','foreign/subdir.json','launch.json']){
  const inventorySha=tree.sums([...entries,hash(bytes)+'  '+name]);
  await assert.rejects(main(['prepare',group,dir,observation,plan],{inventorySha}),/evidence-unverified/,name);
  assert(!fs.existsSync(plan));
 }
 const inventorySha=tree.sums();
 const actual=path.join(dir,'artifacts/data'),replaced=path.join(temp,'moved-data');
 fs.renameSync(actual,replaced);
 fs.symlinkSync(replaced,actual);
 await assert.rejects(main(['prepare',group,dir,observation,plan],{inventorySha}),/evidence-unverified/);
 fs.unlinkSync(actual);
 fs.renameSync(replaced,actual);
 const leaf=path.join(actual,'firestore.rules'),copy=path.join(temp,'copy.rules');
 fs.renameSync(leaf,copy);
 fs.symlinkSync(copy,leaf);
 await assert.rejects(main(['prepare',group,dir,observation,plan],{inventorySha}),/evidence-unverified/);
 assert(!fs.existsSync(plan));
});
