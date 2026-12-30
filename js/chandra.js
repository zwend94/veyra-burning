import './chandra-seven-catalog.js';
import {SEVEN_ROADS,PLACES as SEVEN_PLACES,CHART as SEVEN_CHART,W as sevenPoint} from './chandra-seven-data.js';
import {createNorthernActivities} from './chandra-northern-activities.js';
import {NORTHERN_ROAD,NORTHERN_SPURS,NORTHERN_PAD,NORTHERN_SPAWN,NORTHERN_CIRCLE,NORTHERN_SITES} from './chandra-northern-data.js';
import {placeAssets} from './asset-places.js';
import {WILD_ROAD,WILD_SPURS} from './chandra-wilds-data.js';
import {paintChandraHighlands as orbitalPaint} from './chandra-orbital-art.js';
import { createLocalGlobe } from './celestial-view.js';
// Content registration only. Chandra uses the existing travel, map, player,
// commerce, recovery and save interfaces. No engine or combat forks.
import {G,THREE,V3,smooth} from './core.js';
import {zoneRoot,addProvider,setFloor} from './world.js';
import {registerPlanet,registerZoneRuntime} from './universe.js';
import {registerGround,makeOwnedGround,recallOwnedGround} from './ground.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {ROVER,buildRover,WHEEL_R} from './khrover.js';
import {enterRover,removeVehicle} from './player.js';
import {populate} from './crowd.js';
import {acquireAsset,acquireRegional,assetManifest} from './asset-library.js';
import {qualityAssetId,compatibleQualityAsset} from './asset-quality.js';
import {CHANDRA_SURFACE_VARIANTS} from './regional-asset-variants.js';
import {setupChandraOrbit} from './chandra-orbit.js';

