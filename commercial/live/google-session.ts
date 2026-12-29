import {initializeApp,type FirebaseOptions} from 'firebase/app';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'firebase/app-check';
import {getAuth,GoogleAuthProvider,onIdTokenChanged,setPersistence,browserSessionPersistence,
  signInWithPopup,reauthenticateWithPopup,signOut} from 'firebase/auth';
import type {AuthPort} from '../../auth/firebase';

export async function googleSession(options:FirebaseOptions,siteKey:string,realm:'finance'|'data'){
  const app=initializeApp(options,'aldante-commercial-'+realm);
  const auth=getAuth(app);
  auth.languageCode='es';
  await setPersistence(auth,browserSessionPersistence);
  let appCheck:ReturnType<typeof initializeAppCheck>|undefined;
  return {
    get user(){return auth.currentUser;},
    watch:onIdTokenChanged.bind(null,auth),
    async authenticate(){
      const provider=new GoogleAuthProvider();
      provider.setCustomParameters({prompt:'select_account'});
      const current=auth.currentUser;
      if(current){
        await reauthenticateWithPopup(current,provider);
        await current.getIdToken(true);
      }else await signInWithPopup(auth,provider);
    },
    signOut:()=>signOut(auth),
    async check(){
      appCheck??=initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(siteKey),isTokenAutoRefreshEnabled:true});
      return (await getToken(appCheck,false)).token;
    }
  };
}

export type AccountPort=Pick<AuthPort,'user'|'watch'>;
