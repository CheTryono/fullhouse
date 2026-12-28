'use strict';
const PREFIX={test:'cs_test_',live:'cs_live_'};
function checkoutId(value,mode){
 const prefix=PREFIX[mode];
 return typeof prefix==='string'&&typeof value==='string'&&value.startsWith(prefix)&&
  /^[A-Za-z0-9]{3,120}$/.test(value.slice(prefix.length));
}
const onlyCard=value=>Array.isArray(value)&&value.length===1&&value[0]==='card';
function cardCheckout(session){
 return onlyCard(session?.payment_method_types)&&
  (session.allowed_payment_method_types==null||onlyCard(session.allowed_payment_method_types));
}
function requireCheckoutId(value,mode){
 if(!checkoutId(value,mode))throw Error('Unexpected Checkout ID or mode.');
 return value;
}
module.exports={checkoutId,requireCheckoutId,cardCheckout};
