// The living settlement in Ashwater, on the real mounted surface: walk to each
// door from the arrival point against the real collision, use every service,
// play both kinds of work, Continue from a Format-2 slot and release it all.
// node tests/ashwater-life.mjs
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';

const { G, V3 } = await imp('core.js');
const R = await imp('rpg.js'), C = await imp('commerce.js'), M = await imp('merchants.js'), J = await imp('journal.js');
const { ui } = await imp('ui.js'), W = await imp('world.js'), { roots } = W;
const { createSaves, stow, unstow } = await imp('saves.js');
await imp('kharuun.js');
const S = await imp('settlement.js'), { ASHWATER: A } = await imp('khashwater.js');
const { surfaceFor, prepareZone } = await imp('universe.js');
const { height, SITES } = await imp('khland.js');
const { dayKey } = await imp('contracts.js');
const Crowd = await imp('crowd.js'), Routines = await imp('civilian-routines.js'), { regionalWorkLine } = await imp('planetary-crowd.js');

let dialog = null, shopped = [], toasts = [], saves = 0, handles = G.handles = [];
const me = V3();
ui.choose = d => { dialog = d; }; ui.toast = t => toasts.push(t); ui.banner = () => {}; ui.isOpen = () => false;
const player = { alive: true, hp: 100, maxHp: 100 };
G.api = { playerPos: () => me, save: () => { saves++; }, shop: id => { shopped.push(id); C.discover(id); }, heal: n => { player.hp = Math.min(player.maxHp, player.hp + n); },
  interact(o) { const h = { ...o, pos: V3().copy(o.pos), remove() { const i = handles.indexOf(h); if (i >= 0) handles.splice(i, 1); } }; handles.push(h); return h; },
  spawnTroops: () => [], removeEnts: () => {}, metricMission: () => {} };

await prepareZone('kharuun');
const surface = surfaceFor('kharuun');
let mounted = null;
function load(flags = { kharuun: { step: 5, choice: 'cut' } }, credits = 2000) {
  Object.assign(G, { flags, credits, zone: 'kharuun', mode: 'foot', player, vehicles: [], ents: [], npcs: {}, places: surface.regions(), cargo: {}, time: 1 });
  player.alive = true; player.hp = 100; R.rpgLoad(undefined); J.journalLoad(undefined);
  surface.load(); tick();
}
function tick() { mounted ||= true; surface.campaign?.update?.(.1, me); }
const unload = () => { surface.unload(); mounted = null; };
const ashwater = () => G.places.find(p => p.id === 'ashwater' && p.zone === 'kharuun');
const find = label => handles.find(h => h.label === label && h.zone === 'kharuun');
const choose = t => { const o = dialog.opts.find(q => q.t === t); assert.ok(o, `${t} in ${dialog.opts.map(q => q.t)}`); assert.ok(!o.off, t + ' is off'); o.f?.(); };

// ---- a body that can only go where the real collision lets it
const R_ = .34;
const open = (x, z) => !W.solid(x, height(x, z) + 1, z, R_, .7).length;
function route(from, to) {
  const step = .5, key = (i, k) => i + ',' + k, start = [Math.round(from[0] / step), Math.round(from[1] / step)];
  const goal = (i, k) => Math.hypot(i * step - to[0], k * step - to[1]) < .6;
  const prev = new Map([[key(...start), null]]), q = [start];
  for (let n = 0; n < q.length && n < 250000; n++) {
    const [i, k] = q[n];
    if (goal(i, k)) { const path = []; for (let at = [i, k]; at; at = prev.get(key(...at))) path.unshift([at[0] * step, at[1] * step]); return path; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = i + a, z = k + b;
      if (!prev.has(key(x, z)) && Math.abs(x * step) < 700 && Math.abs(z * step) < 700 && open(x * step, z * step)) { prev.set(key(x, z), [i, k]); q.push([x, z]); }
    }
  }
  return null;
}
function walk(from, to) {
  const path = route(from, to); assert.ok(path, `a route to ${to}`);
  const body = { p: V3(from[0], height(...from), from[1]), v: V3(), w: .32, h: 1.75, ground: true };
  for (const [x, z] of [...path, to]) for (let n = 0; n < 240; n++) {
    const dx = x - body.p.x, dz = z - body.p.z, d = Math.hypot(dx, dz); if (d < .3) break;
    body.v.set(dx / d * 4, -.4, dz / d * 4); W.moveBody(body, Math.min(1 / 60, d / 4));
  }
  assert.ok(Math.hypot(body.p.x - to[0], body.p.z - to[1]) < .8, `walked to ${to}, ended ${body.p.x.toFixed(1)},${body.p.z.toFixed(1)}`);
  return body.p;
}
const spawn = [SITES.spawn.x, SITES.spawn.z];
const goTo = spot => { me.copy(walk(spawn, spot)); tick(); };

