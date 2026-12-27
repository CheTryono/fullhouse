'use strict';
const {validateIdentity}=require('./policy.cjs');
const {createStripe}=require('./stripe.cjs');
const {createService,firestoreStore}=require('./service.cjs');
const {handlers}=require('./runtime.cjs');
const {POLICY:collectionPolicy}=require('./collection.cjs');

// Buildable candidate wiring. The closed Functions entry never calls this.
// A future authorized entry must attest project and service identities
// independently before passing their credentials to these factories.
function makeUser({config,project,db,auth,appCheck,secretKey}){
 validateIdentity(config,project);
 const provider=createStripe({config,secretKey,role:'user'});
 const service=createService({config,provider,store:firestoreStore(db)});
 return handlers({config,project,service,commercialPayments:collectionPolicy.externalAccepted,
  verifyAuth:(token,revoked)=>auth.verifyIdToken(token,revoked),
  verifyAppCheck:token=>appCheck.verifyToken(token)}).user;
}
function makeWebhook({config,project,db,secretKey,webhookSecret}){
 validateIdentity(config,project);
 const provider=createStripe({config,secretKey,role:'reconcile'});
 const service=createService({config,provider,store:firestoreStore(db)});
 return handlers({config,project,service,webhookSecret}).webhook;
}
function makeOperator({config,project,db,reconcileKey,operatorKey,serviceAccount,kind}){
 validateIdentity(config,project);
 if(!['renewal','settlement'].includes(kind)||operatorKey===reconcileKey||
    serviceAccount!=='aldante-billing-'+kind+'@'+project+'.iam.gserviceaccount.com')throw Error('Operator identity differs.');
 const store=firestoreStore(db);
 const provider=createStripe({config,secretKey:reconcileKey,role:'reconcile'});
 const operator=createStripe({config,secretKey:operatorKey,role:kind+'-operator'});
 return {store,operator,service:createService({config,store,provider})};
}
module.exports={makeUser,makeWebhook,makeOperator,...require('./worker.cjs'),...require('./mail.cjs'),...require('./operations.cjs'),...require('./collection.cjs'),...require('./scheduler.cjs'),...require('./first-purchase.cjs'),...require('./protected-renewal.cjs'),...require('./initial-checkout.cjs'),...require('./initial-stripe.cjs')};
