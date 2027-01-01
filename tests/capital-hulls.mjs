// Every capital hull, built and mounted for real: class length, bounded buffers, hull collision
// kept out of the rooms, a clear docking approach, and a physical walk from the pad to every service.
// Native geometry and collision only; no rendered or device claim.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js'), { buildCapital } = await imp('capitals.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js');
const S = await imp('capital-state.js'), { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { PLANNED_HULLS, PLANS, builderName, hullProbe } = await imp('capital-hulls.js');
const { registerOrbit } = await imp('universe.js');
const { groundAt, solid, moveBody } = await imp('world.js');
const { hullFor } = await imp('fleet-detail-data.js');
const noop = () => {};

const ids = Object.keys(CAPITAL_HULLS), only = process.argv[2];
assert.equal(ids.length, 26);
assert.deepEqual([...S.CAPITAL_AVAILABLE], ids, 'every catalogue hull has a runtime');
assert.equal(PLANNED_HULLS.length, 11);
assert.equal(new Set(PLANNED_HULLS.map(id => PLANS[id].rooms.join())).size, 11, 'each planned hull has its own deck plan');

// Every drawn exterior triangle, rings and domes included, stays out of the walkable rooms.
for (const id of PLANNED_HULLS) {
  let inside = 0, drawn = 0;
  hullProbe.exterior = (ship, dock) => {
    for (const kit of [ship.F, ship.A]) {
      const add = kit.add.bind(kit);
      kit.add = (...args) => {
        add(...args);
        const p = (args[8]?.glow ? kit.g : kit.l).at(-1).p;
        for (let i = 0; i < p.length; i += 9) {
          const lo = [0, 1, 2].map(j => Math.min(p[i + j], p[i + 3 + j], p[i + 6 + j])), hi = [0, 1, 2].map(j => Math.max(p[i + j], p[i + 3 + j], p[i + 6 + j]));
          drawn++;
          if (dock.areas.some(a => lo[0] < a.x1 - .3 && hi[0] > a.x0 + .3 && lo[1] < a.y1 - .3 && hi[1] > a.y0 + .3 && lo[2] < a.z1 - .3 && hi[2] > a.z0 + .3)) inside++;
        }
      };
    }
  };
  buildCapital(builderName(id), 2);
  assert.ok(drawn > 1000, id + ' exterior was watched');
  assert.equal(inside, 0, id + ' exterior triangles inside a room');
}
hullProbe.exterior = null;

registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: pl => ({ ok: pl.cap.faction === 'civil' }) });
buildSpace();
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, prologueActive: false, crossing: false, player: { alive: true },
  places: G.places || [], handles: [], credits: 0, api: { dockedAt: () => 'zenith', removeEnts: noop, interact: o => ({ ...o, remove: noop }) } });

