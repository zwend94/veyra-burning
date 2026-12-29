// Native factory backing attribution, not a browser heap or FPS measurement.
// Compare exact uninterned factory output in a separate process; no forced GC.
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const baseline=process.argv.includes('--baseline');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(${baseline}&&s==='./figure-buffer-pool.js'&&c.parentURL?.endsWith('/js/ships.js'))return {url:'data:text/javascript,'+encodeURIComponent('export const createFigureBufferPool=()=>({intern:g=>g})'),shortCircuit:true};return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>ctx,style:{}})},matchMedia:()=>({matches:false}),addEventListener:noop});
const {G,THREE,V3}=await import('../js/core.js');
const {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const {buildShip,buildCar,updateVehicleVisual,VEH,PAINT}=await import('../js/ships.js');
const {TIER_FLIGHT}=await import('../js/vehicle-tiers.js');
const {makeVehicle,removeVehicle,resetAircraftForSpawn}=await import('../js/player.js');
const {zoneRoot}=await import('../js/world.js');
const raw=a=>Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);
function measure(objects){
  const geos=new Set(),seen=new Set(),exact=new Set(),hash=createHash('sha256');let bytes=0,duplicates=0,triangles=0;
  for(const object of objects)for(const m of [object.userData.lit,object.userData.glow]){
    const g=m.geometry;if(geos.has(g))continue;geos.add(g);
    triangles+=(g.index?.count??g.attributes.position.count)/3;
    for(const [name,a] of [...Object.entries(g.attributes),...(g.index?[['index',g.index]]:[])]){
      hash.update(name).update(raw(a));
      if(seen.has(a.array.buffer))continue;
      seen.add(a.array.buffer);const n=a.array.buffer.byteLength;bytes+=n;
      const id=name+':'+n+':'+createHash('sha256').update(raw(a)).digest('hex');
      if(exact.has(id))duplicates+=n;else exact.add(id);
    }
  }
  return {geometries:geos.size,bytes,duplicates,triangles,hash:hash.digest('hex')};
}
const objects=[];
G.api={interact:()=>({remove:noop}),save:noop};
const parked=DISTRICTS.flatMap(d=>buildDistrict(d,{surfaceRoads:true}).parked);
for(const p of parked)objects.push(buildShip(p.type,{paint:Math.abs(Math.round(p.x*7))%PAINT.length,quality:G.quality}));
const city=measure(objects);
const types=['kestrel','stiletto','mule','heron','skycar','wasp',...Object.keys(TIER_FLIGHT)];
for(const type of types)objects.push(buildShip(type,{paint:0,quality:G.quality}));
const previews=measure(objects);
// Bounded stress, not a claim that a typical player visits every preview.
for(const type of types)for(let q=0;q<3;q++)for(let paint=0;paint<PAINT.length;paint++)objects.push(buildShip(type,{paint,quality:q}));
for(let model=0;model<5;model++)for(let q=0;q<3;q++)objects.push(buildCar(model,0x123456,{quality:q}));
const catalogue=measure(objects);
const candidate=buildShip('skycar',{paint:0,quality:2}),other=buildShip('skycar',{paint:1,quality:2});
const first=candidate.userData.lit.geometry,second=other.userData.lit.geometry;
assert.notEqual(first,second);assert.notEqual(first.attributes.position,second.attributes.position);
assert.deepEqual(first.attributes.position.array,second.attributes.position.array);
assert.notDeepEqual(first.attributes.color.array,second.attributes.color.array);
if(!baseline)assert.equal(first.attributes.position.array,second.attributes.position.array);
const ray=new THREE.Raycaster(V3(0,100,0),V3(0,-1,0));
candidate.updateMatrixWorld(true);other.updateMatrixWorld(true);
const hitDistances=group=>ray.intersectObject(group,true).map(h=>h.distance);
assert.deepEqual(hitDistances(candidate),hitDistances(other));
const original=first.attributes.position.array.slice();
let disposeCount=0;first.addEventListener('dispose',()=>disposeCount++);
first.dispose();assert.equal(disposeCount,1);assert.deepEqual(second.attributes.position.array,original);
const selected=candidate.userData.lit,rootBefore=candidate.parent;
assert.equal(updateVehicleVisual(candidate,'skycar',{paint:0},null,0),true);
assert.equal(candidate.userData.lit,selected);assert.equal(candidate.parent,rootBefore);
assert.equal(updateVehicleVisual(candidate,'skycar',{paint:0},null,2),true);
assert.equal(candidate.userData.lit.geometry,first);
// Exercise actual runtime mount/quality/teardown helpers on repeated zone
// cycles; this is native lifecycle evidence, not an ordinary browser journey.
for(const zone of ['city','space','kharuun','elyndra','habes','chandra']){
  for(let cycle=0;cycle<4;cycle++){
    const root=zoneRoot(zone),count=root.children.length,existing=G.vehicles.length;
    const v=makeVehicle('skycar',zone,V3(0,4,0),0);
    assert.equal(v.group.parent,root);assert.equal(G.vehicles.length,existing+1);
    assert.equal(v.inner.userData.lit.geometry,first);
    assert.equal(updateVehicleVisual(v.inner,v.type,v.visualLook,v.car,0),true);
    assert.equal(updateVehicleVisual(v.inner,v.type,v.visualLook,v.car,2),true);
    assert.equal(v.inner.userData.lit.geometry,first);
    if(cycle%2===0)removeVehicle(v);else resetAircraftForSpawn();
    assert.equal(v.group.parent,null);assert.equal(root.children.length,count);assert.equal(G.vehicles.length,existing);
  }
}
assert.deepEqual(measure(objects),catalogue,'actual repeated mount/teardown leaves factory backing unchanged');
// Custom LRU disposal must not invalidate a different cache entry sharing its
// immutable backing. Observe original disposal events, not a mocked cleanup.
const evicted=buildShip('skycar',{colors:[0x663377,0x444455,0x888899],quality:2});
const evictedGeo=evicted.userData.lit.geometry;let evictions=0;
evictedGeo.addEventListener('dispose',()=>evictions++);
for(let i=0;i<20;i++)buildShip('skycar',{colors:[0x123400+i,0x444455,0x888899],quality:2});
assert.equal(evictions,1);assert.notEqual(evictedGeo,second);assert.deepEqual(second.attributes.position.array,original);
const result={city,previews,catalogue,ray:hitDistances(other)};
console.log('Native vehicle backing '+JSON.stringify(result));
if(!baseline){
  const control=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--baseline'],{encoding:'utf8'});
  assert.equal(control.status,0,control.stdout+'\n'+control.stderr);
  const line=control.stdout.split('\n').find(v=>v.startsWith('Native vehicle backing '));
  assert.ok(line);const originalResult=JSON.parse(line.slice('Native vehicle backing '.length));
  for(const name of ['city','previews','catalogue']){
    const before=originalResult[name],after=result[name];
    for(const k of ['hash','triangles','geometries'])assert.equal(before[k],after[k],name+' '+k);
    assert.equal(before.bytes-after.bytes,before.duplicates,name+' exact duplicates released');
    assert.equal(after.duplicates,0,name+' no duplicate backing remains');
  }
  assert.deepEqual(originalResult.ray,result.ray);
  assert.ok(originalResult.catalogue.bytes-catalogue.bytes>=20_000_000,'bounded catalogue stress saves at least 20 MB exact CPU native backing');
}
console.log('PASS bit-identical factory output, independent disposal, live quality swaps, actual mount/teardown helpers and bounded custom eviction');
