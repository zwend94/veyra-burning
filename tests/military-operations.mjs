import assert from 'node:assert/strict';
import { registerOrbit, registerPlanet } from '../js/universe.js';
import { registerMilitaryOperation, startMilitaryOperation } from '../js/military-operations.js';
import { advanceMilitaryOperation } from '../js/military-strategy.js';
import { createSaves, upgrade } from '../js/saves.js';

registerOrbit({ zone: 'training-orbit' });
registerPlanet({ zone: 'training', orbit: 'training-orbit' });
const force = { capital: 30, escort: 50, fighter: 300, infantry: 1000, armor: 100 };
const definition = {
  id: 'training:exercise',
  surface: 'training',
  sides: ['blue', 'red'].map(faction => ({ faction, forces: { ...force } })),
  objectives: [
    { id: 'carrier', theater: 'orbit', effect: 'carrier', owner: 'blue' },
    { id: 'air-defense', theater: 'ground', effect: 'defense', owner: 'red' },
    { id: 'landing-zone', theater: 'ground', effect: 'landing' },
  ],
};
assert.throws(() => registerMilitaryOperation({ ...definition, surface: 'missing' }));
assert.throws(() => registerMilitaryOperation({ ...definition, objectives: [...definition.objectives, definition.objectives[0]] }));
const operation = registerMilitaryOperation(definition);
assert.equal(operation.orbit, 'training-orbit');
assert.throws(() => registerMilitaryOperation(definition));
definition.sides[0].forces.capital = 1;
const battle = startMilitaryOperation(operation.id);
assert.deepEqual(battle.strength, { blue: force, red: force });
assert.deepEqual(battle.objectives, { carrier: 'blue', 'air-defense': 'red', 'landing-zone': null });
battle.strength.blue.fighter -= 42;
battle.turn = 17;
battle.morale.red = 70;
battle.objectives['air-defense'] = 'blue';
assert.equal(startMilitaryOperation(operation.id).strength.blue.fighter, 300);

const dormantId = 'expansion:front';
const flags = { turf: { held: { halden: 2 } }, militaryOperations: { [operation.id]: battle, [dormantId]: battle } };
const storage = new Map();
const ls = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
const saves = createSaves({ ls, ships: {}, title: () => 'Test', now: () => 100 });
assert.ok(saves.write(1, { v: 2, story: 1, flags }));
assert.deepEqual(saves.read(1).flags, flags);
const legacy = upgrade({ v: 2, story: 1, flags: { turf: flags.turf } }, {});
assert.equal(legacy.v, 2);
assert.deepEqual(legacy.flags, { turf: flags.turf });
const damaged = upgrade({ v: 2, story: 1, flags: {
  turf: flags.turf,
  militaryOperations: { [operation.id]: { ...battle, strength: {} }, [dormantId]: battle },
} }, {});
assert.deepEqual(damaged.flags, { turf: flags.turf, militaryOperations: { [dormantId]: battle } });
console.log('PASS operation registration, strategic counts, and Format-2 active and dormant round trips');

// Only the current theater accepts live events. A failed batch leaves all state unchanged.
const live = startMilitaryOperation(operation.id);
const capture = { kind: 'capture', faction: 'blue', objective: 'air-defense' };
const stepping = (state, activeTheater, ...events) => advanceMilitaryOperation(operation.id, state, { activeTheater, events });
assert.equal(stepping(live, 'orbit', capture), null);
assert.equal(stepping(live, 'ground', capture, { ...capture, objective: 'missing' }), null);
assert.equal(live.objectives['air-defense'], 'red');

const ground = stepping(live, 'ground', capture);
assert.equal(ground.objectives['air-defense'], 'blue');
assert.equal(ground.strength.blue.infantry, live.strength.blue.infantry);
assert.ok(ground.strength.blue.capital < live.strength.blue.capital || ground.strength.red.capital < live.strength.red.capital);
assert.deepEqual(ground, stepping(live, 'ground', capture), 'same input produces the same turn');
const orbit = stepping(ground, 'orbit', { kind: 'loss', faction: 'red', unit: 'fighter', count: 3 });
assert.equal(orbit.turn, 2);
assert.equal(orbit.objectives['air-defense'], 'blue');
assert.equal(orbit.strength.red.fighter, ground.strength.red.fighter - 3);
assert.notDeepEqual(orbit.strength.red, ground.strength.red);

