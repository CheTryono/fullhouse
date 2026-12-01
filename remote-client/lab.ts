import {connectFirebase} from '../auth/firebase';
import {PROJECT,RemoteSession} from './session';
import {DurableWorkStore} from './durable-store';
import {emulatorApi} from './transport';
import {startPlannerWorkspace} from './planner-workspace';
const host=location.hostname;
if(!['127.0.0.1','localhost','[::1]'].includes(host))throw Error('El laboratorio no se sirve fuera de loopback.');
const access=connectFirebase({firebase:{apiKey:'demo-key',authDomain:PROJECT+'.firebaseapp.com',projectId:PROJECT,appId:'demo-fullhouse-remote-web'},emulatorUrl:'http://127.0.0.1:9098'});
export async function simulateSessionLoss(){await (await access).logout();}
startPlannerWorkspace(access,{create:async(uid,current)=>{
 const store=new DurableWorkStore(uid),active=()=>current()?.uid===uid&&current()?.emailVerified===true;
 return {store,session:new RemoteSession(uid,store,emulatorApi(PROJECT,host,current,uid),active),active:()=>true};
}});
