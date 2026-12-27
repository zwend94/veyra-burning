// Node check of the lift waypoints on the HUD (no browser): which lift doors get a marker on a new game in Halden Terrace and
// as the player moves between districts. Builds the real Silt, Undercroft, Footings and deep levels and their lift handles,
// with stand-ins for the street districts, then asks js/liftmarks.js what main.js would mark.
// node tests/liftmarks.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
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
const { G, V3 } = await imp('core.js'), { buildSilt } = await imp('silt.js'), { buildDeeps } = await imp('deeps.js'), D = await imp('deeplevels.js'), F = await imp('footings.js');
const { liftDistrict, liftMarks } = await imp('liftmarks.js');
const fs = await import('node:fs');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
G.zone = 'city'; G.handles = []; G.mode = 'foot';
// stand-ins for the street districts the lifts reach (as tests/deeplevels.mjs): a spawn spot and a ring of linked nodes
const fake = (id, cx, cz, y) => { const x = (cx + .5) * 320, z = (cz + .5) * 320, nodes = [...Array(8)].map((_, i) => [x + Math.cos(i) * (6 + i * 4), y, z + Math.sin(i) * (6 + i * 4)]); return { id, name: id, zone: 'city', x, y, z, pos: V3(x, y, z), pads: [{ x, y, z: z - 30 }], spots: { spawn: { x, y, z } }, nodes, links: nodes.map((_, i) => nodes.map((_, j) => j).filter(j => j !== i)), npcs: [] }; };
G.places.push(fake('halden', 0, 0, 0), fake('glass', 5, -3, 60), fake('sump', -4, 4, -480), fake('keelside', -7, 6, -360));
const silt = buildSilt(), deeps = buildDeeps(); G.places.push(silt, deeps); silt.spots.stair = V3(-536, -850, 820);
G.places.push(...D.buildDeepLevels(), F.buildFootings());
// main.js initLift (the Sump and Silt lift) cannot be loaded here: its two tagged handles are stood in at its two ends
const at = id => G.places.find(p => p.id === id), sp = at('sump').spots.spawn, sl = silt.spots.lift;
for (const [pos, label] of [[V3(sl.x, sl.y, sl.z), 'Lift up to the Sump'], [V3(sp.x + 12, sp.y, sp.z + 12), 'Lift down to the Silt']]) G.handles.push({ zone: 'city', pos, r: 2.6, label, lift: 0xffa63a, f() { } });
F.initFootLifts(); D.initDeepLevels();
G.handles.push({ zone: 'city', pos: V3(sp.x - 5, sp.y, sp.z), r: 2, label: 'Talk', f() { } });   // an ordinary prompt, never a lift marker

