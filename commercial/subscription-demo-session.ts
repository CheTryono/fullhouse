// Only a fictitious loopback session capability. Never used by Firebase or Stripe.
export const DEMO_SESSION_KEY='fullhouse-financial-demo:v1:tab-session';
export function demoSession(storage:Storage,origin=location.origin){
 const valid=(v:any)=>v?.version===1&&v.origin===origin&&typeof v.token==='string'&&/^[a-f0-9]{48}$/.test(v.token);
 return{read(){try{const v=JSON.parse(storage.getItem(DEMO_SESSION_KEY)||'null');return valid(v)?v.token:null;}catch{return null;}},save(token:string){if(!valid({version:1,origin,token}))throw Error('Sesión ficticia incompatible.');try{storage.setItem(DEMO_SESSION_KEY,JSON.stringify({version:1,origin,token}));return true;}catch{return false;}},clear(){try{storage.removeItem(DEMO_SESSION_KEY);}catch{/* No logout success may rely on removing an inaccessible key: the server revokes it. */}}};
}
