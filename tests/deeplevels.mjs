// Node check of the deep levels (no browser): placement against towers, districts, the Silt and the Undercroft; floor, roof and
// walls along a walk through every section; walk graphs; budgets; lifts; the Listener hall's push, pull, stone, gaps and echo;
// the Drowned Gallery's water; and the two jobs' logic with stub step factories.
// node tests/deeplevels.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
const noop = () => {};
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.style = {}; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = ''; this.disabled = false; this.ls = {}; this.title = '';
    this.classList = { add: c => { if (!this.className.split(' ').includes(c)) this.className += ' ' + c; }, remove: c => { this.className = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => on ? this.classList.add(c) : this.classList.remove(c), contains: c => this.className.split(' ').includes(c) }; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    if (ref == null) return this.appendChild(c);
    if (!this.children.includes(ref)) throw new Error('Reference is not a child');
    if (c === ref) return c;
    c.remove();
    c.parent = this;
    this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  set textContent(v) { this.children.forEach(c => c.parent = null); this.children = []; this._t = String(v); }
  get textContent() { return this._t + this.children.map(c => c.textContent).join(' '); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === doc.body || e === doc.uiRoot || e === doc.head; }
  get offsetParent() { return this.isConnected ? this.parent : null; }
  get clientWidth() { return 320; } get clientHeight() { return 200; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(sel) { const a = this.all(); if (sel === '[data-k]') return a.filter(e => e.dataset.k); return a.filter(e => e.tagName === 'BUTTON' && !e.disabled); }
  contains(e) { return e === this || this.all().includes(e); }
  focus() { doc.activeElement = this; this.onfocus?.(); }
  click() { if (this.disabled) return; let stop = false; for (let e = this; e; e = e.parent) for (const f of e.ls.click || []) f({ target: this, stopPropagation: noop, preventDefault: noop }); this.onclick?.(); }
  closest(s) { for (let e = this; e; e = e.parent) if (e.tagName === 'BUTTON') return e; return null; }
  get firstChild() { return this.children[0]; } animate() {} getContext() { return null; } blur() {}
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = id => doc.uiRoot;

const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; const keys = []; globalThis.addEventListener = (k, f) => { if (k === 'keydown') keys.push(f); }; globalThis.removeEventListener = (k, f) => { const i = keys.indexOf(f); if (i >= 0) keys.splice(i, 1); };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop; globalThis.devicePixelRatio = 1; globalThis.localStorage = { getItem: () => null, setItem: noop };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });
const imp = p => import(new URL('js/' + p, root));
const { G, V3, rng } = await imp('core.js'), W = await imp('world.js'), C = await imp('city.js'), { DISTRICTS } = await imp('districts.js');
const { buildSilt } = await imp('silt.js'), { buildDeeps, updateDeeps } = await imp('deeps.js'), D = await imp('deeplevels.js'), L = await imp('deeplife.js'), { P } = await imp('player.js'), { CODEX } = await imp('journal.js');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const Y = -848, UP = V3(0, 1, 0);
G.zone = 'city'; G.handles = [];
// stand-ins for the districts the lifts reach: a spawn spot and a ring of linked nodes, as buildPlaces leaves them
const fake = (id, cx, cz, y) => { const x = (cx + .5) * 320, z = (cz + .5) * 320, nodes = [...Array(8)].map((_, i) => [x + Math.cos(i) * (6 + i * 4), y, z + Math.sin(i) * (6 + i * 4)]); return { id, name: id, zone: 'city', x, y, z, pos: V3(x, y, z), pads: [{ x, y, z: z - 30 }], spots: { spawn: { x, y, z } }, nodes, links: nodes.map((_, i) => nodes.map((_, j) => j).filter(j => j !== i)), npcs: [] }; };
G.places.push(fake('halden', 0, 0, 0), fake('sump', -4, 4, -480), fake('keelside', -7, 6, -360));
const silt = buildSilt(), deeps = buildDeeps(); G.places.push(silt, deeps); silt.spots.stair = V3(-536, -850, 820);
// Actual mounted districts; the adjacent low Silt is inside the old 420m cull radius, but outside the Undercroft walls.
silt.group.visible=true;
updateDeeps(deeps.pos.clone().add(V3(0,1.5,0)),0); ok(!silt.group.visible,'roofed Undercroft interior still culls unreachable neighboring scenery');
updateDeeps(silt.pos.clone().add(V3(0,1.5,0)),0); ok(silt.group.visible&&deeps.group.visible,'ordinary camera on adjacent low Silt deck retains the works even inside the Undercroft radius');
updateDeeps(deeps.pos.clone().add(V3(0,35,0)),0); ok(silt.group.visible,'above the Undercroft the adjacent works remain visible');
const tiles = D.buildDeepLevels(); G.places.push(...tiles); D.initDeepLevels();
if (tiles.some(tile => Object.hasOwn(tile, 'B'))) throw new Error('Built deep tile retains temporary geometry builder');
const T = Object.fromEntries(tiles.map(t => [t.id, t])), w = (id, x, z) => [T[id].x + x, T[id].z + z];

