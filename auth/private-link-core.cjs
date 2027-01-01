'use strict';

const PROJECT='aldante-data';
const GOOGLE='google.com';

function privateLink({uidA,uidB,ports}){
 if(![uidA,uidB].every(uid=>typeof uid==='string'&&/^[\w-]{1,128}$/.test(uid))||uidA===uidB)
  throw Error('Invalid private account scope.');
 let linked=false,passwordUser,verifiedAt=0;
 async function verify(user,uid,provider){
  if(!user||user.uid!==uid||ports.current()!==user||user.emailVerified!==true)
   throw Error('Session outside private scope.');
  const {claims}=await user.getIdTokenResult(true);
  if(ports.current()!==user||claims.sub!==uid||claims.aud!==PROJECT||
     claims.iss!=='https://securetoken.google.com/'+PROJECT||claims.email_verified!==true||
     (provider&&claims.firebase?.sign_in_provider!==provider))throw Error('Unexpected session claims.');
 }
 async function password(email,secret,role){
  if(ports.current()||!['A','B'].includes(role))throw Error('Close the current session.');
  const uid=role==='A'?uidA:uidB;
  try{
   const user=(await ports.password(email,secret)).user;
   await verify(user,uid,'password');
   if(role==='A'){passwordUser=user;verifiedAt=Date.now();}
  }
  catch(error){await ports.logout();throw error;}
  return role==='A'?'a-password-verified':'b-independent';
 }
 async function checkLinked(user){
  await verify(user,uidA);
  if(!user.providerData?.some(provider=>provider.providerId===GOOGLE))throw Error('Google is not linked.');
  linked=true;
  return 'a-linked';
 }
 return {password,
  async link(){
   const user=ports.current();
   if(!user||user!==passwordUser||Date.now()-verifiedAt>120000)throw Error('Fresh A password session required.');
   if(user.providerData?.some(provider=>provider.providerId===GOOGLE))return checkLinked(user);
   return checkLinked((await ports.link(user)).user);
  },
  async google(){
   if(!linked||ports.current())throw Error('Confirm linkage and close the password session first.');
   try{await verify((await ports.google()).user,uidA,GOOGLE);}
   catch(error){await ports.logout();throw error;}
   return 'a-google-verified';
  },
  logout:()=>{passwordUser=undefined;verifiedAt=0;return ports.logout();}
 };
}

module.exports={privateLink};
