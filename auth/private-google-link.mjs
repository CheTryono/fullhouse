import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,inMemoryPersistence,linkWithPopup,setPersistence,signInWithEmailAndPassword,signInWithPopup,signOut} from 'firebase/auth';
import {getToken,initializeAppCheck,ReCaptchaEnterpriseProvider} from 'firebase/app-check';
import {privateLink} from './private-link-core.cjs';

const config=ALDANTE_PRIVATE_LINK_CONFIG;
const status=document.querySelector('[role=status]');
const form=document.querySelector('form');
const messages={
 'a-password-verified':'Sesión de A verificada. Puedes solicitar el vínculo.',
 'b-independent':'Sesión independiente de B verificada.',
 'a-linked':'Vínculo de Google verificado. Cierra sesión antes de comprobar el acceso con Google.',
 'a-google-verified':'Acceso con Google verificado. Se conservó el UID de A.'
};
async function start(){
 if(location.origin!==config.origin)throw Error();
 const app=initializeApp(config.firebase);
 const appCheck=initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(config.siteKey),isTokenAutoRefreshEnabled:true});
 const auth=getAuth(app);
 await setPersistence(auth,inMemoryPersistence);
 await auth.authStateReady();
 const google=()=>{
  const provider=new GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  return provider;
 };
 const link=privateLink({...config,ports:{
  current:()=>auth.currentUser,password:(email,secret)=>signInWithEmailAndPassword(auth,email,secret),
  link:user=>linkWithPopup(user,google()),google:()=>signInWithPopup(auth,google()),logout:()=>signOut(auth)
 }});
 let busy=false;
 const wire=(element,event,action)=>element.addEventListener(event,async ev=>{
  ev.preventDefault();
  if(busy)return;
  busy=true;
  status.textContent='Comprobando…';
  try{const result=await action();status.textContent=messages[result]??'Sesión cerrada.';}
  catch{status.textContent='No se verificó la operación. Revisa la sesión, el proveedor y el dominio antes de continuar.';}
  finally{busy=false;form.elements.password.value='';}
 });
 wire(form,'submit',async()=>{
  const {email,password,account}=form.elements;
  const role=account.value,address=email.value,secret=password.value;
  password.value='';
  if(!(await getToken(appCheck,true)).token)throw Error();
  return link.password(address,secret,role);
 });
 wire(document.querySelector('#link'),'click',()=>link.link());
 wire(document.querySelector('#google'),'click',()=>link.google());
 wire(document.querySelector('#logout'),'click',()=>link.logout());
 document.querySelector('main').hidden=false;
}
start().catch(()=>{status.textContent='Herramienta bloqueada. Comprueba el origen autorizado y la ficha local.';});
