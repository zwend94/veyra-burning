// A playable surface transport pilot on existing Anchorage pavement. No
// procedural city geometry changes; the district owns the lane markings.
import {G,THREE,V3,Kit} from './core.js';
import {registerGround,makeOwnedGround,recallOwnedGround,recordGroundParking} from './ground.js';
import {buildRover,ROVER,WHEEL_R} from './khrover.js';
import {groundRecord,claimGround} from './vehicle-state.js';
import {removeVehicle} from './player.js';
import {ui} from './ui.js';
import {APRON_POINTS,apronSupport,APRON_HOME,APRON_OWNER,APRON_RETURN,APRON_COUNTER} from './apron-road.js';
const type='apron-runabout',owner=APRON_OWNER;
registerGround('city',type,{
  spec:{...ROVER,name:'Apron runabout',bodyHeight:3.4,max:18,boost:24},build:()=>buildRover(0x67948e),
  support:apronSupport,maxRise:.55,maxDrop:.65,
  animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;},
});
let vehicle=null,handle=null,markings=null;
const owned=()=>groundRecord(G.flags,owner.planet,owner.id)?.type===type;
const near=p=>Math.hypot(p.x-2390,p.y-30,p.z-812.5)<400;
const clearHandle=()=>{handle?.remove();handle=null;};
function spawn(){if(!vehicle&&owned())vehicle=makeOwnedGround(type,'city',owner,APRON_HOME);}
function updatePrompt(){
  const away=vehicle?.parked&&vehicle.pos.distanceTo(V3(...APRON_HOME.pos))>5;
  const label=!owned()?'Claim apron runabout':away?'Recall apron runabout':null;
  if(handle?.label===label)return;
  clearHandle();
  if(!label)return;
  handle=G.api.interact({zone:'city',pos:V3(...APRON_COUNTER),r:3,footOnly:true,label,f(){
    if(G.mode!=='foot'||G.zone!=='city')return;
    if(!owned()){claimGround(G.flags,owner.planet,owner.id,type);spawn();if(vehicle){G.api.save();ui.toast('Apron runabout registered. Board it nearby.','good');}}
    else if(vehicle&&recallOwnedGround(vehicle,APRON_HOME)){G.api.save();ui.toast('Runabout returned to the apron bay.','good');}
    else ui.toast('The apron bay must be clear.','bad');
    updatePrompt();
  }});
}
// Keep the overlay to a single batched mesh, at the existing deck surface.
export function initApronTransit(place){
  if(markings||!place||place.id!=='anchorage')return;
  const K=new Kit(),x=2390-place.x,from=720-place.z,to=905-place.z,col=0x6eaaa1;
  for(const side of [-1,1])K.box(x+side*4.8,.095,(from+to)/2,.1,.03,to-from,col,{flat:true});
  for(let z=from+4;z<to-4;z+=12)K.box(x,.095,z,.14,.03,5,0xc6b17c,{flat:true});
  for(const z of [730,895])K.box(x,.096,z-place.z,8,.03,.14,col,{flat:true});
  markings=K.build({cast:false});place.group.add(markings);
}
export function releaseApronTransit(){
  clearHandle();
  if(vehicle){if(vehicle.parked)recordGroundParking(vehicle);removeVehicle(vehicle);vehicle=null;}
}
export function updateApronTransit(pos){
  if(G.zone!=='city'||!near(pos)){if(vehicle||handle)releaseApronTransit();return;}
  spawn();updatePrompt();
}
export function apronMap(layer){
  const item=(id,name,coords,blurb)=>{const p=V3(...coords);return {id,name,x:p.x,y:p.y,z:p.z,p,layer,kind:'place',noTaxi:true,blurb};};
  const places=[item('apron:bay','Anchorage runabout bay',APRON_HOME.pos,'Claim or recall your ground-only vehicle here.'),item('apron:end','Anchorage apron turnaround',APRON_RETURN,'Turn or park at the end of the marked service lane.')];
  if(owned())places.push(item('apron:vehicle','Your apron runabout',vehicle?.pos.toArray()||groundRecord(G.flags,owner.planet,owner.id)?.park?.pos||APRON_HOME.pos,'Your saved ground vehicle.'));
  return {places,roads:[{layer,points:APRON_POINTS.map(([x,y,z])=>[x,z]),name:'Anchorage service lane'}]};
}
export function apronDirections(me,dest){
  if(G.mode!=='drive'||G.veh?.type!==type)return null;
  if(!dest.id?.startsWith('apron:'))return {steps:['Park and get out; the runabout stays on the Anchorage service lane.'],legs:[]};
  const d=Math.round(Math.hypot(me.x-dest.x,me.z-dest.z));
  return {steps:[`Drive about ${d} m along the marked lane.`],legs:[{place:'anchorage',pts:[[me.x,me.z],[dest.x,dest.z]]}]};
}
