import { acquireRegional } from './asset-library.js';
import { HABES_VARIANTS } from './regional-asset-variants.js';
import { defineBuilding, mountBuilding } from './building.js';
import { G, THREE, V3 } from './core.js';
import { addProvider, setFloor } from './world.js';
import { smoothstep } from './celestial.js';
import { HZONE, DISTRICTS, height, dryGround, HABES_MODELS } from './habes-data.js';
import { populate, linkNodes } from './crowd.js';
import { updateSky } from './city.js';
import { skyHour } from './planet-sky.js';
import { tickHabesLook } from './habes-look.js';
import {placeAssets} from './asset-places.js';
import {mountTransport} from './transport-runtime.js';
import {HABES_CRAFT} from './craft-places.js';

// Everything on Habes that exists only while its surface is mounted. Chart,
// places and save-facing records stay in habes.js and habes-catalog.js.
// The centralized luxury kits are instances only when nearby. Failed or
// budget-refused asset requests leave the authored static furnishings intact.
const HABES_BUILDINGS=HABES_MODELS.map(m=>{
 const at=[m.at[0],m.at[2]];
 return defineBuilding({id:m.id,zone:HZONE,at,y:m.at[1],exterior:[{id:m.id,at,y:m.at[1],turn:0,scale:m.scale,range:55}]});
});
export function createHabesDressing(group,acquire=acquireRegional(HABES_VARIANTS),fallbacks=new Map()){
 const desired=new Set(),unshadowed=scene=>scene.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});
 // The rows carry their own height and no library collision (habes-scene owns
 // it), so the local model table is all the placement needs.
 const mounts=HABES_BUILDINGS.map(b=>mountBuilding(b,{parent:group,acquire,fallbacks,manifest:()=>HABES_MODELS,onMount:unshadowed,when:row=>desired.has(row.id)}));
 function update(p){
  desired.clear();
  for(const q of HABES_MODELS.map(m=>({m,d:p.distanceToSquared(V3(...m.at))})).filter(q=>q.d<55**2).sort((a,b)=>a.d-b.d).slice(0,2))desired.add(q.m.id);
  for(const mount of mounts)mount.update(0,p);
 }
 return {update,dispose(){for(const mount of mounts)mount.dispose();}};
}
export function mount({scope,root,acquire,parts}){
 let scene=null,isle=null;
 // Owned first, so the streets empty only after everything on them has gone.
 scope.own(()=>{for(const p of G.places.filter(q=>q.zone===HZONE)){p.people=[];p.nodes=[];p.links=[];}});
 scene=parts.scene.buildHabesScene();scope.own(()=>{const last=scene;scene=null;last.dispose();});root.add(scene.group);
 scope.own(addProvider(HZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);isle?.provide(x,z,r,out);}));
 scope.own(setFloor(HZONE,height));
 const story=scope.own(parts.story.createHabesStory()),court=scope.own(parts.court.createHabesCourt());
 isle=scope.own(parts.isle.createCorrowmere(root),q=>{isle=null;q.dispose();});
 const dressing=scope.own(createHabesDressing(root,acquire,scene.fallbacks));
  const transport=scope.own(mountTransport({zone:HZONE,rows:HABES_CRAFT,ground:height,support:(x,z)=>dryGround(x,z)?height(x,z):null,acquire}));
  const craft=scope.own(placeAssets({parent:root,zone:HZONE,rows:HABES_CRAFT,ground:height,acquire}));
 for(const p of G.places.filter(q=>q.zone===HZONE&&DISTRICTS.some(d=>d.id===q.id))){
  const glass=p.id==='glassmere',nodes=[];for(let x=glass?-72:-24;x<=(glass?72:24);x+=12)for(let z=glass?-42:-18;z<=36;z+=12){const a=p.x+x,b=p.z+z,y=height(a,b);if(!scene.boxes.some(q=>a>=q.x0-.9&&a<=q.x1+.9&&b>=q.z0-.9&&b<=q.z1+.9&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}
  p.nodes=nodes;p.links=linkNodes(nodes,scene.boxes,19);p.folk=p.id==='glassmere'?8:3;populate(p);
 }
 function relight(env,lights,scene3){
  const elapsed=G.habesClock||0;G.habesClock=0;updateSky(lights,G.cam?.position||V3(),elapsed,G.cam?.position.y||0);
  const night=env.night.value,day=1-night;
  scene.sky.set({...skyHour(env.sunDir.value.y),sun:env.sunDir.value,time:G.time,quality:G.quality});
  scene3.fog.color.copy(scene.sky.colors.hor);env.fogCol.copy(scene3.fog.color);scene3.fog.density=.00015+.00026*smoothstep(500,40,G.cam?.position.y??0);scene3.environmentIntensity=.42;
  lights.dir.copy(env.sunDir.value);if(lights.dir.y<.2){lights.dir.y=.2;lights.dir.normalize();}
  lights.sun.color.set(0xffe9c5).lerp(new THREE.Color(0x8094c1),night);lights.sun.intensity=1.2+day*2;
  lights.hemi?.color.set(0xbcd8e7);return .98;
 }
 return {
  update(dt){if(dt>0)tickHabesLook(dt);if(dt>0&&G.zone===HZONE) G.api && (G.habesClock=(G.habesClock||0)+dt);story.update(dt);court.update(dt);isle.update(dt);if(G.player?.pos){dressing.update(G.player.pos);scene.update(G.player.pos);craft.update(dt,G.player.pos);transport.update(dt,G.player.pos);}},
  objective:()=>isle.near&&isle.objective()||story.objective()||court.objective()||isle.objective(),
  marker:()=>isle.near&&isle.marker()||story.marker()||court.marker()||isle.marker(),
  relight,
 };
}
