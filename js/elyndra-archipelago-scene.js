// Bounded landscape dressing: terrain is the actual authored archipelago,
// these native trails, shelters, woodlands and water-side platforms provide
// physical access and a coherent regional visual language.
import {THREE,Kit,rng,mats} from './core.js';
import {groundHeight} from './elyndra-data.js';
import {GEOGRAPHIC_TRAILS,GEOGRAPHIC_SITES,geographicTrail,LAGOON_PLATFORM,ARCH_CALDERA} from './elyndra-archipelago.js';
const C={ivory:0xddd9bd,seaglass:0x4e9292,green:0x46795c,teal:0x68c2bb,wood:0x77614b,basalt:0x433944,ash:0x65545a,amber:0xf2994d,dark:0x242733,stone:0xa69c83};
const flat={flat:true};
const roofPos=q=>[q.x+5,q.z+4];
export const ARCHIPELAGO_PROPS=Object.freeze(GEOGRAPHIC_SITES.flatMap(q=>{
 const [x,z]=roofPos(q),sy=q.y;
 const terminal=q.kind==='reef'?'zenith-hub-observatory-console':q.kind==='forest'?'witness-terminal':q.kind==='salvage'?'glass-expanse-salvage':'pump-skid';
 return [{id:'elyndra-field-canopy',at:[x,z],y:sy,solid:false,range:42},
 {id:terminal,at:[x,z-.6],y:sy+(q.kind==='forest'?1.02:0),solid:false,range:32}];
}).concat([{id:'elyndra-monitoring-skiff',at:[338,116],y:.44,solid:false,range:115}]));
function trailGeometry(){
 const g=new THREE.BufferGeometry(),a=[],colors=[],c=new THREE.Color();
 const push=(p,col)=>{a.push(...p);c.set(col);colors.push(c.r,c.g,c.b);};
 for(const r of GEOGRAPHIC_TRAILS){const dark=r.id.startsWith('cinder'),forest=r.id.startsWith('verdant');
  for(let i=1;i<r.points.length;i++){
   const [ax,az]=r.points[i-1],[bx,bz]=r.points[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,n=Math.ceil(len/3.6);
   const at=(t,s)=>{const x=ax+dx*t,z=az+dz*t,w=2.0+.65*Math.sin((x+z)*.08);const X=x+nx*w*s,Z=z+nz*w*s;return [X,groundHeight(X,Z)+.09,Z];};
   for(let j=0;j<n;j++){const p=at(j/n,-1),q=at(j/n,1),s=at((j+1)/n,-1),t=at((j+1)/n,1);
    const col=dark?(j%3?0x665057:0x8a6c5b):forest?(j%3?0x8a9270:0x9e9a76):(j%3?0xb4b09a:0xd0c6a1);
    for(const v of [p,q,s,q,t,s])push(v,col);}
  }
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
function leaf(){
 const p=[],N=7,ring=(j,i)=>{const a=i*Math.PI*2/N+j*.23,r=[.58,1,.68][j]*(i%2?.81:1.12),y=[0,.42,.76][j]+Math.sin(a*3)*.08;return[Math.cos(a)*r,y,Math.sin(a)*r];};
 for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i),d=ring(j+1,i+1);p.push(...a,...c,...b,...b,...c,...d);}
 for(let i=0;i<N;i++)p.push(...ring(2,i),0,1,0,...ring(2,i+1));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;
}
function forestGroup(boxes,matsOwned,far=false){
 const rr=rng(777),tree=[];
 for(const [cx,cz,n] of [[-935,-539,34],[-1005,-655,34],[-1100,-696,38],[-1130,-520,28]]){
  for(let i=0;i<n;i++){const a=i*2.39996,d=12+rr()*64,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,y=groundHeight(x,z);
   if(far&&i%3!==0||y<15||geographicTrail(x,z).distance<13||GEOGRAPHIC_SITES.some(q=>Math.hypot(q.x-x,q.z-z)<19)||Math.abs(groundHeight(x+3,z)-y)>2.3||Math.abs(groundHeight(x,z+3)-y)>2.3)continue;
   tree.push({x,z,y,h:5.5+rr()*9,r:2.2+rr()*3.1,a,co:[0x3f7852,0x4e8a60,0x2b624a,0x69936a][i%4]});
  }
 }
 const group=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:0x65513f,roughness:.95}),green=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88});
 matsOwned.push(wood,green);
 const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.43,1,5),wood,tree.length),crowns=new THREE.InstancedMesh(leaf(),green,tree.length*(far?1:2)),o=new THREE.Object3D(),co=new THREE.Color();let j=0;
 for(const t of tree){o.position.set(t.x,t.y+t.h*.45,t.z);o.scale.set(1,t.h*.9,1);o.rotation.set(0,t.a,0);o.updateMatrix();trunks.setMatrixAt(j,o.matrix);
  for(let k=0;k<(far?1:2);k++){const a=t.a+k*2.2,d=k*t.r*.46;o.position.set(t.x+Math.cos(a)*d,t.y+t.h*(.49+k*.09),t.z+Math.sin(a)*d);o.scale.set(t.r*(1-k*.16),t.h*.68,t.r*(1-k*.12));o.rotation.set(0,a,0);o.updateMatrix();crowns.setMatrixAt(j*(far?1:2)+k,o.matrix);co.set(t.co);crowns.setColorAt(j*(far?1:2)+k,co);}
  if(!far)boxes.push({x0:t.x-.43,x1:t.x+.43,y0:t.y,y1:t.y+t.h*.9,z0:t.z-.43,z1:t.z+.43});j++;
 }
 group.add(trunks,crowns);return group;
}
export function buildArchipelagoScene(mineral,boxes,owned){
 const group=new THREE.Group(),siteMeshes=[],matsOwned=[];
 const trailMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});matsOwned.push(trailMat);
 const trail=new THREE.Mesh(trailGeometry(),trailMat);trail.name='Native graded coastal and volcanic walking trails';trail.receiveShadow=true;group.add(trail);
 const box=(k,x,cy,z,w,h,d,c,solid=true)=>{k.box(x,cy,z,w,h,d,c,flat);if(solid)boxes.push({x0:x-w/2,x1:x+w/2,y0:cy-h/2,y1:cy+h/2,z0:z-d/2,z1:z+d/2});};
 for(const q of GEOGRAPHIC_SITES){
  const k=new Kit(),{x,z,y}=q,[cx,cz]=roofPos(q),dark=q.kind==='volcanic',tone=dark?C.basalt:C.ivory,trim=dark?C.ash:C.seaglass;
  // Native landing-free shelter integrated in a real level geographic
  // pocket. Clear approach and viewing axis; nearest managed model above.
  box(k,cx,y-.08,cz,9,.16,6,tone,false);
  for(const ax of [-3.6,3.6])for(const az of [-2.1,2.1]){
   k.cyl(cx+ax,y+1.65,cz+az,.12,.15,3.3,tone,{seg:6,flat:true});
   boxes.push({x0:cx+ax-.29,x1:cx+ax+.29,y0:y,y1:y+3.4,z0:cz+az-.29,z1:cz+az+.29});
  }
  for(let i=0;i<7;i++){const dx=-3.15+i*1.05;k.box(cx+dx,y+3.38+Math.sin((i+.5)*Math.PI/7)*.28,cz,.97,.15,4.55,trim,flat);}
  if(q.kind==='reef'){
   box(k,cx,y+.6,cz-.6,5.8,1.2,1.8,trim);k.box(cx,y+1.25,cz-.6,5.6,.08,1.6,C.teal,flat);
   for(let j=0;j<4;j++){const a=(j-1.5)*.7;box(k,x+Math.sin(a)*6,y+.4,z-7+Math.cos(a),.32,.8,.32,tone);}
   k.box(x,y+.91,z-6.8,5.4,.15,.28,trim,flat);
  }else if(q.kind==='forest'){
   box(k,cx,y+.5,cz-.6,3.6,1,1.4,C.wood);k.box(cx,y+1.05,cz-.6,3.4,.1,1.35,trim,flat);
   for(let i=0;i<4;i++)k.cyl(x-5+i*.85,y+.35,z+5,.25,.43,.65,C.green,{seg:7,flat:true});
  }else if(q.kind==='salvage'){
   box(k,cx,y+.54,cz-.6,4.8,1.08,3.6,trim);
   for(let j=0;j<4;j++)k.taper(cx-1.65+j*1.1,y+1.15,cz-.6,.86,.35,1.15,.65,.78,C.stone,flat);
   for(const o of [-1,1]){box(k,x+o*7,y+.38,z-4,1.2,.76,1.2,C.stone);k.box(x+o*7,y+.82,z-4,.85,.17,.85,C.amber,{glow:.75});}
  }else{
   box(k,cx,y+.60,cz-.6,2.2,1.2,.9,C.dark);
   for(const s of [-1,1]){box(k,x+s*5,y+.55,z-5,1.6,1.1,.8,C.basalt);k.box(x+s*5,y+1.15,z-5,1.4,.12,.72,C.amber,{glow:.75});}
  }
  // Native signpost and low stone seat visibly locate the survey.
  box(k,x-4,y+.36,z+3,3.6,.72,.85,tone);
  k.cyl(x-4,y+1.6,z-2,.14,.23,2.5,trim,{seg:6,flat:true});k.box(x-4,y+2.67,z-2,1.4,.32,.13,dark?C.amber:C.teal,{glow:.65});
  // Low native visible weathered rocks follow coastline shoulders outside
  // the surveyed trail; larger rocks receive actual collision.
  const rr=rng(300+Math.round(q.x));
  for(let i=0;i<22;i++){const angle=i*2.39996,d=22+rr()*36,rx=x+Math.cos(angle)*d,rz=z+Math.sin(angle)*d,h=groundHeight(rx,rz);if(h<2||geographicTrail(rx,rz).distance<11)continue;const w=1.1+rr()*2.9,t=1+rr()*2.8;box(k,rx,h+t*.35,rz,w,t*.7,w*.72,dark?C.basalt:C.stone);k.taper(rx,h+t*.75,rz,w*.94,t*.70,w*.65,.24,.48,dark?C.ash:C.stone,{ry:angle,flat:true});}
  const local=k.build({cast:false,receive:true,mat:mineral,staticBuffers:true});local.name=q.name+' field shelter';group.add(local);siteMeshes.push({q,local});
 }
 // A physical offshore deck and graded plank segments float over the
 // shallow lagoon. The ordinary support provider uses these exact top
 // surfaces; no invisible reset barrier or teleport.
 const wk=new Kit(),p=LAGOON_PLATFORM;
 for(let i=0;i<7;i++){
  const x=371-i*3.25,y=2.6-i*.13,z=p.z;box(wk,x,y-.17,z,3.45,.34,5.8,C.ivory);for(const s of [-1,1]){box(wk,x,y+.45,z+s*2.9,.55,.9,.32,C.seaglass);wk.box(x,y+.93,z+s*2.90,3.3,.18,.25,C.seaglass,flat);}
 }
 box(wk,p.x,p.y-.22,p.z,13,.44,12,C.ivory);
 for(const s of [-1,1]){
  for(const x of [p.x-5.8,p.x-1.8,p.x+2.2])box(wk,x,p.y+.46,p.z+s*5.9,.47,.92,.35,C.seaglass);
  wk.box(p.x-1.3,p.y+.97,p.z+s*5.9,10.4,.16,.25,C.seaglass,flat);
  wk.cyl(p.x-3,-.2,p.z+s*4.8,.95,1.35,3.3,C.seaglass,{seg:9,flat:true});
 }
 box(wk,p.x-6.0,p.y+.5,p.z,.35,1,11,C.seaglass);
 for(const s of [-1,1]){box(wk,p.x-2,p.y+.36,p.z+s*3.8,4,.72,.9,C.stone);wk.box(p.x-2,p.y+.76,p.z+s*3.8,3.8,.12,.85,C.ivory,flat);}
 wk.cyl(p.x-2,p.y+1.65,p.z,.18,.26,3.3,C.seaglass,{seg:8,flat:true});wk.tor(p.x-2,p.y+3.37,p.z,3.5,.13,C.teal,{rx:Math.PI/2,seg:24,rs:5,glow:.8});
 const deck=wk.build({cast:false,receive:true,mat:mineral,staticBuffers:true});deck.name='Pelagic physical floating lagoon platform';group.add(deck);
 const nearForest=forestGroup(boxes,matsOwned),farForest=forestGroup([],matsOwned,true);nearForest.name='Verdant layered native woodland';farForest.name='Verdant distant woodland LOD';group.add(nearForest,farForest);
 const fire=new Kit(),{x:fx,z:fz}=ARCH_CALDERA;
 // The unsafe caldera contains an actual surface-conforming luminous
 // molten basin, with broken darker crust near the irregular boundary.
 // Its complete footprint is inside the existing non-landable hot core.
 for(let ring=0;ring<3;ring++)for(let j=0;j<36;j++){
  const a=j*Math.PI/18,b=(j+1)*Math.PI/18,rad=(k,t)=>k*(1+.08*Math.sin(t*5)+.04*Math.cos(t*9)),r0=ring*8.3,r1=(ring+1)*8.3;
  const point=(r,t)=>{const x=fx+Math.cos(t)*rad(r,t),z=fz+Math.sin(t)*rad(r,t);return[x,groundHeight(x,z)+.17+.025*ring,z];};
  const p=point(r0,a),q=point(r1,a),s=point(r0,b),t=point(r1,b),geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([...p,...q,...s,...q,...t,...s],3));geo.computeVertexNormals();
  fire.add(geo,ring===2&&j%4===0?0x502b29:j%5===1?0xffa14b:0xdd592c,0,0,0,1,1,1,{flat:true,glow:ring===2&&j%4===0?.25:1.5});geo.dispose();
 }
 // Branching molten rills hugging the actual new caldera topography;
 // no scenic plane leaps a canyon. Exact hot core remains unsafe.
 for(let b=0;b<6;b++){const angle=b*Math.PI/3+.18,points=[];for(let i=0;i<17;i++){const r=45+i*8,a=angle+.19*Math.sin(i*.47+b)+.07*Math.sin(i*.96);points.push([fx+Math.cos(a)*r,fz+Math.sin(a)*r,1.4+(i%3)*.35]);}
  for(let i=1;i<points.length;i++){const [ax,az,w]=points[i-1],[bx,bz,w2]=points[i],dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),nx=-dz/d,nz=dx/d;for(const [scale,col] of [[1.4,C.dark],[.75,0xe05e2b],[.24,0xffba60]]){const verts=[],poly=[[ax+nx*w*scale,az+nz*w*scale],[bx+nx*w2*scale,bz+nz*w2*scale],[bx-nx*w2*scale,bz-nz*w2*scale],[ax-nx*w*scale,az-nz*w*scale]];for(const j of [0,1,2,0,2,3]){const [x,z]=poly[j];verts.push(x,groundHeight(x,z)+.20+(1.4-scale)*.045,z);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.computeVertexNormals();fire.add(g,col,0,0,0,1,1,1,{flat:true,glow:scale<1?1.3:0});g.dispose();}}}
 const f=fire.build({cast:false,receive:false,mat:mineral,staticBuffers:true});f.name='Second caldera terrain-draped luminous rills';group.add(f);
 // Five cross-plane mineral vents in one translucent, distance-scoped
 // mesh; animated with the existing scene clock rather than NPC updates.
 const vents=[],uv=[];
 for(let i=0;i<5;i++){const a=i*2.39996+.8,r=47+i*8,x=fx+Math.cos(a)*r,z=fz+Math.sin(a)*r,y=groundHeight(x,z),h=13+(i%3)*6,w=2.4+i*.4;
  for(const phi of [a,a+Math.PI/2]){const X=Math.cos(phi)*w,Z=Math.sin(phi)*w,pts=[[x-X,y,z-Z],[x+X,y,z+Z],[x+X,y+h,z+Z],[x-X,y+h,z-Z]];for(const j of [0,1,2,0,2,3]){vents.push(...pts[j]);uv.push(j===1||j===2?1:0,j>=2?1:0);}}
 }
 const ventGeo=new THREE.BufferGeometry();ventGeo.setAttribute('position',new THREE.Float32BufferAttribute(vents,3));ventGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const ventMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 q;uniform float clock;void main(){q=uv;vec3 p=position;p.x+=sin(clock*.45+uv.y*5.)*uv.y*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'varying vec2 q;uniform float clock;void main(){float x=q.x-.5-.13*sin(q.y*9.-clock*.6),a=exp(-x*x/(.03+.09*q.y))*(1.-smoothstep(.15,1.,q.y))*smoothstep(0.,.07,q.y);a*=.55+.45*sin(q.y*13.-clock*.45+sin(q.x*11.));gl_FragColor=vec4(.77,.70,.68,max(0.,a)*.44);\n#include <colorspace_fragment>\n}'});
 const steam=new THREE.Mesh(ventGeo,ventMat);steam.name='Secondary caldera geothermal vents';steam.renderOrder=1;group.add(steam);matsOwned.push(ventMat);
 // Distant ocean cloud banks are soft local atmospheric sheets, one
 // mesh with shared shader. They stay above the landscape and are not
 // collision or weather simulation. Aerial silhouettes gain depth.
 const clouds=[],cu=[];
 for(const [x,z,h,w,d] of [[-800,-770,220,430,115],[460,80,255,560,140],[950,410,235,430,120],[-940,930,245,420,100],[-200,-1180,280,510,130]]){
  const pts=[[x-w/2,h,z-d/2],[x+w/2,h,z-d/2],[x+w/2,h,z+d/2],[x-w/2,h,z+d/2]];for(const j of [0,1,2,0,2,3]){clouds.push(...pts[j]);cu.push(j===1||j===2?1:0,j>=2?1:0);}
 }
 const cloudGeo=new THREE.BufferGeometry();cloudGeo.setAttribute('position',new THREE.Float32BufferAttribute(clouds,3));cloudGeo.setAttribute('uv',new THREE.Float32BufferAttribute(cu,2));
 const cloudMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{clock:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float clock;void main(){vec2 a=abs(q-.5)*2.;float w=1.-smoothstep(.45,1.,max(a.x,a.y));float n=.46+.28*sin(q.x*16.+q.y*9.+clock*.018)+.16*sin(q.x*35.-q.y*28.);gl_FragColor=vec4(.87,.91,.9,.22*w*smoothstep(.12,.65,n));\n#include <colorspace_fragment>\n}'});
 const cloud=new THREE.Mesh(cloudGeo,cloudMat);cloud.name='Elyndra high ocean cloud bands';cloud.renderOrder=2;group.add(cloud);matsOwned.push(cloudMat);
 for(const m of matsOwned)owned.add(m);
 function update(cam,time=0){const at=(x,z)=>!cam?0:Math.hypot(cam.x-x,cam.z-z);for(const {q,local} of siteMeshes)local.visible=at(q.x,q.z)<285;deck.visible=at(p.x,p.z)<440;const d=at(-1010,-602);nearForest.visible=d<470;farForest.visible=d>=470&&d<1000;f.visible=at(fx,fz)<1000;steam.visible=at(fx,fz)<720;if(steam.visible)ventMat.uniforms.clock.value=time%3600;cloud.visible=!!cam&&cam.y>35;if(cloud.visible)cloudMat.uniforms.clock.value=time%3600;}
 return {group,update,siteMeshes,deck,nearForest,farForest};
}
