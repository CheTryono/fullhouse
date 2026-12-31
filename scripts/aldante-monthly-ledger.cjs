'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {readPrivate,save}=require('./aldante-bootstrap03.cjs');

const categories=new Set(['sale','refund','dispute','payout','payout-reversal','adjustment']);
const time=value=>Number.isSafeInteger(value)&&value>0&&value<=8640000000000000;
const id=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[A-Za-z0-9]{3,120}$').test(value);
function add(a,b){
 const sum=a+b;
 if(!Number.isSafeInteger(sum))throw Error('Amount out of range.');
 return sum;
}

function reconcile(snapshot){
 const {fromMs,untilMs,openingMinor,closingMinor,movements}=snapshot;
 if(snapshot.version!==1||snapshot.currency!=='mxn'||!time(fromMs)||!time(untilMs)||
    untilMs<=fromMs||untilMs-fromMs>32*86400000||
    ![openingMinor,closingMinor].every(Number.isSafeInteger)||!Array.isArray(movements))
  throw Error('Invalid snapshot.');
 const seen=new Set(),totals={},exceptions=[];
 let netMinor=0,feeMinor=0;
 for(const row of movements){
  const {id:movementId,at,currency,category,source,amount,fee,net}=row;
  if(!id(movementId,'txn')||seen.has(movementId)||currency!=='mxn'||!time(at)||at<fromMs||at>=untilMs||
     ![amount,fee,net].every(Number.isSafeInteger)||add(amount,-fee)!==net||
     typeof category!=='string'||!(/^[a-z][a-z-]{0,40}$/).test(category))
   throw Error('Invalid or duplicated movement.');
  seen.add(movementId);
  if(!categories.has(category))exceptions.push({movementId,reason:'unclassified'});
  const referenceValid={
   sale:id(source,'ch')&&amount>0,refund:id(source,'re')&&amount<0,
   dispute:id(source,'dp')&&amount!==0,payout:id(source,'po')&&amount<0,
   'payout-reversal':id(source,'po')&&amount>0
  };
  if(Object.hasOwn(referenceValid,category)&&!referenceValid[category])
   exceptions.push({movementId,reason:'reference-or-direction-unverified'});
  const bucket=categories.has(category)?category:'unclassified';
  const group=totals[bucket]??={count:0,amountMinor:0,feeMinor:0,netMinor:0};
  group.count++;
  group.amountMinor=add(group.amountMinor,amount);
  group.feeMinor=add(group.feeMinor,fee);
  group.netMinor=add(group.netMinor,net);
  netMinor=add(netMinor,net);
  feeMinor=add(feeMinor,fee);
 }
 const expectedClosingMinor=add(openingMinor,netMinor);
 const differenceMinor=add(closingMinor,-expectedClosingMinor);
 return {version:1,currency:'mxn',fromMs,untilMs,openingMinor,closingMinor,
  expectedClosingMinor,differenceMinor,netMinor,feeMinor,totals,exceptions,
  status:differenceMinor===0&&exceptions.length===0?'arithmetic-matches':'review-required',
  sourceCompletenessVerified:false,bankSettlementVerified:false};
}

function movementCsv(snapshot,report=reconcile(snapshot)){
 const exceptions=new Map();
 for(const {movementId,reason} of report.exceptions)
  exceptions.set(movementId,[...(exceptions.get(movementId)??[]),reason]);
 const lines=['movement_id,booking_time_utc,currency,category,source,amount_minor,fee_minor,net_minor,review'];
 for(const row of [...snapshot.movements].sort((a,b)=>a.at-b.at||(a.id<b.id?-1:a.id>b.id?1:0))){
  const safeSource=typeof row.source==='string'&&/^(ch|re|dp|po)_[A-Za-z0-9]{3,120}$/.test(row.source)?row.source:'';
  lines.push([row.id,new Date(row.at).toISOString(),row.currency,row.category,safeSource,row.amount,row.fee,row.net,
   (exceptions.get(row.id)??[]).join('|')].join(','));
 }
 return lines.join('\n')+'\n';
}

function main([input,output,csv,...extra]){
 if(!input||!output||extra.length)throw Error('Expected an input and a new output.');
 const root=fs.realpathSync(path.join(__dirname,'..'));
 for(const file of [input,output,...(csv?[csv]:[])]){
  const dir=fs.realpathSync(path.dirname(file));
  if(dir===root||dir.startsWith(root+path.sep))throw Error('Use private paths outside the repository.');
 }
 const bytes=readPrivate(input);
 const snapshot=JSON.parse(bytes),result=reconcile(snapshot);
 if(csv&&(path.resolve(csv)===path.resolve(output)||fs.existsSync(csv)))throw Error('Private new CSV required.');
 save(output,{...result,snapshotSha256:createHash('sha256').update(bytes).digest('hex')});
 if(csv)fs.writeFileSync(csv,movementCsv(snapshot,result),{mode:0o600,flag:'wx',flush:true});
 return {status:result.status,exceptions:result.exceptions.length};
}

if(require.main===module){
 try{console.log(JSON.stringify(main(process.argv.slice(2))));}
 catch{console.error('Conciliación detenida. Revisa el expediente privado y usa una salida nueva.');process.exitCode=1;}
}
module.exports={reconcile,movementCsv};
