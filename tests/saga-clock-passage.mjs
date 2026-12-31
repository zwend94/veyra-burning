// Book VIII's first passage reflects the completed Book VII ending without
// changing the original checkpoint, progression, reward or Format-2 state.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { default: make, clockPassagePlan } = await imp('saga-clock.js');
const S = await imp('saga-state.js'), { BOOK } = await imp('saga-books.js');
const saves = await imp('saves.js'), { VEH } = await imp('ships.js');
const seed = ending => ({ v: 1, books: { lamps: { done: BOOK.lamps.chapters.length, picks: { ending } } }, heard: [] });
const stub = () => ({});
function route(raw) {
  const flags = { saga: raw }, before = JSON.stringify(flags), ctx = { flags, book: 'clock', member: [] };
  const kit = { at: stub, sky: (zone,i,...off) => ({zone,i,off}), speak: stub, person: stub, doc: stub, weigh: stub, decide: stub,
    talkCity: stub, gather: stub, reachZone: stub, dogfight: stub, escort: stub, fork: run => run(), picked: () => null,
    fits: when => S.fits(when,ctx), flyTo: (title,zone,at,o) => ({kind:'fly',title,zone,at,o}),
    course: (title,zone,marks,o) => ({kind:'course',title,zone,marks,o}),
    quiet: (title,o) => ({kind:'quiet',title,zone:o.zone,o}) };
  const steps = make(kit).chapters[0]();
  assert.equal(steps.length,BOOK.clock.chapters[0].steps);
  assert.equal(JSON.stringify(flags),before);
  return steps[1];
}
const lit = route(seed('lit')), out = route(seed('out')), falseRoute = route(seed('false'));
assert.equal(lit.kind,'fly'); assert.equal(lit.o.hold,3); assert.equal(lit.o.r,260);
assert.equal(out.kind,'course'); assert.equal(out.marks.length,3);
assert.deepEqual(out.marks.map(m=>m.off),clockPassagePlan('out').marks);
assert(out.marks.every(m=>m.zone==='space' && m.i===4));
assert(new Set(out.marks.map(m=>JSON.stringify(m.off))).size===3);
assert.equal(falseRoute.kind,'quiet'); assert.equal(falseRoute.o.secs,6); assert.equal(falseRoute.o.r,220);
const fallback = route(null);
assert.equal(fallback.kind,'fly'); assert.equal(fallback.o.hold,3);
for(const raw of [seed('bad'),{...seed('out'),books:{lamps:{done:0,picks:{ending:'out'}}}}]) assert.deepEqual(route(raw),fallback);
for(const ending of ['lit','out','false']){
  const raw=seed(ending), loaded=saves.upgrade({v:2,story:1,flags:{saga:JSON.parse(JSON.stringify(raw))}},VEH);
  assert.deepEqual(route(loaded.flags.saga),route(raw),'Format-2 restores the prior passage choice');
}
assert(!('saga' in saves.upgrade({v:2,story:1,flags:{}},VEH).flags));
assert.deepEqual(BOOK.clock.chapters.map(c=>[c.steps,c.reward]),[[6,700],[6,750],[6,800],[5,1200]]);
console.log('Book VIII corridor approach: three actual verbs, invalid/incomplete baseline, stable steps/rewards and Format-2 record');
