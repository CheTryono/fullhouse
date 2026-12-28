type Action = 'initial-checkout' | 'checkout' | 'portal' | 'cancel-renewal';
type Operation = { id:string; legalHash:string|null };

export function operationJournal(factory:IDBFactory,project:string,uid:string,uuid=()=>crypto.randomUUID()){
  if(!factory||typeof factory.open!=='function'||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project)||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))
    throw Error('Identidad local no verificable.');
  const scoped=(action:Action)=>JSON.stringify([project,uid,action]);
  function transact<T>(action:Action,mutate:(store:IDBObjectStore,key:string,row:Operation|undefined)=>T):Promise<T>{
    return new Promise((resolve,reject)=>{
      let blocked=false;
      const open=factory.open('aldante-live-financial-operations-v1',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('operations');
      open.onerror=()=>reject(open.error);
      open.onblocked=()=>{blocked=true;reject(Error('El registro financiero local está ocupado.'));};
      open.onsuccess=()=>{
        const db=open.result;
        if(blocked){db.close();return;}
        try{
          const tx=db.transaction('operations','readwrite');
          const store=tx.objectStore('operations'),key=scoped(action),get=store.get(key);
          let result:T;
          let failure:unknown;
          get.onsuccess=()=>{
            try{result=mutate(store,key,get.result);}
            catch(error){failure=error;tx.abort();}
          };
          tx.oncomplete=()=>{db.close();resolve(result);};
          tx.onabort=()=>{db.close();reject(failure??tx.error??Error('Registro financiero sin confirmar.'));};
        }catch(error){db.close();reject(error);}
      };
    });
  }
  return {
    acquire(action:Action,legalHash:string|null,approvedId?:string){
      return transact(action,(store,key,existing)=>{
        if(existing!==undefined){
          if(!existing||typeof existing.id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(existing.id)||
             existing.legalHash!==legalHash||approvedId!==undefined&&existing.id!==approvedId)throw Error('La operación anterior necesita revisión.');
          return existing.id;
        }
        const id=approvedId??uuid();
        store.add({id,legalHash},key);
        return id;
      });
    },
    resolve(action:Action,id:string){
      return transact(action,(store,key,existing)=>{
        if(existing?.id===id)store.delete(key);
      });
    }
  };
}
