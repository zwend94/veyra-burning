import { createHash } from 'node:crypto';
// Deferred orbital hulls: boot data must match the real hull, and mounting
// must be repeatable, colour-stable and leave nothing behind.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { source, HULL_TYPES } from '../tools/build-hull-plans.mjs'; // also resolves 'three'
const { G, THREE, V3, Kit, tints, rng } = await import('../js/core.js');
const { zoneRoot, solid } = await import('../js/world.js');
const { buildCapital } = await import('../js/capitals.js');
const { HULL_PLANS } = await import('../js/hull-plans.js');
const { createOrbitFacilities } = await import('../js/orbit-stream.js');
const { makeDockPlace } = await import('../js/orbit-facilities.js');

assert.equal(await readFile(new URL('../js/hull-plans.js', import.meta.url), 'utf8'), source(),
  'js/hull-plans.js is out of date: run node tools/build-hull-plans.mjs');

// The exposed jitter state is the original rng(7) stream, and skipping equals drawing.
{
  const start = tints.mark(), shade = () => { const k = new Kit(); k.box(0, 0, 0, 1, 1, 1, 0xffffff); return k.l[0].r; };
  const drawn = tints.replay(7, () => [shade(), shade(), shade()]), expected = rng(7);
  for (const value of drawn) assert.equal(value, 0.94 + expected() * 0.12);
  assert.equal(tints.replay(7, () => { tints.skip(2); return shade(); }), drawn[2]);
  assert.throws(() => tints.replay(7, () => { shade(); throw new Error('stop'); }), /stop/);
  assert.equal(tints.mark(), start, 'replay restores the live stream, also after a failure');
}

G.quality = 2; G.places = []; G.zone = 'stream-test';
const root = zoneRoot('stream-test'), meshes = () => { const list = []; root.traverse(o => { if (o.isMesh) list.push(o); }); return list; };
const shape = m => createHash('sha256').update(new Uint8Array(m.geometry.attributes.position.array.buffer, m.geometry.attributes.position.array.byteOffset, m.geometry.attributes.position.array.byteLength)).digest('hex');
const paint = m => [m.geometry.attributes.position.count, [...m.geometry.attributes.color?.array ?? []]], signature = () => meshes().map(paint);
for (const [i, type] of HULL_TYPES.filter(t => HULL_PLANS[t].dock).entries()) {
  const facilities = createOrbitFacilities({ zone: 'stream-test', root }), pos = V3(5000 * i, 100, 0), before = tints.mark();
  let dressed = 0, finished = 0;
  const { cap, place } = facilities.define({ id: type, name: type, type, pos, data: {}, radius: 200, lampColor: 0x336699, reach: [900, 900],
    dress({ kit, boxes, pos: p }) { dressed++; kit.box(0, 200, 0, 4, 4, 4, 0xffffff); boxes.push({ x0: p.x - 2, x1: p.x + 2, y0: p.y + 198, y1: p.y + 202, z0: -2, z1: 2 }); },
    finish() { finished++; } });
  const after = tints.mark();
  assert.equal(meshes().length, 0, `${type}: no geometry before the orbit mounts`);
  assert.equal(G.places.at(-1), place);
  assert.equal(place.boxes, cap.boxes, 'the place and hull share one live collision list');

  // Boot data equals what the hull itself would have produced.
  const hull = tints.replay(before, () => buildCapital(type));
  assert.deepEqual(cap.dock, JSON.parse(JSON.stringify(hull.dock)));
  assert.equal(cap.boxes.length, hull.boxes.length + 2, 'hull, mouth field and one ornament');
  hull.boxes.forEach((b, n) => assert.deepEqual(cap.boxes[n], { x0: b.x0 + pos.x, y0: b.y0 + pos.y, z0: b.z0 + pos.z, x1: b.x1 + pos.x, y1: b.y1 + pos.y, z1: b.z1 + pos.z }));
  const direct = makeDockPlace('stream-test', type, { ...cap, dock: hull.dock }, {}, { lampColor: 0x336699 });
  assert.deepEqual({ pads: place.pads, spots: place.spots, nodes: place.nodes }, { pads: direct.pads, spots: direct.spots, nodes: direct.nodes });
  const mouth = hull.dock.mouth, near = [...solid(pos.x + mouth[0], place.y + 2, pos.z + mouth[2], 2)];
  assert(near.some(b => b.foot), 'the pedestrian field is solid before the hull exists');

  // Mounts are repeatable, colour-stable and fully released.
  const kiosk = new THREE.Group(); cap.fore.add(kiosk);
  let first, disposed = 0, tracked = 0;
  for (let visit = 0; visit < 10; visit++) {
    place.sh = true;
    facilities.load(); facilities.load();
    assert.equal(tints.mark(), after, 'mounting does not shift later scenery tints');
    const now = signature();
    first ??= now;
    const boot = []; for (const part of ['fore', 'aft']) hull[part].traverse(o => { if (o.isMesh) boot.push(paint(o)); });
    if (!visit) assert.deepEqual([cap.fore, cap.aft].flatMap(o => { const l = []; o.traverse(m => { if (m.isMesh) l.push(paint(m)); }); return l; }), boot, `${type}: painted as it was at boot`);
    if (!visit) assert.deepEqual([cap.fore, cap.aft].flatMap(o => { const l = []; o.traverse(m => { if (m.isMesh) l.push(shape(m)); }); return l; }), ['fore', 'aft'].flatMap(part => { const l = []; hull[part].traverse(o => { if (o.isMesh) l.push(shape(o)); }); return l; }), `${type}: every vertex as it was at boot`);
    assert.deepEqual(now, first, `${type}: visit ${visit} looks the same`);
    assert.equal(place.sh, false);
    assert(meshes().every(m => !m.castShadow));
    for (const m of meshes()) { tracked++; m.geometry.addEventListener('dispose', () => disposed++); }
    facilities.unload(); facilities.unload();
    assert.equal(meshes().length, 0);
    assert.equal(disposed, tracked, 'every mounted geometry is disposed exactly once');
    assert.equal(kiosk.parent, cap.fore, 'content on a permanent anchor survives');
    assert.equal(cap.boxes.length, hull.boxes.length + 2, 'collision does not grow between visits');
  }
  assert.equal(dressed, 11); assert.equal(finished, 10);
}