// ---- mounted: townsfolk, keepers and prompts
load();
const town = ashwater();
assert.ok(town.people.length >= 18 && town.people.length <= 24, 'a modest crowd: ' + town.people.length);
assert.ok(town.links.filter(l => l.length).length > 40, 'a connected street graph');
const keepers = town.people.filter(p => p.stationary);
assert.deepEqual(keepers.map(k => k.name), A.services.filter(s => s.keeper).map(s => s.keeper[0]));
assert.equal(keepers.filter(k => k.merchant).length, 3);
for (const k of keepers) assert.ok(open(k.x, k.z), k.name + ' stands clear of walls');
console.log('ok', town.people.length, 'townsfolk, keepers behind three hatches, the rest house and the crew board');

// ---- every door: walk from the arrival point and use the prompt
for (const s of A.services) {
  const spot = S.spots(s).front; goTo(spot);
  const h = find(s.label); assert.ok(h, s.label); assert.ok(me.distanceTo(h.pos) < h.r, s.label + ' within reach');
  const before = shopped.length; dialog = null; h.f();
  if (s.kind === 'counter') {
    assert.deepEqual(shopped.slice(before), [s.id]);
    const row = C.listing(s.id).find(e => e.ok); assert.ok(row, s.id + ' sells something');
    const credits = G.credits, bought = C.buy(s.id, row.key, 1); assert.ok(bought.ok, bought.why); assert.equal(G.credits, credits - bought.total);
  } else assert.equal(dialog.name, s.name);
  // nothing opens from across town, or for someone who has fallen
  const n = shopped.length; dialog = null; me.x += 20; h.f(); me.x -= 20; player.alive = false; h.f(); player.alive = true;
  assert.equal(shopped.length, n); assert.equal(dialog, null, s.id);
}
// no counter pays more for a thing than any counter charges for it
for (const id of S.counterIds(A)) for (const [item] of M.merchant(id).stock) {
  const sell = C.listing(id).find(e => e.id === item)?.price; if (!sell) continue;
  R.addItem(item, 1);
  for (const other of S.counterIds(A)) { const o = C.offers(other).find(e => e.id === item); if (o) assert.ok(o.price < sell, `${item}: ${other} pays ${o.price}, ${id} asks ${sell}`); }
}
console.log('ok six doors walked to and used; purchases charge the listed price; stale, remote and fallen use refused; no resale loop');

// ---- Juno's shelf sits under the story dialogue
goTo([19, -26]);
find('Talk to Juno Karsh').f(); assert.equal(dialog.name, 'Juno Karsh'); const shelf = dialog.opts.find(o => o.t === 'Browse the parts shelf'); assert.ok(shelf);
shelf.f(); assert.equal(shopped.at(-1), 'ashwater_parts');

// ---- rest house
const cot = A.services.find(s => s.kind === 'rest'); goTo(S.spots(cot).front);
find(cot.label).f(); G.credits = 500; player.hp = 40; choose(`Rest (${cot.cost} cr)`); assert.equal(player.hp, 100); assert.equal(G.credits, 500 - cot.cost);
find(cot.label).f(); choose(`Rest (${cot.cost} cr)`); assert.equal(G.credits, 500 - cot.cost, 'no charge when already rested');
G.credits = 5; player.hp = 40; find(cot.label).f(); assert.ok(dialog.opts[0].off); assert.equal(S.rest(player, cot.cost, () => assert.fail()).ok, false); player.hp = 100;
console.log('ok Juno parts shelf and paid rest');

