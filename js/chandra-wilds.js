import {THREE} from './core.js';
import {WILD_ROAD,WILD_SITES as S} from './chandra-wilds-data.js';
import {height,roadDist} from './chandra-data.js';
// Dark mineral vocabulary for western Chandra: purple slate terraces, ribbed
// practice halls, pale weathered stone sleeves and shadow-ink spires. All
// authored geometries join the existing Kit. No material/test budget expansion.
const C={basalt:0x333744,slate:0x565065,ash:0x7b758d,stone:0xab9bb6,pale:0xd5c5d0,metal:0x9b7f71,leaf:0x302b45,old:0x6b5c7b,lamp:0xd4c8ac};
const flat={flat:true},glow={flat:true,glow:1.4};
export function wildArchitecture(K,boxes,random){
 const slab=(x,y,z,w,h,d,c,collide=true)=>{K.box(x,y+h/2,z,w,h,d,c,flat);if(collide)boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});};
 const post=(x,z,h,w,c)=>{const y=height(x,z);slab(x,y,z,w,h,w,c);K.cyl(x,y+h+.17,z,w*.35,w*.71,.34,C.stone,{seg:6,...flat});};
 // A distant layered skyline, visible from the approach. The slope is part
 // of the sampled terrain (not scenery blocks); trees avoid roads and spaces.
 // Layered foliage is a low-triangle irregular radial canopy, not a
 // pyramid/cone placed on every trunk. Clustered groves leave the real roads
 // and all named interaction approaches clear.
 const canopy=(()=>{
  const verts=[],N=6,ring=(level,i)=>{const a=i*Math.PI*2/N+(level===1?.22:0),r=[.58,1,.65][level]*(i%2?.76:1.17),y=[.10,.43,.73][level]+Math.sin(a*3)*.045;return [Math.cos(a)*r,y,Math.sin(a)*r];};
  for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i+1),d=ring(j+1,i);verts.push(...a,...c,...b,...a,...d,...c);}
  for(let i=0;i<N;i++)verts.push(...ring(2,i),0,1,0,...ring(2,i+1));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.computeVertexNormals();return g;
 })();
 for(const [gx,gz,count] of [[-490,63,17],[-495,-45,18],[-509,-156,18],[-379,-83,15],[-369,-231,15],[-470,-293,20],[-385,49,12]]){
  for(let i=0;i<count;i++){
   const a=i*2.39996,dist=5+random()*37,x=gx+Math.cos(a)*dist,z=gz+Math.sin(a)*dist;
   if(Math.hypot(x,z)>588||roadDist(x,z)<12.8||Object.values(S).some(([a,b])=>Math.hypot(x-a,z-b)<18))continue;
   const y=height(x,z),h=6.2+random()*11.8,r=2.8+random()*3.7;
   boxes.push({x0:x-.26,x1:x+.26,y0:y,y1:y+h,z0:z-.26,z1:z+.26});
   K.cyl(x,y+h*.54,z,.11,.24,h*1.03,C.basalt,{seg:4,...flat});
   const tint=[C.leaf,0x393145,0x433656,0x4e475d][i%4];
   K.add(canopy,tint,x,y+h*.43,z,r,h*.54,r,{ry:a,flat:true});
   // Lateral irregular crown and narrow exposed branch: woodland rather
   // than a single repeated triangular silhouette.
   if(i%3===0){const b=a+1.3,dx=Math.cos(b)*r*.67,dz=Math.sin(b)*r*.67;
    K.cyl(x+dx*.42,y+h*.62,z+dz*.42,.10,.18,h*.32,C.basalt,{seg:4,rx:Math.sin(b)*.48,rz:-Math.cos(b)*.48,flat:true});
    K.add(canopy,0x393348,x+dx,y+h*.49,z+dz,r*.75,h*.36,r*.68,{ry:b,flat:true});}

  }
 }
 canopy.dispose();
 // A discontinuous set of mineral outcrops follows the native ridge. All
 // larger bases have matching colliders and remain clear of the marked trail.
 for(const [cx,cz] of [[-510,-79],[-397,-278],[-505,-230],[-392,-44]])for(let i=0;i<4;i++){
  const x=cx+(random()-.5)*25,z=cz+(random()-.5)*35,h=4+random()*8,w=2+random()*5,y=height(x,z);
  if(Math.hypot(x,z)>585||roadDist(x,z)<14||Object.values(S).some(([a,b])=>Math.hypot(x-a,z-b)<20))continue;
  K.taper(x,y+h/2,z,w,h,w*.66,.36,.68,i%2?C.basalt:C.slate,{ry:i*.68,flat:true});
  K.taper(x+w*.38,y+h*.32,z-.4,w*.7,h*.62,w*.5,.19,.61,C.ash,{ry:-i*.9,flat:true});
  boxes.push({x0:x-w*.32,x1:x+w*.42,y0:y,y1:y+h*.86,z0:z-w*.30,z1:z+w*.30});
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
 for(const dz of [-8,8])K.tor(a,base+4.5,b+dz,8.8,.22,C.stone,{arc:Math.PI,seg:16,rs:4,flat:true});
 for(const side of [-1,1]){
  for(const dz of [-7,-1,5]){
   // Display instruments and material samples on already solid work surfaces.
   K.box(a+side*7,base+1.27,b+dz,.9,.33,.63,C.pale,flat);
   K.box(a+side*7,base+1.53,b+dz-.18,.85,.34,.12,C.slate,flat);
   K.box(a+side*7,base+1.56,b+dz-.23,.66,.18,.06,C.lamp,glow);
  }
  for(const dz of [-8,4])K.box(a+side*10.7,base+2.8,b+dz,.12,2.2,3.1,C.ash,flat);
  for(const dz of [-6,4])K.box(a+side*9.35,base+4.2,b+dz,.12,.2,3.1,C.lamp,glow);
 }
 for(const dz of [-9,0,9])K.box(a,base+.165,b+dz,8,.028,.11,C.metal,flat);
 // Refuge commerce, open stalls and a recorder's open stone table.
 const [mx,mz]=S.market,ym=height(mx,mz);
 for(const s of [-1,1]){post(mx+s*5,mz-4,4,1,C.basalt);post(mx+s*5,mz+5,4,1,C.basalt);}
 slab(mx,ym+4,mz,12,.3,11,C.slate);slab(mx,ym,mz-4,7,1,1.2,C.metal);
 for(const side of [-1,1]){
  K.box(mx+side*2.2,ym+1.15,mz-4,2,.25,.80,C.ash,flat);
  for(let j=0;j<3;j++)K.box(mx+side*2.2,ym+1.42+j*.22,mz-4,.74,.16,.70,j%2?C.pale:C.old,flat);
  K.box(mx+side*5.35,ym+2.5,mz,.13,2.7,6,C.old,flat);
 }
 K.box(mx,ym+3.85,mz+5.42,7.2,.30,.18,C.lamp,glow);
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
 for(const dz of [-8,10])K.tor(cx,y+6,cz+dz,7.7,.28,C.pale,{arc:Math.PI,seg:16,rs:4,flat:true});
 for(const side of [-1,1])for(const dz of [-9,3,10]){
  const x=cx+side*9.85,z=cz+dz;K.taper(x,y+2.9,z,1.7,5.8,2.6,.55,.76,C.basalt,flat);
  for(let j=0;j<3;j++)K.box(x-side*.86,y+2.0+j*.54,z,.08,.24,1.65,C.pale,flat);
  K.box(x-side*.96,y+4.8,z,.07,.23,2.3,C.lamp,glow);
 }
 // Age-worn relief slabs decorate the existing clear nave perimeter,
 // covering no central walk line or living character's spot.
 for(const side of [-1,1]){
  K.box(cx+side*7.0,y+2.45,cz-12,1.45,3.2,.18,C.ash,flat);
  for(let j=0;j<3;j++)K.box(cx+side*7.0,y+2.22+j*.53,cz-11.87,1.0,.13,.08,C.pale,flat);
  K.box(cx+side*5.9,y+.65,cz+5,1.65,.14,5.5,C.pale,flat);
  // The paired stone relief only depicts contemporary measured intervals;
  // no ancient origin or unauthorized revelation is implied.
  K.box(cx+side*7.4,y+3.5,cz-11.73,1.42,1.6,.15,C.basalt,flat);
  for(let j=0;j<5;j++){const u=j*.24-.48;K.box(cx+side*7.4+u,y+3.5+Math.cos(j*.73)*.27,cz-11.62,.13,.64,.08,C.metal,{rz:Math.cos(j)*.16,...flat});}
  K.box(cx+side*7.4,y+4.4,cz-11.61,1.1,.17,.1,C.lamp,glow);
 }
 // Two discoverable stones remain unmarked, at ends of narrow side trails.
 for(const site of ['cache','rubbing']){const [x,z]=S[site],sy=height(x,z);slab(x,sy,z-2.9,4,1.5,1.3,C.old);K.box(x,sy+1.6,z-2.9,3.5,.16,1.5,C.pale,flat);for(const s of [-1,1])post(x+s*3,z-2,2.6,1,C.basalt);}
}
export function violetTerrainMaterial(northRoadMask){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
 m.onBeforeCompile=s=>{
  s.uniforms.northRoadMask={value:northRoadMask};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLand;varying vec3 vSlope;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLand=position;vSlope=objectNormal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vLand;varying vec3 vSlope;uniform sampler2D northRoadMask;
   float vnHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float vnNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vnHash(i),vnHash(i+vec2(1.,0.)),f.x),mix(vnHash(i+vec2(0.,1.)),vnHash(i+vec2(1.,1.)),f.x),f.y);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
   float nlow=vnNoise(vLand.xz*.029),nmid=vnNoise(vLand.xz*.091),nfine=vnNoise(vLand.xz*.23);
   float northern=(1.-smoothstep(-590.,-300.,vLand.z))*smoothstep(475.,670.,length(vLand.xz));
   float western=max(northern,smoothstep(345.,425.,-vLand.x)*(1.-smoothstep(84.,145.,vLand.z)));
   float slope=1.-clamp(normalize(vSlope).y,0.,1.);
   float veining=sin(vLand.y*.42+2.5*nlow+1.8*nmid);
   diffuseColor.rgb*=.85+.20*nmid+.13*nfine;
   vec3 soil=mix(vec3(.065,.046,.094),vec3(.19,.15,.22),smoothstep(.17,.83,nlow*.65+nmid*.35));
   diffuseColor.rgb=mix(diffuseColor.rgb,soil*(.83+.25*nfine),northern*.8);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.105,.17)*(.82+.18*veining),western*smoothstep(.24,.66,slope)*.74);
   float path=texture2D(northRoadMask,(vLand.xz+vec2(1030.))/2060.).r;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.255,.265)*(.84+.21*nmid+.12*nfine),path*.95);
  `);
 };m.customProgramCacheKey=()=> 'chandra-land-vein-v5';return m;
}
