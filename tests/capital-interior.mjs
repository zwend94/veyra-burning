// The fit-out of every owned hull: each room and passage gets built, passages take the look of the room they
// lead to, no prop stands on a walking node or station, and nothing is left behind on disposal.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, THREE } = await imp('core.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js');
const { createCapitalInterior, THEMES, MODULE_KINDS } = await imp('capital-interior.js');
const { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { registerOrbit } = await imp('universe.js');
const noop = () => {};
registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: pl => ({ ok: pl.cap.faction === 'civil' }) });
buildSpace();
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, places: [], handles: [], vehicles: [], cargo: {}, credits: 0,
  player: { alive: true }, api: { dockedAt: () => 'owned-capital-berth', removeEnts: noop, interact: o => ({ ...o, remove: noop }), save: noop, busy: () => false } });

for (const [kind, theme] of Object.entries(THEMES)) for (const m of theme.mods) assert.ok(MODULE_KINDS.includes(m), `${kind} uses a known module ${m}`);

let leased = 0, released = 0;
const acquire = async () => {
  leased++;
  const scene = new THREE.Group(); scene.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()));
  return { scene, animations: [], release: () => released++ };
};
for (const id of Object.keys(CAPITAL_HULLS)) {
  G.flags = { capitalFleet: { owned: { [id]: { owned: true } }, active: id } };
  const facility = createCapitalFacility({ caps, definitions: CAPS, state: G }); assert.ok(facility.sync('space'), id);
  const berth = facility.berth, { cap, pl } = berth, o = cap.pos;
  const fit = createCapitalInterior({ berth, quality: () => 0, acquire }); await fit.ready;
  assert.ok(cap.group.children.includes(fit.group), id + ' rides with the hull');
  for (const section of fit.sections) {
    const r = section.room;
    fit.update(new THREE.Vector3(o.x + (r.x0 + r.x1) / 2, pl.y + 2, o.z + (r.z0 + r.z1) / 2));
    assert.ok(section.built && section.group.visible, `${id} ${r.id} is dressed where you stand`);
    assert.ok(section.meshes.length >= 1 && section.meshes.every(m => m.geometry.attributes.position.count > 60), `${id} ${r.id} has geometry`);
  }
  // Passages vary with their destination: the longest hulls must not repeat one corridor end to end.
  const passages = fit.sections.filter(s => s.room.corridor).map(s => [...s.modules].sort().join());
  if (passages.length >= 5) assert.ok(new Set(passages).size >= 3, `${id} passages differ (${new Set(passages).size} of ${passages.length})`);
  // Props and their collision keep clear of every walking node and every place you have to stand.
  for (const p of fit.rows) {
    if (!p.solid) continue;
    const clear = (x, z, what) => assert.ok(Math.abs(x - p.x) > p.solid[0] + .45 || Math.abs(z - p.z) > p.solid[2] + .45, `${id} ${p.id} at ${p.x.toFixed(1)},${p.z.toFixed(1)} blocks ${what}`);
    for (const n of pl.nodes) clear(n[0] - o.x, n[2] - o.z, 'a node');
    for (const [key, s] of Object.entries(pl.spots)) if (key.startsWith('briefCapital')) clear(s.x - o.x, s.z - o.z, key);
  }
  assert.ok(fit.rows.some(p => p.id === 'station-helm'), id + ' has a helm station');
  // Far from the ship nothing of the fit-out is drawn.
  fit.update(new THREE.Vector3(o.x + 900, pl.y + 200, o.z + 900));
  assert.ok(fit.sections.every(s => !s.group.visible), id + ' hidden from outside');
  fit.dispose(); fit.dispose();
  assert.ok(!cap.group.children.includes(fit.group), id + ' removed');
  assert.equal(released, leased, id + ' releases every lease');
  facility.clear();
}
// A model that arrives after the ship is gone is handed straight back.
G.flags = { capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel' } };
const facility = createCapitalFacility({ caps, definitions: CAPS, state: G, fitOut: ({ berth }) => createCapitalInterior({ berth, acquire }) });
facility.sync('space'); const late = facility.berth.interior; facility.clear(); await late.ready;
assert.equal(released, leased, 'late leases are released');
console.log(`PASS capital interior: fifteen hulls dressed room by room, props clear of the walking routes, ${leased} leases returned`);
