// Content registration only. Chandra uses the existing travel, map, player,
// commerce, recovery and save interfaces. No engine or combat forks.
import {G,THREE,V3,smooth} from './core.js';
import {zoneRoot,addProvider,setFloor} from './world.js';
import {registerPlanet} from './universe.js';
import {registerGround,makeOwnedGround,recallOwnedGround} from './ground.js';
import {claimGround,groundRecord} from './vehicle-state.js';
import {ROVER,buildRover,WHEEL_R} from './khrover.js';
import {enterRover,removeVehicle} from './player.js';
import {populate} from './crowd.js';
import {STAR} from './celestial.js';
import {acquireAsset} from './asset-library.js';
import {setupChandraOrbit} from './chandra-orbit.js';
import {buildChandraScene} from './chandra-scene.js';
import {createChandraCampaign} from './chandra-campaign.js';
import {ZONE,ORBIT,TOP,RADIUS,CENTER,CAPITAL,SITES,CHART,ROADS,REGIONAL_ROADS,REMOTE,DISPLAYS,COLONNADE,LIMIT,height,fence,waterAt} from './chandra-data.js';
const center=V3(...CENTER),root=zoneRoot(ZONE);
const owner={planet:ZONE,id:'civic-carriage'},home={pos:[-27,.74,112],yaw:0};
const point=([x,z])=>V3(x,height(x,z),z);
registerGround(ZONE,'civic-carriage',{spec:{...ROVER,name:'Civic Carriage'},build:()=>buildRover(0xc5d7c2),continuous:true,support:(x,z)=>Math.hypot(x,z)<=LIMIT&&!waterAt(x,z)?height(x,z):null,animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;}});
let scene,campaign,removeBoxes,removeFloor,carriage,board,recall,token=0,leases=[];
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
function syncCivicAssets(cam){
  if(!scene||!cam)return;
  for(const [region,centre] of Object.entries(civicCentres)){
    const d=cam.distanceTo(centre);
    if(d>240){releaseCivic(region);continue;}
    if(d>190||civicSets.has(region))continue;
    const slots=scene.visualSlots.filter(q=>q.region===region),ticket={leases:[]};
    civicSets.set(region,ticket);
    Promise.allSettled(slots.map(async slot=>({slot,lease:await acquireAsset(slot.id)}))).then(results=>{
      const good=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
      if(!scene||civicSets.get(region)!==ticket||good.length!==slots.length){for(const {lease} of good)lease.release();return;}
      for(const {slot,lease} of good){ticket.leases.push(lease);lease.scene.position.set(slot.x,slot.y,slot.z);lease.scene.scale.setScalar(slot.scale);root.add(lease.scene);}
      scene.civicFallbacks[region].visible=false;
    });
  }
}
function load(){
  if(scene)return;scene=buildChandraScene();root.add(scene.group);
  removeBoxes=addProvider(ZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
  removeFloor=setFloor(ZONE,height);campaign=createChandraCampaign({claimCarriage:()=>{claim();mountCarriage();}});mountCarriage();
  const t=++token;
  // Approved modular models supplement the physical furnishing geometry; they
  // are visual only, mounted behind established collision volumes. A failure
  // or budget refusal leaves the procedural architecture fully playable.
  for(const [id,x,z,y,_w,h] of DISPLAYS){
    acquireAsset(id).then(l=>{if(t!==token||!scene){l.release();return;}leases.push(l);l.scene.position.set(x,y+h,z);root.add(l.scene);}).catch(()=>{});
  }
  syncCivicAssets(point(SITES.arrival));
  acquireAsset('metro-civic-colonnade').then(l=>{
    if(t!==token||!scene){l.release();return;}
    leases.push(l);l.scene.position.set(COLONNADE.x,0,COLONNADE.z);root.add(l.scene);scene.colonnadeFallback.visible=false;
  }).catch(()=>{});
}
function unload(){
  token++;for(const region of [...civicSets.keys()])releaseCivic(region);for(const l of leases)l.release();leases=[];
  board?.remove();recall?.remove();board=recall=null;
  if(carriage)removeVehicle(carriage);carriage=null;
  campaign?.dispose();campaign=null;removeBoxes?.();removeFloor?.();scene?.dispose();scene=null;
}
function update(dt,cam){
  if(!scene)return;scene.update(cam);syncCivicAssets(cam);campaign?.update(dt);
  if(carriage&&!G.vehicles.includes(carriage)){board?.remove();recall?.remove();carriage=board=recall=null;}
  mountCarriage();
  if(board)board.pos.copy(carriage.parked?carriage.pos:V3(1e6,0,1e6));
}
const chart=()=>({places:CHART.map(([id,name,blurb,site])=>{const p=point(site);return{id,name,blurb,p,x:p.x,y:p.y,z:p.z,layer:'surface',kind:'place',noTaxi:true};}),geo:{roads:[...ROADS,...REGIONAL_ROADS]}});
const CIVIC_NODES=[[0,0,100],[0,0,84],[0,0,64],[0,0,12],[-90,0,12],[-90,0,84],[90,0,12],[90,0,84],[-40,0,84],[40,0,84]];
function regions(){
  const pos=V3(0,0,12),pl={id:CAPITAL,name:'Votive Capital',blurb:'Prosperity, counted in public.',zone:ZONE,x:0,y:0,z:12,pos,pads:[point(SITES.pad)],spots:{spawn:point(SITES.arrival)},boxes:[],nodes:CIVIC_NODES,links:[[1],[0,2,8,9],[1,3],[2,4,6],[3,5],[4,8],[3,7],[6,9],[5,1],[1,7]],npcs:[],lamps:[],folk:8,seed:8422,contains:p=>Math.abs(p.x)<164&&Math.abs(p.z)<165&&p.y>-5&&p.y<50};
  populate(pl);
  const nearby=REMOTE.map(q=>{const pos=point([q.x,q.z]),pl={id:q.id,name:q.name,blurb:q.blurb,zone:ZONE,x:pos.x,y:pos.y,z:pos.z,pos,pads:[point(q.pad)],spots:{spawn:point(q.spawn)},boxes:[],nodes:[[q.x,0,q.z+6],[q.x,0,q.z+18],[q.x+8,0,q.z+18],[q.x-8,0,q.z+18]],links:[[1],[0,2,3],[1],[1]],npcs:[],lamps:[],folk:3,seed:8422+q.x,contains:p=>Math.abs(p.x-q.x)<62&&Math.abs(p.z-q.z)<62&&Math.abs(p.y)<35};populate(pl);return pl;});
  return [pl,...nearby];
}
const sea=new THREE.Color(0x416f8e),land=new THREE.Color(0x729768),sand=new THREE.Color(0xb8b9a0);
function paint(x,y,z,c){
  const q=Math.sin(x*12+y*5)*.24+Math.cos(z*11-x*4)*.21+Math.sin(y*8-z*6)*.19;
  c.copy(sea).lerp(land,smooth(-.1,.16,q)).lerp(sand,smooth(.35,.58,q)*.6);
  return smooth(.25,.45,q)*smooth(.7,.92,Math.sin(x*38+z*22)*Math.cos(y*21));
}
function makeGlobe(){
  const geo=new THREE.IcosahedronGeometry(RADIUS,18),p=geo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i)/RADIUS,y=p.getY(i)/RADIUS,z=p.getZ(i)/RADIUS;paint(x,y,z,c);c.multiplyScalar(.15+.85*Math.max(0,x*STAR.dir.x+y*STAR.dir.y+z*STAR.dir.z)).toArray(col,i*3);}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true}));m.position.copy(center);return m;
}
registerPlanet({
  id:ZONE,name:'Chandra',zone:ZONE,orbit:ORBIT,top:TOP,terrain:height,landable:(x,z)=>!waterAt(x,z),fence(p){fence(p);if(G.mode==='foot'&&waterAt(p.x,p.z)){const q=point(SITES.shore);p.copy(q);}},localSky:true,flightHandles:false,
  center,entryRadius:RADIUS+500,point:center,skipRadius:RADIUS+900,orbitArrival:center.clone().add(V3(0,0,RADIUS+1550)),
  body:{x:center.x,z:center.z,r:RADIUS,color:'rgba(105,170,158,.42)'},celestial:{position:center,radius:RADIUS,air:[.45,.79,.76],dusk:[.94,.54,.31],glow:[.76,1.05,.9],paint},
  blurb:'A republic of records, public gardens and negotiated obligations.',
  load,unload,regions,chart,campaign:{update,objective:()=>campaign?.objective(),marker:()=>campaign?.marker()},relight:(env,lights,s)=>scene?.light(env,lights,s)??1,
  arrive({v,e,changeZone,banner}){changeZone(ZONE);v.pos.set(0,TOP-250,450);e.x=-.4;G.last=CAPITAL;G.lastZone=ZONE;banner('Chandra','Votive Capital, on the bank of Commonwater');},
  depart({v,e,changeZone,banner}){changeZone(ORBIT);v.pos.copy(center).add(V3(0,0,RADIUS+1500));e.x=Math.max(e.x,.3);banner('Chandra orbit','Passenger routes above the public shore');}
});
setupChandraOrbit(makeGlobe,populate);