const supplyTurn = startMilitaryOperation(operation.id);
supplyTurn.turn = 3;
supplyTurn.strength.blue.fighter = 200;
supplyTurn.strength.blue.infantry = 800;
supplyTurn.strength.red.infantry = 0;
supplyTurn.strength.red.armor = 0;
const resupplied = stepping(supplyTurn, 'orbit');
assert.equal(resupplied.strength.blue.fighter, 206);
assert.equal(resupplied.strength.blue.infantry, 800, 'unsecured landing zone blocks ground deployment');
const withLanding = structuredClone(supplyTurn);
withLanding.objectives['landing-zone'] = 'blue';
assert.equal(stepping(withLanding, 'orbit').strength.blue.infantry, 818);
const carrierLoss = { kind: 'carrier-loss', faction: 'blue', objective: 'carrier' };
const unsupplied = stepping(withLanding, 'orbit', carrierLoss);
assert.equal(unsupplied.strength.blue.fighter, 200);
assert.equal(unsupplied.strength.blue.infantry, 800);
assert.equal(unsupplied.strength.blue.capital, 29);
assert.equal(unsupplied.objectives.carrier, null);
assert.equal(stepping(unsupplied, 'orbit', carrierLoss), null, 'one carrier cannot be destroyed twice');

const compareOrbit = structuredClone(live);
compareOrbit.strength.blue.capital = 8;
compareOrbit.strength.red.capital = 0;
compareOrbit.strength.blue.escort = compareOrbit.strength.red.escort = 50;
const defended = stepping(compareOrbit, 'ground');
compareOrbit.objectives['air-defense'] = 'blue';
const undefended = stepping(compareOrbit, 'ground');
assert.ok(defended.strength.red.escort > undefended.strength.red.escort, 'ground installation protects orbital force');

const retreat = stepping(orbit, 'atmosphere', { kind: 'retreat', faction: 'red' });
assert.equal(retreat.winner, 'blue');
assert.equal(stepping(retreat, 'ground'), null);
assert.deepEqual(upgrade({ v: 2, story: 1, flags: { militaryOperations: { [operation.id]: retreat } } }, {})
  .flags.militaryOperations[operation.id], retreat);
console.log('PASS strategic turns, theater events, carrier and landing logistics, orbital defenses and retreat');

// Expand the catalogue past the per-save bound. Across fifty synthetic
// worlds, local operation IDs can repeat while complete scoped IDs stay unique.
const started = performance.now(), universe = {}, registered = {};
for (let world = 0; world < 50; world++) {
  const surface = 'world-' + world, orbit = surface + '-orbit';
  registerOrbit({ zone: orbit });
  registerPlanet({ zone: surface, orbit });
  for (let n = 0; n < 3; n++) {
    const id = surface + ':front-' + n;
    const def = registerMilitaryOperation({ ...definition, id, surface,
      sides: ['blue', 'red'].map(faction => ({ faction, forces: force })),
    });
    assert.equal(def.orbit, orbit);
    registered[id] = startMilitaryOperation(id);
    assert.ok(registered[id]);
  }
  const id = surface + ':front-0';
  let state = startMilitaryOperation(id);
  for (let i = 0; i < 25; i++) {
    const activeTheater = ['orbit', 'atmosphere', 'ground'][i % 3];
    state = advanceMilitaryOperation(id, state, { activeTheater });
    assert.ok(state);
  }
  universe[id] = state;
}
const largeSave = JSON.stringify({ v: 2, story: 3, flags: { militaryOperations: universe } });
assert.deepEqual(upgrade(JSON.parse(largeSave), {}).flags.militaryOperations, universe);
assert.equal(Object.keys(universe).length, 50);
const saturated = Object.fromEntries([
  ...Array.from({ length: 150 }, (_, i) => ['dormant:front-' + i, battle]),
  ...Object.entries({ ...registered, ...universe }),
]);
const limited = upgrade({ v: 2, story: 3, flags: { militaryOperations: saturated } }, {}).flags.militaryOperations;
assert.equal(Object.keys(limited).length, 150 + 128);
for (const id of Object.keys(universe)) assert.deepEqual(limited[id], universe[id]);
console.log('PASS 50 synthetic worlds, 150 registrations, 1,250 turns and bounded dormant saves in ' +
  Math.round(performance.now() - started) + ' ms; 50-operation snapshot ' + Buffer.byteLength(largeSave) + ' bytes');

const airDef = registerMilitaryOperation({
  ...definition, id: 'training:air-cover',
  sides: ['blue', 'red'].map(faction => ({ faction, forces: force })), objectives: [...definition.objectives,
    { id: 'air', theater: 'atmosphere', effect: 'air-cover', owner: 'red' }],
});
const needsEscort = startMilitaryOperation(airDef.id);
needsEscort.turn = 3;
needsEscort.objectives['landing-zone'] = 'blue';
needsEscort.strength.blue.infantry = 800;
needsEscort.strength.red.infantry = needsEscort.strength.red.armor = 0;
const contested = advanceMilitaryOperation(airDef.id, needsEscort, { activeTheater: 'atmosphere' });
assert.equal(contested.strength.blue.infantry, 800);
const cleared = advanceMilitaryOperation(airDef.id, needsEscort, {
  activeTheater: 'atmosphere', events: [{ kind: 'capture', faction: 'blue', objective: 'air' }],
});
assert.equal(cleared.strength.blue.infantry, 818, 'air cover opens the held landing approach for reinforcements');
console.log('PASS atmospheric control gates strategic ground reinforcements');
