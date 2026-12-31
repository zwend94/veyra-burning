import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {THREE,G,V3,scratchKits}=await imp('core.js');
const {SOVEREIGN_ART}=await imp('sovereign-carrier-art.js');
const {buildCapital}=await imp('capitals.js');
const {builderName,hullProbe}=await imp('capital-hulls.js');
const {releaseMesh}=await imp('hull-stream.js');
const {captainHelmLayout,captainHelmPose}=await imp('capital-viewport.js');
const {propRows,createCapitalInterior}=await imp('capital-interior.js');
const {linkNodes}=await imp('crowd.js');
const {addProvider,groundAt,solid,moveBody}=await imp('world.js');
assert.deepEqual(SOVEREIGN_ART.bays.map(b=>b.tier),['corvette','frigate','cruiser','carrier','dreadnought']);
const target=new THREE.Box3(), tri=new THREE.Triangle();
const apertures=SOVEREIGN_ART.bays.map(b=>new THREE.Box3(
 V3(b.side<0?-1000:b.x-24,b.y-b.height/2+.1,b.z-b.opening/2+.1),
 V3(b.side<0?b.x+24:1000,b.y+b.height/2-.1,b.z+b.opening/2-.1)));
const roomBoxes=dock=>dock.areas.map(a=>new THREE.Box3(
 V3(a.x0+.25,a.y0+.25,a.z0+.25),V3(a.x1-.25,a.y1-.25,a.z1-.25)));