// ---- the upkeep round: take it, walk to each fitting, repair it
const board = A.services.find(s => s.kind === 'board'), u = A.upkeep, day = dayKey();
for (const p of u.points) assert.ok(route(spawn, p.at), 'reachable ' + p.name);
for (let d = day; d < day + 30; d++) assert.equal(new Set(S.due(A, d)).size, u.perDay);
G.credits = 1000;
goTo(S.spots(board).front); find(board.label).f(); assert.match(dialog.text, /3 fittings need a look/); choose('Take today\'s round');
const points = S.due(A, day); assert.deepEqual(S.remaining(A), points);
tick(); assert.match(surface.campaign.objective().title, /Ashwater upkeep/); assert.ok(surface.campaign.marker().pos);
assert.equal(S.startUpkeep(A, day).ok, false);
let expected = 1000;
for (const i of points) {
  goTo(u.points[i].at);
  const label = `Inspect the ${u.points[i].name.toLowerCase()}`, h = find(label); assert.ok(h, label); h.f();
  const [seen, fix] = S.fault(A, i, day); assert.ok(dialog.text.startsWith(seen));
  const option = dialog.opts.find(o => o.t === u.fixes[fix]); option.f(); expected += u.pay.right;
  if (i === points.at(-1)) expected += u.pay.bonus;
  assert.equal(G.credits, expected); option.f(); assert.equal(G.credits, expected, 'one payment per fitting');
  tick(); assert.ok(!find(label), 'prompt gone once repaired');
}
assert.equal(S.keptOf(A), 2); assert.equal(surface.campaign.objective(), null);
assert.equal(S.startUpkeep(A, day).ok, false, 'one round a day');
assert.equal(S.startUpkeep(A, day - 1).ok, false, 'a clock set back earns nothing');
// a kept town is a little cheaper, and says so
const quote = () => C.listing('ashwater_ladle').find(e => e.id === 'saltroot_stew').price;
const keptPrice = quote(); G.flags.work.ashwater.kept = 0; const fullPrice = quote(); G.flags.work.ashwater.kept = 4; assert.ok(quote() < fullPrice && keptPrice <= fullPrice);
assert.match(regionalWorkLine('kharuun', 'ashwater', G.flags), /pumps/);
// wrong repairs pay little and let the town slip
G.flags.work.ashwater = { ...G.flags.work.ashwater, kept: 3 };
assert.ok(S.startUpkeep(A, day + 1).ok); const start = G.credits;
for (const i of S.due(A, day + 1)) { const wrong = Object.keys(u.fixes).find(k => k !== S.fault(A, i, day + 1)[1]); assert.equal(S.repair(A, i, wrong, day + 1).good, false); }
assert.equal(G.credits, start + u.perDay * u.pay.wrong); assert.equal(S.keptOf(A), 2);
console.log('ok upkeep round: taken at the board, three fittings walked to and repaired, paid once, discount earned and lost');

// ---- salvage run, with a Format-2 Continue while carrying
goTo([19, -26]); find('Talk to Juno Karsh').f(); choose('Any salvage work today?');
assert.equal(S.workOf(A).run, 1); assert.equal(S.acceptRun(A).ok, false);
// the pickup is reached on foot from where the wreck track ends (the drive out is the existing road)
me.copy(walk([404, -236], A.errand.from)); tick(); find(A.errand.fromLabel).f(); assert.equal(S.workOf(A).run, 2);
const slots = new Map(), disk = createSaves({ ls: { getItem: k => slots.get(k) ?? null, setItem: (k, v) => slots.set(k, v) }, ships: { kestrel: 1 } });
const snap = () => stow({ v: 2, story: 1, ship: 'kestrel', last: 'ashwater', lastZone: 'kharuun', owned: ['kestrel'], flags: G.flags, credits: G.credits, rpgx: { rpg: R.rpgSave(), journal: J.journalSave() } });
assert.ok(disk.write(1, snap()));
const kept = JSON.stringify(G.flags.work.ashwater), oldShelf = shelf, cot2 = find(cot.label);
unload();
const save = unstow(disk.read(1), R.CAP, e => R.def(e?.id)?.kind !== 'quest'); assert.ok(save);
load(save.flags, save.credits); R.rpgLoad(save.rpgx.rpg);
assert.equal(JSON.stringify(G.flags.work.ashwater), kept, 'work survives Continue');
const n = shopped.length, d0 = dialog; oldShelf.f(); cot2.f(); assert.equal(shopped.length, n, 'old prompts are dead after Continue'); assert.equal(dialog, d0);
goTo([19, -26]); find('Talk to Juno Karsh').f(); const credits = G.credits, scrap = G.cargo.scrap || 0;
const hand = dialog.opts.find(o => o.t === 'Hand over the coupling'); hand.f(); assert.equal(G.credits, credits + A.errand.credits); assert.equal(G.cargo.scrap, scrap + 4);
hand.f(); assert.equal(G.credits, credits + A.errand.credits, 'delivered once'); assert.equal(S.acceptRun(A).ok, false, 'one a day');
assert.ok(S.acceptRun(A, day + 1).ok);
console.log('ok salvage run: Juno, the Broken Back, Continue while carrying, one payment');

