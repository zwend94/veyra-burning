// Placed models: every spot is clear of the built town, prompts and roads, the
// real loader mounts them, collision arrives with them and leaving releases all.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });
const { createAssetLibrary } = await import('../js/asset-library.js');
const { placeAssets, placedBoxes, restHeight, footprint } = await import('../js/asset-places.js');
const { KHARUUN_PLACES, REACH_PLACES, FRONTIER_PLACES, GREEN_PLACES } = await import('../js/khdressing.js');
const { buildScene } = await import('../js/khscene.js');
const { buildReach } = await import('../js/khreach-geometry.js');
const { height, roadDist, SITES } = await import('../js/khland.js');
const { FRONTIER }=await import('../js/khfrontier-data.js');
const {GREEN}=await import('../js/khgreen-data.js');
const { REACH_SITES, REACH_TRAIL } = await import('../js/khreach-data.js');
const { ROVER_HOME } = await import('../js/khrover.js');
const { THREE, G, V3 } = await import('../js/core.js');
const { moveBody, setFloor, addProvider } = await import('../js/world.js');

const root = new URL('../', import.meta.url);
const read = async url => {
  const f = await readFile(new URL(url.pathname.slice(1), root));
  return { ok: true, json: async () => JSON.parse(f.toString()), arrayBuffer: async () => f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength) };
};
const library = createAssetLibrary({ fetcher: read, root: new URL('https://fixture.invalid/'), budget: { bytes: 8 * 1024 * 1024, triangles: 150000 } });
const manifest = await library.listing();

const {buildFrontier}=await import('../js/khfrontier-geometry.js');
const built = [...buildScene().boxes, ...buildReach().boxes, ...buildFrontier().boxes];
const prompts = [[SITES.warden.x, SITES.warden.z, 3.3], [19, -24.4, 3.3], [4, 19.3, 3.3], [22, -24, 3.3], [SITES.spawn.x, SITES.spawn.z, 4],
  [ROVER_HOME.pos[0], ROVER_HOME.pos[2], 4], [SITES.pad.x, SITES.pad.z, 11], ...Object.values(REACH_SITES).map(q => [q.x, q.z, 3.5]),...FRONTIER.flatMap(r=>[[r.pad.x,r.pad.z,11],[r.spawn.x,r.spawn.z,3.5],[r.contact.x,r.contact.z,3.5],[r.receipt.x,r.receipt.z,3.5],[r.market.x,r.market.z,3.5]]),...GREEN.flatMap(r=>['pad','spawn','contact','record','market','home','secret'].map(k=>[r[k].x,r[k].z,k==='pad'?11:3.5]))];
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
const taken = [];
for (const row of KHARUUN_PLACES) {
  const entry = manifest.find(a => a.id === row.id);
  assert.ok(entry, 'registered model: ' + row.id);
  const whole = footprint(entry), [x, z] = row.at;
  const y = restHeight(height, x, z, placedBoxes(whole, [x, 0, z], row.turn)[0]);
  const boxes = placedBoxes(row.boxes || whole, [x, y, z], row.turn);
  for (const box of boxes) {
    const at = `${row.id} at ${row.at}`;
    assert.ok(!built.some(o => o.y1 > y + .35 && o.y0 < box.y1 && overlap(box, o)), at + ' meets a wall');
    assert.ok(!taken.some(o => overlap(box, o)), at + ' meets another model');
    for (const [px, pz, r] of prompts) assert.ok(!overlap(box, { x0: px - r, x1: px + r, z0: pz - r, z1: pz + r }), `${at} crowds ${px},${pz}`);
    for (const [px, pz] of [[box.x0, box.z0], [box.x1, box.z0], [box.x0, box.z1], [box.x1, box.z1]]) assert.ok(row.boxes || roadDist(px, pz) > 5, at + ' is on a road');
    assert.ok(!(box.x1 > -42 && box.x0 < 68 && box.z1 > -7 && box.z0 < 7), at + ' blocks the main street');
    taken.push(box);
  }
}
// Warden Roun's interaction is a real shared native/Convergence destination.
// The old marker lay beyond a waist-high cistern from both the landing spawn
// and the family camp. Verify unassisted walk routes using authored collision,
// conservative registered model footprints, native terrain and unchanged body size.
{
  const prior = G.zone; G.zone = 'kharuun';
  const dropFloor = setFloor('kharuun',height);
  const dropProvider = addProvider('kharuun',(x,z,r,out)=>{
    for(const b of [...built,...taken])if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);
  });
  const walk = (from, at) => {
    const p = V3(from[0],height(...from),from[1]), body={p,v:V3(),w:.5,h:1.8,ground:true};
    const target=V3(at.x,height(at.x,at.z),at.z);
    for(let i=0;i<1200&&p.distanceTo(target)>1;i++){
      const d=target.clone().sub(p).setY(0);
      body.v.copy(d.normalize().multiplyScalar(3.5));
      body.v.y=-.2;moveBody(body,1/30);
    }
    return {distance:p.distanceTo(target),y:p.y};
  };
  try {
    const old={x:SITES.well.x+4.2,z:SITES.well.z-1.6};
    assert.ok(walk([-28,9],old).distance>3.6,'old east-side approach reproduces the cistern obstruction without jumping');
    for(const from of [[-28,9],[-20,14],[34,0]]){
      const route=walk(from,SITES.warden);
      assert.ok(route.distance<=1&&Math.abs(route.y-height(SITES.warden.x,SITES.warden.z))<.1,'ground route to Warden from '+from+': '+JSON.stringify(route));
    }
  } finally {dropProvider();dropFloor();G.zone=prior;}
}

