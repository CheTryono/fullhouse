'use strict';
// Separate data consent and plan. Never repins the historical beta baseline module.
const path=require('node:path'),P=require('./financial-staging-plan.cjs'),B=require('./build-private-beta.cjs'),old=require('./private-beta-ops.cjs'),approved=require('./approved-closed-release.cjs');
const PREVIOUS_IDENTITY=Object.freeze({revision:'remotev1-00014-vog',buildId:'4146d125-b63d-4d23-adf1-7de251c5dd0f',digest:'sha256:d0913d4c2999d91675230e58e97a1585949eb919dc2cf00b06dc9f983bc55cef',fingerprint:'bd52bdf5d3da7e5a4521f06a12f7c8b4b61a8e3aa6252078984c0d4f93462879',endpoint:approved.IDENTITY.endpoint});
// Owner-confirmed after the FIN Sandbox closure. The closed artifact is unchanged.
const IDENTITY=Object.freeze({
 revision:'remotev1-00016-gap',
 buildId:'de2e0a2e-140e-4585-bf00-211947efac4b',
 digest:'sha256:0f83d5563b4ce66e223f76e6e37e246dcced7736468924c4be843c61a729a7fa',
 fingerprint:'b7d136e19ae23dbf74e240753548cf0dfea7ddc1d6793f228a24e9d728e5277c',
 endpoint:'https://us-central1-fullhouse-staging.cloudfunctions.net/remoteV1'
});
const baseline={HASH:approved.HASH,IDENTITY,closed:approved.approved,assertBaseline(r){approved.assertVerified(r);if(Object.entries(IDENTITY).some(([k,v])=>r[k]!==v))throw Error('Solo base cerrada observada 00016-gap; no reutilizar autorizaciones históricas.');return r;}};
function prepare(c,{out=path.join(P.ROOT,'dist-financial-staging-data')}={}){
 P.configCheck(c);const r=B.prepare({out,candidate:true}),env={...r.env,FULLHOUSE_FINANCIAL_UIDS:JSON.stringify(c.testUIDs)},envFile=path.join(out,'runtime-financial.private.json');P.write(envFile,P.canonical(env));
 const releaseHash=P.hash(P.canonical({files:r.plan.files,env,controls:{...r.plan.controls,'scripts/financial-data-release.cjs':P.hash(require('node:fs').readFileSync(__filename))}}));
 const plan={...r.plan,profile:'financial-two-account-data-v1',envFile,releaseHash,base:IDENTITY,privateScope:c.testUIDs,protectedUIDs:c.protectedUIDs,args:r.plan.args.map(a=>a.startsWith('--env-vars-file=')?'--env-vars-file='+envFile:a.startsWith('--update-labels=')?a.replace(/fullhouse-release=[a-f0-9]{32}/,'fullhouse-release='+releaseHash.slice(0,32)):a)};delete plan.planHash;plan.planHash=P.hash(P.canonical(plan));
 return{...r,plan,env};
}
async function act(action,c,{command=null,...options}={}){
 if(command&&['admit','revoke'].includes(command.action)&&!c.testUIDs.includes(command.uid))throw Error('Solo FIN-1/FIN-2; no admitir/modificar cuentas históricas.');
 const r=prepare(c);return old.act(action,r,{...options,command,baseline,fresh:()=>prepare(c)});
}
module.exports={IDENTITY,PREVIOUS_IDENTITY,baseline,prepare,act};
if(require.main===module)(async()=>{const args=process.argv.slice(2);if(args.length>1||args[0]&&!/^--[a-z-]+$/.test(args[0]))throw Error('Una acción por invocación.');const c=P.load(),r=prepare(c);if(!args.length||args[0]==='--plan')return console.log(JSON.stringify({planHash:r.plan.planHash,releaseHash:r.plan.releaseHash,base:IDENTITY,mode:'PLAN_ONLY_NO_NETWORK'}));let command=null;const f=path.join(P.ROOT,'staging/private-beta-command.local.json');if(require('node:fs').existsSync(f))command=JSON.parse(require('node:fs').readFileSync(f,'utf8'));console.log(JSON.stringify(await act(args[0].slice(2),c,{command})));})().catch(e=>{console.error(e.message);process.exitCode=2;});
