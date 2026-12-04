'use strict';
const zlib=require('node:zlib');
const {hash,fail,isId,parseBackup}=require('../remote/contract.cjs');
const MAX_RAW=32*1024*1024,MAX_ITEMS=2000;
const canonical=v=>v&&typeof v==='object'?(Array.isArray(v)?v.map(canonical):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]))):v;
const stateHash=v=>hash(JSON.stringify(canonical(v)));
function encode(uid,items,revisions){
 if(!/^[\w-]{1,128}$/.test(uid)||items.length>MAX_ITEMS||revisions.length>500)fail('resource-exhausted','Archivo fuera del presupuesto; dividir el tramo.');
 const entries=items.map(x=>({name:x.name,sha256:hash(x.bytes),size:x.bytes.length,generation:x.generation,body:x.bytes.toString('base64')}));
 const value={format:'fullhouse-lifecycle-archive',version:1,uid,coverage:'exact-available-revisions-not-invented-history',entries,revisions};
 const raw=Buffer.from(JSON.stringify(value));if(raw.length>MAX_RAW)fail('resource-exhausted','Archivo supera 32 MiB descomprimidos; no se autoriza compactación parcial.');
 const bytes=zlib.gzipSync(raw,{level:6});return {bytes,sha256:hash(bytes),rawHash:hash(raw),size:bytes.length};
}
function decode(uid,bytes,sha){
 if(bytes.length>MAX_RAW||hash(bytes)!==sha)fail('data-loss','Archivo alterado.');let v;
 try{v=JSON.parse(zlib.gunzipSync(bytes,{maxOutputLength:MAX_RAW}).toString());}catch{fail('data-loss','Archivo no recuperable o fuera del presupuesto.');}
 if(v.format!=='fullhouse-lifecycle-archive'||v.version!==1||v.uid!==uid||!Array.isArray(v.entries)||v.entries.length>MAX_ITEMS||!Array.isArray(v.revisions)||v.revisions.length>500)fail('data-loss','Archivo de otro propietario o incompatible.');
 const seen=new Set();for(const e of v.entries){if(typeof e.name!=='string'||!e.name.startsWith('users/'+uid+'/')||e.name.includes('..')||seen.has(e.name)||!Number.isSafeInteger(e.size)||e.size<0||typeof e.body!=='string'||e.size>MAX_RAW)fail('data-loss','Referencia de archivo inválida.');seen.add(e.name);const b=Buffer.from(e.body,'base64');if(b.length!==e.size||b.toString('base64')!==e.body||hash(b)!==e.sha256)fail('data-loss','Huella de entrada inválida.');}
 return v;
}
// Every source revision stays separate: conflicting facts are not merged.
function portable(revisions){
 const seen=new Set();return {format:'fullhouse-history-archive',version:1,coverage:'all-available-sources-with-explicit-gaps',sources:revisions.map(r=>{if(!isId(r.revisionId)||seen.has(r.revisionId)||hash(r.backup)!==r.backupHash)fail('data-loss','Revisión duplicada o alterada.');seen.add(r.revisionId);parseBackup(r.backup);return {...r};})};
}
module.exports={MAX_RAW,MAX_ITEMS,stateHash,encode,decode,portable};
