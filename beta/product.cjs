'use strict';
// Product v1: counts templates, never rewrites backup content or historical logs.
const {parseBackup,fail}=require('../remote/contract.cjs');
function measure(raw){
 const d=parseBackup(raw),steps=Object.create(null);
 for(const r of d.routines){let count=0;const todo=[...r.steps];while(todo.length){const s=todo.pop();count++;todo.push(...s.children||[]);for(const v of s.variants||[]){count++;todo.push(...v.children||[]);}}steps[r.id]=count;}
 // Only explicit achieved excludes a goal, matching Planner.goalStatus. Subgoals
 // count too. Routines have no archive state in v1, so all current templates count.
 const text=JSON.parse(JSON.stringify(d));for(const l of Object.values(text.logs))for(const e of l.evidences||[])e.src='';
 return {goals:d.goals.filter(g=>g.status!=='achieved').length,totalGoals:d.goals.length,routines:d.routines.length,events:d.events.length,textBytes:Buffer.byteLength(JSON.stringify(text)),steps};
}
function evaluate(candidate,base,limits){
 for(const key of ['goals','totalGoals','routines','events','textBytes'])if(candidate[key]>limits[key]&&candidate[key]>(base?.[key]||0))fail('resource-exhausted','Superas un límite de tu plan. Conserva el candidato; puedes consultar, exportar o reducir el exceso sin borrar información automáticamente.');
 for(const [id,count]of Object.entries(candidate.steps))if(count>limits.steps&&count>(base?.steps[id]||0))fail('resource-exhausted','Esta rutina supera el límite de pasos del plan, contando subpasos y todas las alternativas. Conserva el borrador.');
 return candidate;
}
module.exports={measure,evaluate};
