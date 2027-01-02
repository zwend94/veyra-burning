// Exact deterministic attribution of the boot-time city named figure buffers.
// Narrowly exercise original live scene builders, not approximated geometry.
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const baseline=process.argv.includes('--baseline');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(${baseline}&&s==='./figure-buffer-pool.js')return {url:'data:text/javascript,'+encodeURIComponent('export const createFigureBufferPool=()=>({intern:g=>g,entries:()=>0})'),shortCircuit:true};return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=noop;
const {G,THREE,V3}=await import('../js/core.js'),{roots}=await import('../js/world.js'),{DISTRICTS,buildDistrict}=await import('../js/districts.js'),{addNamed}=await import('../js/crowd.js');
const {makePerson,LOOKS,animatePerson,disposeHeroBlade}=await import('../js/people.js');
const {buildAloft}=await import('../js/aloft.js'),{buildSilt}=await import('../js/silt.js'),{buildDeeps}=await import('../js/deeps.js'),{buildDeepLevels}=await import('../js/deeplevels.js'),{buildInteriors}=await import('../js/interiors.js'),{buildFootings}=await import('../js/footings.js');
G.api={interact:()=>({remove:noop}),save:noop};G.flags={};
for(const d of DISTRICTS){
 const b=buildDistrict(d,{surfaceRoads:true}),pl={id:d.id,zone:'city',x:(d.cx+.5)*320,y:d.y,z:(d.cz+.5)*320,folk:d.folk,seed:11,...b};
 roots.city.add(b.group);G.places.push(pl);addNamed(pl);
}
for(const fn of [buildAloft,buildSilt,buildDeeps,buildDeepLevels,buildInteriors,buildFootings]){
 let rs=fn();if(!Array.isArray(rs))rs=[rs];G.places.push(...rs);
}
const raw=a=>Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);
function stats(objects){
 const seen=new Set(),geos=new Set(),hash=createHash('sha256'),exact=new Set();let total=0,saved=0,tri=0;
 for(const root of objects)root.traverse(o=>{
  if(!o.geometry||geos.has(o.geometry))return;geos.add(o.geometry);
  tri+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  for(const [name,a] of [...Object.entries(o.geometry.attributes),...(o.geometry.index?[['index',o.geometry.index]]:[])]){
   hash.update(name).update(raw(a)); // every complete vertex attribute, independent of interning
   if(!a.array||seen.has(a.array.buffer))continue;seen.add(a.array.buffer);
   const n=a.array.buffer.byteLength;total+=n;
   const key=name+':'+n+':'+createHash('sha256').update(raw(a)).digest('hex');
   if(exact.has(key))saved+=n;else exact.add(key);
  }
 });
 return {bytes:total,uniqueGeo:geos.size,duplicateBytes:saved,triangles:tri,sha:hash.digest('hex')};
}
const native=Object.values(G.npcs),named=stats(native.map(n=>n.group)),city=stats([roots.city]);
console.log('Native boot named actor corpus',JSON.stringify({names:Object.keys(G.npcs),named,city}));

