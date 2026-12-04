import {canonical,digest,type Revision} from './session';
import {renderVerifiedHistory,validateReportRange,type ReportRange} from './activity-report';
export interface HistoryArchive {format:'fullhouse-history-archive';version:1;coverage:string;sources:Revision[];gaps?:string[];manifestHash?:string}
const ordered=(v:any):any=>v&&typeof v==='object'?(Array.isArray(v)?v.map(ordered):Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordered(v[k])]))):v;
export async function historyArchive(input:HistoryArchive,range?:ReportRange){
 if(!input||input.format!=='fullhouse-history-archive'||input.version!==1||!Array.isArray(input.sources)||input.sources.length>500||input.gaps&&!Array.isArray(input.gaps))throw Error('Archivo incompatible. No se modifica el Planner.');
 validateReportRange(range);
 const seen=new Set<string>(),sources:Revision[]=[];let total=0;
 for(const source of input.sources){
  if(!source||!/^[A-Za-z0-9_-]{16,80}$/.test(source.revisionId)||seen.has(source.revisionId))throw Error('Fuentes duplicadas o ambiguas. No se mezclan hechos.');seen.add(source.revisionId);
  const backup=canonical(source.backup);total+=new TextEncoder().encode(backup).length;if(total>32*1024*1024||source.backup!==backup||await digest(backup)!==source.backupHash)throw Error('Presupuesto o huella de fuente incorrectos.');sources.push({...source});
 }
 const full={format:input.format,version:1,coverage:input.coverage,sources,gaps:input.gaps||[]},manifestHash=await digest(JSON.stringify(ordered(full)));
 if(input.manifestHash&&input.manifestHash!==manifestHash)throw Error('El manifiesto del archivo fue alterado.');
 // Filter only the view. No rewritten backups or invented source hashes.
 const presentation=renderVerifiedHistory(sources,{kind:input.coverage==='exact-segment-sources-not-whole-account'?'segment':'archive',range,gaps:(input.gaps||[]).length,manifestHash});
 return {json:JSON.stringify({...full,manifestHash},null,2),...presentation,sources,manifestHash};
}
