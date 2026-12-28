// Open-air Cast & Models exhibition in Halden Terrace's existing north-west park.
// The approach to the existing Concord Road is a separate small exhibit trail;
// all positions are actual surveyed ground coordinates, not a new district.
import {G,Kit,V3,sign} from './core.js';
import {placeAssets} from './asset-places.js';
import {EXHIBITS} from './public-exhibition-plan.js';
export {EXHIBITS};
export const boundsFor=e=>({x0:e.x-.85,x1:e.x+.85,y0:0,y1:1.02,z0:e.z-.85,z1:e.z+.85});
export function surveyExhibits(pl){
 const clear=e=>!pl.boxes.some(b=>b.y1>.15&&b.y0<2.3&&b.x0<e.x+1.25&&b.x1>e.x-1.25&&b.z0<e.z+1.25&&b.z1>e.z-1.25);
 return EXHIBITS.filter(e=>clear(e)&&!pl.nodes.some(n=>Math.hypot(n[0]-e.x,n[2]-e.z)<2.5)&&!pl.npcs.some(n=>Math.hypot(n.x-e.x,n.z-e.z)<4));
}
export function createPublicExhibition(pl,parent,open){
 const valid=surveyExhibits(pl),kit=new Kit(),handles=[],labels=[],rows=[];
 for(const e of valid){
   // Halden's existing warm masonry and brass fittings; the eight displays
   // use compact walk-around plinths, integrated with the park's original landscaping.
   kit.box(e.x,.48,e.z,1.7,.96,1.7,0x795e49);kit.box(e.x,1,e.z,1.85,.08,1.85,0xc2a275);
   kit.box(e.x,.735,e.z+.861,1.3,.07,.03,0xffc878,{glow:.8});
   const m=sign(e.category.toUpperCase(),1.55,'#eed6ae');m.position.set(e.x,1.35,e.z+.9);parent.add(m);labels.push(m);
   pl.boxes.push(boundsFor(e));
   const gate=e.category==='Hush artifacts';
   rows.push({id:e.id,at:[e.x,e.z],y:1.08,displaySize:1.45,range:e.trail?22:30,solid:false,...(gate?{when:()=>!!G.flags.hush}:{})});
   const prompt=G.api.interact({zone:'city',footOnly:true,pos:V3(e.x,0,e.z+1.7),r:2.2,label:'Browse '+(gate?'cultural artifacts':e.category)+' · Cast & Models',f:()=>open(gate&&!G.flags.hush?'Environment':e.category)});
   handles.push(prompt);
 }
 // Open park pavilion signage is at the two surveyed trail exhibits; no
 // overhead roof or decorative walls obstruct the old route.
 const canopy=kit.build({cast:false});canopy.name='Halden public Cast & Models gallery';parent.add(canopy);
 const placed=placeAssets({parent,zone:'city',rows,range:30});placed.group.name='Halden exhibit assets';
 return {valid,placed,update(dt,eye){const near=valid.some(e=>Math.hypot(e.x-eye.x,e.z-eye.z,eye.y)<70);canopy.visible=near;for(const s of labels)s.visible=near;placed.update(dt,eye);},suspend(){placed.suspend();},dispose(){placed.dispose();handles.forEach(h=>h.remove());parent.remove(canopy);canopy.traverse(m=>m.geometry?.dispose());for(const s of labels){s.removeFromParent();s.material.map?.dispose();s.material.dispose();s.geometry.dispose();}}};
}