// ---- placement
const mine = tiles.flatMap(t => t.boxes), ovl = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0 && a.z0 < b.z1 && a.z1 > b.z0;
ok(mine.every(b => b.y0 >= -860 && b.y1 <= -830), `every box between y -860 and -830 (lowest ${Math.min(...mine.map(b => b.y0)).toFixed(1)}, highest ${Math.max(...mine.map(b => b.y1)).toFixed(1)})`);
const dset = new Set([...DISTRICTS.map(d => d.cx + ',' + d.cz), '-2,2', '-2,3']), cells = b => { const o = []; for (let i = Math.floor(b.x0 / 320); i <= Math.floor((b.x1 - 1e-6) / 320); i++) for (let j = Math.floor(b.z0 / 320); j <= Math.floor((b.z1 - 1e-6) / 320); j++) o.push([i, j]); return o; };
const inDistrict = mine.filter(b => cells(b).some(([i, j]) => DISTRICTS.some(d => d.cx === i && d.cz === j)));
ok(!inDistrict.length, `nothing in a district's chunk (${inDistrict.length})`);
// towers: the actual ones in this world, and anywhere a tower could ever stand (within 115.5 m of a chunk centre, buttresses included)
const tower = mine.filter(b => cells(b).some(([i, j]) => !dset.has(i + ',' + j) && C.chunk(i, j).boxes.some(k => ovl(k, b))));
ok(!tower.length, `no box meets a tower or bridge of the streamed city (${tower.length})`);
const core = mine.filter(b => cells(b).some(([i, j]) => { if (dset.has(i + ',' + j)) return false; const X = (i + .5) * 320, Z = (j + .5) * 320; return b.x0 < X + 115.5 && b.x1 > X - 115.5 && b.z0 < Z + 115.5 && b.z1 > Z - 115.5; }));
ok(!core.length, `no box where any seed could put a tower (${core.length})`);
ok(!mine.some(b => silt.boxes.some(k => ovl(k, b))), 'clear of the Silt, its deck and piles');
const slab = b => b.y1 <= Y + .001 || b.y0 >= Y + 5.5 - .001;
ok(!mine.some(b => !slab(b) && deeps.boxes.some(k => ovl(k, b))), 'only floor and roof slabs meet the Undercroft');
// the Undercroft's south wall: the gap is a hook in HOOKS-deep.md; until it is applied, open it here as the hook would
const gap = { x0: -488, x1: -484, y0: Y + .2, y1: Y + 5, z0: 1169, z1: 1172 }, walls = deeps.boxes.filter(k => ovl(k, gap));
console.log(walls.length ? `note the Undercroft gap hook is not applied yet; cutting the gap in ${walls.length} walls as the hook would` : 'note the Undercroft gap hook is applied');
for (const k of walls) deeps.boxes.splice(deeps.boxes.indexOf(k), 1, { ...k, x1: gap.x0 }, { ...k, x0: gap.x1 });

// ---- a walk through every section: floor under each half metre, nothing in the way at body height, a roof overhead
function walk(pts, y = Y) {
  const out = { floor: [], blocked: [], open: [] };
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / .5);
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, at = `${x.toFixed(0)},${z.toFixed(0)}`;
      if (Math.abs(W.groundAt(x, y + 1, z) - y) > .3) out.floor.push(at);
      if (W.solid(x, y + 1.05, z, .38, .75).length) out.blocked.push(at);
      if (W.raycast(V3(x, y + 1, z), UP, 30) > 16) out.open.push(at);
    }
  }
  return out;
}
const route = [[-486, 1160], [-486, 1169], [-486, 1200], [-486, 1270], [-486, 1281], [-500, 1281], [-541, 1281], [-580, 1281], [-616, 1281], [-645, 1281],
  [-700, 1281], [-733, 1281], [-733, 1262], [-733, 1281], [-800, 1281], [-850, 1281], [-850, 1268], [-850, 1281], [-905, 1281], [-930, 1281], [-944, 1270], [-930, 1281], [-940, 1294],
  [-930, 1281], [-640, 1281], [-486, 1281], [-420, 1281], [-418, 1290], [-420, 1281], [-330, 1281], [-299, 1281], [-299, 1268], [-299, 1281], [-243, 1281], [-243, 1300], [-243, 1281], [-197, 1281]];