// A failed mount rolls back completely and can be retried.
{
  let fail = false;
  const facilities = createOrbitFacilities({ zone: 'stream-test', root });
  facilities.define({ id: 'whole', name: 'Whole', type: 'lighter', pos: V3(), data: {}, radius: 1 });
  facilities.define({ id: 'faulty', name: 'Faulty', type: 'lighter', pos: V3(), data: {}, radius: 1, dress() { if (fail) throw new Error('dress failed'); } });
  assert.throws(() => facilities.define({ id: 'whole', name: 'Again', type: 'lighter', pos: V3(), data: {} }), /already defined/);
  assert.throws(() => facilities.define({ id: 'other', name: 'Other', type: 'unlisted', pos: V3(), data: {} }), /No hull plan/);
  assert.throws(() => facilities.define({ id: 'other', name: 'Other', type: 'relay', pos: V3(), data: {} }), /no dock/);
  fail = true; const mark = tints.mark();
  assert.throws(() => facilities.load(), /dress failed/);
  assert.equal(facilities.mounted, false); assert.equal(meshes().length, 0); assert.equal(tints.mark(), mark);
  fail = false; facilities.load(); assert(meshes().length > 0);
  facilities.unload(); assert.equal(meshes().length, 0);
}
// Veyra's own fleet uses the same hulls: nothing is built before the first
// ascent, and a destroyed hull's anchors keep their pose across a remount.
{
  globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: (t, k) => k === 'measureText' ? () => ({ width: 1 }) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: () => true }) }), getElementById: () => null };
  const { buildSpace, loadSpaceHulls, releaseSpaceHulls, caps, CAPS } = await import('../js/space.js');
  buildSpace();
  const count = c => { let n = 0; for (const o of [c.fore, c.aft, c.spin]) o?.traverse(m => { if (m.isMesh) n++; }); return n; };
  const fleet = Object.values(caps).filter(c => c.id !== 'zenith');
  assert.equal(fleet.length, Object.keys(CAPS).length - 1);
  for (const c of fleet) {
    const hull = tints.replay(0, () => buildCapital(c.type));
    assert.equal(count(c), 0); assert.deepEqual([c.r, c.length, c.defs], [hull.r || hull.length / 2, hull.length, JSON.parse(JSON.stringify(hull.subs))]);
    assert.equal(!!c.spin, !!hull.spin); assert.equal(c.boxes.length, hull.boxes.length + (hull.dock ? 1 : 0));
  }
  caps.vigil.fore.position.set(1, 2, 3); caps.vigil.alive = caps.vigil.group.visible = false;
  for (let i = 0; i < 2; i++) { loadSpaceHulls(); loadSpaceHulls(); assert(fleet.every(c => count(c) >= 2)); releaseSpaceHulls(); releaseSpaceHulls(); assert(fleet.every(c => count(c) === 0)); }
  assert.deepEqual([caps.vigil.fore.position.toArray(), caps.vigil.alive, caps.vigil.group.visible], [[1, 2, 3], false, false], 'a destroyed hull stays destroyed');
}
console.log('orbit stream: plans, collision, tint, 10-visit cleanup and rollback ok');
process.exit(0);
