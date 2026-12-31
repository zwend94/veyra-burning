// The deck plan of every owned hull agrees with the berth it describes: joined rooms, every station
// inside one, and a destination marker that follows the pilot.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js'), { moorCapital } = await imp('capital-state.js'), { deckPlan, roomAt, createDeckMap } = await imp('capital-minimap.js');
const { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { registerOrbit } = await imp('universe.js');
const noop = () => {};
registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: pl => ({ ok: pl.cap.faction === 'civil' }) });
buildSpace();
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, places: [], handles: [], vehicles: [], cargo: {}, credits: 0,
  player: { alive: true }, api: { dockedAt: () => 'owned-capital-berth', removeEnts: noop, interact: o => ({ ...o, remove: noop }), save: noop, busy: () => false } });

for (const id of Object.keys(CAPITAL_HULLS)) {
  G.flags = { capitalFleet: { owned: { [id]: { owned: true } }, active: id } };
  const facility = createCapitalFacility({ caps, definitions: CAPS, state: G }); assert.ok(facility.sync('space'), id);
  const { cap, pl } = facility.berth, plan = deckPlan(facility.berth), o = cap.pos;
  // Rooms touch end to end from the hangar mouth to the bow, so the plan never draws an island.
  const chain = [...plan.rooms].sort((a, b) => b.z1 - a.z1);
  for (let i = 1; i < chain.length; i++) assert.ok(chain[i].z1 >= chain[i - 1].z0 - 4, `${id} ${chain[i].id} joins ${chain[i - 1].id}`);
  for (const [key, spot] of Object.entries(pl.spots)) {
    if (!key.startsWith('briefCapital')) continue;
    assert.ok(roomAt(plan, spot.x - o.x, spot.z - o.z), `${id} ${key} is on the plan`);
    assert.ok(plan.marks.some(m => m.key === key), `${id} ${key} is marked`);
  }
  for (const icon of ['helm', 'hangar', 'nav', 'service', 'exit']) assert.ok(plan.marks.some(m => m.icon === icon), `${id} ${icon}`);
  assert.equal(plan.marks.some(m => m.icon === 'lift'), !!pl.spots.briefCapitalTransitFore, id + ' lifts');
  // Every walking node the crowd uses aboard lies on the plan too.
  for (const n of pl.nodes) assert.ok(roomAt(plan, n[0] - o.x, n[2] - o.z), `${id} node ${(n[0] - o.x).toFixed(0)},${(n[2] - o.z).toFixed(0)}`);
  facility.clear();
}

G.flags = { capitalFleet: { owned: { horizon: { owned: true }, sentinel: { owned: true } }, active: 'horizon' } };
const facility = createCapitalFacility({ caps, definitions: CAPS, state: G }); facility.sync('space');
let craft = null;
const map = createDeckMap({ berth: () => facility.berth, craft: () => craft });
const at = s => V3().copy(facility.berth.pl.spots[s]);
assert.equal(map.frame(at('briefCapitalHangar'), 0).room, 'Quarterdeck');
assert.ok(!map.destinations().some(d => d.key === 'craft'));
const pad = facility.berth.pl.pads[0];
craft = { parked: true, zone: 'space', pos: V3(pad.x, pad.y + 1, pad.z), D: { name: 'Kestrel' } };
assert.equal(map.destinations().at(-1).label, 'Your Kestrel');
assert.equal(map.setTarget('briefCapitalHelm'), true); assert.equal(map.setTarget('nowhere'), false);
assert.equal(map.target, null); map.setTarget('briefCapitalHelm');
const helm = map.marker(); assert.equal(helm.label, 'Helm'); assert.ok(Math.abs(helm.x - at('briefCapitalHelm').x) < .01);
assert.equal(map.frame(at('briefCapitalHangar'), 0).target.key, 'briefCapitalHelm');
// The marker rides the hull to a new mooring and clears once the pilot reaches it.
assert.ok(moorCapital(G, 0, -300)); facility.clear(); assert.ok(facility.sync('space')); assert.ok(Math.abs(map.marker().z - at('briefCapitalHelm').z) < .01, 'follows the berth to its new mooring');
assert.equal(map.frame(at('briefCapitalHelm'), 0).target, null); assert.equal(map.target, null);
map.setTarget('briefCapitalNav'); G.flags.capitalFleet.active = 'sentinel'; facility.sync('space');
assert.equal(map.frame(at('briefCapitalHangar'), 0).target, null, 'another ship has its own deck');
facility.clear(); assert.equal(map.plan(), null); assert.equal(map.marker(), null);
console.log('PASS capital minimap: fifteen deck plans join up and hold every station; destination markers follow and clear');
