// Build approaches on street encounters: every row is reachable, gated, and remembered. node tests/approaches.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G } = await imp('core.js'), R = await imp('rpg.js'), Checks = await imp('checks.js'), A = await imp('approaches.js'), D = await imp('deeds.js'), E = await imp('encounters.js');
const step = (text, o) => ({ text, ...o });
const nothing = () => {};
const enc = E.createEncounters({ step, kill: step, converse: nothing, sway: nothing, stands: nothing, worth: n => n, calm: () => true });
G.api = { dockedAt: () => 'glass', footing: () => true, place: () => ({ nodes: [], links: [] }) };

const ids = enc.ids(), all = ids.flatMap(id => A.approachesFor(id));
assert.equal(all.length, 12, 'every approach names a real encounter');
for (const a of all) {
  assert.ok(a.t && a.title && a.counter && a.street && a.need, a.at);
  for (const [f] of a.stands) assert.ok(R.FACTIONS.includes(f), a.at);
  if (a.need.skill) assert.ok(R.skill(a.need.skill[0]), 'real skill ' + a.need.skill[0]);
}
for (const tree of ['blade', 'hush', 'gunhand', 'pilot']) assert.ok(all.some(a => a.need.spec === tree), tree + ' has an approach');

// a new pilot meets no extra question: the encounter plays as it did
G.flags = {}; G.rpg = null; R.rpgState();
assert.ok(all.every(a => !Checks.met(a.need)));
const plain = enc.make('valves', { x: 0, y: 0, z: 0 }).make({ x: 0, y: 0, z: 0 }).steps();
assert.equal(plain[0].text, 'Shut the gas valves');

// a Hush adept is asked how to handle it
const s = R.rpgState(); s.level = 10; s.skills = { well: 3, push: 3 };
assert.ok(R.hasSpec('hush'));
const job = enc.make('valves', { x: 0, y: 0, z: 0 }).make({ x: 0, y: 0, z: 0 });
assert.equal(job.steps()[0].text, 'Decide how to handle it');

// the record a success leaves is read back as a deed with that approach's words
D.record('enc.valves', 'held', 'sump', G.flags);
const d = D.deeds(G.flags).find(q => q.id === 'enc.valves');
assert.equal(d.place, 'sump'); assert.match(d.counter, /leak/);
console.log('approaches: ok');
