// Named Halden rigs: one guarded opaque body batch, restored exactly on release,
// with the existing joint animator and gear/shadow paths left untouched.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)
}`));
const noop=()=>{}, ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
const element=()=>({style:{},children:[],appendChild:noop,addEventListener:noop,setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop},getContext:()=>ctx});
globalThis.document={createElement:element,getElementById:element,body:element(),head:element(),addEventListener:noop};
globalThis.window=globalThis;globalThis.addEventListener=noop;globalThis.removeEventListener=noop;
globalThis.matchMedia=()=>({matches:false,addEventListener:noop});globalThis.innerWidth=1280;globalThis.innerHeight=720;

const {G,THREE,V3}=await import('../js/core.js');
const {makePerson,animatePerson,LOOKS,figureMat}=await import('../js/people.js');
const {syncNamedCivilian,clearNamedCivilian}=await import('../js/rig-batch.js');
const {syncRigShadow,clearRigShadow}=await import('../js/rig-shadow.js');
const {sweepGpu}=await import('../js/gpu.js');

const shadowOf=g=>{
  syncRigShadow(g);
  const proxy=g.children.find(m=>m.name==='namedRigShadow'), geo=proxy.geometry, count=geo.drawRange.count;
  return [...geo.index.array.slice(0,count)].map(i=>[0,1,2].map(k=>geo.attributes.position.array[i*3+k].toFixed(4)).join());
};
const casters=g=>{let n=0;g.traverseVisible(m=>{if(m.isMesh&&m.castShadow)n++;});return n;};

G.zone='city'; G.flags={}; G.mode='foot';
const visibleMeshes=g=>{const a=[];g.traverseVisible(m=>{if(m.isMesh)a.push(m)});return a};
// These are the exact procedural cosmetics assigned by createHaldenSanctuary;
// the actual browser witness also checks the live named actor instances.
const named=[...['odessa','quill','brannik','ledger'].map(id=>[id,LOOKS[id]||LOOKS.rebel]),
  ['halden-listener-neret',{...LOOKS.ilse,coat:0x53685f,coat2:0xb7c3b7,hair:0x776d58,skin:0xa77759}],
  ['halden-listener-sivi',{...LOOKS.wenna,coat:0x456e73,coat2:0xc7ab73,skin:0x9fb4b3}]];
for(const [id,look] of named){
  const g=makePerson(look);
  g.position.set((Math.random()-.5)*3,0,(Math.random()-.5)*3);
  const before=visibleMeshes(g), bodyBefore=before.filter(m=>m.material===figureMat);
  assert.equal(bodyBefore.length,13,id+' has the named rigid body hierarchy');
  const gearBefore=before.filter(m=>m.material!==figureMat);
  const release=syncNamedCivilian(g);
  assert.ok(release,id+' creates a reversible body batch');
  assert.equal(syncNamedCivilian(g),release,id+' is not duplicated');
  const after=visibleMeshes(g),bodyAfter=after.filter(m=>m.material===figureMat);
  assert.equal(bodyAfter.length,1,id+' renders opaque body in one submission');
  assert.equal(bodyAfter[0].isSkinnedMesh,true,id+' batch is skinned');
  const gearAfter=after.filter(m=>m.material!==figureMat);
  assert.deepEqual(gearAfter,gearBefore,id+' gear is unchanged');

  g.updateMatrixWorld(true);
  for(const pose of [{talk:true},{speed:2},{speed:6}]){
    for(let i=0;i<30;i++)animatePerson(g,pose,1/60);
    g.updateMatrixWorld(true);
    const mesh=bodyAfter[0], position=mesh.geometry.attributes.position;
    mesh.skeleton.update();
    for(let i=0;i<position.count;i++){
      const part=mesh.skeleton.bones[mesh.geometry.attributes.skinIndex.getX(i)].parent;
      const expected=V3().fromBufferAttribute(position,i).applyMatrix4(part.matrixWorld);
      const local=V3().fromBufferAttribute(position,i); mesh.applyBoneTransform(i,local);
      assert.ok(mesh.boundingSphere.containsPoint(local),id+' stays inside its culling bound');
      assert.ok(local.applyMatrix4(mesh.matrixWorld).distanceTo(expected)<1e-4,id+' follows its animated joint');
    }
  }

  // Shadow proxy made with the batch active must match the unbatched shadow.
  const batched=shadowOf(g);
  assert.equal(casters(g),1,id+' casts only through the shadow proxy');
  clearRigShadow(g);clearNamedCivilian(g);
  assert.deepEqual(batched,shadowOf(g),id+' batched and unbatched shadows match');
  // Proxy first, batch second: the next sync must stop the batch casting.
  syncNamedCivilian(g);
  assert.deepEqual(shadowOf(g),batched,id+' keeps its shadow when batched later');
  assert.equal(casters(g),1,id+' does not double-cast');
  clearRigShadow(g);
  assert.ok(g.children.find(m=>m.userData.colorBatch).castShadow,id+' batch casts without a proxy');

  clearNamedCivilian(g);clearNamedCivilian(g);
  assert.equal(visibleMeshes(g).filter(m=>m.material===figureMat).length,13,id+' restores every body mesh');
  g.removeFromParent();
}

const unsupported=new THREE.Group();
assert.equal(syncNamedCivilian(unsupported),null,'unknown rig falls back');
for(const key of ['cloth','figure']){
  const g=makePerson({...LOOKS.ilse});const before=visibleMeshes(g);g.userData[key]={};
  assert.equal(syncNamedCivilian(g),null,'non-rigid '+key+' path stays unbatched');
  assert.deepEqual(visibleMeshes(g),before,'ineligible original body stays visible');
  delete g.userData[key];g.removeFromParent();
}
// The real global visibility sweep tracks visible geometry even if it is
// permanently detached by its owner. Release must also retire its tracking
// record, otherwise a later sweep emits a second dispose event.
{
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,1000),rig=makePerson({...LOOKS.ilse});
  scene.add(rig);cam.position.set(0,1.5,5);cam.lookAt(0,1,0);cam.updateMatrixWorld(true);
  assert.ok(syncNamedCivilian(rig));scene.updateMatrixWorld(true);
  const body=rig.children.find(q=>q.userData.colorBatch),geometry=body.geometry;
  let disposed=0;geometry.addEventListener('dispose',()=>disposed++);
  sweepGpu(scene,cam,1); // register this actual visible, owned body buffer
  clearNamedCivilian(rig);clearNamedCivilian(rig);
  assert.equal(disposed,1,'owner disposes its detached body exactly once');assert.equal(body.parent,null);
  for(let i=0;i<4;i++)sweepGpu(scene,cam,1);
  assert.equal(disposed,1,'subsequent actual global GPU sweeps never dispose permanently retired geometry again');
  assert.equal(visibleMeshes(rig).filter(m=>m.material===figureMat).length,13,'original rigid body restored after tracked cleanup');
  scene.remove(rig);
}
console.log('PASS Halden named rigs: 13-to-1 guarded body batching, repeat-safe activation, gear preserved, once-only tracked GPU cleanup');


// Actual standard armed Dominion guard kits (including the scaled shield
// trooper body) keep every originally posed shadow triangle and color mesh.
function originalShadowTriangles(g) {
  g.updateWorldMatrix(true, true);
  const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(), m4=new THREE.Matrix4(), p=V3(), vertices=[];
  g.traverseVisible(m=>{
    if(!m.isMesh||!m.castShadow)return;
    assert.equal(m.geometry.index,null,'original rigid guard shadow is nonindexed');
    m4.multiplyMatrices(inv,m.matrixWorld);
    const a=m.geometry.attributes.position;
    for(let i=0;i<a.count;i++)vertices.push(...p.fromBufferAttribute(a,i).applyMatrix4(m4).toArray().map(Math.fround));
  });
  return vertices;
}
for(const [id,look] of [['trooper',{...LOOKS.trooper,gun:true}],['bulwark',{...LOOKS.trooper,height:1.98,build:1.2,gun:true}]]){
  const g=makePerson(look);
  g.position.set(7,3,-11);g.rotation.y=.7;
  for(const pose of [{speed:0},{speed:2},{speed:0,aim:1},{speed:0,dead:1}]){
    for(let i=0;i<20;i++)animatePerson(g,pose,1/60);
    const before=visibleMeshes(g), castBefore=before.map(m=>m.castShadow), expected=originalShadowTriangles(g);
    assert.ok(casters(g)>2,id+' retains ordinary articulated guard shadows before batching');
    syncRigShadow(g);
    const proxies=g.children.filter(m=>m.name==='namedRigShadow');
    assert.equal(proxies.length,1,id+' uses only one exact shadow proxy');
    assert.equal(casters(g),1,id+' casts once through original posed geometry');
    assert.deepEqual(visibleMeshes(g).filter(m=>m!==proxies[0]),before,id+' original color and weapon meshes are identical');
    const geo=proxies[0].geometry, pos=geo.attributes.position.array, indices=geo.index.array;
    const actual=[];
    for(let i=0;i<geo.drawRange.count;i++){const k=indices[i]*3;actual.push(pos[k],pos[k+1],pos[k+2]);}
    assert.deepEqual(actual,expected,id+' shadow triangle order and coordinates match the exact animated source');
    syncRigShadow(g);assert.equal(g.children.filter(m=>m.name==='namedRigShadow').length,1,id+' repeat sync does not duplicate a proxy');
    clearRigShadow(g);clearRigShadow(g);
    assert.deepEqual(visibleMeshes(g),before,id+' release restores the original render graph');
    assert.deepEqual(before.map(m=>m.castShadow),castBefore,id+' restores all original cast flags');
  }
}
console.log('PASS Anchorage guard shadow kits: exact original posed triangles, same color and weapon meshes, repeat-safe cleanup');
