'use strict';
const fs=require('node:fs');
const path=require('node:path');
const G=require('../commercial/legal-publication.cjs');
const {renderDocument}=require('../commercial/legal-content-v3.cjs');

function main(args){
 if(args.length!==4||args[0]!=='--private-data'||args[2]!=='--out')throw Error();
 const out=path.resolve(args[3]),repo=fs.realpathSync(path.join(__dirname,'..'));
 const parent=fs.realpathSync(path.dirname(out));
 if(parent===repo||parent.startsWith(repo+path.sep))throw Error();
 const details=G.publicDetails(G.privateJSON(args[1]));
 const css=fs.readFileSync(path.join(repo,'commercial','legal.css'),'utf8');
 const pages=Object.fromEntries(G.PAGES.map(key=>[key,renderDocument(fs.readFileSync(
  path.join(repo,'docs','legal-individual',key+'.md'),'utf8'),key,details,css,true)]));
 const files=Object.fromEntries(G.PAGES.map(key=>[key,{sha256:G.digest(pages[key]),bytes:Buffer.byteLength(pages[key])}]));
 const review={version:'individual-mx-private-v1',files,publicationAuthorized:false};
 fs.mkdirSync(out,{mode:0o700});
 for(const key of G.PAGES){
  const dir=path.join(out,key);
  fs.mkdirSync(dir,{mode:0o700});
  fs.writeFileSync(path.join(dir,'index.html'),pages[key],{mode:0o600,flag:'wx'});
 }
 fs.writeFileSync(path.join(out,'review.json'),JSON.stringify({...review,reviewHash:G.digest(G.canonical(review))}),{mode:0o600,flag:'wx'});
 return {documents:G.PAGES.length,publicationAuthorized:false};
}
try{console.log(JSON.stringify(main(process.argv.slice(2))));}
catch{
 console.error(JSON.stringify({status:'private-review-blocked',publicationAuthorized:false}));
 process.exitCode=1;
}
