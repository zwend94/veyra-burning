// Battles over Veyra: saved state, damaged records, decay, price bounds and what is open before joining.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const { G } = await import('../js/core.js'), S = await import('../js/orbit-battles.js'), { priceHooks } = await import('../js/commerce.js');
const fresh = { kin: 0, won: 0, lost: 0, log: [], tired: 0, age: 0, rest: 0 };
for (const bad of [undefined, null, 3, 'x', [], { kin: 'a', won: NaN, lost: -4, log: 'no', tired: {}, age: Infinity }, { log: [null, 4, { kind: 'nope', end: 'won' }, { kind: 'sky_line' }] }])
  assert.deepEqual(S.read({ sky: bad }), fresh, JSON.stringify(bad));
assert.equal(S.read({ sky: { kin: 99 } }).kin, 3); assert.equal(S.read({ sky: { kin: -99 } }).kin, -3);

const f = { sky: 'damaged' };
for (let i = 0; i < 9; i++) S.record('sky_convoy', 'won', true, true, f);
assert.equal(f.sky.kin, 3); assert.equal(f.sky.won, 9); assert.equal(f.sky.log.length, 4); assert.equal(f.sky.tired, 4);
for (let i = 0; i < 9; i++) S.record('sky_wreck', 'unanswered', false, false, f);
assert.equal(f.sky.kin, -3); assert.equal(f.sky.lost, 9); assert.equal(f.sky.tired, 4, 'offscreen fights do not tire');
S.record('sky_convoy', 'thin', null, true, f); assert.equal(f.sky.kin, -3, 'a thin result changes no hold');
assert.deepEqual(S.read(JSON.parse(JSON.stringify(f))), f.sky, 'survives a save round trip');

// decay: one step toward nothing per 20 minutes of play, never past it
f.sky.age = 0; S.decay(1199, f); assert.equal(f.sky.kin, -3); S.decay(1, f); assert.equal(f.sky.kin, -2);
for (let i = 0; i < 8; i++) S.decay(1200, f); assert.equal(f.sky.kin, 0); assert.equal(f.sky.tired, 0);
const g = {}; S.decay(5000, g); assert.equal(g.sky, undefined, 'nothing is written for a player who never fought');

assert.equal(S.payMul(0), 1); assert.ok(S.payMul(1) < 1 && S.payMul(3) < S.payMul(2)); assert.equal(S.payMul(4), S.payMul(3)); assert.ok(S.payMul(99) > 0);
for (const k of [-99, -3, -1, 0, 1, 3, 99, NaN]) assert.ok(S.priceFactor(k) >= .97 && S.priceFactor(k) <= 1.03, String(k));
assert.ok(S.priceFactor(3) < 1 && S.priceFactor(-3) > 1);
const hook = priceHooks.at(-1); G.flags = { sky: { kin: 3 } }; G.zone = 'city';
assert.equal(hook({ id: 'x' }), .97); G.zone = 'kharuun'; assert.equal(hook({ id: 'x' }), 1, 'Veyra only');
G.zone = 'city'; G.flags = {}; assert.equal(hook({ id: 'x' }), 1);

assert.deepEqual(S.available(false), ['sky_convoy', 'sky_wreck']); assert.ok(S.available(true).includes('sky_line'));
const made = [], sky = S.createOrbitBattles({ later: x => () => x?.(), running: () => null, makeJob: k => (made.push(k), { desc: '', reward: 1 }), offerJob: () => {} });
G.joined = false; assert.equal(sky.services('varro').length, 0, 'Varro is not offering to a stranger'); assert.equal(sky.services('odessa').length, 0);
for (let i = 0; i < 6; i++) { G.flags = { sky: { won: i } }; sky.services('quartermaster', false)[0].f(); }
assert.ok(!made.includes('sky_line'), 'no Dominion line before joining');
G.joined = true; assert.equal(sky.services('varro', false).length, 1); assert.equal(sky.services('ledger', true)[0].off, true);
G.flags = {}; assert.deepEqual(sky.talk('halden'), []);
S.record('sky_line', 'spared', true); assert.match(sky.talk('halden').join(' '), /struck their lights|alive/);
assert.equal(sky.marker(), null);
console.log('ok orbit battle state, damaged records, decay, price bounds, pay falloff and gating before joining');
