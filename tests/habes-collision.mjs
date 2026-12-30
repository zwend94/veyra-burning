// PT049 / PT053: Silverfall cliff solids follow the visible rock, and the two
// decorative pools cannot be walked onto. Real solid / moveBody / pushOut.
import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {THREE,G,V3}=await imp('core.js');
const {buildHabesScene}=await imp('habes-scene.js');
const {habesKit}=await imp('habes-kit.js');
const {HZONE,DISTRICTS,height}=await imp('habes-data.js');
const {addProvider,setFloor,moveBody,pushOut,rayBoxes}=await imp('world.js');
const {VEH}=await imp('ships.js');

// Cliff alone: compare what is drawn with what is solid, ray by ray.
{
 const {x,z}=DISTRICTS.find(d=>d.id==='silverfall');
 for(const [x0,x1,cz,g,h,depth] of [[x-130,x+140,z-66,0,58,30],[x-100,x+115,z-104,24,74,34]]){
  const boxes=[],H=habesKit(boxes);H.cliff(x0,x1,cz,g,h,depth);
  const mesh=H.N.build({compact:true,cast:false,mat:new THREE.MeshBasicMaterial({side:THREE.DoubleSide})});mesh.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(),T=1.25,S=1.25;
  const seen=(o,d)=>{ray.set(o,d);ray.far=400;return ray.intersectObject(mesh,true)[0]?.distance??Infinity;};
  let rays=0,protrudes=0,passable=0;
  const probe=(o,d,a,b)=>{
   const near=[o,...[[a,S],[a,-S],[b,S],[b,-S]].map(([axis,s])=>o.clone().addScaledVector(axis,s))].map(p=>seen(p,d));
   const solidAt=rayBoxes(o,d,400,boxes);rays++;
   if(solidAt<Math.min(...near)-T)protrudes++;
   if(near.every(Number.isFinite)&&solidAt>Math.max(...near)+T)passable++;
  };
  const X=V3(1,0,0),Y=V3(0,1,0),Z=V3(0,0,1);
  for(let px=x0-8;px<=x1+8;px+=3.7){
   for(let py=g+1;py<=g+h*1.2;py+=3.3)probe(V3(px,py,cz+90),V3(0,0,-1),X,Y); // front face
   for(let pz=cz-depth*1.4;pz<=cz+depth*.7;pz+=3.3)probe(V3(px,g+h*1.6,pz),V3(0,-1,0),X,Z); // crest
  }
  console.log(JSON.stringify({cliff:[x0,x1,g,h],rays,protrudes,passable,boxes:boxes.length}));
  // Slab corners may differ by a metre; nothing wider than that.
  assert.ok(protrudes<=rays*.002,'collision stands in visibly open air');
  assert.ok(passable<=rays*.004,'visible rock is passable');
  assert.ok(boxes.length<=500,'bounded cliff collision');
 }
}

G.zone=HZONE;
const scene=buildHabesScene();
const undoB=addProvider(HZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
const undoF=setFloor(HZONE,height);
scene.group.updateMatrixWorld(true);
console.log('habes collision boxes',scene.boxes.length);
assert.ok(scene.boxes.length<=1800,'bounded scene collision');

// PT049 evidence point: the visible summit is what a Kestrel touches.
{
 const ray=new THREE.Raycaster(V3(335,160,-464),V3(0,-1,0),0,100),hit=ray.intersectObject(scene.group,true)[0];
 assert.ok(Math.abs(hit.point.y-108.217)<.01,'evidence summit unchanged');
 const radius=VEH.kestrel.r*.55,p=V3(335,hit.point.y+12,-464);let contact=null;
 for(let i=0;i<120&&contact===null;i++){p.y-=1.2;const before=p.y;if(pushOut(p,radius))contact=before;}
 console.log('kestrel first contact at centre y',contact?.toFixed(3),'summit',hit.point.y.toFixed(3));
 assert.ok(contact>=hit.point.y+radius-1.25&&contact<=hit.point.y+radius+.05,'first contact at the visible summit');
}

// PT053: walk at every side of each pool. The body stops at the edge.
const walk=(x,z,dx,dz)=>{const b={p:V3(x,height(x,z),z),v:V3(),w:.32,h:1.75,ground:true},path=[];
 for(let i=0;i<240;i++){b.v.set(dx*3,-.8,dz*3);moveBody(b,1/60);path.push(b.p.clone());}return path;};
const quiet=DISTRICTS.find(d=>d.id==='quiet-isle');
for(const [name,x,z,w,d,drift] of [['Aulren reservoir',-385,-285,46,9,0],['Quiet Isle water',quiet.x,quiet.z-35,38,7,0],['Glassmere forecourt',25,16,16.55,21.55,0]]){
 for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]])for(const off of [-.3,0,.3]){
  const sx=dx?x-dx*(w/2+4):x+off*w+drift,sz=dz?z-dz*(d/2+4):z+off*d,path=walk(sx,sz,dx,dz);
  for(const p of path)assert.ok(!(Math.abs(p.x-x)<w/2-.5&&Math.abs(p.z-z)<d/2-.5),`${name} walkable from ${dx},${dz} at ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`);
 }
}
assert.ok(Math.abs(walk(25,30,0,-1).at(-1).z-27.546)<.002,'comparator edge unchanged');
assert.ok(Math.abs(walk(-385,-276,0,-1).at(-1).y)<1e-6,'reservoir approach stays on the ground');
undoB();undoF();scene.dispose();
console.log('Habes collision: cliff envelope and pool edges pass');
