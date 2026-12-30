import { acquireRegional } from './asset-library.js';
import { HABES_VARIANTS } from './regional-asset-variants.js';
import { defineBuilding, mountBuilding } from './building.js';
import { placeAssets } from './asset-places.js';
import { HABES_CRAFT } from './craft-places.js';
import { G, THREE, V3 } from './core.js';
import { zoneRoot, addProvider, setFloor } from './world.js';
import { smoothstep } from './celestial.js';
import { buildHabesScene } from './habes-scene.js';
import { createHabesStory } from './habes-story.js';
import { createHabesCourt } from './habes-court.js';
import { HZONE, DISTRICTS, height, HABES_MODELS } from './habes-data.js';
import { createCorrowmere } from './corrowmere.js';
import { populate, linkNodes } from './crowd.js';
import { updateSky } from './city.js';
import { tickHabesLook } from './habes-look.js';

const root=zoneRoot(HZONE);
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
let scene=null,story=null,court=null,isle=null,dressing=null,craft=null,removeBoxes=null,removeFloor=null;
export function load(){
 if(scene)return;scene=buildHabesScene();root.add(scene.group);
 removeBoxes=addProvider(HZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);isle?.provide(x,z,r,out);});
 removeFloor=setFloor(HZONE,height);story=createHabesStory();court=createHabesCourt();isle=createCorrowmere(root);dressing=createHabesDressing(root,undefined,scene.fallbacks);
 craft=placeAssets({parent:root,zone:HZONE,rows:HABES_CRAFT,ground:height});
 for(const p of G.places.filter(q=>q.zone===HZONE&&DISTRICTS.some(d=>d.id===q.id))){
  const glass=p.id==='glassmere',nodes=[];for(let x=glass?-72:-24;x<=(glass?72:24);x+=12)for(let z=glass?-42:-18;z<=36;z+=12){const a=p.x+x,b=p.z+z,y=height(a,b);if(!scene.boxes.some(q=>a>=q.x0-.9&&a<=q.x1+.9&&b>=q.z0-.9&&b<=q.z1+.9&&q.y0<y+1.4&&q.y1>y+.1))nodes.push([a,y,b]);}
  p.nodes=nodes;p.links=linkNodes(nodes,scene.boxes,19);p.folk=p.id==='glassmere'?8:3;populate(p);
 }
}
export function unload(){if(!scene)return;story?.dispose();story=null;court?.dispose();court=null;isle?.dispose();isle=null;dressing?.dispose();dressing=null;craft?.dispose();craft=null;removeBoxes?.();removeFloor?.();scene.dispose();scene=null;for(const p of G.places.filter(q=>q.zone===HZONE)){p.people=[];p.nodes=[];p.links=[];}}
export function relight(env,lights,scene3){
 const elapsed=G.habesClock||0;G.habesClock=0;updateSky(lights,G.cam?.position||V3(),elapsed,G.cam?.position.y||0);
 const night=env.night.value,day=1-night;scene?.setNight(night);
 scene3.fog.color.set(0x92b9cc).lerp(new THREE.Color(0x1c2a44),night);scene3.fog.density=.00015+.00026*smoothstep(500,40,G.cam?.position.y??0);scene3.environmentIntensity=.42;
 lights.dir.copy(env.sunDir.value);if(lights.dir.y<.2){lights.dir.y=.2;lights.dir.normalize();}
 lights.sun.color.set(0xffe9c5).lerp(new THREE.Color(0x8094c1),night);lights.sun.intensity=1.2+day*2;
 lights.hemi?.color.set(0xbcd8e7);return .98;
}
export const campaign={update:(dt)=>{if(dt>0)tickHabesLook(dt);if(dt>0&&G.zone===HZONE) G.api && (G.habesClock=(G.habesClock||0)+dt);story?.update(dt);court?.update(dt);isle?.update(dt);if(G.player?.pos)dressing?.update(G.player.pos);craft?.update(dt,G.player.pos);},objective:()=>isle?.near&&isle.objective()||story?.objective()||court?.objective()||isle?.objective(),marker:()=>isle?.near&&isle.marker()||story?.marker()||court?.marker()||isle?.marker()};