const fingerprints = new Set(), rows = [];
for (const id of ids) {
  if (only && id !== only) continue;
  const d = CAPITAL_HULLS[id], model = buildCapital(builderName(id), 2);
  let bytes = 0, tris = 0, meshes = 0, z0 = Infinity, z1 = -Infinity, x1 = 0, y0 = Infinity, y1 = -Infinity;
  const buffers = new Set();
  for (const g of [model.fore, model.aft]) g.traverse(o => {
    if (!o.geometry) return; meshes++;
    const p = o.geometry.getAttribute('position');
    tris += (o.geometry.index?.count ?? p.count) / 3;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      z0 = Math.min(z0, z); z1 = Math.max(z1, z); x1 = Math.max(x1, Math.abs(x)); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (const a of Object.values(o.geometry.attributes)) if (!buffers.has(a.array.buffer)) { buffers.add(a.array.buffer); bytes += a.array.buffer.byteLength; }
  });
  const span = z1 - z0;
  rows.push({ id, tier: d.tier, length: d.length, span: Math.round(span), width: Math.round(x1 * 2), height: Math.round(y1 - y0), tris, MB: +(bytes / 1048576).toFixed(2) });
  assert.ok(meshes <= 4, id + ' draws at most four meshes, got ' + meshes);
  assert.ok(bytes < 8 * 1048576, id + ' attribute buffers ' + bytes); // the existing corvette bound
  if (PLANS[id] || id==='sovereign-carrier') assert.ok(Math.abs(span - d.length) <= d.length * .08, `${id} exterior matches class length: ${span.toFixed(0)} vs ${d.length}`);
  fingerprints.add([span, x1, y0, y1, tris].map(Math.round).join());
  for (const g of [model.fore, model.aft]) g.traverse(o => o.geometry?.dispose());

  // mount it as an owned berth and walk it
  G.flags = { capitalFleet: { owned: { [id]: { owned: true } }, active: id } };
  const facility = createCapitalFacility({ caps, definitions: CAPS, state: G });
  assert.ok(facility.sync('space'), id + ' berth mounts');
  const { cap, pl } = facility.berth, c = cap.pos;
  assert.equal(hullFor(cap) === null, id !== 'sentinel', id + ' carries no NPC exterior kit');
  if (PLANS[id]) {
    const detail = facility.berth.distanceDetail;
    assert.ok(detail.length, id + ' has a bounded exterior detail range');
    facility.updateDetail(c.clone().add(V3(cap.r + 600, 0, 0)), 0);
    for (const { geometry, baseCount } of detail)
      assert.ok(geometry.drawRange.count === baseCount && baseCount < geometry.attributes.position.count);
    facility.updateDetail(c.clone().add(V3(cap.r + 600, 0, 0)), 2);
    for (const { geometry } of detail) assert.equal(geometry.drawRange.count, Infinity);
    facility.updateDetail(c.clone().add(V3(cap.r + 1000, 0, 0)), 2);
    facility.updateDetail(c, 0);
    for (const { geometry } of detail) assert.equal(geometry.drawRange.count, Infinity);
  }
  assert.ok(pl.pads.length >= (id === 'resolute' ? 2 : 3));
  for (const p of pl.pads) { assert.equal(groundAt(p.x, p.y + 2, p.z), p.y, id + ' pad floor'); assert.ok(pl.contains ? pl.contains(p) : true); }
  for (let z = pl.mouth.z + 3; z < pl.mouth.z + 260; z += 4)
    assert.ok(!solid(pl.mouth.x, pl.mouth.y, z, 6, 6).some(b => !b.foot), `${id} clear aft approach at ${(z - pl.mouth.z).toFixed(0)} m`);
  const areas = cap.dock.areas;
  if (areas && cap.dock.hullFrom != null) for (const k of cap.boxes.slice(cap.dock.hullFrom, -1)) for (const a of areas) {
    const hit = k.x1 > a.x0 + c.x + .5 && k.x0 < a.x1 + c.x - .5 && k.z1 > a.z0 + c.z + .5 && k.z0 < a.z1 + c.z - .5 && k.y1 > a.y0 + c.y + .5 && k.y0 < a.y1 + c.y - .5;
    assert.ok(!hit, `${id} hull collision intrudes into a room: ${[k.x0 - c.x, k.x1 - c.x, k.y0 - c.y, k.y1 - c.y, k.z0 - c.z, k.z1 - c.z].map(Math.round)}`);
  }

  const body = { p: pl.spots.spawn.clone(), v: V3(), w: .36, h: 1.8, ground: true };
  const go = goal => {
    for (let i = 0; i < 9000; i++) {
      const dx = goal.x - body.p.x, dz = goal.z - body.p.z, len = Math.hypot(dx, dz);
      if (len < .2) return;
      body.v.set(5 * dx / len, -.2, 5 * dz / len); moveBody(body, Math.min(.05, len / 5));
      assert.ok(Math.abs(body.p.y - pl.y) < .6, `${id} walker left the deck near ${body.p.toArray().map(Math.round)}`);
    }
    assert.fail(`${id} route blocked toward ${[goal.x - c.x, goal.z - c.z].map(Math.round)} at ${[body.p.x - c.x, body.p.z - c.z].map(Math.round)}`);
  };
  const axis = z => V3(c.x, pl.y, z);
  const services = Object.entries(pl.spots).filter(([k]) => k.startsWith('brief')).sort((a, b) => b[1].z - a[1].z);
  assert.ok(services.some(([k]) => k === 'briefCapitalHangar') && services.some(([k]) => k === 'briefCapitalNav') && services.some(([k]) => k === 'briefCapitalBunk'), id + ' has hangar, bridge and quarters');
  go(axis(body.p.z));
  for (const [name, p] of services) {
    assert.ok(!solid(p.x, p.y + 1.1, p.z, .45, .8).some(b => !b.foot), `${id} ${name} stands in solid furniture`);
    assert.ok(pl.contains ? pl.contains(V3(p.x, p.y + 1.1, p.z)) : true, `${id} ${name} inside the berth`);
    go(axis(p.z)); go(p); go(axis(p.z));
  }
  // and all the way back to the pad
  go(axis(pl.mouth.z - 20));

  // the crowd graph reaches every service from the hangar
  if (PLANS[id]) {
    const near = q => pl.nodes.reduce((best, n, i) => Math.hypot(n[0] - q.x, n[2] - q.z) < Math.hypot(pl.nodes[best][0] - q.x, pl.nodes[best][2] - q.z) ? i : best, 0);
    const seen = new Set([near(pl.pads[0])]), queue = [...seen];
    while (queue.length) for (const n of pl.links[queue.shift()] || []) if (!seen.has(n)) { seen.add(n); queue.push(n); }
    for (const [name, p] of services) assert.ok(seen.has(near(p)), `${id} crowd graph does not reach ${name}`);
  }
  facility.clear();
  assert.equal(G.handles.length, 0); assert.equal(caps[S.CAPITAL_BERTH], undefined);
}
console.table(rows);
if (!only) assert.equal(fingerprints.size, 26, 'twenty-six distinct silhouettes');
console.log('PASS capital hulls: distinct class-length exteriors, clear approach, physical walk to every service');
