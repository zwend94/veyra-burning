// Hierarchical field manual over the existing registry and ordinary modal
// stack. Optional practice remains a separate actual-action receipt panel.
import { TUTORIAL_EXERCISES, tutorialExercises } from './tutorial-exercises.js';
import { WAYFARER_TOPICS, WAYFARER_PREF_KEY, readWayfarerPreference, wayfarerInScope, wayfarerPath, wayfarerRelated } from './wayfarer-topics.js';
let style;
function ensureStyle(){
 if(style)return;
 style=document.createElement('style');
 style.textContent=`
 .wayfarer{display:grid;place-items:center;padding:8px;background:color-mix(in srgb,var(--noir-background) 86%,transparent)}
 .wayfarer .codex-sheet{width:min(1120px,100%);height:min(790px,100%);min-height:0;display:flex;flex-direction:column;gap:8px;padding:12px;background:var(--noir-background);border:1px solid var(--noir-navigation);box-shadow:inset 0 0 0 1px var(--noir-raised)}
 .wayfarer header{display:flex;align-items:center;gap:12px;justify-content:space-between;flex:0 0 auto}
 .wayfarer h2{font-size:clamp(19px,3vw,29px);color:var(--noir-navigation);font-weight:600;letter-spacing:.04em}
 .wayfarer .subtitle{font-size:12px;color:var(--noir-muted)}
 .wayfarer .codex-filter{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
 .wayfarer input{flex:1;min-width:125px;border:1px solid var(--noir-navigation);background:var(--noir-raised);color:var(--noir-text);padding:9px;font:inherit;min-height:44px}
 .wayfarer .archive-status{min-height:18px;color:var(--noir-muted);font-size:12px}
 .wayfarer .codex-workspace{flex:1;min-height:0;display:grid;grid-template-columns:minmax(210px,25%) minmax(0,1fr);gap:8px}
 .wayfarer .codex-workspace.no-contents{grid-template-columns:minmax(0,1fr)}
 .wayfarer .codex-contents{overflow:auto;overscroll-behavior:contain;min-height:0;border:1px solid var(--noir-navigation);background:var(--noir-raised);padding:7px;display:flex;flex-direction:column;gap:3px}
 .wayfarer .contents-title{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--noir-navigation);margin:4px}
 .wayfarer .contents-tools{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:3px}
 .wayfarer .contents-tools button{flex:1;font-size:11px;padding:4px}
 .wayfarer .topic-row{display:grid;grid-template-columns:38px minmax(0,1fr);align-items:stretch;gap:2px}
 .wayfarer .topic-row button,.wayfarer .topic-sub,.wayfarer .topic-all{font:inherit;font-size:13px;text-align:left;color:var(--noir-text);background:none;border:1px solid transparent;padding:6px;cursor:pointer;min-height:44px;overflow-wrap:anywhere}
 .wayfarer .topic-row .topic-chevron{text-align:center;color:var(--noir-navigation);font-size:20px;padding:3px}
 .wayfarer .topic-children{display:grid;gap:2px;padding-left:24px;border-left:1px solid var(--noir-muted);margin-left:8px}
 .wayfarer .topic-sub{font-size:12px;min-height:44px;color:var(--noir-muted)}
 .wayfarer .topic-all{font-weight:600;color:var(--noir-navigation)}
 .wayfarer .topic-row button:hover,.wayfarer .topic-all:hover,.wayfarer .topic-sub:hover,.wayfarer .codex-title:hover{border-color:var(--noir-navigation);color:var(--noir-navigation)}
 .wayfarer [aria-current=true]{border-color:var(--noir-navigation)!important;background:var(--noir-background)!important;color:var(--noir-navigation)!important}
 .wayfarer .codex-main{min-width:0;min-height:0;display:flex;flex-direction:column;gap:6px}
 .wayfarer .codex-trail{display:flex;flex-wrap:wrap;gap:5px;align-items:center;color:var(--noir-muted);font-size:12px}
 .wayfarer .codex-trail .btn{min-height:36px!important;font-size:12px;padding:4px 8px}
 .wayfarer .codex-list{flex:1;overflow:auto;overscroll-behavior:contain;min-height:0;display:grid;align-content:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:7px;padding:3px}
 .wayfarer article{display:grid;align-content:start;gap:7px;padding:12px;background:var(--noir-raised);border:1px solid var(--noir-muted);border-left:3px solid var(--noir-navigation);overflow-wrap:anywhere}
 .wayfarer article[data-status=locked],.wayfarer article[data-status=undiscovered]{border-left-color:var(--noir-muted)}
 .wayfarer article h3{font-size:17px;color:var(--noir-text)}
 .wayfarer article p,.wayfarer article small{font-size:13px;line-height:1.45}
 .wayfarer .status{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--noir-navigation)}
 .wayfarer .entry-path{font-size:11px;color:var(--noir-muted)}
 .wayfarer .codex-title{display:block;min-height:44px;text-align:left;color:var(--noir-text);background:none;border:1px solid transparent;width:100%;font:inherit;font-weight:600;padding:4px;cursor:pointer}
 .wayfarer .entry-excerpt{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
 .wayfarer .entry-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
 .wayfarer .btn{min-height:44px}
 .wayfarer .codex-reader{overflow:auto;overscroll-behavior:contain;min-height:0;padding:3px}
 .wayfarer .codex-reader article{gap:12px}
 .wayfarer .codex-reader h3{font-size:clamp(18px,3vw,25px);color:var(--noir-navigation);border-bottom:1px solid var(--noir-muted);padding-bottom:8px}
 .wayfarer .article-section{border-top:1px solid var(--noir-muted);padding-top:8px;display:grid;gap:6px}
 .wayfarer .article-section h4{font-size:13px;text-transform:uppercase;letter-spacing:.09em;color:var(--noir-navigation)}
 .wayfarer .article-section ul{padding:0 0 0 18px;font-size:13px;line-height:1.5}
 .wayfarer .article-section .btn{text-align:left;white-space:normal}
 .wayfarer .practice-list{flex:1;overflow:auto;overscroll-behavior:contain;min-height:0;display:grid;align-content:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:6px;padding:3px}
 .wayfarer [hidden]{display:none!important}
 .wayfarer .practice-actions{display:flex;flex-wrap:wrap;gap:6px}
 .wayfarer .practice-list article[data-status=complete]{border-left-color:var(--noir-navigation)}
 .wayfarer .practice-list article[data-status=active]{border-left-color:var(--noir-text)}
 .wayfarer button:focus-visible,.wayfarer input:focus-visible{outline:2px solid var(--noir-navigation);outline-offset:2px}
 @media(max-width:620px){.wayfarer .codex-workspace{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.wayfarer .codex-workspace.no-contents{grid-template-rows:minmax(0,1fr)}.wayfarer .codex-contents{max-height:min(32vh,260px)}.wayfarer .codex-sheet{padding:6px}.wayfarer .codex-list{grid-template-columns:minmax(0,1fr)}}
 @media(min-width:621px) and (max-height:460px){.wayfarer .codex-workspace{grid-template-columns:minmax(174px,28%) minmax(0,1fr)}.wayfarer .codex-workspace.no-contents{grid-template-columns:minmax(0,1fr)}.wayfarer .topic-row{grid-template-columns:34px minmax(0,1fr)}}
 @media(max-height:460px){.wayfarer{padding:3px}.wayfarer .codex-sheet{padding:5px;gap:4px}.wayfarer .subtitle{display:none}.wayfarer article{padding:7px}.wayfarer header{gap:5px}.wayfarer .codex-list{grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr))}}
 `;
 document.head.append(style);
}
function preferences(){
 try{return readWayfarerPreference(localStorage.getItem(WAYFARER_PREF_KEY));}catch{return readWayfarerPreference(null);}
}
function persist(p){try{localStorage.setItem(WAYFARER_PREF_KEY,JSON.stringify(readWayfarerPreference(p)));}catch{/* archive stays usable in private/storage-disabled sessions */}}
export function wayfarerScreen(opts,{$,button,sub,remove}){
 ensureStyle();
 const s=sub('wayfarer',{label:"Wayfarer’s Codex"}),sheet=$('div','codex-sheet',s.el),header=$('header','',sheet),heading=$('div','',header);
 $('h2','',heading,"Wayfarer’s Codex");$('p','subtitle',heading,opts.location||'Public archive');
 let pending;const done=()=>{if(remove(s))opts.onClose?.();};s.back=done;s.dispose=()=>clearTimeout(pending);
 const campaign=opts.location?opts.context()?.flags:null;
 const controls=$('div','practice-actions',header);
 button(controls,'Close','btn',done);
 const filter=$('div','codex-filter',sheet),pref=preferences();
 const contentsToggle=button(filter,'Contents','btn',()=>{pref.contents=!pref.contents;applyContents();persist(pref);});
 contentsToggle.setAttribute('aria-controls','wayfarer-contents');
 const search=$('input','',filter);search.type='search';search.placeholder='Search titles, keywords, controls…';search.setAttribute('aria-label','Search the Codex');
 const status=$('small','archive-status',sheet,'Loading archive…');status.setAttribute('aria-live','polite');
 const workspace=$('div','codex-workspace',sheet);
 const nav=$('nav','codex-contents',workspace);nav.id='wayfarer-contents';nav.setAttribute('aria-label','Table of contents');
 const main=$('div','codex-main',workspace),trail=$('div','codex-trail',main);trail.setAttribute('aria-label','Archive navigation');
 const list=$('div','codex-list',main),reader=$('div','codex-reader',main);reader.hidden=true;
 const practice=$('div','practice-list',sheet);practice.hidden=true;
 function applyContents(){nav.hidden=!pref.contents;workspace.classList.toggle('no-contents',!pref.contents);contentsToggle.setAttribute('aria-expanded',String(pref.contents));}
 applyContents();
 let practiceOpen=false,catalogueStatus='Loading archive…',practiceToggle;
 const practiceLabel=()=>{const count=tutorialExercises.progress(campaign).completed.length;return count?'Practice · '+count+'/'+TUTORIAL_EXERCISES.length:'Practice';};
 const showPanel=open=>{
   practiceOpen=open;practice.hidden=!open;filter.hidden=open;workspace.hidden=open;
   if(practiceToggle){practiceToggle.textContent=open?'Archive':practiceLabel();practiceToggle.setAttribute('aria-pressed',String(open));}
   if(open)paintPractice();else status.textContent=catalogueStatus;
 };
 function paintPractice(){
   const progress=tutorialExercises.progress(campaign);practice.textContent='';
   status.textContent='Optional practice · actual gameplay only · session results, no extra rewards';
   for(const lesson of TUTORIAL_EXERCISES){
     const active=progress.active===lesson.id,complete=progress.completed.includes(lesson.id);
     const card=$('article','',practice);card.dataset.exercise=lesson.id;card.dataset.status=active?'active':complete?'complete':'ready';
     $('span','status',card,active?'In progress':complete?'Complete':'Ready');
     $('h3','',card,lesson.title);$('p','',card,lesson.instruction);
     if(active)button(card,'Cancel practice','btn small',()=>{tutorialExercises.cancel(campaign);paintPractice();});
     else button(card,complete?'Practice again':'Start practice','btn small',()=>{
       if(!tutorialExercises.begin(campaign,lesson.id))return;
       if(lesson.continueInArchive){showPanel(false);search.focus();}else done();
     });
   }
 }
 if(campaign){practiceToggle=button(controls,practiceLabel(),'btn',()=>showPanel(!practiceOpen));practiceToggle.setAttribute('aria-pressed','false');}
 if(campaign&&tutorialExercises.progress(campaign).active)showPanel(true);
 import('./wayfarer-codex.js').then(({queryWayfarerCodex,codexEntries,wayfarerCodexEntry})=>{
   if(!s.el.isConnected)return;
   let visible=40,history=[],current=null,allRows=[];
   const selected=()=>search.value.trim()?'all':pref.scope;
   const setCurrent=(el,id)=>el.setAttribute('aria-current',String(selected()===id&&!current));
   function scope(id){
     clearTimeout(pending);pref.scope=id;search.value='';current=null;history=[];visible=40;
     if(id.includes('/')){const root=id.split('/')[0];if(!pref.expanded.includes(root))pref.expanded.push(root);}
     persist(pref);paint();list.scrollTop=0;
   }
   function paintContents(){
     const y=nav.scrollTop,focused=nav.contains(document.activeElement)?document.activeElement.dataset.navKey:null;nav.textContent='';$('h3','contents-title',nav,'Table of contents');
     const tools=$('div','contents-tools',nav);
     button(tools,'Expand all','btn small',()=>{pref.expanded=WAYFARER_TOPICS.map(t=>t.id);persist(pref);paintContents();}).dataset.navKey='expand-all';
     button(tools,'Collapse all','btn small',()=>{pref.expanded=[];persist(pref);paintContents();}).dataset.navKey='collapse-all';
     const every=button(nav,'All entries','topic-all',()=>scope('all'));every.dataset.navKey='all';setCurrent(every,'all');
     for(const t of WAYFARER_TOPICS){
       const expanded=pref.expanded.includes(t.id),r=$('div','topic-row',nav);
       const arrow=button(r,expanded?'▾':'▸','topic-chevron',()=>{pref.expanded=expanded?pref.expanded.filter(id=>id!==t.id):[...pref.expanded,t.id];persist(pref);paintContents();});
       arrow.dataset.navKey='toggle-'+t.id;arrow.setAttribute('aria-label',(expanded?'Collapse ':'Expand ')+t.label);arrow.setAttribute('aria-expanded',String(expanded));arrow.setAttribute('aria-controls','wayfarer-topic-'+t.id);
       const root=button(r,t.label,'topic-root',()=>{if(!pref.expanded.includes(t.id))pref.expanded.push(t.id);scope(t.id);});root.dataset.topic=t.id;root.dataset.navKey=t.id;setCurrent(root,t.id);
       const children=$('div','topic-children',nav);children.id='wayfarer-topic-'+t.id;children.hidden=!expanded;
       for(const c of t.children){const id=t.id+'/'+c.id,b=button(children,c.label,'topic-sub',()=>scope(id));b.dataset.topic=id;b.dataset.navKey=id;setCurrent(b,id);}
     }
     nav.scrollTop=y;if(focused)[...nav.querySelectorAll('[data-nav-key]')].find(b=>b.dataset.navKey===focused)?.focus({preventScroll:true});
   }
   const scopeLabel=id=>{if(id==='all')return 'All entries';const [root,child]=id.split('/'),t=WAYFARER_TOPICS.find(x=>x.id===root);return child?(t.children.find(x=>x.id===child)?.label||t.label):t?.label||'All entries';};
   function makeWaypoint(parent,q){
     if(!q.waypoint)return false;
     if(opts.resolve?.(q)){button(parent,'Set waypoint','btn small',()=>{if(opts.setWaypoint?.(q)){tutorialExercises.observe(campaign,'waypoint',{ok:true});done();}});return true;}
     return false;
   }
   const stateText=q=>q.status+(q.progress&&q.progress!==q.status?' · '+q.progress:'')+(q.owned?' · owned':'');
   function trailButton(title,f){return button(trail,title,'btn small',f);}
   function paintTrail(q=null){
     trail.textContent='';
     if(q){
       trailButton('Back',back);trailButton('Results',()=>{current=null;history=[];paint();});
       for(const p of wayfarerPath(q))trailButton(p.label,()=>scope(p.id));
     }else{
       $('span','',trail,search.value.trim()?'All sections · Search results':scopeLabel(pref.scope));
     }
   }
   function openEntry(id){
     const q=wayfarerCodexEntry(id,opts.context());
     if(!q)return;
     history.push({id:current,entry:id,scroll:current?reader.scrollTop:list.scrollTop});
     current=id;paintReader(q);reader.scrollTop=0;
     reader.querySelector('h3')?.focus({preventScroll:true});
   }
   function back(){
     const prior=history.pop();if(!prior||!prior.id){current=null;paint();list.scrollTop=prior?.scroll||0;([...list.querySelectorAll('[data-entry]')].find(el=>el.dataset.entry===prior?.entry)?.querySelector('.codex-title')||list.querySelector('.codex-title'))?.focus({preventScroll:true});return;}
     const q=wayfarerCodexEntry(prior.id,opts.context());
     if(!q){current=null;history=[];paint();return;}
     current=prior.id;paintReader(q);reader.scrollTop=prior.scroll;
     reader.querySelector('h3')?.focus({preventScroll:true});
   }
   function paintReader(q){
     list.hidden=true;reader.hidden=false;reader.textContent='';paintTrail(q);
     catalogueStatus=wayfarerPath(q).map(p=>p.label).join(' / ')+' · '+stateText(q);if(!practiceOpen)status.textContent=catalogueStatus;
     const card=$('article','detail-article',reader);card.dataset.entry=q.id;card.dataset.status=q.status;
     $('span','status',card,stateText(q));const title=$('h3','',card,q.title);title.tabIndex=-1;
     const section=(label)=>{const el=$('section','article-section',card);$('h4','',el,label);return el;};
     const details=section('Overview');$('p','',details,q.summary||'Read the original gameplay system for this entry.');
     {const el=section('Controls and interactions');if(q.controls.length){const ul=$('ul','',el);for(const line of q.controls)$('li','',ul,line);}else $('p','',el,'No separate control or interaction is listed for this record.');}
     {const el=section('Prerequisites');if(q.prerequisites.length){const ul=$('ul','',el);for(const item of q.prerequisites)$('li','',ul,item);}else $('p','',el,'No additional prerequisites are listed.');}
     {const el=section('Location');if(q.waypoint){$('p','',el,q.waypoint.label||q.waypoint.id);if(!makeWaypoint(el,q))$('small','',el,'Travel to the listed region to set a local waypoint.');}else $('p','',el,'No public waypoint is available for this entry.');}
     const related=wayfarerRelated(q,allRows);
     if(related.length){const el=section('Related entries');for(const r of related){const b=button(el,r.title,'btn small',()=>openEntry(r.id));b.dataset.related=r.id;}}
     paintContents();
   }
   function paint(){
     const context=opts.context(),query=search.value.trim();
     const ranked=queryWayfarerCodex({query,context});allRows=query?codexEntries(context):ranked;
     const rows=ranked.filter(r=>wayfarerInScope(r,selected()));
     current=null;reader.hidden=true;reader.textContent='';list.hidden=false;list.textContent='';paintTrail();
     catalogueStatus=rows.length+' '+(rows.length===1?'entry':'entries')+(rows.length>visible?' · showing '+visible:'');if(!practiceOpen)status.textContent=catalogueStatus;
     if(!rows.length){$('p','',list,'No entries match. Try another topic or clear your search.');paintContents();return;}
     for(const q of rows.slice(0,visible)){
       const card=$('article','entry-preview',list);card.dataset.entry=q.id;card.dataset.status=q.status;
       $('span','status',card,stateText(q));$('small','entry-path',card,wayfarerPath(q).map(p=>p.label).join(' / '));
       const h=$('h3','',card),open=button(h,q.title,'codex-title',()=>openEntry(q.id));open.setAttribute('aria-label','Read '+q.title);
       if(q.summary)$('p','entry-excerpt',card,q.summary);
       const actions=$('div','entry-actions',card);if(q.waypoint&&!makeWaypoint(actions,q))$('small','',actions,'Location: '+(q.waypoint.label||q.waypoint.id));
     }
     if(rows.length>visible)button(list,'Show more','btn',()=>{const y=list.scrollTop;visible+=40;paint();list.scrollTop=y;});
     paintContents();
   }
   const reset=()=>{visible=40;current=null;history=[];paint();list.scrollTop=0;};
   search.addEventListener('input',()=>{clearTimeout(pending);pending=setTimeout(reset,100);});paint();
 }).catch(()=>{if(s.el.isConnected){catalogueStatus='Archive unavailable. Close and try again.';if(!practiceOpen)status.textContent=catalogueStatus;}});
 return s;
}
