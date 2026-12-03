'use strict';
const {hash,fail}=require('../remote/contract.cjs');
const {stateHash}=require('./archive.cjs');
const compare=(a,b)=>a<b?-1:a>b?1:0;
function portable(value){if(value&&typeof value.toMillis==='function')return {_lifecycleTimestampMs:value.toMillis()};if(Array.isArray(value))return value.map(portable);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,portable(v)]));return value;}
function scope(uid){if(typeof uid!=='string'||!/^[-\w]{1,128}$/.test(uid))fail('invalid-argument','UID inválido.');return `users/${uid}/`;}
async function objectPages(bucket,uid,consume,{size=64}={}){
 const prefix=scope(uid);let pageToken,ordinal=0,root=stateHash(null),last='',seen=new Set();
 do{const [files,next]=await bucket.getFiles({prefix,autoPaginate:false,maxResults:size,...(pageToken?{pageToken}:{})});const rows=[];
  for(const f of files){const m=f.metadata?.generation&&f.metadata?.size!==undefined?f.metadata:(await f.getMetadata())[0],bytes=Number(m.size),generation=String(m.generation);if(!f.name.startsWith(prefix)||f.name.includes('..')||compare(f.name,last)<=0||!Number.isSafeInteger(bytes)||bytes<0||!/^\d+$/.test(generation))fail('data-loss','Página de objetos fuera de orden/UID o incompatible.');last=f.name;rows.push({name:f.name,generation,size:bytes});}
  if(!files.length&&next?.pageToken)fail('data-loss','Página vacía con continuación.');root=stateHash({root,rows});await consume(rows,{ordinal:ordinal++,root});pageToken=next?.pageToken;
  if(pageToken){if(seen.has(pageToken))fail('data-loss','Cursor repetido.');seen.add(pageToken);}
 }while(pageToken);return {root,pages:ordinal};
}
async function documentPages(db,path,consume,{size=64}={}){
 let after=null,ordinal=0,root=stateHash(null);while(true){let q=db.collection(path).orderBy('__name__').limit(size);if(after)q=q.startAfter(after);const page=await q.get();if(!page.docs.length)break;const rows=page.docs.map(s=>({path:s.ref.path,id:s.id,value:portable(s.data())}));if(after&&compare(rows[0].path,after.ref.path)<=0)fail('data-loss','Cursor de documentos no progresa.');root=stateHash({root,rows});await consume(rows,{ordinal:ordinal++,root});after=page.docs.at(-1);if(rows.length<size)break;}return {root,pages:ordinal};
}
async function inventory(db,bucket,uid){let objectCount=0,physicalBytes=0,snapshots=0,media=0,archives=0;const objects=await objectPages(bucket,uid,async rows=>{for(const r of rows){objectCount++;physicalBytes+=r.size;if(r.name.includes('/revisions/'))snapshots+=r.size;else if(r.name.includes('/photos/'))media+=r.size;else archives+=r.size;}});let revisionCount=0;const revisions=await documentPages(db,`users/${uid}/revisions`,async rows=>{revisionCount+=rows.length;});return {objectsRoot:objects.root,objectCount,physicalBytes,snapshots,media,archives,revisionsRoot:revisions.root,revisionCount};}
module.exports={portable,scope,compare,objectPages,documentPages,inventory};
