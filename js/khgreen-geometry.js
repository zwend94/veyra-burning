import {indexStaticBatch} from './static-buffers.js';
import {THREE,V3,Kit,mats,sign} from './core.js';
import {GREEN,GREEN_GRADES,greenRoadGrade} from './khgreen-data.js';
import {height,mulberry} from './khland.js';
const c={limestone:0xf1e4cc,shade:0xc4b79f,travertine:0xd5c6a9,patina:0x789b89,roof:0x5e8381,ochre:0x9b7951,glass:0x426d75,wood:0x785b49,leafA:0x4a7747,leafB:0x73995c,water:0x4f9ea1,light:0xf2dfa8};
const flat={flat:true},em={glow:.9,flat:true};
export function buildGreen(){
 const groups=[],boxes=[],road=new Kit(),roadMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78}),owned=[roadMat];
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
 for(const r of GREEN){
  const g=new THREE.Group(),K=new Kit(),L=new Kit(),W=new Kit(),F=new Kit(),Y=r.y,R=mulberry(337+r.x);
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
   const y=height(r.x+x,r.z+z)-Y,rad=h*.22;
   K.cyl(x,y+h*.40,z,.18,.34,h*.82,c.wood,{seg:6,...flat});
   K.sph(x,y+h*.77,z,rad*1.65,rad*1.6,rad*1.65,c.leafA,flat);
   K.sph(x+rad*.36,y+h*.88,z-rad*.28,rad*1.25,rad*1.5,rad*1.3,c.leafB,flat);
   boxes.push({x0:r.x+x-.34,x1:r.x+x+.34,y0:Y+y,y1:Y+y+h,z0:r.z+z-.34,z1:r.z+z+.34});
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
    for(let i=0;i<2;i++)K.box(side*(w/2-5)+i-.5,1.15,z+.5,.58,.2,.68,c.light,flat);
   }
   for(const x of [5,10,15])if(x<w/2){column(side*x,cz+d/2+2,7,.65);arch(side*(x-2.5),cz+d/2+2,2.5,6);}
   K.taper(side*(w*.24),h+.38,cz,w*.52,.9,d+2,.92,.95,c.ochre,flat);
  }
  K.cyl(0,h+.65,cz,w*.31,w*.39,1.8,c.limestone,{seg:18,...flat});
  K.sph(0,h+3.5,cz,w*.54,w*.31,w*.54,c.roof,flat);
  K.tor(0,h+4.1,cz,w*.245,.21,c.patina,{rx:Math.PI/2,seg:28,rs:5});
  K.cyl(0,h+7,cz,.25,.58,1.7,c.ochre,{seg:10,...flat});
  L.sph(0,h+7.9,cz,.55,.55,.55,c.light,em);
  for(let i=0;i<7;i++){const x=-w*.4+i*w*.8/6;K.box(x,h-.8,cz+d/2+.27,.7,1.75,.12,c.glass,flat);}
  // Furnished merchant arcade and residence: independent open doors, not
  // blocks. Market faces west, house faces north across the garden.
  const [mx,mz]=local(r.market);b(mx,mz+4,15,.8,4.8,c.shade);
  for(const s of [-1,1]){column(mx+s*6,mz-4,4.9,.52);b(mx+s*4,mz+1,3.8,2,1,c.wood);K.box(mx+s*4,1.12,mz+1,3.6,.18,1.8,c.patina,flat);arch(mx+s*3,mz-4,3,4.75);}
  K.box(mx,5.1,mz,16,.45,10,c.roof,flat);K.box(mx,5.52,mz-3,15,.31,.44,c.limestone,flat);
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
    const x=38,z=35;b(x,z,15,10,1.0,c.shade);b(x,z-4,15,2,4.2,c.travertine);
    b(x,z-4,13,5,3.2,c.limestone);
    W.box(x,3.29,z-5.5,12,.08,3.5,c.water,flat);W.box(x,2.2,z-1.4,10,2.2,.14,c.water,flat);
    W.box(x,.95,z+2,12,.1,5.6,c.water,flat);
    for(const side of [-1,1]){b(x+side*7.3,z,1.0,10,1.45,c.shade);column(x+side*7.25,z-4,6,.55);}
    K.box(x,4.7,z-4,15,.40,1.4,c.ochre,flat);
    for(let i=0;i<5;i++)W.box(x-4+i*2,1.55,z-1.28,.12,1.35,.13,c.light,flat);
  }
  // Low colonnaded walk connects the orchard and garden without crossing
  // either pad or circulation. Front lane remains visibly open.
  for(const x of [-28,26]){for(const z of [-7,-13,-19])column(x,z,5.2,.5);K.box(x,5.5,-13,4,.4,21,c.limestone,flat);for(const z of [-10,-16])K.box(x,5.8,z,3.5,.2,4,c.roof,flat);}
  const fixed=new THREE.Mesh(indexStaticBatch(Kit.merge(K.l,true)),mats.lit);fixed.receiveShadow=true;
  const glow=new THREE.Mesh(indexStaticBatch(Kit.merge(L.g,false,false)),mats.glow),water=new THREE.Mesh(indexStaticBatch(Kit.merge(W.l,true)),waterMat);water.receiveShadow=true;
  const label=sign(r.name.toUpperCase(),8,'#e9e1c1',{ratio:5,bg:'#3c746b'});label.position.set(0,h-.6,cz+d/2+.7);label.rotation.y=0;
  // Far landmark geometry is tiny but visible from approach, not a district
  // that disappears when the player's ship starts to descend.
  F.box(0,h*.50,cz,w,h,d,c.limestone,flat);F.sph(0,h+3.5,cz,w*.54,w*.31,w*.54,c.roof,flat);
  for(const [x,z] of [[mx,mz],[hx,hz]]){F.box(x,2.8,z,14,5.5,12,c.travertine,flat);F.sph(x,5,z,12,3.5,12,c.roof,flat);}
  for(const [x,z] of [[-35,-22],[38,8]])F.cyl(x,.6,z,5,5,1.2,c.patina,{seg:12,...flat});
  const silhouette=new THREE.Mesh(indexStaticBatch(Kit.merge(F.l,true)),mats.lit);g.add(fixed,glow,water,label,silhouette);fixed.visible=glow.visible=water.visible=label.visible=false;groups.push({r,g,fixed,glow,water,label,silhouette});
 }
 return {groups,boxes,roadMesh,owned,update(cam){roadMesh.visible=Math.hypot(cam.x-1670,cam.z-490)<1300;for(const {r,fixed,glow,water,label,silhouette} of groups){const near=Math.hypot(cam.x-r.x,cam.z-r.z)<205;fixed.visible=glow.visible=water.visible=label.visible=near;silhouette.visible=!near;}}};
}
