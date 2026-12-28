// Render and collision share the compact plan; only the single authored
// widened deck is walkable. Existing road strip/collider engine is reused.
import {THREE,Kit,mats} from './core.js';
import {roots,addDeck} from './world.js';
import {roadMeshBuffers} from './road.js';
import {bridgeCollider} from './bridge-collision.js';
import {compactBoulevardPlan} from './connected-worlds-plan.js';
const plan=compactBoulevardPlan();
const height=1.2,thickness=.5;
function mesh(p,shade){
 const {positions,indices}=roadMeshBuffers(p),geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setIndex(new THREE.BufferAttribute(indices,1));
 geo.computeVertexNormals();const cols=new Float32Array(positions.length),col=new THREE.Color();
 for(let i=0;i<positions.length;i+=3)col.setHex(shade(positions[i],positions[i+1],positions[i+2])).toArray(cols,i);geo.setAttribute('color',new THREE.BufferAttribute(cols,3));
 const m=new THREE.Mesh(geo,mats.hull);m.receiveShadow=true;return m;
}
function edgePlan(side){
 const rows=plan.rows.map(r=>{
  const e=r[side],dx=r.left[0]-r.right[0],dz=r.left[2]-r.right[2],l=Math.hypot(dx,dz),ox=dx/l*.12,oz=dz/l*.12;
  return {center:[e[0],e[1]+height,e[2]],left:[e[0]+ox,e[1]+height,e[2]+oz],right:[e[0]-ox,e[1]+height,e[2]-oz],distance:r.distance};
 });
 const strips=rows.slice(1).map((r,i)=>{const a=rows[i],corners=[a.left,a.right,r.left,r.right],bounds={};for(const [j,k] of ['x','y','z'].entries()){bounds[k+'0']=Math.min(...corners.map(c=>c[j]));bounds[k+'1']=Math.max(...corners.map(c=>c[j]));}return{corners,bounds};});
 return {rows,strips};
}
export function mountCompactBoulevard(root=roots.city){
 const group=new THREE.Group();group.name='Compact Port–Market boulevard';
 group.add(mesh(plan,(x,y,z)=>z<-1259&&z>-1281&&x>-1134&&x<-1024?0x8f9183:0x4a555b));
 const clear=[addDeck('city',bridgeCollider(plan,{thickness}))],k=new Kit();
 // Rails derive from the widened outer edge, preserving open internal access
 // from boulevard to its continuous pavement; no fence bisects the sidewalk.
 for(const side of ['left','right']){
   const edge=edgePlan(side),collider=bridgeCollider(edge,{thickness:height});collider.walkable=false;clear.push(addDeck('city',collider));
   group.add(mesh(edge,()=>0x949892));
   for(let i=0;i<edge.rows.length;i+=3){const[x,y,z]=edge.rows[i].center;k.box(x,y-.6,z,.17,1.2,.17,0x6e777b,{flat:true});}
 }
 // Solid-looking edge fascia and visible structural columns; they terminate
 // below the walk surface. Keep each visual core inside the deck footprint.
 for(let i=9;i<plan.rows.length-9;i+=12){const r=plan.rows[i],[x,y,z]=r.center;k.box(x,y-12.5,z,3.8,24,3.8,0x45515a,{flat:true});k.box(x,y-1.4,z,8,1.8,8,0x384c53,{flat:true});}
 group.add(k.build({compact:true,cast:false,staticBuffers:true}));root.add(group);
 let closed=false;return{group,plan,release(){if(closed)return;closed=true;for(const f of clear)f();group.removeFromParent();group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}};
}
