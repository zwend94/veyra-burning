// Halden Terrace visual gold-standard verification: 3-variant furniture/stalls, 3 tessellated pad decks,
// natural foliage, Orrery-Beacon, near-only facades + CC0 fittings, and valid registered GLB placements.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { imp } from './node-dom.mjs';

const { DISTRICTS, buildDistrict } = await imp('districts.js');
const { LOOKS } = await imp('looks.js');
const F = await imp('district-facades.js');
const W = await imp('wall-fittings.js');
const { HALDEN_GLB_PLACEMENTS } = await imp('halden-visuals.js');
const { createAssetLibrary } = await imp('asset-library.js');

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('assets/manifest.json', root), 'utf8'));
const manifestIds = new Set(manifest.assets.map(a => a.id));

// Native real asset acquisition with the project's vault loader. The browser
// delivers the same content; tests use the actual registered local GLBs.
const { updateHaldenVisuals, releaseHaldenVisuals } = await imp('halden-visuals.js');
const { assetResources } = await imp('asset-library.js');
const { V3, THREE } = await imp('core.js');
globalThis.location={href:'file:///veyra-test'};
const pl={x:0,y:0,z:0,group:new THREE.Group()};
const children=pl.group.children.length, before=assetResources();
for(const quality of [0,1,2])await updateHaldenVisuals(pl,0,quality,420,V3(114,1,20));
assert.equal(pl.group.children.length,children,'no GLB dressing below Ultra');
assert.equal(assetResources().leases,before.leases);
await updateHaldenVisuals(pl,0,3,420,V3(114,1,20));
const propGroup=pl.group.getObjectByName('Halden registered props');
assert.ok(propGroup?.children.length>0&&propGroup.children.length<=3,'real camera-near registered assets mount in bounded batches');
assert.ok(assetResources().leases>before.leases,'the mounted material owner leases remain active');
let disposed=0;propGroup.children.forEach(o=>o.geometry.addEventListener('dispose',()=>disposed++));
await updateHaldenVisuals(pl,50,3,420,V3(165,1,20));
assert.equal(pl.group.getObjectByName('Halden registered props'),propGroup,'51m retains existing group, within exit hysteresis');
await updateHaldenVisuals(pl,60,3,420,V3(176,1,20));
assert.equal(pl.group.getObjectByName('Halden registered props'),undefined,'past 56m unmounts the local props');
assert.equal(disposed,propGroup.children.length);
assert.equal(assetResources().leases,before.leases);
const pending=updateHaldenVisuals(pl,0,3,420,V3(20,1,114));
releaseHaldenVisuals();await pending;
assert.equal(pl.group.children.length,children,'cancelled late acquisition cannot resurrect stale props');
assert.equal(assetResources().leases,before.leases);
delete globalThis.location;
console.log('ok    Ultra camera-near registered GLBs, hysteresis, and resource cleanup');

const def = DISTRICTS.find(d => d.id === 'halden');
assert.ok(def, 'halden district exists');
const built = buildDistrict(def, { surfaceRoads: true });

// 1. Preserved pads, spots, NPCs, counters, portals, and colliders
const layout = {
  pads: built.pads,
  nodes: built.nodes,
  npcs: built.npcs,
  spots: built.spots,
  lamps: built.lamps,
  parked: built.parked,
  nativeCounters: built.nativeCounters,
  nativePortals: built.nativePortals,
  boxes: built.boxes,
  masses: built.masses,
  screens: built.screens,
};
assert.equal(
  createHash('sha256').update(JSON.stringify(layout)).digest('hex'),
  '9e97171d6e7ba98539afe755410f8508ce996ce44331771ec3465ef2bd196e81',
  'Halden colliders, routes, portals and First Watch anchors match main',
);
assert.equal(built.pads.length, 4, 'all 4 arrival pads preserved');
for (const key of ['watchSlip', 'cantinaOut', 'garage']) assert.ok(built.spots[key], `spot ${key} preserved`);
for (const npc of ['brannik', 'tamsin', 'fennimore', 'ressa-race', 'quill', 'sable', 'ledger', 'odessa']) {
  assert.ok(built.npcs.some(n => n.id === npc), `NPC ${npc} preserved`);
}
assert.ok(built.nativeCounters.length >= 20, 'market stall counters preserved');
assert.ok(built.boxes.length > 100, 'authoritative colliders preserved');

// The west gate's sign must be on the visible side of the slab. Raycast
// through actual built geometry from both approaches, rather than assuming
// a second rotated sign is visible through the solid gate support.
built.group.updateMatrixWorld(true);
for(const side of [-1,1]){
  const targetX=side<0?115.99:117, signY=8, signZ=-22;
  const origin=built.group.localToWorld(V3(targetX+side*.5,signY,signZ));
  const ray=new THREE.Raycaster(origin,V3(-side,0,0),0,1);
  const hit=ray.intersectObject(built.group,true)[0];
  assert.ok(hit?.object.material?.map && Math.abs(hit.object.position.x-targetX)<1e-5,
    'actual '+(side<0?'west':'east')+' gate sign is visible in front of the slab');
}

// 2. Meaningful business/destination/gameplay signs in LOOKS.halden
assert.ok(LOOKS.halden.signs.length >= 16, 'Halden has 16+ readable signs');
for (const [text] of LOOKS.halden.signs) {
  assert.ok(text.length >= 6 && !/placeholder|lorem|todo/i.test(text), `valid sign: ${text}`);
}

