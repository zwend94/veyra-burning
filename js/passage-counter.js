// The Passage tab of an existing shop, which owns input, scroll and lifecycle. No second modal.
import {G} from './core.js';
import {$,button} from './sheet.js';
import {ports,worlds,readPassage,nextStop,passageCounter,counterAction} from './fractured-routes.js';

export function showPassage(m,side,body,redraw){
  const s=readPassage(G.flags),id=passageCounter(m);
  if(!s||!id)return;
  const card=(heading,text,on=false)=>{
    const el=$('div',on?'card on':'card',body);
    $('b','',el,heading);
    $('p','',el,text);
    return el;
  };
  $('h3','',body,'Passage between worlds');
  $('h3','',side,s.filed?'Passage guarantee':'Next crossing');
  $('p','',side,nextStop(s));
  if(!s.terms[id]){
    const q=ports[id];
    card(q.voice,q.line,true);
    for(const [code,label,note] of q.terms)button(card(label,note),'Record · '+label,'btn small','passage-'+code,()=>{if(counterAction(m,code))redraw();}).style.minHeight='44px';
  }
  for(const w of worlds){
    const q=ports[w],term=q.terms.find(([code])=>code===s.terms[w]);
    card(q.name+(term?' · '+term[1]:''),term?term[2]:q.stop,!!term);
  }
}