// The trail into the Reach passes through the frame.
const arch = REACH_PLACES[0], legs = placedBoxes(arch.boxes, [arch.at[0], 0, arch.at[1]], arch.turn);
for (let i = 1; i < REACH_TRAIL.length; i++) for (let t = 0; t <= 1; t += .02) {
  const x = REACH_TRAIL[i - 1][0] + (REACH_TRAIL[i][0] - REACH_TRAIL[i - 1][0]) * t, z = REACH_TRAIL[i - 1][1] + (REACH_TRAIL[i][1] - REACH_TRAIL[i - 1][1]) * t;
  assert.ok(!legs.some(b => x > b.x0 - .6 && x < b.x1 + .6 && z > b.z0 - .6 && z < b.z1 + .6), 'the trail stays open');
}

const parent = new THREE.Group(), providers = new Set();
const provide = (zone, fn) => { assert.equal(zone, 'kharuun'); providers.add(fn); return () => providers.delete(fn); };
const walls = (x, z) => { const out = []; for (const fn of providers) fn(x, z, 3, out); return out.length; };
let testQuality=2;
const placed = placeAssets({ provide, parent, zone: 'kharuun', rows: KHARUUN_PLACES, ground: height, quality:()=>testQuality, acquire: async id=>{const lease=await library.get(id);lease.scene.name=id;return lease;}, manifest: library.listing });
assert.equal(walls(-46, -18), 0, 'no wall before the model is there');
assert.equal(await placed.ready, 0, 'entering a zone alone does not load distant geometry');
placed.update(.1, { x: -40, z: -10 });
assert.ok(await placed.ready < KHARUUN_PLACES.length, 'only the nearby district has model leases');
assert.equal(walls(-46, -18), 1);
const shown = () => placed.group.children.filter(o => o.visible);
const near = shown().length;
assert.ok(near > 8 && near < KHARUUN_PLACES.length, 'only what is near is drawn: ' + near);
let draws = 0; for (const o of shown()) o.traverse(m => { if (m.isMesh) draws++; });
assert.ok(draws <= 80, 'town dressing stays within 80 extra draws: ' + draws);
assert.ok(library.usage().bytes > 0);
placed.update(.1, { x: 783, z: -598 });
await placed.ready;
assert.equal(walls(-46, -18), 0, 'leaving the town removes its old collision');
assert.ok(walls(779, -598) > 0, 'the Reach entrance loads at its own approach');
for(const r of FRONTIER){
 placed.update(.1,{x:r.x,z:r.z});await placed.ready;
 const expected=FRONTIER_PLACES.filter(p=>Math.hypot(p.at[0]-r.x,p.at[1]-r.z)<p.range);
 assert.ok(placed.mounted>=expected.length,'frontier model leases');
 for(const p of expected)assert.ok(shown().some(o=>o.name===p.id),'frontier specific asset not mounted '+p.id);
 assert.ok(library.usage().bytes>0,'frontier library loaded');
}
for(const r of GREEN){
 placed.update(.1,{x:r.x,y:r.y,z:r.z});await placed.ready;const expected=GREEN_PLACES.filter(p=>Math.hypot(p.at[0]-r.x,p.at[1]-r.z)<p.range);
 assert.ok(placed.mounted>=expected.length,'green district actual lease count');for(const q of expected)assert.ok(shown().some(o=>o.userData.placementId===q.id),'green actual model not mounted '+q.id);
}
const gardenTiers=[];
for(const tier of [0,1,2,0]){
 testQuality=tier;placed.update(.1,{x:1940,y:12,z:606});await placed.ready;
 const garden=shown().filter(o=>o.position.z>=603);
 assert.equal(garden.length,5,'all five registered Highwater forecourt models mount together within existing bounded lease budget');
 assert.deepEqual(garden.map(o=>o.userData.placementId).sort(),['chandra-garden-arcade','chandra-garden-arcade','civic-plaza-pool','street-tree','table-set']);
 const desired='chandra-garden-arcade'+(tier===0?'':tier===1?'-medium':'-high');assert.equal(garden.filter(o=>o.userData.assetVariantId===desired).length,2);
 let draws=0,triangles=0,bytes=0;for(const o of garden){const a=manifest.find(a=>a.id===o.userData.assetVariantId);bytes+=a.bytes;o.traverseVisible(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});}
 assert.equal(draws,13,'existing simultaneous Highwater five-model draw count');assert.ok(library.usage().bytes<=8*1024*1024&&library.usage().triangles<=150000,'unchanged shared residency');gardenTiers.push({draws,triangles,bytes});
}
assert.ok(gardenTiers[0].triangles<gardenTiers[1].triangles&&gardenTiers[1].triangles<gardenTiers[2].triangles);assert.deepEqual(gardenTiers[0],gardenTiers[3]);
console.log('Highwater actual five simultaneous native model tiers',JSON.stringify({low:gardenTiers[0],medium:gardenTiers[1],high:gardenTiers[2]}));testQuality=2;
const nearBoxes=(x,z)=>{const a=[];for(const f of providers)f(x,z,.32,a);return a;};
assert.ok(nearBoxes(1940,603.52).length>0,'actual arcade columns collide');
assert.equal(nearBoxes(1942,603.52).length,0,'open arcade path stays clear');
assert.ok(nearBoxes(1940,616).length>0,'seating actual collision');
placed.update(.1, { x: 2000, z: 2000 });
assert.equal(placed.mounted, 0);
assert.equal(library.usage().bytes, 0, 'moving out of range releases model leases');
placed.dispose(); placed.dispose();
assert.equal(walls(-46, -18), 0);
assert.equal(providers.size, 0);
assert.equal(parent.children.length, 0);
assert.equal(library.usage().bytes, 0, 'every lease returned');
let start, finish;
const started = new Promise(resolve => { start = resolve; });
const pending = new Promise(resolve => { finish = resolve; });
const late = placeAssets({ provide, parent, zone: 'kharuun', rows: KHARUUN_PLACES.slice(0, 1), acquire: async id => {
  const lease = await library.get(id); start(); await pending; return lease;
}, manifest: library.listing });
late.update(.1, { x: -40, z: -10 });
const lateReady = late.ready;
await started;
late.dispose(); finish(); await lateReady;
assert.equal(library.usage().bytes, 0, 'late arrivals are released');
const broken = placeAssets({ provide, parent, zone: 'kharuun', rows: KHARUUN_PLACES.slice(0, 3), acquire: () => Promise.reject(Error('offline')), manifest: library.listing });
broken.update(.1, { x: -40, z: -10 });
assert.equal(await broken.ready, 0); broken.dispose();
console.log('ok   placed models: clear spots, lazy mount, near-only drawing, collision, release and failure');