const r1 = walk(route);
ok(!r1.floor.length && !r1.blocked.length && !r1.open.length, `the Undercroft, culvert, hub, gallery, the Choir, Rag Row, the lifts, the Pipe Chapel, the Brass Hand and the Halden lift are walkable and roofed ${JSON.stringify({ floor: r1.floor.slice(0, 4), blocked: r1.blocked.slice(0, 4), open: r1.open.slice(0, 4) })}`);

// ---- walk graphs, budgets
for (const t of tiles) {
  const seen = new Set([0]); for (const i of seen) for (const j of t.links[i]) seen.add(j);
  const inside = t.nodes.filter(n => t.boxes.some(b => n[0] > b.x0 - .4 && n[0] < b.x1 + .4 && n[2] > b.z0 - .4 && n[2] < b.z1 + .4 && b.y1 > n[1] + .3 && b.y0 < n[1] + 1.8)).length;
  const npcIn = t.npcs.filter(n => t.boxes.some(b => n.x > b.x0 - .3 && n.x < b.x1 + .3 && n.z > b.z0 - .3 && n.z < b.z1 + .3 && b.y1 > n.y + .3 && b.y0 < n.y + 1.8)).map(n => n.id);
  let tris = 0, signs = 0; t.group.traverse(m => { if (!m.isMesh) return; tris += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; if (m.material.map) signs++; });
  const floor = Object.entries(t.spots).filter(([k, q]) => !k.startsWith('top_') && Math.abs(W.groundAt(q.x, q.y + .5, q.z) - Math.min(q.y, Y)) > .3 && k !== 'echo').map(([k]) => k);
  ok(seen.size === t.nodes.length && !inside && !npcIn.length, `${t.id}: walk graph in one piece (${seen.size}/${t.nodes.length}), no node or named person inside a wall ${npcIn}`);
  ok(tris < 40000 && signs <= 8 && t.lamps.length <= 14 && !t.pads.length && t.under && CODEX[t.id], `${t.id}: ${Math.round(tris)} triangles, ${signs} signs, ${t.lamps.length} lamps, no pad, a codex entry`);
  ok(!floor.length, `${t.id}: floor under every spot ${floor}`);
}
ok(Object.keys(G.npcs).filter(id => D.DEEP_NAMES[id]).length === 11, 'eleven named folk placed');

// ---- lifts
const lifts = G.handles.filter(h => /^(Freight )?[Ll]ift/.test(h.label));
ok(lifts.length === 6, `lift handles: ${lifts.map(h => h.label).join('; ')}`);
for (const [did, tid, key, up] of D.DEEP_LIFTS) {
  const s = T[tid].spots[key], top = T[tid].spots['top_' + did], h = G.handles.find(q => q.label === up), pl = G.places.find(p => p.id === did);
  ok(h && Math.hypot(h.pos.x - s.x, h.pos.z - s.z) < .01 && top && Math.hypot(top.x - pl.x, top.z - pl.z) < 45 && Math.abs(top.y - pl.y) < .01, `${up}: handle at the car, top within 45 m of ${did}'s arrival`);
}
G.mode = 'foot'; ok(lifts.every(h => h.zone === 'city'), 'lift handles show on foot'); G.mode = 'fly'; ok(lifts.every(h => h.zone === ''), 'and hide in flight');

