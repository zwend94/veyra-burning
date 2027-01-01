// The eighteen physical helms share a chair, console, collision and deck-local pose.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, THREE, Kit, mats, rng, scratchKits } = await imp('core.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js');
const { captainHelmLayout, captainHelmPose } = await imp('capital-viewport.js');
const { createCapitalInterior, dressCaptainHelm } = await imp('capital-interior.js');
const { CAPITAL_HULLS, CAPITAL_TIERS } = await imp('capital-catalog.js');
const { deckPlan } = await imp('capital-minimap.js');
const { registerOrbit } = await imp('universe.js');
const { groundAt, solid } = await imp('world.js');
const no = () => {};
registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: p => ({ ok: p.cap.faction === 'civil' }) });
buildSpace();
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, places: [], handles: [], vehicles: [], cargo: {}, credits: 0,
  player: { alive: true }, api: { dockedAt: () => 'owned-capital-berth', removeEnts: no, interact: o => ({ ...o, remove: no }), save: no, busy: () => false } });
const rows = [], widths = new Map();
let leases = 0, releases = 0, activations = 0;
const acquire = async () => {
  leases++;
  return { scene: new THREE.Group(), animations: [], release: () => releases++ };
};
for (const [id, definition] of Object.entries(CAPITAL_HULLS)) {
  G.flags = { capitalFleet: { owned: { [id]: { owned: true } }, active: id } };
  const facility = createCapitalFacility({ caps, definitions: CAPS, state: G, onHelm: () => activations++ });
  assert.ok(facility.sync('space'), id);
  const b = facility.berth, local = p => p.clone().sub(b.cap.pos);
  const layout = captainHelmLayout(b), pose = captainHelmPose(b), seat = local(pose.seat), eye = local(pose.eye), approach = local(pose.approach);
  assert.equal(layout.tier, CAPITAL_TIERS.indexOf(definition.tier));
  widths.set(layout.tier, layout.width);
  assert.ok(pose.approach.equals(b.pl.spots.briefCapitalHelm), id + ' the physical approach is the existing interaction destination');
  const handle = G.handles.find(h => h.label === 'Take the helm');
  assert.ok(handle && handle.pos.distanceTo(pose.approach) <= 1.01, id + ' ordinary interaction at chair');
  assert.ok(Math.hypot(handle.pos.x - pose.seat.x, handle.pos.z - pose.seat.z) < handle.r, id + ' reachable chair');
  handle.f();
  const room = deckPlan(b).rooms.find(r => layout.glass.z >= r.z0 && layout.glass.z < r.z1 && (r.kind === 'bridge' || r.kind === 'quarterdeck'));
  assert.ok(room, id + ' dedicated forward bridge or corvette quarterdeck');
  assert.ok(layout.glass.z < layout.consoleZ && layout.consoleZ < seat.z && seat.z < approach.z, id + ' chair faces console and bow viewport');
  assert.equal(pose.yaw, Math.PI);
  assert.ok(Math.abs(seat.z - eye.z - .25) < .001, id + ' eye clears the seated head forward');
  assert.ok(eye.y > layout.floor + 1.46 && eye.y > layout.glass.y - layout.glass.h / 2 &&
    eye.y < layout.glass.y + layout.glass.h / 2, id + ' seated view clears console and viewport sill');
  assert.equal(groundAt(pose.approach.x, pose.approach.y + 1.8, pose.approach.z), pose.approach.y, id + ' clear floor at approach');
  assert.ok(!solid(pose.approach.x, pose.approach.y + 1, pose.approach.z, .45, .8).length, id + ' unobstructed walk-up interaction');
  for (const box of layout.boxes) {
    assert.ok(box.x0 > room.x0 && box.x1 < room.x1 && box.z0 > room.z0 && box.z1 < room.z1);
    assert.ok(b.cap.boxes.some(k => Math.abs(k.x0 - box.x0 - b.cap.pos.x) < .001 && Math.abs(k.z0 - box.z0 - b.cap.pos.z) < .001 &&
      Math.abs(k.x1 - box.x1 - b.cap.pos.x) < .001 && Math.abs(k.z1 - box.z1 - b.cap.pos.z) < .001), id + ' accurate physical furniture collision');
  }
  const fit = createCapitalInterior({ berth: b, quality: () => 0, acquire });
  await fit.ready;
  // The first render at the seated eye must mount the bridge, not an aft passage.
  fit.update(pose.eye);
  assert.equal(fit.sections.filter(s => s.built).length, 1, id + ' preserves one streamed section per update');
  const section = fit.sections.find(s => s.room.id === room.id);
  assert.ok(section?.built && section.group.visible, id + ' chair and console rendered within native bridge section');
  assert.ok(fit.rows.some(r => r.id === 'station-helm' && Math.abs(r.x - layout.x) < .001 && Math.abs(r.z - layout.consoleZ) < .001), id + ' licensed instrument integrated into new console');
  const triangles = section.meshes.reduce((sum, m) => sum + (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3, 0);
  assert.ok(triangles > 1000, id + ' complete bridge section geometry');
  const helmGeometry = scratchKits(() => {
    const K = new Kit(rng(1));
    dressCaptainHelm(K, layout, { rib: 0x777777, trim: 0xb4b4b4, shade: 0x222222, panel: 0x666666, upper: 0x999999, accent: 0x40c8d0 });
    return K.build({ mat: mats.hull, compact: true, cast: false });
  });
  let added = 0, draws = 0;
  helmGeometry.traverse(m => { if (!m.geometry) return; draws++; added += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; m.geometry.dispose(); });
  assert.ok(added > 250 && added < 2400 && draws <= 2, id + ' bounded authored helm geometry in existing section batches: ' + added);
  rows.push({ id, chair: seat.toArray().map(v => v.toFixed(2)).join(','), width: layout.width.toFixed(2), triangles, added });
  fit.dispose(); facility.clear();
  assert.equal(leases, releases, 'interior leases released');
}
assert.equal(activations, 26);
assert.equal(widths.size, 6);
for (let i = 1; i < widths.size; i++) assert.ok(widths.get(i) > widths.get(i - 1));
console.table(rows);
console.log('PASS all twenty-six physical captain helms: live approach, furniture/viewport alignment, tier scale, bounded scene geometry and disposal');
