import {indexStaticBatch} from './static-buffers.js';
import {G,THREE,V3,Kit,mats,sign} from './core.js';
import {GREEN,GREEN_GRADES,greenRoadGrade} from './khgreen-data.js';
import {height,mulberry} from './khland.js';
const palette={limestone:0xf1e4cc,shade:0xc4b79f,travertine:0xd5c6a9,patina:0x789b89,roof:0x5e8381,ochre:0x9b7951,glass:0x426d75,wood:0x785b49,leafA:0x4a7747,leafB:0x73995c,water:0x4f9ea1,light:0xf2dfa8};
const c=palette,flat={flat:true},em={glow:.9,flat:true};
const styles={
 exchange:{limestone:0xeed5a1,shade:0xb8a077,travertine:0xd7bd8b,patina:0x658f72,roof:0x426e62,ochre:0xbd8b45,glass:0x3e7269,wood:0x86603e,leafA:0x4f8546,leafB:0x8fa65d,water:0x539b9a,light:0xffdda0},
 civic:{limestone:0xe9e4d8,shade:0x9ca4a3,travertine:0xb7c3b7,patina:0x779998,roof:0x5b8590,ochre:0x857a61,glass:0x42697c,wood:0x6e695e,leafA:0x48734f,leafB:0x6e9869,water:0x60a9b0,light:0xd7ead0}
};
function canopyGeo(){
 const verts=[],N=7,ring=(l,i)=>{const a=i*Math.PI*2/N+l*.23,r=[.54,1.0,.73][l]*(i%2?.89:1.11),y=[0,.42,.73][l]+Math.sin(a*3)*.07;return [Math.cos(a)*r,y,Math.sin(a)*r];};
 for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i+1),d=ring(j+1,i);verts.push(...a,...c,...b,...a,...d,...c);}
 for(let i=0;i<N;i++)verts.push(...ring(2,i),0,1,0,...ring(2,i+1));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.computeVertexNormals();return g;
}
export function buildGreen(){
 const groups=[],boxes=[],leaf=canopyGeo(),road=new Kit(),roadMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78}),owned=[roadMat];
 // Real draped lanes with pale stone paving and longitudinal inlays.
 const ribbon=(points,w,offset,color)=>{
  const data=[];
  for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[x,z]=points[i],dx=x-a,dz=z-b,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,n=Math.ceil(len/4);
   const v=(t,o)=>{const X=a+dx*t+nx*w*o,Z=b+dz*t+nz*w*o;return [X,height(X,Z)+offset,Z];};
   for(let j=0;j<n;j++){const A=v(j/n,-1),B=v(j/n,1),C=v((j+1)/n,-1),D=v((j+1)/n,1);data.push(...A,...B,...C,...B,...D,...C);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));g.computeVertexNormals();road.add(g,color,0,0,0,1,1,1,flat);g.dispose();
 };
 for(const r of GREEN_GRADES){ribbon(r,5.4,.13,c.travertine);ribbon(r,.17,.17,c.shade);}
 const roadMesh=new THREE.Mesh(road.litGeo(),roadMat);roadMesh.receiveShadow=true;roadMesh.name='Green districts connecting road';
 const waterMat=new THREE.MeshStandardMaterial({vertexColors:true,color:0xc9e8ed,roughness:.13,metalness:.25});owned.push(waterMat);
 const civicMat=mats.lit.clone();civicMat.roughness=.70;civicMat.metalness=.06;civicMat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMarble;varying vec3 vMN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMarble=position;vMN=objectNormal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMarble;varying vec3 vMN;').replace('#include <color_fragment>',`#include <color_fragment>
   float v=sin(vMarble.y*2.4+vMarble.x*.72+sin(vMarble.z*.31)*2.0+sin(vMarble.x*.12)*1.6);
   float veins=smoothstep(.83,.98,v);float grain=sin(vMarble.x*9.6+vMarble.z*3.1)*sin(vMarble.y*8.8-vMarble.z*2.);
   float stone=smoothstep(.24,.55,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
   diffuseColor.rgb*=1.-stone*(.08*veins-.022*grain);
   `);};civicMat.customProgramCacheKey=()=> 'green-highwater-civic-stone-v1';owned.push(civicMat);
 for(const r of GREEN){
  const g=new THREE.Group(),K=new Kit(),L=new Kit(),W=new Kit(),F=new Kit(),Y=r.y,R=mulberry(337+r.x),c={...palette,...styles[r.kind]};
  g.position.set(r.x,Y,r.z);
  const local=(q)=>[q.x-r.x,q.z-r.z];
  const b=(x,z,w,d,h,col,y0=0,collide=true)=>{
   K.box(x,y0+h/2,z,w,h,d,col,flat);
   if(collide)boxes.push({x0:r.x+x-w/2,x1:r.x+x+w/2,y0:Y+y0-.05,y1:Y+y0+h,z0:r.z+z-d/2,z1:r.z+z+d/2});
  };
  const column=(x,z,h,radius=.7)=>{
   const y=height(r.x+x,r.z+z)-Y;
   b(x,z,radius*2.25,radius*2.25,.35,c.shade,y);
   K.cyl(x,y+h*.51,z,radius*.70,radius,h*.92,c.limestone,{seg:10,...flat});
   for(let i=0;i<6;i++){const a=i*Math.PI/3;K.cyl(x+Math.cos(a)*radius*.83,y+h*.53,z+Math.sin(a)*radius*.83,.052,.052,h*.80,c.shade,{seg:4,...flat});}
   K.cyl(x,y+h-.1,z,radius*1.35,radius*.95,.42,c.ochre,{seg:10,...flat});
   boxes.push({x0:r.x+x-radius,x1:r.x+x+radius,y0:Y+y,y1:Y+y+h,z0:r.z+z-radius,z1:r.z+z+radius});
  };
  const arch=(x,z,radius,h,side=0)=>{
   // A visible shaped masonry voussoir built as a subdivided arch, leaving
   // the middle clear instead of spanning a full blocking collider.
   const center=h-radius,a0=0,seg=12;
   for(let i=0;i<seg;i++){const t=(i+.5)*Math.PI/seg,u=Math.cos(t)*radius,v=center+Math.sin(t)*radius;
    if(side)K.box(x,v,z+u,1.0,Math.PI*radius/seg+.13,.65,i%3?c.limestone:c.shade,{rx:Math.PI/2-t,flat:true});
    else K.box(x+u,v,z,.65,Math.PI*radius/seg+.13,1.0,i%3?c.limestone:c.shade,{rz:t-Math.PI/2,flat:true});
   }
  };
  const tree=(x,z,h)=>{
   const y=height(r.x+x,r.z+z)-Y,rad=h*.27,phase=R()*Math.PI*2;
   K.cyl(x,y+h*.40,z,.15,.36,h*.79,c.wood,{seg:6,...flat});
   for(let i=0;i<3;i++){
    const a=phase+i*2.39996,dx=Math.cos(a)*rad*.45,dz=Math.sin(a)*rad*.45;
    K.cyl(x+dx*.65,y+h*.64,z+dz*.65,.08,.19,h*.34,c.wood,{seg:5,rx:Math.sin(a)*.42,rz:Math.cos(a)*-.42,flat:true});
    K.add(leaf,i%2?c.leafB:c.leafA,x+dx,y+h*(.60+i*.04),z+dz,rad*(.91+i*.08),h*.43,rad*(.90+i*.08),{ry:a,flat:true});
   }
   boxes.push({x0:r.x+x-.36,x1:r.x+x+.36,y0:Y+y,y1:Y+y+h,z0:r.z+z-.36,z1:r.z+z+.36});
  };
  const lamp=(x,z)=>{column(x,z,3.1,.18);L.sph(x,3.26,z,.52,.6,.52,c.light,em);K.cyl(x,3.58,z,.31,.38,.13,c.ochre,{seg:7,...flat});};
  const pool=(x,z,rad)=>{
   for(let n=0;n<16;n++){const a=(n+.5)*Math.PI/8,w=2*Math.PI*rad/16;K.box(x+Math.cos(a)*rad,.47,z+Math.sin(a)*rad,w+.12,.92,.6,c.travertine,{ry:Math.PI/2-a,flat:true});}
   K.cyl(x,.14,z,rad-.3,rad-.3,.27,c.slate||c.shade,{seg:24,...flat});W.cyl(x,.56,z,rad-.35,rad-.35,.09,c.water,{seg:24,...flat});K.cyl(x,.95,z,.9,1.45,1.6,c.limestone,{seg:12,...flat});W.tor(x,1.83,z,.65,.09,c.water,{rx:Math.PI/2,seg:22,rs:4});W.cyl(x,1.85,z,.65,.09,1.75,c.water,{seg:12,...flat});
   boxes.push({x0:r.x+x-rad-.4,x1:r.x+x+rad+.4,y0:Y,y1:Y+1.2,z0:r.z+z-rad-.4,z1:r.z+z+rad+.4});
  };
  // Central limestone apron and offset garden square preserve the road.
  b(0,0,46,33,.13,c.travertine,-.04,false);for(const x of [-10,10])K.box(x,.115,0,.17,.035,33,c.ochre,flat);
  for(const s of [-1,1])for(const z of [-6,7])lamp(s*15,z);
  // Landing field fits the actual registered coordinates and keeps its
  // spawn/facility approach clear in legacy ground travel.
  const [px,pz]=local(r.pad);
  K.cyl(px,.04,pz,11.2,11.7,.16,c.shade,{seg:24,...flat});K.tor(px,.17,pz,9.5,.14,c.ochre,{rx:Math.PI/2,seg:32,rs:5});L.tor(px,.19,pz,8.7,.08,c.light,{rx:Math.PI/2,seg:24,rs:4});
  for(const s of [-1,1]){column(px,pz+s*13,3.2,.35);L.sph(px,3.36,pz+s*13,.75,.7,.75,c.light,em);}
  // The two civic/market halls are original local designs: pale travertine
  // and ribbed patina roof, with actual front doors, external colonnade and
  // separate physical furniture. Both retain visible and traversable aisles.
  const d=r.kind==='civic'?24:20,w=r.kind==='civic'?34:29,cz=-22,h=r.kind==='civic'?11:8.5;
  b(0,cz,w,d,.10,c.limestone,.01,false);b(0,cz-d/2,w,.8,h,c.shade);
  for(const side of [-1,1]){
   b(side*(w/2-.4),cz,.8,d,h,c.limestone);
   b(side*(w/2-3.0),cz+d/2,5.9,.85,h*.8,c.limestone);
   for(const z of [cz-6,cz+2,cz+7]){
    column(side*(w/2-2.8),z,6,.56);
    b(side*(w/2-5),z,3.3,3.1,.9,c.wood);
    K.box(side*(w/2-5),1.03,z,3.12,.15,2.8,c.patina,flat);
    for(let i=0;i<2;i++){
     const xx=side*(w/2-5)+i-.5;
     if(r.kind==='exchange'){
      K.cyl(xx,1.28,z+.5,.31,.2,.43,i?c.ochre:c.wood,{seg:8,...flat});
      for(let j=0;j<4;j++){const a=j*Math.PI/2;K.sph(xx+Math.cos(a)*.14,1.5,z+.5+Math.sin(a)*.14,.24,.2,.25,j%2?0xb2b96e:0xd8974a,flat);}
     }else{
      K.box(xx,1.16,z+.5,.61,.15,.65,c.wood,flat);
      K.box(xx,1.31,z+.5+.28,.56,.35,.12,c.glass,flat);
      L.box(xx,1.30,z+.71,.44,.22,.06,c.light,em);
     }
    }
   }
   for(const x of [5,10,15])if(x<w/2){column(side*x,cz+d/2+2,7,.65);arch(side*(x-2.5),cz+d/2+2,2.5,6);}
   K.taper(side*(w*.24),h+.38,cz,w*.52,.9,d+2,.92,.95,c.ochre,flat);
   // Individually carved civic bay relief or small cooperative tilework.
   for(let j=0;j<5;j++){
    const zz=cz-d*.38+j*d*.19;
    K.box(side*(w/2-.03),h*.55,zz,.15,2.8,2.4,c.shade,flat);
    K.box(side*(w/2+0.07),h*.55,zz,.12,2.36,1.96,c.glass,flat);
    if(r.kind==='civic'){for(let t=0;t<3;t++)K.box(side*(w/2+.17),h*.32+t*.27,zz,.10,.085,1.4,c.limestone,flat);}
    else {K.tor(side*(w/2+.16),h*.56,zz,.9,.085,c.ochre,{ry:Math.PI/2,seg:12,rs:4,flat:true});}
   }
  }
  if(r.kind==='civic'){
   for(const side of [-1,1])for(let row=0;row<2;row++){
    const x=side*7,z=cz-7+row*12;
    // benches stay on the lateral footprint, preserving central hearing aisle
    b(x,z,5.5,1.0,.53,c.wood);K.box(x,.67,z,5.4,.22,.96,c.patina,flat);
   }
   // A narrow relief frieze of abstract watershed contours, no copied emblem.
   for(let j=0;j<7;j++)K.box(-8+j*2.7,5.8+Math.sin(j*.84)*.5,cz-d/2+.47,2.2,.35,.15,c.ochre,flat);
  }else{
   for(let j=0;j<4;j++){const x=-7.8+j*5.2;K.box(x,4.5,cz-d/2+.45,3.3,1.9,.12,c.patina,flat);for(let t=0;t<3;t++)K.box(x,4.07+t*.48,cz-d/2+.58,2.8,.13,.07,c.ochre,flat);}
  }
  K.cyl(0,h+.65,cz,w*.31,w*.39,1.8,c.limestone,{seg:18,...flat});
  if(r.kind==='civic'){
   // The major civic dome is a smooth original built hemisphere on a
   // visible drum, with radial bronze structural seams and skylight bays.
   const dom=new THREE.SphereGeometry(1,28,9,0,Math.PI*2,0,Math.PI/2);
   K.add(dom,c.roof,0,h+1.65,cz,w*.285,w*.265,w*.285,flat);dom.dispose();
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    for(let k=0;k<6;k++){const phi=(k+.5)*Math.PI/12,rr=w*.287*Math.sin(phi),yy=h+1.65+w*.267*Math.cos(phi),x=Math.cos(a)*rr,z=cz+Math.sin(a)*rr;
     K.box(x,yy,z,.24,w*.267*Math.PI/12+.11,.25,c.ochre,{ry:-a,rz:phi-Math.PI/2,flat:true});}
    const x=Math.cos(a)*w*.285,z=cz+Math.sin(a)*w*.285;
    K.box(x,h+1.23,z,.90,1.45,.2,c.glass,{ry:Math.PI/2-a,flat:true});
   }
   // Wide facade: carved pylons flank the central civic entry and its
   // deep open arcade, with a strong recessed material rhythm.
   for(const side of [-1,1]){
    for(let j=0;j<3;j++){
     const x=side*(5.0+j*4.2),z=cz+d/2+.63;
     K.box(x,6.8,z,3.8,3.5,.36,c.shade,flat);K.box(x,6.9,z+.26,3.3,2.9,.18,c.glass,flat);
     for(const yy of [5.65,7.0,8.15])K.box(x,yy,z+.41,3.34,.16,.27,c.limestone,flat);
     K.box(x,6.9,z+.39,.18,2.9,.24,c.patina,flat);K.box(x,8.66,z+.36,3.92,.24,.42,c.limestone,flat);
    }
    // Giant open arch ribs overhead continue across the original entry.
    for(const zz of [-9,-4])arch(side*6.5,zz,3.4,8.7);
   }
   for(const yy of [9.6,10.3])K.box(0,yy,cz+d/2+.9,w+.4,.22,1.8,c.limestone,flat);
   K.box(0,10.76,cz+d/2+.83,w+.7,.62,.9,c.ochre,flat);
   // Layered stone terrace and central mosaic with no step-up collision,
   // preserving access from the road and to Oren's regular contact point.
   for(let j=0;j<6;j++)for(let i=0;i<6;i++)K.box(-12.5+i*5,.165,-3+j*4,4.85,.05,3.85,(i+j)%2?c.travertine:c.limestone,flat);
   for(let j=0;j<12;j++){const a=(j+.5)*Math.PI/6;K.box(Math.cos(a)*5,.215,4+Math.sin(a)*5,.28,.035,2.5,c.patina,{ry:-a,flat:true});}
   // Dome's public civic hearing nave receives a radial ceiling trim.
   for(const yy of [3.4,5.1,7.2])K.tor(0,yy,cz,w*.39,.11,c.patina,{rx:Math.PI/2,seg:24,rs:4,flat:true});
  }else K.sph(0,h+3.5,cz,w*.54,w*.31,w*.54,c.roof,flat);
  K.tor(0,h+4.1,cz,w*.245,.21,c.patina,{rx:Math.PI/2,seg:28,rs:5});
  K.cyl(0,h+7,cz,.25,.58,1.7,c.ochre,{seg:10,...flat});
  L.sph(0,h+7.9,cz,.55,.55,.55,c.light,em);
  for(let i=0;i<7;i++){const x=-w*.4+i*w*.8/6;K.box(x,h-.8,cz+d/2+.27,.7,1.75,.12,c.glass,flat);}
  // Furnished merchant arcade and residence: independent open doors, not
  // blocks. Market faces west, house faces north across the garden.
  const [mx,mz]=local(r.market);b(mx,mz+4,15,.8,4.8,c.shade);
  for(const s of [-1,1]){column(mx+s*6,mz-4,4.9,.52);b(mx+s*4,mz+1,3.8,2,1,c.wood);K.box(mx+s*4,1.12,mz+1,3.6,.18,1.8,c.patina,flat);arch(mx+s*3,mz-4,3,4.75);}
  K.box(mx,5.1,mz,16,.45,10,c.roof,flat);K.box(mx,5.52,mz-3,15,.31,.44,c.limestone,flat);
  for(const s of [-1,1]){
   const x=mx+s*4;
   for(let j=0;j<4;j++){
    const xx=x-.95+j*.62;
    if(r.kind==='exchange'){
     K.cyl(xx,1.22,mz+1,.23,.29,.27,j%2?c.wood:c.ochre,{seg:8,...flat});
     for(let k=0;k<3;k++){const a=k*2.094;K.sph(xx+Math.cos(a)*.13,1.43,mz+1+Math.sin(a)*.13,.20,.20,.20,j%2?0xe3a34c:0x7caa53,flat);}
    }else{
     K.box(xx,1.22,mz+1,.49,.32,.82,j%2?c.shade:c.ochre,flat);
     L.box(xx,1.38,mz+1+.45,.37,.08,.10,c.light,em);
    }
   }
   K.wedge(mx+s*4,4.15,mz-5,8,.20,3.5,.75,.65,r.kind==='exchange'?0xb57942:c.patina,{rx:-.12,flat:true});
  }
  for(let j=0;j<6;j++)K.box(mx-6+j*2.4,4.94,mz-5.03,1.9,.20,.13,j%2?c.patina:c.ochre,flat);
  const [hx,hz]=local(r.home);b(hx,hz+7,13,.8,5,c.shade);
  for(const side of [-1,1]){b(hx+side*6.1,hz, .8,14,5,c.limestone);b(hx+side*4.25,hz-7,4.5,.8,5,c.limestone);}
  K.cyl(hx,5.4,hz,6.2,7.0,1.1,c.travertine,{seg:12,...flat});K.sph(hx,6.0,hz,12.6,4.0,12.6,c.roof,flat);
  b(hx+3.9,hz+3,2.1,3.3,.58,c.wood);K.box(hx+3.9,.73,hz+3,2.1,.3,3,c.limestone,flat);b(hx-3.5,hz+4,1.7,2.2,1.3,c.wood);
  const [rx,rz]=local(r.record);b(rx,rz-3,4.2,1.7,1.1,c.wood);L.box(rx,1.19,rz-3,3.8,.11,1.5,c.light,em);
  const [sx,sz]=local(r.secret);b(sx,sz-3,3.8,1.4,1.0,c.shade);K.box(sx,1.11,sz-3,3.7,.18,1.35,c.ochre,flat);
  // Two lush ornamental gardens located along the civic/passage margins;
  // pools are actual solid low walls rather than deep fake water holes.
  for(const [x,z] of [[-35,-22],[38,8]]){pool(x,z,r.kind==='civic'?5.4:4.2);
   for(let i=0;i<6;i++){const a=i*Math.PI/3,xx=x+Math.cos(a)*10.4,zz=z+Math.sin(a)*10.4;if(Math.hypot(xx-rx,zz-rz)<6||greenRoadGrade(r.x+xx,r.z+zz).distance<7)continue;tree(xx,zz,5+R()*4);}
  }
  for(const x of [-44,-27,29,43])for(const z of [-41,38])if(Math.hypot(x-sx,z-sz)>7&&greenRoadGrade(r.x+x,r.z+z).distance>8)tree(x,z,6+R()*3.5);
  if(r.kind==='civic'){
    // Native high terrace's landscaped civic cascade. Stone catch basins
    // retain actual collision and water faces, no fake walk-through falls.
    // Formal lower garden stretches the existing forum into a
    // distinct usable public forecourt, with registered near-only open
    // arcades, fountain, shade tree and seats arriving through normal leases.
    for(let j=0;j<5;j++)for(let i=0;i<9;i++)K.box(-26+i*5,.12,33+j*5,4.85,.05,4.85,(i+j)%2?c.travertine:c.limestone,flat);
    for(const side of [-1,1])K.box(side*23,.17,43,.22,.08,25,c.ochre,flat);
    const x=38,z=35;b(x,z,15,10,1.0,c.shade);b(x,z-4,15,2,4.2,c.travertine);
    b(x,z-4,13,5,3.2,c.limestone);
    W.box(x,3.29,z-5.5,12,.08,3.5,c.water,flat);W.box(x,2.2,z-1.4,10,2.2,.14,c.water,flat);
    W.box(x,.95,z+2,12,.1,5.6,c.water,flat);
    for(const side of [-1,1]){b(x+side*7.3,z,1.0,10,1.45,c.shade);column(x+side*7.25,z-4,6,.55);}
    K.box(x,4.7,z-4,15,.40,1.4,c.ochre,flat);
    // Carved backdrop, side spillways and broad inset water faces retain
    // the original basin volume and support. No new collider in the path.
    for(const side of [-1,1]){
     for(let k=0;k<4;k++){K.box(x+side*5.3,1.4+k*.7,z-3.0,.75,.42,.25,c.patina,flat);K.box(x+side*6.3,1.4+k*.7,z-2.8,.72,.35,.18,c.ochre,flat);}
     W.box(x+side*4.8,2.24,z-1.36,.29,2.25,.19,c.water,flat);
    }
    for(let j=0;j<5;j++){const xx=x-6+j*3.0;K.box(xx,.89,z+5.0,2.7,.25,.25,c.ochre,flat);}
    for(let i=0;i<5;i++)W.box(x-4+i*2,1.55,z-1.28,.12,1.35,.13,c.light,flat);
  }
  // Low colonnaded walk connects the orchard and garden without crossing
  // either pad or circulation. Front lane remains visibly open.
  for(const x of [-28,26]){for(const z of [-7,-13,-19])column(x,z,5.2,.5);K.box(x,5.5,-13,4,.4,21,c.limestone,flat);for(const z of [-10,-16])K.box(x,5.8,z,3.5,.2,4,c.roof,flat);}
  // The player's later local decision visibly changes this public alcove.
  // One shared collision envelope supports both alternative fittings exactly.
  const ax=r.kind==='exchange'?32:-36,az=r.kind==='exchange'?29:33,base=height(r.x+ax,r.z+az)-Y;
  b(ax,az,7.5,4.1,.24,c.travertine,base,false);
  boxes.push({x0:r.x+ax-3.6,x1:r.x+ax+3.6,y0:Y+base,y1:Y+base+1.25,z0:r.z+az-1.1,z1:r.z+az+1.1});
  const variants=[];
  for(let state=0;state<2;state++){
   const kit=new Kit();
   if(state===0){
    kit.box(ax,base+.49,az,7.2,.36,2.1,c.wood,flat);
    kit.box(ax,base+.76,az+.91,7.2,.92,.21,c.patina,flat);
    for(let j=0;j<4;j++)kit.box(ax-2.7+j*1.8,base+.68,az-.12,1.70,.22,1.7,c.limestone,flat);
   }else if(r.kind==='exchange'){
    for(let j=0;j<4;j++){kit.box(ax-2.7+j*1.8,base+.59,az,1.66,1.18,2.0,c.wood,flat);kit.box(ax-2.7+j*1.8,base+1.21,az,1.60,.11,1.92,c.ochre,flat);kit.box(ax-2.7+j*1.8,base+.76,az-1.05,.35,.12,.10,c.light,flat);}
   }else{
    kit.box(ax,base+.69,az,7.2,1.38,2.1,c.shade,flat);for(let j=0;j<5;j++)kit.box(ax-2.9+j*1.45,base+1.41,az,1.35,.16,1.8,c.patina,flat);kit.box(ax,base+1.58,az+.62,6.5,.24,.30,c.ochre,flat);
   }
   const variant=new THREE.Mesh(indexStaticBatch(Kit.merge(kit.l,true)),mats.lit);variant.name=r.id+(state?' working allocation':' public seating');g.add(variant);variants.push(variant);
  }
  const fixed=new THREE.Mesh(indexStaticBatch(Kit.merge(K.l,true)),r.kind==='civic'?civicMat:mats.lit);fixed.receiveShadow=true;
  const glow=new THREE.Mesh(indexStaticBatch(Kit.merge(L.g,false,false)),mats.glow),water=new THREE.Mesh(indexStaticBatch(Kit.merge(W.l,true)),waterMat);water.receiveShadow=true;
  const label=sign(r.name.toUpperCase(),8,'#e9e1c1',{ratio:5,bg:r.kind==='exchange'?'#7f592f':'#3c746b'});label.position.set(0,h-.6,cz+d/2+.7);label.rotation.y=0;
  const marketLabel=sign(r.kind==='exchange'?'COOPERATIVE PROVISIONS':'COURT WORKSHOP',5.2,'#e9e1c1',{ratio:6,bg:r.kind==='exchange'?'#7f592f':'#3c746b'});marketLabel.position.set(mx,4.63,mz-5.45);marketLabel.rotation.y=Math.PI;
  // Far landmark geometry is tiny but visible from approach, not a district
  // that disappears when the player's ship starts to descend.
  F.box(0,h*.50,cz,w,h,d,c.limestone,flat);F.sph(0,h+3.5,cz,w*.54,w*.31,w*.54,c.roof,flat);
  for(const [x,z] of [[mx,mz],[hx,hz]]){F.box(x,2.8,z,14,5.5,12,c.travertine,flat);F.sph(x,5,z,12,3.5,12,c.roof,flat);}
  for(const [x,z] of [[-35,-22],[38,8]])F.cyl(x,.6,z,5,5,1.2,c.patina,{seg:12,...flat});
  const silhouette=new THREE.Mesh(indexStaticBatch(Kit.merge(F.l,true)),mats.lit);g.add(fixed,glow,water,label,marketLabel,silhouette);fixed.visible=glow.visible=water.visible=label.visible=marketLabel.visible=false;for(const v of variants)v.visible=false;groups.push({r,g,fixed,glow,water,label,marketLabel,silhouette,variants});
 }
 leaf.dispose();
 return {groups,boxes,roadMesh,owned,update(cam){roadMesh.visible=Math.hypot(cam.x-1670,cam.z-490)<1300;for(const {r,fixed,glow,water,label,marketLabel,silhouette,variants} of groups){const near=Math.hypot(cam.x-r.x,cam.z-r.z)<205;fixed.visible=glow.visible=water.visible=label.visible=marketLabel.visible=near;silhouette.visible=!near;const f=G.flags.kharuun?.green,work=r.kind==='exchange'?f?.alcove==='supplies':f?.court==='study';variants[0].visible=near&&!work;variants[1].visible=near&&work;}}};
}
