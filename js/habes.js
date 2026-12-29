import { acquireRegional } from './asset-library.js';
import { HABES_VARIANTS } from './regional-asset-variants.js';
import { paintHabes as orbitalPaint } from './planet-art.js';
import {buildHabesGlobe,paintHabesGiant} from './habes-globe.js';
// Habes's surface owns all local geometry, story handles, and vehicle leases.
// The engine discovers it and its independent orbit through the shared registry.
import {G,THREE,V3,clamp} from './core.js';
import {zoneRoot,addProvider,setFloor} from './world.js';
import {registerPlanet} from './universe.js';
import {smoothstep} from './celestial.js';
import {buildHabesScene} from './habes-scene.js';
import {createHabesStory} from './habes-story.js';
import {createHabesCourt} from './habes-court.js';
import {registerHabesOrbit} from './habes-orbit.js';
import {HZONE,HORBIT,HPOS,HR,HTOP,EDGE,DISTRICTS,ROADS,POINTS,height,dryGround,fence,HABES_MODELS} from './habes-data.js';
import {W as isleAt,isleDry,onPier,ISLE_ROADS,ISLE_TRAIL,ISLE_PLACES,ISLE_CHART} from './corrowmere-data.js';
import {createCorrowmere} from './corrowmere.js';
import {buildRover,ROVER,WHEEL_R} from './khrover.js';
import {registerGround} from './ground.js';
import {populate,linkNodes} from './crowd.js';
import {updateSky} from './city.js';
import {tickHabesLook} from './habes-look.js';