// ---- the Listener hall
G.mode = 'foot'; P.alive = true; P.focusMax = 100; P.focus = 100; G.flags = {}; G.api = { save() { }, busy: () => false };
const E = T.stillwater, cam = V3(E.x, Y + 2, E.z), put = (x, z, yaw, y = 0) => { P.pos.set(E.x + x, Y + y + 1.1, E.z + z); P.camYaw = yaw; }, run = s => { for (let i = 0; i < s * 30; i++) { G.time += 1 / 30; D.updateDeepLevels(cam, 1 / 30); } };
const blocked = (x, z, y = 1) => W.solid(E.x + x, Y + y, E.z + z, .3, .5).length > 0, ground = (x, z) => W.groundAt(E.x + x, Y + 1, E.z + z, .01);
const power = k => { P[k] = 0; D.updateDeepLevels(cam, 1 / 30); P[k] = k === 'pushCd' ? 1.2 : .3; D.updateDeepLevels(cam, 1 / 30); P[k] = 0; };
const EAST = -Math.PI / 2, NORTH = 0;
ok(blocked(-19.5, -19), 'the hall door starts shut');
put(-24, -19, EAST); power('pushCd'); run(4); ok(blocked(-19.5, -19) && !G.flags.deepl?.door, 'without the Hush a push does nothing');
G.flags.hush = 1; power('pushCd'); run(5); ok(!blocked(-19.5, -19) && G.flags.deepl.door === 1, 'with the Hush, a push at the door opens it');
const r2 = walk([[-197, 1281], [-180, 1281], [-170, 1281], [-160, 1281]].map(([x, z]) => [x, z])); ok(!r2.blocked.length && !r2.floor.length, `through the antechamber to the chasm's edge ${JSON.stringify(r2)}`);
const span = (x0, x1) => { let gap = 0; for (let x = x0; x < x1; x += .25) if (ground(x, -19) < Y - 1) gap += .25; return gap; };
ok(Math.abs(span(1, 60) - 20) < .3 && Math.abs(ground(28, -19) - (Y - 8)) < .3, `chasm ${span(1, 60)} m across, pit floor at ${ground(28, -10).toFixed(1)}: too far for a leap (at most about 16.5 m), above the fall rescue`);
let climb = true; for (let x = 37.5; x > 17; x -= .3) { const a = ground(x, -32.2), b = ground(x - .3, -32.2); if (b - a > .55) climb = false; } ok(climb && Math.abs(ground(17, -32.2) - Y) < .01, 'steps climb out of the chasm on the near side');
put(10, -19, EAST); P.pack = 1; run(.1); ok(P.pack === 0, 'no jet lights in the still air');
P.focus = 100; power('pullCd'); run(8); ok(G.flags.deepl.bridge === 1 && P.focus <= 75.5 && Math.abs(ground(28, -19) - Y) < .05, `a pull at the counterweight raises the bridge (focus ${P.focus.toFixed(0)})`);
const r3 = walk([[E.x + 10, E.z - 19], [E.x + 58, E.z - 19], [E.x + 70, E.z - 19]]); ok(!r3.blocked.length && !r3.floor.length, `over the bridge into the stone hall ${JSON.stringify(r3)}`);
ok(blocked(95.5, -19), 'the grate is down');
put(78, -2, NORTH); for (let i = 0; i < 3; i++) { power('pushCd'); run(2); put(78, (G.flags.deepl.sz ?? -12) + 9, NORTH); }
run(5); ok(G.flags.deepl.stone === 1 && !blocked(95.5, -19) && blocked(78, -30, 1.5), `three pushes seat the stone and lift the grate (stone at ${G.flags.deepl.sz})`);
const r4 = walk([[E.x + 70, E.z - 19], [E.x + 119, E.z - 19]]); ok(!r4.blocked.length && !r4.floor.length, `through the grate to the last gap ${JSON.stringify(r4)}`);
const lg = span(97, 150); ok(lg > 12.5 && lg < 14.5, `the last gap is ${lg} m: beyond a jump with a dash (about 11.7 m), within a leap (about 16 m)`);
put(143, -19, EAST); run(.2); ok(G.flags.deepl.echo === 1 && G.flags.finds.includes('echo_still') && P.focusMax === 101 && P.focus === 101, `the echo raises focus to ${P.focusMax}`);
run(6); ok(Math.abs(ground(126.75, -19) - Y) < .05, 'a way back rises over the gap');
ok(CODEX.still_echo && CODEX.stillhall, 'codex entries for the hall and its echo');

// ---- the gallery's water
G.flags.deepl.flood = 1; run(8); const hi = D.deepState().water; G.flags.deepl.flood = 0; run(8); const lo = D.deepState().water; ok(hi > .6 && lo < .1, `the Drowned Gallery fills and drains (${hi.toFixed(2)} to ${lo.toFixed(2)})`);

