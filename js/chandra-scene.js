import {northernArchitecture,makeNorthernRoadMask} from './chandra-northern-scene.js';
import {northernGrid,northernWeight,TERRAIN_SEGMENTS,TERRAIN_SIZE} from './chandra-northern-data.js';
import {WILD_ROAD,WILD_SPURS,WILD_SITES} from './chandra-wilds-data.js';
import {wildArchitecture,violetTerrainMaterial} from './chandra-wilds.js';
import {THREE,G,V3,Kit,rng,smooth,mats} from './core.js';
import {createNaturalSet,fillPatch} from './natural-scatter.js';
import {height,rawHeight,ROADS,REGIONAL_ROADS,VENUES,SITES,DISPLAYS,COLONNADE,REMOTE,roadDist,CIVIC_ASSETS} from './chandra-data.js';
const C={ivory:0xf0e3cb, stone:0xc4b59b, bronze:0x937950, teal:0x547c79, leaf:0x587354, road:0x6b607a, glass:0x527a80, rim:0xf0deca};
const flat={flat:true}, glow={flat:true,glow:1.4};
export function buildChandraScene(){
  const group=new THREE.Group(), K=new Kit(), boxes=[], privateMats=[];
  group.name='Votive civic district';
  const block=(x,y,z,w,h,d,c,collide=true,o=flat)=>{
    K.box(x,y+h/2,z,w,h,d,c,o);if(collide)boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});
  };
  // Shared deterministic terrain height; one indexed mesh, no per-hill draw.
  const n=TERRAIN_SEGMENTS, size=TERRAIN_SIZE, geo=new THREE.PlaneGeometry(size,size,n,n);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position, col=new Float32Array(pos.count*3), colour=new THREE.Color(),r=rng(2205);
  for(let i=0;i<pos.count;i++){const x=northernGrid(pos.getX(i)),z=northernGrid(pos.getZ(i)),h=rawHeight(x,z);pos.setXYZ(i,x,h,z);
    colour.set(roadDist(x,z)<12?0x776a83:northernWeight(x,z)>.4?(h>100?0x615870:0x333041):h<-.8?0x656080:x< -350&&z<130?0x54475f:0x796d85).lerp(new THREE.Color(0xa99ab5),Math.max(0,Math.min(.36,Math.hypot(x,z)/1300+r()*.12))).toArray(col,i*3);}
  geo.computeVertexNormals();
  // Existing vertex-indexed terrain retains positions/faces; normalized
  // high-precision attributes reduce actual retained surface buffers.
  const nr=geo.attributes.normal.array,normals=new Int16Array(nr.length),colors=new Uint16Array(col.length);
  for(let i=0;i<nr.length;i++){normals[i]=Math.round(nr[i]*32767);colors[i]=Math.round(Math.min(1,col[i])*65535);}
  geo.setAttribute('normal',new THREE.BufferAttribute(normals,3,true));geo.setAttribute('color',new THREE.BufferAttribute(colors,3,true));const roadMask=makeNorthernRoadMask();const tm=violetTerrainMaterial(roadMask);privateMats.push(tm);group.add(new THREE.Mesh(geo,tm));
  // The district is a walk-through civic campus. Every frontage has an open doorway.
  // The campus apron and road bed formerly differed by 5 mm, making their overlapping flat surfaces unstable at distance. Keep visual separation below a footstep.
  block(0,0,14,43,.06,120,C.ivory,false);
  for(const road of ROADS)for(let i=1;i<road.length;i++){const [a,b]=road[i-1],[x,z]=road[i],dx=x-a,dz=z-b;K.box((x+a)/2,.12,(z+b)/2,dx?Math.abs(dx):10,.1,dz?Math.abs(dz):10,C.road,flat);K.box((x+a)/2,.21,(z+b)/2,dx?Math.abs(dx):.18,.025,dz?Math.abs(dz):.18,C.rim,flat);}
  // Draped regional road ribbons give the route an actual paved surface
  // and a bright centre stripe, using the same height function as the engine.
  function ribbon(line,half,offset,color,spacing=4){
    const verts=[];
    for(let i=1;i<line.length;i++){
      const [ax,az]=line[i-1],[bx,bz]=line[i],dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
      const n=Math.max(1,Math.ceil(length/spacing)),nx=-dz/length*half,nz=dx/length*half;
      const v=(t,s)=>{const x=ax+dx*t+nx*s,z=az+dz*t+nz*s;return [x,height(x,z)+offset,z];};
      for(let j=0;j<n;j++){const a=v(j/n,-1),b=v(j/n,1),c=v((j+1)/n,-1),d=v((j+1)/n,1);verts.push(...a,...b,...c,...b,...d,...c);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    K.add(g,color,0,0,0,1,1,1,flat);g.dispose();
  }
  for(const line of [...REGIONAL_ROADS,WILD_ROAD,...WILD_SPURS]){ribbon(line,5.5,.24,C.road);ribbon(line,.13,.27,C.rim);}
  // Northern trail is in the terrain material itself: no floating overlay.
  // Clear flat travel lanes and pad.
  block(0,0,147,24,.1,24,C.road,false);
  K.tor(0,.15,147,9,.16,0xece3b9,{rx:Math.PI/2,seg:24,...glow});
  for(const s of [-1,1])block(s*8,0,147,.35,.12,14,0xdac27c,false);
  for(const [name,x,z,w,d,h,kind] of VENUES){
    const front=z+d/2,back=z-d/2;
    block(x,0,z,w,.12,d,C.ivory,false);
    block(x,0,back,w,h,1.2,C.stone);block(x-w/2,0,z,1.2,h,d,C.ivory);block(x+w/2,0,z,1.2,h,d,C.ivory);
    // Split frontage leaves 8m opening. Columns flank clear entry.
    const wing=(w-8)/2;
    for(const s of [-1,1]){block(x+s*(4+wing/2),0,front,wing,h*.78,1.1,C.ivory);
      for(let i=0;i<3;i++)block(x+s*(7+i*5),0,front+1.6,.85,h*.87,.85,C.ivory);
      K.box(x+s*(4+wing/2),h*.62,front+.62,wing-.8,2,.08,C.glass,flat);}
    if(kind==='market'){
      // An original tall open ceramic market, with a complete layered
      // mineral vault and projecting glazed canopy instead of a flat lid.
      for(let j=0;j<10;j++){
       const a=(j+.5)*Math.PI/10,xx=x+Math.cos(a)*15.1,yy=h-1.1+Math.sin(a)*5.1;
       K.box(xx,yy,z,4.6,.55,d+2.1,j%3?C.ivory:C.stone,{rz:Math.atan2(-5.1*Math.cos(a),15.1*Math.sin(a)),...flat});
      }
      for(const dz of [-13,-4,5,14])for(let j=0;j<10;j++){
       const a=(j+.5)*Math.PI/10,xx=x+Math.cos(a)*15.5,yy=h-.85+Math.sin(a)*5.25;
       K.box(xx,yy,z+dz,4.7,.19,.55,C.bronze,{rz:Math.atan2(-5.25*Math.cos(a),15.5*Math.sin(a)),...flat});
      }
      // Deep exterior layered glazing and pilasters on the two wings;
      // the original public merchant approach remains a full eight metres.
      for(const side of [-1,1])for(let j=0;j<3;j++){
       const xx=x+side*(6.2+j*3.7);
       K.box(xx,7.7,front+.72,3.25,4.6,.35,C.stone,flat);
       K.box(xx,7.7,front+.94,2.8,4.12,.18,C.glass,flat);
       for(const q of [-1,1])K.box(xx+q*.76,7.7,front+1.06,.13,4.1,.15,C.bronze,flat);
       for(const yy of [6.1,7.7,9.3])K.box(xx,yy,front+1.10,2.8,.12,.21,C.ivory,flat);
       K.box(xx,9.92,front+.90,3.35,.23,.45,C.ivory,flat);
      }
      // Layered public plaza promenades in front. Insets are geometry
      // flush with the terrain, and all GLB supports retain native boxes.
      for(let i=0;i<8;i++)K.box(x-14+i*4,.17,front+6,3.8,.07,10,i%2?C.stone:C.ivory,flat);
      K.box(x,.25,front+11,29,.10,.32,C.bronze,flat);
      for(const sx of [-1,1]){
       const xx=x+sx*10;
       for(const dx of [-3.6,0,3.6]){boxes.push({x0:xx+dx-.35,x1:xx+dx+.35,y0:0,y1:3.8,z0:front+3.82,z1:front+4.58});K.box(xx+dx,1.9,front+4.2,.47,3.8,.50,C.ivory,flat);}
       K.box(xx,4.1,front+5.55,7.75,.25,3.6,C.ivory,flat);
       K.box(xx,4.43,front+6.42,7.7,.11,1.65,C.teal,flat);
      }
      // Two interior reading/seating tables retain their real collision
      // and a matching native fallback if the registered GLB is refused.
      for(const sx of [-1,1]){
       const xx=x+sx*6.8;boxes.push({x0:xx-1.192,x1:xx+1.112,y0:0,y1:1,z0:z+8-.75,z1:z+8+1.17});
       K.cyl(xx,.40,z+8,.15,.23,.8,C.bronze,{seg:6,...flat});
       K.box(xx,.84,z+8,1.9,.12,1.22,C.ivory,flat);
      }
    // Native back-wall and three stalls share the approved market
      // arcade's physical footprint, with visibly recessed counters.
      block(x,0,z-13.1,12,3.4,.35,C.stone);
      for(const dx of [-5.8,-2,2,5.8])block(x+dx,0,z-9.9,.3,3.2,.3,C.bronze);
      for(const dx of [-3.9,0,3.9]){
       boxes.push({x0:x+dx-1.4,x1:x+dx+1.4,y0:0,y1:1.1,z0:z-11.2+.075,z1:z-11.2+.925});
       K.box(x+dx,.48,z-11.2+.5,2.62,.92,.69,C.bronze,flat);K.box(x+dx,1.02,z-10.7,2.85,.08,.90,C.ivory,flat);
      }
    }else block(x,h-.8,z,w+.9,.85,d+1.8,C.bronze); // 5 cm above the wall tops, so the roof and walls never share a plane
    K.box(x,h-.95,front+.8,w+.9,.35,.65,C.ivory,flat);
    K.box(x,3.1,front+.63,w-1,.16,.12,C.bronze,flat);
    K.box(x,h*.78,front+.64,w-1,.25,.15,C.bronze,flat);
    // Recessed window bays and structural trim instead of one glowing slab.
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const xx=x+side*(6+i*(wing-6)/3);
      K.box(xx,h*.48,front+.64,1.8,3.4,.1,C.glass,flat);
      K.box(xx,h*.48+1.8,front+.72,2.1,.2,.24,C.bronze,flat);
      K.box(xx,h*.48-1.8,front+.72,2.1,.2,.24,C.bronze,flat);
    }
    if(kind==='assembly'){
      // Distinct concentric, stepped lantern, not a franchise building.
      K.cyl(x,h+1,z,20,25,2.4,C.ivory,{seg:12,...flat});K.cyl(x,h+4,z,14,20,4,C.stone,{seg:12,...flat});K.cyl(x,h+7,z,8,14,2.2,C.teal,{seg:12,...flat});
      for(let i=0;i<8;i++){const a=i*Math.PI/4;K.box(x+Math.cos(a)*14,h+3,z+Math.sin(a)*14,.7,2.1,.7,0xa8e5d8,glow);}
      // Public chamber benches with a central aisle.
      for(const s of [-1,1])for(let row=0;row<4;row++){
        block(x+s*10,.12,z-8+row*5,12,.85,1.7,C.bronze);
        for(let seat=0;seat<4;seat++)K.box(x+s*(5+seat*3.2),.93,z-8+row*5,2.7,.28,1.6,0x758e82,flat);
      }
      K.box(x,.18,z,3,.05,34,0x939d88,flat);
      for(const s of [-1,1])for(let j=0;j<5;j++)K.box(x+s*29,5,z-13+j*6,1.1,9,1.1,C.ivory,flat);
    }else{
      // Visible interior desk, shelves and a light strip; front is truly accessible.
      block(x,0,z-7,8,1.05,1.7,C.bronze);
      for(const s of [-1,1])block(x+s*(w/2-3),0,z-4,1,2.1,7,C.stone);
      if(kind==='market'){
       // Visible manufactured ceramics, medical supplies and posting
       // shelves occupy the existing counter and perimeter, leaving
       // the functional central merchant trigger and doorway alone.
       for(let i=0;i<5;i++){const xx=x-3.25+i*1.55;K.cyl(xx,1.35,z-7,.23,.34,.58,i%2?C.teal:C.ivory,{seg:7,...flat});K.cyl(xx,1.67,z-7,.19,.25,.13,C.bronze,{seg:7,...flat});}
       for(const s of [-1,1])for(let i=0;i<3;i++){
        const xx=x+s*(w/2-3),zz=z-7+i*3;K.box(xx,2.29,zz,.90,.3,1.35,C.bronze,flat);
        K.box(xx,2.54,zz,.66,.22,1.1,i===1?C.teal:C.ivory,flat);
       }
       K.box(x,3.4,z-7.8,7.75,1.1,.18,C.teal,flat);for(let i=0;i<5;i++)K.box(x-3.1+i*1.55,3.4,z-7.68,1.1,.11,.07,C.rim,glow);
      }
    }
    K.box(x,h*.82,front+.65,6,.38,.15,0xb1dcc9,glow);
  }
  // The shared metro civic asset is an open 12m arcade. The original
  // procedural fallback and separately-authored pillar collisions agree.
  const ck=new Kit();for(const dx of [-5.5,0,5.5]){
    const x=COLONNADE.x+dx,z=COLONNADE.z-1.48;
    ck.box(x,2.42,z,.65,4.85,.72,C.ivory,flat);
    boxes.push({x0:x-.325,x1:x+.325,y0:0,y1:4.85,z0:z-.36,z1:z+.36});
  }
  ck.box(COLONNADE.x,5.115,COLONNADE.z,12,.53,3.6,C.bronze,flat);
  boxes.push({x0:COLONNADE.x-6,x1:COLONNADE.x+6,y0:4.85,y1:5.76,z0:COLONNADE.z-1.84,z1:COLONNADE.z+1.9});
  const colonnadeFallback=ck.build({compact:true,cast:false,staticBuffers:true});group.add(colonnadeFallback);
  // Furniture colliders exist even if the shared asset cannot load; compact
  // procedural bases make the same obstruction visible in fallback mode.
  for(const [id,x,z,y,w,h,d] of DISPLAYS){block(x,y,z,w,h,d,C.bronze);}
  block(118,.12,26,2.5,.45,3.8,0xb8b9a0); // furnished residence bed
  block(115,.12,24,1.2,1.25,1.4,C.teal); // locker
  const crown=(()=>{const v=[],N=6,ring=(j,i)=>{const a=i*Math.PI*2/N+j*.31,r=[.64,1,.58][j]*(i%2?.82:1.10),y=[0,.42,.79][j];return [Math.cos(a)*r,y,Math.sin(a)*r];};for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i),d=ring(j+1,i+1);v.push(...a,...c,...b,...b,...c,...d);}for(let i=0;i<N;i++)v.push(...ring(2,i),0,1,0,...ring(2,i+1));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;})();
  const crownTree=(x,y,z,r,h,tint)=>{for(let i=0;i<3;i++){const a=i*2.39996+(x+z)*.027;K.add(crown,i===1?0x547b65:tint,x+Math.cos(a)*r*.45,y+h*(.04+i*.08),z+Math.sin(a)*r*.45,r*.65,h*.72,r*.65,{ry:a,flat:true});}};
  // Public gardens and civic plaza. Real clusters on existing planters.
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(25+i*16),z=96;
    block(x,0,z,5,.35,5,C.stone);K.cyl(x,2.1,z,.19,.24,3.6,0x665640,{seg:6,...flat});
    crownTree(x,2.9,z,2.8,4.5,C.leaf);
  }
  // A western public forum belongs to citizens, not the Assembly chamber.
  // Open air paved axis and shaded side benches reconnect the west street.
  const fx=-142,fz=-24;
  block(fx,0,fz,32,.08,36,C.ivory,false);
  block(fx,0,3,9,.08,18,C.stone,false);
  for(const s of [-1,1]){
    for(const z of [-34,-24,-14]){
      block(fx+s*11,0,z,6,.5,1.8,C.bronze);
      block(fx+s*13,0,z,.7,1.6,2.0,C.teal);
    }
    for(const z of [-41,-9]){block(fx+s*14,0,z,1.2,5.2,1.2,C.ivory);K.box(fx+s*14,5.3,z,2,.3,2,C.bronze,flat);}
    block(fx+s*14,5.15,fz,4,.6,35,C.stone);
  }
  block(fx,0,-41,17,.72,1.2,C.stone);
  K.box(fx,.92,-41,10,.20,1.3,C.teal,flat);
  K.box(fx,.11,fz,3,.06,25,C.bronze,flat);
  // Two separable suburban destinations, each actual walk-in public hall,
  // residence wing, garden court and independent flight pad. Level precincts
  // match the same terrain support function, with road cuts between them.
  for(const p of REMOTE){
    const {x,z}=p,front=z-7;
    block(x,0,z-20,30,.12,26,C.ivory,false);
    block(x,0,z-33,30,7,1,C.stone);block(x-15,0,z-20,1,7,26,C.ivory);block(x+15,0,z-20,1,7,26,C.ivory);
    for(const s of [-1,1]){
      block(x+s*9,0,front,10,6,1,C.teal);K.box(x+s*9,4.5,front+.6,8,.8,.08,C.glass,glow);
      block(x+s*27,0,z-4,12,4.8,14,C.ivory);
      K.box(x+s*27,3.4,z+3.05,7,.9,.12,C.glass,glow);
      for(let i=0;i<3;i++){const xx=x+s*(17+3*i),zz=z+13;block(xx,0,zz,1.1,.35,1.1,C.stone);K.cyl(xx,1.6,zz,.13,.19,2.6,0x6a5741,{seg:6,...flat});crownTree(xx,2,zz,1.4,2.8,C.leaf);}
    }
    block(x,6.9,z-20,31.1,.55,27.1,C.bronze);block(x,0,z-27,7,1.05,1.1,C.bronze); // roof just proud of the walls: shared faces flicker
    block(...[p.pad[0],0,p.pad[1],20,.1,20,C.road,false]);K.tor(p.pad[0],.15,p.pad[1],8,.15,C.rim,{rx:Math.PI/2,seg:24,...glow});
  }
  // Orchard Rise's field-study commons is distinct from the diplomatic
  // suburb. Ivory framed glasshouse with open entrance, workstations, and
  // planted strips on the sampled terrain, adjacent to the existing academy.
  const ax=-376,az=215;
  block(ax,0,az,20,.1,20,C.ivory,false);
  block(ax,0,az-10,19.96,5.6,1,C.stone);
  for(const s of [-1,1]){
    block(ax+s*9.5,0,az,1,5.6,20,C.ivory);
    block(ax+s*7,0,az+10,6,4.8,1,C.ivory);
    for(let j=0;j<3;j++){
      const z=az-6+j*6;block(ax+s*6,0,z,2,1.15,3,C.bronze);
      if(!(s===1&&j===1))K.box(ax+s*6,1.22,z,1.7,.14,2.65,C.teal,flat); // center instrument is the leased witness-terminal
      K.box(ax+s*9,3.7,z,.05,2.4,4,C.glass,flat);
    }
    K.box(ax+s*6,5.9,az,10,.6,21,C.teal,flat);
  }
  for(const z of [az-9,az-3,az+3,az+9])block(ax,5.6,z,20,.62,.5,C.bronze);
  for(const x of [-383,-375,-367])for(const z of [235,241,247]){
    const y=height(x,z);block(x,y,z,4,.38,4,C.stone);
    for(let j=0;j<3;j++)K.sph(x-1.25+j*1.25,y+.85,z,.7,1.1,.7,C.leaf,{...flat,seg:6});
  }
  // Lakecrest's lakeside residents have a real public provisions exchange
  // off the passenger arrival route, with an inward-facing service counter.
  const lx=372,lz=-205;
  block(lx,0,lz,18,.10,20,C.ivory,false);
  block(lx,0,lz-10,17.96,5.4,1,C.stone);
  for(const s of [-1,1]){
    block(lx+s*8.5,0,lz,1,5.4,20,C.ivory);
    block(lx+s*6.5,0,lz+10,5,4.4,1,C.teal);
    K.box(lx+s*8,3.5,lz,0.08,2.7,8,C.glass,flat);
    block(lx+s*5,0,lz-4,3,1.1,5,C.bronze);
    block(lx+s*5,1.1,lz-4,2.6,.2,4.6,C.teal,false);
  }
  block(lx,5.4,lz,20,.5,21,C.ivory);
  K.box(lx,6.05,lz+9.5,17,.40,.65,C.bronze,flat);
  K.box(lx,4.7,lz+10.6,6,.38,.12,C.rim,glow);
  block(lx,0,lz-8,7,1.05,1,C.bronze);
  // Open philosophical academy and cultural court, away from existing
  // arrival lines; stone posts leave central paths and archive contacts clear.
  for(const [cx,cz] of [[-330,185],[325,-248]]){
    const y=height(cx,cz);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const xx=cx+sx*10,zz=cz+sz*7,base=height(xx,zz);
      block(xx,base,zz,1.15,4.8,1.15,C.ivory);
      K.box(xx,base+4.95,zz,1.8,.3,1.8,C.bronze,flat);
    }
    K.box(cx,y+5.25,cz,23,.5,17,C.ivory,flat);boxes.push({x0:cx-11.5,x1:cx+11.5,y0:y+5,y1:y+5.5,z0:cz-8.5,z1:cz+8.5});
    K.box(cx,y+.05,cz,18,.08,12,C.rim,flat);
  }
  for(let i=0;i<5;i++){
    const x=-330+(i-2)*5,z=151;block(x,height(x,z),z,2.1,.32,2.1,C.stone);
    K.sph(x,height(x,z)+1.2,z,1.5,2,1.5,C.leaf,flat);
  }
  // A single water plane at the actual shoreline level, clipped naturally
  // against terrain. No arbitrary opaque cylinder or unsupported ring.
  const waterGeo=new THREE.CircleGeometry(100,64);waterGeo.rotateX(-Math.PI/2);
  const waterMat=new THREE.MeshStandardMaterial({color:0x685f8a,roughness:.28,metalness:.14,transparent:true,opacity:.92});
  const water=new THREE.Mesh(waterGeo,waterMat);water.position.set(315,-3,45);group.add(water);privateMats.push(waterMat);
  const nat=createNaturalSet('chandra',{quality:G.quality??2,seed:23});group.add(nat.group);
  const visualSlots=[],kits={votive:new Kit(),orchard:new Kit(),lakecrest:new Kit()};
  for(const a of CIVIC_ASSETS){
    const y=height(a.x,a.z)+(a.lift||0),region=a.x<-200?'orchard':a.x>200?'lakecrest':'votive',fk=kits[region];
    if(a.kind==='stop'){
      // Match source-model footprint: open front, two rear posts, glass
      // panel and bench, an overhead roof; no solid whole-shelter box.
      const piece=(dx,y0,dz,w,h,d,c)=>{
        fk.box(a.x+dx,y+y0+h/2,a.z+dz,w,h,d,c,flat);
        boxes.push({x0:a.x+dx-w/2,x1:a.x+dx+w/2,y0:y+y0,y1:y+y0+h,z0:a.z+dz-d/2,z1:a.z+dz+d/2});
      };
      piece(-2.8,.12,-.97,.16,2.58,.16,C.bronze);piece(2.8,.12,-.97,.16,2.58,.16,C.bronze);
      piece(-.81,.7,-.97,3.82,1.7,.08,C.glass);
      piece(-.9,.12,-.6,3.2,.56,.5,C.bronze);
      piece(2.025,.55,-.93,1.35,1.9,.14,C.teal);piece(0,2.7,0,6.4,.22,2.6,C.ivory);
    }else if(a.box){const [w,h,d]=a.box;boxes.push({x0:a.x-w/2,x1:a.x+w/2,y0:y,y1:y+h,z0:a.z-d/2,z1:a.z+d/2});
      // Sculpted lightweight fallback shares the reserved physical envelope.
      fk.box(a.x,y+.15,a.z,w,.3,d,C.stone,flat);
      if(a.kind==='pool'){fk.cyl(a.x,y+.7,a.z,4.4,4.8,1.1,C.ivory,{seg:20,...flat});fk.cyl(a.x,y+1.3,a.z,4,4,.12,0x648e92,{seg:20,...flat});}
      else if(a.kind==='tree'){fk.cyl(a.x,y+2,a.z,.22,.28,3.8,C.bronze,{seg:6,...flat});fk.sph(a.x,y+4.6,a.z,3,3.2,3,C.leaf,flat);}
      else{fk.box(a.x,y+h*.46,a.z,w*.8,h*.87,d*.8,C.ivory,flat);fk.box(a.x,y+h*.93,a.z,w*.92,h*.1,d*.9,C.bronze,flat);}
    }else{
      for(const dx of [-5.5,0,5.5]){const x=a.x+dx,z=a.z-1.48;fk.box(x,y+2.42,z,.65,4.85,.72,C.ivory,flat);boxes.push({x0:x-.325,x1:x+.325,y0:y,y1:y+4.85,z0:z-.36,z1:z+.36});}
      fk.box(a.x,y+5.1,a.z,12,.6,3.7,C.bronze,flat);boxes.push({x0:a.x-6,x1:a.x+6,y0:y+4.85,y1:y+5.76,z0:a.z-1.84,z1:a.z+1.9});
    }
    visualSlots.push({...a,y,region});
  }
  const civicFallbacks={};for(const [region,kit] of Object.entries(kits)){const fallback=kit.build({compact:true,cast:false,staticBuffers:true});civicFallbacks[region]=fallback;group.add(fallback);}
  // Waterfront held below terrain; shore station lies on the accessible hillside.

  // West orchard trees are CC0 Kenney models placed by the runtime (one lease each), not part of the natural batch.
  const orchardTrees=[];
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const x=s*(195+r()*170),z=-130+r()*250,y=height(x,z);
    if(y<0)continue;
    // The west orchard (x<0) is grown by the natural kit; the lakeward side keeps its old trees.
    if(s<0){orchardTrees.push({id:i%2?'chandra-orchard-tree-b':'chandra-orchard-tree-a',x,y,z,s:.95+(i%3)*.07,yaw:i*1.7});continue;}
    K.cyl(x,y+2,z,.22,.3,4,0x67513b,{seg:6,...flat});crownTree(x,y+3.6,z,3.2,4.2,C.leaf);
  }
  block(SITES.shore[0],height(...SITES.shore),SITES.shore[1]-3,3,1,1,C.teal);
  crown.dispose();
  wildArchitecture(K,boxes,r);northernArchitecture(K,boxes);
  // Orchard understory: from its own stream, kept off roads, named sites, civic assets and every collision box.
  const orchardClear=(x,z,pad)=>height(x,z)>.8&&roadDist(x,z)>13&&!CIVIC_ASSETS.some(a=>Math.hypot(a.x-x,a.z-z)<12+pad)&&!Object.values(WILD_SITES).some(([a,b])=>Math.hypot(a-x,b-z)<18)&&!boxes.some(b=>x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad);
  // Trees from the understory plan go to the orchard list; every other family draws from the same stream as before.
  const orchardSet={add:(family,name,x,y,z,s,yaw,t)=>family==='tree'?orchardTrees.push({id:name==='inkspire'?'chandra-orchard-tree-b':'chandra-orchard-tree-a',x,y,z,s,yaw}):nat.add(family,name,x,y,z,s,yaw,t)};
  const understory=fillPatch(orchardSet,{seed:7741,cx:-280,cz:-5,rx:85,rz:125,ground:height,clear:orchardClear,plan:[
    {family:'formation',names:['shadowspire','basaltcolumns'],n:3,s:[.8,1.2],pad:16},{family:'tree',names:['shadecrown','inkspire'],n:12,s:[.85,1.15],pad:9},
    {family:'shrub',names:['ashfern','lanternberry'],n:26,s:[.8,1.2],pad:3.4},{family:'rock',names:['slate','paleboulder','moonA','moonB','moonC'],n:16,s:[.6,1],pad:3},
    {family:'plant',names:['ribbonreed','slatefrond'],n:44,s:[.8,1.2],pad:2.2},{family:'cover',names:['moss','violetgrass'],n:80,s:[.9,1.3],pad:1.4}]});
  // formations are big enough to bump into: one box inside each foot, as the wild architecture gives its slabs
  for(const f of understory)if(f.family==='formation'){const w=(f.name==='shadowspire'?1.5:2.1)*f.s;boxes.push({x0:f.x-w,x1:f.x+w,y0:f.y-1,y1:f.y+(f.name==='shadowspire'?7:3.6)*f.s,z0:f.z-w,z1:f.z+w});}
  const civicMat=mats.lit.clone();civicMat.roughness=.80;civicMat.metalness=.09;
  civicMat.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vStone;varying vec3 vSurf;').replace('#include <begin_vertex>','#include <begin_vertex>\nvStone=position;vSurf=objectNormal;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vStone;varying vec3 vSurf;').replace('#include <color_fragment>',`#include <color_fragment>
    float bank=sin(vStone.y*2.7+sin(vStone.x*.25)*2.+sin(vStone.z*.21)*1.8);
    float grit=sin(vStone.x*8.8+vStone.y*3.2)*sin(vStone.z*8.2-vStone.y*2.7);
    float bright=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    float face=1.-smoothstep(.45,.95,abs(normalize(vSurf).y));
    diffuseColor.rgb*=1.+(bank*.055+grit*.036)*smoothstep(.19,.55,bright)*face;`);
  };civicMat.customProgramCacheKey=()=> 'chandra-ceramic-mineral-1';privateMats.push(civicMat);
  group.add(K.build({compact:true,cast:false,receive:true,staticBuffers:true,mat:civicMat}));
  const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,24,12), new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));const sc=new Float32Array(sky.geometry.attributes.position.count*3),sp=sky.geometry.attributes.position,lo=new THREE.Color(0xbca9b8),hi=new THREE.Color(0x403159);
  for(let i=0;i<sp.count;i++)lo.clone().lerp(hi,Math.max(0,Math.min(1,sp.getY(i)/1800))).toArray(sc,i*3);
  sky.geometry.setAttribute('color',new THREE.BufferAttribute(sc,3));sky.renderOrder=-3;group.add(sky);privateMats.push(sky.material);
  const uplandHemi=new THREE.Color(0xaea1d2),uplandGround=new THREE.Color(0x534761),uplandFog=new THREE.Color(0x887aaf);
  function update(cam){if(cam){sky.position.copy(cam);nat.setQuality(G.quality??2);nat.update(cam);}}
  function light(env,lights,scene){
    lights.dir.set(.56,.81,-.2).normalize();const wild=Math.max(northernWeight(sky.position.x,sky.position.z),smooth(340,440,-sky.position.x)*(1-smooth(95,150,sky.position.z)));
    lights.sun.color.set(0xffeed7);lights.sun.intensity=2.22-.28*wild;
    lights.hemi.color.set(0xd9d2e9).lerp(uplandHemi,wild);lights.hemi.groundColor.set(0x746f72).lerp(uplandGround,wild);lights.hemi.intensity=.90+.06*wild;
    scene.fog.color.set(0xc8b8c9).lerp(uplandFog,wild);scene.fog.density=.00055+.00063*wild;scene.environmentIntensity=.35;return 1;
  }
  function dispose(){nat.dispose();group.removeFromParent();group.traverse(o=>o.geometry?.dispose());for(const m of privateMats)m.dispose();roadMask.dispose();}
  return {group,boxes,colonnadeFallback,civicFallbacks,visualSlots,orchardTrees,update,light,dispose};
}
