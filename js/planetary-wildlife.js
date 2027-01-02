// Native wildlife: reuses the existing asset lease, planet height, collision,
// interact, audio, journal, XP and save services. No additional save schema.
import {THREE,G,V3,clamp,angDelta} from './core.js';
import {roots,solid,lineClear} from './world.js';
import {surfaceFor} from './universe.js';
import {acquireAsset} from './asset-library.js';
import {CODEX,unlock,unlocked,note,bump} from './journal.js';
import {addXp} from './rpg.js';
import {audio} from './audio.js';
import {ui} from './ui.js';
import {SPECIES,byZone,MAX_ACTIVE,ACTIVATE,RETIRE,OBSERVE_SECONDS,distance,habitatY,withinHabitat,phaseSeed,decision,dailyActivity} from './planetary-wildlife-data.js';

for(const s of SPECIES)CODEX['fauna-'+s.id]={id:'fauna-'+s.id,cat:'creatures',title:s.name,
 text:s.description+'  Habitat: '+s.habitat+' ('+s.zone+'). Rarity: '+s.rarity+'.'};

let active=null,check=0,scan=null,leaseCount=0,loaded=0,releases=0;
const from=V3(),to=V3();
const isAir=s=>s.locomotion==='fly'||s.locomotion==='swim';
function clearHandle(a){a.handle?.remove();a.handle=null;}
function drop(a){
 if(!a)return;
 a.dead=true;clearHandle(a);if(scan?.a===a)scan=null;
 for(const e of a.animals){
  e.mixer?.stopAllAction();if(e.mixer&&e.lease)e.mixer.uncacheRoot(e.lease.scene);
  if(e.lease){e.lease.release();e.lease=null;leaseCount--;releases++;}
  e.mixer=e.action=null;e.group.removeFromParent();e.group.clear();
 }
 a.group.removeFromParent();a.group.clear();a.animals.length=0;
}
export function clearPlanetaryWildlife(){drop(active);active=null;check=0;scan=null;}
function allowed(s,terrain,x,z){
 if(!withinHabitat(s,x,z,terrain))return null;
 const y=habitatY(s,terrain,x,z),r=s.body[0]*s.scale,h=s.body[1]*s.scale;
 if(s.locomotion==='swim'&&Math.max(terrain(x+r*.68,z),terrain(x-r*.68,z),terrain(x,z+r*.68),terrain(x,z-r*.68))>-1)return null;
 // Obstruction tests use the same live planetary boxes as the player.
 const cy=y+(isAir(s)?0:h*.5);
 if(solid(x,cy,z,r,h*.49).length)return null;
 return y;
}
function choosePoint(s,terrain,phase,n){
 for(let i=0;i<24;i++){
  const a=phase+i*2.399963, R=Math.min(s.radius*.78,2+n*3.2+i*.57);
  const x=s.center[0]+Math.cos(a)*R,z=s.center[1]+Math.sin(a)*R,y=allowed(s,terrain,x,z);
  if(y!==null)return V3(x,y,z);
 }
 return null;
}
function clip(e,name){
 if(!e.mixer||!e.lease||e.clip===name)return;
 const c=e.lease.animations.find(c=>c.name===name);if(!c)return;
 const next=e.mixer.clipAction(c).reset().play();
 if(e.action){e.action.fadeOut(.2);next.fadeIn(.2);}
 e.action=next;e.clip=name;
}
function create(s,terrain){
 const a={s,terrain,group:new THREE.Group(),animals:[],dead:false,handle:null,elapsed:0,look:0,visible:null,sound:8,speciesId:'fauna-'+s.id};
 a.group.name='native wildlife:'+s.id;roots[s.zone]?.add(a.group);
 // Native foliage, structures and local NPCs retain first claim on the frame.
 // Only one small encounter is active, with at most two mobile / three desktop.
 const coarse=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
 const count=Math.min(s.count,MAX_ACTIVE,coarse||G.quality===0?2:MAX_ACTIVE);
 for(let i=0;i<count;i++){
  const phase=phaseSeed(s.id,i),p=choosePoint(s,terrain,phase,i);
  if(!p||a.animals.some(e=>e.p.distanceTo(p)<1.6))continue;
  const group=new THREE.Group();group.name=s.name+' '+i;group.position.copy(p);group.scale.setScalar(s.scale*(.91+i*.065));a.group.add(group);
  const e={p,group,phase,yaw:phase,clock:phase*4,behavior:'rest',clip:null,lease:null,goal:null,speed:0,animationCarry:0};
  a.animals.push(e);
  acquireAsset(a.speciesId).then(lease=>{
    if(a.dead||G.zone!==s.zone){lease.release();return;}
    e.lease=lease;leaseCount++;loaded++;group.add(lease.scene);
    lease.scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
    e.mixer=new THREE.AnimationMixer(lease.scene);clip(e,isAir(s)?s.locomotion==='fly'?'Fly':'Swim':'Idle');
  }).catch(()=>{e.failed=true;}); // an absent model is never a visible or observable animal
 }
 return a;
}
function move(a,e,dt,p,vel){
 const s=a.s,terrain=a.terrain,d=e.p.distanceTo(p),prev=e.behavior;
 e.clock+=dt;e.behavior=decision(s,d,vel>.6,prev,e.clock,a.activity);
 let speed=0,yaw=e.yaw;
 if(isAir(s)){
  let angle=e.phase+e.clock*(s.locomotion==='fly'?.15:.095),R=s.radius*(s.locomotion==='fly'?.63:.48);
  const x=s.center[0]+Math.cos(angle)*R,z=s.center[1]+Math.sin(angle)*R;
  yaw=e.behavior==='flee'?Math.atan2(e.p.x-p.x,e.p.z-p.z):Math.atan2(x-e.p.x,z-e.p.z);speed=s.pace*(e.behavior==='flee'?1.5:.68+.32*a.activity);
 }else if(e.behavior==='flee'||e.behavior==='warn'){
  yaw=Math.atan2(e.p.x-p.x,e.p.z-p.z);speed=e.behavior==='flee'?s.pace*2.3:prev==='warn'?.4:.15;
 }else if(e.behavior==='wander'){
  const angle=e.phase+e.clock*.10,R=s.radius*.7;
  const x=s.center[0]+Math.cos(angle)*R,z=s.center[1]+Math.sin(angle)*R;
  yaw=Math.atan2(x-e.p.x,z-e.p.z);speed=s.pace*(.72+.28*a.activity);
 }
 if(speed){
  const home=distance(e.p.x,e.p.z,...s.center);
  if(home>s.radius*.82)yaw=Math.atan2(s.center[0]-e.p.x,s.center[1]-e.p.z);
  let sx=0,sz=0;for(const other of a.animals){if(other===e)continue;const dx=e.p.x-other.p.x,dz=e.p.z-other.p.z,l=Math.hypot(dx,dz);if(l<2.6&&l>.03){sx+=dx/l*(2.6-l);sz+=dz/l*(2.6-l);}}
  if(Math.abs(sx)+Math.abs(sz)>.01&&home<s.radius*.82)yaw=Math.atan2(Math.sin(yaw)+sx,Math.cos(yaw)+sz);
  e.yaw+=clamp(angDelta(e.yaw,yaw),-dt*2.1,dt*2.1);
  const x=e.p.x+Math.sin(e.yaw)*speed*dt,z=e.p.z+Math.cos(e.yaw)*speed*dt,y=allowed(s,terrain,x,z);
  if(y!==null&&(isAir(s)||Math.abs(y-e.p.y)<.6)){
   e.p.set(x,y,z);
  }else{e.yaw+=dt*1.7;speed=0;}
 }
 e.speed=speed;
 // Height is always sampled from the actual collision floor; only the visible
 // rig bobs, so locomotion never accumulates vertical drift.
 e.group.position.copy(e.p);e.group.rotation.y=e.yaw;
 if(s.locomotion==='fly'){e.group.position.y+=Math.sin(e.clock*1.6)*.42;e.group.rotation.z=Math.sin(e.clock*.7)*.14;}
 else if(s.locomotion==='swim'){e.group.position.y+=.18+.18*Math.sin(e.clock*.95);e.group.rotation.z=Math.sin(e.clock*.9)*.18;}
 else if(s.locomotion==='hop'&&speed){e.group.position.y+=Math.max(0,Math.sin(e.clock*6))*.38;}
 else if(speed)e.group.position.y+=Math.abs(Math.sin(e.clock*speed*4))*.075;
 if(e.mixer){
  const name=s.locomotion==='fly'?'Fly':s.locomotion==='swim'?'Swim':e.behavior==='warn'?'Alert':speed?s.locomotion==='hop'?'Hop':'Walk':'Idle';
  clip(e,name);if(e.action)e.action.timeScale=speed&&!isAir(s)?Math.min(2.1,speed/s.pace):1;
  // Slow animation evaluation beyond ordinary observation range. Actual rig
  // motion still advances by accumulated real elapsed time, not frame count.
  e.animationCarry+=dt;if(d<32||e.animationCarry>.12){e.mixer.update(e.animationCarry);e.animationCarry=0;}
 }
}
function visibleTarget(a,p,only=null){
 const s=a.s,r=s.observe;
 let best=null,dmin=r;
 for(const e of a.animals){
  if(!e.lease||e.failed||only&&only!==e)continue;
  const y=e.group.position.y+(isAir(s)?.3:s.body[1]*s.scale*.6),d=Math.hypot(e.p.x-p.x,y-p.y,e.p.z-p.z);
  if(d>dmin||d<1.9)continue;
  // A harmless animal cannot be catalogued through a wall or from the wrong
  // side of a ridge. Check the observer's real eye, not the map marker.
  from.copy(p);from.y+=.65;to.set(e.p.x,y,e.p.z);
  if(!lineClear(from,to))continue;
  best=e;dmin=d;
 }
 return best;
}
function beginObservation(a){
 if(a.dead||G.zone!==a.s.zone||G.mode!=='foot'||!G.player?.alive||unlocked(a.speciesId))return;
 const e=visibleTarget(a,G.player.pos);if(!e){ui.toast('Find a clear view of the animal.','info');return;}
 scan={a,e,elapsed:0};ui.toast('Hold still to observe '+a.s.name+'…','info');
}
function observe(a,p,dt,speed){
 const foot=G.mode==='foot'&&!G.safe&&G.player.alive&&!G.crossing;
 a.look-=dt;
 if(a.look<=0||scan?.a===a){
  a.look=.12;
  const nearbyService=G.handles.some(h=>h!==a.handle&&h.zone===G.zone&&h.pos.distanceTo(p)<4.5);
  a.visible=foot&&!nearbyService&&!unlocked(a.speciesId)?visibleTarget(a,p,scan?.a===a?scan.e:null):null;
 }
 const e=foot&&!unlocked(a.speciesId)?a.visible:null;
 if(e&&!a.handle){
  // The prompt is only registered once we have range and unobstructed view.
  // Bind to observer feet in the native interaction service (including touch).
  a.handle=G.api.interact({zone:a.s.zone,footOnly:true,pos:p,r:2.1,label:'Observe '+a.s.name,f:()=>beginObservation(a)});
 }
 if(a.handle){if(!e)clearHandle(a);else {a.handle.pos.copy(p);a.handle.pos.y=G.player.body.p.y;}}
 if(!scan||scan.a!==a)return;
 if(!foot||!e||scan.e!==e||speed>.48){scan=null;return;}
 scan.elapsed+=dt;if(scan.elapsed<OBSERVE_SECONDS)return;
 scan=null;a.visible=null;
 if(unlock(a.speciesId)){
  const earned=addXp(a.s.xp,'wildlife').gained;
  bump('wildlifeObservations');note('Field observation: '+a.s.name+' at '+a.s.habitat+'.');
  ui.toast(a.s.name+' recorded in the creature codex'+(earned?'  +'+earned+' XP':''),'good');audio.sfx('ui',{vol:.35});G.api.save();
 }
 clearHandle(a);
}
export function updatePlanetaryWildlife(dt){
 const zone=G.zone,player=G.player,surface=surfaceFor(zone),species=byZone(zone);
 if(!player||!surface||!species.length||G.mode==='title'||G.mode==='auto'||G.crossing){
  if(active)clearPlanetaryWildlife();return;
 }
 const p=player.pos,alt=p.y-surface.terrain(p.x,p.z);
 if(active&&(active.s.zone!==zone||distance(p.x,p.z,...active.s.center)>RETIRE||alt>55))clearPlanetaryWildlife();
 check-=dt;
 if(check<=0&&!active&&alt<43){
  check=.38;
  const s=species.filter(s=>distance(p.x,p.z,...s.center)<ACTIVATE).sort((a,b)=>distance(p.x,p.z,...a.center)-distance(p.x,p.z,...b.center))[0];
  if(s)active=create(s,surface.terrain);
 }
 if(!active)return;
 const a=active,speed=player.vel?.length()||0;
 // Memoize a single clock-scaled activity value per encounter, no per-agent solar calculations.
 a.activity=dailyActivity(a.s.id,G.api.timeOfDay?.());
 for(const e of a.animals)move(a,e,dt,p,speed);
 if(!G.safe&&!G.crossing)observe(a,p,dt,speed);else {clearHandle(a);scan=null;}
 // Quiet species-specific variations of existing bounded world effects.
 a.sound-=dt;
 if(a.sound<=0){a.sound=11+Math.abs(Math.sin(a.elapsed*.33))*11;
  const nearest=a.animals.find(e=>e.lease&&e.p.distanceTo(p)<14);
  if(nearest&&G.mode==='foot'&&!G.safe&&!G.crossing){
   if(a.s.temper==='territorial'&&nearest.behavior==='warn')audio.sfx('growl',{vol:.17,pitch:a.s.id==='saltback'?.72:1.28});
   else if(a.s.locomotion==='hop')audio.sfx('skitter',{vol:.16,pitch:1.3});
  }
 }
 a.elapsed+=dt;
}
export function planetaryWildlifeStatus(){
 return {activity:active?.activity??null,active:active?.s.id??null,zone:active?.s.zone??null,leaseCount,loaded,releases,scan:scan?.elapsed??0,handle:active?.handle?.label??null,
  animals:active?.animals.map(e=>({pos:e.p.toArray(),visible:e.group.position.toArray(),behavior:e.behavior,clip:e.clip,loaded:!!e.lease,draws:e.lease?.draws??0,triangles:e.lease?.triangles??0}))??[]};
}
