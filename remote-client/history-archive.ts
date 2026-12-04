import {canonical,digest,type Revision} from './session';
import {activityReport} from './activity-report';
export interface HistoryArchive {format:'fullhouse-history-archive';version:1;coverage:string;sources:Revision[];gaps?:string[];manifestHash?:string}
const ordered=(v:any):any=>v&&typeof v==='object'?(Array.isArray(v)?v.map(ordered):Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordered(v[k])]))):v;
const civil=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='0100-01-01'&&v<='9999-12-31'&&Number.isFinite(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
export async function historyArchive(input:HistoryArchive,range?:{from:string;to:string}){
 if(!input||input.format!=='fullhouse-history-archive'||input.version!==1||!Array.isArray(input.sources)||input.sources.length>500||input.gaps&&!Array.isArray(input.gaps))throw Error('Archivo incompatible. No se modifica el Planner.');
 if(range&&(!civil(range.from)||!civil(range.to)||range.from>range.to))throw Error('Rango civil inválido.');
 const seen=new Set<string>(),sources:Revision[]=[],reports:string[]=[];let total=0;
 for(const source of input.sources){
  if(!source||!/^[A-Za-z0-9_-]{16,80}$/.test(source.revisionId)||seen.has(source.revisionId))throw Error('Fuentes duplicadas o ambiguas. No se mezclan hechos.');seen.add(source.revisionId);
  const backup=canonical(source.backup);total+=new TextEncoder().encode(backup).length;if(total>32*1024*1024||source.backup!==backup||await digest(backup)!==source.backupHash)throw Error('Presupuesto o huella de fuente incorrectos.');sources.push({...source});
 }
 const full={format:input.format,version:1,coverage:input.coverage,sources,gaps:input.gaps||[]},manifestHash=await digest(JSON.stringify(ordered(full)));
 if(input.manifestHash&&input.manifestHash!==manifestHash)throw Error('El manifiesto del archivo fue alterado.');
 for(const source of sources){let selected=source;if(range){const d=JSON.parse(source.backup),within=(s:string)=>!civil(s)||s>=range.from&&s<=range.to;d.logs=Object.fromEntries(Object.entries(d.logs).filter(([k])=>within(k.slice(k.lastIndexOf('@')+1))));for(const g of d.goals)g.history=g.history.filter((h:any)=>within(h.date));d.dayReviews=Object.fromEntries(Object.entries(d.dayReviews||{}).filter(([k])=>within(k)));const backup=canonical(JSON.stringify(d));selected={...source,backup,backupHash:await digest(backup)};}
  const r=await activityReport(selected);reports.push(r.html.slice(r.html.indexOf('<body>')+6,r.html.lastIndexOf('</body>')));
 }
 const note='<p>Archivo de las fuentes disponibles indicadas, conservadas por revisión. Los hechos modificados o contradictorios permanecen separados; no se suman ni se inventan definiciones. '+(range?'Vista filtrada; JSON y respaldos conservan las fuentes completas.':'Vista completa de las fuentes incluidas.')+' Fuentes: '+sources.length+'; huecos declarados: '+(input.gaps||[]).length+'. La descarga no demuestra custodia externa durable.</p>';
 const shell=(await activityReport({revisionId:'archive_empty_shell',backup:canonical(JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}})),backupHash:await digest(canonical(JSON.stringify({version:1,goals:[],routines:[],events:[],logs:{}})))})).html;
 return {json:JSON.stringify({...full,manifestHash},null,2),html:shell.slice(0,shell.indexOf('<body>')+6)+'<h1>Fullhouse · archivo histórico</h1>'+note+reports.join('<hr>')+'</body></html>',sources,manifestHash};
}
