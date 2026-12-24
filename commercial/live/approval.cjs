'use strict';
const {verify,createPublicKey}=require('node:crypto');
const {hash}=require('../../remote/contract.cjs');
const {operationAllowed}=require('./policy.cjs');
function approvalBytes(value){
 return Buffer.from(JSON.stringify(['aldante-live-approval-v1',value.id,value.action,value.identityHash,value.releaseHash,value.stateHash,value.commandHash,value.issuedAt,value.expiresAt]));
}
function authorize(value,{trustedKey,now,context}){
 const {id,action,identityHash,releaseHash,stateHash,commandHash,issuedAt,expiresAt,signature}=value||{};
 if(!Number.isSafeInteger(now)||!Number.isSafeInteger(issuedAt)||!Number.isSafeInteger(expiresAt)||
    issuedAt<=0||issuedAt>now||expiresAt<=now||expiresAt-issuedAt>600000||
    !/^[a-f0-9]{32}$/.test(id||'')||!context.approvals||commandHash!==context.approvals[action]||
    action!==context.action||identityHash!==context.identityHash||releaseHash!==context.releaseHash||
    stateHash!==context.stateHash||!operationAllowed(context))throw Error('Approval scope or validity differs.');
 const key=createPublicKey(trustedKey);
 if(key.asymmetricKeyType!=='ed25519'||typeof signature!=='string'||!verify(null,approvalBytes(value),key,Buffer.from(signature,'base64')))throw Error('Approval not authenticated.');
 return hash(id);
}
module.exports={authorize,approvalBytes};
