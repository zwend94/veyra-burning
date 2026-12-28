// The existing shop owns input, scroll, lifecycle and saving. No second modal.
import {G} from './core.js';
import {$,button} from './sheet.js';
import {ports,worlds,readRoutes,nextStop,passageCounter,counterAction} from './fractured-routes.js';

export function showPassage(m,side,body,redraw){
  const s=readRoutes(G.flags),id=passageCounter(m);
  if(!id)return;
  const choice=(box,label,code)=>{
    const b=button(box,label,'btn small','passage-'+code,()=>{
      if(counterAction(m,code))redraw();
    });
    b.style.minHeight='44px';
  };
  const card=(parent,heading,text,on=false)=>{
    const el=$('div',on?'card on':'card',parent);
    $('b','',el,heading);
    $('p','',el,text);
    return el;
  };
  $('h3','',body,'Fractured Routes');
  if(!s){
    const el=card(body,'Galactic Convergence','One empty launch. Three paid departure slips. The hospital logged six, the quay seven. Sivi at the Listening Court heard the engines at eight.');
    choice(el,'Trace the empty launch','start');
    $('p','note',side,'Optional · No fee or purchase. Your current mission stays active.');
    return;
  }
  $('h3','',side,s.resolution?'Passage guarantee':'Next crossing');
  $('p','',side,nextStop(s));
  if(s.witness)$('p','note',side,s.witness==='sealed'?'Witness account sealed · public weights only':'Anonymous times · clerks only');
  if(id==='zenith'&&s.witness&&!s.docket){
    const el=card(body,'Arrival clerk','The tare and sailing weights match. No passenger aboard. Four ports paid for that launch. Find out what each will guarantee next time.');
    choice(el,'Stamp the empty manifest','stamp');
  }else if(!s.docket){
    card(body,'Halden · Listening Court','From the east landing pad take the street north through the tall arch. Sivi waits to the right, beside the archive. Then fly to Zenith Exchange and ask at Arrival Provisions.');
  }else if(ports[id]&&!s.terms[id]){
    const q=ports[id];
    card(body,q.voice,q.line,true);
    for(const [code,label,note] of q.terms)choice(card(body,label,note),'Record · '+label,code);
  }else if(s.docket){
    const n=Object.keys(s.terms).length;
    card(body,n+' / 4 ports heard',s.resolution?'The amended record is open for inspection.':'Review the four offers at the Listening Court after every port has spoken.');
  }
  if(!s.docket)return;
  for(const w of worlds){
    const q=ports[w],term=q.terms.find(([code])=>code===s.terms[w]);
    card(body,q.name+(term?' · '+term[1]:''),term?term[2]:q.stop,!!term);
  }
}
