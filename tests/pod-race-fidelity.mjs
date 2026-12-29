// Native model checks for all original race choices and quality levels.
// Existing race state, gate/pace/reward and ordinary browser test remain intact.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {THREE,G}=await import('../js/core.js');
const {RACERS}=await import('../js/pod-race.js');
const {buildRaceCraft}=await import('../js/pod-race-scene.js');
const hashes=new Set(),stats={};
for(const r of RACERS){
 const levels=[0,1,2].map(q=>{
  G.quality=q;const group=buildRaceCraft(r),geos=new Set(),h=createHash('sha256');
  let triangles=0;const b=new THREE.Box3().setFromObject(group);
  group.traverse(o=>{if(o.isMesh){const g=o.geometry,a=g.attributes.position.array;assert.ok(a.every(Number.isFinite));h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));geos.add(g);triangles+=(g.index?.count||g.attributes.position.count)/3;}});
  const hash=h.digest('hex');assert.ok(!hashes.has(hash),r.id+' independent art geometry');hashes.add(hash);
  assert.ok(geos.size<=2,r.id+' bounded geometry batches');assert.ok(triangles<=3000,r.id+' conservative per-model slice of unchanged whole race 80000 triangle cap');
  // Never grow the pod beyond the old approximate 0.55 * race width plus
  // the original side shell 0.65 radius / visual nose extent.
  const half=r.width*.55+.68;
  assert.ok(Math.max(Math.abs(b.min.x),Math.abs(b.max.x))<=half+.02,r.id+' lateral envelope');
  assert.ok(b.min.z>=-r.nose*1.46-.06&&b.max.z<=3,r.id+' longitudinal envelope');
  const rival=group.clone(true),other=new Set();rival.traverse(o=>{if(o.geometry)other.add(o.geometry);});
  assert.deepEqual(other,geos,'rival shares actual geometry, not serialized data');
  assert.notEqual(rival,group);assert.notEqual(rival.position,group.position);
  for(const g of geos)g.dispose();
  return {triangles,draws:geos.size,hash:hash.slice(0,12)};
 });
 assert.ok(levels[0].triangles<levels[1].triangles&&levels[1].triangles<levels[2].triangles,r.id+' actual q geometry');
 stats[r.id]=levels;
}
console.log('15 genuine race craft variants, existing bounds, 2 batches and shared rival buffers',JSON.stringify(stats));
