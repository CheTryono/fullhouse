'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {buildSync}=require('esbuild');
const root=path.join(__dirname,'..');
const args=process.argv.slice(2);
if(args.length!==2||args[0]!=='--out')throw Error('Use --out NEW_DIRECTORY.');
const out=path.resolve(args[1]);
fs.mkdirSync(out);
const billing=path.join(root,'billing');
const runtime=path.join(root,'remote');
const result=buildSync({absWorkingDir:root,entryPoints:['commercial/live/index.cjs','commercial/live/candidate.cjs'],outdir:out,bundle:true,
 platform:'node',target:'node22',packages:'external',write:false,legalComments:'none'});
for(const output of result.outputFiles){
 const name=path.basename(output.path).replace(/\.js$/,'.cjs');
 fs.writeFileSync(path.join(out,name),output.contents);
}
const lock=JSON.parse(fs.readFileSync(path.join(runtime,'package-lock.json')));
const pkg={...JSON.parse(fs.readFileSync(path.join(runtime,'package.json'))),name:'aldante-live-closed-v1'};
const sdk=JSON.parse(fs.readFileSync(path.join(billing,'package-lock.json')));
pkg.dependencies.stripe=sdk.packages[''].dependencies.stripe;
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
console.log(JSON.stringify({closed:true,secretMounts:0,files}));
