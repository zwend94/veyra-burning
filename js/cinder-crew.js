// One optional original civilian vignette, native to Cinder Dock. No save,
// faction, currency, mission or player-vehicle changes; private freighter is
// a stationary working asset, not an available pad or purchasable vessel.
import {G,V3} from './core.js';
import {zoneRoot} from './world.js';
import {placeAssets} from './asset-places.js';
import {ui} from './ui.js';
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
 onFoot=()=>G.zone==='space'&&G.mode==='foot',choose=options=>ui.choose(options)}={}) {
 let mounted=null,handles=[];
 function speak(c,body=c.greeting){
  const h=handles.find(h=>h.id===c.id),flags=G.flags,lease=mounted;
  const active=()=>onFoot()&&h?.handle.zone==='space'&&flags===G.flags&&lease===mounted&&handles.includes(h);
  if(!active())return;
  const extra=c.id==='ilan-oss'&&liftNineLine(flags)?[{t:'Ask about the Lift Nine passenger record.',f:()=>{
   if(!active())return; const line=liftNineLine(flags); if(line)speak(c,line);
  }}]:[];
  choose({name:c.name,sub:c.role,text:body,opts:[...c.topics.map(([t,line])=>({t,f:()=>{if(active())speak(c,line)}})),...extra,{t:'Leave'}]});
 }
 function load(){
  if(mounted)return;
  const rows=cinderCrewRows(getPlace());if(!rows.length)return;
  for(const row of rows.slice(1))row.when=onFoot;
  mounted=place({parent:parent(),zone:'space',rows});
  handles=CINDER_CREW.map((c,i)=>{
   const row=rows[i+1];
   return {id:c.id,handle:interact({zone:'',footOnly:true,pos:V3(row.at[0],row.y,row.at[1]),r:3.25,label:'Talk to '+c.name,f:()=>speak(c)})};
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
