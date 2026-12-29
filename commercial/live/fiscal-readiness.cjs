'use strict';

// Evidence reported by the owner. The private SAT records are held outside Git.
const fiscalReadiness=Object.freeze({
 activityUpdate:'owner-documented',activityCode:766,activityParticipationPercent:100,
 effectiveDate:'2026-12-28',taxpayerStatus:'active',regime:626,
 obligations:Object.freeze(['monthly-isr','monthly-definitive-iva','existing-annual']),
 mailboxEnabled:true,eSignatureCurrent:true,satInvoicingAccessible:true,
 ivaTreatmentApproved:false,cfdiProductCodeApproved:false,individualAndGlobalProcedureApproved:false,
 stripeLiveTaxConfigured:false,legalPublicationApproved:false
});
module.exports={fiscalReadiness};
