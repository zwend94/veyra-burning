// The Convergence: record cleaning, chapter order, signatories, endings and the save round trip. Node only.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const C = await imp('convergence-state.js'), T = await imp('convergence-script.js'), { stow, upgrade } = await imp('saves.js');

// Damaged or foreign records never throw and never give progress
for (const bad of [undefined, null, 5, [], 'x', { v: 2, done: C.KINDS }, { v: 1, done: 'all', picks: 4, resolution: 'charter' }]) {
  const s = C.readConvergence({ convergence: bad }); assert.deepEqual([s.done, s.picks, s.resolution], [[], {}, null]);
}
assert.deepEqual(C.cleanConvergence({ v: 1, done: ['cv_lane', 'cv_kharuun', 'cv_arrivals', 'cv_arrivals', 'x'], picks: { witness: 'bribe', route: 'joint', constructor: 1 }, resolution: 'charter' }),
  { v: 1, heard: false, done: ['cv_arrivals', 'cv_kharuun'], picks: { route: 'joint' }, resolution: null }, 'chapters without the ones before them do not count');

// Order: nothing before the tutorial, Kharuun first, three worlds in any order, then the ship
const f = {};
assert.deepEqual(C.openKinds(f, 0), []); assert.equal(C.convergenceStatus(f, 0), 'locked'); assert.equal(C.convergenceStatus(f, 1), 'available'); assert.equal(C.convergenceStatus(f, 8), 'available', 'older saves may play it too');
assert.ok(!C.finish(f, 'cv_margin')); assert.ok(C.finish(f, 'cv_arrivals')); assert.ok(!C.finish(f, 'cv_arrivals'), 'once'); assert.deepEqual(C.openKinds(f, 1), ['cv_kharuun']);
C.finish(f, 'cv_kharuun'); assert.deepEqual(C.openKinds(f, 1), ['cv_elyndra', 'cv_chandra', 'cv_habes']);
for (const k of ['cv_habes', 'cv_elyndra']) C.finish(f, k); assert.deepEqual(C.openKinds(f, 1), ['cv_chandra']); C.finish(f, 'cv_chandra'); assert.deepEqual(C.openKinds(f, 1), ['cv_margin']);
assert.ok(!C.resolve(f, 'open'), 'no ending before the end'); C.finish(f, 'cv_margin'); C.finish(f, 'cv_table'); assert.deepEqual(C.leads(f), []);
C.finish(f, 'cv_lane'); assert.ok(C.resolve(f, 'open')); assert.ok(!C.resolve(f, 'tables'), 'an ending is not given twice'); assert.equal(C.convergenceStatus(f, 1), 'complete');
assert.deepEqual(C.leads(f).map(l => l.world), ['Veyra', 'Kharuun', 'Elyndra', 'Chandra', 'Habes']);

// Every combination of choices: never a dead end, never an empty lane, and every ending can be reached
const keys = Object.keys(C.PICKS), reached = new Set(), sizes = new Set(); let count = 0;
(function walk(i, p) {
  if (i < keys.length) { for (const v of C.PICKS[keys[i]]) walk(i + 1, { ...p, [keys[i]]: v }); return; }
  count++; const e = C.eligible(p), n = C.signatories(p).length; sizes.add(n); if (n === 5) assert.ok(p.witness === 'public' && p.kharuun === 'families' && p.elyndra === 'sealed' && p.habes === 'crest', 'all five sign only for a pilot who listened on the way'); for (const r of e) reached.add(r);
  assert.ok(e.includes('open') && e.includes('tables')); const esc = C.escorts(p); assert.ok(esc.length >= 1 && esc.length <= 6); assert.ok(C.salvors(p) >= 2 && C.salvors(p) <= 4);
})(0, {});
assert.equal(count, 3 * 2 ** 10); assert.deepEqual([...reached].sort(), [...C.RESOLUTIONS].sort());
assert.ok(sizes.size >= 4, `the table can go many ways: ${[...sizes]}`);
assert.ok(C.eligible({}).length === 2 && C.escorts({}).length >= 1, 'an empty record can still finish');

// Every choice in the state has words, and every world a yes and a no
const values = list => list.map(r => r[0]);
for (const [k, d] of [['witness', T.ARRIVALS.witness], ['route', T.ARRIVALS.route], ['kharuun', T.KHARUUN.choice], ['elyndra', T.ELYNDRA.choice], ['chandra', T.CHANDRA.choice], ['varrow', T.HABES.spare], ['habes', T.HABES.choice], ['rescue', T.MARGIN.choice]]) assert.deepEqual(values(d[2]), C.PICKS[k], k);
for (const [k, , , list] of T.TABLE.clauses) assert.deepEqual(values(list), C.PICKS[k], k);
for (const w of C.WORLDS) assert.ok(T.TABLE.seats[w] && T.TABLE.yes[w] && T.TABLE.no[w]);
for (const r of C.RESOLUTIONS) assert.equal(T.LANE.endings[r].length, 3); for (const k of C.KINDS) assert.ok(T.TITLE[k].length === 3 && T.LOG[k]);
// No explanation of the Hush and no franchise words anywhere in the script
assert.ok(!/the hush (is|was|means)|hyperspace|jedi|droid|the force/i.test(JSON.stringify(T)));

// Format 2: optional, survives a round trip, a damaged table is dropped and nothing else is touched
const save = flags => upgrade(JSON.parse(JSON.stringify(stow({ v: 2, story: 3, credits: 5, flags }))), { kestrel: 1 }).flags;
assert.equal(save({ hush: 1 }).convergence, undefined); assert.deepEqual(save({ ...f, hush: 1 }).convergence, f.convergence);
const hurt = save({ convergence: 'x', hush: 1, kharuun: { step: 2 } }); assert.equal(hurt.convergence, undefined); assert.equal(hurt.hush, 1); assert.equal(hurt.kharuun.step, 2);
console.log(`ok convergence: ${count} combinations, ${reached.size} endings, signatories ${[...sizes].sort()}`);
for (const [k, l] of Object.entries(T.LETTERS)) assert.deepEqual(Object.keys(l).sort(), [...C.PICKS[k]].sort(), 'a letter for every answer to ' + k);
{ // first campaign: it leads a new player's objectives until its last chapter, locks nothing, and leaves older saves alone
  const g = {}; assert.ok(!C.guides(g)); assert.ok(C.lead(g) && C.guides(g) && !C.lead(g)); assert.ok(C.guides(save(g)), 'kept by a save');
  assert.ok(C.setAside(g, 'cv_arrivals', 4) && !C.setAside(g, 'cv_lane', 1)); assert.equal(save(g).convergence.aside.cv_arrivals, 4, 'a chapter set aside keeps its place in a save');
  for (const k of C.KINDS) { assert.ok(C.guides(g)); C.finish(g, k); assert.ok(!g.convergence.aside?.[k], 'and loses it when finished'); } assert.ok(!C.guides(g));
  const old = { convergence: { v: 1, heard: true, done: ['cv_arrivals'], picks: {}, aside: { cv_kharuun: 'x', cv_lane: -1, other: 2 } } }; assert.ok(!C.lead(old) && !C.guides(old), 'a player already part way in is not led'); assert.equal(C.readConvergence(old).aside, undefined);
}
console.log('ok convergence: leads new players only, locks nothing, and every decision has its letter');
