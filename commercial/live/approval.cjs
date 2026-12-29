'use strict';
const {verify,createPublicKey}=require('node:crypto');
const {hash}=require('../../remote/contract.cjs');
const {operationAllowed}=require('./policy.cjs');
function approvalBytes(value){
 return Buffer.from(JSON.stringify(['aldante-live-approval-v1',value.id,value.action,value.identityHash,value.releaseHash,value.stateHash,value.commandHash,value.issuedAt,value.expiresAt]));
}
function verifyApproval(value,{trustedKey,now,context},maxLifetimeMs=600000){
 const {id,action,identityHash,releaseHash,stateHash,commandHash,issuedAt,expiresAt,signature}=value||{};
 if(!Number.isSafeInteger(now)||!Number.isSafeInteger(issuedAt)||!Number.isSafeInteger(expiresAt)||
    issuedAt<=0||issuedAt>now||expiresAt<=now||expiresAt-issuedAt>maxLifetimeMs||
    typeof id!=='string'||!(/^[a-f0-9]{32}$/).test(id)||
    ![identityHash,releaseHash,stateHash,commandHash].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))||
    commandHash!==context.commandHash||action!==context.action||identityHash!==context.identityHash||
    releaseHash!==context.releaseHash||stateHash!==context.stateHash)throw Error('Approval scope or validity differs.');
 const key=createPublicKey(trustedKey);
 if(key.asymmetricKeyType!=='ed25519'||typeof signature!=='string'||!verify(null,approvalBytes(value),key,Buffer.from(signature,'base64')))throw Error('Approval not authenticated.');
 return hash(id);
}
function authorize(value,{trustedKey,now,context}){
 if(!operationAllowed(context))throw Error('Operation disabled.');
 return verifyApproval(value,{trustedKey,now,context:{...context,commandHash:context.approvals[context.action]}});
}
module.exports={authorize,verifyApproval,approvalBytes};
