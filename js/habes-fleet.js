// The Crown's fleet in review above Habes: original court carriers, garden
// frigates and ceremonial yachts held in formation as orbital scenery, and
// the royal finish for Marrowlight Exchange and the Amber Sill. Ships are
// instanced (one lit and one glow draw per class) with coarse collision.
import {THREE,Kit,mats} from './core.js';

const IV=0xe8dec7,IV2=0xd2c4a3,BR=0xc39a4e,JD=0x2c6e62,JL=0x86e8cc,LAMP=0xf6dc98,DK=0x1d3c3a,GL=0xa9e2d6;
const o={flat:true};
// Panelled ivory plating for the royal classes: the shared hull plating
// shader, after a remap of the source colours toward ivory, brass and jade.
export function royalHull(remap=false){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.32});
 m.onBeforeCompile=s=>{mats.hull.onBeforeCompile(s);
  if(remap)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));vec3 iv=vec3(.8,.75,.63);
 diffuseColor.rgb=l<.05?vec3(.05,.17,.16):mix(iv*.72,iv*1.06,smoothstep(.05,.32,l));}`);};
 m.customProgramCacheKey=()=>'habes-royal-hull'+(remap?'r':'');return m;
}
// Court carrier, bow toward -z: a lyre of two swept arms around a central
// keel, a tiered palace stern with three crown spires, brass fins, engines.
function coronet(K){
 K.wedge(0,0,0,56,36,440,.35,.45,IV,o);K.box(0,20,40,40,8,300,BR,o);
 for(const s of [-1,1]){
   const pts=[[24,210],[110,150],[150,40],[135,-80],[85,-190],[40,-240]];
   for(let i=1;i<pts.length;i++){const [ax,az]=pts[i-1],[bx,bz]=pts[i],len=Math.hypot(bx-ax,bz-az),ry=Math.atan2(bx-ax,bz-az)*s;
     K.box(s*(ax+bx)/2,0,(az+bz)/2,24,28,len+8,i%2?IV:IV2,{ry,flat:true});K.box(s*(ax+bx)/2,15,(az+bz)/2,10,2.4,len,BR,{ry,flat:true});
     K.box(s*(ax+bx)/2,0,(az+bz)/2,25,3,len*.86,LAMP,{ry,glow:1.25});}
   K.plate([[0,0],[90,30],[130,110],[20,90]],0,3,BR,{x:s*150,z:40,rz:s*Math.PI/2,flat:true});
   K.cyl(s*150,0,40,9,9,60,IV2,{rx:Math.PI/2,seg:12,flat:true});
 }
 for(let t=0;t<3;t++){const w=130-t*34,y=26+t*26,z=170+t*14;K.box(0,y,z,w,24,90-t*20,IV,o);K.box(0,y+12.6,z,w+4,1.6,94-t*20,BR,o);
   for(let k=-3;k<=3;k++)K.box(k*w/8,y,z-(45-t*10)-.3,w/10,7,.4,JL,{glow:1.4});}
 for(const x of [-30,0,30]){K.cyl(x,108,198,6,9,40,IV,{seg:12,flat:true});K.cyl(x,139,198,.5,7.5,22,JD,{seg:12,flat:true});K.cyl(x,158,198,.2,.6,18,BR,{seg:6,flat:true});}
 for(let k=-2;k<=2;k++){K.cyl(k*24,0,236,11,13,24,DK,{rx:Math.PI/2,seg:12,flat:true});K.cyl(k*24,0,249,9,9,2,JL,{rx:Math.PI/2,seg:12,glow:2.2});}
 for(let z=-190;z<160;z+=22)for(const s of [-1,1])K.box(s*25,-2,z,.4,5,12,LAMP,{glow:1.3});
}
// Garden frigate: slim ivory hull, a glass garden dome amidships, keel fins.
function trellis(K){
 K.wedge(0,0,0,34,26,230,.3,.5,IV,o);K.box(0,13,10,22,5,150,BR,o);
 K.sph(0,18,0,44,24,60,GL,{glow:1.05});K.tor(0,16,0,22,1.4,BR,{rx:Math.PI/2,seg:32,rs:5,flat:true});
 for(const s of [-1,1]){K.plate([[0,0],[44,-20],[60,40],[0,50]],0,2,BR,{x:s*17,z:60,rz:s*Math.PI/2,flat:true});K.box(s*30,-6,70,16,10,70,IV2,o);}
 for(const k of [-1,0,1]){K.cyl(k*12,0,118,6,7,14,DK,{rx:Math.PI/2,seg:10,flat:true});K.cyl(k*12,0,125.5,5,5,1.2,JL,{rx:Math.PI/2,seg:10,glow:2.1});}
 for(let z=-90;z<90;z+=16)for(const s of [-1,1])K.box(s*15.4,-1,z,.3,3,9,LAMP,{glow:1.3});
}
// Ceremonial yacht: a long swept ivory hull with sail fins and a gallery.
function vesper(K){
 K.wedge(0,0,0,14,9,96,.2,.4,IV,o);K.box(0,6,8,8,4,40,GL,{glow:1.1});
 for(const s of [-1,1])K.plate([[0,0],[30,-26],[38,8],[6,22]],0,1,BR,{x:s*7,z:10,rz:s*1.2,flat:true});
 K.plate([[0,-30],[0,30],[30,20]],0,1,BR,{x:0,z:12,rz:Math.PI/2,flat:true});K.cyl(0,0,50,4,4.5,6,DK,{rx:Math.PI/2,seg:10,flat:true});K.cyl(0,0,53.2,3.4,3.4,.6,JL,{rx:Math.PI/2,seg:10,glow:2});
}
export const CLASSES={coronet:{build:coronet,boxes:[[-60,60,-20,40,-240,250],[-160,160,-16,16,-200,220],[-70,70,14,180,120,250]]},trellis:{build:trellis,boxes:[[-40,40,-12,30,-118,126]]},vesper:{build:vesper,boxes:[[-20,20,-6,10,-50,54]]}};
// Formation relative to its anchor, bows toward -z (the planet).
const FORMATION=[['coronet',0,0,0],['trellis',-420,-40,260],['trellis',420,-40,260],['trellis',-760,-90,560],['trellis',760,-90,560],['vesper',-250,130,-360],['vesper',300,90,-430]];

export function buildRoyalFleet(anchor){
 const g=new THREE.Group(),lit=royalHull(),boxes=[],parts=[];
 for(const [name,cls] of Object.entries(CLASSES)){
   const list=FORMATION.filter(f=>f[0]===name);if(!list.length)continue;
   const K=new Kit();cls.build(K);const L=K.litGeo(),Gl=K.glowGeo();
   const a=new THREE.InstancedMesh(L,lit,list.length),b=new THREE.InstancedMesh(Gl,mats.glow,list.length),m=new THREE.Matrix4();
   list.forEach(([,x,y,z],i)=>{m.makeTranslation(anchor.x+x,anchor.y+y,anchor.z+z);a.setMatrixAt(i,m);b.setMatrixAt(i,m);
     for(const [x0,x1,y0,y1,z0,z1] of cls.boxes)boxes.push({x0:anchor.x+x+x0,x1:anchor.x+x+x1,y0:anchor.y+y+y0,y1:anchor.y+y+y1,z0:anchor.z+z+z0,z1:anchor.z+z+z1});});
   for(const q of [a,b]){q.frustumCulled=false;q.castShadow=false;q.receiveShadow=false;g.add(q);}parts.push(L,Gl);
 }
 return {group:g,boxes,dispose(){g.removeFromParent();for(const mesh of g.children)mesh.dispose();for(const p of parts)p.dispose();lit.dispose();}};
}
