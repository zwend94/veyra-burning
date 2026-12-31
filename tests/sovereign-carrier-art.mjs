import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {THREE,G,V3}=await imp('core.js');
const {SOVEREIGN_ART,buildSovereignWitness}=await imp('sovereign-carrier-art.js');
const {capitalDefinition}=await imp('capital-catalog.js');
const {addProvider,groundAt,solid,moveBody}=await imp('world.js');
assert.equal(capitalDefinition(SOVEREIGN_ART.id),null,'design remains dormant');
assert.deepEqual(SOVEREIGN_ART.bays.map(b=>b.tier),['corvette','frigate','cruiser','carrier','dreadnought']);
const target=new THREE.Box3(), tri=new THREE.Triangle();
const hubVoid=new THREE.Box3(V3(-80,-32,-140),V3(80,85,65));
const apertures=SOVEREIGN_ART.bays.map(b=>new THREE.Box3(
 V3(b.side<0?-1000:b.x-24,b.y-b.height/2+.1,b.z-b.opening/2+.1),
 V3(b.side<0?b.x+24:1000,b.y+b.height/2-.1,b.z+b.opening/2-.1)));
let previous=0, envelope;
for(let q=0;q<4;q++){
 const m=buildSovereignWitness(q);
 const forbidden=[hubVoid,...apertures];
 for(const b of m.shellBoxes){
   target.set(V3(b.x0,b.y0,b.z0),V3(b.x1,b.y1,b.z1));
   assert.ok(!forbidden.some(t=>target.intersectsBox(t)),'shell collision in clear hub/bay');
 }
 m.shell.traverse(o=>{
   const p=o.geometry?.attributes.position;if(!p)return;
   for(let i=0;i<(o.geometry.index?.count??p.count);i+=3){
     for(const [j,v] of [tri.a,tri.b,tri.c].entries())v.fromBufferAttribute(p,o.geometry.index?o.geometry.index.getX(i+j):i+j);
     assert.ok(!forbidden.some(t=>t.intersectsTriangle(tri)),'drawn shell intersects clear hub/bay');
   }
 });
 const host=new THREE.Group();host.add(m.group);
 let draws=0,triangles=0,released=0;const buffers=new Set();
 m.group.traverse(o=>{
   if(!o.geometry)return;draws++;o.geometry.addEventListener("dispose",()=>released++);triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   for(const a of [...Object.values(o.geometry.attributes),o.geometry.index].filter(Boolean))buffers.add(a.array.buffer);
 });
 const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0);
 assert.ok(draws<=6&&bytes<8*1048576&&triangles<60000,'bounded native geometry');
 assert.ok(triangles>previous,'quality-dependent geometric detail');previous=triangles;
 const bounds=new THREE.Box3().setFromObject(m.group);
 const dims=bounds.getSize(V3()).toArray().map(n=>+n.toFixed(2));
 assert.ok(Math.abs(dims[2]-SOVEREIGN_ART.length)<SOVEREIGN_ART.length*.08,'class length');
 if(envelope)assert.deepEqual(dims,envelope);else envelope=dims;
 G.zone='sovereign-witness';
 const remove=addProvider(G.zone,(_x,_z,_r,out)=>out.push(...m.boxes));
 try{
  for(const p of m.dock.pads)assert.equal(groundAt(p[0],p[1]+2,p[2]),p[1]);
  for(let z=68;z<325;z+=4)assert.equal(solid(0,13,z,6,6).length,0,'hub approach');
  if(q===0){
   const body={p:V3(...m.dock.pads[0]),v:V3(),w:.36,h:1.8,ground:true};
   const go=(x,z)=>{for(let i=0;i<9000;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.18)return;body.v.set(5*dx/d,-.2,5*dz/d);moveBody(body,Math.min(.05,d/5));assert.ok(Math.abs(body.p.y)<.6);}assert.fail('blocked hub path');};
   for(const s of ['briefCapitalHangar','briefCapitalNav','briefCapitalBunk']){
    const [x,,z]=m.dock.spots[s];go(0,z);go(x,z);go(0,z);
   }
   go(0,45);
  }
 } finally {remove();m.dispose();m.dispose();}
 assert.equal(released,draws,"all meshes released exactly once");assert.equal(m.group.parent,null);
 assert.equal(solid(0,6,-1450,1).length,0);
 console.log('Sovereign dormant quality',q,JSON.stringify({draws,triangles,bytes,dims,boxes:m.boxes.length}));
}
console.log('PASS dormant native Sovereign shell and compact physical hub; no active vessel claim');
