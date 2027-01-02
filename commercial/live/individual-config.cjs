'use strict';

const {hash}=require('../../remote/contract.cjs');
const {runAudience}=require('./internal-audiences.cjs');
const historical=require('../../billing/settings.json');
const SHA=/^[a-f0-9]{64}$/;
const project=value=>typeof value==='string'&&/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(value)&&!/(?:fullhouse|demo|staging|sandbox|test)/.test(value);
const identifier=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{4,120}$').test(value);
const keys=(obj,names)=>obj&&Object.keys(obj).length===names.length&&names.every(name=>Object.hasOwn(obj,name));
const roles=['customer','checkout','read','webhook','entitlement'];
const pins=['user','webhook','worker','publisher','receiver'];
const POLICY=Object.freeze({country:'MX',currency:'mxn',amountMinor:9900,automaticRenewal:false,saveCard:false});

function individualIdentity(config,observedProject){
 const fields=['mode','model','projectId','appId','origin','accountId','productId','oneTimePriceId'];
 if(!keys(config,fields)||config.mode!=='live'||config.model!=='individual-mx-v1'||!project(config.projectId)||
    config.projectId!==observedProject||typeof config.appId!=='string'||!/^1:\d+:web:[0-9a-f]+$/.test(config.appId)||
    config.appId.split(':')[1]===historical.appId.split(':')[1]||
    !identifier(config.accountId,'acct')||config.accountId===historical.stripeAccountId||
    !identifier(config.productId,'prod')||config.productId===historical.productId||
    !identifier(config.oneTimePriceId,'price')||config.oneTimePriceId===historical.priceId)
  throw Error('Invalid individual identity.');
 const origin=new URL(config.origin);
 if(origin.origin!==config.origin||origin.protocol!=='https:'||!origin.hostname.includes('.')||
    /^[\d.]+$/.test(origin.hostname)||/(?:localhost|staging|sandbox|test)/.test(origin.hostname))
  throw Error('Invalid commercial origin.');
 return hash(JSON.stringify(fields.map(name=>config[name])));
}

