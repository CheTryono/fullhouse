'use strict';
const {verifyApproval}=require('./approval.cjs');
const {validateManifest}=require('./individual-config.cjs');
const {hash,isId}=require('../../remote/contract.cjs');
const {canonical}=require('../legal-publication.cjs');
const {proposal}=require('../../beta/settings.json');
const empty=()=>({minute:0,minuteRpc:0,day:0,dayRpc:0,dayOperations:0,dayReadBytes:0,
 month:0,monthOperations:0,totalOperations:0,reservedBytes:0});

function storageContext(manifest,command){
 const {identityHash}=validateManifest(manifest);
 if(!manifest.storage||!isId(command?.id)||!['initialize','admit','open-read','open-write','pause','close'].includes(command.action)||
    !(command.action==='admit'?typeof command.uid==='string'&&/^[\w-]{1,128}$/.test(command.uid):command.uid===null)||
    typeof command.expected!=='string'||!/^[a-f0-9]{64}$/.test(command.expected))throw Error('Invalid storage operation.');
 return {action:'aldante-storage-control',identityHash,releaseHash:manifest.releaseHash,stateHash:command.expected,
  commandHash:hash(canonical([manifest.dataProject,command.id,command.action,command.uid]))};
}

async function applyStorageControl({manifest,command,approval,trustedKey,db,clock=Date.now}){
 const context=storageContext(manifest,command);
 return db.runTransaction(async tx=>{
  const receipt=verifyApproval(approval,{trustedKey,now:clock(),context});
  const root=db.doc('aldanteStorage/control'),op=db.doc('aldanteStorageOperations/'+command.id);
  const [value,seen]=await tx.getAll(root,op);
  const before=value.data()??null,previous=seen.data();
  if(previous){
   if(previous.receipt!==receipt||previous.commandHash!==context.commandHash)throw Error('Storage operation already claimed.');
   return previous;
  }
  if(hash(canonical(before))!==command.expected||(command.action==='initialize')!==(before===null))
   throw Error('Storage controls changed.');
  const policyHash=hash(JSON.stringify(proposal));
  if(before&&(before.release!==manifest.releaseHash||before.policyHash!==policyHash))throw Error('Storage release differs.');
  let state;
  switch(command.action){
   case 'initialize':state={release:manifest.releaseHash,policyHash,enabled:false,writesEnabled:false,admitted:0,usage:empty()};break;
   case 'admit':{
    if(before.enabled||before.writesEnabled||before.admitted>=proposal.maxMembers)throw Error('Close data before admitting a new account.');
    const member=db.doc('aldanteStorageMembers/'+command.uid),usage=db.doc('aldanteStorageUsage/'+command.uid);
    const [known,existing]=await tx.getAll(member,usage);
    if(known.exists||existing.exists)throw Error('Storage account already exists; no reset.');
    tx.create(member,{uid:command.uid,enabled:true,version:1});tx.create(usage,empty());
    state={...before,admitted:before.admitted+1};break;
   }
   case 'open-read':state={...before,enabled:true,writesEnabled:false};break;
   case 'open-write':
    if(!before.enabled||before.admitted<1)throw Error('Opening read is a separate action.');
    state={...before,writesEnabled:true};break;
   case 'pause':state={...before,writesEnabled:false};break;
   case 'close':state={...before,enabled:false,writesEnabled:false};break;
  }
  const proof={receipt,commandHash:context.commandHash,stateHash:hash(canonical(state)),status:'storage-control-confirmed'};
  tx.set(root,state);tx.create(op,proof);return proof;
 });
}
module.exports={storageContext,applyStorageControl};
