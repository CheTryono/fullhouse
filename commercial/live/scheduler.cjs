'use strict';
const {tick}=require('./operations.cjs');
const {hash}=require('../../remote/contract.cjs');
const {transition}=require('./renewal.cjs');

// A future private deployment must independently verify the Google ID token
// and restrict the transport invoker to the configured scheduler principal.
function makeScheduler({store,clock=Date.now,execute,verifyToken,audience,principal}){
 if(typeof audience!=='string'||typeof principal!=='string'||typeof verifyToken!=='function')throw Error('Scheduler identity pending.');
 return async (req,res)=>{
  res.set('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({error:'METHOD'});
  try{
   const header=req.headers.authorization;
   if(typeof header!=='string'||!/^Bearer [\w.-]{1,4096}$/.test(header))throw Error();
   const token=await verifyToken(header.slice(7),audience);
   if(!['https://accounts.google.com','accounts.google.com'].includes(token.iss)||token.aud!==audience||
      token.email!==principal||token.email_verified!==true)throw Error();
  }catch{return res.status(403).json({error:'SCHEDULER_IDENTITY'});}
  const startedAt=clock();
  try{
   const report=await tick({store,clock,execute});
   await heartbeat(store,{startedAt,finishedAt:clock(),state:'completed',report});
   return res.status(200).json(report);
  }catch{
   try{await heartbeat(store,{startedAt,finishedAt:clock(),state:'review'});}catch{/* Monitor absent heartbeat as well. */}
   return res.status(503).json({error:'SCHEDULER_REVIEW'});
  }
 };
}

function heartbeat(store,value){
 return store.transaction(async tx=>{
  const latest=await tx.get('scheduler','heartbeat');
  if(latest?.startedAt>value.startedAt||
     latest?.startedAt===value.startedAt&&(latest.state==='review'||latest.finishedAt>value.finishedAt))return;
  tx.put('scheduler','heartbeat',value);
 });
}
// Schedule only a known non-send, under the exact notice revision. An
// uncertain provider result remains claimed and has no retry transition.
function enqueueConfirmedRetry({store,noticeId,revision,dueAt}){
 if(typeof noticeId!=='string'||!(/^[a-f0-9]{64}$/).test(noticeId)||!Number.isSafeInteger(dueAt))
  throw Error('Invalid retry job.');
 return store.transaction(async tx=>{
  const row=await tx.get('notices',noticeId);
  if(row?.state!=='failed-transient'||row.revision!==revision)throw Error('Retry lacks confirmed failure.');
  const probe=transition(row,{type:'begin',at:dueAt,attempt:row.attempt,expectedRevision:revision});
  if(probe.state!=='sending')throw Error('Retry exceeds the notice window.');
  const id=hash(JSON.stringify(['send-retry-v1',noticeId,revision]));
  const previous=await tx.get('jobs',id);
  if(previous){
   if(previous.dueAt!==dueAt)throw Error('Retry schedule changed.');
   return id;
  }
  tx.put('jobs',id,{noticeId,kind:'send',dueAt,state:'queued',expectedRevision:revision});
  return id;
 });
}
module.exports={makeScheduler,enqueueConfirmedRetry};
