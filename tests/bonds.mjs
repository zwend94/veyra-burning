// What friendship does: gifts, favors, prices and kept-back stock. node tests/bonds.mjs
import assert from 'node:assert/strict';
import { imp, doc } from './node-dom.mjs';
const { G } = await imp('core.js'), R = await imp('rpg.js'), Rel = await imp('relations.js'), C = await imp('commerce.js'), M = await imp('merchants.js');
for (const f of ['concord-rows', 'drain-road', 'kharuun', 'elyndra', 'chandra', 'habes']) await imp(`${f}.js`).catch(e => { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; });
const B = await imp('bonds.js'), K = await imp('contacts.js');
const fresh = () => { G.flags = { econ: { clock: 5000 } }; G.credits = 5000; G.zone = 'city'; G.rpg = null; const s = R.rpgState(); s.bag.length = 0; s.inventory.length = 0; return s; };
G.api = { repair() { G.fixed = true; }, lowerHeat: n => { G.heat = Math.max(0, G.heat - n); return true; } };
B.keepBack();

fresh();
// ---- the table names real things
const T = await imp('catalog.js'), ALL = [...Object.keys(R.ITEMS), ...[...T.CONSUMABLES, ...T.PARTS, ...T.VALUABLES].map(e => Array.isArray(e) ? e[0] : e.id)].filter(id => R.def(id));
const words = new Set(ALL.flatMap(id => { const d = R.def(id); return [id, d.kind, d.sub, d.slot, ...(d.tags || [])]; }));
for (const b of B.BONDS) {
  for (const w of [...b.likes, ...b.dislikes]) assert.ok(words.has(w) || R.def(w), `${b.id}: nothing in the game is "${w}"`);
  for (const k of Object.keys(b.perk)) assert.ok(R.STATS[k], `${b.id}: no stat ${k}`);
  assert.ok(B.perkText(b.id).length > 4 && !/undefined|NaN/.test(B.perkText(b.id)), b.id + ' says what it is worth');
  for (const m of b.shops) assert.ok(M.merchant(m), `${b.id}: no counter ${m}`);
  if (b.kept) assert.ok(M.merchant(b.kept[0]).stock.some(e => e[0] === b.kept[1] && (e[2]?.bond?.[0] === b.id || !e[2]?.bond)), `${b.id}: kept stock is on the shelf`);
  for (const [i] of b.favor.gives.items || []) assert.ok(R.def(i), `${b.id}: no item ${i}`);
}
assert.equal(new Set(B.BONDS.map(b => b.world)).size, 5, 'somebody on every world');

// ---- giving
R.addItem('night_coffee', 3); R.addItem('vacuum_gin', 1); G.flags.rel = {}; Rel.nudge('tamsin', 1, 'met');
let l = B.giftList('tamsin'); assert.ok(l.find(g => g.id === 'night_coffee').taste >= 5); assert.equal(l.find(g => g.id === 'vacuum_gin').taste, -2);
let r = B.give('tamsin', { item: 'night_coffee' }); assert.ok(r.ok && r.n >= 5, 'a liked gift moves them'); assert.equal(R.itemCount('night_coffee'), 2, 'one is used'); assert.equal(G.credits, 5000, 'no courier at home');
r = B.give('tamsin', { item: 'night_coffee' }); assert.ok(!r.ok && R.itemCount('night_coffee') === 2, 'the same gift again is refused and kept');
const was = Rel.value('tamsin'); r = B.give('tamsin', { item: 'vacuum_gin' }); assert.ok(r.ok && Rel.value('tamsin') < was, 'a bad gift costs');
assert.ok(!B.give('tamsin', { item: 'no_such' }).ok); assert.ok(!B.give('nobody', { item: 'night_coffee' }).ok);
// by courier, and only when it can be paid
assert.equal(B.courier('hadda'), B.COURIER); G.credits = 10; assert.ok(!B.give('hadda', { item: 'night_coffee' }).ok); assert.equal(R.itemCount('night_coffee'), 2);
G.credits = 100; assert.ok(B.give('hadda', { item: 'night_coffee' }).ok); assert.equal(G.credits, 60); G.zone = 'kharuun'; assert.equal(B.courier('hadda'), 0); G.zone = 'city';
// gifts alone stop at friendship
fresh(); G.flags.rel = {};
for (const id of ALL) { const s = R.rpgState(); s.bag.length = 0; if (B.taste('deke', id) > 0 && R.addItem(id, 1)) B.give('deke', { item: id }); }
assert.ok(Rel.atLeast('deke', 'friend') && !Rel.atLeast('deke', 'confidant'), `gifts reach a friend at most (${Rel.value('deke')})`);

// ---- what a friend is worth
fresh(); G.flags.rel = {}; const hull = R.stat('shipHull', 1); G.flags.rel.deke = { v: 45, seen: {} }; assert.equal(Rel.stage('deke'), 'friend'); assert.ok(Math.abs(R.stat('shipHull', 1) - hull - .04) < 1e-9, 'a friend helps');
G.flags.rel.deke.v = 90; assert.ok(Math.abs(R.stat('shipHull', 1) - hull - .08) < 1e-9, 'a confidant helps twice as much');
const price = v => { G.flags.rel.deke = { v, seen: {} }; return C.listing('odessa').find(e => e.price > 60).price; };
const plain = price(0), friend = price(45), foe = price(-40); assert.ok(friend < plain && foe > plain, `prices follow (${friend} ${plain} ${foe})`);
const held = v => { G.flags.rel.tamsin = { v, seen: {} }; return C.listing('odessa').find(e => e.id === 'yard_patch'); };
assert.ok(held(0).why.includes('friends of Tamsin'), 'kept back from strangers'); assert.ok(!held(45).why, 'sold to a friend');

