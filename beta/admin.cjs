'use strict';
// Admin transactions are never callable from the browser. No deletion, resets,
// claims, entitlements or writes to historical trial controls/data.
const {hash,fields,isId,fail}=require('../remote/contract.cjs'),{blank,usage,ROOT,rootCheck,settingsCheck}=require('./policy.cjs');
const canonical=v=>v&&typeof v==='object'?(Array.isArray(v)?v.map(canonical):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]))):v;
const stateHash=value=>hash(JSON.stringify(canonical(value)));
const PREVIOUS='505d657c-087d-4335-92ed-292c7be66b30';
function commandCheck(c){
 fields(c,['action','uid','operationId']);if(!['initialize','admit','revoke','open-read','open-write','pause','close','pause-admissions'].includes(c.action)||!isId(c.operationId)||!(typeof c.uid==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(c.uid)||c.uid===null)||(['admit','revoke'].includes(c.action))!==(c.uid!==null))throw Error('Comando administrativo inválido.');return c;
}
async function change(db,c,s,expected,clock=Date.now){
 settingsCheck(s);commandCheck(c);if(!s.policyApproved)throw Error('Se requiere aprobación de las cuotas para preparar controles.');
 return db.runTransaction(async tx=>{
  const root=db.doc(ROOT),receipt=db.doc('privateBetaAdminOperations/'+c.operationId),[r,op]=await tx.getAll(root,receipt),fingerprint=hash(JSON.stringify(c));
  if(op.exists){if(op.data().fingerprint!==fingerprint)throw Error('ID administrativo utilizado por otro comando.');return {status:'already-confirmed',operationId:c.operationId};}
  if(stateHash(r.exists?r.data():null)!==expected)throw Error('Los controles cambiaron. Inspeccionar, sin reintentos automáticos.');
  const policyHash=hash(JSON.stringify(s.proposal));let value=r.data();
  if(c.action==='initialize'){
   if(r.exists)throw Error('Controles existentes: no reiniciar.');value={version:1,policyHash,enabled:false,writesEnabled:false,admissionsEnabled:false,admitted:0,allocatedBytes:0,usage:blank(),externalUsersAuthorized:false};
  }else{
   if(!r.exists)throw Error('Control ausente.');rootCheck(value,s);usage(value.usage,clock());
   if(c.action==='admit'){
    if(!value.admissionsEnabled)throw Error('Admisiones cerradas.');
    const m=db.doc('privateBetaMembers/'+c.uid),u=db.doc('privateBetaUsage/'+c.uid),prior=db.doc('stagingAccess/'+c.uid),h=db.doc(`users/${c.uid}/storage/head`),ledger=db.doc(`users/${c.uid}/mediaUsage/head`),trial=db.doc('stagingControl/remoteV1');
    const [member,account,legacy,head,media,t]=await tx.getAll(m,u,prior,h,ledger,trial);
    if(member.exists||account.exists)throw Error('Cuenta ya registrada: no reactivar ni reiniciar su uso.');
    if(value.admitted>=s.proposal.maxMembers||value.allocatedBytes+s.proposal.allocationBytes>s.proposal.globalReservedBytes)throw Error('Cupo o capacidad global insuficientes.');
    let q=blank(),legacyOperationsCap=0,legacyBytesCap=0;
    if(head.exists||legacy.exists||media.exists){
     if(!head.exists||head.data().uid!==c.uid||!isId(head.data().revisionId)||!legacy.exists||legacy.data().enabled!==false||legacy.data().trialId!==PREVIOUS||!t.exists||t.data().trialId!==PREVIOUS||t.data().enabled!==false||t.data().writesEnabled!==false||!Array.isArray(t.data().uidHashes)||t.data().uidHashes.length!==2||new Set(t.data().uidHashes).size!==2||!t.data().uidHashes.includes(hash(c.uid))||!media.exists||media.data().complete!==true)throw Error('Cuenta previa no verificable; no migrar ni resetear.');
     require('../remote-staging/media.cjs').evaluate({candidate:{bindings:{},sources:new Map(),textBytes:0},ledger:media.data(),uid:c.uid,ms:clock()});
     const old=legacy.data().usage;fields(old,['minute','minuteRpc','day','dayRpc','dayOperations','totalOperations','reservedBytes','dayReadBytes']);
     for(const n of Object.values(old))if(!Number.isSafeInteger(n)||n<0)throw Error('Uso heredado incompleto.');
     // Charge the complete historical floor, and retain its original 24/64MiB
     // ceiling in addition to product limits. Nothing is written back to trial.
     q=usage({...blank(),...old},clock());q.monthOperations=old.totalOperations;q.month=q.month||new Date(clock()).getUTCFullYear()*12+new Date(clock()).getUTCMonth();
     legacyOperationsCap=24;legacyBytesCap=64*1024*1024;
    }
    value={...value,admitted:value.admitted+1,allocatedBytes:value.allocatedBytes+s.proposal.allocationBytes,usage:{...value.usage,reservedBytes:value.usage.reservedBytes+q.reservedBytes,totalOperations:value.usage.totalOperations+q.totalOperations}};
    if(value.usage.reservedBytes>s.proposal.globalReservedBytes)throw Error('Reserva global agotada.');
    tx.create(m,{version:1,admissionId:c.operationId,enabled:true,synthetic:true,legacyOperationsCap,legacyBytesCap});tx.create(u,q);
   }else if(c.action==='revoke'){
    const m=db.doc('privateBetaMembers/'+c.uid),prior=await tx.get(m);if(!prior.exists)throw Error('Cuenta no admitida.');tx.set(m,{...prior.data(),enabled:false});
   }else if(c.action==='open-read')value={...value,enabled:true,writesEnabled:false};
   else if(c.action==='open-write')value={...value,enabled:true,writesEnabled:true};
   else if(c.action==='pause')value={...value,writesEnabled:false};
   else if(c.action==='close')value={...value,enabled:false,writesEnabled:false,admissionsEnabled:false};
   else if(c.action==='pause-admissions')value={...value,admissionsEnabled:false};
  }
  tx.set(root,value);tx.create(receipt,{fingerprint,action:c.action});return {status:'control-confirmed',action:c.action,operationId:c.operationId};
 });
}
// A separate approval opens admission only; never opens data/writes.
async function admissions(db,s,expected){settingsCheck(s);if(!s.policyApproved)throw Error('Política no aprobada.');await db.runTransaction(async tx=>{const r=db.doc(ROOT),x=await tx.get(r);if(x.exists)rootCheck(x.data(),s);if(!x.exists||stateHash(x.data())!==expected||x.data().enabled||x.data().writesEnabled||x.data().policyHash!==hash(JSON.stringify(s.proposal)))throw Error('Estado no coincide con controles cerrados aprobados.');tx.set(r,{...x.data(),admissionsEnabled:true});});}
module.exports={stateHash,PREVIOUS,commandCheck,change,admissions};
