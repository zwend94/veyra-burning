// The Book VI mail-boat encounter reads completed Book V, never rewrites it.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const S = await imp('saga-state.js');
const { BOOK } = await imp('saga-books.js');
const { default: make, companyMailPlan } = await imp('saga-company.js');
const seed = ending => ({ v: 1, books: { lull: { done: BOOK.lull.chapters.length, picks: { ending } } }, heard: [] });
const empty = () => ({});
function encounter(raw) {
  const flags = { saga: raw }, before = JSON.stringify(flags);
  const ctx = { flags, book: 'company', member: [] };
  const kit = { at: empty, sky: empty, off: empty, still: empty, speak: empty, person: empty, doc: empty, thing: empty,
    weigh: empty, decide: empty, picked: () => null, talkCity: empty, gather: empty, ask: empty, flyTo: empty, reachZone: empty,
    escort: empty, quiet: empty, hold: empty, dash: empty, fork: run => run(), fits: when => S.fits(when, ctx),
    dogfight: (text, options) => ({ text, options }) };
  const book = make(kit);
  const route = book.chapters[1]();
  assert.equal(route.length, BOOK.company.chapters[1].steps);
  assert.equal(JSON.stringify(flags), before, 'mail route does not alter the prior record');
  assert.equal(route[0].options.zone, 'habes-orbit');
  return route[0].options;
}
const still = encounter(seed('still')), war = encounter(seed('war')), noise = encounter(seed('noise'));
const fallback = companyMailPlan(undefined);
const saves = await imp('saves.js'), { VEH } = await imp('ships.js');
for (const ending of ['still','war','noise']) {
  const raw = seed(ending), saved = saves.upgrade({ v: 2, story: 1, flags: { saga: JSON.parse(JSON.stringify(raw)) } }, VEH);
  const loaded = encounter(saved.flags.saga);
  const want = companyMailPlan(ending);
  for (const k of ['guard','foes','allies','radio','radioWon']) assert.deepEqual(loaded[k],want[k],'Format-2 retains the actual next encounter '+ending);
}
assert(!('saga' in saves.upgrade({ v: 2, story: 1, flags: {} }, VEH).flags), 'older save gains no field');
assert.deepEqual(still.foes, [['scrapper', 2, 'Salvor']]);
assert.deepEqual(still.guard, fallback.guard);
assert(!still.allies);
assert.deepEqual(war.allies, [['stiletto', 1, 'Senal lane escort']]);
assert.deepEqual(war.foes, fallback.foes);
assert.deepEqual(war.guard, fallback.guard);
assert.equal(noise.guard.shield, 320);
assert.deepEqual(noise.foes, fallback.foes);
assert(!noise.allies);
for (const raw of [null, seed('invalid'), { ...seed('war'), books: { lull: { done: 0, picks: { ending: 'war' } } } }]) {
  const options = encounter(raw);
  for (const k of ['guard', 'foes', 'allies', 'radio', 'radioWon']) assert.deepEqual(options[k], fallback[k], 'old or incomplete record: '+k);
}
assert.equal(still.radio[0], 'Tavri Elt');
assert.equal(war.radio[0], 'Ro Senal');
assert.equal(noise.radio[0], 'Imka Rool');
assert.deepEqual(BOOK.company.chapters.map(c => [c.steps,c.reward]), [[6,600],[7,650],[6,700],[7,1000]]);
console.log('Book VI mail ship: all three completed muster outcomes, baseline for incomplete/invalid record, stable chapter contract, no save mutation');
