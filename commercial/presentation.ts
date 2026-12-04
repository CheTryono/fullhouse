import type {AccessMode} from '../auth/experience';
export function mountPresentation(select:(mode:AccessMode)=>void){
 const theme=document.getElementById('commercial-theme') as HTMLSelectElement;
 theme.onchange=()=>{if(['midnight','aurora','ocean','sunset','forest'].includes(theme.value))document.body.dataset.theme=theme.value;};
 for(const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-access]')))b.onclick=()=>{const value=b.dataset.access;if(value==='login'||value==='register'){select(value);document.getElementById('access')?.scrollIntoView({block:'start',behavior:'smooth'});}};
}
