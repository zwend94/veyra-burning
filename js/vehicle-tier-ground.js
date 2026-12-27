// Nomad/Titan use the existing ground controller, ownership, world collision
// and recovery. Only the model, catalogue and Ashwater yard interface are new.
import {G,THREE,V3,Kit,mats} from './core.js';
import {height,axisDist,EDGE} from './khland.js';
import {TIER_GROUND} from './vehicle-tiers.js';
import {registerGround,groundFor,makeOwnedGround,validGroundParking,recallOwnedGround,recordGroundParking} from './ground.js';
import {claimGround,groundRecord,parkGround} from './vehicle-state.js';
import {enterRover,removeVehicle} from './player.js';
import {ui} from './ui.js';
const ZONE='kharuun', CARTS=Object.keys(TIER_GROUND);
export const TIER_YARD=Object.freeze([30,0,-15]);
export const TIER_GROUND_HOME=Object.freeze({nomad:{pos:[34,.74,-24],yaw:0},titan:{pos:[28,.92,-34],yaw:0}});
const owner=id=>({planet:ZONE,id:'tier-'+id});
const record=(state,id)=>groundRecord(state.flags,ZONE,owner(id).id);
export function tierGroundOffer(state,id){
 const d=TIER_GROUND[id];if(!d)return {ok:false,why:'Unknown vehicle.'};
 const own=!!record(state,id),why=own?'Already owned.':state.heat>=1?'Yard held while wanted.':!Number.isFinite(state.credits)||state.credits<d.price?'Not enough credits.':'';
 return {ok:!why,own,price:d.price,why};
}
export function purchaseTierGround(state,id,available){
 const o=tierGroundOffer(state,id);if(!o.ok||!available||!claimGround(state.flags,ZONE,owner(id).id,id))return false;
 state.credits-=o.price;return true;
}
function buildGroundModel(id){
 const D=TIER_GROUND[id],g=new THREE.Group(),k=new Kit(),heavy=id==='titan';
 const wheelR=heavy?.68:.58,axles=heavy?[-2.02,0,2.02]:[-1.67,1.67],side=heavy?1.37:1.15;
 const trim=0xb69361,dark=0x222b31,glass=0x345e67,c=heavy?0x647a78:0xb68e59;
 if(heavy){
  k.box(0,.12,0,2.25,.77,4.65,c,{flat:true});
  k.wedge(0,.62,-1.35,2.15,.72,1.75,.66,.86,c,{dy:.14});
  k.box(0,.98,-1.0,1.8,.75,1.7,glass,{flat:true});k.box(0,1.43,-1.05,2.02,.18,1.88,dark);
  k.box(0,.73,1.3,2.12,.9,2.12,trim);for(const s of [-1,1])k.box(s*1.18,.8,1.1,.15,.6,2.4,dark);
 }else{
  k.wedge(0,.18,-.1,1.88,.68,4.45,.6,.80,c,{dy:.1});
  k.box(0,.68,-.72,1.53,.32,1.85,glass,{flat:true});
  k.box(0,.91,-.5,1.68,.12,1.75,dark);k.box(0,.45,1.38,1.55,.36,1.6,trim,{flat:true});
  for(const s of [-1,1]){k.box(s*.74,.72,.1,.1,1.3,.14,dark);k.box(s*.82,.28,1.3,.14,.72,1.55,trim);}
  k.box(0,1.47,1.05,1.2,.10,.37,glass);k.cyl(-.72,1.63,.8,.035,.035,.75,dark,{seg:5});
 }
 for(const s of [-1,1]){
  k.box(s*.62,.26,-2.18,.48,.15,.1,0xffe0aa,{glow:1.5});k.box(s*.65,.22,2.2,.32,.13,.08,0xd92345,{glow:1.15});
  for(const z of axles)k.box(s*side,.04,z,.54,.22,.55,dark,{flat:true});
 }
 const chassis=k.build({mat:mats.hull});g.add(chassis);
 const tyre=new Kit(),w=heavy?.48:.38;
 tyre.cyl(0,0,0,wheelR,wheelR,w,0x1d2427,{seg:12});
 tyre.cyl(0,0,0,wheelR*.49,wheelR*.49,w+.02,0x768187,{seg:8});
 for(let i=0;i<10;i++){const a=i*Math.PI/5;tyre.box(Math.cos(a)*wheelR,0,Math.sin(a)*wheelR,.045,w,.13,0x101419,{ry:-a});}
 const base=tyre.build({mat:mats.hull,cast:false});base.rotation.z=Math.PI/2;
 const wheels=[];for(const z of axles)for(const s of [-1,1]){const a=base.clone(true);a.position.set(s*side,wheelR-D.rest,z);g.add(a);wheels.push(a);}
 let disposed=false;const geo=new Set();g.traverse(x=>{if(x.geometry)geo.add(x.geometry);});
 return {group:g,chassis,wheels,dispose(){if(disposed)return;disposed=true;for(const x of geo)x.dispose();}};
}
for(const id of CARTS){
 const D=TIER_GROUND[id];
 registerGround(ZONE,id,{spec:D,build:()=>buildGroundModel(id),continuous:true,support:(x,z)=>axisDist(x,z)<=EDGE?height(x,z):null,animate(v,speed,dt){for(const w of v.wheels)w.rotation.x-=speed*dt/(id==='titan'?.68:.58);}});
}
export function tierGroundMap(state=G){
 const point=(id,name,pos,blurb)=>({id,name,x:pos[0],y:pos[1],z:pos[2],p:V3(...pos),layer:'surface',kind:'place',noTaxi:true,blurb});
 const a=[point('tier-ground:yard','Ashwater survey vehicle yard',TIER_YARD,'Purchase or recover specialized frontier rovers.')];
 for(const id of CARTS){const r=record(state,id);if(r)a.push(point('tier-ground:'+id,'Your '+TIER_GROUND[id].name,r.park?.pos||TIER_GROUND_HOME[id].pos,'Saved local rover, not an orbital vehicle.'));}
 return a;
}
export function createTierGroundDealer(){
 const live=new Map(),boards=new Map();
 const playerPos=()=>G.player?.pos||G.api.playerPos?.();
 const local=()=>G.zone===ZONE&&G.mode==='foot'&&!G.prologueActive&&(!G.player||G.player.alive!==false)&&playerPos()?.distanceTo(V3(...TIER_YARD))<4.5;
 function remove(id){const v=live.get(id);boards.get(id)?.remove();boards.delete(id);if(v){if(v.parked)recordGroundParking(v);if(G.vehicles.includes(v))removeVehicle(v);live.delete(id);}}
 function spawn(id){
  const prev=live.get(id);if(prev&&G.vehicles.includes(prev))return prev;
  if(prev){boards.get(id)?.remove();boards.delete(id);live.delete(id);}
  const v=makeOwnedGround(id,ZONE,owner(id),TIER_GROUND_HOME[id]);if(!v)return null;
  live.set(id,v);boards.set(id,G.api.interact({zone:ZONE,pos:v.pos.clone(),footOnly:true,r:v.D.r*.7+2.4,label:'Board your '+v.D.name,f:()=>{if(G.zone===ZONE&&G.mode==='foot'&&v.parked&&playerPos()?.distanceTo(v.pos)<v.D.r*.7+2.8)enterRover(v);}}));
  return v;
 }
 function recall(id){
  if(!local()||!record(G,id))return;
  const v=live.get(id),home=TIER_GROUND_HOME[id];
  if(v&&!v.parked)return ui.toast('Park the rover before recalling it.','info');
  if(v&&v.parked){if(!recallOwnedGround(v,home))return ui.toast('The recovery bay is occupied.','info');}
  else{
   if(!validGroundParking(groundFor(ZONE,id),ZONE,home))return ui.toast('The recovery bay is occupied.','info');
   parkGround(G.flags,ZONE,owner(id).id,home);if(!spawn(id))return ui.toast('The rover could not be mounted.','info');
  }
  G.api.save();ui.toast(TIER_GROUND[id].name+' returned to its own bay.','good');
 }
 function purchase(id){
  if(!local())return;
  const home=TIER_GROUND_HOME[id],def=groundFor(ZONE,id);
  if(!validGroundParking(def,ZONE,home))return ui.toast('The model’s delivery bay is occupied.','info');
  if(!purchaseTierGround(G,id,true))return ui.toast('Purchase unavailable.','info');
  if(!spawn(id)){delete G.flags[ZONE].ground[owner(id).id];G.credits+=TIER_GROUND[id].price;return ui.toast('Delivery failed; credits restored.','info');}
  G.api.save();ui.toast(TIER_GROUND[id].name+' delivered to the Ashwater yard.','good');
 }
 function open(){
  if(!local())return;
  ui.choose({name:'Ashwater Survey Vehicles',sub:'Professional and elite frontier equipment',text:'Two kinds of work: quick survey routes or heavy, patient hauling. These ground vehicles stay on Kharuun and share ordinary parking and recall.',opts:[...CARTS.map(id=>{
   const d=TIER_GROUND[id],o=tierGroundOffer(G,id);
   return o.own?{t:'Recall '+d.name,note:d.desc,f:()=>recall(id)}:{t:'Buy '+d.name+' ('+d.price+' cr)',note:d.desc,off:!o.ok,f:()=>purchase(id)};
  }),{t:'Leave'}]});
 }
 const dealer=G.api.interact({zone:G.prologueActive?'':ZONE,pos:V3(...TIER_YARD),footOnly:true,r:3.1,label:'Browse Ashwater survey vehicles',f:open});
 return {update(){
  dealer.zone=G.prologueActive?'':ZONE;
  const p=playerPos();if(!p||G.zone!==ZONE||G.prologueActive)return;
  for(const id of CARTS){
   const r=record(G,id),v=live.get(id);
   if(!r){if(v&&v!==G.veh)remove(id);continue;}
   if(v&&v!==G.veh&&v.parked&&p.distanceTo(v.pos)>220){remove(id);continue;}
   if(!v||!G.vehicles.includes(v)){
    const at=r.park?.pos||TIER_GROUND_HOME[id].pos;if(p.distanceTo(V3(...at))<140)spawn(id);
   }
   const o=live.get(id),h=boards.get(id);if(o&&h){if(o.parked)h.pos.copy(o.pos);else h.pos.set(1e6,0,1e6);}
  }
 },dispose(){dealer.remove();for(const id of CARTS)remove(id);}};
}
