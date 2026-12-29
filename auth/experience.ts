// Account presentation only. Firebase remains the authority; never logs secrets/codes.
import type {AuthPort} from './firebase';
import {authError} from './errors';
export type AccessMode='login'|'register'|'reset';
export function actionFailure(error:unknown){const code=(error as {code?:string})?.code;return code==='auth/invalid-action-code'||code==='auth/expired-action-code'?'exhausted':code==='auth/too-many-requests'?'blocked':'transient';}
export function actionInput(search:string){const q=new URLSearchParams(search),mode=q.get('mode')||'',code=q.get('oobCode')||'';return{active:q.has('mode')||q.has('oobCode'),mode,code,valid:['verifyEmail','resetPassword'].includes(mode)&&code.length>0&&code.length<=4096};}
export function passwordIssue(password:string,repeat:string){return password.length<8?'Usa al menos ocho caracteres.':password.length>128?'Usa como máximo 128 caracteres.':password!==repeat?'Las contraseñas no coinciden.':'';}
export interface ExperienceOptions {port:AuthPort|null;google?:()=>Promise<void>;externalLogout?:boolean;onUser?:(user:AuthPort['user'])=>void;canLogout?:()=>boolean;onActionEnd?:(mode?:AccessMode)=>void;kind:'local'|'remote'|'demo'}
export function mountAccess(root:HTMLElement,options:ExperienceOptions){
 const port=options.port;let observed=false,resetRequested=false,user:AuthPort['user']=null,busy=false,mode:AccessMode=new URLSearchParams(location.search).get('access')==='reset'?'reset':'login',registeredUid='',actionDone=false,resetChecked=false,actionGeneration=0;
 let actionFault:ReturnType<typeof actionFailure>|null=null;
 const action=actionInput(location.search);if(action.active)history.replaceState(null,'',location.pathname);
 const node=<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 root.replaceChildren();root.className='access-panel';root.id='auth-view';
 const title=node('h2','Entra a tu espacio'),intro=node('p'),feedback=node('p'),form=node('form'),account=node('section'),accountName=node('p'),verify=node('div'),nav=node('nav'),actionBox=node('section');feedback.id='auth-feedback';feedback.setAttribute('aria-live','polite');form.id='login';form.setAttribute('aria-label','Acceso a Aldante');nav.setAttribute('aria-label','Opciones de acceso');account.className='account-view';
 const resendAt=new Map<string,number>();let resendTimer=0;
 const controls:HTMLButtonElement[]=[],fields:HTMLInputElement[]=[];
 function button(text:string,fn:()=>void,id?:string){const b=node('button',text);b.type='button';b.className='btn secondary';if(id)b.id=id;b.onclick=fn;controls.push(b);return b;}
 function field(id:string,label:string,type:string,complete:string,parent:HTMLElement=form){const row=node('div'),l=node('label',label),wrap=node('div'),input=node('input');row.className='access-field';wrap.className='secret-wrap';l.htmlFor=id;input.id=id;input.name=id;input.type=type;input.required=true;input.setAttribute('autocomplete',complete);if(type==='password')input.maxLength=128;fields.push(input);wrap.append(input);if(type==='password'){const toggle=button('Mostrar',()=>{const show=input.type==='password';input.type=show?'text':'password';toggle.textContent=show?'Ocultar':'Mostrar';toggle.setAttribute('aria-pressed',String(show));});toggle.className='secret-toggle';toggle.setAttribute('aria-label','Mostrar u ocultar '+label.toLowerCase());toggle.setAttribute('aria-pressed','false');wrap.append(toggle);}row.append(l,wrap);parent.append(row);return{row,input};}
 const email=field('email','Correo electrónico','email','username'),password=field('password','Contraseña','password','current-password'),repeat=field('password-repeat','Repite la contraseña','password','new-password');
 const requirements=node('p','Usa entre 8 y 128 caracteres. Puedes pegar una contraseña de tu gestor. El servicio puede pedir requisitos adicionales.');requirements.id='password-requirements';requirements.className='field-hint';password.input.setAttribute('aria-describedby',requirements.id);repeat.input.setAttribute('aria-describedby',requirements.id);form.append(requirements);
 const submit=node('button','Iniciar sesión');submit.type='submit';submit.className='btn';controls.push(submit);form.append(submit);
 function say(text:string,error=false){feedback.textContent=text;feedback.className=error?'access-feedback error':'access-feedback';feedback.setAttribute('role',error?'alert':'status');}
 function updateResend(){
  window.clearTimeout(resendTimer);
  const until=resendAt.get(current()??'')??0,remaining=until-Date.now();
  resend.disabled=busy||!port||!observed||remaining>0;
  resendHint.textContent=remaining>0?'Puedes solicitar otro correo en '+Math.ceil(remaining/1000)+' s.':'';
  if(!verify.hidden&&remaining>0)resendTimer=window.setTimeout(updateResend,Math.min(remaining,1000));
 }
 function lock(value:boolean){busy=value;root.setAttribute('aria-busy',String(value||!!port&&!observed));for(const c of controls)c.disabled=value||!port||!observed;for(const f of fields)f.disabled=value||!port||!observed;submit.textContent=value?'Un momento…':mode==='register'?'Crear cuenta':mode==='reset'?'Enviar enlace':'Iniciar sesión';updateResend();}
 const clearSecrets=()=>{for(const f of fields)if(f.autocomplete.includes('password')){f.value='';f.type='password';}for(const b of Array.from(root.querySelectorAll<HTMLButtonElement>('.secret-toggle'))){b.textContent='Mostrar';b.setAttribute('aria-pressed','false');}};
 const current=()=>port?.user?.uid||null;
 async function run(fn:(scope:string|null)=>Promise<void>){if(busy||!port||!observed)return;const scope=current();lock(true);say('');try{await fn(scope);}catch(e){if(action.active){actionFault=actionFailure(e);if(actionFault==='exhausted'){action.code='';resetChecked=false;}}say(authError(e),true);}finally{clearSecrets();lock(false);render();}}
 function select(value:AccessMode){if(busy)return;mode=value;clearSecrets();say('');render();root.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});email.input.focus();}
 for(const [value,label,id]of [['login','Ya tengo cuenta','sign-in'],['register','Crear una cuenta','register'],['reset','Olvidé mi contraseña','reset-password']] as const){const b=button(label,()=>select(value),id);b.dataset.mode=value;nav.append(b);}
 if(options.google){const google=button('Continuar con Google',()=>{void run(async()=>options.google!());});nav.append(google);}
 const resend=button('Reenviar verificación',()=>{void run(async(scope)=>{if(!scope||user?.emailVerified||(resendAt.get(scope)??0)>Date.now())return;resendAt.set(scope,Date.now()+60000);await port!.verification();if(current()===scope)say('Se solicitó el correo de verificación. Revisa también la carpeta de correo no deseado.');});},'verify-email');
 const resendHint=node('p');resendHint.id='verification-resend-hint';resend.setAttribute('aria-describedby',resendHint.id);
 const refresh=button('Ya verifiqué mi correo',()=>{void run(async(scope)=>{await port!.refresh();if(current()===scope){user=port!.user;say(user?.emailVerified?'Correo verificado.':'El correo todavía no aparece verificado. Abre el enlace recibido y vuelve a comprobar.');options.onUser?.(user);}});},'refresh-email');
 verify.className='access-verification';
 verify.append(node('h3','Abre el correo de verificación'),node('p','Busca el mensaje de Aldante en tu bandeja de entrada. Si no aparece, revisa correo no deseado.'),node('p','Abre el enlace y vuelve aquí para comprobarlo. Si usaste otra dirección, cierra sesión e inicia con la cuenta correcta.'),refresh,resend,resendHint);
 const change=button('Cambiar contraseña',()=>{void run(async(scope)=>{if(!user?.email||current()!==user.uid)return;await port!.reset(user.email);if(current()===scope)say('Se solicitó un enlace para cambiar tu contraseña. Tu trabajo permanece en este dispositivo.');});});
 const logout=button('Cerrar sesión',()=>{if(options.externalLogout)return;if(options.canLogout&&!options.canLogout()){say('Tienes cambios por guardar. Puedes seguir aquí, guardarlos o descargar una copia antes de salir.',true);return;}void run(async()=>{await port!.logout();email.input.value='';say('Sesión cerrada.');});},'logout');account.append(accountName,verify,change,logout);
 form.onsubmit=event=>{event.preventDefault();if(!port||!observed||busy||user)return;if(!form.reportValidity())return;const address=email.input.value.trim(),secret=password.input.value,again=repeat.input.value,selected=mode;
  if(selected==='register'){const issue=passwordIssue(secret,again);if(issue){say(issue,true);return;}}
  void run(async()=>{if(selected==='register'){const result=await port.register(address,secret);registeredUid=result.uid;resendAt.set(result.uid,Date.now()+60000);try{await port.verification();say('Cuenta creada. Se solicitó el correo de verificación. El acceso a la beta requiere invitación.');}catch(e){say('La cuenta se creó, pero no se pudo solicitar la verificación. Puedes reenviarla. '+authError(e),true);}}
   else if(selected==='login')await port.login(address,secret);
   else{try{await port.reset(address);}catch(e){if((e as {code?:string}).code!=='auth/user-not-found')throw e;}say('Si existe una cuenta con ese correo, recibirás un enlace para recuperar el acceso.');}
  });};
 function clearAction(){action.code='';history.replaceState(null,'',location.pathname);}
 function returnToAccess(next?:AccessMode){if(busy)return;clearAction();action.active=false;actionDone=false;actionFault=null;if(next)mode=next;actionGeneration++;actionBox.replaceChildren();say('');render();options.onUser?.(port?.user||null);options.onActionEnd?.(next);}
 const back=button('Volver al acceso',()=>returnToAccess());
 const another=button('Solicitar un nuevo enlace',()=>returnToAccess(action.mode==='resetPassword'?'reset':'login'));
 function renderAction(){actionBox.replaceChildren();if(actionDone){actionBox.append(node('h2','Operación completada'),back);return;}
  if(actionFault==='exhausted'){actionBox.append(node('h2','Este enlace ya no funciona'),node('p','Está vencido, ya se utilizó o no es válido. Solicita otro enlace para continuar.'),another,back);return;}
  if(!action.valid){actionBox.append(node('h2','Enlace no compatible'),node('p','El enlace está incompleto o no es compatible. Solicita otro desde el acceso.'),back);return;}
  if(action.mode==='verifyEmail'){const accept=button('Confirmar mi correo',()=>{void run(async()=>{await port!.apply(action.code);clearAction();actionDone=true;say('Tu correo se confirmó. Vuelve al acceso para continuar.');try{await port!.refresh();}catch{say('El correo se confirmó, pero no pudimos actualizar la sesión. Vuelve a iniciar sesión.',true);}});});actionBox.append(node('h2','Confirmar correo'),node('p','Confirma que quieres verificar el correo indicado en el enlace.'),accept,back);}
  else{actionBox.append(node('h2','Cambiar contraseña'));if(!resetChecked){if(busy||!actionFault){actionBox.append(node('p','Comprobando tu enlace…'));return;}actionBox.append(node('p',actionFault==='blocked'?'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.':'No pudimos comprobar el enlace ahora. Puede ser un problema temporal; aún no sabemos si sigue vigente. Puedes volver a intentarlo.'));const retry=button(actionFault==='blocked'?'Comprobar más tarde':'Comprobar enlace',()=>{void checkReset();});actionBox.append(retry,another,back);return;}
   const f=node('form'),next=field('new-password','Nueva contraseña','password','new-password',f),again=field('new-password-repeat','Repite la contraseña','password','new-password',f),save=node('button','Guardar nueva contraseña');next.input.minLength=8;again.input.minLength=8;f.append(node('p','Usa entre 8 y 128 caracteres. Puedes pegar tu contraseña.'),save);save.type='submit';save.className='btn';controls.push(save);f.onsubmit=ev=>{ev.preventDefault();if(!f.reportValidity())return;const issue=passwordIssue(next.input.value,again.input.value);if(issue){say(issue,true);return;}const secret=next.input.value;void run(async()=>{await port!.confirmReset(action.code,secret);clearAction();actionDone=true;say('Contraseña actualizada. Puedes volver al acceso. No cerramos ni sustituimos trabajo pendiente.');});};actionBox.append(f,back);
  }
 }
 async function checkReset(){if(busy||!port||!observed)return;const generation=actionGeneration;await run(async()=>{await port.resetEmail(action.code);if(generation===actionGeneration)resetChecked=true;});}
 function render(){const hasAction=action.active;if(hasAction)form.remove();else if(port&&!form.isConnected)root.insertBefore(form,nav);form.hidden=!!user||hasAction;account.hidden=!user||hasAction;nav.hidden=!!user||hasAction;title.hidden=hasAction;intro.hidden=hasAction;actionBox.hidden=!hasAction;
  title.textContent=user?user.emailVerified?'Tu espacio personal':'Verifica tu correo':mode==='register'?'Crear cuenta':mode==='reset'?'Recuperar acceso':'Entrar a Aldante';
  intro.textContent=options.kind==='demo'?'DEMOSTRACIÓN · Solo datos ficticios. No escribas credenciales reales.':options.kind==='local'?'Este acceso conserva tus datos por cuenta en este navegador. No importa tu planificador anterior.':'Beta privada por invitación. Tus datos anteriores no se importan automáticamente.';
  password.row.hidden=mode==='reset';password.input.required=mode!=='reset';password.input.minLength=mode==='register'?8:1;password.input.autocomplete=mode==='register'?'new-password':'current-password';repeat.row.hidden=mode!=='register';repeat.input.required=mode==='register';requirements.hidden=mode!=='register';email.input.autocomplete=mode==='register'?'email':'username';for(const b of Array.from(nav.querySelectorAll<HTMLButtonElement>('button')))b.hidden=b.dataset.mode===mode;
  accountName.textContent=user?.email||'Tu cuenta';verify.hidden=!user||user.emailVerified;change.hidden=!user?.emailVerified;
  if(hasAction)renderAction();lock(busy);
 }
 if(port)root.append(title,intro,form,nav,account,actionBox,feedback);else root.append(title,intro,feedback);let stop=()=>{};
 if(port)stop=port.watch(value=>{if(!observed&&feedback.textContent==='Comprobando tu sesión…')say('');observed=true;const old=user?.uid;user=value;if(old!==user?.uid)clearSecrets();render();if(!action.active)options.onUser?.(user);if(action.active&&action.valid&&action.mode==='resetPassword'&&!resetRequested){resetRequested=true;void checkReset();}},()=>{observed=true;user=null;clearSecrets();say('No pudimos comprobar la sesión. Vuelve a iniciar sesión.',true);render();options.onUser?.(null);});
 else say('Este entorno de acceso todavía no está configurado o permanece cerrado. No se han abierto datos locales.',true);
 render();if(port&&!observed)say('Comprobando tu sesión…');
 return{workspaceReady:()=>{if(user?.emailVerified&&!feedback.classList.contains('error'))say('');},select,hasAction:()=>action.active,newAccount:(uid:string)=>{if(registeredUid!==uid)return false;registeredUid='';return true;},dispose:()=>{stop();window.clearTimeout(resendTimer);clearSecrets();}};
}
