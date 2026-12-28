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

const pause = {pause_collection:{behavior:'keep_as_draft'}} satisfies Stripe.SubscriptionUpdateParams;
const clearPause = {pause_collection:''} satisfies Stripe.SubscriptionUpdateParams;
const clock = {frozen_time:1800000000,name:'Aldante renewal acceptance'} satisfies Stripe.TestHelpers.TestClockCreateParams;
const clockAdvance = {frozen_time:1800000300} satisfies Stripe.TestHelpers.TestClockAdvanceParams;
const clockCustomer = {test_clock:'clock_fixture'} satisfies Stripe.CustomerCreateParams;
// @ts-expect-error Endive's subscription creation params do not accept pause_collection.
const invalidInitialPause:Stripe.SubscriptionCreateParams = {pause_collection:{behavior:'keep_as_draft'}};
void [pause,clearPause,clock,clockAdvance,clockCustomer,invalidInitialPause];

const endiveFinalize = {auto_advance:false} satisfies Stripe.InvoiceFinalizeInvoiceParams;
const endivePay:Omit<Stripe.InvoicePayParams,'paid_out_of_band'> = {};
void [endiveFinalize,endivePay];

const oneTime = {
  mode:'payment', customer:'cus_fixture', allowed_payment_method_types:['card'],
  line_items:[{price:'price_fixture',quantity:1}],
  invoice_creation:{enabled:true},
  payment_intent_data:{setup_future_usage:'off_session'},
} satisfies Stripe.Checkout.SessionCreateParams;
const scheduled = {customer:'cus_fixture',phases:[{collection_method:'send_invoice',items:[{price:'price_fixture'}]}]} satisfies Stripe.SubscriptionScheduleCreateParams;
// @ts-expect-error No pause_collection on a Subscription Schedule phase.
const invalidSchedule:Stripe.SubscriptionScheduleCreateParams.Phase = {pause_collection:{behavior:'keep_as_draft'}};
void [oneTime,scheduled,invalidSchedule];

const firstTerms:Stripe.Checkout.SessionCreateParams.ConsentCollection={terms_of_service:'required'};
const responseCard=(session:Stripe.Checkout.Session)=>({
  effective:session.payment_method_types, configured:session.allowed_payment_method_types,
  terms:session.consent?.terms_of_service,
});
void [firstTerms,responseCard];

const noFutureCard = {
  saved_payment_method_options:{payment_method_save:'disabled'},
} satisfies Partial<Stripe.Checkout.SessionCreateParams>;
void noFutureCard;

const noSavedCardInventory = {customer:'cus_fixture',type:'card',limit:20} satisfies Stripe.PaymentMethodListParams;
void noSavedCardInventory;
