import {THREE,rng} from './core.js';
import {height,roadDist} from './chandra-data.js';
import {NORTHERN_SITES as S,NORTHERN_LIMIT} from './chandra-northern-data.js';
// The silhouette is an irregular, asymmetric crown. Two lobes break the
// geometry at the taller trees; a dark woodland palette and understory
// texture continue across the terrain between the actual collidable trunks.
const flat={flat:true},stone=0x4d415e,slate=0x726380,basalt=0x282535;
export function northernArchitecture(K,boxes){
 const random=rng(42785);
 const block=(x,y,z,w,h,d,c,solid=true)=>{K.box(x,y+h/2,z,w,h,d,c,flat);if(solid)boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});};
 const crown=(()=>{
  const v=[],p=[[1.02,.37,0],[0,.53,1.1],[-.84,.31,.12],[.13,.43,-.69]],top=[.11,1,.12],bottom=[-.13,.03,-.12];
  for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];v.push(...a,...top,...b,...a,...b,...bottom);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;
 })();
 const trunks=(()=>{
  const v=[-.25,0,-.22,.25,0,-.22,0,1,0,.25,0,-.22,0,0,.30,0,1,0,0,0,.30,-.25,0,-.22,0,1,0];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;
 })();
 // Groves have different size/density, with clearings and the actual public
 // road kept free; no random flora in settlement routes or cave access.
 for(const [gx,gz,count,radius] of [[-648,-477,23,52],[-562,-531,26,50],[-486,-607,21,43],[-361,-657,19,52],[-243,-685,17,48],[-100,-720,15,42],[120,-665,21,55],[325,-579,16,42],[475,-425,15,54]]){
  for(let i=0;i<count;i++){
   const a=i*2.399963,dist=radius*Math.sqrt(random()),x=gx+Math.cos(a)*dist,z=gz+Math.sin(a)*dist;
   if(Math.hypot(x,z)>NORTHERN_LIMIT-12||roadDist(x,z)<15||Object.values(S).some(([sx,sz])=>Math.hypot(x-sx,z-sz)<26))continue;
   const y=height(x,z),h=10+random()*15,w=4+random()*5;
   K.add(trunks,basalt,x,y,z,1.6,h*.72,1.6,{ry:a,...flat});
   const c=[0x2a213c,0x39314f,0x473754,0x302e45][i%4];
   K.add(crown,c,x,y+h*.36,z,w,h*.64,w*.88,{ry:a,...flat});
   if(i%4===0)K.add(crown,c,x+w*.36,y+h*.43,z-w*.2,w*.63,h*.40,w*.6,{ry:a+1,...flat});
   boxes.push({x0:x-.34,x1:x+.34,y0:y,y1:y+h*.72,z0:z-.34,z1:z+.34});
  }
 }
 crown.dispose();trunks.dispose();
 // Weathered stone at the ridge overlook, with a clear path through.
 const [rx,rz]=S.ridge,ry=height(rx,rz);
 for(const side of [-1,1]){
  K.taper(rx+side*8,ry+2.9,rz-8,3.6,5.8,3.6,.50,.70,slate,{ry:side*.4,...flat});
  boxes.push({x0:rx+side*8-1.6,x1:rx+side*8+1.6,y0:ry,y1:ry+5.8,z0:rz-9.6,z1:rz-6.4});
 }
 // Slate Hollow is a genuine open-ended rock canopy (not a below-ground
 // teleport). The sloping ribs and walls leave the full east-west trail clear.
 const [hx,hz]=S.shelter,hy=height(hx,hz);
 for(const side of [-1,1]){
  block(hx,hy-.1,hz+side*8,13,5.4,2.8,basalt);
  K.box(hx,hy+5.7,hz+side*4.2,14,.9,9.2,stone,{rz:.03*side,rx:-.13*side,...flat});
  boxes.push({x0:hx-7,x1:hx+7,y0:hy+4.3,y1:hy+6.5,z0:hz-9,z1:hz+9});
 }
 block(hx,hy+.05,hz+5.4,5,.6,1.8,slate);
 // Two small civic refuge dwellings opening inward onto the field path.
 const [vx,vz]=S.village,vy=height(vx,vz);
 for(const x of [vx-12,vx+12]){
  block(x,vy,vz+13,9,4.2,1.0,stone);
  block(x-4,vy,vz+9,1,4.2,8,slate);block(x+4,vy,vz+9,1,4.2,8,slate);
  block(x,vy+4.2,vz+9,9,.55,9,basalt);
  block(x,vy,vz+11.6,5,.65,1.4,stone);
 }
}
