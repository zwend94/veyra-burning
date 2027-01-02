// "Water Under Seal": state cleaning, opening condition, each way through, consequences paid once. Node only.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const { G, V3 } = await import('../js/core.js'), Rel = await import('../js/relations.js'), { priceHooks } = await import('../js/commerce.js');
const O = await import('../js/open-road.js');

let menu, started = 0, radio = [];
const H = { later: f => () => f?.(), toast() {}, converse: (p, d) => { for (const q of p) assert.ok(typeof q[1] === 'string' && q[1]); d?.(); }, choose: (who, sub, text, opts) => { menu = opts; }, posOf: () => V3(), off: (p, x, y, z) => V3(p.x + x, p.y + y, p.z + z),
  npcMark: id => ({ zone: 'city', pos: V3(), label: id }), kill: (text, o) => ({ text, ...o, fight: true, foes: b => o.spawn(b), start() {}, tick: () => false, end() {}, marker: () => ({ zone: o.zone, pos: o.at(), label: o.label }) }),
  step: (text, o) => { const s = { ...o, text, marker: o.marker && (() => o.marker(s)), sub: o.sub ? () => o.sub(s) : null }, b = { interact: q => (H.handle = { ...q, remove() {} }), ships: () => [], clear() {} };
    s.start = () => { s.done = false; s.failed = null; s.d = {}; o.start?.(s, b); }; s.tick = dt => !!o.tick?.(s, b, dt) || s.done; s.end = () => {}; if (o.onTalk) s.onTalk = () => o.onTalk(s); return s; },
  makeJob: k => arc.jobs[k](() => .5), startJob: () => { started++; return true; }, uiOpen: () => false };
const arc = O.createOpenRoad(H);
const fresh = (o = {}) => { G.flags = { ...o }; G.joined = true; G.story = 2; G.credits = 2000; G.zone = 'city'; G.heat = 0; menu = null; G.npcs = {}; G.handles = []; radio = [];
  G.api = { place: () => null, radio: (w, t) => { assert.ok(t); radio.push(w); }, save() {}, addHeat() {}, onFoot: () => true, vehicle: () => null, playerPos: () => V3() }; };
const pick = re => { const o = menu.find(q => re.test(q.t)); assert.ok(o, `option ${re}`); assert.ok(!o.off, `${o.t} is available`); menu = null; o.f(); };

for (const bad of [undefined, null, 5, [], 'x', { way: 'magic', kept: {}, end: 7 }]) { G.flags = { road: bad }; assert.deepEqual(O.road(), { heard: false, way: null, got: false, kept: null, end: null }); }
fresh(); assert.ok(O.open()); G.joined = false; assert.ok(!O.open()); G.joined = true; G.story = 1; assert.ok(!O.open());
fresh(); assert.equal(arc.services('ngozi', false).length, 1); assert.deepEqual(arc.services('moth', false).map(o=>o.t),['Ask about the Zenith clearance'],'only the newly registered intelligence option; Water Under Seal still begins with Ngozi');

assert.equal(O.ambush({ way: 'papers', kept: 'room' }), 0); assert.ok(O.ambush({ way: 'papers', kept: 'aboard' }) > 0, 'a crate left on the pad draws a crowd even with good papers');
assert.ok(O.ambush({ way: 'fee', kept: 'aboard' }) > O.ambush({ way: 'fee', kept: 'grist' }));

const factor = id => priceHooks.reduce((f, h) => f * (h({ id, place: id === 'brisk' ? 'keelside' : 'x' }) || 1), 1);
const run = ({ way, talk, keep, end, homes }) => {
  fresh(homes ? { homes: { own: ['sump'] } } : {}); started = 0;
  arc.services('ngozi', false)[0].f(); pick(way); assert.equal(started, 1);
  const job = H.makeJob('road_seals'), steps = job.steps(); assert.equal(steps.length, 6); assert.equal(job.roams, true);
  steps[0].start(); if (talk) { assert.equal(steps[0].talk, talk); steps[0].onTalk(); pick(/^Pay/); assert.ok(steps[0].tick(.1)); } else assert.ok(steps[0].fight);
  steps[1].start(); H.handle.f(); assert.ok(steps[1].tick(.1)); assert.equal(O.road().got, true);
  steps[2].start(); for (let i = 0; i < 20 && !menu; i++) steps[2].tick(.1); pick(keep); assert.ok(steps[2].tick(.1));
  steps[3].start(); const up = steps[3];
  G.zone = 'space'; steps[4].start(); assert.ok(!steps[4].tick(.1)); assert.equal(steps[4].marker().zone, 'space'); G.zone = 'kharuun'; assert.ok(steps[4].tick(.1));
  steps[5].start(); assert.ok(!steps[5].tick(.1)); H.handle.f(); pick(end); assert.ok(steps[5].tick(.1));
  const cr = G.credits; job.win(); assert.ok(!O.open()); assert.equal(arc.services('ngozi', false).length, 0); assert.ok(radio.includes('Ngozi')); assert.ok(arc.greet('ngozi'));
  return { up, gained: G.credits - cr, tam: Rel.value('tamsin') };
};
let q = run({ way: /papers/, talk: 'moth', keep: /own room/, end: /all forty/, homes: true });
assert.ok(!q.up.fight, 'good papers and a quiet room mean an inspection, not a fight'); assert.equal(q.gained, 0); assert.ok(q.tam > 0); assert.ok(factor('nim') < .95); assert.equal(G.credits, 2000 - O.COST.papers);
q = run({ way: /Take them/, keep: /Grist/, end: /counter/ }); assert.ok(q.up.fight); assert.ok(q.gained > 0); assert.ok(q.tam < 0); assert.ok(factor('nim') > 1 && factor('ngozi') < 1);
q = run({ way: /release fee/, talk: 'hale', keep: /Aboard/, end: /ten for Keelside/ }); assert.ok(q.up.fight); assert.ok(factor('brisk') < 1); assert.ok(arc.talk('keelside').length);

// no room: the room is offered but cannot be used; dropping the job keeps what was already done
fresh({ road: { way: 'fee', got: 1 } }); const s = H.makeJob('road_seals').steps(); s[0].start(); assert.ok(s[0].tick(.1), 'the store is not robbed twice'); s[1].start(); assert.ok(s[1].tick(.1)); s[2].start(); for (let i = 0; i < 20 && !menu; i++) s[2].tick(.1); assert.ok(menu[0].off);
G.credits = 0; fresh({ road: { way: 'fee' } }); G.credits = 10; const f = H.makeJob('road_seals').steps()[0]; f.start(); f.onTalk(); assert.ok(menu[0].off, 'no fee on credit'); assert.ok(!f.tick(.1));
// the call comes once, in the city, when nothing else is going on
fresh(); for (let i = 0; i < 40; i++) arc.update(1, true); assert.equal(radio.length, 0); for (let i = 0; i < 80; i++) arc.update(1, false); assert.deepEqual(radio, ['Ngozi']);
console.log('ok open road: opening condition, three ways, three endings, consequences, resume after a drop, damaged state');
