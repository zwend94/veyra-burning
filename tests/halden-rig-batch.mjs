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

const shadowOf=g=>{
  syncRigShadow(g);
  const proxy=g.children.find(m=>m.name==='namedRigShadow'), geo=proxy.geometry, count=geo.drawRange.count;
  return [...geo.index.array.slice(0,count)].map(i=>[0,1,2].map(k=>geo.attributes.position.array[i*3+k].toFixed(4)).join());
};
const casters=g=>{let n=0;g.traverseVisible(m=>{if(m.isMesh&&m.castShadow)n++;});return n;};

G.zone='city'; G.flags={}; G.mode='foot';
const visibleMeshes=g=>{const a=[];g.traverseVisible(m=>{if(m.isMesh)a.push(m)});return a};
for(const id of ['odessa','quill','brannik','ledger']){
  const g=makePerson(LOOKS[id]||LOOKS.rebel);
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
console.log('PASS Halden named rigs: 13-to-1 guarded body batching, repeat-safe activation, gear preserved, once-only cleanup');