// ---- the story still runs, and old or damaged saves load
unload(); load({ kharuun: { step: 0 } });
assert.ok(!G.flags.work?.ashwater, 'mounting writes nothing into an old save');
goTo([19, -26]); find('Talk to Juno Karsh').f(); assert.ok(!dialog.opts.some(o => /salvage/i.test(o.t)), 'no errand before the coupling job');
goTo([SITES.warden.x, SITES.warden.z - 1.5]); find('Talk to Warden Hadda Roun').f(); assert.ok(dialog.opts.some(o => o.t === 'What do you need?'));
G.flags.work = { ashwater: { day: 'x', done: -3, kept: 99, run: 7 } }; assert.deepEqual(S.workOf(A), { day: 0, open: 0, done: 0, right: 0, kept: 0, runDay: 0, run: 0 });
G.flags.work = 'broken'; assert.ok(S.startUpkeep(A, day).ok);
console.log('ok old saves untouched, damaged records reset, campaign talk unchanged');

// ---- the crowd stays on the street and the keepers stay at work
unload(); load(); const live = ashwater();
G.cam = { position: V3(), getWorldDirection: v => v.set(0, 0, -1) }; G.heat = 0;
Crowd.initCrowd({ add() {} });
let inside = 0, checked = 0; const posts = live.people.filter(p => p.stationary).map(p => [p.x, p.z]);
const at = V3(-150, height(-150, 0), 0); // far enough that walkers may be recycled
for (let i = 0; i < 3600; i++) {
  if (i === 1800) at.set(0, 0, 0);
  G.time += 1 / 30; G.cam.position.copy(at).y += 3; Crowd.updateCrowd(at, 1 / 30);
  if (i % 60 === 0) for (const p of live.people) if (!p.stationary && !p.in && !p.down) { checked++; if (W.solid(p.x, p.y + 1, p.z, .15, .5).length) inside++; }
}
assert.ok(Crowd.active === live, 'Ashwater is the active crowd');
assert.deepEqual(live.people.filter(p => p.stationary).map(p => [p.x, p.z]), posts, 'keepers never wander off');
assert.ok(checked > 100 && inside / checked < .02, `walkers keep to clear ground: ${inside}/${checked}`);
assert.ok(live.people.some(p => p.routine), 'residents have rounds');
assert.ok(live.people.some(p => p.routine?.label), 'and walk to named places');
const walker = live.people.find(p => p.routine?.label); assert.match(Routines.civilGreeting(walker, G.flags), /on my way to|pause by/);
console.log('ok crowd: rounds between named places,', inside, 'of', checked, 'samples in a wall');

// ---- everything is released, every time
const count = () => { let n = 0; roots.kharuun.traverse(() => n++); return n; };
unload(); const empty = { handles: handles.length, nodes: count() };
for (let i = 0; i < 3; i++) { load(); unload(); }
assert.deepEqual({ handles: handles.length, nodes: count() }, empty);
assert.equal(ashwater().people.length, 0); assert.equal(ashwater().nodes.length, 0);
assert.ok(open(37.05, -22), 'hatch collision released');
console.log('ok repeated mount and release leaves no prompts, meshes, townsfolk or collision', empty);
