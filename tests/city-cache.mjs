// Real seeded city descriptor and cache regression, no renderer required.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const noop = () => {};
const ctx = new Proxy({}, { get: (t,k) => k in t ? t[k] : k === 'measureText' ? () => ({ width:10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop:noop }) : k === 'getImageData' ? () => ({ data:new Uint8ClampedArray(4) }) : noop, set: (t,k,v) => (t[k]=v,true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) };
const C = await import('../js/city.js');
const { G,V3,THREE } = await import('../js/core.js');
const { registerOrbit } = await import('../js/universe.js');
registerOrbit({zone:'space'}); registerOrbit({zone:'kharuun-orbit'});
const lights={sun:{color:new THREE.Color()},hemi:{color:new THREE.Color(),groundColor:new THREE.Color()}};
Object.assign(G,{time:0, mode:'fly', quality:0});
for (const zone of ['space','kharuun-orbit']) {
  G.zone=zone; C.updateSky(lights,V3(30,800,70),0,9999);
  assert.equal(C.env.night.value,1);
  assert.equal(lights.sun.intensity,3.2,zone+' must use orbital lighting at mobile quality');
  assert.equal(lights.hemi.intensity,.75);
}
G.zone='city'; C.env.t=0; C.updateSky(lights,V3(30,800,70),0,1700);
assert.equal(C.env.night.value,0,'atmospheric lighting restored on return');

// The current procedural exclusion must remain explicit even before the
// first approved relocation. No newly targeted cell is cleared by this refactor.
const {CITY_RESERVED_CELLS,LEGACY_DISTRICT_CELLS,cityCellReserved}=await import('../js/city-reservations.js');
const {METRO_CELLS}=await import('../js/metro-plan.js'),{LEGACY_DISTRICTS:DISTRICTS}=await import('../js/districts.js');
const {ALL_COMPACT_PARCELS}=await import('../js/connected-worlds-plan.js');
assert.deepEqual(LEGACY_DISTRICT_CELLS,DISTRICTS.map(({id,cx,cz})=>({id,cx,cz})));
const legacyReservedKeys=[...DISTRICTS,{cx:-2,cz:2},{cx:-2,cz:3},...METRO_CELLS].map(({cx,cz})=>cx+','+cz).sort();
assert.deepEqual(CITY_RESERVED_CELLS.map(({cx,cz})=>cx+','+cz).sort(),[...legacyReservedKeys,...Object.values(ALL_COMPACT_PARCELS).map(r=>r.cell.join(','))].sort());
assert.equal(new Set(legacyReservedKeys).size,17);
for(const {cx,cz} of CITY_RESERVED_CELLS){
 assert.ok(cityCellReserved(cx,cz));const c=C.chunk(cx,cz,true);assert.deepEqual([c.i.length,c.boxes.length,c.ads.length,c.d.length,c.h.length],[0,0,0,0,0]);
}
assert.ok(!cityCellReserved(-7,-5)&&C.chunk(-7,-5,false).boxes.length>0,'proposed Halden cell remains untouched until surveyed approval');
const hex = c => createHash('sha256').update(JSON.stringify(c)).digest('hex');
const locations = [[-4,4],[-3,4],[-2,3],[-2,4],[0,0],[13,-19],[25,14],[-35,-12]];
const serial = c => ({ i:c.i,boxes:c.boxes,ads:c.ads,d:c.d,h:c.h });
const hashes = locations.map(([x,z]) => hex(serial(C.chunk(x,z,true))));
const expected = [
  'a22155584ab48dcdc6e87d4c369d3079a639bf21e76c3b59b5f2711db157cd9a',
  'b41db9a1d8dc32f95b905930ca30dc572d8a3cc9643480fc9ae277ac2464b71d',
  'a22155584ab48dcdc6e87d4c369d3079a639bf21e76c3b59b5f2711db157cd9a',
  '5a2dfc47e7efb256d28e48eb2470d186469fb126e907f88d1a5fa42b4d883bc2',
  'a22155584ab48dcdc6e87d4c369d3079a639bf21e76c3b59b5f2711db157cd9a',
  '3893d67f81db05326d011b2b97d046ba3ae6c9dfd82fa9379c44cdf161a9c9c4',
  '8777ea6b59bb1d426162baccbd9db56acb2e35286529ba73f05f1cb4266ba49b',
  '313c490db63bbff8b824c03371cbc18dd5cc216e2f7aa1769b20b9a9cbaac5de',
];
assert.deepEqual(hashes, expected, 'base, collision, facade, ad and hologram data match the original generator');
for (const [x,z] of locations) {
  const base = C.chunk(x,z), full = C.chunk(x,z,true);
  assert.equal(base.d.length,0);
  assert.deepEqual(base, {...full,d:[]});
}
if (process.argv.includes('--profile')) {
  globalThis.gc?.(); const before = process.memoryUsage().heapUsed; let detailRows = 0, baseRows=0;
  for (let x=-24;x<24;x++) for (let z=-24;z<24;z++) {
    const c=C.chunk(x,z,false); detailRows += c.d.length; baseRows += c.i.length;
  }
  globalThis.gc?.(); const after=process.memoryUsage().heapUsed;
  console.log(JSON.stringify({hashes,detailRows,baseRows,heapDeltaMB:+((after-before)/1048576).toFixed(2),cache:C.cityCacheStats?.()})); 
}

for (let x=-24;x<24;x++) for (let z=-24;z<24;z++) C.chunk(x,z);
assert.equal(C.cityCacheStats().base, C.cityCacheStats().baseLimit);
for (let x=50;x<120;x++) C.chunk(x,50,true);
assert.equal(C.cityCacheStats().detail,C.cityCacheStats().detailLimit);
assert.deepEqual(locations.map(([x,z])=>hex(serial(C.chunk(x,z,true)))),expected,'evicted cells regenerate exactly');
C.releaseCityChunks(); assert.equal(C.cityCacheStats().base,0); assert.equal(C.cityCacheStats().detail,0);
G.quality=0; C.streamCity(V3(1000,100,1200),true);
assert.equal(C.cityCacheStats().detail,0,'mobile rebuild never retains facade detail');
assert.ok(C.cityCacheStats().base>0);
C.releaseCityChunks(); G.quality=2; C.streamCity(V3(1000,100,1200),true);
assert.ok(C.cityCacheStats().detail>0 && C.cityCacheStats().detail<=C.cityCacheStats().detailLimit);
C.releaseCityChunks(); assert.equal(C.cityCacheStats().base,0);
// A mobile or restored desktop traffic batch must submit only occupied model
// slots. Leave collision, simulation and vehicle conversion slot IDs unchanged.
const models = [...new Set(C.traffic.map(c => c.m))];
for (const [quality,limit] of [[0,600],[2,1500],[0,600]]) {
  G.quality=quality; C.updateTraffic(V3(-243,-848,1302),1/30);
  assert.equal(models.reduce((n,m)=>n+m.L.count,0),limit);
  for(const m of models) {
    assert.equal(m.L.count,m.E.count);
    assert.ok(m.L.count<=m.n);
  }
  assert.ok(C.traffic.slice(0,limit).every(c=>c.k<c.m.L.count));
  assert.ok(C.traffic.slice(limit).every(c=>c.k>=c.m.L.count));
}

// Three.js serializes Object3D.userData when cloning. A template's Kit metadata
// must never duplicate complete geometry into every live joint; actual shared
// geometry, independent transforms and local animation still work.
const { makePerson, LOOKS, animatePerson } = await import('../js/people.js');
const rig = makePerson(LOOKS.rebel), other = makePerson(LOOKS.rebel);
for (const [name,j] of Object.entries(rig.userData.j)) {
  assert.equal(j.userData.lit,undefined,name+' must not contain serialized lit mesh');
  assert.equal(j.userData.glow,undefined,name+' must not contain serialized glow mesh');
  assert.notEqual(j,other.userData.j[name]);
  for (const [i,mesh] of j.children.entries()) {
    if(mesh.isMesh) {
      assert.equal(mesh.geometry,other.userData.j[name].children[i].geometry);
      assert.equal(mesh.material,other.userData.j[name].children[i].material);
    }
  }
}
assert.doesNotThrow(()=>animatePerson(rig,{speed:1,talk:true},1/30));
// Underground named-actor shadow proxy preserves the exact currently posed
// triangle positions, and the existing color draw geometry remains untouched.
const { syncRigShadow, clearRigShadow } = await import('../js/rig-shadow.js');
const named=makePerson(LOOKS.rebel), originals=[];
named.traverse(m=>{if(m.isMesh&&m.castShadow)originals.push(m);});
assert.ok(originals.length>=13);
const colors=originals.map(m=>m.geometry);
named.position.set(-243,-848,1302);named.rotation.y=1.3;
const expectedShadow=()=>{
  named.updateWorldMatrix(true,true);
  const inv=new THREE.Matrix4().copy(named.matrixWorld).invert(),out=[];
  for(const m of originals) {
    let show=true;for(let a=m;a!==named;a=a.parent)if(!a.visible){show=false;break;}
    if(!show)continue;
    const tr=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),v=V3(),a=m.geometry.attributes.position;
    for(let i=0;i<a.count;i++)out.push(...v.fromBufferAttribute(a,i).applyMatrix4(tr).toArray());
  }
  return Float32Array.from(out);
};
let proxy;
for(let i=0;i<7;i++){
  animatePerson(named,{talk:i%2===0,stagger:i>2},1/30);
  if(i>=5)originals[0].visible=i===6; // dynamic visibility must preserve exact active triangles
  const expected=expectedShadow();syncRigShadow(named);
  const found=named.children.find(o=>o.name==='namedRigShadow');
  assert.ok(found?.castShadow && !found.material.colorWrite && !found.material.depthWrite);
  if(proxy)assert.equal(found,proxy,'same bounded proxy across animation frames');proxy=found;
  assert.equal(proxy.geometry.drawRange.count,expected.length/3);
  const indices=proxy.geometry.index.array,positions=proxy.geometry.attributes.position.array,expanded=new Float32Array(expected.length);
  for(let k=0;k<expected.length/3;k++)expanded.set(positions.subarray(indices[k]*3,indices[k]*3+3),k*3);
  assert.deepEqual(expanded,expected,'indexed shadow retains every original triangle in its exact order');
  assert.ok(indices.byteLength+positions.byteLength<originals.reduce((n,m)=>n+m.geometry.attributes.position.array.byteLength,0),'compact indexed storage is smaller than all expanded source triangles');
  assert.ok(originals.every((m,k)=>m.geometry===colors[k]&&!m.castShadow));
}
const { sweepGpu }=await import('../js/gpu.js');
const shadowScene=new THREE.Scene(), shadowCam=new THREE.PerspectiveCamera();
shadowScene.add(named);shadowCam.position.copy(named.position);shadowScene.updateMatrixWorld(true);shadowCam.updateMatrixWorld(true);
sweepGpu(shadowScene,shadowCam,.3);
let disposed=0;proxy.geometry.addEventListener('dispose',()=>disposed++);
clearRigShadow(named);assert.equal(disposed,1);assert.equal(proxy.parent,null);
sweepGpu(shadowScene,shadowCam,.3);sweepGpu(shadowScene,shadowCam,.3);sweepGpu(shadowScene,shadowCam,.3);
assert.equal(disposed,1,'retired private shadow geometry forgotten by global GPU sweep');
assert.ok(originals.every(m=>m.castShadow),'original casts restored upon release');
syncRigShadow(named);clearRigShadow(named);

