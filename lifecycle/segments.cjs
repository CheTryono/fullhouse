'use strict';
// Bounded, exact v1 source bundles. A segment is not a merged backup or custody proof.
const zlib=require('node:zlib'),{identity,fields,isId,isHash,fail,hash,packBackup}=require('../remote/contract.cjs'),{stateHash}=require('./archive.cjs');
const PART=256*1024,MAX_RAW=24*1024*1024,MAX_SOURCES=16,BUDGET=8*1024*1024;
function sourceViews(v){
 const sources=[];let total=0;const ids=new Set();for(const s of v.packedSources){fields(s,['revisionId','snapshot','snapshotHash','backupHash']);if(!isId(s.revisionId)||ids.has(s.revisionId)||typeof s.snapshot!=='string'||hash(s.snapshot)!==s.snapshotHash)fail('data-loss','Fuente duplicada o alterada.');ids.add(s.revisionId);let e;try{e=JSON.parse(s.snapshot);}catch{fail('data-loss','Snapshot inválido.');}if(e.format!=='fullhouse-remote-v1'||!Array.isArray(e.attachments)||!e.data?.logs)fail('data-loss','Formato de fuente inválido.');for(const a of e.attachments){const src=v.photos[a.sha256];if(typeof src!=='string'||hash(src)!==a.sha256||Buffer.byteLength(src)!==a.bytes||!e.data.logs[a.logKey]?.evidences?.[a.position])fail('data-loss','Fotografía ausente o alterada.');e.data.logs[a.logKey].evidences[a.position].src=src;}const backup=JSON.stringify(e.data),p=packBackup(backup);if(p.backupHash!==s.backupHash||p.snapshot.toString()!==s.snapshot)fail('data-loss','Reconstrucción de fuente distinta.');total+=Buffer.byteLength(backup);if(total>32*1024*1024)fail('resource-exhausted','Fuentes expandidas superan32MiB.');sources.push({revisionId:s.revisionId,backup,backupHash:s.backupHash});}return sources;
}
function validateBundle(v,uid){
 const {manifestHash,...body}=v;fields(body,['format','version','uid','throughSequence','after','next','packedSources','photos','gaps']);
 if(v.format!=='fullhouse-history-segment'||v.version!==1||v.uid!==uid||!Number.isSafeInteger(v.throughSequence)||v.throughSequence<1||![v.after,v.next].every(x=>x===null||isId(x))||!Array.isArray(v.packedSources)||v.packedSources.length>MAX_SOURCES||!v.photos||typeof v.photos!=='object'||Array.isArray(v.photos)||!Array.isArray(v.gaps)||v.gaps.some(x=>!isId(x))||!isHash(manifestHash)||stateHash(body)!==manifestHash||Buffer.byteLength(JSON.stringify(v))>MAX_RAW)fail('data-loss','Tramo histórico alterado o ajeno.');
 for(const [sha,src]of Object.entries(v.photos))if(!isHash(sha)||typeof src!=='string'||Buffer.byteLength(src)>2*1024*1024||hash(src)!==sha)fail('data-loss','Diccionario de imágenes inválido.');sourceViews(v);return v;
}
function createSegments({db,reader}){
 async function page(auth,input){
  const uid=identity(auth);fields(input,['after','throughSequence','part','segmentHash']);const {after,part,segmentHash}=input;
  if(!(after===null||isId(after))||!Number.isSafeInteger(part)||part<0||part>=64||!(segmentHash===null||isHash(segmentHash))||part>0&&!isHash(segmentHash))fail('invalid-argument','Cursor/parte inválidos.');
  const head=await db.doc(`users/${uid}/storage/head`).get();if(!head.exists)fail('failed-precondition','Cuenta sin revisión confirmada.');const through=input.throughSequence??head.data().sequence;
  if(!Number.isSafeInteger(through)||through<1||through>head.data().sequence)fail('invalid-argument','Frontera de exportación incompatible.');
  let q=db.collection(`users/${uid}/revisions`).orderBy('__name__').limit(MAX_SOURCES+1);if(after){const s=await db.doc(`users/${uid}/revisions/${after}`).get();if(!s.exists)fail('failed-precondition','Cursor desaparecido; conservar tramos anteriores.');q=q.startAfter(s);}
  const rows=(await q.get()).docs,packedSources=[],photos={},gaps=[];let bytes=0,expanded=0,last=after,consumed=0;
  for(const r of rows.slice(0,MAX_SOURCES)){
   if(r.data().uid!==uid||r.data().revisionId!==r.id||!Number.isSafeInteger(r.data().sequence)||r.data().sequence<1)fail('data-loss','Catálogo de revisión inválido.');if(r.data().sequence>through){last=r.id;consumed++;continue;}
   const retired=await db.doc(`users/${uid}/lifecycleRetired/${r.id}`).get();if(retired.exists){if(retired.data().state!=='retired')fail('unavailable','Retirada en curso; conservar cursor.');gaps.push(r.id);last=r.id;consumed++;continue;}
   const source=await reader.read(auth,{revisionId:r.id}),p=packBackup(source.backup),size=p.snapshot.length,full=Buffer.byteLength(source.backup),newMedia=[...p.photos].filter(([sha])=>!Object.hasOwn(photos,sha)).reduce((n,[,b])=>n+b.length,0);if(packedSources.length&&(bytes+size+newMedia>BUDGET||expanded+full>32*1024*1024))break;packedSources.push({revisionId:r.id,snapshot:p.snapshot.toString(),snapshotHash:p.snapshotHash,backupHash:p.backupHash});for(const [sha,b]of p.photos)photos[sha]=b.toString();bytes+=size+newMedia;expanded+=full;last=r.id;consumed++;
  }
  const next=consumed<rows.length?last:null,body={format:'fullhouse-history-segment',version:1,uid,throughSequence:through,after,next,packedSources,photos,gaps},bundle={...body,manifestHash:stateHash(body)};validateBundle(bundle,uid);
  const raw=Buffer.from(JSON.stringify(bundle)),gzip=zlib.gzipSync(raw,{level:6}),sha256=hash(gzip),parts=Math.ceil(gzip.length/PART);if(parts>64||part>=parts)fail('resource-exhausted','Parte fuera del tramo.');if(segmentHash&&segmentHash!==sha256)fail('failed-precondition','Tramo cambió; no unir partes distintas.');
  return {format:'fullhouse-segment-part',version:1,uid,after,next,throughSequence:through,part,parts,sha256,rawBytes:raw.length,manifestHash:bundle.manifestHash,body:gzip.subarray(part*PART,(part+1)*PART).toString('base64')};
 }
 return {page};
}
module.exports={PART,MAX_RAW,MAX_SOURCES,validateBundle,sourceViews,createSegments};
