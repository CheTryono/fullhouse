'use strict';
const zlib=require('node:zlib'),{hash,fail}=require('../remote/contract.cjs'),C=require('./chunks.cjs'),{scope}=require('./pages.cjs');
// One index per archived object; legacy archive format remains readable. The
// runtime needs get only, never listing/deletion of bucket objects.
function createChunkStore({db,bucket}){
 const index=(uid,name)=>db.doc(`users/${uid}/lifecycleObjects/${hash(name)}`);
 async function immutable(name,bytes){const f=bucket.file(name);try{await f.save(bytes,{resumable:false,preconditionOpts:{ifGenerationMatch:0},metadata:{contentType:'application/gzip',cacheControl:'private,no-store'}});}catch(e){if(e.code!==412&&e.code!==409)throw e;}const [m]=await f.getMetadata(),[got]=await f.download();if(Number(m.size)!==bytes.length||!got.equals(bytes))fail('data-loss','Archivo inmutable no coincide.');return {name,sha256:hash(bytes),size:bytes.length,generation:String(m.generation)};}
 async function writePage(uid,jobId,page,objects){
  scope(uid);const entries=[];for(const o of objects){if(!o.name.startsWith(scope(uid)))fail('permission-denied','Objeto ajeno.');const encoded=C.encodeObject(o.name,o.generation,o.bytes);for(const chunk of encoded.chunks)await immutable(`${scope(uid)}archiveChunks/${chunk.sha256}.gz`,chunk.bytes);entries.push(encoded.entry);}
  const raw=Buffer.from(JSON.stringify({format:'fullhouse-chunk-page',version:1,uid,entries}));if(raw.length>1024*1024)fail('resource-exhausted','Página de manifiesto excedida; usar páginas menores.');const manifest=await immutable(`${scope(uid)}archiveManifests/${jobId}/${page}.gz`,zlib.gzipSync(raw));
  for(const e of entries){const ref=index(uid,e.name),old=await ref.get(),value={version:2,name:e.name,generation:e.generation,sha256:e.sha256,size:e.size,manifest};if(old.exists&&(old.data().name!==e.name||old.data().sha256!==e.sha256))fail('data-loss','Identidad original cambió.');await ref.set(value);}
  // Verify through the same reader used by old receipts, before removing bytes.
  for(const e of entries){const bytes=await read(uid,e.name);if(hash(bytes)!==e.sha256)fail('data-loss','Archivo no recuperable.');}return manifest;
 }
 async function descriptor(uid,name){if(!name.startsWith(scope(uid)))fail('permission-denied','Objeto ajeno.');const s=await index(uid,name).get();return s.exists?s.data():null;}
 async function read(uid,name){const d=await descriptor(uid,name);if(!d)return null;if(d.version!==2||d.name!==name||!d.manifest.name.startsWith(`${scope(uid)}archiveManifests/`))fail('data-loss','Índice de archivo incompatible.');const f=bucket.file(d.manifest.name),[m]=await f.getMetadata(),[bytes]=await f.download();if(Number(m.size)!==d.manifest.size||hash(bytes)!==d.manifest.sha256)fail('data-loss','Página de archivo alterada.');let v;try{v=JSON.parse(zlib.gunzipSync(bytes,{maxOutputLength:1024*1024}));}catch{fail('data-loss','Página no recuperable.');}const entry=v.entries?.find(e=>e.name===name);if(v.uid!==uid||v.version!==1||!entry||entry.sha256!==d.sha256||entry.size!==d.size)fail('data-loss','Origen de archivo incoherente.');return C.decodeObject(entry,async sha=>(await bucket.file(`${scope(uid)}archiveChunks/${sha}.gz`).download())[0]);}
 return {writePage,descriptor,read,immutable};
}
module.exports={createChunkStore};