if (process.argv.includes('--profile')) {
  globalThis.gc?.();const before=process.memoryUsage();
  const rigs=Array.from({length:100},()=>makePerson(LOOKS.rebel));
  globalThis.gc?.();const after=process.memoryUsage();
  console.log(JSON.stringify({rigs:rigs.length,rigHeapDeltaMB:+((after.heapUsed-before.heapUsed)/1048576).toFixed(2),rigBufferDeltaMB:+((after.arrayBuffers-before.arrayBuffers)/1048576).toFixed(2)}));
}
console.log('ok    seeded geometry/collision parity, bounded caches, mobile rebuild/unload, traffic slots and shared rig geometry');

// Immutable batches use full-attribute exact indexing, preserving triangle
// order and every rendered position/color/normal/surface tag. Non-static Kit
// callers keep the original non-indexed format.
const {Kit,mats}=await import('../js/core.js');
const stat=new Kit();
for(let i=0;i<90;i++){
  stat.box(i*2,2,0,1,3,1,0x775588,{flat:true,surf:2});
  stat.box(i*2,4,0,.5,.5,.5,0x44bbcc,{glow:2});
}
const original=stat.build({compact:true}),packed=stat.build({compact:true,staticBuffers:true});
const expanded=(g,n)=>{
  const a=g.getAttribute(n),idx=g.index?.array,count=idx?.length??a.count;
  const out=new a.array.constructor(count*a.itemSize);
  for(let i=0;i<count;i++)for(let j=0;j<a.itemSize;j++)out[i*a.itemSize+j]=a.array[(idx?idx[i]:i)*a.itemSize+j];
  return out;
};
for(const key of ['lit','glow']){
  const a=original.userData[key].geometry,b=packed.userData[key].geometry;
  assert.equal(a.index,null);
  assert.ok(b.index,'large static '+key+' must use exact indices');
  assert.equal(b.index.count,a.attributes.position.count,'triangle count unchanged');
  for(const n of Object.keys(a.attributes)){
    if(key==='glow'&&n==='normal'){assert.equal(b.getAttribute(n),undefined);continue;}
    assert.equal(b.getAttribute(n).normalized,a.getAttribute(n).normalized);
    assert.deepEqual(expanded(b,n),expanded(a,n),'expanded '+key+' '+n+' exactly unchanged');
  }
  a.computeBoundingBox();b.computeBoundingBox();assert.deepEqual(b.boundingBox,a.boundingBox);
  const bytes=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength??0);
  assert.ok(bytes(b)<bytes(a),'retained bytes actually reduced');
}
const custom=stat.build({staticBuffers:true,glow:mats.lit});
assert.ok(custom.userData.glow.geometry.getAttribute('normal'),'lit or custom glow retains normals');
console.log('ok    static indexed geometry exact expanded bytes and triangle counts; unlit normal omission only');