import {createChandraCampaign} from './chandra-campaign.js';
import {ZONE,ORBIT,TOP,RADIUS,CENTER,CAPITAL,SITES,CHART,ROADS,REGIONAL_ROADS,REMOTE,DISPLAYS,COLONNADE,VENUES,height,fence,waterAt,inBounds,leaveWater} from './chandra-data.js';
const center=V3(...CENTER),root=zoneRoot(ZONE);
const acquireSurface=acquireRegional(CHANDRA_SURFACE_VARIANTS);
const owner={planet:ZONE,id:'civic-carriage'},home={pos:[-27,.74,112],yaw:0};
const point=([x,z])=>V3(x,height(x,z),z);
// The Ceramic Exchange's two lateral recessed counters are already part of
// its native market-arcade collision geometry. Only metadata is added for
// their physical positions; Rill's original public counter is unchanged.
function ceramicRetailSpots(){
  const [,x,z]=VENUES.find(v=>v[0]==='Ceramic Exchange'),spots={};
  for(const [key,side] of [['ceramicWestRetail',-1],['ceramicEastRetail',1]]){
    spots[key]=point([x+side*3.9,z-8.8]);
    spots[key+'Keeper']=point([x+side*3.9,z-12.2]);
    spots[key+'Door']=point([x+side*8,z-8.8]);
  }
  return spots;
}
registerGround(ZONE,'civic-carriage',{spec:{...ROVER,name:'Civic Carriage'},build:()=>buildRover(0xc5d7c2),continuous:true,support:(x,z)=>inBounds(x,z)&&!waterAt(x,z)?height(x,z):null,animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;}});
let scene,campaign,removeBoxes,removeFloor,carriage,board,recall,wildProps,northern,seven,token=0,leases=[];
// Save-facing registration remains eager; only surface geometry code is deferred.
let buildChandraScene=null,createSevenbridge=null,sevenFailures=0;
const runtime=registerZoneRuntime(ZONE,async attempt=>{
  if(!buildChandraScene)({buildChandraScene}=await (attempt?import(`./chandra-scene.js?vb-retry=${attempt}`):import('./chandra-scene.js')));
  // A successful scene import is retained even if Sevenbridge code fails.
  // Sevenbridge's first import is canonical, independent of scene retries.
  if(!createSevenbridge){
    try{({createSevenbridge}=await (sevenFailures?import(`./chandra-seven.js?vb-retry=${sevenFailures}`):import('./chandra-seven.js')));}
    catch(error){sevenFailures++;throw error;}
  }
  return {load,unload};
});
export const CERAMIC_PROP_ROWS=[
 {id:'chandra-garden-arcade',at:[42,56.8],range:42,solid:false},
 {id:'chandra-garden-arcade',at:[62,56.8],range:42,solid:false},
 {id:'table-set',at:[45.2,44],range:28,solid:false},
 {id:'table-set',at:[58.8,44],range:28,solid:false},
 {id:'market-arcade',at:[52,24.8],range:28,solid:false}
];
// Lakecrest's existing public loan exhibition has a real chart gallery
// and visitor study tables. Four nearby leases leave the central host/aisle
// and original pavilion untouched; the activity still owns its own state.
export const CULTURAL_PROP_ROWS=[
 {id:'holo-table',at:[318,-250],range:32},
 {id:'holo-table',at:[332,-250],range:32},
 {id:'table-set',at:[318,-244],range:32,boxes:[[-1.192,0,-.662,1.112,1,1.172]]},
 {id:'table-set',at:[332,-244],range:32,boxes:[[-1.192,0,-.662,1.112,1,1.172]]}
];
export const NORTH_PROP_ROWS=[
 {id:'ruin-stela',at:[-560,-611],range:58},
 {id:'listener-chime',at:[-170,-773],range:45},
 {id:'cargo-crate',at:[388,-580],range:42},
 {id:'listener-cell',at:NORTHERN_CIRCLE,range:44,boxes:Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+Math.PI/6,x=Math.cos(a)*4.3,z=Math.sin(a)*4.3;return [x-.32,.2,z-.32,x+.32,3.8,z+.32];})}
];
export const WILD_PROP_ROWS=[{id:'table-set',at:[-416,-138],range:82,boxes:[[-1.192,0,-.662,1.112,1,1.172]]},{id:'command-console',at:[-438,-171],range:82},{id:'cargo-crate',at:[-468,-147],range:75}];
function claim(){claimGround(G.flags,owner.planet,owner.id,'civic-carriage');}
function mountCarriage(){
  if(carriage||groundRecord(G.flags,ZONE,owner.id)?.type!=='civic-carriage')return;
  carriage=makeOwnedGround('civic-carriage',ZONE,owner,home);if(!carriage)return;
  board=G.api.interact({zone:ZONE,footOnly:true,pos:carriage.pos,r:4,label:'Board your Civic Carriage',f:()=>enterRover(carriage)});
  recall=G.api.interact({zone:ZONE,footOnly:true,pos:V3(-33,0,112),r:3.5,label:'Recall Civic Carriage',f:()=>{if(recallOwnedGround(carriage,home))G.api.save();}});
}
const civicCentres={votive:V3(0,0,40),orchard:V3(-330,0,185),lakecrest:V3(325,0,-248)};
const civicSets=new Map();
function releaseCivic(region){
  const ticket=civicSets.get(region);if(!ticket)return;
  civicSets.delete(region);for(const l of ticket.leases)l.release();
  if(scene?.civicFallbacks[region])scene.civicFallbacks[region].visible=true;
}
// Only the actual Votive residence building uses this existing tier
// resolver. Keep the other three civic models and the original group
// fallback intact; collision remains the authored scene boxes.
function syncResidenceDetail(ticket,cam){
  const r=ticket.residence;if(!r)return;
  const id=r.slot.id;
  const desired=qualityAssetId(id,G.quality,Math.hypot(cam.x-r.slot.x,cam.y-r.slot.y,cam.z-r.slot.z),r.wanted);
  if(desired===r.wanted)return;
  r.wanted=desired;const generation=++r.generation;
  if(desired===r.selected)return;
  const valid=()=>scene&&civicSets.get('votive')===ticket&&r.generation===generation;
  assetManifest().then(entries=>{
    if(!valid())return null;
    const profile=entries.find(a=>a.id===desired),base=entries.find(a=>a.id===id);
    if(!profile||!base||(desired!==id&&!compatibleQualityAsset(base,profile)))return null;
    return acquireSurface(profile.id);
  }).then(lease=>{
    if(!lease)return;
    if(!valid()){lease.release();return;}
    const old=r.lease,index=ticket.leases.indexOf(old);
    if(index<0){lease.release();return;}
    lease.scene.position.copy(old.scene.position);lease.scene.scale.copy(old.scene.scale);
    lease.scene.userData.assetVariantId=desired;
    root.add(lease.scene);ticket.leases[index]=lease;r.lease=lease;r.selected=desired;
    old.release();
  }).catch(()=>{}); // Existing visible building remains if a variant is refused.
}
function syncCivicAssets(cam){
  if(!scene||!cam)return;
  for(const [region,centre] of Object.entries(civicCentres)){
    const d=cam.distanceTo(centre);
    if(d>240){releaseCivic(region);continue;}
    const existing=civicSets.get(region);
    if(existing){if(region==='votive')syncResidenceDetail(existing,cam);continue;}
    if(d>190)continue;
    const slots=scene.visualSlots.filter(q=>q.region===region),ticket={leases:[]};
    civicSets.set(region,ticket);
    Promise.allSettled(slots.map(async slot=>({slot,lease:await acquireSurface(slot.id)}))).then(results=>{
      const good=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
      if(!scene||civicSets.get(region)!==ticket||good.length!==slots.length){for(const {lease} of good)lease.release();return;}
      for(const {slot,lease} of good){
        ticket.leases.push(lease);lease.scene.position.set(slot.x,slot.y,slot.z);lease.scene.scale.setScalar(slot.scale);root.add(lease.scene);
        if(region==='votive'&&slot.id==='residence-stack'){
          lease.scene.userData.assetVariantId=slot.id;ticket.residence={slot,lease,selected:slot.id,wanted:slot.id,generation:0};
        }
      }
      scene.civicFallbacks[region].visible=false;
    });
  }
}
function load(){
  if(scene)return;scene=buildChandraScene();root.add(scene.group);
  removeBoxes=addProvider(ZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);seven?.provide(x,z,r,out);});
  removeFloor=setFloor(ZONE,height);wildProps=placeAssets({parent:root,zone:ZONE,rows:[...WILD_PROP_ROWS,...CERAMIC_PROP_ROWS,...NORTH_PROP_ROWS,...CULTURAL_PROP_ROWS],ground:height,acquire:acquireSurface});campaign=createChandraCampaign({claimCarriage:()=>{claim();mountCarriage();}});northern=createNorthernActivities(root);seven=createSevenbridge(root);mountCarriage();
  const t=++token;
  // Approved modular models supplement the physical furnishing geometry; they
  // are visual only, mounted behind established collision volumes. A failure
  // or budget refusal leaves the procedural architecture fully playable.
  for(const [id,x,z,y,_w,h] of DISPLAYS){
    acquireAsset(id).then(l=>{if(t!==token||!scene){l.release();return;}leases.push(l);l.scene.position.set(x,y+h,z);root.add(l.scene);}).catch(()=>{});
  }
  syncCivicAssets(point(SITES.arrival));
  acquireSurface('metro-civic-colonnade').then(l=>{
    if(t!==token||!scene){l.release();return;}
    leases.push(l);l.scene.position.set(COLONNADE.x,0,COLONNADE.z);root.add(l.scene);scene.colonnadeFallback.visible=false;
  }).catch(()=>{});
}
function unload(){
  token++;wildProps?.dispose();wildProps=null;for(const region of [...civicSets.keys()])releaseCivic(region);for(const l of leases)l.release();leases=[];
  board?.remove();recall?.remove();board=recall=null;
  if(carriage)removeVehicle(carriage);carriage=null;
  campaign?.dispose();campaign=null;northern?.dispose();northern=null;seven?.dispose();seven=null;removeBoxes?.();removeFloor?.();scene?.dispose();scene=null;
}
function update(dt,cam){
  if(!scene)return;scene.update(cam);syncCivicAssets(cam);wildProps?.update(dt,cam);campaign?.update(dt);northern?.update(dt);seven?.update(dt);
  if(carriage&&!G.vehicles.includes(carriage)){board?.remove();recall?.remove();carriage=board=recall=null;}
  mountCarriage();
  if(board)board.pos.copy(carriage.parked?carriage.pos:V3(1e6,0,1e6));
}
const chart=()=>({places:[...CHART,...SEVEN_CHART.map(([id,name,blurb,at])=>[id,name,blurb,sevenPoint(...at)])].map(([id,name,blurb,site])=>{const p=point(site);return{id,name,blurb,p,x:p.x,y:p.y,z:p.z,layer:'surface',kind:'place',noTaxi:true};}),geo:{roads:[...ROADS,...REGIONAL_ROADS,WILD_ROAD,...WILD_SPURS,NORTHERN_ROAD,...NORTHERN_SPURS,...SEVEN_ROADS]}});
const CIVIC_NODES=[[0,0,100],[0,0,84],[0,0,64],[0,0,12],[-90,0,12],[-90,0,84],[90,0,12],[90,0,84],[-40,0,84],[40,0,84],[-125,0,12],[-142,0,12],[-142,0,-7],[-142,0,-24]];
function regions(){
  const pos=V3(0,0,12),pl={id:CAPITAL,name:'Votive Capital',blurb:'Prosperity, counted in public.',zone:ZONE,x:0,y:0,z:12,pos,pads:[point(SITES.pad)],spots:{spawn:point(SITES.arrival),...ceramicRetailSpots()},boxes:[],nodes:CIVIC_NODES,links:[[1],[0,2,8,9],[1,3],[2,4,6],[3,5,10],[4,8],[3,7],[6,9],[5,1],[1,7],[4,11],[10,12],[11,13],[12]],npcs:[],lamps:[],folk:8,seed:8422,contains:p=>Math.abs(p.x)<164&&Math.abs(p.z)<165&&p.y>-5&&p.y<50};
  populate(pl);
  const nearby=REMOTE.map(q=>{const pos=point([q.x,q.z]),pl={id:q.id,name:q.name,blurb:q.blurb,zone:ZONE,x:pos.x,y:pos.y,z:pos.z,pos,pads:[point(q.pad)],spots:{spawn:point(q.spawn)},boxes:[],nodes:[[q.x,0,q.z+6],[q.x,0,q.z+18],[q.x+8,0,q.z+18],[q.x-8,0,q.z+18]],links:[[1],[0,2,3],[1],[1]],npcs:[],lamps:[],folk:3,seed:8422+q.x,contains:p=>Math.abs(p.x-q.x)<62&&Math.abs(p.z-q.z)<62&&Math.abs(p.y)<35};populate(pl);return pl;});
  const v=point(NORTHERN_SITES.village),spawn=point(NORTHERN_SPAWN),pad=point(NORTHERN_PAD);
  const refuge={id:'chandra-watershed-hamlet',name:'Watershed Hamlet',blurb:'Public refuge and high-country landing clearing.',zone:ZONE,x:v.x,y:v.y,z:v.z,pos:v,pads:[pad],spots:{spawn},boxes:[],nodes:[[spawn.x,spawn.y,spawn.z],[v.x,v.y,v.z]],links:[[1],[0]],npcs:[],lamps:[],folk:0,seed:8428,contains:p=>Math.hypot(p.x-v.x,p.z-v.z)<66&&Math.abs(p.y-v.y)<55};
  populate(refuge);
  // Sevenbridge's streets have no walls until its scene mounts, so its people arrive with it.
  const city=SEVEN_PLACES.map((q,i)=>{const pos=point(sevenPoint(...q.at)),pl={id:q.id,name:q.name,blurb:q.blurb,zone:ZONE,x:pos.x,y:pos.y,z:pos.z,pos,pads:q.pad?[point(sevenPoint(...q.pad))]:[],spots:{spawn:point(sevenPoint(...q.spawn))},boxes:[],nodes:[],links:[],people:[],npcs:[],lamps:[],folk:0,seed:8440+i,contains:p=>Math.hypot(p.x-pos.x,p.z-pos.z)<q.ext&&Math.abs(p.y-pos.y)<60};return pl;});
  return [pl,...nearby,refuge,...city];
}
const paint=orbitalPaint;
function makeGlobe(quality){return createLocalGlobe(RADIUS,center,{paint,air:[.68,.49,.89],dusk:[.98,.68,.46],glow:[1.0,.82,.67]},quality);}
registerPlanet({
  id:ZONE,name:'Chandra',zone:ZONE,orbit:ORBIT,top:TOP,terrain:height,landable:(x,z)=>!waterAt(x,z),fence(p){fence(p,G.mode==='fly');if(G.mode==='foot'&&waterAt(p.x,p.z)){if(leaveWater(p))return;const q=point(SITES.shore);p.copy(q);}},localSky:true,flightHandles:false,
  center,entryRadius:RADIUS+500,point:center,skipRadius:RADIUS+900,orbitArrival:center.clone().add(V3(0,0,RADIUS+1550)),
  body:{x:center.x,z:center.z,r:RADIUS,color:'rgba(147,106,184,.42)'},celestial:{position:center,radius:RADIUS,air:[.68,.49,.89],dusk:[.98,.68,.46],glow:[1.0,.82,.67],paint},
  blurb:'A republic of records, public gardens and negotiated obligations.',
  load:runtime.load,unload:runtime.unload,regions,chart,campaign:{update,objective:()=>(seven?.near&&seven.objective())||campaign?.objective()||northern?.objective()||seven?.objective(),marker:()=>(seven?.near&&seven.objective()?seven.marker():null)||campaign?.marker()||northern?.marker()||seven?.marker()},relight:(env,lights,s)=>(seven?.light(env),scene)?.light(env,lights,s)??1,
  arrive({v,e,changeZone,banner}){changeZone(ZONE);v.pos.set(0,TOP-250,450);e.x=-.4;G.last=CAPITAL;G.lastZone=ZONE;banner('Chandra','Votive Capital, on the bank of Commonwater');},
  depart({v,e,changeZone,banner}){changeZone(ORBIT);v.pos.copy(center).add(V3(0,0,RADIUS+1500));e.x=Math.max(e.x,.3);banner('Chandra orbit','Passenger routes above the public shore');}
});
setupChandraOrbit(makeGlobe,populate);
