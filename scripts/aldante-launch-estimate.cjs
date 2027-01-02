'use strict';

const {readPrivate}=require('./aldante-bootstrap03.cjs');

function estimate(input){
 const projects=['aldante-data','aldante-finance'];
 if(!input||Object.keys(input).length!==2||projects.some(project=>!Object.hasOwn(input,project)))
  throw Error('Expected the two commercial projects.');
 return Object.fromEntries(projects.map(project=>{
  const {databaseGiB,growthGiB,pitrGiB,backupGiB,pitrMxnGiBMonth,backupMxnGiBMonth,
   restoreMxnGiB,otherMxnMonth,probeMxn}=input[project]??{};
  if(![databaseGiB,growthGiB,pitrGiB,backupGiB,pitrMxnGiBMonth,backupMxnGiBMonth,
   restoreMxnGiB,otherMxnMonth,probeMxn].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0)||
   !pitrMxnGiBMonth||!backupMxnGiBMonth||!restoreMxnGiB)throw Error('Measured inputs and regional rates required.');
  const values={pitr:pitrGiB*pitrMxnGiBMonth,backups:7*backupGiB*backupMxnGiBMonth,
   restore:(databaseGiB+growthGiB)*restoreMxnGiB};
  const monthlyMxn=values.pitr+values.backups+otherMxnMonth;
  const firstMonthMxn=monthlyMxn+values.restore+probeMxn;
  if(!Number.isFinite(firstMonthMxn))throw Error('Estimate exceeds numeric bounds.');
  const budgetMxn=project==='aldante-data'?300:200;
  return [project,{...values,monthlyMxn,firstMonthMxn,budgetMxn,
   firstMonthExceedsBudget:firstMonthMxn>budgetMxn,alertsMxn:[0.5,0.8,1].map(rate=>budgetMxn*rate)}];
 }));
}
if(require.main===module){
 try{
  if(process.argv.length!==3)throw Error();
  console.log(JSON.stringify(estimate(JSON.parse(readPrivate(process.argv[2]))),null,2));
 }catch{console.error('Estimación rechazada. Comprueba los volúmenes y tarifas privadas.');process.exitCode=1;}
}
module.exports={estimate};
