// What people of the crowd wear: stable for a person, coherent for their species and trade, and varied across a street.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s, c); }`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 1 }) : /Gradient/.test(k) ? () => ({ addColorStop: noop }) : noop, set: () => true });
globalThis.document = { createElement: () => ({ style: {}, getContext: () => ctx }) }; globalThis.window = globalThis; globalThis.addEventListener = noop; globalThis.matchMedia = () => ({ matches: false, addEventListener: noop }); globalThis.innerWidth = 1280; globalThis.innerHeight = 720;
const { outfit, WEAR: W } = await import('../js/crowd-figure.js');
const species = ['human', 'horned', 'crested', 'finned', 'automaton'], jobs = ['noodle cook', 'courier', 'rigger', 'toll keeper', 'clerk', 'stoker'], looks = new Set(); let garments = 0;
for (let i = 0; i < 1500; i++) {
  const a = { name: 'Person ' + i, job: jobs[i % jobs.length], sp: species[i % 5], h: .94 + (i % 9) * .02, ph: i * .37, robe: i % 7 === 0, uniform: i % 11 === 0 }, o = outfit(a), m = o.mask, has = k => !!(m & W[k]);
  assert.deepEqual(outfit({ ...a }), o, 'the same person dresses the same way every time');
  assert.ok(m < 2 ** 24, 'the mask stays exact in a shader float');
  assert.equal(has('lantern'), a.sp === 'automaton'); assert.equal(has('face'), a.sp !== 'automaton'); assert.equal(has('horns'), a.sp === 'horned'); assert.equal(has('crest'), a.sp === 'crested'); assert.equal(has('fins'), a.sp === 'finned');
  assert.equal(['jacket', 'longcoat', 'robe', 'tunic'].filter(has).length, 1, 'one coat each'); assert.equal(has('robe'), !!a.robe); assert.equal(has('legs'), !a.robe);
  assert.equal(['sleeves', 'rolled'].filter(has).length, 1, 'one pair of sleeves'); assert.ok(['crop', 'knot', 'bob'].filter(has).length <= 1, 'one head of hair');
  assert.ok(!(has('hood') && (has('cap') || has('cape') || has('bob') || has('knot'))), 'nothing under a hood pushes through it'); if (a.sp !== 'human') assert.ok(!has('hood') && !has('beard'));
  looks.add(m); garments |= m;
}
assert.equal(garments, 2 ** 24 - 1, 'every module of the kit is worn by somebody'); assert.ok(looks.size > 150, `distinct silhouettes: ${looks.size}`);
// Each world adds its own garments without breaking the rules above, and people of Veyra dress as before.
const own = { kharuun: ['hood', 'cap', 'cape', 'tunic'], elyndra: ['longcoat', 'hood', 'cap', 'cape'], chandra: ['robe', 'longcoat', 'cap', 'cape'], habes: ['robe', 'collar', 'cap', 'cape'] };
for (const world in own) {
  let wearing = 0, changed = 0; const seen = new Set();
  for (let i = 0; i < 1000; i++) {
    const a = { name: 'Person ' + i, job: jobs[i % jobs.length], sp: species[i % 5], h: .94 + (i % 9) * .02, ph: i * .37, robe: i % 7 === 0, uniform: i % 11 === 0 }, home = outfit(a), o = outfit(a, world), has = k => !!(o.mask & W[k]);
    assert.deepEqual(outfit(a, world), o); assert.deepEqual(outfit(a, 'city'), home, 'a place without clothes of its own changes nothing'); for (const k of ['soft', 'broad', 'hair', 'stance', 'seed']) assert.equal(o[k], home[k], 'the same person underneath');
    if (a.uniform) assert.equal(o.mask, home.mask, 'a uniform stays a uniform'); assert.equal(['jacket', 'longcoat', 'robe', 'tunic'].filter(has).length, 1); assert.equal(has('robe'), a.robe); assert.equal(has('legs'), !a.robe); assert.equal(['sleeves', 'rolled'].filter(has).length, 1); assert.ok(!(has('apron') && has('longcoat')));
    assert.ok(['crop', 'knot', 'bob'].filter(has).length <= 1); assert.ok(!(has('hood') && ['cap', 'cape', 'bob', 'knot', 'crop', 'scarf', 'collar'].some(has)), 'nothing under a hood pushes through it'); assert.ok(!(has('cape') && ['scarf', 'collar', 'pack'].some(has))); if (a.sp !== 'human') assert.ok(!has('hood') && !has('beard')); assert.equal(has('lantern'), a.sp === 'automaton');
    if (own[world].some(has)) wearing++; if (o.mask !== home.mask) changed++; for (const k of own[world]) if (has(k)) seen.add(k);
  }
  assert.equal(seen.size, 4, `${world}: all four garments are worn`); assert.ok(wearing > 600 && changed > 200, `${world}: ${wearing} of 1000 wear local clothes, ${changed} changed`);
}
console.log(`ok crowd outfits: ${looks.size} distinct combinations of modules among 1500 people, all 24 modules worn`);
