// Life and work at Emberstrand: sealed cargo between real quays, vent research,
// reef nursery care, a beacon walk, a tea-house custom, lodging, a ferry and
// residents whose day follows the planet's own light. Shared grant, shop,
// residence, journal and save services; one scoped record, flags.elyndra.harbour.
import {G,V3,THREE} from './core.js';
import {ui} from './ui.js';
import {makePerson,animatePerson,LOOKS} from './people.js';
import {grant,spend} from './commerce.js';
import {addXp} from './rpg.js';
import {note,bump,unlock} from './journal.js';
import {nudge} from './relations.js';
import {visitRegisteredResidence} from './safehouse.js';
import {placePlayer} from './player.js';
import {groundHeight,REGIONS,spawnPoint} from './elyndra-data.js';
import {RESIDENTS,CHANDLERY,LOFT} from './elyndra-catalog.js';
import {HARBOUR,HARBOUR_SPOTS as SPOTS,VENTS,REEF_FRAMES,BEACONS,CARGO,ROOMS,PROMENADE_Z,doorOf} from './elyndra-harbour-data.js';
import {cleanHarbour,harbourAct,ventReadings,reefCondition,REEF_WORK} from './elyndra-harbour-state.js';
const WORLD='elyndra';
const day=()=>Math.floor(Date.now()/86400000);
const read=()=>cleanHarbour(G.flags.elyndra?.harbour);
// env.t: 0 noon, .25 sunset, .5 midnight, .75 sunrise.
export const phaseOf=t=>t>=.7&&t<.9?'morning':t>=.15&&t<.33?'evening':t>=.33&&t<.7?'night':'day';
const inRoom=(x,z)=>Object.values(ROOMS).find(r=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2);
// Door, promenade, door: every leg stays in open floor.
export function residentRoute(from,to){
 const out=[],a=inRoom(...from),b=inRoom(...to);
 if(a&&a===b)return[to];
 if(a){const [x,z]=doorOf(a);out.push([x,z-a.face*.8],[x,PROMENADE_Z]);}else out.push([from[0],PROMENADE_Z]);
 if(b){const [x,z]=doorOf(b);out.push([x,PROMENADE_Z],[x,z-b.face*.8]);}else out.push([to[0],PROMENADE_Z]);
 out.push(to);return out;
}

