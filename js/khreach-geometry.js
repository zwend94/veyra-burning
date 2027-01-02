// Mounted landmarks, not a generated new terrain tile. One visible batch
// for the settlement and its ruin, with authored collision on the same floor.
import { THREE, Kit, mats } from './core.js';
import { bakedBlock, bakedMaterial } from './kh-baked-walls.js';
import { REACH, REACH_SITES as Q } from './khreach-data.js';
const STONE=0x9a7962, LIGHT=0xc1a28b, DARK=0x474e4d, RED=0x884c37, MINT=0x84c4b8, IVORY=0xb9c5bb;
export function buildReach() {
  const g = new THREE.Group(), k = new Kit(), glow = new Kit(), boxes = [];
  g.name = 'Forgotten Reach'; g.position.set(REACH.x, 0, REACH.z); g.visible = false;
  function solid(x,z,w,d,h,col,y=0) {
    bakedBlock(k,x,z,w,d,h,col,y);
    boxes.push({x0:REACH.x+x-w/2,x1:REACH.x+x+w/2,y0:y,y1:y+h,z0:REACH.z+z-d/2,z1:REACH.z+z+d/2});
  }
  function post(x,z,h=3,col=STONE){solid(x,z,1.2,1.2,h,col);k.box(x,h+.1,z,1.45,.2,1.45,LIGHT,{flat:true});}
  // Distinct practical shelter: local recycled plate roofs over open fronts.
  function shelter(x,z,w,d,col) {
    solid(x,z-d/2,w,.45,3.1,col); solid(x-w/2,z,.45,d,3.1,col);solid(x+w/2,z,.45,d,3.1,col);
    for(const u of [-1,1])solid(x+u*(w/2-.35),z+d/2,.4,.4,3.1,DARK);
    solid(x,z,w+.5,d+.5,.2,DARK,3.1);
    for(const u of [-1,1])k.box(x+u*w*.28,3.25,z,w*.42,.08,d-.4,RED,{flat:true});
  }
  shelter(-17,3,14,9,LIGHT); shelter(25,5,14,9,RED); shelter(-35,37,14,10,STONE);shelter(24,38,11,9,LIGHT);
  for(const [x,z] of [[-30,20],[18,31],[-8,37]]){solid(x,z,2,2,.8,DARK);k.box(x,.87,z,2.1,.12,2.1,MINT);}
  // Markers and pad use the same existing aircraft support; no taxi or
  // ground lane passes through the pad rim. Keep the central spur open.
  const px=Q.pad.x-REACH.x,pz=Q.pad.z-REACH.z;
  k.cyl(px,.05,pz,10.5,10.5,.1,DARK,{seg:32});
  glow.tor(px,.12,pz,9,.1,0xa5e8cb,{rx:Math.PI/2,glow:1,seg:32,rs:5});
  for(let i=0;i<8;i++){const a=i*Math.PI/4;glow.box(px+10*Math.cos(a),.15,pz+10*Math.sin(a),.35,.12,.35,MINT,{glow:1});}
  // Pre-settlement architecture. Broken low walls and very tall frames,
  // eight-metre entry aisles; no machinery explains the mystery.
  for(const s of [-1,1]){
    solid(s*16,-28,21,2,3,STONE);solid(s*30,-45,2,30,4,STONE);solid(s*18,-68,24,2,3,STONE);
    post(s*5,-28,6,LIGHT);solid(s*5,-28,1.8,1.8,1.1,IVORY,5.7);
    for(const z of [-38,-56]){post(s*13,z,3.4,LIGHT);k.box(s*13,3.9,z,1.8,1.2,1.8,DARK,{flat:true});}
  }
  solid(0,-28,12,2,1.2,LIGHT,6.6);solid(0,-70,8,2,3.6,STONE);
  // Physical instruments face the walkable courts, distinct visually and
  // spatially. The prompt positions themselves are deliberately unoccupied.
  for(const [x,z,col] of [[-25,-46,IVORY],[25,-50,MINT],[0,-67,IVORY]]) {
    solid(x,z,1.55,1.55,1.4,DARK);k.tor(x,2.15,z,.85,.16,col,{seg:14,rs:5,flat:true});
    k.box(x,2.16,z,.3,1.4,.3,col,{flat:true}); glow.box(x,1.28,z+.82,.9,.1,.12,col,{glow:.7});
  }
  for(const site of [Q.sample1,Q.sample2,Q.sample3]) {
    const x=site.x-REACH.x,z=site.z-REACH.z;
    solid(x+.9,z-1.3,.6,.6,.6,DARK);glow.box(x+.9,.62,z-1.3,.48,.12,.48,MINT,{glow:1.4});
  }
  const lit=new THREE.Mesh(k.litGeo(),bakedMaterial()), gl=new THREE.Mesh(glow.glowGeo(),mats.glow);
  lit.castShadow=true;lit.receiveShadow=true;g.add(lit,gl);
  return {group:g,boxes,triangles:(lit.geometry.attributes.position.count+gl.geometry.attributes.position.count)/3};
}
