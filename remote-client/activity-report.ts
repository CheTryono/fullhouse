// Portable views of one confirmed v1 revision. No pruning, archive or writes.
import {canonical,digest,type Revision} from './session';
const escape=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const text=(v:unknown)=>'<p>'+escape(v)+'</p>';
export async function activityReport(revision:Revision):Promise<{html:string;json:string;backup:string}>{
 if(!revision||!/^[A-Za-z0-9_-]{16,80}$/.test(revision.revisionId)||!/^[a-f0-9]{64}$/.test(revision.backupHash))throw Error('La revisión de origen no está verificada.');
 const backup=canonical(revision.backup);
 if(backup!==revision.backup||await digest(backup)!==revision.backupHash)throw Error('La huella del historial no coincide. Conserva tu copia original.');
 const data=JSON.parse(backup),source={revisionId:revision.revisionId,backupHash:revision.backupHash};
 const json=JSON.stringify({format:'fullhouse-activity-report',schemaVersion:1,coverage:'confirmed-current-revision-only',includesOtherRevisions:false,source,data},null,2);
 const rows:string[]=[];
 for(const [key,log]of Object.entries(data.logs) as Array<[string,any]>){
  rows.push('<article><h3>'+escape(key)+'</h3>',text('Completada: '+(log.completed?'sí':'no')),text(log.note));
  if(log.checkedSteps.length)rows.push(text('IDs de pasos marcados: '+log.checkedSteps.join(', ')));
  for(const [step,note]of Object.entries(log.stepNotes||{}))rows.push(text('Nota del paso '+step+': '+note));
  for(const [step,choice]of Object.entries(log.choices||{}))rows.push(text('Elección almacenada '+step+': '+choice));
  for(const photo of log.evidences||[])rows.push('<figure><img alt="'+escape(photo.caption||'Evidencia del registro')+'" src="'+escape(photo.src)+'"><figcaption>'+escape(photo.caption)+' · ID '+escape(photo.id)+' · '+escape(photo.createdAt)+(photo.stepId?' · paso '+escape(photo.stepId):'')+'</figcaption></figure>');
  rows.push('</article>');
 }
 const goals=data.goals.map((g:any)=>'<article><h3>'+escape(g.title)+'</h3>'+text('Meta actual: '+g.id+' · progreso '+g.current+' / '+g.target+' '+g.unit)+g.history.map((h:any)=>text(h.date+' · '+h.value+(h.status?' · '+h.status:'')+' · '+h.note)).join('')+'</article>').join('');
 const reviews=Object.entries(data.dayReviews||{}).map(([date,v])=>'<article><h3>'+escape(date)+'</h3>'+text((v as any).note)+text((v as any).closedAt)+'</article>').join('');
 const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><title>Fullhouse · historial exportado</title>'+
  '<style>body{font:16px system-ui,sans-serif;max-width:900px;margin:auto;padding:24px;color:#16372c}p,figcaption{white-space:pre-wrap;overflow-wrap:anywhere}article{border:1px solid #ccc;padding:16px;margin:16px 0}img{max-width:100%;height:auto}figure{margin:16px 0}@media print{article{break-inside:avoid}}</style></head><body><h1>Fullhouse · historial exportado</h1>'+
  text('Copia de una revisión confirmada disponible. No incluye otras revisiones, borradores, candidatos ni un archivo histórico todavía no implementado.')+
  text('Las definiciones y títulos son los presentes en esta copia v1; no reconstruimos definiciones históricas perdidas ni asociamos IDs por nombres. Este informe no es una certificación firmada.')+
  text('Revisión: '+source.revisionId)+text('SHA-256 del respaldo: '+source.backupHash)+
  '<h2>Actividades registradas</h2>'+(rows.join('')||text('Sin registros en esta copia.'))+'<h2>Metas y revisiones de progreso</h2>'+goals+'<h2>Revisiones diarias</h2>'+reviews+'</body></html>';
 return {html,json,backup};
}
