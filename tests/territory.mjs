// Contested districts: state cleaning, the schedule, arrangements, one post lost and won back, no second
// payout, save round trip. Node only; js/liberation.js needs a page, so its two calls are stood in for here
// (tests/territory.cjs runs the real ones).
import assert from 'node:assert/strict';
import { register } from 'node:module';
const stub = `import {G} from '${new URL('../js/core.js', import.meta.url).href}';
const f=()=>(G.flags.posts||={});export const isFree=t=>(f()[t]&7)===7;
export const losePost=(t,k)=>{if(!(f()[t]&1<<k))return false;f()[t]&=~(1<<k);return true;};`;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return{url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};if(s==='./liberation.js'&&c.parentURL.endsWith('/territory.js'))return{url:${JSON.stringify('data:text/javascript,' + encodeURIComponent(stub))},shortCircuit:true};return n(s,c)}`));
const { G, V3 } = await import('../js/core.js'), { priceHooks } = await import('../js/commerce.js'), { upgrade } = await import('../js/saves.js');
const T = await import('../js/territory.js');

let menu, radio = [], started = [], running;
const H = { later: f => () => f?.(), toast() {}, converse: (p, d) => d?.(), choose: (who, sub, text, opts) => { menu = opts; }, worth: n => n, uiOpen: () => false, running: () => running,
  landAt: text => ({ text }), step: (text,o) => ({ text,...o }), kill: (text, o) => ({ text, ...o, tick: () => false }), gone: l => l.every(e => !e.alive),
  makeJob: k => Object.assign(t.jobs[k](() => .3), { kind: k }), startJob: j => { started.push(j); return true; } };
const t = T.createTerritory(H);
const pick = re => { const o = menu.find(q => re.test(q.t)); assert.ok(o && !o.off, `option ${re}`); menu = null; o.f(); };
const fresh = (flags = {}) => {
  G.flags = flags; G.joined = true; G.zone = 'sea'; G.safe = false; G.credits = 500; G.places = []; G.npcs = {}; G.handles = []; G.journal = { stats: { jobs: 0, time: 100 }, log: [], codex: [] };
  G.api = { radio: (w, line) => { assert.ok(line && !line.includes('$')); radio.push(line); }, save() {}, clearHeat() {}, dockedAt: () => null };
  radio = []; started = []; running = undefined; menu = null;
};
const tick = (quiet = false) => t.update(1.1, quiet);
const jobs = n => { G.journal.stats.jobs = n; };
const freeTown = (town = 'halden') => { (G.flags.posts ||= {})[town] = 7; };

// damaged state reads as fresh, field by field, and writing over it is safe
for (const bad of [undefined, null, 5, 'x', [], { arr: 5, threat: { town: 'court', at: 1 }, lost: { halden: 9 }, next: -1 }]) {
  G.flags = { turf: bad }; assert.deepEqual(T.turf(), { arr: {}, since: {}, lost: {}, held: {}, officer: {}, threat: null, next: null });
}
fresh({ turf: { arr: { halden: 'moat', glass: 'watch' }, threat: 'soon' } }); freeTown(); tick();
assert.deepEqual(G.flags.turf.arr, { glass: 'watch' }); assert.equal(G.flags.turf.since.halden, 100); assert.ok(!('threat' in G.flags.turf));

// nothing in the first hour, then after some jobs, one at a time, never while quiet
fresh(); freeTown(); freeTown('glass'); G.flags.posts.court = 7; tick();
assert.equal(G.flags.turf.since.court, undefined, 'the Court is never contested');
jobs(40); tick(); assert.equal(G.flags.turf.threat, undefined, 'first hour of play');
G.journal.stats.time = 100 + T.GRACE_PLAY; tick(); assert.equal(G.flags.turf.threat, undefined, 'a gap in jobs before the first'); assert.equal(G.flags.turf.next, 43);
jobs(43); tick(true); assert.equal(G.flags.turf.threat, undefined, 'quiet');
G.safe = true; tick(); assert.equal(G.flags.turf.threat, undefined, 'menu open'); G.safe = false;
tick(); const th = G.flags.turf.threat; assert.ok(th && ['halden', 'glass'].includes(th.town)); assert.equal(radio.length, 1);
tick(); jobs(44); tick(); assert.equal(G.flags.turf.threat, th.town && G.flags.turf.threat); assert.equal(radio.length, 1, 'one warning, no nagging');

// ignored: one post falls, once
const town = th.town; jobs(46); tick(true); assert.equal(G.flags.posts[town], 7, 'not while quiet');
tick(); const bits = G.flags.posts[town]; assert.equal([1, 2, 4].filter(b => bits & b).length, 2, 'exactly one post'); assert.equal(radio.length, 2);
assert.ok(G.flags.turf.lost[town] !== undefined); tick(); tick(); assert.equal(radio.length, 2);
assert.ok(t.talk(town).length); const other = town === 'halden' ? 'glass' : 'halden'; assert.equal(G.flags.posts[other], 7);

// taken back: the grace hour starts again
G.flags.posts[town] = 7; delete G.flags.turf.lost[town]; G.journal.stats.time += 50; tick(); assert.equal(G.flags.turf.since[town], G.journal.stats.time);

// nothing after the war is won, and a pending threat is dropped quietly
fresh({ won: true, posts: { halden: 7 }, turf: { since: { halden: 0 }, next: 0, threat: { town: 'halden', at: 0 } } }); G.journal.stats.time = 99999; jobs(50); tick(); tick();
assert.equal(G.flags.turf.threat, undefined); assert.equal(G.flags.posts.halden, 7); assert.equal(radio.length, 0);

// arrangements: chosen once, through the district's own person or Tamsin, and they differ
fresh(); assert.equal(t.services('brannik', false).length, 0); freeTown(); freeTown('glass');
assert.equal(t.services('moth', false).length, 0);
t.services('brannik', false)[0].f(); pick(/market/); assert.equal(G.flags.turf.arr.halden, 'market'); assert.equal(t.services('brannik', false).length, 0, 'once');
t.services('tamsin', false)[0].f(); pick(/Glass/); pick(/watch/); assert.equal(G.flags.turf.arr.glass, 'watch'); assert.equal(t.services('tamsin', false).length, 0);
const price = place => priceHooks.reduce((f, h) => f * (h({ id: 'x', place }) || 1), 1);
assert.ok(price('halden') < 1); assert.equal(price('glass'), 1); G.flags.posts.halden = 3; assert.equal(price('halden'), 1, 'no benefit while a post is down');
const s = T.turf(); assert.ok(T.wavesOf(s, 'glass')[0].length < T.wavesOf(s, 'sump')[0].length); assert.ok(T.graceOf(s, 'glass') > T.graceOf(s, 'halden')); assert.ok(T.gapOf({ arr: { a: 'cell' }, officer: {} }, 'a') < T.gapOf(s, 'sump'));
for (const [a, b] of Object.values(T.WAVES)) { assert.notDeepEqual(a, b); assert.ok(a.length <= 4 && b.length <= 4); }
assert.ok(T.WAVES.cell.every(w => w.length + 3 <= 6), 'with two fighters and the relay, six at most');
assert.ok(t.talk('halden').length === 0); G.flags.posts.halden = 7; assert.ok(t.talk('halden').length);

// defence: fixed step count, checkpoints, one payout, lasting record
for (const r of [.3, .7]) { const j = t.jobs.turf_halden(() => r), list = j.steps(); assert.equal(list.length, 4); assert.ok(j.reward > 0); }
for (const id of Object.keys(t.jobs)) assert.ok(id.startsWith('turf_') && t.deeds[id]);
G.flags.turf.threat = { town: 'halden', at: 0 };
assert.equal(t.services('brannik', false).find(o => /Defend/.test(o.t)).off, false);
t.services('tamsin', false).find(o => /Defend/.test(o.t)).f(); assert.equal(started.length, 1); assert.equal(started[0].kind, 'turf_halden');
jobs(7); started[0].win(); const after = JSON.stringify(G.flags); assert.equal(G.flags.turf.threat, undefined); assert.equal(G.flags.turf.held.halden, 1); assert.equal(G.flags.turf.next, 8 + 5);
started[0].win(); assert.equal(JSON.stringify(G.flags), after, 'a second win changes nothing');
assert.equal(G.flags.posts.halden, 7);

// save round trip
const save = upgrade({ v: 2, credits: 1, story: 0, ship: 'kestrel', owned: ['kestrel'], flags: JSON.parse(after) }, { kestrel: {} });
const was = T.turf(); G.flags = save.flags; assert.deepEqual(T.turf(), was);
// The officer choice is only committed by the successful job's win callback.
// Before that point a reload of the checkpoint must not award the sheet or
// mutate standing. The existing save's live threat allows a legitimate
// retry; completed/invalid turf_* jobs cannot be resumed for another payout.
fresh({posts:{halden:7},turf:{threat:{town:'halden',at:0}}});
const place={pos:V3(0,0,0),nodes:[[0,0,0],[10,0,0],[20,0,0]],links:[[1],[0,2],[1]],pads:[]};
G.api.place=()=>place;
const makeChoice=()=>{const j=t.jobs.turf_halden(()=>.3),s={d:{}};let ask;
  j.steps()[3].start(s,{interact:h=>{ask=h.f;}});ask();pick(/orders sheet/);assert.equal(s.done,true);return j;};
assert.equal(t.spent('quest_heist'),false);assert.equal(t.spent('turf_halden'),false);assert.equal(t.spent('turf_glass'),true);
makeChoice();assert.equal(G.credits,500);assert.equal(G.flags.turf.officer,undefined);
const pending=upgrade({v:2,credits:500,story:0,ship:'kestrel',owned:['kestrel'],flags:JSON.parse(JSON.stringify(G.flags))},{kestrel:{}});
G.flags=pending.flags;assert.equal(t.spent('turf_halden'),false,'live warning can resume its checkpoint');
const retry=makeChoice();retry.win();assert.equal(G.credits,620);assert.equal(G.flags.turf.officer.halden,'orders');
assert.equal(t.spent('turf_halden'),true);retry.win();assert.equal(G.credits,620,'repeat win does not grant the orders sheet twice');
const invalid=upgrade({v:2,credits:1,story:0,ship:'kestrel',owned:['kestrel'],flags:{turf:'bad',quests:{heist:'burned'}}},{kestrel:{}});
assert.equal(invalid.flags.turf,undefined);assert.deepEqual(invalid.flags.quests,{heist:'burned'});
console.log('ok territory: cleaning, schedule, one-post loss and recovery, arrangements, single payout, save round trip');

// every section a friend could thin keeps its officers and heavies
const A = await import('../js/assist.js');
for (const list of Object.values(T.WAVES)) for (const wave of list) {
  const thinned = A.thin(wave), heavy = w => w.filter(l => l === 'officer' || l === 'bulwark').length;
  assert.equal(heavy(thinned), heavy(wave)); assert.ok(thinned.length >= 2 && thinned.length >= wave.length - 1);
}
console.log('territory assist: ok');
