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
import {note,CODEX} from './journal.js';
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
 return {seen:Number.isInteger(r.seen)&&r.seen>=0&&r.seen<=7?r.seen:0,decision:['public','protected'].includes(r.decision)?r.decision:null};
}
export function createNorthernActivities(root){
 const handles=[],near=k=>G.zone===ZONE&&G.mode==='foot'&&G.player?.alive!==false&&!G.prologueActive&&G.api.playerPos().distanceTo(at(k))<4;
 const current=()=>northState(state(G.flags).northern);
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
   if(k==='village')opts.push({t:'Browse refuge supplies',f:()=>{if(near(k))G.api.shop(MERCHANT);}});
   ui.choose({name:k==='village'?'Mira Solen':title,sub:k==='village'?'Watershed field keeper':'Public field observation',text:content+(s.seen&bit?' Your observation is already in the public ledger.':''),opts:[...opts,{t:'Leave'}]});
 });
 const g=makePerson({...LOOKS.rebel,coat:0x787385,coat2:0xaea1bb,trousers:0x38303c});
 g.position.copy(at('village')).add(V3(0,0,-1.15));g.visible=false;root.add(g);
 return {update(dt){const p=G.api.playerPos?.();g.visible=!!p&&g.position.distanceToSquared(p)<125**2;if(g.visible)animatePerson(g,{talk:0},dt);},dispose(){for(const h of handles)h.remove();if(g.userData.cloth)g.userData.j?.hips?.children[0]?.geometry?.dispose();g.removeFromParent();}};
}