// Orbital scenery: clear of every hull, dock approach and mission point, and
// it loads and unloads with its orbit.
{
  const { VEYRA_ORBIT_PLACES, orbitDressing } = await import('../js/orbit-dressing.js');
  const { KHARUUN_ORBIT_PLACES } = await import('../js/khdressing.js');
  const { buildCapital } = await import('../js/capitals.js');
  const { KPOS } = await import('../js/khland.js');
  const { veyraOperations } = await import('../js/veyra-orbit-ops.js');
  const hull = (type, [x, y, z]) => {
    const boxes = buildCapital(type).boxes;
    return { x0: x + Math.min(...boxes.map(b => b.x0)), x1: x + Math.max(...boxes.map(b => b.x1)), y0: y + Math.min(...boxes.map(b => b.y0)), y1: y + Math.max(...boxes.map(b => b.y1)), z0: z + Math.min(...boxes.map(b => b.z0)), z1: z + Math.max(...boxes.map(b => b.z1)) };
  };
  const k = (x, y, z) => [KPOS.x + x, KPOS.y + y, KPOS.z + z];
  const veyra = [['station', [400, 300, -1400]], ['carrier', [-3000, 500, -2400]], ['dreadnought', [3200, 800, -4000]], ['frigate', [5200, 500, -2800]], ['frigate', [-800, 700, -6200]], ['wreck', [1800, 700, 5600]]].map(a => hull(...a));
  const { ZENITH_POS } = await import('../js/zenith.js');
  veyra.push({ x0: ZENITH_POS[0] - 440, x1: ZENITH_POS[0] + 260, y0: ZENITH_POS[1] - 200, y1: ZENITH_POS[1] + 220, z0: ZENITH_POS[2] - 290, z1: ZENITH_POS[2] + 260 });
  const kharuun = [['tender', k(-1550, 420, 5600)], ['lighter', k(4250, 740, 9500)], ['tender', k(-5300, 1000, 4300)], ['station', k(7550, 1150, 12500)]].map(a => hull(...a));
  // Sundial's ring collision reaches past its hull boxes; the two witnesses are read points.
  kharuun.push({ x0: KPOS.x + 7550 - 240, x1: KPOS.x + 7550 + 240, y0: KPOS.y + 1150, y1: KPOS.y + 1220, z0: KPOS.z + 12500 - 240, z1: KPOS.z + 12500 + 240 });
  const points = { space: [[-3750, 1100, -3400], [-7000, 740, 3550], [1000, -600, 400]], 'kharuun-orbit': [k(-3600, 650, 8850), k(3200, 240, 7450), k(4950, -250, 5120), k(-7300, 900, 6200), k(-6000, 500, 8300), k(-4100, 850, 2150), k(-1700, 1300, 10600), k(7100, 1050, 3500), k(7800, 650, 6900)] };
  const near = (a, b, m) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m;
  for (const [zone, rows, hulls] of [['space', VEYRA_ORBIT_PLACES, veyra], ['kharuun-orbit', KHARUUN_ORBIT_PLACES, kharuun]]) {
    for (const row of rows) {
      const entry = manifest.find(a => a.id === row.id);
      const [b] = placedBoxes(footprint(entry), [row.at[0], row.y, row.at[1]], row.turn);
      assert.ok(!hulls.some(h => near(b, h, 10)), `${row.id} at ${row.at} touches a hull`);
      assert.ok(!points[zone].some(([x, y, z]) => near(b, { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z }, 120)), `${row.id} crowds a mission point`);
    }
    providers.clear();
    const provideAny = (z, fn) => { providers.add(fn); return () => providers.delete(fn); };
    const scene = orbitDressing(zone, rows, {
      acquire: async id => {
        const lease = await library.get(id); lease.scene.name = id; return lease;
      },
      manifest: library.listing, provide: provideAny,
    });
    scene.load(); scene.load();
    assert.equal(await scene.placed.ready, 0);
    scene.update(.1, { x: rows[0].at[0], y: rows[0].y + 5000, z: rows[0].at[1] });
    assert.equal(await scene.placed.ready, 0, 'orbit clearance includes altitude');
    const loaded = new Set();
    for (const row of rows) {
      scene.update(.1, { x: row.at[0], y: row.y, z: row.at[1] });
      assert.ok(await scene.placed.ready > 0);
      for (const o of scene.placed.group.children) loaded.add(o.name + ':' + o.position.toArray().join(',') + ':' + o.rotation.y);
    }
    assert.equal(loaded.size, rows.length, 'all planned orbital models mounted across their approach points');
    scene.update(.1, { x: rows[0].at[0], y: rows[0].y, z: rows[0].at[1] });
    await scene.placed.ready;
    assert.ok(walls(rows[0].at[0], rows[0].at[1]) > 0, 'the hub is solid');
    scene.unload();
    assert.equal(providers.size, 0); assert.equal(library.usage().bytes, 0); assert.equal(scene.placed, null);
  }
  assert.equal(typeof veyraOperations.load, 'function');
}
console.log('ok   orbital scenery: clear of hulls and missions, solid, released with the orbit');

