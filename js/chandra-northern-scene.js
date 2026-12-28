import {REFLECTION_POINTS} from './chandra-reflection.js';
import {THREE,rng} from './core.js';
import {height,roadDist} from './chandra-data.js';
import {NORTHERN_SITES as S,NORTHERN_LIMIT,NORTHERN_ROAD,NORTHERN_SPURS,NORTHERN_PAD,NORTHERN_CIRCLE} from './chandra-northern-data.js';
// The silhouette is an irregular, asymmetric crown. Two lobes break the
// geometry at the taller trees; a dark woodland palette and understory
// texture continue across the terrain between the actual collidable trunks.
const flat={flat:true},stone=0x64536f,slate=0x81708e,basalt=0x40374e;
export function northernArchitecture(K,boxes){
 const random=rng(42785);
 const block=(x,y,z,w,h,d,c,solid=true)=>{K.box(x,y+h/2,z,w,h,d,c,flat);if(solid)boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});};
 const crown=(()=>{
  const v=[],p=[[1.02,.34,0],[.51,.52,.91],[-.56,.41,1.1],[-.86,.30,.09],[-.48,.52,-.8],[.50,.40,-.66]],top=[.11,1,.12],bottom=[-.13,.03,-.12];
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];v.push(...a,...top,...b,...a,...b,...bottom);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;
 })();
 const trunks=(()=>{
  const v=[-.25,0,-.22,.25,0,-.22,0,1,0,.25,0,-.22,0,0,.30,0,1,0,0,0,.30,-.25,0,-.22,0,1,0];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;
 })();
 // Groves have different size/density, with clearings and the actual public
 // road kept free; no random flora in settlement routes or cave access.
 for(const [gx,gz,count,radius] of [[-648,-477,25,52],[-562,-531,28,50],[-486,-607,23,43],[-361,-657,21,52],[-243,-685,19,48],[-100,-720,17,42],[120,-665,23,55],[325,-579,18,42],[475,-425,17,54],[-542,-582,15,27],[-586,-635,14,25],[-206,-749,10,20],[414,-615,10,24]]){
  for(let i=0;i<count;i++){
   const a=i*2.399963,dist=radius*Math.sqrt(random()),x=gx+Math.cos(a)*dist,z=gz+Math.sin(a)*dist;
   if(Math.hypot(x,z)>NORTHERN_LIMIT-12||roadDist(x,z)<9||Math.hypot(x-NORTHERN_PAD[0],z-NORTHERN_PAD[1])<21||Math.hypot(x-NORTHERN_CIRCLE[0],z-NORTHERN_CIRCLE[1])<9||Object.values(S).some(([sx,sz])=>Math.hypot(x-sx,z-sz)<12))continue;
   const y=height(x,z),h=9+random()*14,w=4.3+random()*5.6;
   K.add(trunks,basalt,x,y,z,1.6,h*.72,1.6,{ry:a,...flat});
   const c=[0x524367,0x655378,0x705b83,0x4d4b68][i%4];
   K.add(crown,c,x,y+h*.36,z,w,h*.64,w*.88,{ry:a,...flat});
   if(i%3===0)K.add(crown,c,x+w*.36,y+h*.43,z-w*.2,w*.63,h*.40,w*.6,{ry:a+1,...flat});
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
  for(const side of [-1,1])K.box(x+side*2.25,vy+4.95,vz+9,5,.52,9.2,stone,{rz:side*.27,...flat});
  block(x-3.8,vy,vz+5,1,4,1.1,slate);block(x+3.8,vy,vz+5,1,4,1.1,slate);
  block(x,vy,vz+11.6,5,.65,1.4,stone);
 }
 // Functional native landing clearing. The physical floor is the terrain;
 // pale inlaid bars mark the clear ship footprint without a raised obstacle.
 const [px,pz]=NORTHERN_PAD,py=height(px,pz);
 K.box(px,py+.04,pz,22,.07,22,0x51475c,flat);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  K.box(px+sx*9,py+.11,pz+sz*9,3,.07,.28,0xd5bfa7,flat);
  K.box(px+sx*9,py+.11,pz+sz*9,.28,.07,3,0xd5bfa7,flat);
 }
 // A modest public reflection circle retains a visible unobstructed fallback
 // ring. The approved model will add its own precise leased colliders.
 const [cx,cz]=NORTHERN_CIRCLE,cy=height(cx,cz);
 K.tor(cx,cy+.12,cz,4.8,.12,0xa99bba,{rx:Math.PI/2,seg:12,rs:3,...flat});
 // Three shallow, distinctly shaped native inlays use the existing
 // static batch; no additional render group or collider. Shapes, directions
 // and ordinary interaction labels identify them without relying on colour.
 const [gx,gz]=REFLECTION_POINTS.ground.at,gy=height(gx,gz);
 for(const dz of [-.45,.45])K.box(gx,gy+.045,gz+dz,1.75,.065,.21,0xd9c9ac,flat);
 const [sx,sz]=REFLECTION_POINTS.shade.at,sy=height(sx,sz);
 K.plate([[sx,sz-.95],[sx+.92,sz+.70],[sx-.92,sz+.70]],sy+.045,.065,0xd9c9ac,flat);
 const [ox,oz]=REFLECTION_POINTS.sky.at,oy=height(ox,oz);
 K.tor(ox,oy+.07,oz,.85,.105,0xd9c9ac,{rx:Math.PI/2,seg:12,rs:3,...flat});


}

// Compact R8 texture, written only near the trail. The exact segment distance
// yields continuous feathered edges at corners and no geometric z-fighting.
export function makeNorthernRoadMask(){
 const n=512,span=2060,min=-span/2,texel=span/n,data=new Uint8Array(n*n);
 for(const line of [NORTHERN_ROAD,...NORTHERN_SPURS])for(let i=1;i<line.length;i++){
  const [ax,az]=line[i-1],[bx,bz]=line[i],dx=bx-ax,dz=bz-az,inv=1/(dx*dx+dz*dz);
  const loX=Math.max(0,Math.floor((Math.min(ax,bx)-10-min)/texel)),hiX=Math.min(n-1,Math.ceil((Math.max(ax,bx)+10-min)/texel));
  const loZ=Math.max(0,Math.floor((Math.min(az,bz)-10-min)/texel)),hiZ=Math.min(n-1,Math.ceil((Math.max(az,bz)+10-min)/texel));
  for(let z=loZ;z<=hiZ;z++)for(let x=loX;x<=hiX;x++){
   const px=min+(x+.5)*texel,pz=min+(z+.5)*texel,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)*inv));
   const d=Math.hypot(px-ax-dx*t,pz-az-dz*t),alpha=Math.round(255*Math.max(0,Math.min(1,(7.2-d)/3.0)));
   data[z*n+x]=Math.max(data[z*n+x],alpha);
  }
 }
 const mask=new THREE.DataTexture(data,n,n,THREE.RedFormat,THREE.UnsignedByteType);
 mask.minFilter=THREE.LinearFilter;mask.magFilter=THREE.LinearFilter;mask.needsUpdate=true;
 return mask;
}
