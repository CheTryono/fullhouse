'use strict';
// Operator-only, bounded control changes. Never delete data or reset admission usage.
const {hash}=require('./storage-trial-release.cjs');
async function emptyAccounts({db,bucket},c){
 const control=await db.doc('stagingControl/remoteV1').get();if(control.exists)throw Error('Control existente: detenerse, no adoptar ni sobrescribir.');
 for(const uid of c.uids){
  for(const key of [`users/${uid}`,`stagingAccess/${uid}`,`billingEntitlements/${uid}`])if((await db.doc(key).get()).exists)throw Error('Datos o controles existentes: revisión explícita requerida.');
  if((await db.doc('users/'+uid).listCollections()).length)throw Error('Subcolecciones de usuario existentes; no se usarán como dataset.');
  const [files]=await bucket.getFiles({prefix:'users/'+uid+'/',maxResults:1,autoPaginate:false});if(files.length)throw Error('Objetos existentes; no sobrescribir.');
 }
 return {accounts:2,empty:true};
}
async function createControls(ports,c){
 await emptyAccounts(ports,c);const {db}=ports,root=db.doc('stagingControl/remoteV1'),access=c.uids.map(u=>db.doc('stagingAccess/'+u));
 await db.runTransaction(async tx=>{
  const refs=[root,...access,...c.uids.flatMap(u=>[db.doc('users/'+u),db.doc(`users/${u}/storage/head`),db.doc('billingEntitlements/'+u)])];
  if((await tx.getAll(...refs)).some(s=>s.exists))throw Error('Estado cambiado durante preparación.');
  tx.create(root,{trialId:c.trialId,expiresAtMs:c.expiresAtMs,uidHashes:c.uids.map(hash),enabled:false,writesEnabled:false});
  access.forEach((ref,i)=>tx.create(ref,{trialId:c.trialId,slot:i===0?'A':'B',enabled:false}));
 });return {status:'controls-created-disabled',accounts:2};
}
async function state(db,c){
 const refs=[db.doc('stagingControl/remoteV1'),...c.uids.map(u=>db.doc('stagingAccess/'+u))],snap=await Promise.all(refs.map(r=>r.get()));
 checkOwned(snap,c);return {enabled:snap[0].data().enabled,writesEnabled:snap[0].data().writesEnabled,accounts:snap.slice(1).map((s,i)=>({slot:i===0?'A':'B',enabled:s.data().enabled,hasUsage:s.data().usage!==undefined}))};
}
function checkOwned(snap,c){
 if(snap.length!==3||snap.some(s=>!s.exists))throw Error('Controles no verificables.');const root=snap[0].data();
 if(root.trialId!==c.trialId||root.expiresAtMs!==c.expiresAtMs||JSON.stringify(root.uidHashes)!==JSON.stringify(c.uids.map(hash))||typeof root.enabled!=='boolean'||typeof root.writesEnabled!=='boolean'||snap.slice(1).some((s,i)=>s.data().trialId!==c.trialId||s.data().slot!==(i===0?'A':'B')||typeof s.data().enabled!=='boolean'))throw Error('Controles ajenos o alterados; no sobrescribir.');
}
async function transition(db,c,action,ms=Date.now()){
 const actions={'open-read':[true,false,true,false],'open-write':[true,true,true,true],pause:[true,false,true,true],close:[false,false,false,false]};
 if(!Object.hasOwn(actions,action)||ms>=c.expiresAtMs&&!['pause','close'].includes(action))throw Error('Acción inválida o ensayo vencido.');
 const refs=[db.doc('stagingControl/remoteV1'),...c.uids.map(u=>db.doc('stagingAccess/'+u))];
 await db.runTransaction(async tx=>{const s=await tx.getAll(...refs);checkOwned(s,c);const flags=actions[action];
  tx.set(refs[0],{...s[0].data(),enabled:flags[0],writesEnabled:flags[1]});
  for(let i=1;i<3;i++)tx.set(refs[i],{...s[i].data(),enabled:flags[i+1]});
 });return {status:action+'-confirmed',...await state(db,c)};
}
module.exports={emptyAccounts,createControls,state,checkOwned,transition};