// Adaptive rendering must respond to real elapsed time even when the physics
// clock is capped at 50ms/frame. Preserve the default preset and resolution
// ladder, and never drop quality during the animated title or a cinematic.
const {newFrameBudget,observeFrameBudget}=await import('../js/frame-budget.js');
let governor=newFrameBudget();
for(let i=0;i<900;i++)assert.equal(observeFrameBudget(governor,1/60,{eligible:true,playing:true,quality:2,scale:1}),null);
let scale=1,quality=2,actions=[];governor=newFrameBudget();
for(let i=0;i<20;i++){
  const next=observeFrameBudget(governor,2,{eligible:true,playing:true,quality,scale});
  if(next){actions.push({wall:governor.wall,...next});scale=next.scale;quality=next.quality??quality;}
}
assert.ok(actions[0].wall<=8&&actions[0].scale===.5,'severe actual pressure enters emergency resolution promptly');
const moderate=newFrameBudget();let moderateAction=null;
for(let i=0;i<360&&!moderateAction;i++)moderateAction=observeFrameBudget(moderate,1/30,{eligible:true,playing:true,quality:2,scale:1});
assert.equal(moderateAction?.scale,.86,'moderate slow-down keeps the existing gradual ladder');
// Low's finishing pass is the first thing to go, once, at full resolution; the title screen never drops it.
const lowFinish=newFrameBudget();let first=null;
for(let i=0;i<360&&!first;i++)first=observeFrameBudget(lowFinish,1/30,{eligible:true,playing:true,quality:0,finish:true,scale:1});
assert.deepEqual(first,{finish:false,scale:1});
const lowSevere=newFrameBudget();first=null;
for(let i=0;i<20&&!first;i++)first=observeFrameBudget(lowSevere,1,{eligible:true,playing:true,quality:0,finish:true,scale:1});
assert.deepEqual(first,{finish:false,scale:.5});
const lowTitle=newFrameBudget();
for(let i=0;i<40;i++)assert.equal(observeFrameBudget(lowTitle,1,{eligible:true,playing:false,quality:0,finish:true,scale:1})?.finish,undefined);
assert.ok(actions.some(x=>x.scale===.4));assert.ok(actions.some(x=>x.quality===1&&x.scale===.5));
assert.ok(actions.every(x=>x.scale>=.4));assert.ok(governor.downgrades<=2);
governor=newFrameBudget();scale=1;
for(let i=0;i<40;i++){
  const next=observeFrameBudget(governor,1,{eligible:true,playing:false,quality:2,scale});
  if(next){assert.equal(next.quality,undefined);scale=next.scale;}
}
assert.equal(scale,.4);
for(let i=0;i<10;i++)assert.equal(observeFrameBudget(governor,2,{eligible:false,playing:true,quality:2,scale}),null);
assert.equal(governor.slow,0);assert.equal(governor.severe,0);assert.equal(observeFrameBudget(governor,2,{eligible:true,playing:true,quality:2,scale}),null);
for(let i=0;i<60*55;i++){const r=observeFrameBudget(governor,1/60,{eligible:true,playing:true,quality:0,scale});if(r){assert.equal(r.quality,undefined);scale=r.scale;}}
assert.equal(scale,1,'sustained healthy performance recovers full resolution without changing preset');
console.log('ok    elapsed-time adaptive resolution, severe emergency and recovery, no preset change on title or cinematic');

