'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {build}=require('esbuild');
const root=path.join(__dirname,'..');
const args=process.argv.slice(2);
if(![2,4].includes(args.length)||args[0]!=='--out'||args.length===4&&!['--authorized-bundle','--closed-role'].includes(args[2]))
 throw Error('Use --out NEW_DIRECTORY with optional --authorized-bundle PRIVATE_JSON.');
const closedRoles={worker:'aldanteCommercialReconcileV1',publisher:'aldanteEntitlementPublisherV1',receiver:'aldanteEntitlementReceiverV1'};
const closedRole=args[2]==='--closed-role'?args[3]:undefined;
if(closedRole!==undefined&&!Object.hasOwn(closedRoles,closedRole))throw Error('Unsupported closed role.');
const bundle=args[2]==='--authorized-bundle'?require('../commercial/legal-publication.cjs').privateJSON(args[3]):null;
if(args[2]==='--authorized-bundle'&&!bundle)throw Error('Missing authorized bundle.');
if(bundle){
 const {verifyRuntimeGrant}=require('../commercial/live/individual-runtime.cjs');
 if(Object.keys(bundle).sort().join(',')!=='approval,manifest,publicKey,role,trustedKey')
  throw Error('Invalid authorized bundle fields.');
 const {createPublicKey}=require('node:crypto');
 for(const key of [bundle.publicKey,bundle.trustedKey]){
  if(typeof key!=='string'||!key.startsWith('-----BEGIN PUBLIC KEY-----')||createPublicKey(key).asymmetricKeyType!=='ed25519')
   throw Error('Expected Ed25519 public keys only.');
 }
 const approvalFields=['action','commandHash','expiresAt','id','identityHash','issuedAt','releaseHash','signature','stateHash'];
 if(Object.keys(bundle.approval??{}).sort().join(',')!==approvalFields.join(',')||
    require('../commercial/live/individual-host.cjs').keyHash(bundle.publicKey)!==bundle.manifest.transport.signingKeyHash)
  throw Error('Role approval or publication key differs.');
 verifyRuntimeGrant(bundle.manifest,bundle.role,bundle.approval,bundle.trustedKey,Date.now());
}

const out=path.resolve(args[1]);
fs.mkdirSync(out,{mode:bundle?0o700:0o777});
const billing=path.join(root,'billing');
const runtime=path.join(root,'remote');
async function main(){
const result=await build({absWorkingDir:root,entryPoints:{index:bundle?'commercial/live/individual-entry.cjs':closedRole?'commercial/live/closed-role.cjs':'commercial/live/index.cjs',candidate:'commercial/live/candidate.cjs'},outdir:out,bundle:true,
 platform:'node',target:'node22',packages:'external',write:false,legalComments:'none',define:bundle?{ALDANTE_APPROVED_ROLE:JSON.stringify(bundle)}:closedRole?{ALDANTE_CLOSED_ENTRY:JSON.stringify(closedRoles[closedRole])}:{},
 plugins:[{name:'staging-media-source-paths',setup(builder){
  builder.onResolve({filter:/^\.\/(contract|service)\.cjs$/},args=>{
   if(args.importer!==path.join(root,'remote-staging/media.cjs'))return;
   return {path:path.resolve(root,'remote',args.path)};
  });
 }}]});
for(const output of result.outputFiles){
 const name=path.basename(output.path).replace(/\.js$/,'.cjs');
 fs.writeFileSync(path.join(out,name),output.contents);
}
const lock=JSON.parse(fs.readFileSync(path.join(runtime,'package-lock.json')));
const pkg={...JSON.parse(fs.readFileSync(path.join(runtime,'package.json'))),name:'aldante-live-closed-v1'};
const sdk=JSON.parse(fs.readFileSync(path.join(billing,'package-lock.json')));
pkg.dependencies.stripe=sdk.packages[''].dependencies.stripe;
if(bundle)pkg.dependencies['google-auth-library']=lock.packages['node_modules/google-auth-library'].version;
const {overrides,...lockRoot}=pkg;
lock.name=pkg.name;
lock.packages['']={...lock.packages[''],...lockRoot};
for(const [name,record] of Object.entries(sdk.packages)){
 if(!name)continue;
 if(lock.packages[name]&&JSON.stringify(lock.packages[name])!==JSON.stringify(record))throw Error('Dependency locks differ.');
 lock.packages[name]=record;
}
for(const [name,obj] of [['package.json',pkg],['package-lock.json',lock]])fs.writeFileSync(path.join(out,name),JSON.stringify(obj,null,2)+'\n');
const files=Object.fromEntries(fs.readdirSync(out).sort().map(name=>[name,createHash('sha256').update(fs.readFileSync(path.join(out,name))).digest('hex')]));
console.log(JSON.stringify({closed:!bundle,secretMounts:0,role:bundle?.role,closedRole,files}));

}
main().catch(()=>{console.error('Construcción de Functions bloqueada.');process.exitCode=1;});
