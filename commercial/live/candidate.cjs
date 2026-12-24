'use strict';
const {validateIdentity}=require('./policy.cjs');
const {createStripe}=require('./stripe.cjs');
const {createService,firestoreStore}=require('./service.cjs');
const {handlers}=require('./runtime.cjs');

// Buildable candidate wiring. The closed Functions entry never calls this.
// A future authorized entry must attest project and service identities
// independently before passing their credentials to these factories.
function makeUser({config,project,db,auth,appCheck,secretKey}){
 validateIdentity(config,project);
 const provider=createStripe({config,secretKey,role:'user'});
 const service=createService({config,provider,store:firestoreStore(db)});
 return handlers({config,project,service,
  verifyAuth:(token,revoked)=>auth.verifyIdToken(token,revoked),
  verifyAppCheck:token=>appCheck.verifyToken(token)}).user;
}
function makeWebhook({config,project,db,secretKey,webhookSecret}){
 validateIdentity(config,project);
 const provider=createStripe({config,secretKey,role:'reconcile'});
 const service=createService({config,provider,store:firestoreStore(db)});
 return handlers({config,project,service,webhookSecret}).webhook;
}
module.exports={makeUser,makeWebhook,...require('./worker.cjs'),...require('./mail.cjs')};
