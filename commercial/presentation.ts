import type {AccessMode} from '../auth/experience';
export function mountPresentation(select:(mode:AccessMode)=>void){
 const animated=Array.from(document.querySelectorAll<HTMLElement>('.hero-copy,.product-preview,.feature-grid article,.plan-card,.access-section'));
 if('IntersectionObserver' in window){const shown=new WeakSet<Element>(),observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&!shown.has(e.target)){shown.add(e.target);e.target.classList.add('is-revealed');observer.unobserve(e.target);}},{threshold:.12});for(const element of animated){element.dataset.reveal='true';observer.observe(element);}}
 const theme=document.getElementById('commercial-theme') as HTMLSelectElement;
 theme.onchange=()=>{if(['midnight','aurora','ocean','sunset','forest'].includes(theme.value))document.body.dataset.theme=theme.value;};
 for(const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-access]')))b.onclick=()=>{const value=b.dataset.access;if(value==='login'||value==='register'){select(value);document.getElementById('access')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}};
 const status=document.getElementById('remote-status'),summary=document.getElementById('sync-summary'),recovery=document.getElementById('commercial-recovery') as HTMLDetailsElement|null;
 if(status&&summary){const sync=()=>{const title=status.querySelector<HTMLElement>('[data-phase]');const detail=title?.nextElementSibling?.textContent||'';const next=(title?.textContent||'')+(title&&['error','conflict'].includes(title.dataset.phase||'')&&detail?' · '+detail:'');if(summary.textContent!==next)summary.textContent=next;};new MutationObserver(sync).observe(status,{childList:true,subtree:true,characterData:true});sync();}
 const closeMenus=()=>{if(recovery)recovery.open=false;const demo=document.querySelector<HTMLDetailsElement>('.demo-toolbar details');if(demo)demo.open=false;};
 window.addEventListener('blur',()=>{if(document.activeElement?.tagName==='IFRAME')closeMenus();});
 document.addEventListener('pointerdown',event=>{if((event.target as Element)?.closest('dialog'))return;if(recovery?.open&&!recovery.contains(event.target as Node))recovery.open=false;const demo=document.querySelector<HTMLDetailsElement>('.demo-toolbar details');if(demo?.open&&!demo.contains(event.target as Node))demo.open=false;});
}
