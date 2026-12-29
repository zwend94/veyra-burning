// Physical working frontage, bounded occupational figures and a daily
// cross-room investigation. Ordinary route and existing shared economy/save.
import {G,V3} from './core.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {registerContact,nudge} from './relations.js';
import {grant} from './commerce.js';
import {addXp} from './rpg.js';
import {note} from './journal.js';
import {ui} from './ui.js';
import {cleanShift,shiftAct,shiftObjective} from './elyndra-shift-state.js';
const ZONE='elyndra',day=()=>Math.floor(Date.now()/86400000);
export const SHIFT_SPOTS={sal:[59,8,122],orla:[63,8,146],fara:[116,8,132],pell:[131,8,158]};
const names={
 sal:['elyndra-sal','Instrument Keeper Sal Tiran','Coastal specimen lab',0x6e9c94],
 orla:['elyndra-orla','Deck Dispatcher Orla Verr','Pelagic outbound packing room',0xbd9168],
 fara:['elyndra-fara','Shift Lead Fara Menn','Public operations room',0xa1c3b8],
 pell:['elyndra-pell','Tea Steward Pell Tove','Workers’ shaded rest court',0xc6a885]
};
for(const [id,name] of Object.values(names))registerContact(id,name,'Elyndra');
const at=k=>V3(...SHIFT_SPOTS[k]),current=()=>cleanShift(G.flags.elyndra?.coastalShift),ready=()=>G.flags.elyndra?.step===7;
export function createCoastalShift(root){
 const handles=[],cast=[];let disposed=false;
 const near=k=>!disposed&&G.zone===ZONE&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(at(k))<4.1;
 const step=(k,action,arg,after)=>{if(!near(k))return false;const v=shiftAct(current(),action,arg,G.flags.elyndra?.step);if(!v)return false;G.flags.elyndra.coastalShift=v;after?.(v);G.api.save();return true;};
 const choice=(k,a,v,t,fn)=>({t,f:()=>step(k,a,v,fn)});
 const dialog=(k,text,opts=[])=>ui.choose({name:names[k][1],sub:names[k][2],text,opts:[...opts,{t:'Leave'}]});
 function setAside(){
  const flags=G.flags,active=flags.elyndra?.coastalShift;
  return {t:'Set this shift aside',note:'Clear the unfinished work; no payment. Completed shifts remain on record.',f:()=>{
   if(G.flags!==flags||G.flags.elyndra?.coastalShift!==active)return false;
   return step('fara','cancel',null,()=>ui.toast('Shift set aside. You may accept another available shift.','info'));
  }};
 }
 function lead(){const f=current(),d=day();
  if(!ready())return dialog('fara','The rooms are open to visitors. The Open Measure requires completion of the normal charter before authorizing a new independent shift.');
  if(f.step===0)return dialog('fara','The specimen keepers compare tide readings while the packing room checks which sample crates actually leave the quay. You can help when there is a fresh shift. Both checks must be done in person.',f.last===null||d>f.last?[choice('fara','start',d,'Accept the Pelagic working shift',()=>{nudge(names.fara[0],5,'pelagic-shift-start');note('Fara requested an independent sample and packing observation.');})]:[]);
  if(f.step===3)return dialog('fara',(f.method==='compare'?'You retained both instrument readings.':'You kept the uncertainty explicit.')+' The packing register now records one departure tag, not two crates. That corrects the handover but does not grant a claim on any old artifact.',[choice('fara','report',d,'File the working shift',v=>{const r=grant({credits:140},'elyndra-coastal-shift-'+d);if(r.ok)addXp(30,'Pelagic working shift');nudge(names.fara[0],8,'pelagic-shift-first-report');nudge(names.sal[0],6,'pelagic-shift-first-report');nudge(names.orla[0],6,'pelagic-shift-first-report');note('Pelagic working shift filed. '+v.visits+' completed visits.');ui.banner('Working shift filed','+140 credits · +30 XP','mission-completed');}),setAside()]);
  return dialog('fara','Finish both marked workrooms, then return with the comparison. If you need to leave the work for now, I can clear the unfinished entry.',[setAside()]);
 }
 function lab(){const f=current();return dialog('sal','The left sample reads 2.1 and the right reads 2.4. Different timestamps; neither instrument can establish why. How shall we record the observation?',f.step===1?[
  choice('sal','read','compare','Record both readings with their timestamps',()=>note('Two measured readings preserved together.')),
  choice('sal','read','uncertain','Record that the comparison has an unknown interval',()=>note('The disputed interval is retained as uncertainty.'))
 ]:[]);}
 function dispatch(){const f=current();return dialog('orla','Two outbound slips bear the same lot and departure stamp. Only one physical crate is marked on this working shelf. What can the packing record establish?',f.step===2?[
  choice('orla','check','one','Record one tagged departure',()=>note('One physical tag entered in the packing register.')),
  {t:'Record two departed crates',f:()=>{if(near('orla')&&current().step===2)dialog('orla','One crate is actually present. The second copy is a duplicate; compare the shelf and slips again.');}}
 ]:[]);}
 function rest(){return dialog('pell','The tea court keeps a place for crews between shifts. We see many of the same people every morning; the work belongs to the community, not a single donor.',[{t:'Take a short rest',f:()=>{if(near('pell')){G.api.heal(25);G.api.save();ui.toast('Rested at the public coastal court.','good');}}}]);}
 function remove(q){const g=q.g;if(!g)return;if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();q.g=null;}
 for(const [k,fn] of [['sal',lab],['orla',dispatch],['fara',lead],['pell',rest]]){cast.push({k,pos:at(k).add(V3(0,0,-1.3)),g:null});const h=G.api.interact({zone:ZONE,footOnly:true,pos:at(k),r:3.1,label:'Talk to '+names[k][1],f:()=>{if(near(k))fn();}});handles.push(h);}
 return {update(dt,cam){if(!cam)return;for(const q of cast){const d=q.pos.distanceToSquared(cam);if(d>75**2){remove(q);continue;}if(!q.g&&d<47**2){q.g=makePerson({...LOOKS.hero,coat:names[q.k][3],coat2:0xd6d3bf,trousers:0x345057});q.g.position.copy(q.pos);root.add(q.g);}if(q.g){q.g.visible=d<52**2;if(q.g.visible)animatePerson(q.g,{talk:0},dt);}}},dispose(){disposed=true;for(const h of handles)h.remove();for(const q of cast)remove(q);},objective(){return ready()?shiftObjective(current()):null;},marker(){const q=this.objective();return q?{pos:at(q.key),label:q.title}:null;}};
}
export const shiftMap=()=>[
 {id:'elyndra-lab-annex',name:'Pelagic specimen lab',key:'sal',blurb:'A working public sample lab and instrument keeper.'},
 {id:'elyndra-packing-annex',name:'Pelagic packing room',key:'orla',blurb:'Public outbound samples and shipping observations.'},
 {id:'elyndra-operations-hall',name:'Pelagic operations room',key:'fara',blurb:'Shift lead handles the daily work register.'},
 {id:'elyndra-crew-court',name:'Coastal crew court',key:'pell',blurb:'Workers take a shaded rest here.'}
].map(({key,...q})=>{const p=at(key);return {...q,p,x:p.x,y:p.y,z:p.z,layer:'surface',kind:'place',noTaxi:true};});
