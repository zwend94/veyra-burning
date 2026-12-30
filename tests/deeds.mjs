// Deeds read back from saved state: derivation, damaged saves, and who says what. node tests/deeds.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G } = await imp('core.js'), D = await imp('deeds.js'), Rel = await imp('relations.js');
await imp('deeds-veyra.js');

assert.deepEqual(D.deeds({}), [], 'a new pilot has done nothing');
for (const bad of [null, { deeds: 7, posts: 'x', quests: [], turf: null, arc: 3, arena: { cleared: 2 }, rel: 'no' }, { deeds: { 'enc.wallet': 5, 'warrant.glass': '@@' } }]) assert.deepEqual(D.deeds(bad), []);

const flags = {
  posts: { glass: 7, halden: 3 }, turf: { held: { pier: 2 } }, quests: { escort: 'hungry', rivalry: 'nonsense' },
  arc: { kin: { end: 'accord' } }, arena: { cleared: [1, 0, 0] },
};
assert.ok(D.record('warrant.canopy', 'talk', null, flags) && D.record('enc.wallet', 'kept', 'halden', flags));
assert.ok(!D.record('bad key!', 'x', null, flags) && !D.record('enc.toll', 'a@b', null, flags), 'odd values are refused');
const ids = D.deeds(flags).map(d => d.id).sort();
assert.deepEqual(ids, ['enc.wallet', 'freed.glass', 'held.pier', 'kindling', 'pit', 'quest.escort', 'warrant.canopy']);
assert.ok(D.deeds(flags).every(d => d.world && d.title && (d.counter || d.street)));

// a deed is heard where it happened, once, and not on another world
D.forgetRemarks();
const at = { world: 'veyra', place: 'glass', speaker: 'ngozi', voice: 'counter' };
const first = D.remark(at, flags); assert.match(first, /checkpoint/);
assert.notEqual(D.remark(at, flags), first, 'not twice');
assert.match(D.remark({ ...at, place: 'glass', voice: 'street' }, flags), /posts down/, 'the same deed in a second voice');
assert.equal(D.remark({ world: 'kharuun', place: 'glass', speaker: 'x', voice: 'counter' }, flags), null);
assert.match(D.remark({ world: 'veyra', place: 'sump', speaker: 'moth', voice: 'counter' }, flags), /People ate/, 'the person it concerns knows');
assert.equal(D.remark({ world: 'veyra', place: 'sump', speaker: 'nobody', voice: 'counter' }, flags), null);

// friendship comes from the shared contact book, so another world needs no code here
Rel.registerContact('test-keeper', 'Keeper Test', 'Elsewhere');
G.flags = {}; Rel.nudge('test-keeper', 35, 'x', G.flags);
assert.deepEqual(D.deeds(G.flags).map(d => [d.id, d.world]), [['friend.test-keeper', 'elsewhere']]);

// a world's own source joins in, and a throwing one does not silence the rest
D.registerDeeds(() => { throw new Error('damaged'); });
D.registerDeeds(() => [{ id: 'w.one', world: 'elsewhere', title: 'One', street: 'One.' }, { nonsense: true }]);
assert.equal(D.deeds(G.flags).length, 2);

// no canon secrets in any line (same words as tests/factions.mjs guards)
const { readFileSync } = await import('node:fs');
const text = ['../js/deeds-veyra.js', '../js/deeds.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
assert.doesNotMatch(text, /\b(allocat\w*|meters?|metering|tithe|water authority|drains?|drown\w*|halls?|the taken|aquifer|damper|floor)\b/i);
console.log('deeds: ok');
