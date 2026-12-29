'use strict';

const {randomUUID}=require('node:crypto');
const {hash,fail}=require('../../remote/contract.cjs');

function capacityDb(db,uid){
 const user='aldanteStorageUsage/'+uid,root='aldanteStorage/control';
 return {doc:path=>db.doc(path),runTransaction:fn=>db.runTransaction(async tx=>{
  const [local,global]=await tx.getAll(db.doc('aldanteStorageCapacity/uid_'+hash(uid)),db.doc('aldanteStorageCapacityGlobal/capacity'));
  function delta(value){
   if(!value.exists)return {released:0,debit:0};
   const {releasedBytes:released,debitBytes:debit}=value.data();
   if(![released,debit].every(n=>Number.isSafeInteger(n)&&n>=0))fail('data-loss','Capacidad no reconciliable.');
   return {released,debit};
  }
  const own=delta(local),total=delta(global);
  if(total.released<own.released||total.debit<own.debit)fail('data-loss','Crédito global incompleto.');
  function adjusted(ref,data,reverse){
   if(![user,root].includes(ref.path))return data;
   const usage=ref.path===user?data:data.usage;
   const {released,debit}=ref.path===user?own:total;
   const gross=usage?.reservedBytes;
   const bytes=reverse?gross+released-debit:gross-released+debit;
   if(!Number.isSafeInteger(gross)||!Number.isSafeInteger(bytes)||bytes<0||(!reverse&&released>gross))
    fail('data-loss','Reserva no reconciliable.');
   const rebased={...usage,reservedBytes:bytes};
   return ref.path===user?rebased:{...data,usage:rebased};
  }
  const view=(ref,snapshot)=>snapshot.exists&&[user,root].includes(ref.path)?
   {exists:true,data:()=>adjusted(ref,snapshot.data(),false)}:snapshot;
  return fn({
   get:async ref=>view(ref,await tx.get(ref)),
   getAll:async(...refs)=>(await tx.getAll(...refs)).map((s,i)=>view(refs[i],s)),
   create:(...args)=>tx.create(...args),
   set:(ref,data)=>tx.set(ref,adjusted(ref,data,true))
  });
 })};
}

async function withStorageLease({db,uid,release,run}){
 const id=randomUUID(),scope='users/'+uid+'/lifecycle/';
 const lease=db.doc(scope+'leases'),lock=db.doc(scope+'lock'),root=db.doc('aldanteStorage/control');
 const member=db.doc('aldanteStorageMembers/'+uid);
 await db.runTransaction(async tx=>{
  const [r,l,m,old]=await tx.getAll(root,lock,member,lease);
  if(r.data()?.release!==release||r.data()?.enabled!==true||l.exists)fail('unavailable','Almacenamiento cerrado o en mantenimiento.');
  if(m.data()?.uid!==uid||m.data()?.enabled!==true||m.data()?.version!==1)
   fail('permission-denied','La cuenta de Datos no está admitida.');
  const active=old.exists?old.data().active:{};
  if(!active||Object.keys(active).length>=32)fail('resource-exhausted','Operaciones pendientes de conciliación.');
  tx.set(lease,{version:1,active:{...active,[id]:Date.now()}});
 });
 try{return await run();}
 finally{
  await db.runTransaction(async tx=>{
   const row=(await tx.get(lease)).data();
   if(!row?.active||!Object.hasOwn(row.active,id))fail('data-loss','Operación no reconciliada.');
   const active={...row.active};
   delete active[id];
   tx.set(lease,{version:1,active});
  });
 }
}

module.exports={capacityDb,withStorageLease};