function validateManifest(m){
 const hasStorage=Object.hasOwn(m??{},'storage');
 const unified=Object.hasOwn(m??{},'identityAuthority');
 if(unified&&(m.identityAuthority!=='data-v1'||!hasStorage||m.dataProject!=='aldante-data'||
    m.financial?.projectId!=='aldante-finance'||!/^1:540357680294:web:[a-f0-9]+$/.test(m.transport?.dataAppId??'')||
    !/^1:159565677119:web:[a-f0-9]+$/.test(m.financial?.appId??'')))throw Error('Unified identity requires the approved project pair.');
 if(unified&&m.storage?.bucket!=='aldante-data-planner')throw Error('Unified storage requires the dedicated Aldante Data bucket.');
 if(!keys(m,[...(hasStorage?['storage']:[]),...(unified?['identityAuthority']:[]),'version','financial','dataProject','releaseHash','accounts','secretVersions','transport','legalHash','fiscalMode','controls'])||
    m.version!==1||!project(m.dataProject)||m.dataProject===m.financial?.projectId||
    typeof m.releaseHash!=='string'||!SHA.test(m.releaseHash)||typeof m.legalHash!=='string'||!SHA.test(m.legalHash)||
    !['pending','manual-sat'].includes(m.fiscalMode)||!keys(m.controls,['deployment','secrets','payments','admissions','transport','scheduler'])||
    Object.values(m.controls).some(value=>value!==false))throw Error('Manifest must be closed and complete.');
 const identityHash=individualIdentity(m.financial,m.financial.projectId);
 const runtimeRoles=hasStorage?[...pins,'storage']:pins;
 if(hasStorage&&(!keys(m.storage,['bucket'])||!m.transport?.dataAppId||!m.transport?.signingKeyHash||
    ![m.dataProject+'.firebasestorage.app',m.dataProject+'-planner'].includes(m.storage.bucket)))
  throw Error('Storage bucket must be scoped to the Data project.');
 if(!keys(m.accounts,runtimeRoles)||!keys(m.secretVersions,roles))throw Error('Missing role bindings.');
 for(const role of runtimeRoles){
  const p=['receiver','storage'].includes(role)?m.dataProject:m.financial.projectId;
  if(m.accounts[role]!=='aldante-'+role+'@'+p+'.iam.gserviceaccount.com')throw Error('Unexpected runtime role binding.');
 }
 for(const role of roles){
  const prefix='projects/'+m.financial.projectId+'/secrets/ALDANTE_'+role.toUpperCase()+'/versions/';
  const ref=m.secretVersions[role];
  if(typeof ref!=='string'||!ref.startsWith(prefix)||!/^[1-9]\d*$/.test(ref.slice(prefix.length)))
   throw Error('Expected a pinned secret version.');
 }
 const transportFields=['audience','publisherSubject','schedulerAudience','publisherJobAudience','schedulerSubject'];
 if(Object.hasOwn(m.transport??{},'signingKeyHash'))transportFields.push('signingKeyHash');
 if(Object.hasOwn(m.transport??{},'dataAppId'))transportFields.push('dataAppId');
 if(Object.hasOwn(m.transport??{},'pubsub')){
  const push=m.transport.pubsub;
  const subjects=[push?.projectionSubject,push?.confirmationSubject,
   m.transport.publisherSubject,m.transport.schedulerSubject];
  if(!unified||!keys(push,['projectionSubject','confirmationSubject'])||
     !subjects.every(value=>typeof value==='string'&&/^\d{10,32}$/.test(value))||
     new Set(subjects).size!==4||!runAudience('receiver',m.transport.audience)||
     !runAudience('publisher',m.transport.publisherJobAudience))throw Error('Invalid private Pub/Sub transport.');
  transportFields.push('pubsub');
 }
 if(!keys(m.transport,transportFields)||
    (Object.hasOwn(m.transport,'dataAppId')&&(!/^1:\d+:web:[0-9a-f]+$/.test(m.transport.dataAppId??'')||
      m.transport.dataAppId.split(':')[1]===m.financial.appId.split(':')[1]))||
    (Object.hasOwn(m.transport,'signingKeyHash')&&!/^[a-f0-9]{64}$/.test(m.transport.signingKeyHash??''))||
    ![m.transport.publisherSubject,m.transport.schedulerSubject].every(v=>typeof v==='string'&&/^\d{10,32}$/.test(v))||
    m.transport.publisherSubject===m.transport.schedulerSubject)throw Error('Expected separate OIDC subjects.');
 for(const [role,value] of [['receiver',m.transport.audience],['worker',m.transport.schedulerAudience],
  ['publisher',m.transport.publisherJobAudience]]){
  if(unified&&runAudience(role,value))continue;
  const url=new URL(value);
  if(url.protocol!=='https:'||url.href!==value||url.username||url.password||url.search||url.hash||
     !/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+$/.test(url.pathname))throw Error('Invalid service audience.');
 }
 if(new Set([m.transport.audience,m.transport.schedulerAudience,m.transport.publisherJobAudience]).size!==3)throw Error('Audiences must differ.');
 return {identityHash,manifestHash:hash(JSON.stringify(m)),policy:POLICY};
}
function verifiedMexicanMarket(record,now){
 return record?.country==='MX'&&typeof record.evidenceHash==='string'&&SHA.test(record.evidenceHash)&&
  Number.isSafeInteger(now)&&Number.isSafeInteger(record.verifiedAt)&&Number.isSafeInteger(record.validUntilMs)&&
  record.verifiedAt>0&&record.verifiedAt<=now&&now<record.validUntilMs;
}
module.exports={individualIdentity,validateManifest,verifiedMexicanMarket,POLICY};