// ---- favors
fresh(); G.flags.rel = {}; assert.ok(!B.askFavor('tamsin').ok); G.flags.rel.tamsin = { v: 45, seen: {} };
assert.ok(B.askFavor('tamsin').ok); assert.equal(R.itemCount('medkit'), 2); assert.ok(!B.askFavor('tamsin').ok, 'not twice'); G.flags.econ.clock += B.FAVOR_WAIT; assert.ok(B.favor('tamsin').ok, 'again after a while');
G.flags.rel.deke = { v: 45, seen: {} }; G.vehicles = [{owned: true, ground: false}]; assert.ok(B.askFavor('deke').ok && G.fixed); G.flags.rel.moth = { v: 45, seen: {} }; G.heat = 0; assert.ok(!B.askFavor('moth').ok, 'nothing to lose'); G.heat = 3; assert.ok(B.askFavor('moth').ok); assert.equal(G.heat, 1);
// a save with nonsense in it, and one from before any of this
for (const v of [undefined, null, 7, 'x', { gifts: 3, favor: 'n' }]) { G.flags.bonds = v; assert.doesNotThrow(() => { B.favor('tamsin'); B.giftList('tamsin'); R.addItem('steam_bun', 1); B.give('tamsin', { item: 'steam_bun' }); B.askFavor('hadda'); }, JSON.stringify(v)); G.flags.rel.tamsin.seen = {}; }
assert.ok(K.known().length >= 1);
// Exercise actual contact-sheet controls and the real player repair implementation.
fresh(); G.vehicles = []; G.heat = 0; G.mode = 'foot';
const { repair } = await imp('player.js'), { upgrade } = await imp('saves.js');
let repairCalls = 0, writes = 0;
G.api = { repair() { repairCalls++; repair(); }, lowerHeat: n => { G.heat = Math.max(0,G.heat-n); return true; }, save() { writes++; } };
Rel.nudge('deke', 45, 'test-met'); Rel.nudge('moth', 45, 'test-met');
const borrowed = {owned:false, ground:false, hull:2, hullMax:100}, rover = {owned:true, ground:true, hull:3, hullMax:100};
G.vehicles = [borrowed, rover];
assert.match(B.favor('deke').why, /ship to be available/);
assert.equal(B.askFavor('deke').ok, false); assert.equal(repairCalls, 0); assert.equal(G.flags.bonds, undefined);
assert.match(B.favor('moth').why, /Nobody is looking/); assert.equal(B.askFavor('moth').ok,false); assert.equal(G.flags.bonds, undefined);
const node = key => doc.uiRoot.all().find(e => e.dataset.k === key), open = async () => {
  K.openContacts();
  for (let i=0; i<50 && !node('who-deke'); i++) await new Promise(r => setTimeout(r,10));
  assert.ok(node('who-deke'), 'real contacts sheet opened');
};
await open(); assert.match(doc.uiRoot.textContent, /Deke needs your ship to be available/);
node('who-deke').click(); assert.ok(node('favor').disabled); node('favor').click();
assert.equal(repairCalls, 0); assert.equal(writes, 0);
node('back').click(); node('who-moth').click(); assert.ok(node('favor').disabled);
node('close').click();
const craft = {owned:true, ground:false, hull:2, hullMax:100, shield:1, shieldMax:10, missiles:0, D:{missiles:4}};
G.vehicles.push(craft); G.heat=3;
await open(); node('who-deke').click(); assert.equal(node('favor').disabled,false);
node('favor').click(); assert.equal(repairCalls,1); assert.equal(craft.hull,100); assert.equal(craft.shield,10);
assert.equal(borrowed.hull,2); assert.equal(rover.hull,3); assert.equal(G.flags.bonds.favor.deke,5000); assert.equal(writes,2);
assert.ok(node('favor').disabled); node('favor').click(); assert.equal(repairCalls,1);
node('close').click();
const saved = upgrade({v:2, credits:5000, story:0, ship:'kestrel', owned:['kestrel'], flags:JSON.parse(JSON.stringify(G.flags))}, {kestrel:{}});
G.flags = saved.flags; G.vehicles = [];
assert.match(B.favor('deke').why, /Too soon/); assert.equal(B.askFavor('deke').ok,false);
G.flags.econ.clock += B.FAVOR_WAIT;
assert.match(B.favor('deke').why, /ship to be available/); assert.equal(B.askFavor('deke').ok,false);
assert.equal(G.flags.bonds.favor.deke,5000,'expired but unusable favor does not reset cooldown');
G.vehicles = [craft]; await open(); node('who-moth').click(); assert.equal(node('favor').disabled,false);
node('favor').click(); assert.equal(G.heat,1); assert.equal(G.flags.bonds.favor.moth,6500); assert.ok(node('favor').disabled);
node('close').click();
console.log('ok native contact controls, actual owned ship repair, missing ship/heat refusal, cooldown and save normalization');
console.log(`bonds: ${B.BONDS.length} people on 5 worlds, prices ${friend}/${plain}/${foe}`);
process.exit(0);