// Copper Ledger native commercial furniture is on the actual tender floor,
// away from every existing interior solid, merchant interaction and entry lane.
{
  const { COPPER_INTERIOR_PLACES } = await import('../js/khdressing.js');
  const { buildCapital } = await import('../js/capitals.js');
  const { KPOS } = await import('../js/khland.js');
  const { orbitDressing } = await import('../js/orbit-dressing.js');
  const x=KPOS.x-5300,y=KPOS.y+1000,z=KPOS.z+4300;
  const hull=buildCapital('tender'), solids=hull.boxes;
  const overlaps=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0&&a.z0<b.z1&&a.z1>b.z0;
  for(const row of COPPER_INTERIOR_PLACES){
    const entry=manifest.find(a=>a.id===row.id);
    const [b]=placedBoxes(footprint(entry),[row.at[0]-x,row.y-y,row.at[1]-z],row.turn);
    assert.equal(b.y0,hull.dock.floorY);
    assert.ok(!solids.some(q=>overlaps(b,q)),row.id+' clips authored hull');
    assert.ok(b.x0>4||b.x1< -4,row.id+' blocks central walk lane');
    for(const [px,pz] of [[8,-59],[-5,-68],[-6,-59]])assert.ok(Math.hypot(row.at[0]-x-px,row.at[1]-z-pz)>3.5,row.id+' crowds prompt');
  }
  providers.clear();
  let quality=0;
  const scene=orbitDressing('kharuun-orbit',COPPER_INTERIOR_PLACES,{acquire:library.get,manifest:library.listing,quality:()=>quality,provide:(_z,fn)=>{providers.add(fn);return()=>providers.delete(fn);}});
  scene.load();assert.equal(await scene.placed.ready,0);
  const eye={x,y:y-49,z:z-63},tiers=[];
  for(const q of [0,1,2,0]){
    quality=q;scene.update(.1,eye);assert.equal(await scene.placed.ready,4);
    let draws=0,triangles=0;scene.placed.group.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
    assert.ok(draws<=12&&triangles<=2000);const bytes=library.usage().bytes;assert.ok(bytes>0&&bytes<512*1024);
    const terminal=scene.placed.group.children.find(o=>o.userData.placementId==='witness-terminal');assert.equal(terminal?.userData.assetVariantId,'witness-terminal'+(q===0?'':q===1?'-medium':'-high'));assert.equal(scene.placed.group.children.length,4);
    tiers.push({draws,triangles,bytes});
  }
  assert.equal(tiers[0].draws,tiers[2].draws);assert.ok(tiers[0].triangles<tiers[1].triangles&&tiers[1].triangles<tiers[2].triangles);assert.deepEqual(tiers[0],tiers[3]);
  const {draws,triangles,bytes}=tiers[2];console.log('Copper original simultaneous tier caps',JSON.stringify({low:tiers[0],medium:tiers[1],high:tiers[2]}));
  scene.update(.1,{x,y:y-49,z:z+500});assert.equal(scene.placed.mounted,0);assert.equal(library.usage().bytes,0);
  scene.unload();assert.equal(providers.size,0);
  console.log('Copper Ledger: four GLB fixtures, '+draws+' draws, '+triangles+' tris, '+bytes+' asset bytes; clear authored hull and prompts, bounded eviction.');
}

