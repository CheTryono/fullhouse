'use strict';
const {hash}=require('../../remote/contract.cjs');
const {verifyApproval}=require('./approval.cjs');
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const time=value=>Number.isSafeInteger(value)&&value>0&&value<8640000000000000;
const minor=value=>Number.isSafeInteger(value)&&value>=0;
const invoiceUUID=value=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);

function fiscalContext(range,identityHash,releaseHash){
 if(!time(range?.fromMs)||!time(range?.untilMs)||range.untilMs<=range.fromMs||
    range.untilMs-range.fromMs>32*86400000||!Number.isSafeInteger(range.limit)||range.limit<1||range.limit>100||
    range.after!==null&&(!time(range.after?.paidAt)||range.after.paidAt<range.fromMs||
     range.after.paidAt>=range.untilMs||!hex(range.after.operation)))throw Error('Invalid fiscal export range.');
 return {action:'individual-fiscal-export',identityHash,releaseHash,stateHash:hash('aldante-fiscal-register-v1'),
  commandHash:hash(JSON.stringify([range.fromMs,range.untilMs,range.limit,range.after?.paidAt??null,range.after?.operation??null]))};
}

function summarize(payment,annotation){
 const refs={sessionId:'cs_live',invoiceId:'in',invoicePaymentId:'inpay',intentId:'pi',chargeId:'ch'};
 if(!hex(payment?.operation)||!time(payment.paidAt)||payment.currency!=='mxn'||payment.grossMinor!==9900||
    !minor(payment.refundMinor)||payment.refundMinor>9900||typeof payment.disputeLoss!=='boolean'||
    Object.entries(refs).some(([key,prefix])=>typeof payment[key]!=='string'||
     !new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(payment[key])))
  throw Error('Unverifiable fiscal payment.');
 let baseMinor=null,taxMinor=null,feeMinor=null,cfdi=null;
 if(annotation){
  if(annotation.operation!==payment.operation||!hex(annotation.evidenceHash))throw Error('Unverified fiscal annotation.');
  if(annotation.tax){
   const {base,tax}=annotation.tax;
   if(!minor(base)||!minor(tax)||base+tax!==payment.grossMinor)throw Error('Fiscal amounts differ.');
   baseMinor=base;taxMinor=tax;
  }
  if(Object.hasOwn(annotation,'feeMinor')){
   if(!minor(annotation.feeMinor)||annotation.feeMinor>payment.grossMinor)throw Error('Unverified Stripe fees.');
   feeMinor=annotation.feeMinor;
  }
  if(annotation.cfdi){
   if(!invoiceUUID(annotation.cfdi.uuid)||!['individual','global'].includes(annotation.cfdi.kind))
    throw Error('Invalid CFDI association.');
   cfdi={uuid:annotation.cfdi.uuid,kind:annotation.cfdi.kind};
  }
 }
 return {operation:payment.operation,paidAt:payment.paidAt,currency:'mxn',grossMinor:9900,baseMinor,taxMinor,feeMinor,
  refundMinor:payment.refundMinor,disputeLoss:payment.disputeLoss,
  market:payment.billingCountry==='MX'?'MX':'review',status:cfdi?'cfdi-associated':'pending',cfdi,
  references:Object.fromEntries(Object.keys(refs).map(key=>[key,payment[key]]))};
}

// Offline/admin service factory only. Use a read-only service account and keep
// returned rows in private custody. This never creates a CFDI or alters Stripe.
async function exportFiscalRegister({db,range,approval,trustedKey,identityHash,releaseHash,clock=Date.now}){
 verifyApproval(approval,{trustedKey,now:clock(),context:fiscalContext(range,identityHash,releaseHash)});
 let query=db.collection('aldanteLiveV1_fiscalPayments').where('paidAt','>=',range.fromMs)
  .where('paidAt','<',range.untilMs).orderBy('paidAt').orderBy('__name__');
 if(range.after)query=query.startAfter(range.after.paidAt,range.after.operation);
 const page=await query.limit(range.limit+1).get();
 const rows=await Promise.all(page.docs.slice(0,range.limit).map(async doc=>{
  const payment=doc.data();
  if(payment?.operation!==doc.id)throw Error('Fiscal record key differs.');
  const annotation=await db.collection('aldanteLiveV1_fiscalAnnotations').doc(doc.id).get();
  return summarize(payment,annotation.data());
 }));
 const last=rows.at(-1);
 return {version:1,rows,next:page.size>range.limit?{paidAt:last.paidAt,operation:last.operation}:null};
}
module.exports={fiscalContext,summarize,exportFiscalRegister};