// The original f99daca fixture pinned uncompressed city hash 496528669b35c3ef52e1bb40f7239cb12d73d864e583a1b75592fb7eed402078.
// Merged #285 deliberately packs static color/normal attributes. Preserve the
// original named actor hash/counts, independently build the same current city
// with only figure interning disabled in a separate process, and require the
// exact same packed vertex bytes/order and geometry/triangle counts. This is
// not a replacement acceptance threshold; it isolates the two optimizations.
assert.equal(native.length,48);
assert.equal(named.uniqueGeo,726);assert.equal(named.triangles,151299);
assert.equal(named.sha,'679c8817e9e30076b6dcbbfee0371ff9acdac3e70dbe232d8bb1fa565ad67f08');
// Foundry haul paint adds 58 surveyed quads to the existing batch (+116 triangles, +5,568 bytes); named actors are unchanged.
// Odessa's bay dressing left the district hull for js/odessa-workshop.js, which builds it near the player:
// exactly the old placeholders (1,012 triangles, 45,284 bytes in both modes); named actors are unchanged.
// #650 intentionally adds authored wall, market goods and regional surface detail.
// Both independent interning-off/on measurements of the same exact combined
// runtime (89cdce2362b0204a8a4616c2896f6aec92bef918) found +71,948 city
// triangles and +4,475,302 retained geometry bytes, with named actors unchanged.
// Pin the independently measured new complete city corpus, not a looser limit.
// Halden Terrace visual overhaul adds 3-variant furniture/stalls, tessellated pads,
// native organic foliage with preserved canopy normals, overhead spans,
// disjoint colored pad surfaces and the Orrery-Beacon while retaining the
// original layout RNG (+37,464 triangles, +1,242,416 packed bytes).
// Both interning-on/off runs agree on the exact 1,168,933-triangle corpus
// and all 48 named actors remain byte-identical. This pins the new authored
// geometry, not a relaxed ceiling or substitution of a failed budget run.
// #679/#690 (029cfc61) relocates existing Anchorage antenna and dome
// geometries from the control tower's playable roof, with two matching
// colliders. Independent full scene builds on 5a86631e and 029cfc61, both
// interning-on/off, identified Anchorage as the only changed one of 35
// native city places; all other geometry and layout hashes were identical.
// Anchorage retains its 8 geometries and 24,076 triangles, but its packed
// backing drops exactly 44 bytes (1,076,980 -> 1,076,936) because the moved
// vertices have a different indexing equivalence. The overall corpus retains
// 1,006 geometries and 1,168,933 triangles, with exactly the original
// 8,980,020-byte interning saving. This is geometry attribution, not a budget
// relaxation; tower-navigation.mjs independently verifies roof clearance.
const anchorage=G.places.find(p=>p.id==='anchorage');
assert.ok(anchorage?.group);
assert.deepEqual(stats([anchorage.group]),{bytes:1076936,uniqueGeo:8,duplicateBytes:0,triangles:24076,sha:'c75c22ba9097e48a6a292d4318a9228fc43352f28529af560e7e3c7e15dff139'});
const anchorageLayout={pads:anchorage.pads,nodes:anchorage.nodes,npcs:anchorage.npcs,spots:anchorage.spots,lamps:anchorage.lamps,parked:anchorage.parked,nativeCounters:anchorage.nativeCounters,nativePortals:anchorage.nativePortals,boxes:anchorage.boxes,masses:anchorage.masses,screens:anchorage.screens,links:anchorage.links};
assert.equal(createHash('sha256').update(JSON.stringify(anchorageLayout)).digest('hex'),'197eedde7155d13671ee53802d73bd254dde1c1ce6565644594cf51b293b74bc','only surveyed new roof fittings change Anchorage layout');
assert.deepEqual(anchorage.boxes.filter(b=>b.y0===71.6),[
 {x0:-1126.85,y0:71.6,z0:-1222.85,x1:-1125.95,y1:83.3,z1:-1221.95},
 {x0:-1115.6,y0:71.6,z0:-1211.6,x1:-1111.2,y1:75.6,z1:-1207.2}
],'both relocated physical roof fittings retain their exact collision boxes');
// Broken Compass exterior: independently rebuilt all twelve districts with only
// the new Halden facade disabled. Other districts and all exact layout hashes
// match, while Halden adds 568 authored triangles and 29,928 packed bytes,
// without adding batches. Independent real boot interning-on/off both give
// 1,169,501 triangles, 1006 geometries and exact original 8,980,020-byte saving.
// No actor, collision, archive or performance assertion is weakened.
const authoredCityTriangles=71948+37464+568,authoredCityBytes=4475302+1242416-44+29928;
assert.equal(city.uniqueGeo,1006);assert.equal(city.triangles,1060417+116-1012+authoredCityTriangles);
assert.equal(city.sha,'b13781259bb4647b7f6bc1624a3242b970e7db47068520cf379f3ae858d5b0e0');
if(baseline){
 assert.equal(named.bytes,16340292);assert.equal(city.bytes,64223004+5568-45284+authoredCityBytes);
}else{
 assert.equal(named.bytes,7360272,'48 real named actors retain 8,980,020 fewer exact backing bytes');
 assert.equal(named.duplicateBytes,0,'all exact duplicate source actor backing arrays shared');
 assert.equal(city.bytes,55242984+5568-45284+authoredCityBytes,'exact updated packed native city root buffer contents, 8,980,020 fewer retained bytes');
 const control=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--baseline'],{encoding:'utf8'});
 assert.equal(control.status,0,control.stdout+'\n'+control.stderr);
 const line=control.stdout.split('\n').find(v=>v.startsWith('Native boot named actor corpus '));
 assert.ok(line,'independent uninterned packed city evidence');
 const original=JSON.parse(line.slice('Native boot named actor corpus '.length));
 for(const [before,after] of [[original.named,named],[original.city,city]]){
   assert.equal(before.sha,after.sha);assert.equal(before.triangles,after.triangles);assert.equal(before.uniqueGeo,after.uniqueGeo);
   assert.equal(before.bytes-after.bytes,8980020);
 }
}

