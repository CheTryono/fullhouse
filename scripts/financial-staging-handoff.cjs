'use strict';
const P=require('./financial-staging-plan.cjs');
const C=require('./financial-staging-controls.cjs');

const FLAGS=['enabled','checkoutEnabled','managementEnabled','webhookEnabled'];
const digest=value=>P.hash(P.canonical(value));
const document=s=>s.exists?s.data():null;
const previousKeys=uids=>uids.map(uid=>'billingAccess/'+uid);
const isId=(value,pattern)=>typeof value==='string'&&pattern.test(value);

function validate(config,command){
 P.configCheck(config);
 if(!command||Object.keys(command).sort().join(',')!=='action,expectedStateHash,operationId,previousTrialId,previousUIDs'||
    command.action!=='handoff'||!isId(command.operationId,/^[A-Za-z0-9_-]{8,128}$/)||
    !isId(command.expectedStateHash,/^[a-f0-9]{64}$/)||
    !isId(command.previousTrialId,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/)||
    command.previousTrialId===config.trialId||!Array.isArray(command.previousUIDs)||
    command.previousUIDs.length!==2||new Set(command.previousUIDs).size!==2||
    command.previousUIDs.some(uid=>!config.protectedUIDs.includes(uid)||config.testUIDs.includes(uid)))
  throw Error('Relevo incompatible. Las dos cuentas anteriores deben estar protegidas y separadas.');
}
function refs(db,c,command){
 const archive='billingTrialArchives/'+command.previousTrialId;
 const newPaths=[...C.keys(c).slice(1),...C.protectedPaths({protectedUIDs:c.testUIDs})];
 const oldPaths=previousKeys(command.previousUIDs);
 const paths=[...new Set([C.ROOT,...oldPaths,...newPaths,'privateBeta/control',archive,...C.protectedPaths(c)])];
 return {
  refs:paths.map(k=>db.doc(k)),receipt:db.doc('billingAdminOperations/'+command.operationId),
  archive:db.doc(archive),paths,newPaths,oldPaths,archivePath:archive
 };
}
function readState(scope,snapshots,command){
 const rows=new Map(scope.paths.map((key,i)=>[key,document(snapshots[i])]));
 const root=rows.get(C.ROOT),data=rows.get('privateBeta/control');
 const oldAccess=scope.oldPaths.map(key=>rows.get(key));
 const eligible=root?.version===1&&root.mode==='test'&&root.trialId===command.previousTrialId&&
  root.scopeHash===digest(command.previousUIDs)&&FLAGS.every(flag=>root[flag]===false)&&
  oldAccess.every(a=>a?.version===1&&a.trialId===command.previousTrialId&&a.synthetic===true&&a.enabled===false)&&
  data?.version===1&&['enabled','writesEnabled','admissionsEnabled','externalUsersAuthorized'].every(flag=>data[flag]===false)&&
  scope.newPaths.every(key=>rows.get(key)===null)&&rows.get(scope.archivePath)===null;
 return {root,oldAccess,eligible,stateHash:digest([...rows])};
}
function receiptOf(c,command,row){
 if(!row)return null;
 if(row.version!==1||row.fingerprint!==digest({configHash:digest(c),command})||
    row.result?.action!=='handoff'||row.result?.status!=='financial-handoff-confirmed'||
    !isId(row.result?.stateHash,/^[a-f0-9]{64}$/))throw Error('ID administrativo ya utilizado o recibo incompatible.');
 return row.result;
}
async function observe(db,c,command){
 validate(c,command);
 const scope=refs(db,c,command);
 return db.runTransaction(async tx=>{
  const snapshots=await tx.getAll(...scope.refs,scope.receipt);
  const state=readState(scope,snapshots,command);
  const receipt=receiptOf(c,command,document(snapshots.at(-1)));
  const currentHash=digest(C.keys(c).map(key=>document(snapshots[scope.paths.indexOf(key)])));
  return {status:'financial-handoff-observed',writes:false,eligible:state.eligible,stateHash:state.stateHash,
   receiptConfirmed:!!receipt,currentMatchesReceipt:!!receipt&&receipt.stateHash===currentHash};
 },{readOnly:true});
}
async function transition(db,c,command,{clock=Date.now}={}){
 validate(c,command);
 const scope=refs(db,c,command);
 const checkWindow=()=>{const now=clock();if(!Number.isSafeInteger(now)||now<c.createdAtMs||now>=c.expiresAtMs)throw Error('Ventana nueva no vigente.');};
 return db.runTransaction(async tx=>{
  const snapshots=await tx.getAll(...scope.refs,scope.receipt);
  const receipt=receiptOf(c,command,document(snapshots.at(-1)));
  if(receipt)return {...receipt,duplicate:true};
  checkWindow();
  const state=readState(scope,snapshots,command);
  if(!state.eligible||state.stateHash!==command.expectedStateHash)
   throw Error('El ensayo anterior o el ámbito protegido cambió, o el relevo no está cerrado.');
  const root={version:1,mode:'test',trialId:c.trialId,scopeHash:digest(c.testUIDs),
   ...Object.fromEntries(FLAGS.map(flag=>[flag,false]))};
  const entries=c.testUIDs.map(()=>({version:1,trialId:c.trialId,enabled:false,synthetic:true}));
  const result={status:'financial-handoff-confirmed',action:'handoff',stateHash:digest([root,...entries]),enabled:false};
  tx.create(scope.archive,{version:1,operationId:command.operationId,control:state.root,access:state.oldAccess});
  tx.set(db.doc(C.ROOT),root);
  C.keys(c).slice(1).forEach((key,i)=>tx.create(db.doc(key),entries[i]));
  tx.create(scope.receipt,{version:1,fingerprint:digest({configHash:digest(c),command}),result});
  checkWindow();
  return result;
 },{maxAttempts:1});
}
module.exports={validate,observe,transition};
