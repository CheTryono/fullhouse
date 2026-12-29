'use strict';
const fs=require('node:fs'),path=require('node:path');
const G=require('../commercial/legal-publication.cjs');
const {prepareIndividualLegal,publicationContext,readLegalPages,writeLegalPages,individualSources}=require('../commercial/live/individual-legal.cjs');
const {verifyApproval}=require('../commercial/live/approval.cjs');
const repo=fs.realpathSync(path.join(__dirname,'..'));
function privatePath(input,exists=true){
 const dir=exists?fs.realpathSync(input):fs.realpathSync(path.dirname(path.resolve(input)));
 if(dir===repo||dir.startsWith(repo+path.sep))throw Error('Outside-repository private path required.');
 return path.resolve(input);
}
function main([action,...args]){
 if(action==='prepare'&&args.length===4){
  const [data,source,origin,out]=args;
  const dir=privatePath(source),output=privatePath(out,false);
  const documents=individualSources(dir);
  const {pages,review}=prepareIndividualLegal({details:G.privateJSON(privatePath(data)),documents,origin,
   css:fs.readFileSync(path.join(repo,'commercial/legal.css'),'utf8')});
  fs.mkdirSync(output,{mode:0o700});
  writeLegalPages(output,pages);
  fs.writeFileSync(path.join(output,'review.json'),JSON.stringify(review)+'\n',{mode:0o600,flag:'wx'});
  return {reviewHash:review.reviewHash,documents:G.PAGES.length,published:false};
 }
 if(action==='review'&&[2,4].includes(args.length)){
  const [folder,manifestFile,approvalFile,keyFile]=args;
  const dir=privatePath(folder),review=G.privateJSON(path.join(dir,'review.json'));
  const manifest=G.privateJSON(privatePath(manifestFile));
  const pages=readLegalPages(dir);
  for(const key of G.PAGES)if(G.digest(pages[key])!==review.files[key].sha256)throw Error();
  const context=publicationContext(review,manifest);
  if(!approvalFile)return context;
  const receipt=verifyApproval(G.privateJSON(privatePath(approvalFile)),{
   trustedKey:fs.readFileSync(privatePath(keyFile),'utf8'),now:Date.now(),context});
  return {...context,action:'individual-legal-publication',commandHash:G.digest(G.canonical([context.commandHash,receipt]))};
 }
 throw Error();
}
try{console.log(JSON.stringify(main(process.argv.slice(2))));}
catch{console.error(JSON.stringify({status:'legal-review-blocked',published:false}));process.exitCode=1;}
