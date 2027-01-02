// A fleet action writes one strategic turn into the shared warfare record, once, and the record decides whether the
// squadron of that orbit still sails. Also the coarse copy of the belt's rocks.
import assert from 'node:assert/strict';
import { rig, done, G, V3 } from './fleet-rig.mjs';
import { imp } from './node-dom.mjs';
const { registerPlanet } = await imp('universe.js'), { cleanMilitaryOperations, militaryOperation } = await imp('military-operations.js');
for (const [zone, orbit] of [['city', 'space'], ['habes', 'habes-orbit']]) registerPlanet({ zone, orbit, center: V3(9e5, 0, 9e5), entryRadius: 1 });
const W = await imp('fleet-war.js'), { asteroidGeos } = await imp('capitals.js'), { farRock } = await imp('belt-lod.js');
W.openFleetWars(); W.openFleetWars(); assert.ok(militaryOperation('city:cordon') && militaryOperation('habes:lantern-road'));
const r = rig('horizon', { command: { escorts: [{ id: 1, hull: 'aegis' }, { id: 2, hull: 'aegis' }, { id: 3, hull: 'aegis' }], next: 3 } }), f = r.fleet; r.sim(4);
const before = W.fleetWar(G, 'space'); assert.equal(before.record.turn, 0); assert.ok(!G.flags.militaryOperations, 'looking at a war does not start one');
assert.ok(f.begin('veyra-cordon').ok); f.action.at.copy(f.flag.at).x += 3000; f.setOrder('attack'); f.setOrder('attack', f.flag.ref);
assert.ok(r.sim(700, () => W.fleetWar(G, 'space').record.turn), 'the action ends'); r.step(); const won = r.gains.some(g => g.kind === 'won'), after = W.fleetWar(G, 'space'); assert.equal(after.record.turn, 1); r.step();  assert.equal(after.record.objectives['the-line'], won ? 'kindling' : 'dominion');
if (won) assert.ok(after.theirs.capital + after.theirs.escort < before.theirs.capital + before.theirs.escort, 'what was sunk is gone from their side');
r.sim(8); assert.equal(W.fleetWar(G, 'space').record.turn, 1, 'one action, one turn');
assert.deepEqual(cleanMilitaryOperations(JSON.parse(JSON.stringify(G.flags.militaryOperations))), G.flags.militaryOperations, 'Continue keeps the war');
done(r);
// Beaten often enough, a side has nothing left to send until it is given time.
for (let i = 0; i < 40 && !W.fleetWar(G, 'space').record.ended; i++) W.resolveFleetAction(G, 'space', { won: true, sunk: { capital: 2, escort: 3, fighter: 9 } });
assert.equal(W.fleetWar(G, 'space').record.winner, 'kindling'); assert.ok(!W.squadronHolds(G, 'space', 'dominion')); assert.ok(W.squadronHolds(G, 'kharuun-orbit', 'guild'), 'orbits without a war are not touched');
assert.match(W.warLine(G, 'space', n => n), /kindling holds/); W.renewFleetWars(G, 'space'); assert.ok(W.fleetWar(G, 'space').record.ended, 'arriving is not leaving'); W.renewFleetWars(G, 'habes-orbit'); assert.ok(W.squadronHolds(G, 'space', 'dominion'));
for (const geo of asteroidGeos()) { const far = farRock(geo); assert.ok(far.attributes.position.count * 3.9 <= geo.attributes.position.count, 'a quarter of the triangles'); assert.deepEqual(Object.keys(far.attributes).sort(), Object.keys(geo.attributes).sort()); geo.computeBoundingSphere(); far.computeBoundingSphere(); assert.ok(Math.abs(far.boundingSphere.radius / geo.boundingSphere.radius - 1) < .06, 'the same size'); }
console.log('PASS fleet war: one turn per action, losses, the line, an empty anchorage, renewal, Continue, and the distant belt');
