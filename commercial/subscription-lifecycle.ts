// One bounded refresh policy for the real candidate and the loopback simulator.
import type {financialAccess} from './subscription-financial';
export async function financialChannel(project:string,uid:string){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(project+':'+uid));return 'fullhouse-financial:v1:'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');}
export function financialLifecycle(access:ReturnType<typeof financialAccess>,active:()=>boolean,project:string,uid:string){
 let disposed=false,last=-Infinity,timer:ReturnType<typeof setTimeout>|undefined,channel:BroadcastChannel|null=null;
 const alive=()=>!disposed&&active();
 const refresh=()=>{if(!alive()||document.hidden)return;const wait=Math.max(0,5000-(Date.now()-last));if(wait){if(!timer)timer=setTimeout(()=>{timer=undefined;refresh();},wait);return;}last=Date.now();void access.check(true).catch(()=>{});};
 const changed=(broadcast=false)=>{if(!alive())return;access.invalidate();refresh();if(broadcast)channel?.postMessage({type:'changed'});};
 const focus=()=>{if(alive()){access.invalidate();refresh();}},visible=()=>{if(!document.hidden)focus();};
 window.addEventListener('focus',focus);document.addEventListener('visibilitychange',visible);const interval=setInterval(()=>{if(alive()&&!document.hidden)refresh();},30000);
 void financialChannel(project,uid).then(name=>{if(!alive()||typeof BroadcastChannel!=='function')return;channel=new BroadcastChannel(name);channel.onmessage=e=>{if(e.data?.type==='changed'&&Object.keys(e.data).length===1)changed();};});
 const stop=access.subscribe(()=>{const s=access.state();if(alive()&&!document.hidden&&!s.checking&&s.stale&&!s.retryInMs)refresh();});
 refresh();return{changed:()=>changed(true),dispose(){disposed=true;stop();clearInterval(interval);clearTimeout(timer);channel?.close();window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',visible);}};
}
