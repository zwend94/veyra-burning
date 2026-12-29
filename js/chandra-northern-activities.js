import {REFLECTION_POINTS,REFLECTION_TITLE,REFLECTION_CODEX,REFLECTION_START,REFLECTION_CANCEL,cleanReflection,reflectionAct,reflectionOrigin,reflectionObjective,reflectionBrief} from './chandra-reflection.js';
// Optional wilderness excursions use established journal, commerce,
// relationships and save state. No changes to the independent campaign steps.
import {G,V3} from './core.js';
import {height,state} from './chandra-data.js';
import {NORTHERN_SITES as S} from './chandra-northern-data.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {registerContact,nudge} from './relations.js';
import {registerMerchant} from './merchants.js';
import {registerMarket} from './economy.js';
import {grant} from './commerce.js';
import {addXp} from './rpg.js';
import {note,CODEX,unlock} from './journal.js';
import {ui} from './ui.js';
const ZONE='chandra',MERCHANT='chandra-watershed-provisions',KEEPER='chandra-north-mira';
const at=k=>V3(S[k][0],height(...S[k]),S[k][1]);
registerContact(KEEPER,'Mira Solen','Chandra');
registerMarket({who:MERCHANT,world:ZONE,zone:ZONE,place:'chandra-watershed-hamlet',name:'Watershed Refuge Supplies',mul:{quiet_salts:.88,weave_fibre:.9}});
registerMerchant({id:MERCHANT,who:MERCHANT,zone:ZONE,world:ZONE,place:'chandra-watershed-hamlet',name:'Watershed Refuge Supplies',spot:at('village').toArray(),spec:'general',goods:true,faction:'traders',purse:650,mul:1,buys:['utility','food','medical','material'],stock:[['quiet_salts',5],['medkit',4],['weave_fibre',4],['sunfruit',6]],services:['food']});
const observations={
 ridge:[1,'Amethyst Ridge','Slate bands thick enough to mark with a thumb separate younger woodland roots from a weathered mineral face. The public survey records the bands, not an ancient origin.'],
 shelter:[2,'Slate Hollow','The overhanging stone shelters a recent repair and an older, unsigned tablet. Neither is proof of the tablet’s origin. The caretakers mark the safe approach for winter visitors.'],
 village:[4,'Watershed Hamlet','A common table holds the seasonal path and watershed ledger. Some visitors wish to publish the route to the fragile stone; the caretakers ask that the observations be public but the vulnerable site remain unadvertised.']
};
for(const [k,[,title,content]] of Object.entries(observations))CODEX['chandra-north-'+k]={id:'chandra-north-'+k,cat:'places',title,text:content};
export function northState(raw){
 const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const safe={seen:Number.isInteger(r.seen)&&r.seen>=0&&r.seen<=7?r.seen:0,decision:['public','protected'].includes(r.decision)?r.decision:null};
 if(safe.decision&&Object.hasOwn(r,'reflection'))safe.reflection=cleanReflection(r.reflection);return safe;
}
CODEX[REFLECTION_CODEX]={id:REFLECTION_CODEX,cat:'places',title:'The Watershed observation circuit',text:'Caretakers practice ground, shade and open sky in a deliberate sequence. Their contemporary public exercise makes no claim about the older stones or the origin of the Hush.'};
export function createNorthernActivities(root){
 const handles=[],near=k=>G.zone===ZONE&&G.mode==='foot'&&G.player?.alive!==false&&!G.prologueActive&&G.api.playerPos().distanceTo(at(k))<4;
 const current=()=>northState(state(G.flags).northern),reflection=()=>cleanReflection(current().reflection);
 const reflAt=k=>{const [x,z]=REFLECTION_POINTS[k].at;return V3(x,height(x,z),z);};
 const reflNear=k=>G.zone===ZONE&&G.mode==='foot'&&G.player?.alive!==false&&!G.prologueActive&&G.api.playerPos().distanceTo(reflAt(k))<3.5;
 const markerHandles=[];
 function practice(action,key,expected){
  if(['start','cancel'].includes(action)?!near('village'):!reflNear(key))return false;
  // Only the active circuit that opened this dialogue may be set aside.
  // Every accepted mark/start replaces its state, as does a loaded save.
  if(action==='cancel'&&state(G.flags).northern?.reflection!==expected)return false;
  const local=current(),r=reflectionAct(local.reflection,action,key,{agreed:!!local.decision,origin:reflectionOrigin(G.flags)});if(!r)return false;
  state(G.flags).northern={...local,reflection:r.state};
  if(r.result==='started'){note('Mira offered the contemporary Watershed reflection circuit.');ui.toast('Reflection circuit begun · west approach','info');}
  else if(r.result==='cancelled')ui.toast('Reflection set aside · you may begin again with Mira','info');
  else if(r.result==='reset')ui.toast('Order interrupted · return to the ground mark','info');
  else if(r.result==='held')ui.toast('Observation held · '+r.state.index+'/3','good');
  else{if(grant({credits:90,items:[['quiet_salts',1]]},'chandra-watershed-reflection').ok)addXp(35,REFLECTION_TITLE);nudge(KEEPER,8,'north-reflection-complete');unlock(REFLECTION_CODEX);note('Watershed reflection circuit completed in sequence.');ui.banner('Reflection circuit complete','+90 credits · +35 XP','mission-completed');}
  G.api.save();syncReflection();return true;
 }
 function syncReflection(){const active=reflection().step===1;for(const h of markerHandles)h.zone=active?ZONE:'';}
 for(const [key,p] of Object.entries(REFLECTION_POINTS)){
  const h=G.api.interact({zone:ZONE,footOnly:true,pos:reflAt(key),r:2.7,label:p.label,f:()=>practice('touch',key)});handles.push(h);markerHandles.push(h);
 }syncReflection();
 function record(k,decision){
  if(!near(k))return false;
  const f=state(G.flags),s=current(),[bit,title,content]=observations[k];
  if((s.seen&bit)||(k==='village'&&!['public','protected'].includes(decision)))return false;
  s.seen|=bit;
  if(k==='village'){s.decision=decision;nudge(KEEPER,decision==='protected'?10:5,'north-visitor-agreement');}
  f.northern=s;
  if(grant({credits:45},'chandra-north-'+k).ok)addXp(15,title);
  note(content);G.api.save();return true;
 }
 function handle(k,label,fn){handles.push(G.api.interact({zone:ZONE,footOnly:true,pos:at(k),r:3.1,label,f:()=>{if(near(k))fn();}}));}
 for(const [k,[bit,title,content]] of Object.entries(observations))handle(k,k==='village'?'Talk to Mira Solen':'Inspect '+title,()=>{
   const s=current(),opts=[];
   if(!(s.seen&bit)){
    if(k==='village'){
     opts.push({t:'Publish the public observations and route',f:()=>record(k,'public')},{t:'Publish observations; protect the fragile site',f:()=>record(k,'protected')});
    }else opts.push({t:'Record this field observation',f:()=>record(k)});
   }
   if(k==='village'){
    opts.push({t:'Browse refuge supplies',f:()=>{if(near(k))G.api.shop(MERCHANT);}});
    if(s.decision&&reflection().step===0)opts.push({t:REFLECTION_START,f:()=>practice('start')});
    if(s.decision&&reflection().step===1){const active=state(G.flags).northern.reflection;opts.push({t:REFLECTION_CANCEL,note:'Clear the unfinished sequence; no reward',f:()=>practice('cancel',null,active)});}
   }
   const extra=k==='village'&&s.decision?'\n\n'+reflectionBrief(reflection(),reflectionOrigin(G.flags)):'';
   ui.choose({name:k==='village'?'Mira Solen':title,sub:k==='village'?'Watershed field keeper':'Public field observation',text:content+(s.seen&bit?' Your observation is already in the public ledger.':'')+extra,opts:[...opts,{t:'Leave'}]});
 });
 const g=makePerson({...LOOKS.rebel,coat:0x787385,coat2:0xaea1bb,trousers:0x38303c});
 g.position.copy(at('village')).add(V3(0,0,-1.15));g.visible=false;root.add(g);
 return {objective(){const q=reflectionObjective(reflection());return q?{title:q.title,text:q.text}:null;},marker(){const q=reflectionObjective(reflection());return q?{pos:reflAt(q.key),label:q.title}:null;},update(dt){syncReflection();const p=G.api.playerPos?.();g.visible=!!p&&g.position.distanceToSquared(p)<125**2;if(g.visible)animatePerson(g,{talk:0},dt);},dispose(){for(const h of handles)h.remove();if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}};
}