// placeAt as main.js has it; the check below fails if main.js changes it, so this copy cannot drift unseen
const INSIDE = "const inside = (pl, p) => pl.zone === G.zone && (pl.contains ? pl.contains(p) : pl.cap ? Math.abs(p.x - pl.x) < 50 && p.y > pl.y - 4 && p.y < pl.y + 30 && p.z > pl.mouth.z - 160 && p.z < pl.mouth.z + 4 : Math.abs(p.x - pl.x) < (pl.reach || 156) && Math.abs(p.z - pl.z) < (pl.reach || 156) && (pl.under ? p.y > pl.y - 4 && p.y < pl.y + 7 : Math.abs(p.y - pl.y) < 95));";
const main = fs.readFileSync(new URL('js/main.js', root), 'utf8');
ok(main.includes(INSIDE) && main.includes('const placeAt = p => G.places.find(k => inside(k, p));'), 'main.js still finds the place the same way as this test');
ok(/for \(const hd of liftMarks\(G\.handles, pl, placeAt\)\) mk\(/.test(main), 'main.js marks exactly the lift doors liftMarks returns');
const inside = (pl, p) => pl.zone === G.zone && (pl.contains ? pl.contains(p) : pl.cap ? Math.abs(p.x - pl.x) < 50 && p.y > pl.y - 4 && p.y < pl.y + 30 && p.z > pl.mouth.z - 160 && p.z < pl.mouth.z + 4 : Math.abs(p.x - pl.x) < (pl.reach || 156) && Math.abs(p.z - pl.z) < (pl.reach || 156) && (pl.under ? p.y > pl.y - 4 && p.y < pl.y + 7 : Math.abs(p.y - pl.y) < 95));
const placeAt = p => G.places.find(k => inside(k, p));
const lifts = G.handles.filter(h => h.lift != null), marks = id => liftMarks(G.handles, id ? at(id) : undefined, placeAt).map(h => h.label).sort();
ok(lifts.length === 18, `18 tagged lift doors: two for the Sump and Silt lift, ten for the Footings, six for the deep levels (${lifts.length})`);

// ---- a new game: the player stands on Halden's spawn spot (main.js begin, spawnAt('halden'))
const H = at('halden'), start = V3(H.spots.spawn.x, H.spots.spawn.y + 1.1, H.spots.spawn.z);
ok(placeAt(start) === H, 'a new game is detected in Halden Terrace');
const inHalden = lifts.filter(h => placeAt(h.pos) === H).map(h => h.label);
ok(inHalden.length === 1 && inHalden[0] === 'Freight lift down to Stillwater', `Halden holds one lift door, the top of the freight lift (${inHalden})`);
ok(!liftMarks(G.handles, placeAt(start), placeAt).length, 'no lift waypoint at the start of a new game');
ok(!marks('glass').length, 'none in another street district with no lift');
ok(!liftMarks(G.handles, undefined, placeAt).length, 'none between districts, where no place is detected');

// ---- moving between districts: each underground district marks its own lift doors and nothing else
const expect = {
  sump: ['Lift down to Sumpward Reach', 'Lift down to the Footings', 'Lift down to the Silt'],
  keelside: ['Lift down to Sumpward Reach'],
  silt: ['Lift down to the Footings', 'Lift down to the Footings', 'Lift up to the Sump'],
  deeps: ['Lift down to the Footings', 'Lift down to the Footings'],
  footings: ['Lift up to the Silt', 'Lift up to the Silt', 'Lift up to the Sump', 'Lift up to the Undercroft', 'Lift up to the Undercroft'],
  sumpward: ['Lift up to Keelside', 'Lift up to the Sump'],
  cross: [],
  stillwater: ['Freight lift up to Halden Terrace'],
};
for (const [id, want] of Object.entries(expect)) {
  const pl = at(id), got = marks(id), own = liftMarks(G.handles, pl, placeAt).every(h => placeAt(h.pos) === pl);
  ok(liftDistrict(pl) && own && JSON.stringify(got) === JSON.stringify(want.slice().sort()), `${id}: ${got.length ? got.join('; ') : 'no lift door'}`);
}
// a walk as a player takes it: lift down from Halden's neighbourhood to the Sump, the Footings, up to the Silt, back to Halden
const route = ['halden', 'sump', 'footings', 'silt', 'deeps', 'footings', 'sump', 'halden'], seen = route.map(id => { const pl = at(id), s = pl.spots.spawn; return liftMarks(G.handles, placeAt(V3(s.x, s.y + 1.1, s.z)), placeAt).length; });
ok(seen[0] === 0 && seen.at(-1) === 0 && seen.slice(1, -1).every(n => n > 0), `marker counts along ${route.join(', ')}: ${seen.join(', ')}`);

// ---- what stays as it was
ok(!liftMarks(G.handles, at('sump'), placeAt).some(h => h.lift == null), 'ordinary prompts are never marked');
G.zone = 'space'; ok(!liftMarks(G.handles, at('sump'), placeAt).length, 'nothing in another zone'); G.zone = 'city';
ok(lifts.every(h => typeof h.f === 'function' && h.r > 0), 'every lift door keeps its handle (the lifts still work by E)');
process.exit(bad ? 1 : 0);
