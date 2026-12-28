import {THREE} from './core.js';
import {WILD_ROAD,WILD_SITES as S} from './chandra-wilds-data.js';
import {height,roadDist} from './chandra-data.js';
// Dark mineral vocabulary for western Chandra: purple slate terraces, ribbed
// practice halls, pale weathered stone sleeves and shadow-ink spires. All
// authored geometries join the existing Kit. No material/test budget expansion.
const C={basalt:0x3c354f,slate:0x655674,ash:0x8b779a,stone:0xaea4bd,pale:0xc7bccf,metal:0x9b7f71,leaf:0x49425f,old:0x766788,lamp:0xc2c7b7};
const flat={flat:true},glow={flat:true,glow:1.4};
export function wildArchitecture(K,boxes,random){
 const slab=(x,y,z,w,h,d,c,collide=true)=>{K.box(x,y+h/2,z,w,h,d,c,flat);if(collide)boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});};
 const post=(x,z,h,w,c)=>{const y=height(x,z);slab(x,y,z,w,h,w,c);K.cyl(x,y+h+.17,z,w*.35,w*.71,.34,C.stone,{seg:6,...flat});};
 // A distant layered skyline, visible from the approach. The slope is part
 // of the sampled terrain (not scenery blocks); trees avoid roads and spaces.
 for(let i=0;i<65;i++){
  const x=-360-random()*174,z=125-random()*465;
  if(Math.hypot(x,z)>588||roadDist(x,z)<13||Object.values(S).some(([a,b])=>Math.hypot(x-a,z-b)<18))continue;
  const y=height(x,z),h=4.5+random()*9,r=.8+random()*1.5;
  boxes.push({x0:x-.28,x1:x+.28,y0:y,y1:y+h,z0:z-.28,z1:z+.28});
  K.cyl(x,y+h*.46,z,.13,.26,h*.92,C.basalt,{seg:5,...flat});
  K.cyl(x+r*.4,y+h*.72,z,.15,r*1.55,h*.58,i%3===0?C.old:C.leaf,{seg:5,...flat});
  K.cyl(x-r*.28,y+h*.94,z,.08,r,.38*h,C.slate,{seg:5,...flat});
  K.cyl(x+2,y+.2,z,.26,.45,.4,C.ash,{seg:5,...flat});
 }
 // Stepped, open field station along the ordinary road. Books and instruments
 // flank a broad walk-through route; roof ribs are not artificial blockers.
 const a=-410,b=-145,base=height(a,b);
 slab(a,base+.08,b,24,.08,22,C.slate,false);
 for(const s of [-1,1]){
  for(const z of [b-9,b-3,b+10])post(a+s*10,z,5.2,1.35,C.basalt);
  slab(a+s*10,base+5.1,b,2.4,.48,23,C.pale);
  slab(a+s*7,base,b-4,3,1,6,C.old);
  slab(a+s*7,base+1,b-4,3.4,.18,6.3,C.ash,false);
  K.box(a+s*4,base+6.15,b,8,.62,19,C.slate,{...flat,rz:s*.16});
  K.box(a+s*4,base+6.55,b,8,.17,19,C.pale,{...flat,rz:s*.16});
  for(let i=0;i<3;i++)K.box(a+s*8,base+2.4,b+6+i*1.8,.1,2.8,1.3,C.lamp,glow);
 }
 for(const s of [-1,1])slab(a+s*5,base,b-10,3,1.1,1.2,C.metal);
 // Refuge commerce, open stalls and a recorder's open stone table.
 const [mx,mz]=S.market,ym=height(mx,mz);
 for(const s of [-1,1]){post(mx+s*5,mz-4,4,1,C.basalt);post(mx+s*5,mz+5,4,1,C.basalt);}
 slab(mx,ym+4,mz,12,.3,11,C.slate);slab(mx,ym,mz-4,7,1,1.2,C.metal);
 const [hx,hz]=S.lodge,hy=height(hx,hz);
 slab(hx,hy+.07,hz-3,10,.11,12,C.ash,false);
 slab(hx,hy,hz-9,10,4,1,C.basalt);for(const s of [-1,1]){slab(hx+s*4.5,hy,hz-3,1,4,12,C.slate);slab(hx+s*3.3,hy,hz+3,3.4,4,1,C.old);}
 slab(hx,hy+4,hz-3,11,.4,13,C.pale);slab(hx+2.5,hy,hz-6,2.1,.5,3.5,C.metal);slab(hx-2,hy,hz-7,1.6,1,1.8,C.basalt);
 const [rx,rz]=S.recorder,yr=height(rx,rz);
 slab(rx,yr,rz-3,5,.85,1.6,C.old);K.box(rx,yr+1.02,rz-3,4.6,.18,1.9,C.pale,flat);
 for(const s of [-1,1])post(rx+s*4,rz,2.7,.7,C.basalt);
 // Ceremonial approach: asymmetrical ancient ruins flank a contemporary hall.
 // The ruin geometry does not assert an origin or reproduce any franchise.
 const cx=-445,cz=-259,y=height(cx,cz);
 for(let i=0;i<5;i++)for(const s of [-1,1]){
  const x=cx+s*(14+(i%2)*1.7),z=cz+12-i*7;const y0=height(x,z);
  slab(x,y0,z,2.1,3.8+(i%3)*1.7,2.1,C.basalt);
  K.box(x,y0+4.2+(i%3)*1.7,z,2.7,.44,2.7,C.old,flat);
 }
 slab(cx,y+.05,cz,21,.12,28,C.stone,false);
 for(const s of [-1,1]){
  for(const dz of [-10,2,12])post(cx+s*9,cz+dz,6.3,1.55,C.ash);
  slab(cx+s*8.95,y+6.3,cz,2,.6,29,C.basalt);
  K.box(cx+s*5,y+7.8,cz,11,.55,29,C.slate,{...flat,rz:s*.24});
  slab(cx+s*6.2,y,cz+4,2.5,.45,7,C.old);
  for(const dz of [-10,-1,10])K.box(cx+s*8.5,y+4.8,cz+dz,.16,2.2,.52,C.lamp,glow);
 }
 // Open front/rear central line is kept clear and route-collision tested.
 for(const s of [-1,1]){slab(cx+s*8,y,cz-13,3,2.2,1.0,C.basalt);K.box(cx+s*8,y+2.4,cz-13,3,.35,1.1,C.pale,flat);}
 K.tor(cx,y+.17,cz+2,3.7,.08,C.metal,{rx:Math.PI/2,seg:20,...flat});
 // Two discoverable stones remain unmarked, at ends of narrow side trails.
 for(const site of ['cache','rubbing']){const [x,z]=S[site],sy=height(x,z);slab(x,sy,z-2.9,4,1.5,1.3,C.old);K.box(x,sy+1.6,z-2.9,3.5,.16,1.5,C.pale,flat);for(const s of [-1,1])post(x+s*3,z-2,2.6,1,C.basalt);}
}
export function violetTerrainMaterial(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLand;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLand=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLand;').replace('#include <color_fragment>',`#include <color_fragment>
  float grain=sin(vLand.x*.67+sin(vLand.z*.38))*sin(vLand.z*.61);
  float band=sin(vLand.y*2.7+vLand.x*.025+sin(vLand.z*.018)*2.5);
  diffuseColor.rgb*=.94+.08*grain+.06*band;`);
 };m.customProgramCacheKey=()=> 'chandra-land-vein-v1';return m;
}
