// Read-only, portable presentation of verified v1 sources. Never imports into Planner.
import {canonical,digest,type Revision} from './session';
export interface ReportRange {from:string;to:string}
interface Options {kind:'revision'|'archive'|'segment';range?:ReportRange;gaps?:number;manifestHash?:string}
interface Source {revision:Revision;data:any;events:Map<string,any>;routines:Map<string,any>;goals:Map<string,any>}
interface Context {source:Source;event:any;routine:any}
interface Occurrence {key:string;date:string;contexts:Context[];logs:Map<string,any>}
interface Definition {id:string;variants:Map<string,any>;progress:Map<string,{fact:any;count:number;counts:Set<number>}>}
export const escapeReport=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const esc=escapeReport;
const stable=(v:any):string=>JSON.stringify(v&&typeof v==='object'?(Array.isArray(v)?v.map(x=>JSON.parse(stable(x))):Object.fromEntries(Object.keys(v).sort().map(k=>[k,JSON.parse(stable(v[k]))]))):v);
export const reportCivil=(v:string)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='0100-01-01'&&v<='9999-12-31'&&Number.isFinite(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
export function validateReportRange(range?:ReportRange){if(range&&(!reportCivil(range.from)||!reportCivil(range.to)||range.from>range.to))throw Error('Elige una fecha de inicio y una fecha final válidas.');}
const dateLabel=(v:string)=>new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(v+'T12:00:00Z'));
const monthLabel=(v:string)=>new Intl.DateTimeFormat('es-MX',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(v+'-01T12:00:00Z'));
const text=(v:unknown,cls='')=>String(v??'').trim()?'<p'+(cls?' class="'+cls+'"':'')+'>'+esc(v)+'</p>':'';
const quantity=(n:number,singular:string,plural:string)=>n+' '+(n===1?singular:plural);
const unique=(items:string[])=>[...new Set(items.filter(x=>typeof x==='string'&&!!x.trim()))];
const names=(items:any[],fallback:string)=>unique(items.map(x=>x?.title)).join(' / ')||fallback;
const status=(value:string)=>({pending:'Por comenzar',working:'En marcha',improving:'Mejorando',consolidated:'Consolidada',achieved:'Lograda'}[value]||'Estado no disponible');
const minutesLabel=(n:number)=>{const h=Math.floor(n/60),m=n%60;return h?(h+' h'+(m?' '+m+' min':'')):n+' min';};
const dayId=(date:string)=>'dia-'+date;
const inRange=(date:string,range?:ReportRange)=>!reportCivil(date)||!range||date>=range.from&&date<=range.to;
function stepIndex(routine:any):Map<string,any>{
 const result=new Map<string,any>(),todo=[...(routine?.steps||[])];let n=0;
 while(todo.length){const s=todo.pop();if(++n>20000)throw Error('Esta rutina es demasiado grande para mostrarla completa. Conserva el archivo de datos original.');result.set(s.id,s);todo.push(...(s.children||[]));for(const v of s.variants||[])todo.push(...(v.children||[]));}return result;
}
// Conservative static duration only. No calendar engine, current-template execution
// reconstruction or substitution of planned time for actual elapsed time.
function simpleRoutineMinutes(r:any):number|null{
 if(r.durationMode==='fixed')return Number.isFinite(r.durationMin)&&r.durationMin>0?r.durationMin:null;
 const todo=[...r.steps];let total=0;
 while(todo.length){const s=todo.pop();if(s.mode==='selected'||s.mode==='alternatives'||s.variants?.length||s.flexible||s.days?.length)return null;if(s.children?.length)todo.push(...s.children);else total+=s.min;}
 return total>0?total:null;
}
function availableFrame(c:Context,date:string):{start:string;end:string;duration:number}|null{
 const e=c.event;if(!e||e.allDay||e.anchor==='between'||!reportCivil(date)||e.date>date||e.endDate&&e.endDate<date||e.repeat==='none'&&e.date!==date||e.overrides[date]?.skip)return null;
 // occurs(daily) is a lexical bound/skip check in Planner; no timezone or
 // recurrence expansion is needed. Other rules are left out of this statistic.
 if(e.repeat!=='none'&&e.repeat!=='daily')return null;
 const length=e.routineId?(c.routine?simpleRoutineMinutes(c.routine):null):e.minutes;
 if(length===null||!Number.isInteger(length)||length<1||length>1440)return null;
 const clock=(v:string)=>/^\d\d:\d\d$/.test(v)?Number(v.slice(0,2))*60+Number(v.slice(3)):NaN;
 const start=e.overrides[date]?.time?clock(e.overrides[date].time):e.anchor==='end'?clock(e.endTime||'')-length:clock(e.time);
 if(!Number.isInteger(start)||start<0||start+length>1440)return null;
 const clockLabel=(n:number)=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 return {start:clockLabel(start),end:clockLabel(start+length),duration:length};
}
// Raster-only, embedded data. Invalid legacy bytes stay in the unchanged JSON;
// they become a clear placeholder in HTML, never a remote URL or an SVG document.
function raster(src:string):boolean{
 if(typeof src!=='string'||src.length>12*1024*1024)return false;
 const m=/^data:image\/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(src);if(!m)return false;
 try{const bytes=atob(m[2]),head=bytes.slice(0,12);return m[1]==='png'?head.startsWith('\x89PNG\r\n\x1a\n'):m[1]==='jpeg'?head.startsWith('\xff\xd8\xff'):m[1]==='gif'?head.startsWith('GIF87a')||head.startsWith('GIF89a'):head.startsWith('RIFF')&&head.slice(8)==='WEBP';}catch{return false;}
}
function routineSteps(items:any[],goalNames:Map<string,string>):string{
 type Task={html:string}|{items:any[];depth:number}|{step:any;depth:number;variant?:boolean};
 const stack:Task[]=[{items,depth:0}];let result='',nodes=0;
 while(stack.length){const task=stack.pop()!;if('html' in task){result+=task.html;continue;}
  if('items' in task){result+='<ol class="steps">';stack.push({html:'</ol>'});for(const step of [...task.items].reverse())stack.push({step,depth:task.depth});continue;}
  const s=task.step;if(++nodes>20000||task.depth>80)throw Error('Esta rutina es demasiado grande para este informe. Conserva el archivo de datos completo.');
  result+=(task.variant?'<div class="variant">':'<li>')+'<div class="step-title">'+esc(s.title||(task.variant?'Alternativa sin nombre':'Paso sin nombre guardado'))+' <span class="muted">'+esc(minutesLabel(s.min))+(s.flexible?' · flexible':'')+'</span></div>'+text(s.desc);
  if(s.goalId)result+=text('Ayuda a la meta: '+(goalNames.get(s.goalId)||'nombre no disponible'),'muted');
  if(s.requestEvidence)result+=text('Esta opción pide una foto u otra prueba al realizarla.','muted');
  if(s.mode==='selected'||s.days?.length)result+=text('Días previstos: '+(s.days?.length?s.days.map((x:number)=>['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][x]).join(', '):'no quedaron guardados'),'muted');
  stack.push({html:task.variant?'</div>':'</li>'});
  if(s.variants?.length){stack.push({html:'</div>'});for(const step of [...s.variants].reverse())stack.push({step,depth:task.depth+1,variant:true});stack.push({html:'<div class="alternatives"><strong>Otras opciones</strong>'+text(s.chooseWhen==='execute'?'La opción se elige al hacer la rutina. La cronología muestra la elección que quedó anotada.':'La opción depende del día. El informe no supone cuál realizaste.','muted')});}
  if(s.children?.length)stack.push({items:s.children,depth:task.depth+1});
 }return result;
}

/** Internal presentation port: callers verify every source/hash before entry. */
export function renderVerifiedHistory(revisions:Revision[],options:Options){
 validateReportRange(options.range);
 const sources:Source[]=revisions.map(revision=>{const data=JSON.parse(revision.backup);return{revision,data,events:new Map(data.events.map((x:any)=>[x.id,x])),routines:new Map(data.routines.map((x:any)=>[x.id,x])),goals:new Map(data.goals.map((x:any)=>[x.id,x]))};});
 const occurrences=new Map<string,Occurrence>(),goals=new Map<string,Definition>(),routines=new Map<string,Definition>(),reviews=new Map<string,Map<string,any>>(),dates=new Set<string>(),unresolved=new Set<string>();let scanned=0;
 const include=(date:string)=>inRange(date,options.range);
 for(const source of sources){
  for(const [key,log]of Object.entries(source.data.logs) as Array<[string,any]>){
   if(++scanned>250000)throw Error('Hay demasiados registros para un solo informe. Prueba con un archivo más pequeño; el original sigue intacto.');
   const at=key.lastIndexOf('@'),date=at<0?'':key.slice(at+1),eventId=at<0?key:key.slice(0,at);if(!include(date))continue;
   let o=occurrences.get(key);if(!o){o={key,date,contexts:[],logs:new Map()};occurrences.set(key,o);}o.logs.set(stable(log),log);
   const event=source.events.get(eventId),routine=event&&source.routines.get(event.routineId);o.contexts.push({source,event,routine});if(!event)unresolved.add(key);
   if(reportCivil(date))dates.add(date);
  }
  for(const [kind,collection]of [['goals',goals],['routines',routines]] as const){for(const item of source.data[kind]){
   let d=collection.get(item.id);if(!d){d={id:item.id,variants:new Map(),progress:new Map()};collection.set(item.id,d);}
   const {history,...definition}=item;d.variants.set(stable(definition),definition);
   // v1 progress has no entry IDs. Keep maximum observed multiplicity instead
   // of collapsing identical, legitimate entries within an individual source.
   const counts=new Map<string,{fact:any;count:number}>();for(const h of history||[]){if(!include(h.date))continue;dates.add(h.date);const sig=stable(h),old=counts.get(sig);counts.set(sig,{fact:h,count:(old?.count||0)+1});}
   for(const [sig,v]of counts){const old=d.progress.get(sig);if(old){old.count=Math.max(old.count,v.count);old.counts.add(v.count);}else d.progress.set(sig,{...v,counts:new Set([v.count])});}
  }}
  for(const [date,review]of Object.entries(source.data.dayReviews||{}) as Array<[string,any]>){if(!include(date))continue;dates.add(date);let group=reviews.get(date);if(!group){group=new Map();reviews.set(date,group);}group.set(stable(review),review);}
 }
 const goalNames=new Map([...goals].map(([id,d])=>[id,names([...d.variants.values()],'Meta sin nombre guardado')])),routineNames=new Map([...routines].map(([id,d])=>[id,names([...d.variants.values()],'Rutina sin nombre guardado')]));
 const goalAnchors=new Map([...goals.keys()].map((id,n)=>[id,'meta-'+(n+1)]));
 const statSteps=new WeakMap<object,Map<string,any>>();
 const valid=[...occurrences.values()].filter(o=>reportCivil(o.date)),unknown=[...occurrences.values()].filter(o=>!reportCivil(o.date));
 let completed=0,consistent=0,ambiguous=0,planned=0,timed=0;const worked=new Set<string>(),calendar=new Map<string,{done:number;records:number}>();
 for(const date of dates)calendar.set(date,{done:0,records:0});
 for(const o of valid){const statuses=new Set([...o.logs.values()].map(l=>l.completed)),cell=calendar.get(o.date)!;cell.records++;
  if(statuses.size===1){consistent++;if(statuses.has(true)){completed++;cell.done++;const frames=o.contexts.map(c=>availableFrame(c,o.date));if(frames.every(Boolean)&&new Set(frames.map(f=>stable(f))).size===1){planned+=frames[0]!.duration;timed++;}}}else ambiguous++;
  const ids=new Set(o.contexts.map(c=>c.event?.goalId||''));if(ids.size===1){const id=[...ids][0];if(id&&o.contexts.every(c=>c.source.goals.has(id))&&[...o.logs.values()].some(l=>l.completed||l.checkedSteps.length||l.note||l.evidences?.length))worked.add(id);}
  for(const stepId of unique([...o.logs.values()].flatMap(l=>l.checkedSteps))){const links=o.contexts.map(c=>{if(!c.routine)return '';let map=statSteps.get(c.routine);if(!map){map=stepIndex(c.routine);statSteps.set(c.routine,map);}return map.get(stepId)?.goalId||'';});const id=links[0];if(id&&links.every(x=>x===id)&&o.contexts.every(c=>c.source.goals.has(id)))worked.add(id);}

 }
 for(const [id,d]of goals)if(d.progress.size)worked.add(id);
 const undatedProgress=[...goals].flatMap(([id,d])=>[...d.progress.values()].filter(h=>!reportCivil(h.fact.date)).map(entry=>({id,entry}))),undatedReviews=[...reviews].filter(([date])=>!reportCivil(date));
 const undatedTotal=unknown.length+undatedProgress.reduce((n,h)=>n+h.entry.count,0)+undatedReviews.length;
 const summary={recorded:valid.length,completed,consistent,ambiguous,undated:undatedTotal,completionPercent:consistent?Math.round(100*completed/consistent):null,workedGoals:worked.size,plannedMinutes:timed?planned:null,timedActivities:timed};
 const sortedDates=[...dates].filter(reportCivil).sort(),period=options.range?dateLabel(options.range.from)+' — '+dateLabel(options.range.to):sortedDates.length?dateLabel(sortedDates[0])+' — '+dateLabel(sortedDates.at(-1)!):'No hay registros con fecha para mostrar';
 const kind=options.kind==='revision'?'Una copia guardada':options.kind==='segment'?'Una parte de tu historial':'Historial disponible';
 const metrics=[['Actividades registradas',String(summary.recorded),'Cada actividad se cuenta una sola vez por día.'],['Actividades completadas',String(completed),summary.completionPercent===null?'No hay suficientes datos para calcular un porcentaje.':summary.completionPercent+'% de '+quantity(consistent,'registro','registros')+' que coinciden en todas las copias.'],['Metas trabajadas',String(worked.size),'Metas con un avance anotado o con actividades y pasos asociados.'],['Tiempo previsto',summary.plannedMinutes===null?'No disponible':minutesLabel(summary.plannedMinutes),quantity(timed,'actividad completada','actividades completadas')+' con tiempo previsto que se puede calcular. No indica cuánto tardaste en realidad.']];
 let html='<div class="report-layout"><header class="hero" id="inicio"><p class="brand">FULLHOUSE <span>ARCHIVO PERSONAL</span></p><p class="eyebrow">'+esc(kind)+'</p><h1>Tu historia,<br><em>con perspectiva.</em></h1><p class="period">'+esc(period)+'</p><p>Actividades, avances y recuerdos que has guardado.</p></header>';
 html+='<aside class="report-sidebar"><p class="sidebar-title">En este informe</p><nav aria-label="Índice del informe"><a href="#resumen">Resumen</a><a href="#constancia">Constancia</a><a href="#metas">Metas</a><a href="#rutinas">Rutinas</a><a href="#cronologia">Cronología</a><a href="#alcance">Sobre este informe</a></nav>'+appearanceControls()+'</aside><main>';
 html+='<section id="resumen"><div class="section-heading"><p class="eyebrow">UNA MIRADA AL PERÍODO</p><h2>Lo que muestran tus registros</h2></div><div class="metrics">'+metrics.map(([title,value,note],n)=>'<article class="metric" data-metric="'+n+'"><p>'+esc(title)+'</p><strong>'+esc(value)+'</strong><small>'+esc(note)+'</small></article>').join('')+'</div>';
 html+='<p class="muted">El porcentaje usa solo las actividades guardadas cuyo estado coincide en todas las copias. No mide todo lo que habías planeado. Un día sin registro no se cuenta como una falta.</p>';
 if(ambiguous||undatedTotal||completed>timed)html+='<aside class="notice">'+quantity(ambiguous,'actividad','actividades')+' con datos que no coinciden; '+quantity(undatedTotal,'registro','registros')+' sin una fecha clara; '+quantity(completed-timed,'completada','completadas')+' sin un tiempo previsto que se pueda calcular. Esos datos quedan fuera del cálculo correspondiente.</aside>';
 html+='</section><section id="constancia"><div class="section-heading"><p class="eyebrow">TU CONSTANCIA</p><h2>Días que dejaron un registro</h2></div><p class="muted">Los días marcados tienen actividades, avances o notas. El color más intenso indica actividades completadas. Un día vacío solo significa que no hay registros.</p><div class="calendars">';
 for(const month of unique(sortedDates.map(d=>d.slice(0,7)))){const first=new Date(month+'-01T12:00:00Z'),offset=(first.getUTCDay()+6)%7,last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();html+='<article class="month-card"><h3><a href="#mes-'+month+'">'+esc(monthLabel(month))+'</a></h3><div class="calendar">'+['L','M','M','J','V','S','D'].map(d=>'<span class="weekday" aria-hidden="true">'+d+'</span>').join('')+'<span class="calendar-spacer" style="grid-column:span '+Math.max(1,offset)+'"'+(!offset?' hidden':'')+'></span>';
  for(let n=1;n<=last;n++){const date=month+'-'+String(n).padStart(2,'0'),cell=calendar.get(date),outside=options.range&&(date<options.range.from||date>options.range.to),label=dateLabel(date)+(cell?' · '+quantity(cell.records,'actividad','actividades')+'; completadas: '+cell.done:' · sin registro disponible');html+=cell?'<a class="day '+(cell.done?'done':'recorded')+'" href="#'+dayId(date)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+n+'</a>':'<span class="day '+(outside?'outside':'')+'" title="'+esc(label)+'">'+n+'</span>';}
  html+='</div></article>';
 }if(!sortedDates.length)html+='<p>Aún no hay días guardados para mostrar.</p>';html+='</div></section>';
 html+='<section id="metas"><div class="section-heading"><p class="eyebrow">DIRECCIÓN Y AVANCES</p><h2>Metas</h2></div><p class="muted">Aquí ves las metas tal como se guardaron. Pueden haber cambiado con el tiempo. Sus notas aparecen una sola vez en la cronología.</p><div class="cards goals-grid">';
 for(const [id,d]of goals){const variants=[...new Map([...d.variants.values()].map(g=>{const {id,title,color,...fields}=g;return [stable(fields),g];})).values()],descriptions=new Set<string>();html+='<article class="card" id="'+goalAnchors.get(id)+'"><h3>'+esc(goalNames.get(id))+'</h3>';
  if(variants.length>1)html+='<p class="version-note">'+variants.length+' versiones guardadas. No se puede saber en qué orden cambiaron.</p>';
  for(const [n,g]of variants.entries()){const mode=g.mode||(g.target>0?'numeric':'qualitative');html+='<div class="definition">'+(variants.length>1?'<h4>Versión guardada '+(n+1)+'</h4>':'')+(descriptions.has(g.desc)?'':text(g.desc))+text(mode==='numeric'?'Avance guardado: '+g.current+' / '+g.target+' '+g.unit:mode==='milestones'?'Avance por hitos':'Avance personal')+text('Estado guardado: '+(g.status?status(g.status):'no guardado'));
   descriptions.add(g.desc);if(g.milestones?.length)html+='<ul class="milestones">'+g.milestones.map((m:any)=>'<li>'+esc(m.done?'✓ Completado · ':'○ Pendiente · ')+esc(m.title)+'</li>').join('')+'</ul>';
   if(g.parentId)html+=text('Dentro de la meta: '+(goalNames.get(g.parentId)||'nombre no disponible'),'muted');html+='</div>';
  }
  const progress=[...d.progress.values()];if(progress.length)html+='<a class="inline-link" href="#'+(progress.some(h=>reportCivil(h.fact.date))?dayId(progress.map(h=>h.fact.date).filter(reportCivil).sort()[0]):'registros-sin-fecha')+'">Ver '+quantity(progress.reduce((sum,h)=>sum+h.count,0),'anotación','anotaciones')+' de avance en la cronología →</a>';html+='</article>';
 }if(!goals.size)html+='<p>No hay metas guardadas en estas copias.</p>';html+='</div></section>';
 html+='<section id="rutinas"><div class="section-heading"><p class="eyebrow">TUS FORMAS DE HACER</p><h2>Rutinas</h2></div><aside class="notice">Estas listas describen cómo estaban organizadas tus rutinas. Tener un paso en la lista no significa que lo hayas realizado. La cronología muestra las marcas, notas y elecciones que sí guardaste.</aside><div class="cards routines-grid">';
 for(const [id,d]of routines){const rich=[...d.variants.values()].some(r=>JSON.stringify(r.steps).length>450||r.steps.length>4);html+='<article class="card" data-rich="'+rich+'"><h3>'+esc(routineNames.get(id))+'</h3>';const variants=[...new Map([...d.variants.values()].map(r=>{const {id,title,color,icon,...fields}=r;return [stable(fields),r];})).values()];if(variants.length>1)html+='<p class="version-note">'+variants.length+' versiones guardadas; no se sabe cuál fue la última.</p>';
  for(const [n,r]of variants.entries()){const duration=simpleRoutineMinutes(r);html+='<div class="definition">'+(variants.length>1?'<h4>Versión guardada '+(n+1)+'</h4>':'')+text(r.desc)+text(duration!==null?(r.durationMode==='fixed'?'Tiempo previsto: ':'Tiempo previsto para estos pasos: ')+minutesLabel(duration):'El tiempo puede cambiar según el día y la opción elegida. No se conoce el tiempo exacto de cada ocasión.')+routineSteps(r.steps,goalNames)+'</div>';}
  html+='</article>';
 }if(!routines.size)html+='<p>No hay rutinas guardadas. La cronología conserva las actividades aunque su rutina ya no esté disponible.</p>';html+='</div></section>';
 const indexes=statSteps;
 const stepsFor=(o:Occurrence,id:string)=>o.contexts.flatMap(c=>{if(!c.routine)return[];let map=indexes.get(c.routine);if(!map){map=stepIndex(c.routine);indexes.set(c.routine,map);}const s=map.get(id);return s?[s]:[];});
 const stepName=(o:Occurrence,id:string)=>{const definitions=stepsFor(o,id);if(!definitions.length)unresolved.add(id);return names(definitions,'Paso sin nombre guardado');};
 function renderOccurrence(o:Occurrence):string{
  const logs=[...o.logs.values()],events=o.contexts.map(c=>c.event).filter(Boolean),states=new Set(logs.map(l=>l.completed)),title=names(events,'Actividad sin nombre guardado');
  let row='<article class="activity" data-illustrated="'+logs.some(l=>l.evidences?.length)+'"><div class="activity-heading"><h4>'+esc(title)+'</h4><span class="badge '+(states.size>1?'uncertain':states.has(true)?'positive':'')+'">'+(states.size>1?'El estado no está claro':states.has(true)?'Completada':'Sin completar')+'</span></div>';
  const availableTimes=unique(o.contexts.map(c=>{const f=availableFrame(c,o.date);return f?f.start+'–'+f.end+' · '+minutesLabel(f.duration):c.event?.allDay?'Día completo':c.event?.anchor==='between'?'Entre dos rutinas; sin una hora exacta guardada':c.event?.overrides[o.date]?.time||c.event?.time||'';}));
  if(availableTimes.length)row+=text('Horario previsto: '+availableTimes.join(' / '),'muted');
  const labels=unique(o.contexts.map(c=>c.routine?.title));if(labels.length)row+=text('Rutina: '+labels.join(' / '),'muted');
  if(o.contexts.some(c=>!c.event)||unique(events.map(e=>e.title)).length>1)row+='<p class="version-note">El nombre falta o cambia entre las copias. Se muestran los nombres que sí quedaron guardados.</p>';
  if(logs.length>1)row+='<p class="version-note">Se conservan '+logs.length+' versiones de esta actividad. No se puede saber cuál fue la última.</p>';
  const notes=unique(logs.map(l=>l.note));for(const [n,note]of notes.entries())row+='<div class="journal-note">'+(notes.length>1?'<span class="eyebrow">NOTA GUARDADA '+(n+1)+'</span>':'')+text(note)+'</div>';
  const marked=unique(logs.flatMap(l=>l.checkedSteps));if(marked.length){row+='<div class="recorded-steps"><h5>Pasos marcados</h5>';if(new Set(logs.map(l=>stable(l.checkedSteps))).size>1)row+='<p class="version-note">Las marcas cambian entre las copias. Se muestran las que se guardaron alguna vez, no necesariamente todas al mismo tiempo.</p>';row+='<ul>'+marked.map(id=>'<li>'+esc(stepName(o,id))+'</li>').join('')+'</ul></div>';}
  const noteSteps=unique(logs.flatMap(l=>Object.keys(l.stepNotes||{})));for(const id of noteSteps){row+='<div class="step-note"><h5>'+esc(stepName(o,id))+' · notas guardadas</h5>';for(const note of unique(logs.map(l=>l.stepNotes?.[id])))row+=text(note);row+='</div>';}
  const choiceSteps=unique(logs.flatMap(l=>Object.keys(l.choices||{})));for(const id of choiceSteps){row+='<div class="step-note"><h5>'+esc(stepName(o,id))+' · opciones elegidas</h5>';for(const choice of unique(logs.map(l=>l.choices?.[id]))){unresolved.add(choice);const definitions=stepsFor(o,id),matches=definitions.flatMap(s=>(s.variants||[]).filter((v:any)=>v.id===choice));let label:string;
    if(choice==='__base')label=matches.length?'La elección guardada puede corresponder a más de una opción. No se puede saber cuál fue.':'Quedó anotada como opción original, pero su descripción pudo cambiar con el tiempo.';
    else label=names(matches,'Opción sin nombre guardado');row+=text(label);
   }row+='</div>';}
  const photos=new Map<string,{src:string;stepId?:string;captions:Set<string>;dates:Set<string>}>();for(const log of logs)for(const p of log.evidences||[]){const key=stable([p.id,p.stepId||'',p.src]),old=photos.get(key);if(old){old.captions.add(p.caption);old.dates.add(p.createdAt);}else photos.set(key,{src:p.src,stepId:p.stepId,captions:new Set([p.caption]),dates:new Set([p.createdAt])});}
  if(photos.size){row+='<div class="photos">';for(const p of photos.values()){row+='<figure>'+(raster(p.src)?'<img loading="eager" alt="Imagen incorporada al registro" src="'+esc(p.src)+'">':'<p class="notice">No se puede mostrar esta imagen con seguridad. El archivo de datos y el respaldo conservan el original.</p>')+'<figcaption>'+[...p.captions].filter(Boolean).map(c=>text(c)).join('')+(p.stepId?text('Asociada al paso: '+stepName(o,p.stepId),'muted'):'')+(p.dates.size>1?text('La imagen aparece con fechas distintas en las copias. Todas se conservan en el archivo de datos.','version-note'):'')+'</figcaption></figure>';}row+='</div>';}
  return row+'</article>';
 }
 html+='<section id="cronologia"><div class="section-heading"><p class="eyebrow">UN DÍA A LA VEZ</p><h2>Cronología de tus registros</h2></div><p class="muted">Las fechas se muestran tal como se guardaron. Los nombres y horarios pueden haber cambiado. Dentro de un día no siempre se puede saber qué ocurrió primero.</p>';
 html+='<div class="date-index" aria-label="Navegar por mes">'+unique(sortedDates.map(d=>d.slice(0,7))).map(m=>'<a href="#mes-'+m+'">'+esc(monthLabel(m))+'</a>').join('')+'</div>';
 let lastYear='',lastMonth='',monthOpen=false;
 const byDay=new Map<string,Occurrence[]>();for(const o of valid){const list=byDay.get(o.date)||[];list.push(o);byDay.set(o.date,list);}
 const progressByDay=new Map<string,Array<{id:string;entry:Definition['progress'] extends Map<string,infer T>?T:never}>>();for(const [id,d]of goals)for(const entry of d.progress.values()){const list=progressByDay.get(entry.fact.date)||[];list.push({id,entry});progressByDay.set(entry.fact.date,list);}
 for(const date of sortedDates){const year=date.slice(0,4),month=date.slice(0,7);if(month!==lastMonth&&monthOpen){html+='</div>';monthOpen=false;}if(year!==lastYear){html+='<h3 class="year">'+year+'</h3>';lastYear=year;}if(month!==lastMonth){html+='<h3 class="month-heading" id="mes-'+month+'">'+esc(monthLabel(month))+'</h3><div class="month-records">';lastMonth=month;monthOpen=true;}
  const illustrated=(byDay.get(date)||[]).some(o=>[...o.logs.values()].some(l=>l.evidences?.length));
  html+='<section class="timeline-day" data-illustrated="'+illustrated+'" id="'+dayId(date)+'"><h3 class="day-heading"><time datetime="'+date+'">'+esc(dateLabel(date))+'</time></h3>';
  const daily=[...(byDay.get(date)||[])].sort((a,b)=>{const at=a.contexts.map(c=>availableFrame(c,date)?.start||'99:99').sort()[0],bt=b.contexts.map(c=>availableFrame(c,date)?.start||'99:99').sort()[0];return at.localeCompare(bt)||a.key.localeCompare(b.key);});for(const o of daily)html+=renderOccurrence(o);
  for(const {id,entry}of progressByDay.get(date)||[]){const h=entry.fact,definitions=[...goals.get(id)!.variants.values()],units=unique(definitions.map(g=>g.unit));html+='<article class="progress-entry"><span class="eyebrow">AVANCE REGISTRADO</span><h4><a href="#'+goalAnchors.get(id)+'">'+esc(goalNames.get(id))+'</a></h4>'+text(h.status?status(h.status):'Avance guardado: '+h.value+(units.length===1?' '+units[0]:units.length?' · las copias usan unidades distintas':''))+text(h.note);
   if(entry.count>1||entry.counts.size>1)html+=text('Esta anotación aparece hasta '+entry.count+' veces en una copia guardada. No se puede saber si son repeticiones o avances distintos.','version-note');html+='</article>';
  }
  const dailyReviews=reviews.get(date);if(dailyReviews){const notes=new Map<string,Set<string>>();for(const r of dailyReviews.values()){const times=notes.get(r.note)||new Set<string>();times.add(r.closedAt);notes.set(r.note,times);}for(const [note,times]of notes)html+='<article class="day-review"><span class="eyebrow">REVISIÓN DEL DÍA</span>'+text(note||'Revisión registrada sin nota.')+(times.size>1?text('Hay '+times.size+' fechas de cierre distintas para esta nota; todas se conservan en el archivo de datos.','version-note'):'')+'</article>';}
  html+='</section>';
 }
 if(monthOpen)html+='</div>';
 if(!sortedDates.length)html+='<p>No hay registros con fecha en este período.</p>';
 if(undatedTotal){html+='<section class="undated" id="registros-sin-fecha"><h3>Registros sin una fecha clara</h3><p>Se muestran aparte porque no se pueden ordenar por fecha. No se usan para calcular los resultados del período.</p>';for(const o of unknown)html+=renderOccurrence(o);
  for(const {id,entry}of undatedProgress){const h=entry.fact;html+='<article class="progress-entry"><h4>'+esc(goalNames.get(id))+'</h4>'+text('Fecha guardada: '+h.date)+text(h.status?status(h.status):'Avance guardado: '+h.value)+text(h.note)+(entry.count>1?text('Mayor número de repeticiones en una copia: '+entry.count):'')+'</article>';}
  for(const [date,records]of undatedReviews){html+='<article class="day-review"><h4>Nota del día sin una fecha clara</h4>'+text('Fecha guardada: '+date);for(const note of unique([...records.values()].map(r=>r.note)))html+=text(note);html+='</article>';}html+='</section>';
 }
 html+='</section><section id="alcance"><div class="section-heading"><p class="eyebrow">PARA LEER CON CONFIANZA</p><h2>Sobre este informe</h2></div><ul class="reading-notes"><li>'+esc(kind)+': reúne '+quantity(sources.length,'copia guardada','copias guardadas')+'. '+((options.gaps||0)>0?'El archivo señala que faltan '+quantity(options.gaps||0,'copia','copias')+'. ':'')+'Puede no incluir todo tu historial.</li><li>Solo se muestran datos guardados, sin cambios pendientes ni borradores. Un archivo descargado no demuestra por sí solo quién lo creó ni cuándo se confirmó.</li><li>Los registros repetidos aparecen una sola vez. Cuando hay datos diferentes, se conservan para que puedas compararlos. Dos actividades con el mismo nombre siguen siendo actividades distintas.</li><li>Los nombres, metas y rutinas pueden haber cambiado. No siempre es posible recuperar cómo eran al realizar una actividad.</li><li>El tiempo es el que estaba previsto, no el que duró la actividad. Si no se puede calcular con claridad, se deja fuera del total.</li><li>'+esc(options.range?'Se muestran las actividades y notas del período elegido. El archivo de datos y el respaldo conservan las copias completas.':'Se muestran los registros disponibles en las copias incluidas. El archivo de datos y el respaldo conservan esas copias completas.')+'</li><li>Consultar este informe no cambia tu planificador. Guarda también el archivo de datos y el respaldo en un lugar seguro; descargarlos no garantiza su conservación permanente.</li></ul>';
 html+='<details class="technical"><summary>Detalles técnicos (opcional)</summary><p>Los JSON, respaldos v1, fuentes, IDs y huellas originales no cambian. Un hash comprueba integridad, no autenticidad firmada ni confirmación remota nueva.</p><p>Estadísticas: completadas / registros cuyo completed coincide en todas las fuentes. Los estados contradictorios quedan fuera del denominador. Tiempo planificado: solo programaciones puntuales o diarias simples con duración y horario consistentes; se excluyen between, día completo y opciones o contexto no resolubles. No hay tiempo real registrado.</p><p>Las anotaciones de avance v1 carecen de identidad y hora propias. Para entradas idénticas se conserva la multiplicidad máxima observada en una fuente; no es posible una deduplicación histórica perfecta. No se elige una revisión como última por el orden del archivo. Configuraciones disponibles no son definiciones históricas congeladas ni acreditan pasos ejecutados.</p><p>Las fechas son etiquetas civiles guardadas, sin normalización local ni validación nueva del calendario. Este HTML no autoriza retención, eliminación o retirada de la última copia. Referencias originales para contrastar con el JSON:</p><pre>'+esc(JSON.stringify({sources:revisions.map(r=>({revisionId:r.revisionId,backupHash:r.backupHash})),...(options.manifestHash?{manifestHash:options.manifestHash}:{}),references:[...unresolved].sort()},null,2))+'</pre></details></section></main><footer>FULLHOUSE · Una copia personal para consultar sin conexión.<a href="#inicio">Volver al inicio ↑</a></footer></div>';
 if(html.length>72*1024*1024)throw Error('El informe es demasiado grande para mostrarse completo. Prueba con un archivo más pequeño. El original sigue intacto.');
 return {summary,html:'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="color-scheme" content="dark light"><title>Fullhouse · mi archivo personal</title><style>'+REPORT_CSS+'</style></head><body>'+html+'</body></html>'};
}

export async function activityReport(revision:Revision,range?:ReportRange){
 if(!revision||!/^[A-Za-z0-9_-]{16,80}$/.test(revision.revisionId)||!/^[a-f0-9]{64}$/.test(revision.backupHash))throw Error('No se puede comprobar esta copia guardada.');
 const backup=canonical(revision.backup);if(backup!==revision.backup||await digest(backup)!==revision.backupHash)throw Error('Los datos no coinciden con la comprobación guardada. Conserva el archivo original.');
 const data=JSON.parse(backup),source={revisionId:revision.revisionId,backupHash:revision.backupHash};
 const json=JSON.stringify({format:'fullhouse-activity-report',schemaVersion:1,coverage:'confirmed-current-revision-only',includesOtherRevisions:false,source,data},null,2);
 return {...renderVerifiedHistory([revision],{kind:'revision',range}),json,backup};
}

export async function readActivityReport(value:any,range?:ReportRange){
 if(value?.format!=='fullhouse-activity-report'||value.schemaVersion!==1||value.coverage!=='confirmed-current-revision-only'||value.includesOtherRevisions!==false||!value.source)throw Error('Este archivo no es un informe compatible. Tu planificador no ha cambiado.');
 const source={revisionId:value.source.revisionId,backup:canonical(JSON.stringify(value.data)),backupHash:value.source.backupHash};
 return {...await activityReport(source,range),sources:[source]};
}

interface Palette {key:string;label:string;scheme:'light'|'dark';bg:string;card:string;soft:string;ink:string;muted:string;line:string;accent:string;rose:string;green:string;onAccent:string}
// Fullhouse's five existing palettes. Muted text/accents use darker tones from
// the same palette on light backgrounds so small labels remain readable.
const REPORT_PALETTES:Palette[]=[
 {key:'midnight',label:'Medianoche',scheme:'dark',bg:'#15132a',card:'#26223e',soft:'#302a4a',ink:'#eeeafa',muted:'#c5b9da',line:'#514465',accent:'#a382f2',rose:'#ee8ac2',green:'#5accb4',onAccent:'#17112a'},
 {key:'aurora',label:'Aurora',scheme:'light',bg:'#f8f5ff',card:'#ffffff',soft:'#f1eaff',ink:'#392d55',muted:'#675779',line:'#e7dff7',accent:'#6441c8',rose:'#945075',green:'#176f60',onAccent:'#ffffff'},
 {key:'ocean',label:'Océano',scheme:'light',bg:'#f1f9ff',card:'#ffffff',soft:'#e7f8fb',ink:'#26455c',muted:'#48667c',line:'#d6ecf3',accent:'#1266b0',rose:'#146e77',green:'#146f64',onAccent:'#ffffff'},
 {key:'sunset',label:'Atardecer',scheme:'light',bg:'#fff7f3',card:'#ffffff',soft:'#fff0e8',ink:'#593b47',muted:'#795568',line:'#f1dfe0',accent:'#bc4062',rose:'#9c3759',green:'#256f5e',onAccent:'#ffffff'},
 {key:'forest',label:'Bosque',scheme:'light',bg:'#f3faf5',card:'#ffffff',soft:'#e6f5eb',ink:'#2b5143',muted:'#4e6e59',line:'#daeadf',accent:'#17654e',rose:'#4b6b2c',green:'#17654e',onAccent:'#ffffff'}
];
function appearanceControls(){return '<details class="appearance-controls"><summary>Colores e impresión</summary><div class="appearance-grid"><fieldset><legend>En pantalla</legend><label for="report-theme">Tema del informe</label><select id="report-theme" autocomplete="off"><option value="system" selected>Según mi dispositivo</option>'+REPORT_PALETTES.map(p=>'<option value="'+p.key+'">'+p.label+'</option>').join('')+'</select></fieldset><fieldset><legend>Al imprimir</legend><label for="report-print-mode">Estilo de impresión</label><select id="report-print-mode" autocomplete="off"><option value="white" selected>Fondo blanco · menos tinta</option><option value="theme">Colores del tema</option></select></fieldset></div><p class="print-hint">Para conservar los colores, activa «Gráficos de fondo» en la ventana de impresión del navegador.</p></details><p class="appearance-fallback">Este navegador muestra los colores predeterminados y prepara la impresión con fondo blanco.</p>';}
function paletteVariables(p:Palette){return '--palette-bg:'+p.bg+';--palette-card:'+p.card+';--palette-soft:'+p.soft+';--palette-ink:'+p.ink+';--palette-muted:'+p.muted+';--palette-line:'+p.line+';--palette-accent:'+p.accent+';--palette-rose:'+p.rose+';--palette-green:'+p.green+';--palette-on-accent:'+p.onAccent+';--palette-scheme:'+p.scheme+';';}
const COLOR_ALIASES='--bg:var(--palette-bg);--card:var(--palette-card);--soft:var(--palette-soft);--ink:var(--palette-ink);--muted:var(--palette-muted);--line:var(--palette-line);--accent:var(--palette-accent);--rose:var(--palette-rose);--green:var(--palette-green);--on-accent:var(--palette-on-accent);color-scheme:var(--palette-scheme);';
const REPORT_CSS=`
:root{${paletteVariables(REPORT_PALETTES[0])}${COLOR_ALIASES}--shadow:0 12px 38px #08071910}
@media(prefers-color-scheme:light){:root{${paletteVariables(REPORT_PALETTES[1])}}}
@supports selector(:has(*)){
 .appearance-controls{display:block!important}.appearance-fallback{display:none!important}
 ${REPORT_PALETTES.map(p=>':root:has(#report-theme option[value="'+p.key+'"]:checked){'+paletteVariables(p)+'}').join('\n')}
}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:2rem}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
a{color:var(--accent);text-underline-offset:.24em}a:focus-visible,summary:focus-visible,select:focus-visible{outline:3px solid var(--rose);outline-offset:4px}
h1,h2,h3,h4,h5,p,figure{margin:0}h1,h2,h3,h4,h5{line-height:1.25;overflow-wrap:anywhere}p,li,figcaption,small{overflow-wrap:anywhere}
p+p{margin-top:.5rem}p,li{white-space:pre-wrap}h1{font-size:clamp(2.8rem,5.2vw,5.5rem);letter-spacing:-.055em;margin:1rem 0 1.4rem;max-width:18ch}
h1 em{font-style:normal;color:var(--accent)}h2{font-size:clamp(1.8rem,2.8vw,2.6rem);letter-spacing:-.03em}h3{font-size:1.35rem}h4{font-size:1.12rem}h5{font-size:.95rem}
small,.muted{color:var(--muted);font-size:.9rem}
.report-layout{max-width:1880px;margin:auto;padding:0 clamp(1.2rem,3vw,3rem);display:grid;grid-template-columns:14rem minmax(0,1fr);column-gap:clamp(2rem,3vw,3.5rem)}
.hero{grid-column:2;grid-row:1;padding:2.8rem 0 2.2rem;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(12rem,.8fr);column-gap:2rem}.hero .brand{grid-column:1/-1}.hero .eyebrow{grid-column:1;grid-row:2}.hero h1{grid-column:1;grid-row:3}.hero .period{grid-column:2;grid-row:2;align-self:end;max-width:30ch}.hero>p:last-child{grid-column:2;grid-row:3;max-width:32ch;padding-top:1rem}.report-sidebar{grid-column:1;grid-row:1/span 3;position:sticky;top:1.5rem;align-self:start;max-height:calc(100dvh - 3rem);overflow:auto;padding:.5rem .5rem 1rem 0;margin-top:3rem}
main{grid-column:2;grid-row:2;min-width:0}footer{grid-column:2;grid-row:3}.hero>p,main>section>p,main>section>aside,.reading-notes{max-width:76ch}
.brand{font-weight:750;letter-spacing:.14em;display:flex;flex-wrap:wrap;align-items:center;gap:1rem;font-size:1.1rem}.brand span{font-size:.65rem;font-weight:500;border-left:1px solid var(--line);padding-left:1rem;color:var(--muted)}
.eyebrow{font-size:.7rem;letter-spacing:.17em;font-weight:700;color:var(--rose)}.hero .eyebrow{margin-top:2.2rem}.period{font-size:1.05rem;color:var(--ink);font-weight:600}.hero>p:last-child{color:var(--muted);margin-top:.7rem}
.sidebar-title{color:var(--ink);font-size:.78rem;letter-spacing:.1em;font-weight:700;margin:0 0 1rem}
nav{display:flex;flex-direction:column;gap:.35rem;font-size:.9rem}nav a{text-decoration:none;color:var(--muted);padding:.45rem .65rem;border-radius:7px}nav a:hover{background:var(--soft);color:var(--ink)}
.appearance-controls{display:none;border-top:1px solid var(--line);margin-top:1.3rem;padding-top:1rem}.appearance-controls summary{cursor:pointer;font-size:.87rem;font-weight:650}
.appearance-grid{display:grid;gap:1rem;margin-top:1rem}.appearance-grid fieldset{border:1px solid var(--line);border-radius:9px;min-width:0;margin:0;padding:.7rem}.appearance-grid legend{font-size:.73rem;color:var(--muted);padding:0 .3rem}
.appearance-grid label{display:block;font-size:.78rem;margin-bottom:.5rem}.appearance-grid select{font:inherit;font-size:.8rem;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:.5rem .3rem;width:100%;max-width:100%;min-width:0}
.print-hint,.appearance-fallback{font-size:.75rem;color:var(--muted);margin-top:.8rem;max-width:50ch}.appearance-fallback{display:block}
main>section{padding-top:2.3rem;padding-bottom:1rem}.section-heading{margin-bottom:1.3rem}.section-heading .eyebrow{margin-bottom:.6rem}
.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}.metric,.card,.month-card{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow)}
.metric{padding:1.2rem;display:flex;flex-direction:column;gap:.6rem}.metric>p{font-size:.82rem;color:var(--muted)}.metric strong{font-size:clamp(1.5rem,2.3vw,2.3rem);line-height:1.2;letter-spacing:-.035em}.metric small{line-height:1.5}.metrics+p{margin-top:1.2rem}
.notice{margin:1.2rem 0;padding:1rem 1.2rem;border-left:3px solid var(--accent);background:var(--soft);border-radius:0 12px 12px 0;font-size:.9rem;color:var(--muted)}
.example-banner{margin:1rem clamp(1.2rem,3vw,3rem);padding:.7rem 1rem;border-left:3px solid var(--accent);background:var(--soft);color:var(--muted);font-size:.85rem;border-radius:0 8px 8px 0}
.calendars{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1rem;margin-top:1.4rem}.month-card{padding:1.1rem;align-self:start}.month-card h3{font-size:1rem;margin-bottom:1rem;text-transform:capitalize}.month-card a{text-decoration:none}
.calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.weekday{text-align:center;font-size:.65rem;color:var(--muted);padding:.3rem 0}.day{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:7px;color:var(--muted);background:var(--soft);font-size:.7rem}
.day.recorded{outline:1px solid var(--accent);color:var(--ink)}.day.done{background:var(--accent);color:var(--on-accent);font-weight:750}.day.outside{opacity:.3}.calendar-spacer[hidden]{display:none}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:1.2rem;align-items:start;margin-top:1.4rem}.card{padding:1.4rem;min-width:0}.card>h3{color:var(--accent);margin-bottom:1rem}.card p{max-width:68ch}
.routines-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.definition+.definition{border-top:1px solid var(--line);padding-top:1.2rem;margin-top:1.2rem}.definition h4{margin-bottom:.8rem}.definition p{font-size:.92rem}
.milestones,.steps{padding-left:1.2rem}.milestones li{padding:.3rem 0}.steps li{padding:.6rem 0}.steps .steps{padding-top:.2rem}.step-title{font-weight:650}.step-title .muted{display:block;font-weight:400}.alternatives{margin:.6rem 0;padding:.8rem;background:var(--soft);border-radius:10px}.alternatives strong{font-size:.8rem}.variant{font-size:.88rem;margin-top:.7rem;padding-top:.7rem;border-top:1px solid var(--line)}
.inline-link{display:block;margin-top:1.2rem;font-size:.85rem}.version-note{font-size:.84rem;color:var(--rose);margin:.7rem 0;max-width:72ch}
.date-index{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1.4rem}.date-index a{font-size:.78rem;padding:.25rem .7rem;border:1px solid var(--line);border-radius:20px;text-decoration:none}.year{font-size:2.4rem;letter-spacing:-.04em;margin-top:2.4rem;color:var(--accent)}.month-heading{margin:1.4rem 0;text-transform:capitalize}
.month-records{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.3rem;align-items:start}.timeline-day{min-width:0;padding:0 0 0 .85rem;border-left:1px solid var(--line)}.timeline-day[data-illustrated="true"]{grid-column:1/-1}
.day-heading{font-size:.9rem;color:var(--muted);padding:.6rem 0 1rem}.activity,.progress-entry,.day-review{padding:1.15rem;margin-bottom:1rem;border:1px solid var(--line);border-radius:13px;background:var(--card);min-width:0;break-inside:avoid}.activity p,.progress-entry p,.day-review p{max-width:72ch}
.activity-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:.8rem;flex-wrap:wrap;margin-bottom:.5rem}.badge{font-size:.65rem;line-height:1.4;display:inline-block;border:1px solid var(--line);padding:.3rem .6rem;border-radius:20px;color:var(--muted)}.badge.positive{color:var(--green);border-color:var(--green)}.badge.uncertain{color:var(--rose);border-color:var(--rose)}
.journal-note{margin-top:1rem;padding-left:1rem;border-left:2px solid var(--accent)}.recorded-steps,.step-note{margin-top:1rem}.recorded-steps ul{font-size:.9rem;padding-left:1.2rem}.step-note p{font-size:.9rem}
.photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:1rem;margin-top:1.2rem}figure{min-width:0;max-width:680px}figure img{display:block;width:100%;height:auto;max-height:440px;object-fit:contain;border-radius:12px;background:var(--soft)}figcaption{padding-top:.5rem;font-size:.8rem;color:var(--muted)}figcaption .muted{font-size:.75rem}
.progress-entry{border-left:3px solid var(--accent)}.progress-entry h4{margin:.5rem 0}.progress-entry h4 a{text-decoration:none}.day-review{background:var(--soft);border-style:dashed}.day-review>.eyebrow{margin-bottom:.6rem}.undated{margin-top:2rem}.reading-notes{padding-left:1.2rem}.reading-notes li+li{margin-top:.6rem}
.technical{margin-top:1.5rem;border:1px solid var(--line);padding:1rem;border-radius:12px}.technical summary{cursor:pointer;color:var(--muted);font-size:.85rem}.technical pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.7rem}.technical p{margin-top:1rem;max-width:80ch}
footer{padding-top:2rem;padding-bottom:2rem;margin-top:2rem;border-top:1px solid var(--line);font-size:.75rem;color:var(--muted);display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}
@media screen and (min-width:1100px){#constancia:has(.month-card:only-child){display:grid;grid-template-columns:minmax(250px,320px) minmax(0,1fr);gap:1rem 2rem;align-items:center}#constancia:has(.month-card:only-child)>.section-heading{grid-column:2;grid-row:1;margin:0}#constancia:has(.month-card:only-child)>p{grid-column:2;grid-row:2}#constancia:has(.month-card:only-child)>.calendars{grid-column:1;grid-row:1/span 2;margin:0}}
@media(min-width:1600px){.goals-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.routines-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.routines-grid>.card[data-rich="true"]{grid-column:span 2}.month-records{grid-template-columns:repeat(3,minmax(0,1fr))}.timeline-day[data-illustrated="true"]{grid-column:span 2}}
@media(max-width:1099px){.report-layout{display:block}.report-sidebar{position:static;max-height:none;overflow:visible;margin:0;padding:1rem 0;border-block:1px solid var(--line)}.sidebar-title{display:none}nav{flex-direction:row;flex-wrap:wrap;gap:.3rem .5rem}nav a{padding:.35rem .5rem}.appearance-grid{grid-template-columns:repeat(2,minmax(0,1fr));max-width:620px}.appearance-controls{padding-top:.7rem;margin-top:.8rem}.print-hint{max-width:72ch}.hero{display:block;padding:2.5rem 0 2rem}.hero>p:last-child{padding-top:0}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){h1{font-size:clamp(2.8rem,8vw,4rem)}.cards,.routines-grid{grid-template-columns:1fr}.month-records{display:block}.hero .eyebrow{margin-top:2rem}.card{padding:1.1rem}.calendars{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}.timeline-day{margin-bottom:1.5rem}}
@media(max-width:480px){.appearance-grid{grid-template-columns:1fr}.metric{padding:1rem}.metric strong{font-size:1.55rem}.metric small{font-size:.75rem}.activity,.progress-entry,.day-review{padding:1rem}.timeline-day{padding-left:.7rem}.brand span{font-size:.6rem}.photos{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{
 :root{color-scheme:light;--bg:#fff;--card:#fff;--soft:#fff;--ink:#17121f;--muted:#51475f;--line:#bbb;--accent:#30283b;--rose:#51475f;--green:#30283b;--on-accent:#fff;--shadow:none}
 body{font-size:10pt;print-color-adjust:economy;-webkit-print-color-adjust:economy}.report-layout{display:block;max-width:none;padding:0}
 .report-sidebar,nav,.appearance-controls,.appearance-fallback,.date-index,footer>a,.technical,.technical[open]{display:none!important}
 .hero{display:block;padding-top:0;padding-bottom:1rem}.hero>p:last-child{padding-top:0}.hero .eyebrow{margin-top:1rem}.hero,main,footer{max-width:none}h1{font-size:34pt;max-width:none}h2{font-size:21pt}h3{break-after:avoid}main>section{padding-top:1.5rem}
 .metrics{grid-template-columns:repeat(4,minmax(0,1fr))}.metric,.card,.month-card{box-shadow:none;border-radius:6px}.metric{padding:.7rem}.metric strong{font-size:16pt}.calendars,.cards,.routines-grid,.goals-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .routines-grid>.card[data-rich="true"]{grid-column:auto}.month-records{display:block}.timeline-day{margin-bottom:1rem}.activity,.progress-entry,.day-review,.card{break-inside:auto}.month-card,figure{break-inside:avoid}.photos{grid-template-columns:repeat(2,minmax(0,1fr))}figure img{max-height:230px}
 .day.done{background:transparent;color:var(--ink);border:1px solid var(--muted)}a{color:inherit;text-decoration:none}.notice{background:transparent}.example-banner{margin:0 0 1rem;font-size:8pt;background:transparent}
 @supports selector(:has(*)){
  :root:has(#report-print-mode option[value="theme"]:checked){${COLOR_ALIASES}--shadow:none}
  :root:has(#report-print-mode option[value="theme"]:checked) body{print-color-adjust:exact;-webkit-print-color-adjust:exact}
  :root:has(#report-print-mode option[value="theme"]:checked) .day.done{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
  :root:has(#report-print-mode option[value="theme"]:checked) .notice,:root:has(#report-print-mode option[value="theme"]:checked) .example-banner{background:var(--soft)}
 }
 @page{margin:16mm}
}
`;
