import {THREE,G,V3,Kit,rng,smooth} from './core.js';
import {height,ROADS,VENUES,SITES,DISPLAYS,COLONNADE,REMOTE,roadDist} from './chandra-data.js';
const C={ivory:0xe8dcc3, stone:0xb5b3a0, bronze:0x84663b, teal:0x2b6e73, leaf:0x53845b, road:0x59676a, glass:0x428b9d, rim:0xeee8d8};
const flat={flat:true}, glow={flat:true,glow:1.4};
export function buildChandraScene(){
  const group=new THREE.Group(), K=new Kit(), boxes=[], privateMats=[];
  group.name='Votive civic district';
  const block=(x,y,z,w,h,d,c,collide=true,o=flat)=>{
    K.box(x,y+h/2,z,w,h,d,c,o);if(collide)boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});
  };
  // Shared deterministic terrain height; one indexed mesh, no per-hill draw.
  const n=128, size=1500, geo=new THREE.PlaneGeometry(size,size,n,n);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position, col=new Float32Array(pos.count*3), colour=new THREE.Color(),r=rng(2205);
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=height(x,z);pos.setY(i,h);
    colour.set(roadDist(x,z)<12?0x6b7775:h<-1?0x769398:0x75976b).lerp(new THREE.Color(0xafad92),Math.max(0,Math.min(.35,Math.hypot(x,z)/1300+r()*.11))).toArray(col,i*3);}
  geo.computeVertexNormals();geo.setAttribute('color',new THREE.BufferAttribute(col,3));const tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});privateMats.push(tm);group.add(new THREE.Mesh(geo,tm));
  // The district is a walk-through civic campus. Every frontage has an open doorway.
  block(0,0,14,43,.12,120,C.ivory,false);
  for(const road of ROADS)for(let i=1;i<road.length;i++){const [a,b]=road[i-1],[x,z]=road[i],dx=x-a,dz=z-b;K.box((x+a)/2,.075,(z+b)/2,dx?Math.abs(dx):10,.1,dz?Math.abs(dz):10,C.road,flat);K.box((x+a)/2,.14,(z+b)/2,dx?Math.abs(dx):.18,.025,dz?Math.abs(dz):.18,C.rim,flat);}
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
    for(const s of [-1,1]){block(x+s*(4+wing/2),0,front,wing,h*.78,1.1,C.teal);
      for(let i=0;i<3;i++)block(x+s*(7+i*5),0,front+1.6,.85,h*.87,.85,C.ivory);
      K.box(x+s*(4+wing/2),h*.62,front+.62,wing-.8,2,.08,C.glass,glow);}
    block(x,h-.8,z,w+.9,.8,d+1.8,C.bronze);
    if(kind==='assembly'){
      // Distinct concentric, stepped lantern, not a franchise building.
      K.cyl(x,h+1,z,20,25,2.4,C.ivory,{seg:12,...flat});K.cyl(x,h+4,z,14,20,4,C.stone,{seg:12,...flat});K.cyl(x,h+7,z,8,14,2.2,C.teal,{seg:12,...flat});
      for(let i=0;i<8;i++){const a=i*Math.PI/4;K.box(x+Math.cos(a)*14,h+3,z+Math.sin(a)*14,.7,2.1,.7,0xa8e5d8,glow);}
      // Public chamber benches with a central aisle.
      for(const s of [-1,1])for(let row=0;row<4;row++)block(x+s*10,.12,z-8+row*5,12,.85,1.7,C.bronze);
    }else{
      // Visible interior desk, shelves and a light strip; front is truly accessible.
      block(x,0,z-7,8,1.05,1.7,C.bronze);
      for(const s of [-1,1])block(x+s*(w/2-3),0,z-4,1,2.1,7,C.stone);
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
  const colonnadeFallback=ck.build({compact:true,cast:false});group.add(colonnadeFallback);
  // Furniture colliders exist even if the shared asset cannot load; compact
  // procedural bases make the same obstruction visible in fallback mode.
  for(const [id,x,z,y,w,h,d] of DISPLAYS){block(x,y,z,w,h,d,C.bronze);}
  block(118,.12,26,2.5,.45,3.8,0xb8b9a0); // furnished residence bed
  block(115,.12,24,1.2,1.25,1.4,C.teal); // locker
  // Public gardens and civic plaza. Trees are sparse, batched and away from routes.
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(25+i*16),z=96;
    block(x,0,z,5,.35,5,C.stone);K.cyl(x,2.1,z,.19,.24,3.6,0x665640,{seg:6,...flat});
    K.sph(x,4.3,z,4.4,4.4,4.4,C.leaf,flat);
  }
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
      for(let i=0;i<3;i++){const xx=x+s*(17+3*i),zz=z+13;block(xx,0,zz,1.1,.35,1.1,C.stone);K.cyl(xx,1.6,zz,.13,.19,2.6,0x6a5741,{seg:6,...flat});K.sph(xx,3.2,zz,2.5,2.5,2.5,C.leaf,flat);}
    }
    block(x,6.9,z-20,31,.55,27,C.bronze);block(x,0,z-27,7,1.05,1.1,C.bronze);
    block(...[p.pad[0],0,p.pad[1],20,.1,20,C.road,false]);K.tor(p.pad[0],.15,p.pad[1],8,.15,C.rim,{rx:Math.PI/2,seg:24,...glow});
  }
  // Waterfront held below terrain; shore station lies on the accessible hillside.
  K.cyl(315,-3,45,73,73,.15,0x396d85,{seg:32,...flat});
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const x=s*(195+r()*170),z=-130+r()*250,y=height(x,z);
    if(y<0)continue;K.cyl(x,y+2,z,.22,.3,4,0x67513b,{seg:6,...flat});K.sph(x,y+5,z,5,4,5,C.leaf,flat);
  }
  block(SITES.shore[0],height(...SITES.shore),SITES.shore[1]-3,3,1,1,C.teal);
  group.add(K.build({compact:true,cast:false,receive:true}));
  const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,24,12), new THREE.MeshBasicMaterial({color:0xa2d0d8,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-3;group.add(sky);privateMats.push(sky.material);
  function update(cam){if(cam)sky.position.copy(cam);}
  function light(env,lights,scene){
    lights.dir.set(.56,.81,-.2).normalize();lights.sun.color.set(0xffefd9);lights.sun.intensity=2.7;lights.hemi.color.set(0xc4e6f1);lights.hemi.groundColor.set(0x567450);lights.hemi.intensity=1.15;
    scene.fog.color.set(0xb9d6d8);scene.fog.density=.0007;scene.environmentIntensity=.48;return 1;
  }
  function dispose(){group.removeFromParent();group.traverse(o=>o.geometry?.dispose());for(const m of privateMats)m.dispose();}
  return {group,boxes,colonnadeFallback,update,light,dispose};
}
