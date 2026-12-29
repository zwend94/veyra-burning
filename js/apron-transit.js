// A playable surface transport pilot on existing Anchorage pavement. No
// procedural city geometry changes; the district owns the lane markings.
import {G,THREE,V3,Kit} from './core.js';
import {registerGround,makeOwnedGround,recallOwnedGround,recordGroundParking} from './ground.js';
import {buildRover,ROVER,WHEEL_R} from './khrover.js';
import {groundRecord,claimGround} from './vehicle-state.js';
import {removeVehicle} from './player.js';
import {ui} from './ui.js';
import {cityGroundSupport} from './surface-network.js';
import {DRAIN_BAYS} from './drain-road.js';
import {APRON_POINTS,APRON_HOME,APRON_OWNER,APRON_RETURN,APRON_COUNTER,migrateApronParking} from './apron-road.js';
const type='apron-runabout',owner=APRON_OWNER;
registerGround('city',type,{
  spec:{...ROVER,name:'Apron runabout',bodyHeight:3.4,max:18,boost:24},build:()=>buildRover(0x67948e),
  support:cityGroundSupport,maxRise:.8,maxDrop:.85,
  animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;},
});
let vehicle=null,handle=null,markings=null;
// Where the one owned runabout can be claimed and recalled: the Anchorage apron, the Legation motor court and both ends of the Long Drain Road.
export const BAYS=[{home:APRON_HOME,counter:APRON_COUNTER},{home:{pos:[-1390,180.74,-996],yaw:0},counter:[-1376,180,-995]},...DRAIN_BAYS];
const owned=()=>groundRecord(G.flags,owner.planet,owner.id)?.type===type;
const near=(p,q=APRON_HOME.pos)=>Math.hypot(p.x-q[0],p.y-q[1],p.z-q[2])<400;
// Compact districts can put several bay activation radii around one player.
// Choose the nearest actual counter (including elevation), not the first bay
// in the registry. This keeps only the locally relevant claim/recall prompt.
export function selectApronBay(pos){
  let best=null,distance=Infinity;
  for(const bay of BAYS){
    if(!near(pos,bay.home.pos))continue;
    const [x,y,z]=bay.counter,d=Math.hypot(pos.x-x,pos.y-y,pos.z-z);
    if(d<distance){distance=d;best=bay;}
  }
  return best;
}
const parkedAt=()=>migrateApronParking(groundRecord(G.flags,owner.planet,owner.id))?.park?.pos||APRON_HOME.pos;
const clearHandle=()=>{handle?.remove();handle=null;};
const from=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
function spawn(home=APRON_HOME){if(!vehicle&&owned()){migrateApronParking(groundRecord(G.flags,owner.planet,owner.id));vehicle=makeOwnedGround(type,'city',owner,home);}}
function updatePrompt(pos){
  const bay=selectApronBay(pos);
  if(!bay){clearHandle();return;}
  const home=bay.home,counter=bay.counter;
  const away=owned()&&from(vehicle?.parked?vehicle.pos.toArray():parkedAt(),home.pos)>5;
  const label=!owned()?'Claim apron runabout':away?'Recall apron runabout':null;
  if(handle?.label===label&&handle.bay===bay)return;
  clearHandle();
  if(!label)return;
  handle=G.api.interact({zone:'city',pos:V3(...counter),r:3,footOnly:true,label,f(){
    if(G.mode!=='foot'||G.zone!=='city')return;
    if(!owned()){claimGround(G.flags,owner.planet,owner.id,type);spawn(home);if(vehicle){recordGroundParking(vehicle);G.api.save();ui.toast('Apron runabout registered. Board it nearby.','good');}}
    else if((spawn(home),vehicle)&&recallOwnedGround(vehicle,home)){G.api.save();ui.toast('Runabout returned to the bay.','good');}
    else ui.toast('The bay must be clear.','bad');
    updatePrompt(V3(...counter));
  }});
  handle.bay=bay;
}
// Keep the overlay to a single batched mesh, at the existing deck surface.
export function initApronTransit(place){
  if(markings||!place||place.id!=='anchorage')return;
  const K=new Kit(),x=APRON_POINTS[0][0]-place.x,from=APRON_POINTS[0][2]-place.z,to=APRON_POINTS[1][2]-place.z,col=0x6eaaa1;
  for(const side of [-1,1])K.box(x+side*4.8,.095,(from+to)/2,.1,.03,to-from,col,{flat:true});
  for(let z=from+4;z<to-4;z+=12)K.box(x,.095,z,.14,.03,5,0xc6b17c,{flat:true});
  for(const z of [APRON_HOME.pos[2],APRON_RETURN[2]])K.box(x,.096,z-place.z,8,.03,.14,col,{flat:true});
  markings=K.build({cast:false});place.group.add(markings);
}
export function releaseApronTransit(){
  clearHandle();
  if(vehicle){if(vehicle.parked)recordGroundParking(vehicle);removeVehicle(vehicle);vehicle=null;}
}
export function updateApronTransit(pos){
  if(G.zone!=='city'){if(vehicle||handle)releaseApronTransit();return;}
  if(vehicle&&vehicle!==G.veh&&!near(pos,vehicle.pos.toArray())){if(vehicle.parked)recordGroundParking(vehicle);removeVehicle(vehicle);vehicle=null;}
  if(owned()&&near(pos,parkedAt()))spawn();
  updatePrompt(pos);
}
export function apronMap(layer){
  const at=typeof layer==='function'?layer:()=>layer;
  const item=(id,name,coords,blurb)=>{const p=V3(...coords);return {id,name,x:p.x,y:p.y,z:p.z,p,layer:at(p.y),kind:'place',noTaxi:true,blurb};};
  const places=[item('apron:bay','Anchorage runabout bay',APRON_HOME.pos,'Claim or recall your ground-only vehicle here.'),item('apron:end','Anchorage apron turnaround',APRON_RETURN,'Turn or park at the end of the marked service lane.')];
  if(owned())places.push(item('apron:vehicle','Your apron runabout',vehicle?.pos.toArray()||parkedAt(),'Your saved surface ground vehicle.'));
  return {places,roads:[{layer:at(30),points:APRON_POINTS.map(([x,y,z])=>[x,z]),name:'Anchorage service lane'}]};
}
export function apronDirections(me,dest){
  if(G.mode!=='drive'||G.veh?.type!==type||!near(me)||!near(dest)||!dest.id?.startsWith('apron:'))return null;
  const d=Math.round(Math.hypot(me.x-dest.x,me.z-dest.z));
  return {steps:[`Drive about ${d} m along the marked lane.`],legs:[{place:'anchorage',pts:[[me.x,me.z],[dest.x,dest.z]]}]};
}
