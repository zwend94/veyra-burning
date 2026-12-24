// Contracts without a browser: the draw, progress, claiming once, bad saves and clocks set back. node tests/contracts.mjs
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const J = await import('../js/journal.js');
const R = await import('../js/rpg.js');
const C = await import('../js/contracts.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const json = JSON.stringify, DAY = 864e5, now = Date.UTC(2027, 0, 6, 12);
const known = new Set(J.stats().map(s => s.key));

let valid = true;
for (let k = 0; k < 800; k++) for (const kind of ['day', 'week']) {
  const l = C.contractsFor(kind, k);
  if (l.length !== C.COUNT[kind] || new Set(l.map(c => c.stat)).size !== l.length || l.some(c => !known.has(c.stat) || !(c.need > 0) || !(c.credits > 0) || !R.def(c.item))) valid = false;
}
check('every draw uses real statistics and items, without repeats', valid);
check('the same date gives the same contracts', json(C.contractsFor('day', C.dayKey(now))) === json(C.contractsFor('day', C.dayKey(now + 3 * 36e5))));
check('weeks turn over on Monday', C.weekKey(C.dayKey(Date.UTC(2027, 0, 3))) + 1 === C.weekKey(C.dayKey(Date.UTC(2027, 0, 4))) && C.weekKey(C.dayKey(Date.UTC(2027, 0, 4))) === C.weekKey(C.dayKey(Date.UTC(2027, 0, 10))));

G.mode = 'foot'; G.credits = 0; G.flags = {}; R.rpgLoad(undefined); J.journalLoad({ stats: { footKills: 500, shipKills: 500, walked: 5e5, flown: 5e6, jobs: 500, earned: 5e6, races: 500 } });
let list = C.contracts(now);
check('three daily and one weekly, starting from nothing', list.length === 4 && list.filter(c => c.kind === 'day').length === 3 && list.every(c => c.have === 0 && !c.done && !c.claimed));
check('an unfinished contract pays nothing', !C.claim('day', 0, now).ok && G.credits === 0);
J.bump(list[0].stat, list[0].need);
const first = C.claim('day', 0, now);
check('a finished one pays credits and an item', first.ok && G.credits === list[0].credits && R.itemCount(list[0].item) >= 1, json(first));
check('and only once', !C.claim('day', 0, now).ok && G.credits === list[0].credits);
check('a clock set back pays nothing twice', !C.claim('day', 0, now - 3 * DAY).ok && G.credits === list[0].credits && G.flags.contracts.d.k === C.dayKey(now));
G.flags = JSON.parse(json(G.flags));
check('the claim survives a save', C.contracts(now)[0].claimed);
list = C.contracts(now + DAY);
check('the next day brings new, unclaimed work from a new baseline', list.filter(c => c.kind === 'day').every(c => !c.claimed && c.have === 0));
check('and going back again does not reopen yesterday', !C.claim('day', 0, now).ok);

for (const junk of [null, 5, 'x', [], { d: 3, w: [] }, { d: { k: 'x', base: 4, got: 'all' } }, { d: { k: C.dayKey(now), base: { footKills: -1 }, got: [9, -1, 'a', 0, 0] } }]) {
  G.flags = { contracts: junk }; const s = C.syncContracts(now);
  if (!(Number.isInteger(s.d.k) && Number.isInteger(s.w.k) && s.d.got.every(i => i === 0) && s.d.got.length <= 1 && Object.values(s.d.base).every(v => v >= 0))) check('bad state is cleaned', false, json(junk));
}

// a full pack keeps the claim for later
G.flags = {}; G.credits = 0; list = C.contracts(now); J.bump(list[1].stat, list[1].need);
for (const id of Object.keys(R.DEFS)) R.addItem(id, 999);
if (!R.itemFits(list[1].item)) check('a full pack pays nothing and keeps the claim', !C.claim('day', 1, now).ok && G.credits === 0 && !C.contracts(now)[1].claimed);

console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
