'use strict';
// Immutable evidence, not a deploy/rollback recipe. Never installs its old lock.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const ROOT=path.resolve(__dirname,'..'),HASH='1e930e8ac0ef2ea68ce707abc013e07e4f31d53532370b0e72a3958195dfd1af',DIR=path.join(ROOT,'security/closed-1e930e8a'),OUT=path.join(ROOT,'dist-remote-gcloud-closed-historical');
const sha=x=>createHash('sha256').update(x).digest('hex');
function read(file){const s=fs.lstatSync(file);if(!s.isFile()||s.isSymbolicLink())throw Error('Historical source is not regular.');return fs.readFileSync(file);}
function historical({out=OUT,dir=DIR}={}){
 const m=JSON.parse(read(path.join(dir,'manifest.json'))),g=require('./remote-staging-gcloud.cjs'),sources=require('./build-remote-staging.cjs').sources,allowed=g.expectedFiles();g.closed(undefined,undefined,{});
 const envBytes=Buffer.from(JSON.stringify(m.env,null,2)+'\n');
 if(m.role!=='historical-read-only-never-deploy'||m.releaseHash!==HASH||JSON.stringify(m.env)!==JSON.stringify(g.ENV)||Object.keys(m.hashes).sort().join()!==[...allowed].sort().join()||sha(read(path.join(ROOT,'scripts/remote-staging-gcloud.cjs')))!==m.recipe.control||sha(JSON.stringify({hashes:m.hashes,env:sha(envBytes),...m.recipe}))!==HASH)throw Error('Historical recipe changed; never replace its expected hash.');
 const bytes=Object.fromEntries(Object.entries(sources).map(([name,source])=>[name,read(name==='package-lock.json'?path.join(dir,'package-lock.snapshot.json'):name==='media.cjs'?path.join(dir,'media.snapshot.cjs'):path.join(ROOT,source))]));
 bytes['build.json']=read(path.join(dir,'build.snapshot.json'));bytes['.gcloudignore']=Buffer.from('*\n!.\n'+allowed.map(x=>'!'+x).join('\n')+'\n');
 for(const [name,b]of Object.entries(bytes))if(sha(b)!==m.hashes[name])throw Error('Historical file mismatch: '+name);
 const manifest=JSON.parse(bytes['build.json']);for(const [name,hash]of Object.entries(manifest.files))if(sha(bytes[name])!==hash)throw Error('Historical manifest mismatch.');for(const [name,hash]of Object.entries(manifest.configuration))if(sha(read(path.join(ROOT,name)))!==hash)throw Error('Historical configuration changed.');
 if(fs.existsSync(out)&&(!fs.lstatSync(out).isDirectory()||fs.lstatSync(out).isSymbolicLink()||fs.readdirSync(out).some(n=>!allowed.includes(n))))throw Error('Historical artifact contains foreign files.');fs.mkdirSync(out,{recursive:true});
 for(const [name,b]of Object.entries(bytes)){const file=path.join(out,name);if(fs.existsSync(file)){if(!read(file).equals(b))throw Error('Historical artifact changed; preserve it.');}else fs.writeFileSync(file,b,{flag:'wx',mode:0o600});}
 return {plan:{releaseHash:HASH,artifact:out,hashes:m.hashes,files:Object.fromEntries(Object.entries(bytes).map(([name,b])=>[name,{sha256:sha(b),size:b.length}])),historicalReadOnly:true},env:m.env};
}
module.exports={historical,HASH,DIR};
