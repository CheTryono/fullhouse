'use strict';

const path=require('node:path');
const {createPublicKey}=require('node:crypto');
const fs=require('node:fs');
const G=require('../commercial/legal-publication.cjs');
const {publicationContext}=require('../commercial/live/individual-legal.cjs');
const {keyHash}=require('../commercial/live/individual-host.cjs');
const {WORKFLOW}=require('../commercial/live/entitlement-workflow.cjs');
const {runAudience}=require('../commercial/live/internal-audiences.cjs');
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');

function prepare(input,releaseBytes,expectedReleaseSha,review,pages,publicationKey){
 if(!input||Object.keys(input).sort().join(',')!=='accounts,endpoints,financial,secretVersions,subjects'||
    !/^[a-f0-9]{64}$/.test(expectedReleaseSha??'')||G.digest(releaseBytes)!==expectedReleaseSha||
    typeof publicationKey!=='string'||!publicationKey.startsWith('-----BEGIN PUBLIC KEY-----\n')||
    createPublicKey(publicationKey).asymmetricKeyType!=='ed25519'||
    !['publisher,scheduler','publisher,relay,scheduler'].includes(Object.keys(input.subjects??{}).sort().join(',')))
  throw Error('Incomplete or mismatched release evidence.');
 const {receiver,worker,publisher}=input.endpoints??{};
 if(!runAudience('receiver',receiver)||!runAudience('worker',worker)||!runAudience('publisher',publisher))
  throw Error('Expected observed internal endpoints.');
 const manifest={version:1,identityAuthority:'data-v1',dataProject:'aldante-data',storage:{bucket:'aldante-data-planner'},
  financial:input.financial,releaseHash:expectedReleaseSha,accounts:input.accounts,secretVersions:input.secretVersions,
  transport:{audience:receiver,publisherSubject:input.subjects.publisher,schedulerAudience:worker,publisherJobAudience:publisher,
   schedulerSubject:input.subjects.scheduler,...(Object.hasOwn(input.subjects,'relay')?
    {relay:{workflow:WORKFLOW,subject:input.subjects.relay}}:{}),dataAppId:'1:540357680294:web:0c412cb9616ef4ec13e867',signingKeyHash:keyHash(publicationKey)},
  legalHash:review?.reviewHash,fiscalMode:'pending',
  controls:{deployment:false,secrets:false,payments:false,admissions:false,transport:false,scheduler:false}};
 publicationContext(review,manifest);
 for(const name of G.PAGES){
  const html=pages[name],file=review.files[name];
  if(typeof html!=='string'||Buffer.byteLength(html)!==file?.bytes||G.digest(html)!==file.sha256)
   throw Error('Legal files differ from review.');
 }
 return manifest;
}

if(require.main===module){
 try{
  const [facts,release,sha,legal,key,output,...extra]=process.argv.slice(2);
  if(!output||extra.length)throw Error();
  const parent=fs.realpathSync(path.dirname(path.resolve(output))),root=fs.realpathSync(path.resolve(__dirname,'..'));
  if(parent===root||parent.startsWith(root+path.sep))throw Error();
  const read=file=>JSON.parse(readPrivate(file));
  const pages=Object.fromEntries(G.PAGES.map(name=>[name,readPrivate(path.join(legal,name,'index.html')).toString('utf8')]));
  save(output,prepare(read(facts),readPrivate(release),sha,read(path.join(legal,'review.json')),pages,readPrivate(key).toString('utf8')));
 }catch{console.error('Manifiesto cerrado pendiente: comprueba el alcance y las evidencias privadas.');process.exitCode=1;}
}
module.exports={prepare};
