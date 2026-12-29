export interface Subject {
  uid:string;
  email:string|null;
  emailVerified:boolean;
  getIdToken(forceRefresh?:boolean):Promise<string>;
}
export interface SessionPort<T extends Subject> {
  readonly user:T|null;
  check():Promise<string>;
  signOut():Promise<void>;
}

export function pairedSession<T extends Subject>(
  finance:SessionPort<T>, data:SessionPort<T>, endpoints:{finance:string;data:string}, fetcher=fetch
){
  let generation=0;
  let active:AbortController|undefined;
  let linked:{finance:string;data:string}|null=null;
  function invalidate(){
    generation++;
    active?.abort();
    linked=null;
  }
  function confirmed(){
    return !!linked&&finance.user?.uid===linked.finance&&data.user?.uid===linked.data&&
      finance.user.emailVerified&&data.user.emailVerified;
  }
  async function reconcile(action:'link'|'status'|'revoke'){
    invalidate();
    const expected=generation, f=finance.user, d=data.user;
    if(!f?.email||!d?.email||f.email!==d.email||!f.emailVerified||!d.emailVerified)
      throw Error('Utiliza la misma cuenta verificada en ambos accesos.');
    const controller=new AbortController();
    active=controller;
    const same=()=>expected===generation&&finance.user?.uid===f.uid&&data.user?.uid===d.uid&&
      finance.user.emailVerified&&data.user.emailVerified;
    try{
      const [financeToken,dataToken,financeCheck,dataCheck]=await Promise.all([
        f.getIdToken(),d.getIdToken(),finance.check(),data.check()
      ]);
      if(!same()||![financeToken,dataToken,financeCheck,dataCheck].every(Boolean))throw Error('Sesión no verificable.');
      const body=JSON.stringify({action,financeToken,dataToken,financeCheck,dataCheck});
      const wanted=action==='revoke'?'revoked':'linked';
      // Datos first. A failed second step can be replayed without changing the account.
      for(const endpoint of [endpoints.data,endpoints.finance]){
        if(!same())throw Error('La sesión cambió.');
        const response=await fetcher(endpoint,{method:'POST',cache:'no-store',redirect:'error',credentials:'omit',
          signal:controller.signal,headers:{'Content-Type':'application/json'},body});
        if(!response.ok||(await response.json()).status!==wanted)throw Error('El vínculo no se confirmó.');
      }
      if(!same())throw Error('La sesión cambió.');
      if(action!=='revoke')linked={finance:f.uid,data:d.uid};
    }finally{
      if(active===controller)active=undefined;
    }
  }
  async function signOut(){
    invalidate();
    const result=await Promise.allSettled([finance.signOut(),data.signOut()]);
    if(result.some(entry=>entry.status==='rejected'))throw Error('Una sesión sigue abierta. Vuelve a cerrar ambas.');
  }
  return {invalidate,confirmed,reconcile,signOut};
}