// Live quality setting/approach switches use actual validated model leases.
// Never substitute collision or placement identity; keep the active actor clip
// phase and old mesh while a replacement is pending, including late arrivals.
{
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const row={id:'dockhand',at:[0,0],turn:1,clip:'Idle',range:90};
 let q=0,requested=[],delay=null,failId=null;
 const acquire=async id=>{
  requested.push(id);if(failId===id)throw Error('fixture unavailable');
  const lease=await qLibrary.get(id);
  if(delay?.id===id){const d=delay;d.start();await d.until;}
  return lease;
 };
 const scene=placeAssets({parent,zone:'kharuun',rows:[row],provide,quality:()=>q,acquire,manifest:qLibrary.listing});
 const eye={x:1,y:1.7,z:1},current=()=>scene.group.children[0],variant=()=>current()?.userData.assetVariantId;
 const solid=()=>{const b=[];for(const f of providers)f(0,0,3,b);return b;};
 scene.update(0,eye);await scene.ready;assert.equal(variant(),'dockhand');assert.deepEqual(requested,['dockhand']);
 const boxes=solid();assert.equal(boxes.length,1);
 scene.update(.72,eye);
 const pose=()=>current().getObjectByName('assetNode_1').position.toArray();
 const priorPose=pose(),base=current();
 q=2;scene.update(0,eye);assert.equal(current(),base,'old original visible during quality upgrade');assert.deepEqual(solid(),boxes);
 await scene.ready;assert.equal(variant(),'dockhand-high');assert.equal(current().userData.placementId,'dockhand');
 assert.equal(scene.group.children.length,1);assert.deepEqual(solid(),boxes);assert.ok(pose().every((v,i)=>Math.abs(v-priorPose[i])<1e-6),'unchanged idle phase across actual swap');
 q=1;scene.update(0,eye);await scene.ready;assert.equal(variant(),'dockhand-medium');assert.ok(pose().every((v,i)=>Math.abs(v-priorPose[i])<1e-6));
 q=2;scene.update(0,{x:18,y:1.7,z:0});await scene.ready;assert.equal(variant(),'dockhand','distant detail releases');
 const original=current(),beforeFail=requested.length;failId='dockhand-high';scene.update(0,eye);await scene.ready;
 assert.equal(current(),original,'failed upgrade retains original');assert.equal(requested.length,beforeFail+1);
 scene.update(0,eye);await scene.ready;assert.equal(requested.length,beforeFail+1,'failed upgrade does not retry each frame');
 failId=null;q=0;scene.update(0,eye);assert.equal(variant(),'dockhand');
 let start,finish;const started=new Promise(r=>{start=r;}),until=new Promise(r=>{finish=r;});delay={id:'dockhand-high',start,until};
 q=2;scene.update(0,eye);const pending=scene.ready;await started;
 q=0;scene.update(0,eye);assert.equal(current(),original);finish();await pending;
 assert.equal(variant(),'dockhand');assert.equal(scene.group.children.length,1);
 scene.dispose();scene.dispose();assert.equal(providers.size,0);assert.equal(parent.children.length,0);assert.equal(qLibrary.usage().bytes,0);assert.equal(qLibrary.usage().triangles,0);
 // Detail unavailable on the first approach falls back only to the same base;
 // a malformed variant envelope is rejected before leasing.
 for(const malformed of [false,true]){
   const initial=placeAssets({parent,zone:'kharuun',rows:[row],provide,quality:()=>2,
     acquire:malformed?qLibrary.get:async id=>{if(id==='dockhand-high')throw Error('offline');return qLibrary.get(id);},
     manifest:async()=>{const list=await qLibrary.listing();return malformed?list.map(a=>a.id==='dockhand-high'?{...a,boundsM:[[0,0,0],[1,1,1]]}:a):list;}});
   initial.update(0,eye);await initial.ready;assert.equal(initial.group.children[0].userData.assetVariantId,'dockhand');
   initial.dispose();assert.equal(qLibrary.usage().bytes,0);
 }
 console.log('ok native quality switches, original collision, pose phase, distance/low eviction, failed and canceled upgrades, lifecycle');
}

