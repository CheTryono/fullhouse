'use strict';
const {validateIdentity}=require('./policy.cjs');
const {createStripe}=require('./stripe.cjs');
const {createService,firestoreStore}=require('./service.cjs');
const {commercialPurchase}=require('./commercial-purchase.cjs');
const {purchaseEvents}=require('./purchase-events.cjs');
const {purchaseCustomers}=require('./purchase-customer.cjs');
const {handlers}=require('./runtime.cjs');

// Buildable candidate wiring. The closed Functions entry never calls this.
// A future authorized entry must attest project and service identities
// independently before passing their credentials to these factories.
const externalFirstPurchaseAccepted=false;
function makeUser({config,project,db,auth,appCheck,secretKey,firstPurchase}){
 validateIdentity(config,project);
 const provider=createStripe({config,secretKey,role:'user'});
 const store=firestoreStore(db);
 const service=createService({config,provider,store});
 // This flag is intentionally a source-level release gate, not a runtime
 // environment switch or a replacement for signed per-purchase authority.
 const initialPurchase=externalFirstPurchaseAccepted&&firstPurchase?commercialPurchase({
  config:{...config,oneTimePriceId:firstPurchase.priceId},store,
  authority:firstPurchase.authority,executionAccepted:true,
  customers:firstPurchase.customerKey&&[secretKey,firstPurchase.checkoutKey,firstPurchase.readKey].every(
   key=>key!==firstPurchase.customerKey)?purchaseCustomers({
   config,store,executionAccepted:true,provider:require('./initial-stripe.cjs').createCommercialCustomerProvider({
    config,secretKey:firstPurchase.customerKey})
  }):undefined,
  provider:require('./initial-stripe.cjs').createCommercialInitialStripe({
   config:{...config,oneTimePriceId:firstPurchase.priceId},
   checkoutKey:firstPurchase.checkoutKey,readKey:firstPurchase.readKey})
 }):undefined;
 return handlers({config,project,service,initialPurchase,commercialPayments:false,
  verifyAuth:(token,revoked)=>auth.verifyIdToken(token,revoked),
  verifyAppCheck:token=>appCheck.verifyToken(token)}).user;
}
function makeWebhook({config,project,db,secretKey,webhookSecret,firstPurchase}){
 validateIdentity(config,project);
 const provider=createStripe({config,secretKey,role:'reconcile'});
 const store=firestoreStore(db);
 const service=createService({config,provider,store});
 const purchase=externalFirstPurchaseAccepted&&firstPurchase?commercialPurchase({
  config:{...config,oneTimePriceId:firstPurchase.priceId},store,
  authority:firstPurchase.authority,executionAccepted:true,
  provider:require('./initial-stripe.cjs').createCommercialInitialReader({
   config:{...config,oneTimePriceId:firstPurchase.priceId},readKey:firstPurchase.readKey})
 }):undefined;
 const initialEvents=purchase?purchaseEvents({store,config,purchase}):undefined;
 return handlers({config,project,service,webhookSecret,initialEvents}).webhook;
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
module.exports={...require('./individual-runtime.cjs'),...require('./fiscal-register.cjs'),...require('./individual-config.cjs'),...require('./entitlement.cjs'),...require('./entitlement-transport.cjs'),...require('./commercial-drain.cjs'),...require('./purchase-events.cjs'),...require('./purchase-customer.cjs'),commercialPurchase,makeUser,makeWebhook,makeOperator,...require('./worker.cjs'),...require('./mail.cjs'),...require('./operations.cjs'),...require('./collection.cjs'),...require('./scheduler.cjs'),...require('./first-purchase.cjs'),...require('./protected-renewal.cjs'),...require('./initial-checkout.cjs'),...require('./initial-stripe.cjs')};
