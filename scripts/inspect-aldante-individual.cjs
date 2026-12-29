'use strict';
const fs=require('node:fs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');
const {fiscalContext}=require('../commercial/live/fiscal-register.cjs');
const {initializationContext}=require('../commercial/live/individual-runtime.cjs');

function main(args){
 if(args[0]!=='--manifest'||![2,4].includes(args.length))throw Error();
 const read=file=>{
  const stat=fs.lstatSync(file);
  if(!stat.isFile()||stat.size>65536)throw Error();
  return JSON.parse(fs.readFileSync(file,'utf8'));
 };
 const manifest=read(args[1]);
 const result={status:'closed-manifest-verified',fiscal:require('../commercial/live/fiscal-readiness.cjs').fiscalReadiness,...validateManifest(manifest),network:false};
 if(args[2]==='--role')result.review=initializationContext(manifest,args[3]);
 else if(args[2]==='--fiscal-range')result.review=fiscalContext(read(args[3]),result.identityHash,manifest.releaseHash);
 else if(args.length>2)throw Error();
 return result;
}
try{console.log(JSON.stringify(main(process.argv.slice(2))));}
catch{
 console.error(JSON.stringify({status:'manifest-or-scope-rejected',network:false}));
 process.exitCode=1;
}
