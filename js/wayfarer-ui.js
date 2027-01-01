// A dedicated manual with optional practice on the existing modal stack; the ordinary
// Journal's earned lore remains a separate, unchanged save-backed view.
import { TUTORIAL_EXERCISES, tutorialExercises } from './tutorial-exercises.js';
let style;
function ensureStyle(){
 if(style)return;
 style=document.createElement('style');
 style.textContent=`
 .wayfarer{display:grid;place-items:center;padding:8px;background:color-mix(in srgb,var(--noir-background) 86%,transparent)}
 .wayfarer .codex-sheet{width:min(1020px,100%);height:min(760px,100%);min-height:0;display:flex;flex-direction:column;gap:8px;padding:12px;background:var(--noir-background);border:1px solid var(--noir-navigation)}
 .wayfarer header{display:flex;align-items:center;gap:12px;justify-content:space-between}
 .wayfarer h2{font-size:clamp(19px,4vw,29px);color:var(--noir-navigation)}
 .wayfarer .subtitle{font-size:12px;color:var(--noir-muted)}
 .wayfarer .codex-filter{display:flex;gap:6px;flex-wrap:wrap}
 .wayfarer input,.wayfarer select{flex:1;min-width:130px;border:1px solid var(--noir-navigation);background:var(--noir-raised);color:var(--noir-text);padding:8px;font:inherit;min-height:42px}
 .wayfarer .codex-list{overflow:auto;overscroll-behavior:contain;min-height:0;display:grid;align-content:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:6px;padding:3px}
 .wayfarer article{display:grid;align-content:start;gap:5px;padding:10px;background:var(--noir-raised);border-left:2px solid var(--noir-navigation);overflow-wrap:anywhere}
 .wayfarer article[data-status=locked],.wayfarer article[data-status=undiscovered]{border-left-color:var(--noir-muted)}
 .wayfarer article h3{font-size:17px;color:var(--noir-text)}
 .wayfarer article p,.wayfarer article small{font-size:13px;line-height:1.35}
 .wayfarer .status{font-size:12px;text-transform:uppercase;color:var(--noir-navigation)}
 .wayfarer .btn{min-height:42px}
 .wayfarer .codex-list[hidden],.wayfarer .codex-filter[hidden]{display:none}
 .wayfarer .practice-list{overflow:auto;overscroll-behavior:contain;min-height:0;display:grid;align-content:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:6px;padding:3px}
 .wayfarer .practice-list[hidden]{display:none}
 .wayfarer .practice-actions{display:flex;flex-wrap:wrap;gap:6px}
 .wayfarer .practice-list article[data-status=complete]{border-left-color:var(--noir-navigation)}
 .wayfarer .practice-list article[data-status=active]{border-left-color:var(--noir-text)}
 @media(max-height:460px){.wayfarer{padding:3px}.wayfarer .codex-sheet{padding:6px;gap:4px}.wayfarer .subtitle{display:none}.wayfarer article{padding:6px}}
 `;
 document.head.append(style);
}
export function wayfarerScreen(opts,{$,button,sub,remove}){
 ensureStyle();
 const s=sub('wayfarer',{label:"Wayfarer’s Codex"}),sheet=$('div','codex-sheet',s.el),header=$('header','',sheet),heading=$('div','',header);
 $('h2','',heading,"Wayfarer’s Codex");$('p','subtitle',heading,opts.location||'Public archive');
 let pending;const done=()=>{if(remove(s))opts.onClose?.();};s.back=done;s.dispose=()=>clearTimeout(pending);
 const campaign=opts.location?opts.context()?.flags:null;
 const controls=$('div','practice-actions',header);
 button(controls,'Close','btn',done);
 const filter=$('div','codex-filter',sheet),search=$('input','',filter);search.type='search';search.placeholder='Search the Codex';search.setAttribute('aria-label','Search the Codex');
 const category=$('select','',filter);category.setAttribute('aria-label','Codex category');
 const status=$('small','',sheet,'Loading archive…');status.setAttribute('aria-live','polite');
 const list=$('div','codex-list',sheet);
 const practice=$('div','practice-list',sheet);practice.hidden=true;
 let practiceOpen=false, catalogueStatus='Loading archive…', practiceToggle;
 const practiceLabel=()=>{const count=tutorialExercises.progress(campaign).completed.length;return count?'Practice · '+count+'/'+TUTORIAL_EXERCISES.length:'Practice';};
 const showPanel=open=>{
   practiceOpen=open;practice.hidden=!open;filter.hidden=open;list.hidden=open;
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
       if(lesson.continueInArchive)showPanel(false);else done();
     });
   }
 }
 if(campaign){practiceToggle=button(controls,practiceLabel(),'btn',()=>showPanel(!practiceOpen));practiceToggle.setAttribute('aria-pressed','false');}
 if(campaign){const p=tutorialExercises.progress(campaign);if(p.active)showPanel(true);}
 import('./wayfarer-codex.js').then(({queryWayfarerCodex,codexCategories})=>{
   if(!s.el.isConnected)return;
   const categories=codexCategories();for(const row of categories){const o=$('option','',category,row.label);o.value=row.id;}
   if(!categories.some(c=>c.id==='all')){const o=$('option','',null,'All categories');o.value='all';category.prepend(o);}
   category.value='all';
   let visible=40;
   function paint(){
     const rows=queryWayfarerCodex({query:search.value,category:category.value,context:opts.context()});
     list.textContent='';catalogueStatus=rows.length+' '+(rows.length===1?'entry':'entries')+(rows.length>visible?' · showing '+visible:'');if(!practiceOpen)status.textContent=catalogueStatus;
     if(!rows.length){$('p','',list,'No entries match. Try another topic.');return;}
     for(const q of rows.slice(0,visible)){
       const card=$('article','',list);card.dataset.entry=q.id;card.dataset.status=q.status;
       $('span','status',card,q.status);$('h3','',card,q.title);
       if(q.summary||q.description)$('p','',card,q.summary||q.description);
       for(const line of [q.controls,q.prerequisites].filter(Boolean))for(const item of Array.isArray(line)?line:[line])$('small','',card,String(item));
       if(q.waypoint){
         const available=opts.resolve?.(q);
         if(available)button(card,'Set waypoint','btn small',()=>{if(opts.setWaypoint?.(q)){tutorialExercises.observe(campaign,'waypoint',{ok:true});done();}});
         else $('small','',card,'Location: '+(q.waypoint.label||q.waypoint.id)+(opts.location?' · travel to its zone to locate':''));
       }
     }
     if(rows.length>visible)button(list,'Show more','btn',()=>{const y=list.scrollTop;visible+=40;paint();list.scrollTop=y;});
   }
   const reset=()=>{visible=40;list.scrollTop=0;paint();};
   search.addEventListener('input',()=>{clearTimeout(pending);pending=setTimeout(reset,100);});category.addEventListener('change',()=>{clearTimeout(pending);reset();});paint();
 }).catch(()=>{if(s.el.isConnected){catalogueStatus='Archive unavailable. Close and try again.';if(!practiceOpen)status.textContent=catalogueStatus;}});
 return s;
}
