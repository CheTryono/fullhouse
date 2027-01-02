'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');

const files=['candidate.cjs','index.cjs','package-lock.json','package.json'];
const closedRoles={worker:'aldanteCommercialReconcileV1',publisher:'aldanteEntitlementPublisherV1',receiver:'aldanteEntitlementReceiverV1'};
const defaultEntries=['aldanteBillingLiveV1','aldanteBillingLiveWebhookV1','aldantePlannerStorageV1'];
const secretShapes=/-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\b(?:[sr]k_(?:live|test)_|whsec_|re_)[A-Za-z0-9_]{16,}\b|\bya29\.[A-Za-z0-9_-]{16,}|["']type["']\s*:\s*["']service_account["']/;

const grantShapes=/ALDANTE_APPROVED_ROLE|["']signature["']\s*:\s*["'][A-Za-z0-9+/]{86}==["']/;

async function check([directory,reportFile,role,...rest]){
 assert(directory&&reportFile&&!rest.length);
 const root=path.resolve(directory);
 const report=JSON.parse(fs.readFileSync(reportFile,'utf8'));
 assert.equal(report.closed,true);
 assert.equal(report.secretMounts,0);
 assert.equal(report.role,undefined);
 assert.equal(report.closedRole,role);
 assert(role===undefined||Object.hasOwn(closedRoles,role));
 const entryPoints=role?[closedRoles[role]]:defaultEntries;
 assert.deepEqual(fs.readdirSync(root).sort(),files);
 assert.deepEqual(Object.keys(report.files).sort(),files);
 for(const name of files){
  const file=path.join(root,name);
  assert(fs.lstatSync(file).isFile());
  const bytes=fs.readFileSync(file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),report.files[name]);
  const text=bytes.toString('utf8');
  assert(!secretShapes.test(text));
  assert(!grantShapes.test(text));
 }
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
 assert.equal(pkg.main,'index.cjs');
 assert.equal(pkg.engines.node,'22');
 // This process must perform the smoke test entirely in memory.
 const offline=()=>{throw Error('Outbound network disabled');};
 globalThis.fetch=offline;
 require('node:net').Socket.prototype.connect=offline;
 const handlers=require(path.join(root,'index.cjs'));
 assert.deepEqual(Object.keys(handlers).sort(),entryPoints);
 for(const fn of Object.values(handlers)){
  const endpoint=fn.__endpoint;
  assert.equal(endpoint.platform,'gcfv2');
  assert.deepEqual(endpoint.region,['us-central1']);
  assert.deepEqual(endpoint.httpsTrigger.invoker,['private']);
  assert.deepEqual(endpoint.secretEnvironmentVariables??[],[]);
  let status,reply;
  await fn({method:'POST'},{set(){},status(code){status=code;return this;},json(body){reply=body;}});
  assert.equal(status,503);
  assert.deepEqual(reply,{error:'LIVE_CLOSED'});
 }
 return {status:'closed-package-verified',entryPoints,secretMounts:0,files:report.files};
}

check(process.argv.slice(2)).then(result=>console.log(JSON.stringify(result)),()=>{
 console.error('La comprobación local del paquete cerrado se detuvo.');
 process.exitCode=1;
});
