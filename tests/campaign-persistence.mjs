import assert from 'node:assert/strict';
import { upgrade, createSaves, stow, SLOT } from '../js/saves.js';
import { KINDS, finish, pick, resolve, readConvergence } from '../js/convergence-state.js';
const ships = { kestrel: {} }, base = { v: 2, story: 1, credits: 90, ship: 'kestrel', flags: {} };
const check = o => upgrade(o, ships);
assert.equal(check(base).flags.convergence, undefined);
assert.equal(check({ ...base, v: 1 }), null);
console.log('ok old Format-2 saves need no Convergence record');
for (const raw of [null, [], 'bad', 4, { v: 9 }]) {
  const input = { ...base, flags: { convergence: raw, courtStudy: { step: 2 }, hush: true } };
  const before = JSON.stringify(input), result = check(input);
  assert.equal(result.flags.convergence, undefined);
  assert.deepEqual(result.flags.courtStudy, { step: 2 });
  assert.equal(result.flags.hush, true);
  assert.equal(JSON.stringify(input), before);
}
console.log('ok damaged campaign records are removed without mutating other state or the input');
const flags = { kharuun: { step: 0 }, courtStudy: { step: 2 } };
for (const kind of KINDS) {
  assert.equal(finish(flags, kind), true);
  assert.equal(finish(flags, kind), false);
  const restored = check(JSON.parse(JSON.stringify(stow({ ...base, flags }))));
  assert.deepEqual(restored.flags.convergence, flags.convergence);
}
assert.equal(pick(flags, 'oversight', 'rotating'), true);
assert.equal(resolve(flags, 'tables'), true);
assert.equal(resolve(flags, 'open'), false);
const complete = { ...base, flags };
const roundtrip = check(JSON.parse(JSON.stringify(stow(complete))));
assert.deepEqual(roundtrip.flags.convergence, flags.convergence);
assert.equal(readConvergence(roundtrip.flags).resolution, 'tables');
console.log('ok every chapter checkpoint and committed ending survive Format-2 export/import');
const broken = check({ ...base, flags: { convergence: { v: 1, done: ['cv_lane', 'cv_arrivals', 'invalid', 'cv_arrivals'], picks: { witness: 'public', custody: 'bad', unknown: 'x' }, resolution: 'open' } } });
assert.deepEqual(broken.flags.convergence.done, ['cv_arrivals']);
assert.deepEqual(broken.flags.convergence.picks, { witness: 'public' });
assert.equal(broken.flags.convergence.resolution, null);
console.log('ok orphaned completion, duplicate IDs and unknown choices cannot manufacture progress');
const map = new Map(), ls = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
let time = 1;
const create = () => createSaves({ ls, ships, now: () => time++ });
const first = create(), stale = create();
first.write(1, base); first.keep(1); stale.keep(1);
assert.equal(first.write(1, complete), true);
assert.equal(stale.write(1, base), false);
assert.deepEqual(first.read(1).flags.convergence, flags.convergence);
first.keep(1); ls.setItem(SLOT + 1, '{broken');
assert.equal(first.restore(1), true);
assert.deepEqual(first.read(1).flags.convergence, flags.convergence);
console.log('ok stale session cannot erase campaign progress and backup recovery retains the ending');

for (const [ending, choices] of Object.entries({
  charter: { oversight: 'rotating', passage: 'temporary', custody: 'copies' },
  tables: {}, service: { passage: 'temporary' },
  stewards: { oversight: 'house', passage: 'standing' }, open: {},
})) {
  const state = {};
  for (const kind of KINDS) finish(state, kind);
  for (const [key, value] of Object.entries(choices)) pick(state, key, value);
  assert.equal(resolve(state, ending), true, ending);
  assert.equal(check({ ...base, flags: state }).flags.convergence.resolution, ending);
}
console.log('ok all five eligible endings survive load without changing their identity');
