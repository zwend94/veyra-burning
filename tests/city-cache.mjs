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
const {METRO_CELLS}=await import('../js/metro-plan.js'),{DISTRICTS}=await import('../js/districts.js');
assert.deepEqual(LEGACY_DISTRICT_CELLS,DISTRICTS.map(({id,cx,cz})=>({id,cx,cz})));
const legacyReservedKeys=[...DISTRICTS,{cx:-2,cz:2},{cx:-2,cz:3},...METRO_CELLS].map(({cx,cz})=>cx+','+cz).sort();
assert.deepEqual(CITY_RESERVED_CELLS.map(({cx,cz})=>cx+','+cz).sort(),legacyReservedKeys);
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
console.log('ok    seeded geometry/collision parity, bounded caches, mobile rebuild and unload');
