// Additional controls ONLY in the opt-in Premium acceptance artifact.
import {Acceptance,PNG} from './acceptance';
import {RemoteSession,type RemoteApi} from './session';
import {DurableWorkStore} from './durable-store';
import type {WorkspaceOptions} from './planner-workspace';
type Context=Parameters<NonNullable<WorkspaceOptions['onPlanner']>>[0];
export class AcceptanceUI {
 private running=false;private models=new Map<RemoteSession,Acceptance>();private current:Acceptance|null=null;private context:Context|null=null;private peer:Awaited<ReturnType<Acceptance['importReference']>>|null=null;
 constructor(readonly view:any,private activeUid:()=>string|null){ }
 async workspace(w:{session:RemoteSession;store:DurableWorkStore;api:RemoteApi;active:()=>boolean},slot:'A'|'B'){
  const key='fullhouse-acceptance-report:'+this.view.trialId+':'+slot;let id=sessionStorage.getItem(key);if(!id){id=crypto.randomUUID();sessionStorage.setItem(key,id);}const model=new Acceptance(w.session,w.store,w.api,id,this.view.trialId,this.view.planHash,slot,w.active);await model.open();this.models.set(w.session,model);this.current=model;model.onChange=()=>this.render();this.render();return model;
 }
 observer(){return this.current&&this.current.session.uid===this.activeUid()?this.current:null;}
 planner(ctx:Context){this.context=ctx;this.current=this.models.get(ctx.session)||null;const m=this.current;if(!m)return;
  if(m.state.slot===this.view.premiumSlot){const original=ctx.planner.saveEvidence,evidence=ctx.planner.evidenceSection.bind(ctx.planner),react=(ctx.frame.contentWindow as any).React;
   ctx.planner.saveEvidence=async(e:any,date:string,stepId:string)=>{if(m.state.photo){ctx.planner.notice('Ya hay una foto de ensayo. Usa las comprobaciones; no se adjuntará otra automáticamente.');return;}const bytes=Uint8Array.from(atob(PNG.split(',')[1]),c=>c.charCodeAt(0)),file=new File([bytes],'fullhouse-synthetic.png',{type:'image/png'}),key=e.id+'@'+date,before=new Set((ctx.planner.state.data.logs[key]?.evidences||[]).map((p:any)=>p.id));await original(e,date,stepId,file);if(!ctx.active())return;const photo=(ctx.planner.state.data.logs[key]?.evidences||[]).find((p:any)=>!before.has(p.id));if(photo)await m.capturedPhoto(key,photo.id,JSON.stringify(ctx.planner.state.data));};
   ctx.planner.evidenceSection=(...args:any[])=>{const section=evidence(...args);return react.cloneElement(section,{},react.createElement('button',{type:'button',className:'btn secondary',onClick:()=>{void ctx.planner.saveEvidence(...args).catch(()=>ctx.planner.notice('Foto no confirmada; conserva el original y el candidato.'));}},'Adjuntar imagen sintética del ensayo'),section.props.children[1]);};
  }
  this.render();
 }
 isPremium(session:RemoteSession){return this.models.get(session)?.state.slot===this.view.premiumSlot;}
 private report(raw:string){const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='fullhouse-acceptance-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 render(){let root=document.getElementById('acceptance');if(!root){root=document.createElement('section');root.id='acceptance';root.style.cssText='padding:12px;overflow-wrap:anywhere';document.getElementById('controls')!.after(root);}root.hidden=!this.current||this.current.session.uid!==this.activeUid();if(root.hidden)return;const m=this.current!,ctx=this.context?.session===m.session?this.context:null;
  const renderId=m.id+(ctx?':planner':':recovery');if(root.dataset.report!==renderId){root.replaceChildren();root.dataset.report=renderId;const title=document.createElement('h2');title.textContent='Ensayo guiado · cuenta '+m.state.slot;const instruction=document.createElement('p');instruction.textContent='Realiza un paso cada vez. Mira Resultado e informe. No repitas una escritura incierta: usa Recuperar/recibo. Los informes no contienen contraseñas, UID, notas ni fotos.';root.append(title,instruction);
   const result=document.createElement('p');result.id='acceptance-result';result.setAttribute('role','status');root.append(result);
   const status=document.createElement('pre');status.id='acceptance-report';status.style.whiteSpace='pre-wrap';root.append(status);
   const action=(id:string,label:string,fn:()=>Promise<void>,consent=true)=>{const b=document.createElement('button');b.type='button';b.className='btn secondary';b.style.cssText='white-space:normal;max-width:100%;overflow-wrap:anywhere';b.dataset.acceptance=id;b.textContent=label;b.onclick=()=>{void(async()=>{if(this.running)return;this.running=true;b.disabled=true;result.textContent='Comprobando…';try{if(m.session.uid!==this.activeUid()||ctx?.busy())throw Error();if(consent){if(!ctx||ctx.planner.hasUnsavedChanges()||!await ctx.confirm('Comprobación del ensayo',label+'. Puede generar una revisión o un candidato sintético. Se conservarán las revisiones y copias anteriores.','Continuar'))throw Error();}await fn();result.textContent='Comprobación terminada; revisa el informe y exporta al completar.';}catch{result.textContent='DETENIDO / NO VERIFICADO. Conserva el candidato; revisa el estado antes de repetir.';}finally{this.running=false;b.disabled=false;this.render();}})();};if(['text','later','restore','before','ack','recover','pause'].includes(id)&&m.state.slot!==this.view.restoreSlot)b.disabled=true;if(['photo','text-free'].includes(id)&&m.state.slot!==this.view.premiumSlot)b.disabled=true;root!.append(b);};
   action('text','1. Guardar referencia textual',()=>m.textReference());
   action('later','2. Tras editar y guardar: referencia posterior',()=>m.laterReference());
   action('restore','3. Restaurar y verificar huellas exactas',async()=>{if(m.state.slot!==this.view.restoreSlot)throw Error();await m.restoreExact();ctx?.reload();});
   action('before','4. Armar interrupción antes del próximo guardado',()=>m.arm('before-send'));
   action('ack','5. Armar descarte controlado del próximo acuse',()=>m.arm('discard-after-commit'));
   action('recover','6. Después de recargar: verificar ID/base/hash y recibo',()=>m.recover(),false);
   action('photo','7. Verificar foto propia recuperada del servidor',async()=>{if(this.peer?.slot===m.state.slot)await m.ownPhoto(this.peer.photo);else await m.ownPhoto();},false);
   action('isolation','8. Verificar foto/revisión de la otra cuenta denegada',async()=>{if(!this.peer||this.peer.slot===m.state.slot)throw Error();await m.foreignPhoto(this.peer.photo);},false);
   action('free','9. Prueba servidor: foto nueva debe ser rechazada',()=>m.deniedWrite('permission-denied',true));
   action('text-free','10. Tras revocar: conservar foto y guardar texto',async()=>{await m.downgradedText();ctx?.reload();});
   action('pause','11. Tras pause confirmado: lectura sí, guardado no',()=>m.deniedWrite('unavailable'));
   action('closed','12. Tras close confirmado: acceso/recibo no',()=>m.closed(),false);
   action('export','Exportar informe seguro',async()=>this.report(m.export()),false);
   const label=document.createElement('label');label.textContent='Importar referencia segura (misma ventana de ensayo; no importa datos) ';const input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=()=>{void(async()=>{try{const file=input.files?.[0];if(!file||file.size>32768)throw Error();const reference=await m.importReference(await file.text());if(m.session.uid!==this.activeUid())throw Error();this.peer=reference;result.textContent='Referencia cargada: cuenta '+reference.slot+'. No se importan casos aprobados ni datos.';}catch{result.textContent='Referencia incompatible; no se importó.';}finally{input.value='';}})();};label.append(input);root.append(label);
  }
  const node=root.querySelector('#acceptance-report');if(node)node.textContent=JSON.stringify({slot:m.state.slot,cases:m.state.cases,faultResult:m.state.faultResult||null},null,2);
 }
}
