// Friends' requests and the home table. node tests/calls.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G } = await imp('core.js'), R = await imp('rpg.js'), Rel = await imp('relations.js'), C = await imp('calls.js'), T = await imp('table.js'), D = await imp('deeds.js');
await imp('deeds-veyra.js'); await imp('crisis.js');
const fresh = () => { G.flags = {}; G.credits = 0; G.cargo = {}; G.rpg = null; R.rpgState().bag.length = 0; };

for (const c of C.calls()) {
  assert.ok(R.def(c.item), 'no item ' + c.item);
  for (const [id] of c.reward.items || []) assert.ok(R.def(id), 'no item ' + id);
}
for (const p of ['tamsin', 'deke', 'moth', 'sprat']) assert.equal(C.calls().filter(c => c.person === p).length, 2, p);
assert.deepEqual([...new Set(C.calls().map(c => c.world))].sort(), ['chandra', 'elyndra', 'habes', 'kharuun', 'veyra'], 'somebody on every world asks');
for (const c of C.calls()) assert.ok(Rel.PEOPLE.includes(c.person) || (await imp('bonds.js')).bondOf(c.person), 'unknown person ' + c.person);

fresh();
assert.equal(C.callFrom('moth'), null, 'strangers ask nothing');
Rel.nudge('moth', 32, 'x');
let c = C.callFrom('moth'); assert.equal(c.stage, 'friend'); assert.ok(!c.canGive && !c.canOwn);
assert.ok(!C.answer('moth', 'give').ok); assert.ok(C.callFrom('moth'), 'declining or failing leaves it waiting');
R.addItem('glass_candy', 3);
const r = C.answer('moth', 'give'); assert.ok(r.ok, r.why); assert.equal(R.itemCount('glass_candy'), 0); assert.equal(G.credits, 350);
assert.equal(C.callFrom('moth'), null, 'paid once');
assert.ok(D.deeds(G.flags).some(d => d.id === 'call.moth.friend'));

// the home table
fresh();
assert.deepEqual(T.waiting(), []);
for (const row of T.tableItems()) for (const [id] of row.reward?.items || []) assert.ok(R.def(id), 'no item ' + id);
D.record('warrant.glass', 'talk');
const post = T.waiting(); assert.equal(post.length, 1); assert.equal(post[0].from, 'Rivet Annagh');
assert.ok(T.claim(post[0].key).ok); assert.equal(R.itemCount('circuit'), 1);
assert.deepEqual(T.waiting(), [], 'claimed once'); assert.ok(!T.claim(post[0].key).ok);
D.record('warrant.glass', 'bribe'); assert.equal(T.waiting()[0].reward, undefined, 'a bribe leaves only a note');
assert.equal(new Set(T.tableItems().filter(q => q.id.startsWith('warrant.')).map(q => q.id)).size, 9);
console.log('calls and table: ok');

// what a choice earned still waits after a different choice, and talking and paying share one parcel
fresh();
D.record('enc.wallet', 'returned', 'halden'); D.record('enc.wallet', 'kept', 'halden');
assert.equal(T.waiting().filter(q => q.id === 'enc.wallet').length, 1);
fresh();
D.record('warrant.pier', 'talk'); assert.ok(T.claim(T.waiting()[0].key).ok);
D.record('warrant.pier', 'pay'); assert.deepEqual(T.waiting(), []);
fresh(); Rel.nudge('tamsin', 40, 'x'); R.addItem('medkit', 2); assert.ok(C.answer('tamsin', 'give').ok); assert.match(C.settled('tamsin'), /two/);
console.log('table: kept choices ok');

// a kept button cannot settle the next request, another save, or an unknown way
fresh(); Rel.nudge('moth', 60, 'x'); R.addItem('glass_candy', 3); R.addItem('weave_fibre', 3);
const shown = { key: C.callFrom('moth').key, flags: G.flags };
assert.ok(!C.answer('moth', 'bogus').ok);
assert.ok(C.answer('moth', 'give', shown).ok);
assert.ok(!C.answer('moth', 'give', shown).ok); assert.equal(R.itemCount('weave_fibre'), 3);
assert.ok(!C.answer('moth', 'give', { key: C.callFrom('moth').key, flags: {} }).ok); assert.equal(R.itemCount('weave_fibre'), 3);
console.log('calls: stale choices refused');
