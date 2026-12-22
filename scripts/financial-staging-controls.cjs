'use strict';
const {hash,canonical,configCheck}=require('./financial-staging-plan.cjs');
const ROOT='billingControl/sandbox',access=uid=>'billingAccess/'+uid;
const protectedPaths=c=>c.protectedUIDs.flatMap(uid=>['privateBetaMembers/','privateBetaUsage/','billingAccounts/','billingEntitlements/','stagingAccess/'].map(p=>p+uid).concat('users/'+uid+'/storage/head'));
const keys=c=>[ROOT,...c.testUIDs.map(access)];
const value=s=>s.exists?s.data():null;
async function inspect(db,c){configCheck(c);const docs=await Promise.all([...keys(c),...protectedPaths(c)].map(k=>db.doc(k).get())),rows=docs.map(value);const state=rows.slice(0,3);return{state,stateHash:hash(canonical(state)),protectedHash:hash(canonical(rows.slice(3))),closed:!state[0]||state[0].enabled===false&&state[0].checkoutEnabled===false&&state[0].managementEnabled===false&&state[0].webhookEnabled===false,stateVerifiable:!state[0]||state[0].trialId===c.trialId&&state[0].scopeHash===hash(canonical(c.testUIDs))};}
function validateCommand(c,command){
 configCheck(c);if(!command||Object.keys(command).sort().join(',')!=='action,expectedStateHash,operationId'||!['initialize','open-management','open-checkout','pause','close'].includes(command.action)||! /^[A-Za-z0-9_-]{8,128}$/.test(command.operationId)||! /^[a-f0-9]{64}$/.test(command.expectedStateHash))throw Error('Comando financiero incompatible.');
}
const commandFingerprint=(c,command)=>hash(canonical({configHash:hash(canonical(c)),command}));
async function receipt(db,c,command){
 validateCommand(c,command);
 return db.runTransaction(async tx=>{
  const rows=(await tx.getAll(...keys(c).map(k=>db.doc(k)),db.doc('billingAdminOperations/'+command.operationId))).map(value);
  const record=rows[3];
  if(record&&(record.version!==1||record.fingerprint!==commandFingerprint(c,command)||record.result?.action!==command.action||record.result.status!=='financial-control-confirmed'||!/^[a-f0-9]{64}$/.test(record.result.stateHash||'')))throw Error('Recibo incompatible.');
  return {status:'financial-receipt-observed',writes:false,receiptConfirmed:!!record,
   currentMatchesReceipt:!!record&&record.result.stateHash===hash(canonical(rows.slice(0,3)))};
 },{readOnly:true});
}
async function transition(db,c,command,{expectedProtectedHash,beforeWrite=()=>{},requireScope=false}={}){
 validateCommand(c,command);
 const paths=keys(c),receipt=db.doc('billingAdminOperations/'+command.operationId),fingerprint=commandFingerprint(c,command);
 return db.runTransaction(async tx=>{const all=await tx.getAll(...paths.map(k=>db.doc(k)),receipt,...c.testUIDs.flatMap(uid=>[db.doc('billingAccounts/'+uid),db.doc('privateBetaMembers/'+uid)]),db.doc('privateBeta/control'),...(expectedProtectedHash?protectedPaths(c).map(k=>db.doc(k)):[]));const rows=all.map(value),current=rows.slice(0,3),prior=rows[3];
  if(prior){if(prior.fingerprint!==fingerprint)throw Error('ID administrativo ya utilizado por otro comando.');return{...prior.result,duplicate:true};}
  if(expectedProtectedHash&&hash(canonical(rows.slice(9)))!==expectedProtectedHash)throw Error('Cuentas protegidas cambiaron.');
  if(requireScope&&command.action.startsWith('open-')){
   const data=rows[8],members=[rows[5],rows[7]];
   if(data?.version!==1||data.policyHash!==hash(JSON.stringify(require('../beta/settings.json').proposal))||
      data.admissionsEnabled!==false||data.externalUsersAuthorized!==false||
      members.some(m=>m?.version!==1||m.enabled!==true||m.synthetic!==true))throw Error('Ámbito sintético de datos no confirmado.');
  }
  if(command.action==='pause'&&(current[0]?.enabled!==true||current[0]?.managementEnabled!==true||current[0]?.webhookEnabled!==true||current.slice(1).some(a=>a?.enabled!==true)))throw Error('La pausa no puede habilitar accesos. Usa el cierre.');
  if(hash(canonical(current))!==command.expectedStateHash)throw Error('Estado administrativo cambiado; inspeccionar antes de preparar otro consentimiento.');
  let root=current[0];const action=command.action;
  if(action==='initialize'){if(current.some(Boolean)||rows[4]||rows[6]||rows[5]||rows[7])throw Error('Las dos cuentas deben ser nuevas; no sobrescribir controles o relaciones existentes.');root={version:1,mode:'test',trialId:c.trialId,scopeHash:hash(canonical(c.testUIDs)),enabled:false,checkoutEnabled:false,managementEnabled:false,webhookEnabled:false};}
  else if(!root||root.version!==1||root.mode!=='test'||root.trialId!==c.trialId||root.scopeHash!==hash(canonical(c.testUIDs))||['enabled','checkoutEnabled','managementEnabled','webhookEnabled'].some(k=>typeof root[k]!=='boolean'))throw Error('Control ajeno o no verificable.');
  root={...root};
  if(action==='open-management')Object.assign(root,{enabled:true,managementEnabled:true,webhookEnabled:true,checkoutEnabled:false});
  if(action==='open-checkout'){const data=rows[8],members=[rows[5],rows[7]];if(!data?.enabled||!data.writesEnabled||data.admissionsEnabled!==false||data.externalUsersAuthorized!==false||members.some(m=>m?.enabled!==true||m.synthetic!==true||m.version!==1))throw Error('Falta apertura de datos independiente y admisión expresa de FIN-1/FIN-2.');Object.assign(root,{enabled:true,managementEnabled:true,webhookEnabled:true,checkoutEnabled:true});}
  if(action==='pause')root.checkoutEnabled=false;
  if(action==='close')for(const k of ['enabled','checkoutEnabled','managementEnabled','webhookEnabled'])root[k]=false;
  const enabled=['open-management','open-checkout','pause'].includes(action);
  const accessRows=c.testUIDs.map((_,i)=>{if(action==='initialize')return{version:1,trialId:c.trialId,enabled:false,synthetic:true};const old=current[i+1];if(!old||old.version!==1||old.trialId!==c.trialId||old.synthetic!==true)throw Error('Admisión financiera ajena; no sobrescribir.');return{...old,enabled};});
  beforeWrite();
  tx.set(db.doc(ROOT),root);accessRows.forEach((r,i)=>tx.set(db.doc(paths[i+1]),r));
  const result={status:'financial-control-confirmed',action,stateHash:hash(canonical([root,...accessRows])),enabled:root.enabled,checkoutEnabled:root.checkoutEnabled,managementEnabled:root.managementEnabled,webhookEnabled:root.webhookEnabled,dataControlsChanged:false};tx.set(receipt,{version:1,fingerprint,result});return result;
 },{maxAttempts:1});
}
module.exports={ROOT,protectedPaths,keys,inspect,receipt,transition};