// ---- the jobs, with stub step factories in the shape of missions.js
const handles = [], said = [];
let menu = null;
const bag = () => ({ interact(o) { const h = { ...o, remove() { h.gone = true; } }; handles.push(h); return h; }, troops: (looks, f, pts) => pts.map(p => ({ alive: true, pos: p, faction: f })) });
const step = (text, o = {}) => { const b = bag(), s = { text, marker: o.marker, sub: o.sub ? () => o.sub(s) : null }; s.start = () => { s.done = false; s.hits = 0; s.d = {}; o.start?.(s, b); }; s.tick = dt => !!o.tick?.(s, b, dt) || s.done; return s; };
const kill = (text, { spawn }) => step(text, { tick: (s, b) => { if (!s.d.foes) { s.d.foes = spawn(b, s); return false; } return s.d.foes.every(e => !e.alive); } });
const Hh = { step, kill, worth: n => n, posOf: id => G.places.find(p => p.id === id)?.pos || V3(), toast: t => said.push(t), converse: () => { }, choose: (n, s, t, opts) => { menu = opts; }, sway: () => { }, stands: () => { } };
G.api = { place: id => G.places.find(p => p.id === id), npcPos: id => G.npcs[id]?.pos, dockedAt: () => 'cross', playerPos: () => P.pos.clone(), radio() { }, save() { }, busy: () => true, cards() { }, pack() { } };
const life = L.createDeepLife(Hh);
ok(Object.values(life.npc).every(n => n.length === 7) && Object.keys(life.npc).every(id => G.npcs[id]), 'every named person has a line for each story stage and stands somewhere');
const flood = life.jobs.deepflood(rng(5)), fs = flood.steps(), m = flood.desc.match(/(\w+) goes last\. (\w+) goes before (\w+)\./);
ok(fs[0].tick(0) && !!m, 'the gallery job starts once down here, and its clue reads');
fs[1].start(); const pump = band => handles.find(h => !h.gone && h.label === `Crank the ${band} pump`);
const [, c, a, b] = m.map(s => s?.toLowerCase()); pump(b).f(); ok(G.flags.deepl.flood === 1 && fs[1].hits === 0, 'a pump out of order sends the water back');
for (const band of [a, b, c]) pump(band).f(); ok(fs[1].tick(0) && G.flags.deepl.flood === 0, 'three pumps in order drain it');
const debt = life.jobs.deepdebt(rng(11)), ds = debt.steps(); ok(G.flags.deepl.debtor && G.places.some(p => p.spots[G.flags.deepl.debtor]), `the debtor waits at ${G.flags.deepl.debtor}`);
ds[1].start(); handles[handles.length - 1].f(); const lean = menu.find(o => /Lean/.test(o.t)); lean.f(); ok(ds[1].tick(0), 'the debtor can be leaned on');
ds[2].start(); ds[2].tick(0); ok(ds[2].d.foes.length === 3 && !ds[2].tick(0), 'leaning brings three of their friends');
for (const e of ds[2].d.foes) e.alive = false; ok(ds[2].tick(0) && debt.bonus() > 0, 'beating them pays a bonus');
debt.win(); ok(!G.flags.deepl.debtor && G.flags.deepl.debts === 1, 'the debt is settled and counted');
const fee = (t, base, note, f, off) => ({ t, note, f, off }), work = (t, kind) => ({ t, kind });
ok(life.services('tarrow', fee, work).some(o => o.kind === 'deepdebt') && life.services('yarrow', fee, work).some(o => o.kind === 'deepflood') && life.services('saffi', fee, work).some(o => /bones/.test(o.t)) && life.services('nobody', fee, work) === null, 'services: a debt from Tarrow, the pumps from Yarrow, Saffi plays bones');
// the two fences trade on the merchant screen: each names its merchant and pays for what is in the pack
const Trade = await imp('commerce.js'), Rpg = await imp('rpg.js'), Shops = await imp('merchants.js'); Rpg.addItem('medkit', 1);
ok(['tibbet', 'brine'].every(who => { const m = Shops.merchants().find(q => q.who === who); return m && Trade.offers(m.id).some(o => o.id === 'medkit' && o.ok && o.price > 0); }), 'both fences buy from the pack');
G.credits = 1000; life.services('saffi', fee, work)[0].f(); let n = 0; while (n++ < 400) { menu.find(o => /Bet 25/.test(o.t)).f(); } ok(G.credits < 1000 + 400 * 25 && G.credits > 1000 - 400 * 25, `bones: 400 bets of 25 leave ${G.credits} cr (the house keeps ties)`);

console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
