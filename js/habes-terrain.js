// Habes ground, sea and outer landscape. One polar mesh sampled from the
// collision floor out to the northern mountains and the southern sea, so
// what is drawn is what is walked and flown over. Vertex colours carry the
// paths, beaches, rock and snow; habesTerrain shades the lawns.
import {THREE} from './core.js';
import {homeHeight as height,roadDistance,EDGE,SEA,BASIN,LAGOON,carve} from './habes-data.js';
import {habesTerrain,habesWater} from './habes-look.js';

const SEGS=108,RINGS=[];
for(let r=0;r<=EDGE+30;r+=r<120?8:r<560?11:15)RINGS.push(r);
for(let r=EDGE+40;r<1010;r+=20)RINGS.push(r);
for(let r=1010;r<=4200;r*=1.16)RINGS.push(r);
// The height of the drawn triangle under a point, which differs from the walking floor between the mesh's vertices.
export function drawnHeight(x,z){
 const r=Math.hypot(x,z),a=(Math.atan2(z,x)/(Math.PI*2)+1)%1*SEGS,k=Math.floor(a);let j=0;while(j<RINGS.length-2&&RINGS[j+1]*Math.cos(Math.PI/SEGS)<r)j++;
 const at=(j,k)=>{const t=k/SEGS*Math.PI*2,q=RINGS[j]||.01;return [Math.cos(t)*q,Math.sin(t)*q];},A=at(j,k),B=at(j,k+1),D=at(j+1,k),E=at(j+1,k+1);
 const on=(p,q,s)=>{const d=(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);if(Math.abs(d)<1e-6)return null;const u=((x-p[0])*(s[1]-p[1])-(z-p[1])*(s[0]-p[0]))/d,w=((q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]))/d;return [u,w,p,q,s];};
 const t1=on(A,B,D),t=t1&&t1[0]+t1[1]<=1?t1:on(B,E,D)||t1;if(!t)return height(x,z);const [u,w,p,q,s]=t,y=height(...p);return y+(height(...q)-y)*u+(height(...s)-y)*w;
}
export function buildHabesGround(extra=[]){
 const rings=RINGS,segs=SEGS;
 const n=rings.length,pos=new Float32Array((n*segs+1)*3),col=new Float32Array((n*segs+1)*3),idx=[],c=new THREE.Color();
 const pave=new THREE.Color(0xc9c1a8),grass=new THREE.Color(0x4f7a46),sand=new THREE.Color(0xd8c79c),wet=new THREE.Color(0x9c8f6c),rock=new THREE.Color(0x6f6a5f),snow=new THREE.Color(0xe8ebec),forest=new THREE.Color(0x2f5233);
 const put=(i,x,z)=>{const y=height(x,z);pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
  const a=Math.hypot(x,z),hollow=carve(x,z);
  if(a<EDGE&&roadDistance(x,z)<8)c.copy(pave);
  else if(hollow>.25)c.copy(wet).lerp(sand,Math.min(1,1.2-hollow/3));
  else if(y<SEA+7&&a>600)c.copy(sand).lerp(wet,Math.max(0,Math.min(1,(SEA+2-y)/4)));
  else if(y>430)c.copy(rock).lerp(snow,Math.min(1,(y-430)/50));
  else if(y>60)c.copy(forest).lerp(rock,Math.max(0,Math.min(1,(y-200)/160)));
  else c.copy(grass);
  c.toArray(col,i*3);};
 put(0,0,0);
 for(let j=0;j<n;j++)for(let k=0;k<segs;k++){const a=k/segs*Math.PI*2,r=rings[j]||.01;put(1+j*segs+k,Math.cos(a)*r,Math.sin(a)*r);}
 for(let k=0;k<segs;k++)idx.push(0,1+(k+1)%segs,1+k);
 // The native quay apron owns the entire paved ring and basin rectangle.
 // Precisely trim ground triangles there instead of laying two near-coplanar
 // surfaces over each other. Clip boundary-crossing triangles, interpolating
 // colour and sampling the canonical floor at new seam vertices, so no coarse holes open outside the apron.
 const apron={x0:BASIN.x0-30,x1:BASIN.x1+30,z0:BASIN.z0-30,z1:BASIN.z1+30};
 const vertices=Array.from(pos),colours=Array.from(col),planes=[[0,apron.x0,1],[0,apron.x1,-1],[2,apron.z0,1],[2,apron.z1,-1]];
 const fan=poly=>{for(let i=1;i+1<poly.length;i++){
  const [a,b,c]=[poly[0],poly[i],poly[i+1]],x=i=>vertices[i*3],z=i=>vertices[i*3+2];
  if(Math.abs((x(b)-x(a))*(z(c)-z(a))-(z(b)-z(a))*(x(c)-x(a)))>1e-8)idx.push(a,b,c);
 }};
 const crossing=(a,b,t,axis,bound)=>{const k=vertices.length/3,lerp=n=>vertices[a*3+n]+(vertices[b*3+n]-vertices[a*3+n])*t;
  const x=axis===0?bound:lerp(0),z=axis===2?bound:lerp(2);vertices.push(x,height(x,z),z);
  for(let n=0;n<3;n++)colours.push(colours[a*3+n]+(colours[b*3+n]-colours[a*3+n])*t);return k;
 };
 const split=(poly,axis,bound,sign)=>{const inside=[],outside=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=(vertices[a*3+axis]-bound)*sign,db=(vertices[b*3+axis]-bound)*sign;
  (da>=0?inside:outside).push(a);
  if((da>=0)!==(db>=0)){const k=da===0?a:db===0?b:crossing(a,b,da/(da-db),axis,bound);inside.push(k);outside.push(k);}
 }return [inside,outside];};
 const tri=(a,b,d)=>{const corners=[a,b,d],xs=corners.map(i=>vertices[i*3]),zs=corners.map(i=>vertices[i*3+2]);
  if(Math.max(...xs)<=apron.x0||Math.min(...xs)>=apron.x1||Math.max(...zs)<=apron.z0||Math.min(...zs)>=apron.z1){idx.push(a,b,d);return;}
  let poly=corners;for(const [axis,bound,sign] of planes){if(poly.length<3)break;const [inside,outside]=split(poly,axis,bound,sign);fan(outside);poly=inside;}
 };
 for(let j=0;j<n-1;j++)for(let k=0;k<segs;k++){const a=1+j*segs+k,b=1+j*segs+(k+1)%segs,d=a+segs,e=b+segs;tri(a,b,d);tri(b,e,d);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 const mat=habesTerrain(),ground=new THREE.Mesh(geo,mat);ground.receiveShadow=true;ground.name='Habes ground';
 // Sea to the horizon, and the two hollows' water at their own levels.
 const seaGeo=new THREE.PlaneGeometry(16000,16000,1,1);seaGeo.rotateX(-Math.PI/2);seaGeo.translate(0,SEA,0);
 const poolMat=habesWater({color:0x1d5f78,roughness:.08,levels:true});
 const basin=new THREE.PlaneGeometry(BASIN.x1-BASIN.x0,BASIN.z1-BASIN.z0);basin.rotateX(-Math.PI/2);basin.translate((BASIN.x0+BASIN.x1)/2,BASIN.water,(BASIN.z0+BASIN.z1)/2);
 const lagoon=new THREE.CircleGeometry(1,48);lagoon.rotateX(-Math.PI/2);lagoon.scale(LAGOON.rx*1.14,1,LAGOON.rz*1.14);lagoon.translate(LAGOON.x,LAGOON.water,LAGOON.z);
 // One water draw: the sea and every basin share the material, which reads
 // its ripple scale and colour from the water level.
 const inner=new THREE.Mesh(mergeFlat([seaGeo,basin,lagoon,...extra]),poolMat);
 return [ground,inner];
}
// Positions and normals only; enough for the flat water planes.
export function mergeFlat(list){
 let n=0;const parts=list.map(g=>g.index?g.toNonIndexed():g);for(const g of parts)n+=g.attributes.position.count;
 const p=new Float32Array(n*3),q=new Float32Array(n*3);let k=0;
 for(const g of parts){p.set(g.attributes.position.array,k*3);q.set(g.attributes.normal.array,k*3);k+=g.attributes.position.count;}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(p,3));out.setAttribute('normal',new THREE.BufferAttribute(q,3));return out;
}
