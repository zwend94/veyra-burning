// Placed models: every spot is clear of the built town, prompts and roads, the
// real loader mounts them, collision arrives with them and leaving releases all.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c)}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : any(), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop } });
const { KHARUUN_VARIANTS, VEYRA_VARIANTS } = await import('../js/regional-asset-variants.js');
const { createAssetLibrary, acquireRegional } = await import('../js/asset-library.js');
const { placeAssets, placedBoxes, restHeight, footprint } = await import('../js/asset-places.js');
const { KHARUUN_PLACES, REACH_PLACES, FRONTIER_PLACES, GREEN_PLACES, ASHWATER_WORKING_PROPS } = await import('../js/khdressing.js');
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
// Placed rows may live in any catalogue; load them all, as placeAssets would.
await library.loadAll();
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
const acquireKharuun = acquireRegional(KHARUUN_VARIANTS,library.get,{listing:library.listing});
const placed = placeAssets({
  provide,parent,zone:'kharuun',rows:KHARUUN_PLACES,ground:height,manifest:library.listing,
  acquire:async (id, options)=>{
    const lease=await acquireKharuun(id, options);
    lease.scene.name=id;
    lease.scene.userData.testVariant=lease.variant?.id;
    return lease;
  }
});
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
 assert.ok(placed.mounted>=expected.length,'green district actual lease count');for(const q of expected)assert.ok(shown().some(o=>o.name===q.id),'green actual model not mounted '+q.id);
}
placed.update(.1,{x:1940,y:12,z:606});await placed.ready;
const garden=shown().filter(o=>o.position.z>=603);
assert.equal(garden.length,5,'all five registered Highwater forecourt models mount together within existing bounded lease budget');
assert.deepEqual(garden.map(o=>o.userData.placementId).sort(),['chandra-garden-arcade','chandra-garden-arcade','civic-plaza-pool','street-tree','table-set']);
assert.equal(garden.find(o=>o.userData.placementId==='table-set').userData.assetVariantId,'table-set-high','actual Highwater close table selects authored High geometry');
assert.equal(garden.filter(o=>o.userData.placementId==='chandra-garden-arcade'&&o.userData.assetVariantId==='chandra-garden-arcade-high').length,2,'both close Highwater actual public arcades select authored High geometry');
const nearBoxes=(x,z)=>{const a=[];for(const f of providers)f(x,z,.32,a);return a;};
assert.ok(nearBoxes(1940,603.52).length>0,'actual arcade columns collide');
assert.equal(nearBoxes(1942,603.52).length,0,'open arcade path stays clear');
assert.ok(nearBoxes(1940,616).length>0,'seating actual collision');
const surfaceVariants=KHARUUN_PLACES.filter(row=>Object.hasOwn(KHARUUN_VARIANTS,row.id));
for(const row of surfaceVariants){
  const [x,z]=row.at;
  placed.update(.1,{x,y:height(x,z),z});
  await placed.ready;
  assert.ok(shown().some(o=>o.position.x===x&&o.position.z===z&&o.userData.testVariant===KHARUUN_VARIANTS[row.id]),'regional Kharuun mount at '+row.at);
  if(row.id==='table-set'){const m=shown().find(o=>o.position.x===x&&o.position.z===z&&o.userData.placementId===row.id);assert.equal(m?.userData.assetVariantId,'table-set-high','actual close Kharuun table geometry');}
  if(row.id==='chandra-garden-arcade'){const m=shown().find(o=>o.position.x===x&&o.position.z===z&&o.userData.placementId===row.id);assert.equal(m?.userData.assetVariantId,'chandra-garden-arcade-high','actual close Kharuun civic arcade geometry');}
}
console.log('ok   '+surfaceVariants.length+' Kharuun surface variant placements mounted at their native locations');
placed.update(.1, { x: 2000, z: 2000 });
assert.equal(placed.mounted, 0);
assert.equal(library.usage().bytes, 0, 'moving out of range releases model leases');
placed.dispose(); placed.dispose();
assert.equal(walls(-46, -18), 0);
assert.equal(providers.size, 0);
assert.equal(parent.children.length, 0);
assert.equal(library.usage().bytes, 0, 'every lease returned');
// The four reused outdoor working-edge models remain canonical at each
// quality tier, keep the existing roads/prompts and support clear, and return
// both their model leases and actual collider when departing Ashwater.
{
  const {KHARUUN_SURFACE_ASSET_IDS}=await import('../js/kharuun-asset-catalog.js');
  assert.equal(ASHWATER_WORKING_PROPS.length,4);
  let quality=0;
  const dressing=placeAssets({provide,parent,zone:'kharuun',rows:ASHWATER_WORKING_PROPS,ground:height,
    quality:()=>quality,manifest:library.listing,acquire:acquireKharuun});
  for(const row of ASHWATER_WORKING_PROPS){
    const [x,z]=row.at,base=manifest.find(e=>e.id===row.id),y=height(x,z);
    const canonical=placedBoxes(footprint(base),[x,y,z],row.turn)[0];
    assert.ok(KHARUUN_SURFACE_ASSET_IDS.includes(row.id),'declared surface prop '+row.id);
    const margin=.6,clear={...canonical,x0:canonical.x0-margin,x1:canonical.x1+margin,z0:canonical.z0-margin,z1:canonical.z1+margin};
    assert.ok(!built.some(o=>o.y1>y+.35&&o.y0<clear.y1&&overlap(clear,o)),'working edge clear of authored structures');
    assert.ok(!prompts.some(([px,pz,r])=>overlap(clear,{x0:px-r,x1:px+r,z0:pz-r,z1:pz+r})),'working edge clear of gameplay prompts');
    assert.ok(!taken.some(o=>!(o.x0===canonical.x0&&o.x1===canonical.x1&&o.z0===canonical.z0&&o.z1===canonical.z1)&&overlap(clear,o)),'working edge retains body clearance around every native model');
    let priorBox=null;
    for(quality of [0,1,2,3]){
      dressing.update(.1,{x,y:y+2,z});await dressing.ready;
      const m=dressing.group.children.find(o=>o.position.x===x&&o.position.z===z);
      const want=row.id+(['','-medium','-high','-high'][quality]);
      const entry=manifest.find(e=>e.id===want);
      assert.equal(m?.userData.placementId,row.id);assert.equal(m?.userData.assetVariantId,want,'actual authored working prop variant');
      m.updateWorldMatrix(true,true);
      const bounds=new THREE.Box3().setFromObject(m);
      assert.ok(Math.abs(bounds.min.y-y)<.02,'real model rests on outdoor ground');
      let tris=0,draws=0;m.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
      assert.equal(tris,entry.triangles);assert.equal(draws,entry.draws);
      const actual=nearBoxes(x,z);
      assert.equal(actual.length,1,'only the canonical working prop collider');
      if(priorBox)assert.deepEqual(actual[0],priorBox,'tier changes leave the existing collider intact');
      priorBox=actual[0];
    }
    dressing.update(.1,{x:2000,y:0,z:2000});assert.equal(dressing.mounted,0);assert.equal(nearBoxes(x,z).length,0);
    assert.equal(library.usage().bytes,0,'working edge completely released');
  }
  dressing.dispose();assert.equal(providers.size,0);assert.equal(parent.children.length,0);
}
// Two existing #420 authored desert-front families now have real shelter-backed regional
// mounts. Exercise every quality setting at the actual site (Ultra reuses
// High), canonical collision and exact mesh geometry, then stream away.
{
  const fronts=FRONTIER_PLACES.filter(row=>row.id.startsWith('kharuun-front-'));
  assert.equal(fronts.length,2);assert.equal(new Set(fronts.map(r=>r.id)).size,2);
  let quality=0;
  const placement=placeAssets({provide,parent,zone:'kharuun',rows:fronts,ground:height,
    quality:()=>quality,manifest:library.listing,acquire:acquireKharuun});
  for(const row of fronts){
    const [x,z]=row.at,base=manifest.find(e=>e.id===row.id),camera={x,y:height(x,z)+2,z:z+5};
    let solid=null;
    for(quality of [0,1,2,3]){
      placement.update(.1,camera);await placement.ready;
      const mesh=placement.group.children.find(o=>o.position.x===x&&o.position.z===z);
      const selected=row.id+(['','-medium','-high','-high'][quality]);
      assert.equal(mesh?.userData.placementId,row.id);assert.equal(mesh?.userData.assetVariantId,selected);
      let draws=0,tris=0;mesh.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
      const entry=manifest.find(e=>e.id===selected);
      assert.equal(draws,3);assert.equal(tris,entry.triangles);
      const boxes=[];for(const f of providers)f(x,z,.1,boxes);
      assert.equal(boxes.length,1,'closed frontage has exactly one manifest collider');
      assert.deepEqual(row.boxes[0],[...base.collision.min,...base.collision.max].map(n=>+(n*row.scale).toFixed(4)));
      assert.equal(mesh.scale.x,row.scale);
      const expected=placedBoxes(row.boxes,[x,mesh.position.y,z],row.turn)[0];
      assert.deepEqual(boxes[0],expected);
      if(solid)assert.deepEqual(boxes[0],solid,'visual tier swap does not move collision');
      solid=boxes[0];
      assert.equal(placement.mounted,1,'one frontage mount at each service precinct');
    }
    placement.update(.1,{x:2000,y:0,z:2000});assert.equal(placement.mounted,0);
    assert.equal(library.usage().bytes,0,'frontage leases return on exit');
  }
  placement.dispose();assert.equal(providers.size,0);assert.equal(parent.children.length,0);
  // The rear wall contacts each scaled closed box within 10 cm, not a
  // freestanding facade. Keep the actual open front and pedestrian aisle.
  const old=G.zone;G.zone='kharuun';const dropFloor=setFloor('kharuun',height),drop=addProvider('kharuun',(x,z,r,out)=>{
    for(const b of [...built,...taken])if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);
  });
  const walk=([x,z],points)=>{
    const body={p:V3(x,height(x,z),z),v:V3(),w:.32,h:1.75,ground:true};
    for(const [tx,tz] of points){
      for(let i=0;i<500&&Math.hypot(body.p.x-tx,body.p.z-tz)>.18;i++){
        body.v.set(tx-body.p.x,-.1,tz-body.p.z).normalize().multiplyScalar(3);body.v.y=-.3;moveBody(body,1/60);
      }
      assert.ok(Math.hypot(body.p.x-tx,body.p.z-tz)<.2,'existing shelter aisle remains traversable '+tx+','+tz+' '+body.p.toArray());
    }
  };
  try{
    const [salvage,water]=fronts;
    assert.ok(built.some(b=>Math.abs(b.z0-(salvage.at[1]+.4))<.1&&b.x0<487&&b.x1>487&&b.y1>=4.64),'salvage counter backed by actual wall');
    assert.ok(built.some(b=>Math.abs(b.z1-(water.at[1]-.35))<.1&&b.x0<1154&&b.x1>1154),'water counter backed by actual wall');
    walk([487,-386],[[487,-380],[487,-369]]);
    walk([1156,-199],[[1156,-206],[1156,-212]]);
  }finally{drop();dropFloor();G.zone=old;}
}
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
    const variantMap = zone==='space'?VEYRA_VARIANTS:KHARUUN_VARIANTS;
    const regional = acquireRegional(variantMap, library.get,{listing:library.listing});
    const { ASSET_QUALITY } = await import('../js/asset-quality.js');
    const fixtureErrors = [];
    const scene = orbitDressing(zone, rows, {
      acquire: async (id, options) => {
        const lease = await regional(id, options);
        const canonical = Object.keys(ASSET_QUALITY).find(key => {
          const family = ASSET_QUALITY[key];
          return [family.medium, family.high, family.ultra].includes(id);
        }) ?? id;
        try {
          assert.equal(lease.variant.id, variantMap[canonical]);
          assert.equal(lease.sourceId, id);
          lease.scene.name = canonical;
          return lease;
        } catch (error) {
          // A fixture assertion is not a load failure: return the lease and
          // report the assertion outside placeAssets' fallback boundary.
          lease.release();
          fixtureErrors.push(error);
          throw error;
        }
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
    assert.deepEqual(fixtureErrors, [], 'regional quality resolution never falls back because of a fixture assertion');
    scene.update(.1, { x: rows[0].at[0], y: rows[0].y, z: rows[0].at[1] });
    await scene.placed.ready;
    assert.ok(walls(rows[0].at[0], rows[0].at[1]) > 0, 'the hub is solid');
    scene.unload();
    assert.equal(providers.size, 0); assert.equal(library.usage().bytes, 0); assert.equal(scene.placed, null);
    assert.deepEqual(library.resources(), {gpuBytes:0,resident:0,leases:0});
    assert.deepEqual(fixtureErrors, []);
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
  const regional=acquireRegional(KHARUUN_VARIANTS,library.get,{listing:library.listing});
  const {ASSET_QUALITY}=await import('../js/asset-quality.js');
  const family=ASSET_QUALITY['kharuun-stall'];let quality=0;
  const scene=orbitDressing('kharuun-orbit',COPPER_INTERIOR_PLACES,{quality:()=>quality,acquire:async (id, options)=>{const lease=await regional(id, options);assert.equal(lease.variant.id,KHARUUN_VARIANTS[[family.medium,family.high].includes(id)?'kharuun-stall':id]);assert.equal(lease.sourceId,id);return lease;},manifest:library.listing,provide:(_z,fn)=>{providers.add(fn);return()=>providers.delete(fn);}});
  scene.load();assert.equal(await scene.placed.ready,0);
  scene.update(.1,{x,y:y-49,z:z-63});assert.equal(await scene.placed.ready,4);
  let draws=0,triangles=0;scene.placed.group.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
  assert.ok(draws<=12&&triangles<=2000);
  const bytes=library.usage().bytes;assert.ok(bytes>0&&bytes<512*1024);
  // The same real occupied native room retains all four registered fixtures
  // while the market stall changes source geometry. No replacement collider.
  const stall=COPPER_INTERIOR_PLACES.find(q=>q.id==='kharuun-stall');
  const getStall=()=>scene.placed.group.children.find(q=>q.userData.placementId==='kharuun-stall');
  const getBoxes=()=>{const out=[];for(const f of providers)f(stall.at[0],stall.at[1],3,out);return out;};
  const before=getStall().position.clone(),collision=getBoxes();
  assert.equal(triangles,1353);assert.equal(draws,10);
  const nativeProfiles=[];
  for(const [q,id] of [[1,family.medium],[2,family.high],[0,'kharuun-stall'],[2,family.high]]){
    const old=getStall(),materials=new Set(),geometries=new Set();old.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry);}});
    let md=0,gd=0;for(const m of materials)m.addEventListener('dispose',()=>md++);for(const g of geometries)g.addEventListener('dispose',()=>gd++);
    quality=q;scene.update(.1,{x,y:y-49,z:z-63});assert.equal(getStall(),old);
    await scene.placed.ready;assert.equal(getStall().userData.assetVariantId,id);assert.deepEqual(getStall().position,before);assert.deepEqual(getBoxes(),collision);
    assert.equal(scene.placed.group.children.length,4);assert.equal(old.parent,null);assert.equal(md,materials.size);assert.equal(gd,geometries.size);
    let dt=0,tt=0;scene.placed.group.traverse(m=>{if(m.isMesh){dt++;tt+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
    const profile=manifest.find(a=>a.id===id);assert.equal(tt,1353-545+profile.triangles);assert.equal(dt,10);
    assert.ok(dt<=12&&tt<=2000&&library.usage().bytes<512*1024);nativeProfiles.push([id,tt,dt,library.usage().bytes]);
  }
  scene.update(.1,{x:x+35,y:y-49,z:z-63});await scene.placed.ready;
  assert.equal(getStall().userData.assetVariantId,'kharuun-stall');assert.deepEqual(getBoxes(),collision);
  console.log('Copper Ledger real four-fixture tier totals',JSON.stringify(nativeProfiles));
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


// Ashwater's actual licensed windpump placement participates in the same
// native quality resolver. Its existing Turn clip, collision and region
// finish survive a live visual upgrade without resetting the wheel.
{
 const {ASSET_QUALITY}=await import('../js/asset-quality.js');
 const id='kharuun-windpump',family=ASSET_QUALITY[id],row=KHARUUN_PLACES.find(q=>q.id===id);
 assert.deepEqual(row.at,[-46,-18]);assert.equal(row.clip,'Turn');assert.equal(row.range,420);
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const regional=acquireRegional(KHARUUN_VARIANTS,qLibrary.get,{listing:qLibrary.listing});
 const profiles=(await qLibrary.listing()).filter(a=>[id,family.medium,family.high].includes(a.id));
 let q=0;
 const scene=placeAssets({parent,zone:'kharuun',rows:[row],ground:height,provide,quality:()=>q,
  acquire:async selected=>{const lease=await regional(selected);assert.equal(lease.sourceId,selected);assert.equal(lease.variant.id,KHARUUN_VARIANTS[id]);assert.equal(lease.animations[0].name,'Turn');return lease;},
  manifest:qLibrary.listing});
 const [x,z]=row.at,eye=V3(x+5,height(x,z)+1.7,z),current=()=>scene.group.children[0],wheel=()=>current().getObjectByName('assetNode_1');
 const solid=()=>{const b=[];for(const f of providers)f(x,z,3,b);return b;};
 scene.update(0,eye);await scene.ready;assert.equal(current().userData.assetVariantId,id);
 const originalAt=current().position.clone(),boxes=solid();assert.equal(boxes.length,1);
 const originalPose=wheel().quaternion.clone();scene.update(.73,eye);assert.ok(Math.abs(wheel().quaternion.dot(originalPose))<.99,'original Turn clip is actually animated');
 for(const [quality,selected] of [[1,family.medium],[2,family.high],[0,id]]){
  const old=current(),priorPose=wheel().quaternion.clone(),materials=new Set(),geometries=new Set();
  old.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry);}});
  let md=0,gd=0;for(const m of materials)m.addEventListener('dispose',()=>md++);for(const g of geometries)g.addEventListener('dispose',()=>gd++);
  q=quality;scene.update(0,eye);assert.equal(current(),old);assert.deepEqual(solid(),boxes);
  await scene.ready;const m=current(),profile=profiles.find(r=>r.id===selected);
  assert.equal(m.userData.assetVariantId,selected);assert.equal(m.userData.placementId,id);assert.equal(scene.group.children.length,1);
  assert.deepEqual(m.position,originalAt);assert.deepEqual(solid(),boxes);
  assert.ok(Math.abs(wheel().quaternion.dot(priorPose))>1-1e-6,'Turn phase retained across actual quality swap');
  let tris=0,draws=0;m.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  assert.equal(draws,3);assert.equal(tris,profile.triangles);assert.equal(qLibrary.usage().bytes,profile.bytes);assert.equal(qLibrary.usage().triangles,profile.triangles);
  assert.equal(old.parent,null);assert.equal(md,materials.size);assert.equal(gd,geometries.size);
 }
 q=2;scene.update(0,eye);await scene.ready;assert.equal(current().userData.assetVariantId,family.high);
 const highPose=wheel().quaternion.clone();scene.update(0,V3(x+64,eye.y,z));await scene.ready;
 assert.equal(current().userData.assetVariantId,id,'distance fallback to canonical visual');
 assert.ok(Math.abs(wheel().quaternion.dot(highPose))>1-1e-6);
 assert.deepEqual(solid(),boxes);assert.equal(qLibrary.usage().bytes,profiles.find(a=>a.id===id).bytes);
 scene.update(0,V3(x+700,eye.y,z));assert.equal(scene.mounted,0);assert.equal(qLibrary.usage().bytes,0);assert.equal(solid().length,0);
 scene.dispose();assert.equal(parent.children.length,0);assert.equal(providers.size,0);
 console.log('Ashwater actual animated windpump quality profiles',JSON.stringify(profiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
}


// The 11 actual existing native table-set placement rows across three worlds
// use one approved source family and their original regional finishes. Test
// this common visual contract independently of gameplay/collision ownership.
{
 const {ASSET_QUALITY}=await import('../js/asset-quality.js');
 const {CERAMIC_PROP_ROWS,WILD_PROP_ROWS}=await import('../js/chandra.js'),
  {height:chandraHeight}=await import('../js/chandra-data.js'),
  {CHANDRA_SURFACE_VARIANTS,ELYNDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js'),
  {CINDER_PROPS}=await import('../js/elyndra.js'),
  {ARCHIPELAGO_PROPS}=await import('../js/elyndra-archipelago-scene.js'),
  {groundHeight:elyndraHeight}=await import('../js/elyndra-data.js');
 const id='table-set',family=ASSET_QUALITY[id];
 const configs=[
  ['kharuun',KHARUUN_PLACES,height,KHARUUN_VARIANTS,5],
  ['chandra',[...CERAMIC_PROP_ROWS,...WILD_PROP_ROWS],chandraHeight,CHANDRA_SURFACE_VARIANTS,3],
  ['elyndra',[...CINDER_PROPS,...ARCHIPELAGO_PROPS],elyndraHeight,ELYNDRA_SURFACE_VARIANTS,3],
 ];
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const profiles=(await qLibrary.listing()).filter(a=>[id,family.medium,family.high].includes(a.id));
 for(const [zone,all,ground,variants,count] of configs){
  const rows=all.filter(r=>r.id===id);assert.equal(rows.length,count,zone+' actual authored shared table rows');
  const region=acquireRegional(variants,qLibrary.get,{listing:qLibrary.listing});
  for(const row of rows){
   const local=new THREE.Group(),ps=new Set();let q=0;
   const scene=placeAssets({parent:local,zone,rows:[row],ground,quality:()=>q,manifest:qLibrary.listing,provide:(_z,f)=>{ps.add(f);return()=>ps.delete(f);},acquire:async selected=>{const l=await region(selected);assert.equal(l.sourceId,selected);assert.equal(l.variant.id,variants[id]);return l;}});
   const [x,z]=row.at,eye=V3(x,row.y??ground(x,z),z),current=()=>scene.group.children[0],solid=()=>{const boxes=[];for(const f of ps)f(x,z,3,boxes);return boxes;};
   scene.update(0,eye);await scene.ready;const first=current(),pos=first.position.clone(),bounds=new THREE.Box3().setFromObject(first),boxes=solid();
   assert.equal(first.userData.assetVariantId,id);assert.equal(boxes.length,row.solid===false?0:row.boxes?.length??0,'existing native authored collider contract');
   for(const [quality,selected] of [[1,family.medium],[2,family.high],[0,id]]){
    const old=current(),mats=new Set(),geos=new Set();old.traverse(o=>{if(o.isMesh){mats.add(o.material);geos.add(o.geometry);}});
    let md=0,gd=0;for(const m of mats)m.addEventListener('dispose',()=>md++);for(const g of geos)g.addEventListener('dispose',()=>gd++);
    q=quality;scene.update(0,eye);assert.equal(current(),old);assert.deepEqual(solid(),boxes);await scene.ready;
    const obj=current(),profile=profiles.find(p=>p.id===selected);assert.equal(obj.userData.placementId,id);assert.equal(obj.userData.assetVariantId,selected);
    assert.equal(scene.group.children.length,1);assert.deepEqual(obj.position,pos);assert.deepEqual(new THREE.Box3().setFromObject(obj),bounds);assert.deepEqual(solid(),boxes);
    let draws=0,tris=0;obj.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
    assert.equal(draws,3);assert.equal(tris,profile.triangles);assert.equal(qLibrary.usage().bytes,profile.bytes);assert.equal(old.parent,null);assert.equal(md,mats.size);assert.equal(gd,geos.size);
   }
   q=2;scene.update(0,eye);await scene.ready;assert.equal(current().userData.assetVariantId,family.high);
   scene.update(0,V3(x+17,eye.y,z));await scene.ready;assert.equal(current().userData.assetVariantId,id,'far detail falls back to original');
   assert.deepEqual(solid(),boxes);
   scene.update(0,V3(x+500,eye.y+200,z+500));assert.equal(scene.mounted,0);assert.equal(qLibrary.usage().bytes,0);assert.equal(qLibrary.usage().triangles,0);assert.equal(solid().length,0);
   scene.dispose();assert.equal(ps.size,0);assert.equal(local.children.length,0);
  }
 }
 console.log('11 actual Kharuun/Chandra/Elyndra table-set rows quality/region/collision/eviction PASS',JSON.stringify(profiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
}


// The shared ceramic arcade is genuine overhead architecture at five
// existing public sites. New below-head-height vertices may exist only
// inside the existing rear-pier envelope; verify actual decoded geometry.
{
 const {ASSET_QUALITY}=await import('../js/asset-quality.js'),
  {CERAMIC_PROP_ROWS}=await import('../js/chandra.js'),
  {height:chandraHeight}=await import('../js/chandra-data.js'),
  {CHANDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js');
 const id='chandra-garden-arcade',family=ASSET_QUALITY[id];
 const configs=[['kharuun',KHARUUN_PLACES,height,KHARUUN_VARIANTS,3],['chandra',CERAMIC_PROP_ROWS,chandraHeight,CHANDRA_SURFACE_VARIANTS,2]];
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const profiles=(await qLibrary.listing()).filter(a=>[id,family.medium,family.high].includes(a.id));
 const vertices=l=>{const list=[];l.scene.traverse(o=>{if(o.isMesh){let p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)list.push([p.getX(i),p.getY(i),p.getZ(i)]);}});return list;};
 const key=v=>v.map(n=>n.toFixed(5)).join(',');
 const canonical=await qLibrary.get(id),oldVertices=new Set(vertices(canonical).map(key));canonical.release();
 for(const selected of [family.medium,family.high]){
  const l=await qLibrary.get(selected),added=vertices(l).filter(v=>!oldVertices.has(key(v)));
  assert.ok(added.length>0,'genuine authored geometry');
  for(const [x,y,z] of added)if(y<2.35-1e-5)assert.ok([-3.6,0,3.6].some(px=>Math.abs(px-x)<=.34+.00001)&&z>=-1.96-.00001&&z<=-1.24+.00001,'new low detail stays inside original piers');
  assert.ok(added.some(([x,y])=>Math.abs(Math.abs(x)-1.8)<.3&&y>3.72&&y<4.05),'actual new curved arch crowns above head clearance');
  l.release();assert.equal(qLibrary.usage().bytes,0);
 }
 for(const [zone,all,ground,variants,count] of configs){
  const rows=all.filter(r=>r.id===id);assert.equal(rows.length,count,zone+' genuine shared arcade placements');
  const region=acquireRegional(variants,qLibrary.get,{listing:qLibrary.listing});
  for(const row of rows){
   const local=new THREE.Group(),ps=new Set();let q=0;
   const scene=placeAssets({parent:local,zone,rows:[row],ground,quality:()=>q,manifest:qLibrary.listing,provide:(_z,f)=>{ps.add(f);return()=>ps.delete(f);},acquire:async selected=>{const l=await region(selected);assert.equal(l.sourceId,selected);assert.equal(l.variant.id,variants[id]);return l;}});
   const [x,z]=row.at,eye=V3(x,row.y??ground(x,z),z),current=()=>scene.group.children[0],solid=()=>{const boxes=[];for(const f of ps)f(x,z,10,boxes);return boxes;};
   scene.update(0,eye);await scene.ready;const first=current(),pos=first.position.clone(),bounds=new THREE.Box3().setFromObject(first),boxes=solid();
   assert.equal(first.userData.assetVariantId,id);assert.equal(boxes.length,zone==='kharuun'?3:0,'original surveyed rear pier contract');
   for(const [quality,selected] of [[1,family.medium],[2,family.high],[0,id]]){
    const old=current(),mats=new Set(),geos=new Set();old.traverse(o=>{if(o.isMesh){mats.add(o.material);geos.add(o.geometry);}});
    let md=0,gd=0;for(const m of mats)m.addEventListener('dispose',()=>md++);for(const g of geos)g.addEventListener('dispose',()=>gd++);
    q=quality;scene.update(0,eye);assert.equal(current(),old);assert.deepEqual(solid(),boxes);await scene.ready;
    const obj=current(),profile=profiles.find(p=>p.id===selected);assert.equal(obj.userData.placementId,id);assert.equal(obj.userData.assetVariantId,selected);
    assert.equal(scene.group.children.length,1);assert.deepEqual(obj.position,pos);assert.deepEqual(new THREE.Box3().setFromObject(obj),bounds);assert.deepEqual(solid(),boxes);
    let draws=0,tris=0;obj.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
    assert.equal(draws,3);assert.equal(tris,profile.triangles);assert.equal(qLibrary.usage().bytes,profile.bytes);assert.equal(old.parent,null);assert.equal(md,mats.size);assert.equal(gd,geos.size);
   }
   q=2;scene.update(0,eye);await scene.ready;assert.equal(current().userData.assetVariantId,family.high);
   scene.update(0,V3(x+37,eye.y,z));await scene.ready;assert.equal(current().userData.assetVariantId,id,'far civic arcade detail falls back to original');
   assert.deepEqual(solid(),boxes);
   scene.update(0,V3(x+500,eye.y+200,z+500));assert.equal(scene.mounted,0);assert.equal(qLibrary.usage().bytes,0);assert.equal(qLibrary.usage().triangles,0);assert.equal(solid().length,0);
   scene.dispose();assert.equal(ps.size,0);assert.equal(local.children.length,0);
  }
 }
 console.log('5 actual Kharuun/Chandra ceramic arcade rows, overhead clearance/quality/region/pier collision/eviction PASS',JSON.stringify(profiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
}

// Both actual native devotional chamber placements preserve the original
// arrangement. The decoded extra vertices stay above ordinary walk height;
// no altered floor, seat, original Hush channel or post footprint.
{
 const {ASSET_QUALITY}=await import('../js/asset-quality.js');
 const {SANCTUARY_MODELS}=await import('../js/halden-sanctuary-plan.js');
 const {NORTH_PROP_ROWS}=await import('../js/chandra.js');
 const {height:chandraHeight}=await import('../js/chandra-data.js');
 const id='listener-cell',family=ASSET_QUALITY[id],profiles=[id,family.medium,family.high].map(x=>manifest.find(a=>a.id===x));
 assert.ok(profiles[1].triangles>profiles[0].triangles&&profiles[1].triangles<=2600);
 assert.ok(profiles[2].triangles>profiles[1].triangles&&profiles[2].triangles<=4300&&profiles[2].bytes<80000);
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const vertices=l=>{const a=[];l.scene.traverse(m=>{if(m.isMesh){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)a.push([p.getX(i),p.getY(i),p.getZ(i)]);}});return a;};
 const key=p=>p.map(x=>x.toFixed(5)).join(',');
 const low=await qLibrary.get(id),base=new Set(vertices(low).map(key));low.release();
 for(const selected of [family.medium,family.high]){
  const l=await qLibrary.get(selected),all=vertices(l),keys=new Set(all.map(key)),extra=all.filter(v=>!base.has(key(v)));
  for(const p of base)assert.ok(keys.has(p),'original sacred arrangement vertices retained');
  assert.ok(extra.length>100&&extra.every(v=>v[1]>=2.7-1e-5),'all new relief is strictly above common walk height');
  assert.ok(extra.some(v=>v[1]>3.56&&v[1]<3.8),'actual underside joinery geometry');
  l.release();assert.equal(qLibrary.usage().bytes,0);
 }
 for(const [zone,rows,ground,count] of [['city',SANCTUARY_MODELS,()=>0,0],['chandra',NORTH_PROP_ROWS,chandraHeight,6]]){
  const selected=rows.filter(r=>r.id===id);assert.equal(selected.length,1);
  const row=selected[0],local=new THREE.Group(),ps=new Set();let q=0;
  const scene=placeAssets({parent:local,zone,rows:[row],ground,quality:()=>q,manifest:qLibrary.listing,acquire:qLibrary.get,provide:(_z,f)=>{ps.add(f);return()=>ps.delete(f);}});
  const [x,z]=row.at,eye=V3(x,row.y??ground(x,z),z),current=()=>scene.group.children[0],solid=()=>{const b=[];for(const f of ps)f(x,z,10,b);return b;};
  scene.update(0,eye);await scene.ready;const first=current(),pos=first.position.clone(),bounds=new THREE.Box3().setFromObject(first),boxes=solid();assert.equal(boxes.length,count);
  for(const [quality,variant] of [[1,family.medium],[2,family.high],[0,id]]){
   const old=current(),geos=new Set(),mats=new Set();old.traverse(o=>{if(o.isMesh){geos.add(o.geometry);mats.add(o.material);}});
   let gd=0,md=0;for(const g of geos)g.addEventListener('dispose',()=>gd++);for(const m of mats)m.addEventListener('dispose',()=>md++);
   q=quality;scene.update(0,eye);assert.equal(current(),old);assert.deepEqual(solid(),boxes);await scene.ready;
   const obj=current(),profile=profiles.find(p=>p.id===variant);assert.equal(obj.userData.placementId,id);assert.equal(obj.userData.assetVariantId,variant);
   assert.deepEqual(obj.position,pos);assert.deepEqual(new THREE.Box3().setFromObject(obj),bounds);assert.deepEqual(solid(),boxes);
   let draws=0,tris=0;obj.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
   assert.equal(draws,3);assert.equal(tris,profile.triangles);assert.equal(qLibrary.usage().bytes,profile.bytes);assert.equal(old.parent,null);assert.equal(gd,geos.size);assert.equal(md,mats.size);
  }
  q=2;scene.update(0,eye);await scene.ready;assert.equal(current().userData.assetVariantId,family.high);
  scene.update(0,V3(x+25,eye.y,z));await scene.ready;assert.equal(current().userData.assetVariantId,id);assert.deepEqual(solid(),boxes);
  scene.update(0,V3(x+500,eye.y,z+500));assert.equal(scene.mounted,0);assert.equal(qLibrary.usage().bytes,0);assert.equal(qLibrary.usage().triangles,0);assert.equal(solid().length,0);
  scene.dispose();assert.equal(ps.size,0);assert.equal(local.children.length,0);
 }
 console.log('2 native Listener chambers tier geometry and collision/disposal PASS',JSON.stringify(profiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
}

// Forgotten Reach's actual native path entrance retains its open six-metre
// aperture and original two-pier collider at every selected quality. Test
// real source geometry and collision rather than a showroom-only profile.
{
 const {ASSET_QUALITY,compatibleQualityAsset}=await import('../js/asset-quality.js');
 const id='ruin-arch',family=ASSET_QUALITY[id],row=REACH_PLACES.find(q=>q.id===id);
 assert.deepEqual(row.at,[783,-598]);assert.equal(row.range,420);assert.equal(row.boxes.length,2);
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const regional=acquireRegional(KHARUUN_VARIANTS,qLibrary.get,{listing:qLibrary.listing});
 const profiles=[id,family.medium,family.high].map(i=>manifest.find(a=>a.id===i));
 assert.equal(profiles[0].triangles,1312);
 assert.ok(compatibleQualityAsset(profiles[0],profiles[1])&&compatibleQualityAsset(profiles[0],profiles[2]));
 assert.ok(profiles[1].triangles>1312&&profiles[1].triangles<=1650);
 assert.ok(profiles[2].triangles>profiles[1].triangles&&profiles[2].triangles<=1950);
 assert.ok(profiles.every(a=>a.draws===3&&a.bytes<=52*1024&&a.family==='kharuun'));
 let q=0;
 const scene=placeAssets({parent,zone:'kharuun',rows:[row],ground:height,provide,quality:()=>q,acquire:regional,manifest:qLibrary.listing});
 const [x,z]=row.at,eye=V3(x,height(x,z)+1.7,z+5),current=()=>scene.group.children[0];
 const solid=()=>{const b=[];for(const f of providers)f(x,z,12,b);return b;};
 scene.update(0,eye);await scene.ready;
 const originalAt=current().position.clone(),boxes=solid();assert.equal(boxes.length,2);
 function geometry(profile){
  const model=current();assert.equal(model.userData.assetVariantId,profile.id);assert.equal(model.userData.placementId,id);
  assert.deepEqual(model.position,originalAt);assert.deepEqual(solid(),boxes);
  let tris=0,draws=0;model.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  assert.equal(tris,profile.triangles);assert.equal(draws,3);assert.equal(qLibrary.usage().bytes,profile.bytes);
  model.updateMatrixWorld(true);
  const ray=dx=>new THREE.Raycaster(V3(x+dx,originalAt.y+1.7,z+3),V3(0,0,-1),0,6).intersectObject(model,true).length;
  for(const dx of [-2.75,-1.5,0,1.5,2.75])assert.equal(ray(dx),0,'original clear pedestrian aperture '+dx);
  for(const dx of [-3.8,3.8])assert.ok(ray(dx)>0,'original visible pier '+dx);
 }
 geometry(profiles[0]);
 for(const [quality,profile] of [[1,profiles[1]],[2,profiles[2]],[0,profiles[0]],[2,profiles[2]]]){
  const old=current(),materials=new Set(),geometries=new Set();old.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry);}});
  let md=0,gd=0;for(const m of materials)m.addEventListener('dispose',()=>md++);for(const g of geometries)g.addEventListener('dispose',()=>gd++);
  q=quality;scene.update(0,eye);assert.equal(current(),old);assert.deepEqual(solid(),boxes);
  await scene.ready;geometry(profile);assert.equal(scene.group.children.length,1);
  assert.equal(old.parent,null);assert.equal(gd,geometries.size);assert.equal(md,materials.size);
 }
 scene.update(0,V3(x+60,eye.y,z));await scene.ready;geometry(profiles[0]);
 scene.update(0,V3(x+700,eye.y,z));assert.equal(scene.mounted,0);assert.equal(solid().length,0);assert.equal(qLibrary.usage().bytes,0);
 scene.dispose();assert.equal(parent.children.length,0);assert.equal(providers.size,0);
 console.log('Forgotten Reach native arch quality, open aperture and lease eviction PASS',JSON.stringify(profiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
}

// At Ashwater the actual market placement uses the same authored family and
// original frontier finish, with canonical bounds and solid footprint.
{
 const {ASSET_QUALITY,compatibleQualityAsset}=await import('../js/asset-quality.js');
 const id='kharuun-stall',family=ASSET_QUALITY[id],row=KHARUUN_PLACES.find(q=>q.id===id);
 assert.deepEqual(row.at,[-12,14]);assert.equal(row.turn,2);
 const profiles=[id,family.medium,family.high].map(i=>manifest.find(a=>a.id===i));
 assert.equal(profiles[0].triangles,545);assert.ok(compatibleQualityAsset(profiles[0],profiles[1])&&compatibleQualityAsset(profiles[0],profiles[2]));
 assert.ok(profiles[1].triangles>545&&profiles[1].triangles<=800&&profiles[2].triangles>profiles[1].triangles&&profiles[2].triangles<=1050);
 assert.ok(profiles.every(a=>a.draws===2&&a.bytes<=24*1024));
 const qLibrary=createAssetLibrary({fetcher:read,root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
 const regional=acquireRegional(KHARUUN_VARIANTS,qLibrary.get,{listing:qLibrary.listing});let q=0;
 const scene=placeAssets({parent,zone:'kharuun',rows:[row],ground:height,provide,quality:()=>q,manifest:qLibrary.listing,
  acquire:async (id, options)=>{const lease=await regional(id, options);assert.equal(lease.sourceId,id);assert.equal(lease.variant.id,KHARUUN_VARIANTS['kharuun-stall']);return lease;}});
 const [x,z]=row.at,eye=V3(x,height(x,z)+1.7,z+5),current=()=>scene.group.children[0];
 const solid=()=>{const b=[];for(const f of providers)f(x,z,3,b);return b;};
 scene.update(0,eye);await scene.ready;const originalAt=current().position.clone(),boxes=solid();assert.equal(boxes.length,1);
 for(const [quality,profile] of [[1,profiles[1]],[2,profiles[2]],[0,profiles[0]],[2,profiles[2]]]){
  const old=current(),materials=new Set(),geometries=new Set();old.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry);}});
  let md=0,gd=0;for(const m of materials)m.addEventListener('dispose',()=>md++);for(const g of geometries)g.addEventListener('dispose',()=>gd++);
  q=quality;scene.update(0,eye);assert.equal(current(),old);assert.deepEqual(solid(),boxes);await scene.ready;
  const model=current();assert.equal(model.userData.assetVariantId,profile.id);assert.equal(model.userData.placementId,id);
  assert.deepEqual(model.position,originalAt);assert.deepEqual(solid(),boxes);assert.equal(scene.group.children.length,1);
  let tris=0,draws=0;model.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  assert.equal(tris,profile.triangles);assert.equal(draws,2);assert.equal(qLibrary.usage().bytes,profile.bytes);
  assert.equal(old.parent,null);assert.equal(md,materials.size);assert.equal(gd,geometries.size);
 }
 scene.update(0,V3(x+30,eye.y,z));await scene.ready;assert.equal(current().userData.assetVariantId,id);assert.deepEqual(solid(),boxes);
 scene.update(0,V3(x+500,eye.y,z));assert.equal(scene.mounted,0);assert.equal(solid().length,0);assert.equal(qLibrary.usage().bytes,0);
 scene.dispose();assert.equal(parent.children.length,0);assert.equal(providers.size,0);
 console.log('Ashwater real stall native quality/collision/finish/eviction PASS',JSON.stringify(profiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
}

// Original #420 unnamed resident/worker figures use actual native site rows.
{
 const rows=KHARUUN_PLACES.filter(r=>r.id.startsWith('civilian-'));
 assert.deepEqual(rows.map(r=>r.id).sort(),['civilian-elder','civilian-mechanic','civilian-porter','civilian-scholar']);
 const previous={'civilian-elder':'market-vendor','civilian-mechanic':'dockhand'};
 for(const row of rows.filter(r=>previous[r.id])){
   const prior=manifest.find(e=>e.id===previous[row.id]);assert.deepEqual(row.boxes,[[...prior.collision.min,...prior.collision.max]]);
 }
 let q=0, acquired=[];
 const scene=placeAssets({provide,parent,zone:'kharuun',rows,ground:height,quality:()=>q,manifest:library.listing,
   acquire:async(id,opts)=>{const lease=await acquireKharuun(id,opts);acquired.push({id,clips:lease.animations.map(c=>c.name)});return lease;}});
 const pose=o=>{const a=[];o.traverse(n=>{if(n!==o)a.push(...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray());});return a;};
 for(const row of rows){
   const [x,z]=row.at,camera={x,y:height(x,z)+1.7,z:z+4},base=manifest.find(e=>e.id===row.id);
   let canonical=null;
   for(q of [0,1,2,3]){
     scene.update(.1,camera);await scene.ready;
     const o=scene.group.children.find(m=>m.position.x===x&&m.position.z===z);
     const id=row.id+['','-medium','-high','-high'][q],entry=manifest.find(e=>e.id===id);
     assert.equal(o?.userData.placementId,row.id);assert.equal(o?.userData.assetVariantId,id);
     assert.ok(acquired.some(a=>a.id===id&&a.clips.includes(row.clip)),'actual selected asset includes authored role clip');
     let draws=0,tris=0;o.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});
     assert.equal(draws,9);assert.equal(tris,entry.triangles);
     const first=pose(o);scene.update(.39,camera);const second=pose(o);
     assert.ok(first.some((n,i)=>Math.abs(n-second[i])>1e-5),'authored role clip actually animates in native placement '+row.id);
     const boxes=[];for(const f of providers)f(x,z,.1,boxes);
     const expected=placedBoxes(row.boxes||[[...base.collision.min,...base.collision.max]],[x,o.position.y,z],row.turn)[0];
     assert.deepEqual(boxes,[expected]);if(canonical)assert.deepEqual(boxes[0],canonical);canonical=boxes[0];
     assert.ok(scene.mounted<=2,'one role outside Ashwater; two existing slots inside');
   }
   scene.update(.1,{x:2000,y:0,z:2000});assert.equal(scene.mounted,0);assert.equal(library.usage().bytes,0);
 }
 scene.dispose();assert.equal(providers.size,0);assert.equal(parent.children.length,0);
 console.log('ok four native ambient role families: exact tier, clip animation, canonical collider and all leases released');
}