// Different outfits retain independent geometry/attribute/material ownership;
// only exact immutable arrays share. The visible hip cloth is always cloned
// before writing, no matter which source template was interned.
const a=makePerson({...LOOKS.hero,coat:0xa63f27,blade:true}),b=makePerson({...LOOKS.hero,coat:0x2b6e73,blade:true});
const head=g=>g.userData.j.head.children[0].geometry,hips=g=>g.userData.j.hips.children[0].geometry;
assert.notEqual(head(a),head(b));assert.notEqual(head(a).attributes.position,head(b).attributes.position);
if(!baseline)assert.equal(head(a).attributes.position.array,head(b).attributes.position.array);
assert.notEqual(hips(a).attributes.position.array,hips(b).attributes.position.array);assert.notEqual(hips(a).attributes.normal.array,hips(b).attributes.normal.array);
const frozen=hips(b).attributes.position.array.slice(),norm=hips(b).attributes.normal.array.slice(),joints=a.userData.j;
for(let i=0;i<8;i++)animatePerson(a,{speed:5,air:i>2},.07);
assert.equal(a.userData.j,joints);assert.deepEqual(hips(b).attributes.position.array,frozen);assert.deepEqual(hips(b).attributes.normal.array,norm);
const prior=head(b).attributes.position.array.slice();let disposed=0;head(a).addEventListener('dispose',()=>disposed++);
head(a).dispose();assert.equal(disposed,1);assert.deepEqual(head(b).attributes.position.array,prior);
for(const g of [a,b]){disposeHeroBlade(g);hips(g).dispose();}

if(!baseline){
 const {createFigureBufferPool}=await import('../js/figure-buffer-pool.js');
 const geom=values=>new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(values,3));
 const pool=createFigureBufferPool(1),x=geom([0,-0,1]),y=geom([0,-0,1]),z=geom([0,0,1]),w=geom([0,0,1]);
 pool.intern(x);pool.intern(y);pool.intern(z);pool.intern(w);
 assert.notEqual(x.attributes.position,y.attributes.position);
 assert.equal(x.attributes.position.array,y.attributes.position.array);
 assert.notEqual(x.attributes.position.array,z.attributes.position.array,'signed zero preserved');
 assert.notEqual(z.attributes.position.array,w.attributes.position.array,'capacity exhaustion falls back to exact original ownership');
 assert.equal(pool.entries(),1);
}
console.log('PASS original boot named identity, complete scene bytes, writable cloth isolation, per-geometry disposal and bounded exact interning');


// Lossless archive on the actual complete persistent city corpus, with the
// independent pre-existing figure hash, collider and triangle expectations
// above unchanged. Test native allocation, not a claim of physical heap.
if(!baseline&&typeof ArrayBuffer.prototype.transfer==='function'){
 const {createStaticDormancy}=await import('../js/static-buffers.js');
 const groups=G.places.filter(p=>p.zone==='city'&&p.group).map(p=>p.group);
 const collision=JSON.stringify(G.places.map(p=>[p.id,p.boxes,p.nodes,p.links]));
 let offworld=true,id=0;const callbacks=new Map(),seen=new Set();
 const archive=createStaticDormancy({canSuspend:()=>offworld,releaseGpu:g=>{assert(!seen.has(g),'one GPU disposal per archived geometry');seen.add(g);g.dispose();},schedule:f=>(callbacks.set(++id,f),id),cancel:id=>callbacks.delete(id)});
 for(let lap=0;lap<2;lap++){
  offworld=true;seen.clear();archive.suspend(groups,roots.city);
  for(let count=0;callbacks.size&&count<50000;count++){const [k,f]=callbacks.entries().next().value;callbacks.delete(k);f();}
  assert.equal(callbacks.size,0,'the real city archive finishes in bounded work');
  const measured=archive.stats(),saving=measured.originalBytes-measured.archiveBytes;
  assert(saving>=20*1048576,'at least 20 MiB actual static backing returned, not a loosened budget');
  assert.equal(JSON.stringify(G.places.map(p=>[p.id,p.boxes,p.nodes,p.links])),collision,'colliders and navigation stay resident exactly');
  offworld=false;
  if(lap===0)archive.resume();else{
    const preparing=archive.resumeAsync();
    for(let count=0;callbacks.size&&count<50000;count++){const [k,f]=callbacks.entries().next().value;callbacks.delete(k);f();}
    assert.equal(callbacks.size,0);assert.equal(await preparing,true);
  }
  assert.equal(archive.stats().originalBytes,0);
  assert.deepEqual(stats([roots.city]),city,'complete restored city byte hash, triangles and geometry count are unchanged');
  assert.deepEqual(stats(native.map(n=>n.group)),named,'named figures are untouched');
  console.log('Native city dormancy '+JSON.stringify({...measured,saving,restoreMs:archive.stats().restoreMs,restorePeakTaskMs:archive.stats().restorePeakTaskMs}));
 }
}
