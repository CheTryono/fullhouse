'use strict';
const {randomUUID}=require('node:crypto');
const H=require('./financial.cjs');
const P=require('../../scripts/financial-staging-plan.cjs');
const F=require('../../scripts/financial-staging-handoff.cjs');

async function setup(db,docs,c=H.config()){
 const previousUIDs=['prior_FIN_A','prior_FIN_B'],previousTrialId=randomUUID();
 c.protectedUIDs.push(...previousUIDs);
 const previous={version:1,mode:'test',trialId:previousTrialId,scopeHash:P.hash(P.canonical(previousUIDs)),
  enabled:false,checkoutEnabled:false,managementEnabled:false,webhookEnabled:false};
 docs.set('billingControl/sandbox',previous);
 docs.set('privateBeta/control',{version:1,enabled:false,writesEnabled:false,admissionsEnabled:false,externalUsersAuthorized:false});
 for(const uid of previousUIDs)docs.set('billingAccess/'+uid,{version:1,trialId:previousTrialId,enabled:false,synthetic:true});
 const command={action:'handoff',previousUIDs,previousTrialId,operationId:randomUUID(),expectedStateHash:'0'.repeat(64)};
 command.expectedStateHash=(await F.observe(db,c,command)).stateHash;
 return {c,command,previous};
}
module.exports={setup};

