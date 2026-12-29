import { initializeApp, type FirebaseOptions, type FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserSessionPersistence, inMemoryPersistence, connectAuthEmulator,
  onIdTokenChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, sendEmailVerification, sendPasswordResetEmail, reload, getIdToken,
  applyActionCode, checkActionCode, verifyPasswordResetCode, confirmPasswordReset, type User } from 'firebase/auth';
export interface RuntimeConfig {firebase:FirebaseOptions; emulatorUrl?:string}
export function validateConfig(value:unknown,hostname:string):RuntimeConfig {
  const c=value as RuntimeConfig;
  if(!c||typeof c!=='object'||Object.keys(c).some(k=>!['firebase','emulatorUrl'].includes(k))||!c.firebase||typeof c.firebase!=='object')throw Error('Configuración Firebase pendiente.');
  const allowed=['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'];
  if(Object.keys(c.firebase).some(k=>!allowed.includes(k))||Object.values(c.firebase).some(v=>typeof v!=='string')||['apiKey','authDomain','projectId','appId'].some(k=>!c.firebase[k as keyof FirebaseOptions]||/YOUR_|REPLACE|CHANGEME/.test(c.firebase[k as keyof FirebaseOptions] as string)))throw Error('Configuración Firebase incompleta.');
  if(c.emulatorUrl){const u=new URL(c.emulatorUrl);if(!['localhost','127.0.0.1','[::1]'].includes(hostname)||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.protocol!=='http:'||u.username||u.password||u.search||u.hash||u.pathname!=='/'||!c.firebase.projectId?.startsWith('demo-'))throw Error('El emulador solo se permite en loopback con un proyecto demo-.');}
  return {firebase:{...c.firebase},...(c.emulatorUrl?{emulatorUrl:c.emulatorUrl}:{})};
}
export async function connectFirebase(config:RuntimeConfig,memoryOnly=false,instance?:FirebaseApp){
  const app=instance??initializeApp(config.firebase),auth=getAuth(app);
  auth.languageCode='es';
  if(config.emulatorUrl)connectAuthEmulator(auth,config.emulatorUrl,{disableWarnings:true});
  await setPersistence(auth,memoryOnly?inMemoryPersistence:browserSessionPersistence);
  return {
    get user(){return auth.currentUser;},
    watch(listener:(user:User|null)=>void,onError:(e:unknown)=>void){return onIdTokenChanged(auth,listener,onError);},
    async register(email:string,password:string){return (await createUserWithEmailAndPassword(auth,email,password)).user;},
    async login(email:string,password:string){return (await signInWithEmailAndPassword(auth,email,password)).user;},
    logout:()=>signOut(auth),
    async verification(){if(!auth.currentUser)throw Error('Sin sesión');await sendEmailVerification(auth.currentUser,{url:location.origin+'/',handleCodeInApp:false});},
    async refresh(){if(!auth.currentUser)return;await reload(auth.currentUser);await getIdToken(auth.currentUser,true);},
    reset:(email:string)=>sendPasswordResetEmail(auth,email,{url:location.origin+'/',handleCodeInApp:false}),
    async apply(code:string){const action=await checkActionCode(auth,code);if(action.operation!=='VERIFY_EMAIL')throw {code:'auth/invalid-action-code'};await applyActionCode(auth,code);},
    resetEmail:(code:string)=>verifyPasswordResetCode(auth,code),
    confirmReset:(code:string,password:string)=>confirmPasswordReset(auth,code,password)
  };
}
export type AuthPort=Awaited<ReturnType<typeof connectFirebase>>;