// The actual Ashwater market stall's existing vendor (not a new interaction
// or actor identity) gets distinct apparel/face variants on the same rig.
{
 const row=KHARUUN_PLACES.find(r=>r.id==='market-vendor');assert.ok(row);
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 let q=0;const view={x:row.at[0]+2,y:height(...row.at)+1.6,z:row.at[1]+1};
 const native=placeAssets({parent,zone:'kharuun',rows:[row],ground:height,provide,quality:()=>q,acquire:qLibrary.get,manifest:qLibrary.listing});
 const collider=()=>{const b=[];for(const f of providers)f(row.at[0],row.at[1],2,b);return b;};
 const measure=()=>{let draws=0,triangles=0;const o=native.group.children[0];o.traverseVisible(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});return {id:o.userData.assetVariantId,draws,triangles,pose:o.getObjectByName('assetNode_1').position.toArray()};};
 native.update(.1,view);await native.ready;native.update(.72,view);const initial=measure(),boxes=collider(),tiers=[initial];assert.equal(initial.id,row.id);assert.ok(boxes.length);
 for(const tier of [1,2,0]){q=tier;native.update(0,view);await native.ready;const m=measure();assert.equal(m.id,row.id+(q===0?'':q===1?'-medium':'-high'));assert.equal(m.draws,initial.draws);assert.ok(m.pose.every((v,i)=>Math.abs(v-initial.pose[i])<1e-6));assert.deepEqual(collider(),boxes);assert.equal(native.group.children.length,1);tiers.push(m);}
 assert.ok(tiers[0].triangles<tiers[1].triangles&&tiers[1].triangles<tiers[2].triangles&&tiers[3].triangles===tiers[0].triangles);
 native.dispose();assert.equal(qLibrary.usage().bytes,0);assert.equal(providers.size,0);console.log('Actual Ashwater merchant native quality and unchanged pose/collision',JSON.stringify(tiers.map(t=>[t.id,t.draws,t.triangles])));
}
