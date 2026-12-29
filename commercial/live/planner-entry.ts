import {mountAccess} from '../../auth/experience';
import {mountPresentation} from '../presentation';
import {startPairedPlanner,type PairedPlannerConfig} from './paired-planner';

declare const ALDANTE_APPROVED_PLANNER: PairedPlannerConfig | undefined;
const approved=typeof ALDANTE_APPROVED_PLANNER==='undefined'?undefined:ALDANTE_APPROVED_PLANNER;
const accessRoot=document.getElementById('auth-view')!;
const workspaceRoot=document.getElementById('workspace')!;
const accountRoot=document.getElementById('live-account')!;
const note=document.getElementById('environment-note')!;

function closed(message:string){
  workspaceRoot.hidden=true;
  accountRoot.hidden=true;
  mountAccess(accessRoot,{port:null,kind:'local'});
  note.textContent=message;
}
mountPresentation(()=>{accessRoot.scrollIntoView({block:'start'});});
if(approved){
  void startPairedPlanner(approved,accessRoot,workspaceRoot,accountRoot)
    .catch(()=>closed('No pudimos comprobar la configuración comercial.'));
}else closed('La cuenta comercial todavía está cerrada.');
