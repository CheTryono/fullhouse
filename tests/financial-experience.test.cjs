'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto'),H=require('./helpers/financial.cjs');
function ts(file){const m={exports:{}};new Function('module','exports','require',require('esbuild').buildSync({entryPoints:[path.resolve(__dirname,'../'+file)],bundle:true,write:false,format:'cjs',platform:'node',target:'es2022'}).outputFiles[0].text)(m,m.exports,require);return m.exports;}
test('server distinguishes Customer-only, open Checkout, unresolved subscription, paid, canceled renewal and ended history',async()=>{const f=H.fixture();let v=await f.call('beta_A','status');assert.equal(v.financialState,'free');assert.equal(v.canManage,false);const checkout=await f.checkout(),id=new URL(checkout.url).pathname.split('/').pop();v=await f.call('beta_A','reconcile');assert.equal(v.financialState,'checkout');assert.equal(v.canManage,false);assert.equal(v.checkoutOpen,true);assert.equal((await f.checkout()).url,checkout.url);assert.equal(f.sim.checkouts.size,1);await f.event('beta_A','pending',id);v=await f.call('beta_A','reconcile');assert.equal(v.financialState,'subscription');assert.equal(v.plan,'free');assert.equal(v.canManage,true);assert.equal(v.canCheckout,false);await f.event('beta_A','pay',id);v=await f.call('beta_A','reconcile');assert.equal(v.plan,'premium');assert.equal(v.canResume,false);await f.event('beta_A','cancel');v=await f.call('beta_A','reconcile');assert.equal(v.canResume,true);await f.event('beta_A','expire');v=await f.call('beta_A','reconcile');assert.equal(v.financialState,'history');assert.equal(v.canManage,true);assert.equal(v.canCheckout,true);assert.equal(v.canResume,false);});
test('scheduled renewal resumes the same paid subscription without a new invoice, checkout, grant period or billing date',async()=>{const f=H.fixture(),x=await f.checkout(),id=new URL(x.url).pathname.split('/').pop();await f.event('beta_A','pay',id);const a=f.docs.get('billingAccounts/beta_A'),sub=f.sim.states.get(a.customerId).subscriptions[0],original=structuredClone(sub);await f.event('beta_A','cancel');await f.event('beta_A','resume');assert.equal(sub.id,original.id);assert.equal(sub.periodEndMs,original.periodEndMs);assert.deepEqual(sub.invoice,original.invoice);assert.equal(f.sim.checkouts.size,1);assert.equal(f.sim.states.get(a.customerId).subscriptions.length,1);const v=await f.call('beta_A','reconcile');assert.equal(v.cancelAtPeriodEnd,false);assert.equal(v.canResume,false);assert.equal(v.plan,'premium');assert.equal((await f.call('beta_B','status')).plan,'free');await assert.rejects(f.event('beta_A','resume'));await f.event('beta_A','cancel');await f.event('beta_A','dispute');await assert.rejects(f.event('beta_A','resume'));});
test('financial access invalidation retains display but cannot authorize an old response; refresh deduplicates and respects backoff',async()=>{const {financialAccess}=ts('commercial/subscription-financial.ts'),f=H.fixture(),v=await f.call('beta_A','status');let now=1000,n=0,release,fail=false;const a=financialAccess(async()=>{n++;if(fail)throw Error('offline');return new Promise(r=>release=()=>r(v));},()=>true,()=>now);const one=a.refresh(),two=a.refresh();release();await Promise.all([one,two]);assert.equal(n,1);assert(a.read());now+=31000;assert.equal(a.state().stale,true);const p=a.check(true);a.invalidate();release();await p;assert.equal(a.read(),null);assert.equal(a.display().billing.plan,'free');const fresh=a.check(true);release();await fresh;assert(a.read());fail=true;await assert.rejects(a.refresh());assert.equal(a.read(),null);assert.equal(a.display().billing.plan,'free');await a.check();assert.equal(n,4);assert(a.state().retryInMs>0);a.dispose();assert.equal(a.display(),null);});
test('fictitious session is tab/origin scoped, stores no password/email and never adopts PR55 entries',()=>{const {demoSession,DEMO_SESSION_KEY}=ts('commercial/subscription-demo-session.ts'),data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},a=demoSession(storage,'http://127.0.0.1:5173'),token=crypto.randomBytes(24).toString('hex');data.set('fullhouse-subscriptions-demo:session',token);assert.equal(a.read(),null);assert(a.save(token));assert.deepEqual(Object.keys(JSON.parse(data.get(DEMO_SESSION_KEY))).sort(),['origin','token','version']);assert.equal(a.read(),token);assert.equal(demoSession(storage,'http://127.0.0.1:5174').read(),null);assert.equal(demoSession({getItem(){throw Error('blocked');}},'x').read(),null);a.clear();assert.equal(a.read(),null);assert.throws(()=>a.save('real-token-not-accepted'));});
test('expanded documents and version bind consent; draft approval and changed legal hash cannot authorize Checkout',async()=>{const L=require('../commercial/legal-content.cjs'),f=H.fixture();for(const key of Object.keys(L.DOCUMENTS)){const html=L.html(L.legalBundle(),key);assert(html.includes('BORRADOR'));assert(html.includes('Content-Security-Policy'));assert(!html.includes('<script'));}f.s.legal={...H.legalSummary,approved:false};await assert.rejects(f.checkout());assert.equal(f.sim.customers.size,0);});