// A title-camera cell differs from the player spawn cell. Completing the
// actual title view synchronously during boot must leave no partial stream
// that later commits while a user is interacting with the menu.
const oldQuality=G.quality;G.quality=0;
C.releaseCityChunks();C.streamCity(V3(160,60,160),true);
C.streamCity(V3(-10,92,394));assert.equal(C.cityStreamPending(),true);
C.streamCity(V3(-10,92,394),true);assert.equal(C.cityStreamPending(),false);
C.releaseCityChunks();G.quality=oldQuality;
console.log('ok    actual title-camera stream completes before the menu');

const {awaitInitialGpuFrame,seedMeasuredGpuFrame}=await import('../js/frame-budget.js');
let wall=0,polls=0,deleted=0,flushed=0;
const gl={SYNC_GPU_COMMANDS_COMPLETE:1,ALREADY_SIGNALED:2,CONDITION_SATISFIED:3,WAIT_FAILED:4,
  fenceSync:()=>({}),flush:()=>flushed++,clientWaitSync:()=>++polls===4?3:5,deleteSync:()=>deleted++};
const observed=await awaitInitialGpuFrame(gl,{now:()=>wall,sleep:async ms=>{wall+=ms;}});
assert.equal(observed,48);assert.equal(flushed,1);assert.equal(deleted,1);
wall=0;gl.clientWaitSync=()=>5;
assert.equal(await awaitInitialGpuFrame(gl,{timeoutMs:48,now:()=>wall,sleep:async ms=>{wall+=ms;}}),48);
assert.equal(deleted,2,'even an unresponsive driver releases the fence');
const seeded=newFrameBudget();seedMeasuredGpuFrame(seeded,50);assert.equal(seeded.fps,60);
seedMeasuredGpuFrame(seeded,3900);assert.equal(seeded.severe,3.5);
assert.equal(observeFrameBudget(seeded,.1,{eligible:true,playing:false,quality:2,scale:1})?.scale,.5);
// Instance buffers follow the view: identical contents after a release and return, and none kept for an unloaded city.
{
  const { roots } = await import('../js/world.js'), at = V3(-700, 0, 900);
  const drawn = () => { const h = createHash('sha256'); let n = 0; roots.city.traverse(o => { if (o.name !== 'skyline') return; n += o.count; h.update(new Uint8Array(o.instanceMatrix.array.slice(0, o.count * 16).buffer)).update(new Uint8Array(o.instanceColor.array.slice(0, o.count * 3).buffer)); }); return { n, sha: h.digest('hex') }; };
  const view = q => { G.quality = q; C.streamCity(at, true); return { ...drawn(), bytes: C.cityInstanceBytes() }; };
  const low = view(0), ultra = view(3); C.releaseCityChunks();
  assert.ok(low.n > 1000 && ultra.n > low.n, 'the city is drawn at both ends of the quality range');
  assert.equal(drawn().n, 0); assert.ok(C.cityInstanceBytes() < 64 * 1024, 'an unloaded city keeps no instance buffers');
  assert.deepEqual([view(0).sha, view(3).sha, view(0).sha], [low.sha, ultra.sha, low.sha], 'the same view returns exactly, whatever came before');
  assert.ok(low.bytes < 1.6 * 1024 * 1024, `Low holds only what it draws, was 3.3 MiB (${low.bytes})`);
  console.log(`city instances: Low ${low.n} in ${(low.bytes / 1048576).toFixed(2)} MiB, Ultra ${ultra.n} in ${(ultra.bytes / 1048576).toFixed(2)} MiB`);
}
console.log('ok    initial GPU readiness fence is bounded and seeds only actual severe live adaptation');
