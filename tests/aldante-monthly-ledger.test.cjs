'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {reconcile}=require('../scripts/aldante-monthly-ledger.cjs');

const fromMs=Date.parse('2027-01-01T06:00:00Z');
const untilMs=Date.parse('2027-02-01T06:00:00Z');
const sale={id:'txn_sale',at:fromMs,currency:'mxn',category:'sale',source:'ch_sale',amount:9900,fee:500,net:9400};
const refund={...sale,id:'txn_refund',category:'refund',source:'re_sale',amount:-900,fee:0,net:-900};
const payout={...sale,id:'txn_payout',category:'payout',source:'po_sale',amount:-8500,fee:0,net:-8500};
const snapshot={version:1,currency:'mxn',fromMs,untilMs,openingMinor:200,closingMinor:200,movements:[sale,refund,payout]};

test('separates sales, fees, refunds and payouts without claiming bank reconciliation',()=>{
 const report=reconcile(snapshot);
 assert.equal(report.status,'arithmetic-matches');
 assert.equal(report.totals.sale.amountMinor,9900);
 assert.equal(report.totals.refund.amountMinor,-900);
 assert.equal(report.totals.payout.amountMinor,-8500);
 assert.equal(report.feeMinor,500);
 assert.equal(report.sourceCompletenessVerified,false);
 assert.equal(report.bankSettlementVerified,false);
});

test('rejects duplicate IDs, exclusive endpoint, mismatched currency and invalid net',()=>{
 for(const row of [sale,{...refund,at:untilMs},{...refund,currency:'usd'},{...refund,net:0}])
  assert.throws(()=>reconcile({...snapshot,movements:[sale,row]}),/Invalid or duplicated/);
});

test('keeps unclassified and misreferenced movements visible even when balances match',()=>{
 const report=reconcile({...snapshot,movements:[{...sale,source:'other'},refund,{...payout,category:'manual'}]});
 assert.equal(report.differenceMinor,0);
 assert.equal(report.status,'review-required');
 assert.deepEqual(report.exceptions.map(row=>row.reason),['reference-or-direction-unverified','unclassified']);
 assert.equal(reconcile({...snapshot,closingMinor:201}).differenceMinor,1);
});

test('exports deterministically ordered private CSV rows without unsafe source fields',()=>{
 const {movementCsv}=require('../scripts/aldante-monthly-ledger.cjs');
 const csv=movementCsv({...snapshot,movements:[
  {...sale,id:'txn_zed',at:fromMs+1}, {...refund,source:'=FORMULA()'},payout
 ]});
 assert.match(csv,/txn_refund,.*refund,,-900,0,-900,reference-or-direction-unverified/);
 assert(csv.indexOf('txn_payout')<csv.indexOf('txn_zed'));
 assert(!csv.includes('FORMULA'));
});
