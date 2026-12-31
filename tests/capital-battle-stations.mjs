import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, THREE, V3 } = await imp('core.js');
const { registerOrbit } = await imp('universe.js');
const { bolts } = await imp('fx.js');
const { mountCapitalBattleStations, updateCombat } = await imp('combat.js');
const { zoneRoot } = await imp('world.js');
const zone = 'test-orbit';
registerOrbit({ zone });
Object.assign(G, { zone, ents: [], mode: 'foot', player: { alive: true, pos: V3(-2000, 0, 0), faction: 'player', r: .4 },
  flags: {}, prologueActive: false, slow: 1, cam: new THREE.PerspectiveCamera() });
const cap = { name: 'Exercise hull', group: new THREE.Group() };
zoneRoot(zone).add(cap.group);
const stations = [
  { id: 'core', name: 'Reactor', kind: 'core', pos: [0, 0, 5], hull: 200, radius: 6 },
  { id: 'shield', name: 'Shield emitter', kind: 'shield', pos: [10, 0, 0], hull: 40, radius: 2 },
  { id: 'engine', name: 'Drive', kind: 'engine', pos: [0, 0, 15], hull: 60, radius: 3 },
  { id: 'turret', name: 'Battery', kind: 'turret', pos: [-12, 0, 0], hull: 50, radius: 2 },
];
const changes = [];
assert.throws(() => mountCapitalBattleStations({ id: 'bad', cap, zone, faction: 'dominion', stations: [null] }));
const mount = saved => mountCapitalBattleStations({ id: 'exercise', cap, zone, faction: 'dominion', stations, saved,
  onChange: change => changes.push(change),
});
let battery = mount();
let entity = kind => G.ents.find(e => e.type === kind);
assert.equal(G.ents.length, 4);
assert.equal(battery.shielded(), true);
entity('core').hit(200, null);
assert.equal(battery.health().core, 200);
assert.equal(changes.length, 0);
entity('shield').hit(60, null);
entity('engine').hit(60, null);
assert.equal(battery.engines(), 0);
assert.equal(battery.shielded(), false);
assert.equal(entity('core').inv, false);
entity('core').hit(35, null);
const checkpoint = battery.health();
assert.deepEqual(checkpoint, { core: 165, shield: 0, engine: 0, turret: 50 });
battery.dispose();
assert.equal(G.ents.length, 0);
assert.deepEqual(zoneRoot(zone).children, [cap.group]);

battery = mount(JSON.parse(JSON.stringify(checkpoint)));
assert.deepEqual(battery.health(), checkpoint);
assert.equal(G.ents.length, 2);
cap.group.position.set(20, 8, 200);
cap.group.rotation.y = Math.PI;
battery.sync();
assert.ok(entity('core').pos.distanceTo(V3(20, 8, 195)) < .01);
const target = { alive: true, zone, faction: 'kindling', kind: 'beast', pos: V3(500, 8, 200),
  vel: V3(), r: 1, update() {}, hit() {} };
G.ents.push(target);
assert.equal(battery.prioritize(target), true);
assert.equal(battery.prioritize(entity('turret')), false);
battery.hold(true);
updateCombat(.1);
assert.equal(bolts.some(bolt => bolt.on), false, 'hold fire sends no bolt');
battery.hold(false);
updateCombat(.1);
assert.equal(bolts.filter(bolt => bolt.on).length, 2, 'native battery fires at the prioritized target');
assert.equal(battery.prioritize(null), true);
entity('core').hit(170, null);
assert.equal(entity('turret').alive, false);
assert.deepEqual(changes.at(-1), { id: 'exercise', part: 'core', destroyed: true,
  health: { core: 0, shield: 0, engine: 0, turret: 0 } });
battery.dispose();
battery.dispose();
assert.deepEqual(G.ents, [target]);
console.log('PASS native battle stations: shields, subsystem damage, remount, transforms, priorities and cleanup');