const center=V3(...HPOS),root=zoneRoot(HZONE);
export const paintHabes=orbitalPaint;
// The local globe is Habes's own shader planet; other orbits keep the shared painter.
function globe(){return buildHabesGlobe(HR,center);}
registerHabesOrbit(globe,{populate});
registerGround(HZONE,'rover',{spec:{...ROVER,name:'Glassmere Runabout'},build:()=>buildRover(0x547d75),continuous:true,support:(x,z)=>dryGround(x,z)?height(x,z):null,animate:(v,speed,dt)=>{for(const w of v.wheels)w.rotation.x-=speed*dt/WHEEL_R;}});
// The centralized luxury kits are instances only when nearby. Failed or
// budget-refused asset requests leave the authored static furnishings intact.
export function createHabesDressing(group,acquire=acquireRegional(HABES_VARIANTS),fallbacks=new Map()){
 const slots=new Map();let dead=false;
 function update(p){
  if(dead)return;const near=HABES_MODELS.map(m=>({m,d:p.distanceToSquared(V3(...m.at))})).filter(q=>q.d<55**2).sort((a,b)=>a.d-b.d).slice(0,2);
  const desired=new Set(near.map(q=>q.m.id));
  for(const [id,s] of slots)if(!desired.has(id)){s.lease?.release();if(fallbacks.has(id))fallbacks.get(id).visible=true;slots.delete(id);}
  for(const {m} of near)if(!slots.has(m.id)){
   const s={lease:null};slots.set(m.id,s);
   Promise.resolve().then(async()=>{
    if(slots.get(m.id)!==s)return;
    const lease=await acquire(m.id);
    if(slots.get(m.id)!==s){lease.release();return;}
    s.lease=lease;
    lease.scene.position.set(...m.at);
    lease.scene.scale.setScalar(m.scale);
    lease.scene.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});
    group.add(lease.scene);
    if(fallbacks.has(m.id))fallbacks.get(m.id).visible=false;
   }).catch(()=>{});
  }
 }
 return {update,dispose(){dead=true;for(const [id,s] of slots){s.lease?.release();if(fallbacks.has(id))fallbacks.get(id).visible=true;}slots.clear();}};
}
let scene=null,story=null,court=null,isle=null,dressing=null,removeBoxes=null,removeFloor=null;
export function load(){
 if(scene)return;scene=buildHabesScene();root.add(scene.group);
 removeBoxes=addProvider(HZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);isle?.provide(x,z,r,out);});
 removeFloor=setFloor(HZONE,height);story=createHabesStory();court=createHabesCourt();isle=createCorrowmere(root);dressing=createHabesDressing(root,undefined,scene.fallbacks);
 for(const p of G.places.filter(q=>q.zone===HZONE&&DISTRICTS.some(d=>d.id===q.id))){
  const glass=p.id==='glassmere',nodes=[];for(let x=glass?-72:-24;x<=(glass?72:24);x+=12)for(let z=glass?-42:-18;z<=36;z+=12){const a=p.x+x,b=p.z+z,y=height(a,b);if(!scene.boxes.some(q=>a>=q.x0-.9&&a<=q.x1+.9&&b>=q.z0-.9&&b<=q.z1+.9&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}
  p.nodes=nodes;p.links=linkNodes(nodes,scene.boxes,19);p.folk=p.id==='glassmere'?8:3;populate(p);
 }
}
export function unload(){if(!scene)return;story?.dispose();story=null;court?.dispose();court=null;isle?.dispose();isle=null;dressing?.dispose();dressing=null;removeBoxes?.();removeFloor?.();scene.dispose();scene=null;for(const p of G.places.filter(q=>q.zone===HZONE)){p.people=[];p.nodes=[];p.links=[];}}
const pos=(x,z)=>V3(x,height(x,z),z);
const regions=()=>[...DISTRICTS.map((d,i)=>{
 const p=pos(d.x,d.z),pad=i?pos(d.x,d.z+51):pos(...POINTS.pad),spawn=i?pos(d.x+10,d.z+40):pos(...POINTS.spawn);
 return {...d,zone:HZONE,y:p.y,pos:p,pads:[pad],spots:{spawn},nodes:[],links:[],boxes:[],npcs:[],lamps:[],seed:779+i,ext:145};
}),...ISLE_PLACES.map((d,i)=>{const p=pos(...isleAt(...d.at));return {id:d.id,name:d.name,blurb:d.blurb,x:p.x,z:p.z,zone:HZONE,y:p.y,pos:p,pads:[pos(...isleAt(...d.pad))],spots:{spawn:pos(...isleAt(...d.spawn))},nodes:[],links:[],boxes:[],people:[],npcs:[],lamps:[],seed:1840+i,ext:d.ext,folk:d.folk};})];
function chart(){return {places:[...regions().map(d=>({...d,p:d.pos,layer:'surface',kind:'place'})),{id:'glassmere-court-gallery',name:'Public Court Gallery',x:72,y:0,z:-34,p:V3(72,0,-34),layer:'surface',kind:'place',noTaxi:true,blurb:'A public pavilion beneath layered jade eaves.'},{id:'glassmere-garden-arcade',name:'Garden Arcade',x:-72,y:0,z:-34,p:V3(-72,0,-34),layer:'surface',kind:'place',noTaxi:true,blurb:'An ornamental garden and public shaded benches.'},{id:'silverfall-overlook',name:'Public Waterfall Overlook',x:345,y:0,z:-341,p:V3(345,0,-341),layer:'surface',kind:'place',noTaxi:true,blurb:'Views of the reservoir and shared waterfall from dry terraces.'},{id:'habes-north-promenade',name:'Northern Public Promenade',x:0,y:0,z:-412,p:V3(0,0,-412),layer:'surface',kind:'place',noTaxi:true,blurb:'A public road connects Aulren and Silverfall directly, without returning to Glassmere.'},{id:'habes-south-promenade',name:'Southern Public Promenade',x:-30,y:0,z:402,p:V3(-30,0,402),layer:'surface',kind:'place',noTaxi:true,blurb:'A direct public road between Tessivar and Quiet Isle, open without house allegiance.'},{id:'quiet-isle-terrace',name:'Public Resort Terrace',x:-333,y:0,z:360,p:V3(-333,0,360),layer:'surface',kind:'place',noTaxi:true,blurb:'Open shaded seating along the lodge arrival avenue.'},...ISLE_CHART.map(([id,name,blurb,at])=>{const p=pos(...isleAt(...at));return {id,name,x:p.x,y:p.y,z:p.z,p,layer:'surface',kind:'place',noTaxi:true,blurb};})],geo:{roads:[...ROADS,...ISLE_ROADS,ISLE_TRAIL],mesas:[]}};}
function relight(env,lights,scene3){
 const elapsed=G.habesClock||0;G.habesClock=0;updateSky(lights,G.cam?.position||V3(),elapsed,G.cam?.position.y||0);
 const night=env.night.value,day=1-night;scene?.setNight(night);
 scene3.fog.color.set(0x92b9cc).lerp(new THREE.Color(0x1c2a44),night);scene3.fog.density=.00015+.00026*smoothstep(500,40,G.cam?.position.y??0);scene3.environmentIntensity=.42;
 lights.dir.copy(env.sunDir.value);if(lights.dir.y<.2){lights.dir.y=.2;lights.dir.normalize();}
 lights.sun.color.set(0xffe9c5).lerp(new THREE.Color(0x8094c1),night);lights.sun.intensity=1.2+day*2;
 lights.hemi?.color.set(0xbcd8e7);return .98;
}
registerPlanet({id:HZONE,name:'Habes',zone:HZONE,orbit:HORBIT,center,entryRadius:HR+500,point:center,skipRadius:HR+900,orbitArrival:center.clone().add(V3(0,0,HR+1550)),top:HTOP,terrain:height,fence:p=>fence(p,G.mode==='fly'||G.mode==='auto'),landable:(x,z)=>Math.hypot(x,z)<EDGE-5||isleDry(x,z)&&!onPier(x,z),flightHandles:false,localSky:true,body:{x:center.x,z:center.z,r:HR,color:'rgba(217,188,128,.46)'},celestial:{position:center,radius:HR,air:[1,.84,.55],dusk:[.2,.55,.52],glow:[1,.9,.7],paint:paintHabesGiant},blurb:'Explore the public gardens and aristocratic court of this charter monarchy.',regions,chart,load,unload,relight,campaign:{update:(dt)=>{if(dt>0)tickHabesLook(dt);if(dt>0&&G.zone===HZONE) G.api && (G.habesClock=(G.habesClock||0)+dt);story?.update(dt);court?.update(dt);isle?.update(dt);if(G.player?.pos)dressing?.update(G.player.pos);},objective:()=>isle?.near&&isle.objective()||story?.objective()||court?.objective()||isle?.objective(),marker:()=>isle?.near&&isle.marker()||story?.marker()||court?.marker()||isle?.marker()},
 arrive({v,e,changeZone,banner}){changeZone(HZONE);const p=pos(...POINTS.pad);v.pos.set(p.x,HTOP-420,p.z+420);e.x=-.3;G.last='glassmere';G.lastZone=HZONE;banner('Habes','Glassmere, the seat of the Kept Crown');},
 depart({v,e,changeZone,banner}){changeZone(HORBIT);v.pos.copy(center).add(V3(0,0,HR+1500));e.x=Math.max(e.x,.3);banner('Habes orbit','The Marrowlight Exchange');}
});