let previous=0,envelope;
for(let q=0;q<4;q++){
 let seen=0;
 hullProbe.exterior=(ship,dock)=>{
  const forbidden=[...roomBoxes(dock),...apertures];
  for(const kit of [ship.F,ship.A]){
   const add=kit.add.bind(kit);
   kit.add=(...args)=>{
    add(...args);
    const p=(args[8]?.glow?kit.g:kit.l).at(-1).p;
    for(let i=0;i<p.length;i+=9){
     tri.a.fromArray(p,i);tri.b.fromArray(p,i+3);tri.c.fromArray(p,i+6);
     assert.ok(!forbidden.some(t=>t.intersectsTriangle(tri)),'drawn exterior intersects occupied deck/bay gap');
     seen++;
    }
   };
  }
 };
 let m;
 try{m=scratchKits(()=>buildCapital(builderName(SOVEREIGN_ART.id),q));}finally{hullProbe.exterior=null;}
 assert.ok(seen>1000,'exact factory exterior was probed');
 assert.deepEqual(m.dock.rooms.map(r=>r.kind),SOVEREIGN_ART.deck.rooms);
 const forbidden=[...roomBoxes(m.dock),...apertures];
 for(const b of m.boxes.slice(m.dock.hullFrom)){
  target.set(V3(b.x0,b.y0,b.z0),V3(b.x1,b.y1,b.z1));
  assert.ok(!forbidden.some(t=>target.intersectsBox(t)),'exterior collider overlaps occupied deck/bay gap');
 }
 const group=new THREE.Group(),host=new THREE.Group();
 group.add(m.fore,m.aft);host.add(group);
 let draws=0,triangles=0,released=0;const buffers=new Set();
 group.traverse(o=>{
  if(!o.geometry)return;draws++;o.geometry.addEventListener('dispose',()=>released++);
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  for(const a of [...Object.values(o.geometry.attributes),o.geometry.index].filter(Boolean))buffers.add(a.array.buffer);
 });
 const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0);
 assert.ok(draws<=4&&bytes<8*1048576&&triangles<90000,'existing native hull geometry limits');
 assert.ok(triangles>previous,'quality-dependent geometric detail');previous=triangles;
 const dims=new THREE.Box3().setFromObject(group).getSize(V3()).toArray().map(n=>+n.toFixed(2));
 assert.ok(Math.abs(dims[2]-SOVEREIGN_ART.length)<SOVEREIGN_ART.length*.08,'class length');
 if(envelope)assert.deepEqual(dims,envelope);else envelope=dims;
 const berth={id:SOVEREIGN_ART.id,cap:{dock:m.dock,pos:V3(),name:'Sovereign',group},pl:{spots:Object.fromEntries(Object.entries(m.dock.spots).map(([k,p])=>[k,V3(...p)]))},palette:m.palette};
 const helm=captainHelmLayout(berth),pose=captainHelmPose(berth),bridge=m.dock.rooms.find(r=>r.kind==='bridge');
 assert.ok(helm&&pose&&helm.glass.z>=bridge.z0&&helm.glass.z<bridge.z1);
 assert.equal(bridge.half,32);assert.equal(bridge.h,16);
 const rows=propRows(berth);
 assert.ok(rows.some(p=>p.id==='station-helm'),'physical captain helm asset');
 const props=rows.filter(p=>p.solid).map(p=>({x0:p.x-p.solid[0],x1:p.x+p.solid[0],y0:p.y,y1:p.y+p.solid[1],z0:p.z-p.solid[2],z1:p.z+p.solid[2],foot:true}));
 const boxes=[...m.boxes,...helm.boxes];
 berth.cap.boxes=boxes;
 let fit,leased=0,returned=0;
 if(q===0){
  fit=createCapitalInterior({berth,quality:()=>q,acquire:async()=>{
    leased++;const scene=new THREE.Group();
    const geo=new THREE.BoxGeometry(1,1,1),mat=new THREE.MeshStandardMaterial();
    scene.add(new THREE.Mesh(geo,mat));
    return {scene,release(){returned++;geo.dispose();mat.dispose();}};
  }});
  await fit.ready;
  for(const sec of fit.sections){
   const r=sec.room;
   fit.update(V3((r.x0+r.x1)/2,2,(r.z0+r.z1)/2));
   assert.ok(sec.built&&sec.group.visible&&sec.meshes.length,'streamed native interior '+r.id);
  }
  // The tier-specific plan must retain all existing navigation nodes and all
  // actual service positions free of special fit-out props.
  for(const p of fit.rows.filter(p=>p.solid)){
   const clear=(x,z)=>Math.abs(x-p.x)>p.solid[0]+.45||Math.abs(z-p.z)>p.solid[2]+.45;
   for(const n of m.dock.nodes)assert.ok(clear(n[0],n[1]),p.id+' blocks native node');
   for(const [key,v] of Object.entries(berth.pl.spots))if(key.startsWith('briefCapital'))assert.ok(clear(v.x,v.z),p.id+' blocks '+key);
  }
  const nodes=m.dock.nodes.map(([x,z])=>[x,0,z]);
  const links=linkNodes(nodes,boxes,90);
  const closest=(x,z)=>nodes.reduce((best,n,i)=>Math.hypot(n[0]-x,n[2]-z)<Math.hypot(nodes[best][0]-x,nodes[best][2]-z)?i:best,0);
  const first=closest(m.dock.pads[0][0],m.dock.pads[0][2]),seenNodes=new Set([first]),queue=[first];
  while(queue.length)for(const i of links[queue.shift()])if(!seenNodes.has(i)){seenNodes.add(i);queue.push(i);}
  for(const [key,v] of Object.entries(berth.pl.spots))if(key.startsWith('briefCapital')&&key!=='briefCapitalHelm')assert.ok(seenNodes.has(closest(v.x,v.z)),key+' unreachable in native crowd graph');
 }else boxes.push(...props);
 G.zone='sovereign-physical';
 const remove=addProvider(G.zone,(_x,_z,_r,out)=>out.push(...boxes));
 try{
  for(const p of m.dock.pads)assert.equal(groundAt(p[0],p[1]+2,p[2]),p[1]);
  for(let z=68;z<325;z+=4)assert.equal(solid(0,13,z,6,6).length,0,'hub approach');
  if(q===0){
   const body={p:V3(...m.dock.pads[0]),v:V3(),w:.36,h:1.8,ground:true};
   const go=(x,z)=>{for(let i=0;i<12000;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.18)return;body.v.set(5*dx/d,-.2,5*dz/d);moveBody(body,Math.min(.05,d/5));assert.ok(Math.abs(body.p.y)<.6);}assert.fail('blocked deck path to '+[x,z]+' from '+body.p.toArray());};
   for(const s of ['briefCapitalHangar','briefCapitalShuttle','briefCapitalOps','briefCapitalEngineering','briefCapitalMedbay','briefCapitalBunk','briefCapitalNav']){
    const [x,,z]=m.dock.spots[s];go(0,z);go(x,z);go(0,z);
   }
   go(pose.approach.x,pose.approach.z);
   go(0,45);
  }
 }finally{remove();if(fit){fit.update(V3(900,200,900));assert.ok(fit.sections.every(s=>!s.group.visible));fit.dispose();fit.dispose();assert.equal(leased,returned);assert.equal(fit.group.parent,null);}releaseMesh(group);}
 assert.equal(released,draws,'all native geometry released');assert.equal(group.parent,null);
 assert.equal(solid(0,6,-1450,1).length,0);
 console.log('Sovereign native quality',q,JSON.stringify({draws,triangles,bytes,dims,boxes:m.boxes.length,rooms:m.dock.rooms.length,checkedExteriorTriangles:seen}));
}
console.log('PASS native Sovereign factory: physical six-room command deck, captain helm approach, bay clearance and lifecycle');
