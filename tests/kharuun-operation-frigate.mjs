import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';

const { G, V3, THREE, tints } = await imp('core.js');
const { registerOrbit, registerPlanet } = await imp('universe.js');
const { solid, zoneRoot } = await imp('world.js');
const { upgrade } = await imp('saves.js');
const { startMilitaryOperation } = await imp('military-operations.js');
const { createWaterlineOperation, registerWaterlineOperation, DISPATCH } = await imp('kharuun-operation.js');
const { frigatePosition, BLOCKADE_CARRIER } = await imp('waterline-frigate.js');
const zone = 'kharuun-orbit';
registerOrbit({ zone });
registerPlanet({ zone: 'kharuun', orbit: zone });
registerWaterlineOperation();
const rec = () => G.flags.militaryOperations[DISPATCH];
let saves = 0;
Object.assign(G, {
  ents: [], zone, mode: 'fly', player: { alive: true, pos: frigatePosition.clone(), faction: 'player' },
  flags: { kharuun: { step: 5 }, militaryOperations: { [DISPATCH]: startMilitaryOperation(DISPATCH) } },
  cam: new THREE.PerspectiveCamera(),
  api: { place: () => null, save: () => saves++, radio() {} },
});
rec().objectives.picket = 'kindling'; // isolate the late orbital contact
const baseline = zoneRoot(zone).children.length;
const tint = tints.mark();
const run = createWaterlineOperation();
run.update(.1);
assert.equal(tints.mark(), tint, 'operation mounting does not perturb civilian hull tint order');
assert.equal(G.ents.length, 7);
assert.ok(zoneRoot(zone).children.length > baseline);
assert.ok(solid(frigatePosition.x, frigatePosition.y, frigatePosition.z, 130).length, 'actual registered hull collision');
const target = type => G.ents.find(e => e.capId === BLOCKADE_CARRIER && e.type === type);
const hp = target('core').hull;
target('core').hit(hp * 2, null);
assert.equal(target('core').hull, hp);
target('shield').hit(200, null);
target('core').hit(40, null);
assert.equal(rec().stations[BLOCKADE_CARRIER].core, hp - 40);
assert.equal(rec().stations[BLOCKADE_CARRIER].shield, 0);
assert.equal(saves, 1);
run.unload();
assert.equal(G.ents.length, 0);
assert.equal(zoneRoot(zone).children.length, baseline);
assert.equal(solid(frigatePosition.x, frigatePosition.y, frigatePosition.z, 130).length, 0);
G.flags = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 2, flags: G.flags })), {}).flags;
run.update(.1);
assert.equal(target('shield'), undefined, 'destroyed emitter does not remount');
assert.equal(target('core').hull, hp - 40);
target('core').hit(1000, null);
assert.equal(rec().objectives[BLOCKADE_CARRIER], null);
assert.equal(rec().strength.dominion.capital, 29);
assert.equal(rec().stations[BLOCKADE_CARRIER].core, 0);
assert.equal(run.capitalContact(), null);
assert.equal(saves, 2);
run.update(.1);
assert.equal(G.ents.length, 0);
assert.equal(zoneRoot(zone).children.length, baseline);
console.log('PASS Waterline native frigate hull, collision, shield, persisted damage, carrier loss and cleanup');
