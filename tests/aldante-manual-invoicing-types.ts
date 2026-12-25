// Compile against the installed and locked Stripe SDK. This fixture makes no requests.
import type Stripe from '../billing/node_modules/stripe';

const subscription = {
  customer: 'cus_fixture', items: [{price:'price_fixture',quantity:1}],
  collection_method: 'send_invoice', days_until_due: 7, billing_mode:{type:'flexible'},
} satisfies Stripe.SubscriptionCreateParams;
const standaloneInvoice = {
  customer: 'cus_fixture', collection_method: 'send_invoice', days_until_due: 7, auto_advance:false,
} satisfies Stripe.InvoiceCreateParams;
const hold = {auto_advance:false} satisfies Stripe.InvoiceUpdateParams;
const finalize = {auto_advance:false} satisfies Stripe.InvoiceFinalizeInvoiceParams;
const listPayments = {invoice:'in_fixture',limit:20} satisfies Stripe.InvoicePaymentListParams;

// @ts-expect-error auto_advance is an invoice control, not a subscription create field.
const invalidSubscription:Stripe.SubscriptionCreateParams = {customer:'cus_fixture',auto_advance:false};
// @ts-expect-error Checkout subscription_data cannot set collection_method.
const invalidCheckout:NonNullable<Stripe.Checkout.SessionCreateParams['subscription_data']> = {collection_method:'send_invoice'};
// @ts-expect-error Checkout subscription_data cannot disable invoice advancement.
const invalidCheckoutHold:NonNullable<Stripe.Checkout.SessionCreateParams['subscription_data']> = {auto_advance:false};
void [subscription,standaloneInvoice,hold,finalize,listPayments,invalidSubscription,invalidCheckout,invalidCheckoutHold];
