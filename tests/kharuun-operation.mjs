import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';

const { V3 } = await imp('core.js');
const { registerOrbit, registerPlanet } = await imp('universe.js');
const { upgrade } = await imp('saves.js');
const { DISPATCH, createWaterlineOperation, registerWaterlineOperation } = await imp('kharuun-operation.js');
registerOrbit({ zone: 'kharuun-orbit' });
registerPlanet({ zone: 'kharuun', orbit: 'kharuun-orbit' });
registerWaterlineOperation();
const berth = { zone: 'kharuun-orbit', mouth: V3(100, 60, 20), spots: { briefCapitalHelm: V3(100, 60, -150) } };
const handles = new Set(), actors = new Set();
let saved = 0, docked = 'owned-capital-berth';
const state = {
  flags: { kharuun: { step: 4 }, turf: { held: { halden: 2 } } },
  zone: berth.zone, mode: 'foot', player: { alive: true, pos: V3() },
  api: {
    place: () => berth, dockedAt: () => docked, save: () => saved++, radio() {},
    interact(options) {
      const handle = { ...options, pos: options.pos.clone(), remove: () => handles.delete(handle) };
      handles.add(handle);
      return handle;
    },
    spawnShips: (_type, faction, count) => spawn(faction, count),
    spawnTroops: (_type, faction, points) => spawn(faction, points.length),
    removeEnts(rows) {
      for (const actor of rows) { actors.delete(actor); actor.removed = true; actor.alive = false; }
    },
  },
};
function spawn(faction, count) {
  return Array.from({ length: count }, () => {
    const actor = { faction, alive: true };
    actors.add(actor);
    return actor;
  });
}
const run = createWaterlineOperation({ state });
const battle = () => state.flags.militaryOperations[DISPATCH];
const enemies = () => [...actors].filter(actor => actor.faction === 'dominion');
const observe = name => {
  const handle = [...handles].find(h => h.label === name);
  assert.ok(handle, name);
  state.player.pos.copy(handle.pos);
  return handle;
};
run.update(1);
assert.equal(handles.size, 0, 'earlier local campaign has no battle entry');
state.flags.kharuun.step = 5;
run.update(1);
const dispatch = observe('Read the Waterline dispatch');
docked = 'copper-ledger';
dispatch.f();
assert.equal(saved, 0, 'cannot start from a different dock');
docked = 'owned-capital-berth';
berth.spots.briefCapitalHelm.x += 80;
run.update(1);
observe('Read the Waterline dispatch').f();
assert.equal(saved, 1, 'the moved berth keeps the dispatch usable');
dispatch.f();
assert.equal(saved, 1, 're-reading does not reset the battle');
assert.equal(run.marker('kharuun'), null);

const orbit = run.marker(state.zone);
assert.equal(orbit.label, 'Waterline picket');
state.mode = 'fly';
state.player.pos.copy(orbit.pos);
run.update(.1);
assert.equal(actors.size, 5);
const initialStrength = battle().strength.dominion.fighter;
for (const actor of enemies()) actor.alive = false;
run.update(.1);
assert.equal(battle().objectives.picket, 'kindling');
assert.equal(battle().strength.dominion.fighter, initialStrength - 3);
assert.equal(saved, 2);
run.update(.1);
assert.equal(saved, 2, 'death is consumed once');
run.unload();
assert.equal(actors.size + handles.size, 0, 'orbit owns and removes its actors and prompts');
dispatch.f();
assert.equal(saved, 2, 'old shipboard callback is invalidated');

const persisted = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: state.flags })), {});
state.flags = persisted.flags;
state.zone = 'kharuun';
state.player.pos.copy(run.marker(state.zone).pos);
run.update(.1);
assert.equal(actors.size, 0, 'ground squad waits until the player is on the ground');
state.mode = 'foot';
run.update(.1);
assert.equal(actors.size, 5);
assert.equal(handles.size, 0, 'a defended approach cannot be captured');
for (const actor of enemies()) actor.alive = false;
run.update(.1);
observe('Secure Condenser Mast approach').f();
assert.equal(battle().objectives.mast, 'kindling');
assert.equal(battle().objectives.approach, 'kindling');
assert.deepEqual(state.flags.turf, { held: { halden: 2 } });
assert.deepEqual(state.flags.kharuun, { step: 5 });
run.unload();
assert.equal(actors.size + handles.size, 0);
assert.equal(run.marker('kharuun-orbit').label, 'Rejoin your capital ship');
console.log('PASS native Waterline runtime gates, bounded actors, reload, captures and zone cleanup');
