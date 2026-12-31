import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { imp } from './node-dom.mjs';
const { STARFIGHTERS } = await imp('starfighter-catalog.js');
const { VEH, buildShip } = await imp('ships.js');
const { THREE, G, V3 } = await imp('core.js');
const { buyHull, fitOf, spec, hullClass, shipOffer } = await imp('fleet.js');
const { commissionFighter, commissionedFighter } = await imp('capital-command.js');
const { upgrade } = await imp('saves.js');
const { makeVehicle, removeVehicle } = await imp('player.js');
const yard = { id: 'cinder', zone: 'space' };
const state = { v: 2, story: 8, credits: 1000000, owned: ['kestrel'], ship: 'kestrel', flags: { capitalFleet: {
  owned: { ark: { owned: true }, horizon: { owned: true } }, active: 'ark',
} } };
Object.assign(G, { zone: 'space', quality: 0, vehicles: [], upgrades: {}, flags: {}, owned: ['kestrel'], cargo: {} });
const shapes = new Set(), tiers = new Map();
for (const [id, d] of Object.entries(STARFIGHTERS)) {
  tiers.set(d.tier, (tiers.get(d.tier) ?? 0) + 1);
  assert.equal(VEH[id], d);
  assert.equal(hullClass(id), 'fighter');
  assert.equal(shipOffer(state, VEH, id, { zone: 'space', id: 'anywhere' }).listed, false);
  assert.ok(buyHull(state, VEH, id, yard).ok);
  const spent = state.credits;
  assert.equal(buyHull(state, VEH, id, yard).ok, false);
  assert.equal(state.credits, spent);
  fitOf(state, id).preset = 2;
  assert.ok(commissionFighter(state, d.tier === 1 ? 'horizon' : 'ark', id).ok);
  assert.equal(spec(d, state.fleet[id]).hull, d.hull);
  assert.equal(spec(d, state.fleet[id]).sensor, d.sensor ?? 1);

  let previous = 0;
  const triangles = [];
  for (const quality of [0, 1, 2]) {
    const g = buildShip(id, { quality });
    assert.equal(g.userData.quality, quality);
    assert.equal(g.children.length, 2);
    const h = createHash('sha256');
    let count = 0;
    for (const mesh of g.children) {
      const p = mesh.geometry.attributes.position;
      assert.ok(p.array.every(Number.isFinite));
      count += (mesh.geometry.index?.count ?? p.count) / 3;
      h.update(Buffer.from(p.array.buffer, p.array.byteOffset, p.array.byteLength));
    }
    const shape = h.digest('hex');
    assert.ok(!shapes.has(shape), id + ' needs a distinct shell and distinct quality tiers');
    shapes.add(shape);
    assert.ok(count > previous && count <= 6000, `${id} q${quality} triangles ${count}`);
    const box = new THREE.Box3().setFromObject(g);
    assert.ok(box.max.x < d.half[0] + .6 && box.max.z < d.half[1] + .6 && -box.min.z < d.half[1] + .6, JSON.stringify([id, box]));
    assert.ok(Math.abs(box.min.y + d.rest) < .025, id + ' sits on the pad without clipping');
    assert.ok(d.guns.every(v => box.clone().expandByScalar(.2).containsPoint(V3(...v))));
    triangles.push(count);
    previous = count;
  }
  G.owned = state.owned;
  const flown = makeVehicle(id, 'space', V3(0, d.rest, 0), 0, true);
  assert.equal(flown.inner.userData.type, id, 'real flight instantiates this shell');
  assert.equal(flown.D.missiles, d.missiles);
  assert.equal(flown.flames.length, d.engines.length);
  removeVehicle(flown);
  console.log(id, triangles.join('/'), 'triangles at Low/Medium/Ultra');
}
assert.deepEqual([...tiers], [[1, 2],[2, 2],[3, 2],[4, 2]]);
const reopened = upgrade(JSON.parse(JSON.stringify(state)), VEH);
assert.equal(reopened.credits, state.credits);
for (const id of Object.keys(STARFIGHTERS)) {
  assert.equal(reopened.fleet[id].preset, 2);
  assert.deepEqual(commissionedFighter(reopened, id), commissionedFighter(state, id));
}
console.log('PASS four tiers, eight unique models and mission roles, Low flight geometry, sale, fitted runtime, berth and Format-2');
