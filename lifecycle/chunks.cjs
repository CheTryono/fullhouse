'use strict';
// Immutable byte chunks, independent of JSON semantics; reconstruction preserves
// original field order, encodings and exact v1 receipt hashes.
const zlib=require('node:zlib'),{hash,fail,isHash}=require('../remote/contract.cjs');
const MIN=1024,MAX=8192,VERSION=1,GEAR=Array.from({length:256},(_,i)=>parseInt(hash(Buffer.from([i])).slice(0,8),16)>>>0);
function split(bytes){
 const chunks=[];let start=0,rolling=0;
 for(let i=0;i<bytes.length;i++){rolling=((rolling<<1)+GEAR[bytes[i]])>>>0;const size=i-start+1;if(size>=MAX||size>=MIN&&(rolling&2047)===0){chunks.push(bytes.subarray(start,i+1));start=i+1;rolling=0;}}
 if(start<bytes.length)chunks.push(bytes.subarray(start));return chunks;
}
function encodeObject(name,generation,bytes,{known=()=>false}={}){const chunks=split(bytes).map(raw=>{const sha256=hash(raw);return {sha256,size:raw.length,bytes:known(sha256)?null:zlib.gzipSync(raw,{level:6})};});return {entry:{version:VERSION,name,generation,size:bytes.length,sha256:hash(bytes),chunks:chunks.map(({sha256,size})=>({sha256,size}))},chunks};}
async function decodeObject(entry,read){
 if(entry.version!==VERSION||!isHash(entry.sha256)||!Number.isSafeInteger(entry.size)||entry.size<0||entry.size>32*1024*1024||!Array.isArray(entry.chunks)||entry.chunks.length>32768)fail('data-loss','Manifiesto de fragmentos incompatible.');
 const buffers=[];let total=0;for(const c of entry.chunks){if(!isHash(c.sha256)||!Number.isSafeInteger(c.size)||c.size<1||c.size>MAX||(total+=c.size)>entry.size)fail('data-loss','Fragmento inválido.');let raw;try{raw=zlib.gunzipSync(await read(c.sha256),{maxOutputLength:MAX});}catch{fail('data-loss','Fragmento incompleto o alterado.');}if(raw.length!==c.size||hash(raw)!==c.sha256)fail('data-loss','Huella de fragmento incorrecta.');buffers.push(raw);}
 const bytes=Buffer.concat(buffers);if(bytes.length!==entry.size||hash(bytes)!==entry.sha256)fail('data-loss','Objeto reconstruido distinto del original.');return bytes;
}
module.exports={MIN,MAX,VERSION,split,encodeObject,decodeObject};
