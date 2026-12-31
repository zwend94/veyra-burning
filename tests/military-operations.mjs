import assert from 'node:assert/strict';
import { registerOrbit, registerPlanet } from '../js/universe.js';
import { registerMilitaryOperation, startMilitaryOperation } from '../js/military-operations.js';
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