// 3. Near-only facades & CC0 wall fittings pass CAP and FIT at all tiers
assert.equal(F.hasFacades('halden'), true, 'Halden has near-only facade style');
assert.equal(W.hasFittings('halden'), true, 'Halden has CC0 wall fittings');
const library = createAssetLibrary({ root, fetcher: async url => new Response(await readFile(new URL(url.pathname, root))) });
await W.loadFittings(library.get);
for (const q of [0, 1, 2]) {
  const job = F.buildFacades('halden', built.masses, q);
  let r; do r = job.next(); while (!r.done);
  const v = r.value;
  assert.equal(v.left, 0, `tier ${q}: no buildings left plain`);
  assert.equal(v.over, 0, `tier ${q}: no fittings over budget`);
  assert.ok(v.tris - v.parts <= F.CAP[q], `tier ${q}: architecture ${v.tris - v.parts} <= ${F.CAP[q]}`);
  assert.ok(v.parts <= F.FIT[q], `tier ${q}: fittings ${v.parts} <= ${F.FIT[q]}`);
}

// 4. Registered GLB placements reference valid manifest IDs and stay clear of roads & pads
assert.ok(HALDEN_GLB_PLACEMENTS.length >= 10, 'Halden mounts registered GLB props');
const roads = [-72, -24, 24, 72];
for (const p of HALDEN_GLB_PLACEMENTS) {
  assert.ok(manifestIds.has(p.id), `registered manifest asset: ${p.id}`);
  const [x, , z] = p.at;
  for (const r of roads) {
    assert.ok(Math.abs(x - r) >= 7.5 || Math.abs(z - r) >= 7.5, `placement ${p.id} at (${x},${z}) clears road`);
  }
  assert.ok(Math.abs(x) <= 116 && Math.abs(z) <= 116, `placement ${p.id} inside deck`);
}

console.log('ok    halden visuals');

const { PAD_FAMILY, buildDeckGeometry } = await imp('halden-kit.js');
assert.equal(PAD_FAMILY.length,4);
assert.deepEqual(PAD_FAMILY,['civic','service','transit','service']);
for(const kind of new Set(PAD_FAMILY)){
  const buckets=buildDeckGeometry(kind), triangles=[];
  assert.ok(buckets.length>=5,kind+' has meaningful deck tint partitions');
  let area=0;
  for(const {tone,geo} of buckets){
    assert.ok(Number.isInteger(tone)); const {position}=geo.attributes;
    for(let i=0;i<position.count;i+=3){
      const tri=Array.from({length:3},(_,j)=>[position.getX(i+j),position.getZ(i+j)]);
      const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      area+=Math.abs(cross(...tri))/2; triangles.push({tri,minX:Math.min(...tri.map(v=>v[0])),maxX:Math.max(...tri.map(v=>v[0])),minZ:Math.min(...tri.map(v=>v[1])),maxZ:Math.max(...tri.map(v=>v[1]))});
    }
  }
  assert.ok(Math.abs(area-1024)<.004,kind+' projects exactly 32x32 m without overlays');
  // Interior points at an offset that avoids tessellation boundaries must
  // have one and only one covering triangle, including across painted marks.
  for(let x=-15.937;x<16;x+=.319)for(let z=-15.973;z<16;z+=.293){
    let hits=0;
    for(const {tri:t,minX,maxX,minZ,maxZ} of triangles){
      if(x<minX||x>maxX||z<minZ||z>maxZ)continue;
      const sides=t.map((a,i)=>{const b=t[(i+1)%3];return(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);});
      if(sides.every(v=>v>1e-8)||sides.every(v=>v < -1e-8))hits++;
    }
    assert.equal(hits,1,kind+' single projected surface at '+x+','+z);
  }
}
console.log('ok    halden distinct, nonoverlapping deck families');

const tree = built.group.getObjectByName('Halden organic tree batch');
assert.ok(tree?.isMesh,'all Halden street trees share one static mesh');
const {position:tp,normal:tn,color:tc}=tree.geometry.attributes, ix=tree.geometry.index;
assert.ok(tp.count>1000 && tn.count===tp.count && tc.count===tp.count);
const colors=new Set(), soft=[];
for(let i=0;i<tp.count;i++)colors.add([tc.getX(i),tc.getY(i),tc.getZ(i)].map(v=>v.toFixed(2)).join(','));
assert.ok(colors.size>=30,'authored bark/leaf colors preserved across the shared mesh');
const at=i=>ix?ix.getX(i):i;
for(let i=0;i<(ix?.count??tp.count);i+=3){
  const ids=[at(i),at(i+1),at(i+2)];const a=ids.map(j=>[tp.getX(j),tp.getY(j),tp.getZ(j)]);
  const u=a[1].map((v,k)=>v-a[0][k]),v=a[2].map((q,k)=>q-a[0][k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);
  if(len<1e-8)continue;
  if(Math.abs((n[0]*tn.getX(ids[0])+n[1]*tn.getY(ids[0])+n[2]*tn.getZ(ids[0]))/len)<.94)soft.push(i);
}
assert.ok(soft.length>100,'source crown-facing leaf normals survive, not flattened polygon normals');
console.log('ok    packed organic tree colours and canopy normals');