export function createHarbour(root){
 const handles=[],folk=[];let disposed=false,phase='day';
 const near=(p,r=4.15)=>!disposed&&G.zone===WORLD&&G.mode==='foot'&&G.player?.alive&&!G.prologueActive&&G.player.pos.distanceTo(V3(...p))<r;
 const handle=(at,label,f)=>{const h=G.api.interact({zone:WORLD,footOnly:true,pos:V3(...at),r:3.05,label,f:()=>{if(near([h.pos.x,h.pos.y,h.pos.z]))f();}});handles.push(h);return h;};
 const choose=(name,sub,text,opts=[])=>ui.choose({name,sub,text,opts:[...opts,{t:'Leave'}]});
 // A choice is good only for the day, save slot and place it was offered in.
 const offer=(at,t,f,extra={})=>{const flags=G.flags,d=day();return{t,...extra,f:()=>{if(G.flags!==flags||day()!==d||!near(at))return false;return f(d);}};};
 const act=(action,arg,d=day())=>{if(!G.flags.elyndra)return null;const s=harbourAct(read(),action,arg,d);if(!s)return null;G.flags.elyndra.harbour=s;return s;};
 const pay=(credits,xp,title,line)=>{const got=grant({credits});if(got.ok)addXp(xp,title);bump('jobs');note(line);G.api.save();ui.banner(title,'+'+credits+' credits · +'+xp+' XP','mission-completed');};
 const found=()=>{if(unlock(HARBOUR.id))G.api.save();};
 const done=(w,d)=>w.day===d&&w.done, mask=(w,d)=>w.day===d?w.mask:0;

 // ---- Harbour Hall
 function desk(){
  found();const s=read(),d=day(),at=SPOTS.desk,opts=[];
  if(s.cargo)opts.push(offer(at,'Return the sealed '+CARGO[s.cargo].name,()=>{if(act('cancel')){G.api.save();ui.toast('Consignment returned. Nothing was charged.','info');}}));
  else if(s.shipped===null||s.shipped<d)for(const [id,c] of Object.entries(CARGO))opts.push(offer(at,'Carry '+c.name+' to '+c.to+' ('+c.pay+' cr)',dd=>{if(act('accept',id,dd)){note('Emberstrand consignment: '+c.name+' for '+c.to+'.');G.api.save();ui.toast('Sealed cargo aboard. Deliver it to '+c.to+'.','good');}}));
  if(mask(s.beacons,d)===7&&!done(s.beacons,d))opts.push(offer(at,'Enter the beacon walk in the harbour log',dd=>{if(act('file-beacons',null,dd))pay(120,30,'Beacon walk logged','Emberstrand: all three walking beacons checked and lit.');}));
  opts.push({t:'Read the harbour notices',f:()=>{if(near(at))choose('Harbour notices','Emberstrand','“Ash-tide marks on the mole are a record, not a warning. Each ring is a year the water carried grey.” Below it: consignments leave sealed, one a day. Beacons at the mole, the causeway head and the Cinder Saddle are everyone’s to keep lit.',[{t:'Back to the desk',f:()=>{if(near(at))desk();}}]);}});
  choose('Harbour Hall','Public desk',s.cargo?'One sealed consignment is out: '+CARGO[s.cargo].name+' for '+CARGO[s.cargo].to+'.':s.shipped!==null&&s.shipped>=d?'Today’s consignment has arrived and been signed for. The next seal is cut tomorrow. '+s.trips+' delivered so far.':'Three desks across the water are waiting on sealed cargo. Choose one; you carry it there yourself, by ship or public ferry.',opts);
 }
 // ---- Station bench: vent research and nursery filing
 function bench(){
  found();const s=read(),d=day(),at=SPOTS.bench,opts=[];
  const readings=ventReadings(d),seen=readings.filter((r,i)=>mask(s.vents,d)&1<<i);
  if(mask(s.vents,d)===7&&!done(s.vents,d))for(const r of readings)opts.push(offer(at,'Flag the '+r.name+' as running hot',dd=>{
   if(act('classify',r.id,dd))pay(130,35,'Vent survey filed','Emberstrand: the '+r.name+' is running hot today; the reading is filed with its two neighbours.');
   else{ui.toast('The figures do not support that. Compare heat and sulphur again.','info');return false;}
  }));
  if(mask(s.reef,d)===7&&!done(s.reef,d))opts.push(offer(at,'File today’s nursery care',dd=>{if(act('file-reef',null,dd))pay(100,30,'Nursery care filed','Emberstrand: three nursery frames tended and recorded.');}));
  const table=seen.length?seen.map(r=>r.name+': '+r.heat+' °C, sulphur '+r.sulphur+' ppm').join('. ')+'.':'No vent has been sampled today. The three are by the west gate, the south shore and the mole.';
  choose('Tide and Ember Station','Research bench',(done(s.vents,d)?'Today’s vent survey is filed. ':seen.length===3?'All three samples are in. One vent stands apart from the others. ':'')+table,opts);
 }
 function vent(i){
  const v=VENTS[i],s=read(),d=day(),r=ventReadings(d)[i],taken=mask(s.vents,d)&1<<i;
  choose(r.name,'Shore vent',taken||done(s.vents,d)?'Logged today: '+r.heat+' °C, sulphur '+r.sulphur+' ppm.':'The stones are warm underfoot and the water lifts in small beads.',taken||done(s.vents,d)?[]:[offer(v.at,'Take a sample',dd=>{const now=ventReadings(dd)[i];if(act('sample',v.id,dd)){note(now.name+': '+now.heat+' °C, sulphur '+now.sulphur+' ppm.');G.api.save();ui.toast(now.heat+' °C · sulphur '+now.sulphur+' ppm','good');}})]);
 }
 function frame(i){
  const q=REEF_FRAMES[i],s=read(),d=day(),state=reefCondition(d,i),tended=mask(s.reef,d)&1<<i||done(s.reef,d);
  const care=(fix,t)=>offer(q.at,t,dd=>{
   if(act('tend',{frame:q.id,fix},dd)){G.api.save();ui.toast(fix==='leave'?'Left undisturbed and recorded.':'Nursery frame tended.','good');return true;}
   ui.toast(reefCondition(dd,i)==='healthy'?'This frame is healthy. Handling it would do harm.':'That will not help what you can see on the frame.','info');return false;
  });
  choose(q.name,'Reef nursery',tended?'Recorded for today.':REEF_WORK[state].seen,tended?[]:[care('brush','Brush the silt away'),care('free','Lift the line free'),care('leave','Leave it be and record it')]);
 }
 function beacon(i){
  const b=BEACONS[i],s=read(),d=day(),lit=mask(s.beacons,d)&1<<i||done(s.beacons,d);
  choose(b.name,'Walking beacon',lit?'Burning steadily. Logged for today.':'The lamp glass is filmed with ash.',lit?[]:[offer(b.at,'Clean the glass and light it',dd=>{if(act('light',b.id,dd)){G.api.save();ui.toast(mask(read().beacons,dd)===7?'All three lit. Log the walk at the Harbour Hall.':'Beacon lit.','good');}})]);
 }
 function handover(id){
  const c=CARGO[id],s=read(),d=day(),mine=s.cargo===id;
  choose('Consignment desk','Emberstrand seal',mine?'The seal on the '+c.name+' matches the desk’s slip.':s.cargo?'This desk has no slip for '+CARGO[s.cargo].name+'.':'Sealed cargo from Emberstrand Harbour is signed for here.',mine?[offer(c.at,'Hand over the '+c.name,dd=>{if(act('deliver',id,dd))pay(c.pay,30,'Consignment delivered','Emberstrand consignment signed for: '+c.name+'.');})]:[]);
 }
 function teaHouse(){
  found();const s=read(),d=day(),at=SPOTS.host,opts=[offer(at,'Share a pot at a low table',()=>{G.api.heal(20);G.api.save();ui.toast('Rested at the Net Loft.','good');})];
  if(s.lantern===null||s.lantern<d){
   const set=(t,line,who)=>offer(at,t,dd=>{if(act('lantern',null,dd)){nudge(RESIDENTS[who].id,4,'emberstrand-lantern');note(line);G.api.save();ui.toast('Your lantern goes out with the tide.','good');}});
   opts.push(set('Set a tide lantern for the night crews','You set a lantern at Emberstrand for the night crews.',0),set('Set a tide lantern for the young reef','You set a lantern at Emberstrand for the young reef.',5));
  }
  choose('Net Loft Tea House','Shared table',s.lantern!==null&&s.lantern>=d?'Your lantern for today is already on the water.':'Here a guest may float one lantern a day and say who it is for. Nobody asks why.',opts);
 }
 function ferry(){
  const at=SPOTS.ferry;
  choose('Emberstrand ferry slip','Public electric ferry','Thirty credits to any of the six public quays. Your own craft stays where you left it.',REGIONS.map(q=>offer(at,q.name+' — 30 cr',()=>{
   if(!spend(30)){ui.toast('Need 30 credits.','bad');return false;}
   placePlayer(...spawnPoint(q),0);G.last=q.id;G.lastZone=WORLD;G.api.save();ui.banner(q.name,q.blurb);
  })));
 }
 const lodging=()=>{const pl=G.places.find(p=>p.zone===WORLD&&p.id===HARBOUR.id);if(pl)visitRegisteredResidence(LOFT,pl,V3(...SPOTS.suite));};

 handle(SPOTS.desk,'Ask at the Harbour Hall desk',desk);
 handle(SPOTS.bench,'Use the station research bench',bench);
 handle(SPOTS.counter,'Browse Strand Chandlery',()=>{found();G.api.shop(CHANDLERY);});
 handle(SPOTS.host,'Sit at the Net Loft',teaHouse);
 handle(SPOTS.suite,'Strand Loft lodging',lodging);
 handle(SPOTS.ferry,'Take the Emberstrand ferry',ferry);
 VENTS.forEach((v,i)=>handle(v.at,'Sample the '+v.name,()=>vent(i)));
 REEF_FRAMES.forEach((q,i)=>handle(q.at,'Check the '+q.name,()=>frame(i)));
 BEACONS.forEach((b,i)=>handle(b.at,'Tend the '+b.name,()=>beacon(i)));
 for(const [id,c] of Object.entries(CARGO))handle(c.at,'Emberstrand consignment desk',()=>handover(id));

 // ---- residents
 for(const p of RESIDENTS){
  const [x,z]=p.posts.day,q={p,pos:V3(x,groundHeight(x,z),z),post:p.posts.day,path:[],g:null,placed:false};
  q.h=handle([x,q.pos.y,z],'Talk to '+p.name,()=>{if(q.g?.visible)choose(p.name,p.role,p.lines[phase],[{t:'Ask about the work here',f:()=>{if(q.g?.visible&&near([q.pos.x,q.pos.y,q.pos.z],4.5))choose(p.name,p.role,p.work);}}]);});
  q.h.mapNpc = { name: p.name, role: p.role, location: HARBOUR.name, zone: WORLD };
  q.h.zone='';
  folk.push(q);
 }
 const remove=q=>{if(q.g){if(q.g.userData.cloth)q.g.userData.j?.hips?.children[0]?.geometry?.dispose();q.g.removeFromParent();q.g=null;}};
 // What the warden asks you to read is there to be seen: ash on a silted
 // basin, a looped line on a snagged one, nothing on a healthy or tended one.
 const siltGeo=new THREE.BoxGeometry(1.5,.05,2.3),lineGeo=new THREE.TorusKnotGeometry(.46,.028,64,5,2,3);
 const siltMat=new THREE.MeshStandardMaterial({color:0x9a948a,roughness:1}),lineMat=new THREE.MeshStandardMaterial({color:0xe0cfa0,roughness:.8});
 const signs=REEF_FRAMES.map(q=>{const silt=new THREE.Mesh(siltGeo,siltMat),line=new THREE.Mesh(lineGeo,lineMat);silt.position.set(q.at[0]+2.2,q.at[1]+1.02,q.at[2]);line.position.set(q.at[0]+2.2,q.at[1]+1.24,q.at[2]);line.rotation.x=Math.PI/2.4;silt.visible=line.visible=false;root.add(silt,line);return{silt,line};});
 function nursery(cam){
  const s=read(),d=day(),close=!!cam&&Math.hypot(cam.x-HARBOUR.x,cam.z-HARBOUR.z)<90;
  signs.forEach((m,i)=>{const open=close&&!done(s.reef,d)&&!(mask(s.reef,d)&1<<i),state=reefCondition(d,i);m.silt.visible=open&&state==='silted';m.line.visible=open&&state==='snagged';});
 }
 function live(dt,cam){
  const far=!cam||Math.hypot(cam.x-HARBOUR.x,cam.z-HARBOUR.z)>130;
  for(const q of folk){
   const post=q.p.posts[phase];
   if(post!==q.post){q.post=post;q.path=residentRoute([q.pos.x,q.pos.z],post);}
   // Unseen, or first seen: already where the hour puts them.
   if(far||!q.placed){q.pos.x=q.post[0];q.pos.z=q.post[1];q.path=[];q.placed=!far;}
   let step=Math.min(dt,.1)*1.5,moving=false;
   while(q.path.length&&step>0){const [x,z]=q.path[0],dx=x-q.pos.x,dz=z-q.pos.z,d=Math.hypot(dx,dz);
    if(d<=step){q.pos.x=x;q.pos.z=z;step-=d;q.path.shift();}else{q.pos.x+=dx/d*step;q.pos.z+=dz/d*step;q.heading=Math.atan2(dx,dz);step=0;moving=true;}}
   q.pos.y=groundHeight(q.pos.x,q.pos.z);q.moving=moving;q.h.pos.copy(q.pos);
  }
  // At most four figures at once, the nearest ones.
  const shown=new Set(cam?folk.filter(q=>q.pos.distanceToSquared(cam)<52**2).sort((a,b)=>a.pos.distanceToSquared(cam)-b.pos.distanceToSquared(cam)).slice(0,4):[]);
  for(const q of folk){
   if(!shown.has(q)){q.h.zone='';if(!cam||q.pos.distanceToSquared(cam)>75**2)remove(q);else if(q.g)q.g.visible=false;continue;}
   if(!q.g){q.g=makePerson({...LOOKS.hero,coat:q.p.coat,coat2:q.p.trim,trousers:0x34343c});root.add(q.g);}
   q.g.visible=true;q.h.zone=WORLD;q.g.position.copy(q.pos);if(q.moving)q.g.rotation.y=q.heading;animatePerson(q.g,{speed:q.moving?1.5:0},dt);
  }
 }
 function objective(){
  const s=read(),d=day();
  if(s.cargo){const c=CARGO[s.cargo];return{at:c.at,title:'Emberstrand consignment',text:'Carry the sealed '+c.name+' to '+c.to+'.'};}
  const next=(w,list)=>list[list.findIndex((q,i)=>!(mask(w,d)&1<<i))];
  for(const [w,list,title,verb,end,at] of [[s.vents,VENTS,'Vent survey','Sample the ','Compare the three readings at the station bench.',SPOTS.bench],[s.reef,REEF_FRAMES,'Nursery care','Check the ','File the care at the station bench.',SPOTS.bench],[s.beacons,BEACONS,'Beacon walk','Tend the ','Log the walk at the Harbour Hall desk.',SPOTS.desk]]){
   if(!mask(w,d)||done(w,d))continue;const q=next(w,list);return{at:q?q.at:at,title,text:q?verb+q.name+'.':end};
  }
  return null;
 }
 return{
  update(dt,cam){if(!disposed){live(dt,cam);nursery(cam);}},
  setPhase(t){phase=phaseOf(t);},
  dispose(){disposed=true;for(const h of handles)h.remove();for(const q of folk)remove(q);for(const m of signs){m.silt.removeFromParent();m.line.removeFromParent();}for(const q of [siltGeo,lineGeo,siltMat,lineMat])q.dispose();},
  get nurserySigns(){return signs;},
  objective,
  marker(){const o=objective();return o?{pos:V3(...o.at),label:o.title}:null;},
  get residents(){return folk;},get phase(){return phase;},
 };
}
