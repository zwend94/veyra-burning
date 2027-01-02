// Optional original civilian vignette and local consent follow-up at Cinder Dock.
// Passive dialogue is read-only; relationship events use the existing Format-2
// authority, without currency, mission, faction or vehicle ownership changes.
import {G,V3} from './core.js';
import {zoneRoot} from './world.js';
import {placeAssets} from './asset-places.js';
import {ui} from './ui.js';
import * as Rel from './relations.js';
import { CODEX, note, unlock } from './journal.js';
export const CINDER_CREW = Object.freeze([
 {id:'sefna-arel',name:'Sefna Arel',role:'Independent dock mechanic',x:-18,z:-19,turn:1,range:25,
  greeting:'The Lantern is waiting for a bearing. Ilan wants to make departure before the next inspection bell. I want the bearing to survive departure. We are both being unreasonable, according to Ilan.',
  topics:[
   ['Why is the ship built like that?','Those cargo boxes are not twins. The port cabin came off a passenger boat, and the starboard rack was built around a hospital water pallet. A new hull would be prettier. This one has kept people fed.'],
   ['What keeps you at Cinder?','Everyone else asks what a repair costs. Here I can ask what it is worth keeping. The bolts have the last word, unfortunately.'],
  ]},
 {id:'ilan-oss',name:'Ilan Oss',role:'Independent freighter pilot',x:-15,z:-10,turn:0,range:25,
  greeting:'If a docking clerk asks, I arrived exactly when the Lantern was scheduled. It is not a lie if the schedule has three revisions. Sefna has all three, which is inconvenient.',
  topics:[
   ['Tell me about the Crooked Lantern.','It has a good cabin, a stubborn radiator and room for more promises than cargo. I carry legitimate freight now. The paperwork can be creatively late, but the deliveries are real.'],
   ['Does Sefna ever agree with you?','Only when I say the engines should cool before we leave. If you value your ship, find someone who tells you no before the instruments do.'],
  ]},
].map(Object.freeze));
// Existing relationship history owns this optional, voluntary local agreement.
const MECHANIC='sefna-arel',PILOT='ilan-oss';
export const BEARING_OPTIONS=Object.freeze({
 start:'Offer to speak with Ilan about the departure',
 hear:'Ask what the freight can afford to wait for',
 check:'Offer a conditional departure after Sefna’s check',
 hold:'Ask them to leave the departure slot open'
});
const RESULT={
 check:{sefna:'Ilan keeps the schedule conditional until I can stand by the bearing. If it is not right, I say no. Thank you for not calling waiting a failure.',ilan:'The freight agent has an honest estimate, not a promised departure. Sefna has the last word. I can live with that.',summary:'The Crooked Lantern crew agreed to a conditional departure estimate, subject to Sefna’s own repair check.'},
 hold:{sefna:'We did not take a slot we could not use. The ship stays here until we both agree it is ready. I respect someone who leaves the next move to us.',ilan:'The departure slot can go to someone else. I would rather negotiate another time than explain a promise I cannot keep.',summary:'The Crooked Lantern crew kept the current departure slot open and will negotiate another time together.'}
};
for(const c of CINDER_CREW)Rel.registerContact(c.id,c.name,'Veyra');
for(const [id,r] of Object.entries(RESULT)){
 const key='cinder-bearing-'+id;
 CODEX[key]={id:key,cat:'places',title:'A Bearing Held · '+(id==='check'?'Conditional departure':'Open slot'),text:r.summary};
}
export function bearingRecord(flags=G.flags){
 const which=['check','hold'].find(c=>flags?.rel?.[MECHANIC]?.seen?.['bearing:'+c]===1||flags?.rel?.[PILOT]?.seen?.['bearing:'+c]===1);
 if(which)return {step:3,choice:which};
 const start=flags?.rel?.[MECHANIC]?.seen?.['bearing:asked']===1;
 return {step:start?(flags?.rel?.[PILOT]?.seen?.['bearing:heard']===1?2:1):0,choice:null};
}
// Read the already-earned First Watch trail, never start or settle it here.
// Cinder's own freight bar remains the sole decision contact.
function liftNineLine(flags) {
 if(flags?.watchSlip!==true)return null;
 if(flags.granted?.watchManifest){
  if(flags.watchPublic===true)return 'The public count is up, and the names stay private. Someone can point to the missing people without telling every passing clerk who was aboard. That is worth keeping.';
  if(flags.watchPublic===false)return 'The only copy went to the families. They get to decide who reads it. A freighter captain should not be selling the names of people who trusted a passage.';
  return 'Sallow says the record has been settled. I will leave the terms to the people who know them.';
 }
 if(flags.watchChart===true)return 'Sallow keeps the freight bar right here on Cinder Dock. Show him the corrected passenger count; he is the one who can explain what the families need from the record.';
 return 'Take the fountain rubbing to a Zenith visitor directory. Compare the passenger total, not the number of hulls. Then bring the corrected record back to Sallow at Cinder Dock.';
}
export function cinderCrewRows(p) {
 if(p?.id!=='cinder'||!p.cap?.dock?.mouth)return [];
 const x=p.cap.pos.x,z=p.cap.pos.z+p.cap.dock.mouth[2]-35,y=p.y;
 return [
  {id:'crooked-lantern',at:[x-27,z-17],y,turn:0,range:95},
  ...CINDER_CREW.map(c=>({id:c.id,at:[x+c.x,z+c.z],y,turn:c.turn,range:c.range,clip:'Idle',solid:false})),
 ];
}
export function createCinderCrew({getPlace=()=>G.places.find(p=>p.zone==='space'&&p.id==='cinder'),
 parent=()=>zoneRoot('space'),place=placeAssets,interact=h=>G.api.interact(h),
 onFoot=()=>G.zone==='space'&&G.mode==='foot',choose=options=>ui.choose(options),
 playerPos=()=>G.api?.playerPos?.(),save=()=>G.api?.save?.()}={}) {
 let mounted=null,handles=[];
 function speak(c,body){
  const h=handles.find(h=>h.id===c.id),flags=G.flags,lease=mounted;
  const active=()=>onFoot()&&h?.handle.zone==='space'&&flags===G.flags&&lease===mounted&&handles.includes(h);
  if(!active())return;
  // Mutating choices require the original loaded contact, save session and
  // physical range at press-time. A same-place Continue replaces G.flags.
  const closeEnough=()=>{
   const at=playerPos();
   return active()&&G.player?.alive===true&&!G.crossing&&!G.prologueActive&&
     at&&h.handle.pos.distanceTo(at)<4;
  };
  function agree(action){
   if(!closeEnough())return;
   const r=bearingRecord(flags);
   if(c.id===MECHANIC&&action==='start'&&!r.step){
    Rel.nudge(MECHANIC,0,'bearing:asked',flags);save();
    return speak(c,'Ask Ilan what the freight agent needs. I will not promise a departure we cannot safely make. No replacement part or payment is being asked of you.');
   }
   if(c.id===PILOT&&action==='hear'&&r.step===1){
    Rel.nudge(PILOT,0,'bearing:heard',flags);save();
    return speak(c,'The agent needs an honest estimate, not another firm promise. Tell Sefna I can keep it conditional, or give up the slot. The decision to leave is ours.');
   }
   if(c.id===MECHANIC&&r.step===2&&Object.hasOwn(RESULT,action)){
    const isCheck=action==='check';
    Rel.nudge(MECHANIC,isCheck?9:13,'bearing:'+action,flags);
    Rel.nudge(PILOT,isCheck?13:9,'bearing:'+action,flags);
    unlock('cinder-bearing-'+action);note(RESULT[action].summary);save();
    return speak(c,RESULT[action].sefna);
   }
  }
  const r=bearingRecord(flags),opts=c.topics.map(([t,line])=>({t,f:()=>{if(active())speak(c,line)}}));
  if(c.id===PILOT&&liftNineLine(flags))opts.push({t:'Ask about the Lift Nine passenger record.',f:()=>{
   if(!active())return;const line=liftNineLine(flags);if(line)speak(c,line);
  }});
  const add=action=>opts.push({t:BEARING_OPTIONS[action],f:()=>agree(action)});
  if(c.id===MECHANIC){
   if(!r.step)add('start');
   if(r.step===2){add('check');add('hold');}
  }else if(c.id===PILOT&&r.step===1)add('hear');
  const remembered=r.choice?RESULT[r.choice][c.id===MECHANIC?'sefna':'ilan']:null;
  const context=c.id===MECHANIC&&r.step===1?'I am still waiting to hear what Ilan’s freight schedule actually requires.':c.id===MECHANIC&&r.step===2?'We can offer a conditional estimate, or let the slot go. Neither means we leave before I know the ship is ready.':c.id===PILOT&&r.step===2?'I have told you what the freight can wait for. Sefna and I can settle the estimate together.':null;
  choose({name:c.name,sub:c.role,text:body??remembered??context??c.greeting,opts:[...opts,{t:'Leave'}]});
 }
 function load(){
  if(mounted)return;
  const rows=cinderCrewRows(getPlace());if(!rows.length)return;
  for(const row of rows.slice(1))row.when=onFoot;
  mounted=place({parent:parent(),zone:'space',rows});
  handles=CINDER_CREW.map((c,i)=>{
   const row=rows[i+1];
   return {id:c.id,handle:interact({zone:'',footOnly:true,pos:V3(row.at[0],row.y,row.at[1]),r:3.25,label:'Talk to '+c.name,mapNpc:{id:c.id,name:c.name,role:c.role,zone:'space'},f:()=>speak(c)})};
  });
 }
 function update(dt,eye){
  if(!mounted||!eye)return;
  mounted.update(Math.min(Math.max(dt||0,0),.05),eye);
  for(const h of handles)h.handle.zone=onFoot()&&mounted.group.children.some(o=>o.visible&&o.userData.placementId===h.id)?'space':'';
 }
 function unload(){
  for(const h of handles)h.handle.remove();
  handles=[];mounted?.dispose();mounted=null;
 }
 return {load,update,unload,get mounted(){return mounted;}};
}
