'use strict';
// Owner-approved product decisions; fiscal/legal validation is deliberately pending.
const {hash,fields,fail}=require('../remote/contract.cjs');
const POLICY=Object.freeze({version:'mx-subscriptions-v1',amount:9900,currency:'mxn',interval:'month',free:{goals:3,routines:5,steps:10},premium:{goals:50,routines:50,steps:100},renewalConsent:'explicit',renewalNoticeDays:7,cancelRenewal:'without-penalty-at-paid-period-end',immediateTermination:'separate-applicable-law-review',partialRefund:'retain-contracted-service',fullCurrentRefund:'end-current-benefits-review-renewals',oldPeriodIssue:'individual-review-no-automatic-current-revocation',dataDeletion:'never-financial-automatic',taxInclusiveIntent:true,fiscalValidationComplete:false,legalValidationComplete:false});
const policyHash=hash(JSON.stringify(POLICY));
function consent(value){fields(value,['accepted','policyHash']);if(value.accepted!==true||value.policyHash!==policyHash)fail('failed-precondition','Revisa y acepta el precio, la renovación y las condiciones vigentes antes de contratar.');return{version:POLICY.version,policyHash,accepted:true};}
module.exports={POLICY,policyHash,consent};
