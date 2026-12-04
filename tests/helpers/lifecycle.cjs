'use strict';
const {memoryPorts}=require('./remote.cjs');
// Firestore/Storage-shaped deterministic ports, including generations and real
// deletion of port bytes. Not security-rules or IAM evidence.
function lifecyclePorts(){
 const p=memoryPorts(),originalDoc=p.db.doc.bind(p.db),originalTx=p.db.runTransaction.bind(p.db);let generation=0;
 const generations=new Map(),copy=v=>v&&typeof v.toMillis==='function'?v:structuredClone(v);
 function snapshot(path){return {exists:p.docs.has(path),id:path.split('/').at(-1),ref:doc(path),data:()=>p.docs.get(path)};}
 function collection(path,limit=Infinity,after=null,filter=null){return {path,where:(field,op,value)=>{if(op!=='==')throw Error('only equality');return collection(path,limit,after,{field,value});},limit:n=>collection(path,n,after,filter),orderBy:()=>collection(path,limit,after,filter),startAfter:s=>collection(path,limit,s.ref.path,filter),listDocuments:async()=>[...new Set([...p.docs.keys()].filter(k=>k.startsWith(path+'/')).map(k=>k.split('/').slice(0,path.split('/').length+1).join('/')))].sort().map(doc),get:async()=>query(path,limit,after,filter)};}
 function query(path,n,after=null,filter=null){const docs=[...p.docs.keys()].filter(k=>k.startsWith(path+'/')&&k.split('/').length===path.split('/').length+1&&(!after||k>after)&&(!filter||p.docs.get(k)?.[filter.field]===filter.value)).sort().slice(0,n).map(snapshot);return {docs,empty:!docs.length};}
 function doc(path){return {path,key:path,get:async()=>snapshot(path),set:async value=>p.docs.set(path,copy(value)),create:async value=>{if(p.docs.has(path))throw Error('exists');p.docs.set(path,copy(value));},delete:async()=>p.docs.delete(path),listCollections:async()=>[...new Set([...p.docs.keys()].filter(k=>k.startsWith(path+'/')).map(k=>k.split('/').slice(0,path.split('/').length+1).join('/')))].map(collection)};}
 p.db.doc=doc;p.db.collection=collection;
 p.db.runTransaction=fn=>originalTx(async tx=>fn({...tx,get:async r=>r.path&&r.key===undefined?query(r.path,1):tx.get(r),delete:r=>{tx.set(r,undefined);},set:tx.set,create:tx.create})).then(v=>{for(const[k,value]of p.docs)if(value===undefined)p.docs.delete(k);return v;});
 p.bucket.file=(name,fileOptions={})=>({name,async save(bytes,o){if(p.objects.has(name)&&o?.preconditionOpts?.ifGenerationMatch===0)throw Object.assign(Error('precondition'),{code:412});p.objects.set(name,Buffer.from(bytes));generations.set(name,String(++generation));},async getMetadata(){if(!p.objects.has(name))throw Object.assign(Error('missing'),{code:404});return[{generation:generations.get(name),size:String(p.objects.get(name).length)}];},async download(){if(!p.objects.has(name))throw Object.assign(Error('missing'),{code:404});return[Buffer.from(p.objects.get(name))];},async delete(){if(!p.objects.has(name))throw Object.assign(Error('missing'),{code:404});if(String(fileOptions.preconditionOpts?.ifGenerationMatch)!==generations.get(name))throw Object.assign(Error('generation'),{code:412});p.objects.delete(name);generations.delete(name);}});
 p.bucket.getFiles=async({prefix,maxResults=1000,pageToken})=>{const all=[...p.objects.keys()].filter(n=>n.startsWith(prefix)&&(!pageToken||n>pageToken)).sort(),selected=all.slice(0,maxResults);return[selected.map(n=>p.bucket.file(n)),all.length>maxResults?{pageToken:selected.at(-1)}:null];};
 let time=Date.UTC(2030,5,1);p.clock=()=>time;p.advance=days=>{time+=days*86400000;};p.now=()=>{const instant=time;return{toMillis:()=>instant};};
 const accounts=new Set(['life_A','life_B']);p.authAdmin={getUser:async uid=>{if(!accounts.has(uid))throw Object.assign(Error('missing'),{code:'auth/user-not-found'});return{uid};},deleteUser:async uid=>accounts.delete(uid),revokeRefreshTokens:async uid=>{if(!accounts.has(uid))throw Object.assign(Error('missing'),{code:'auth/user-not-found'});}};
 return p;
}
module.exports={lifecyclePorts};
