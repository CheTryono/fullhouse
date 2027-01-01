'use strict';
const {createHash}=require('node:crypto');
const {canonical}=require('../commercial/legal-publication.cjs');
const {validateManifest}=require('../commercial/live/individual-config.cjs');
const {initializationContext}=require('../commercial/live/individual-runtime.cjs');
const {runAudience}=require('../commercial/live/internal-audiences.cjs');
const {launchRoutes}=require('./aldante-launch-routes.cjs');
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');
const hash=value=>createHash('sha256').update(canonical(value)).digest('hex');

function prepareAcceptance(manifest,observed,accounts){
 const {manifestHash,policy}=validateManifest(manifest);
 if(manifest.identityAuthority!=='data-v1'||manifest.fiscalMode!=='pending'||
    manifest.transport.dataAppId!=='1:540357680294:web:0c412cb9616ef4ec13e867')
  throw Error('Expected the closed Data-authority acceptance manifest.');
 if(!Array.isArray(accounts)||accounts.length!==2||
    accounts.some(account=>!account||Object.keys(account).sort().join(',')!=='provider,uid'||
     typeof account.uid!=='string'||!/^[\w-]{1,128}$/.test(account.uid))||
    accounts[0].uid===accounts[1].uid||
    accounts.map(account=>account.provider).sort().join(',')!=='google.com,password')
  throw Error('Expected two distinct synthetic accounts and both providers.');
 const routes=launchRoutes();
 const audience={receiver:manifest.transport.audience,worker:manifest.transport.schedulerAudience,
  publisher:manifest.transport.publisherJobAudience};
 const roles=Object.keys(routes);
 if(!observed||Object.keys(observed).length!==roles.length||roles.some(role=>{
  const url=observed[role];
  return routes[role].url?routes[role].url!==url:audience[role]!==url||!runAudience(role,url);
 }))throw Error('Observed endpoints differ from the acceptance contract.');
 const plan={authorized:false,live:false,network:false,publicIngress:false,manifestHash,policy,
  syntheticScopeHash:hash(accounts),
  roles:roles.map(role=>({role,project:routes[role].project,functionId:routes[role].id,
   ingress:'ALLOW_INTERNAL_ONLY',authorization:initializationContext(manifest,role)})),
  endpointsHash:hash(observed)};
 return {...plan,reviewHash:hash(plan)};
}
if(require.main===module){
 try{
  const args=process.argv.slice(2);
  if(args.length!==4)throw Error();
  const [manifest,observed,accounts]=args.slice(0,3).map(file=>JSON.parse(readPrivate(file)));
  save(args[3],prepareAcceptance(manifest,observed,accounts));
 }catch{console.error('Candidato privado fuera de alcance.');process.exitCode=1;}
}
module.exports={prepareAcceptance};
