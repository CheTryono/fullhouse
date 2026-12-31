'use strict';

const targets=require('./aldante-gen2-targets.cjs');

function launchRoutes(){
 return Object.fromEntries(Object.entries(targets).map(([role,[project,id]])=>{
  const edge=['storage','user','webhook'].includes(role);
  return [role,{project,id,ingress:edge?'ALLOW_ALL':'ALLOW_INTERNAL_ONLY',
   ...(edge?{url:`https://us-central1-${project}.cloudfunctions.net/${id}`}:{}),
   guard:role==='webhook'?'stripe-signature':edge?'data-auth-and-app-check':'internal-oidc'}];
 }));
}

if(require.main===module)console.log(JSON.stringify({authorized:false,routes:launchRoutes()},null,2));
module.exports={launchRoutes};