test('a previously verified subscription missing from the canonical inventory is attention, never a fresh acquisition',async()=>{const f=H.fixture(),x=await f.checkout(),id=new URL(x.url).pathname.split('/').pop();await f.event('beta_A','pay',id);const customer=f.docs.get('billingAccounts/beta_A').customerId;f.sim.states.get(customer).subscriptions=[];const v=await f.call('beta_A','reconcile');assert.equal(v.financialState,'subscription');assert.equal(v.paymentState,'attention');assert.equal(v.canCheckout,false);assert.equal(v.canManage,true);});
test('commercial drafts expose navigation, dates, numbered sections and escaped content without remote resources; version changes invalidate old consent',async()=>{const L=require('../commercial/legal-content.cjs'),draft=L.legalBundle();assert.equal(L.VERSION,'sandbox-terms-v2');assert.equal(draft.material.updated,'2026-12-12');for(const [key,d]of Object.entries(L.DOCUMENTS)){assert(d.sections.length>=5);const html=L.html(draft,key);assert(html.includes('aria-label="Índice de este documento"'));assert(html.includes('id="seccion-1"'));assert(!/<(?:script|iframe|img)\b|https?:\/\//.test(html));assert(html.includes('BORRADOR'));}const previous={...draft.material,version:'sandbox-terms-v1'};assert.notEqual(require('../remote/contract.cjs').hash(JSON.stringify(previous)),draft.documentHash);const f=H.fixture();await assert.rejects(f.call('beta_A','checkout',{operationId:crypto.randomUUID(),consent:{...H.consent,legalHash:'0'.repeat(64)}}));assert.equal(f.sim.customers.size,0);});

test('reconciliation and delayed signed events use the current schedule, keep paid access and isolate FIN-2',async()=>{
 const Stripe=require('../billing/node_modules/stripe'),f=H.fixture(),uid='beta_A';
 const checkout=await f.checkout(),session=new URL(checkout.url).pathname.split('/').pop();
 await f.event(uid,'pay',session);
 const customer=f.docs.get('billingAccounts/'+uid).customerId;
 const sub=f.sim.states.get(customer).subscriptions[0],end=sub.periodEndMs;
 assert.equal((await f.call(uid,'status')).cancelAtPeriodEnd,false);
 sub.cancelAtMs=end;
 sub.cancelAtPeriodEnd=false;
 const send=async(data,eventId=crypto.randomUUID().replaceAll('-',''))=>{
  const raw=JSON.stringify({id:'evt_'+eventId,type:'customer.subscription.updated',api_version:f.s.apiVersion,livemode:false,
   data:{object:{customer, ...data}}});
  return f.gateway.webhook(Buffer.from(raw),Stripe.webhooks.generateTestHeaderString({payload:raw,secret:f.secret}));
 };
 const old={cancel_at:null,cancel_at_period_end:false};
 await send(old);
 let v=await f.call(uid,'reconcile');
 assert.deepEqual([v.plan,v.cancelAtPeriodEnd,v.periodEndMs],['premium',true,end]);
 assert.equal((await f.call('beta_B','status')).plan,'free');
 assert(f.docs.get('billingAccounts/'+uid).notices.some(n=>n.type==='renewal-canceled'));
 const late={cancel_at:end/1000,cancel_at_period_end:false};
 sub.cancelAtMs=null;
 const eventId=crypto.randomUUID().replaceAll('-','');
 await send(late,eventId);
 assert.equal((await send(late,eventId)).duplicate,true);
 v=await f.call(uid,'status');
 assert.deepEqual([v.plan,v.cancelAtPeriodEnd,v.periodEndMs],['premium',false,end]);
 sub.cancelAtMs=end;
 await f.call(uid,'reconcile');
 f.advance(end);
 v=await f.call(uid,'status');
 assert.deepEqual([v.plan,v.paymentState,v.cancelAtPeriodEnd],['free','expired',false]);
 await f.event(uid,'expire');
 assert.equal((await f.call(uid,'status')).financialState,'history');
});
