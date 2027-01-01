// Node check of the world map (no browser): layers, each district's real geography, the towers, lifts and stairs as level
// connections, routes over walk graphs and lifts, the view maths and label placement, Kharuun's ground, and the map screen's
// DOM contract driven with stub elements and a canvas that records nothing (pan, wheel, pinch, filters, levels, selection).
// node tests/mapdata.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
const noop = () => {};
let W = 1280, H = 720; const sizes = {};
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.style = { setProperty: (k, v) => { this.style[k] = v; } }; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = ''; this.disabled = false; this.ls = {}; this.title = ''; this.hidden = false;
    this.classList = { add: c => { if (!this.classList.contains(c)) this.className = (this.className + ' ' + c).trim(); }, remove: c => { this.className = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => { on ??= !this.classList.contains(c); on ? this.classList.add(c) : this.classList.remove(c); return on; }, contains: c => this.className.split(' ').includes(c) }; }
  appendChild(c) { c.remove?.(); c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    if (ref == null) return this.appendChild(c);
    if (!this.children.includes(ref)) throw new Error('Reference is not a child');
    if (c === ref) return c;
    c.remove();
    c.parent = this;
    this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  append(...cs) { for (const c of cs) this.appendChild(c); }
  prepend(...cs) { for (const c of [...cs].reverse()) { c.remove(); c.parent = this; this.children.unshift(c); } }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  set textContent(v) { this.children.forEach(c => c.parent = null); this.children = []; this._t = String(v); }
  get textContent() { return this._t + this.children.map(c => c.textContent).join(''); }
  get innerText() { return this.textContent; } set innerHTML(v) { this._t = ''; }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] ?? null; }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); } removeEventListener() { }
  fire(k, e = {}) { const ev = { target: this, currentTarget: this, preventDefault: noop, stopPropagation: noop, ...e }; for (const f of this.ls[k] || []) f(ev); }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === doc.uiRoot; }
  get offsetParent() { return this.isConnected && !this.hidden ? this.parent : null; }
  get clientWidth() { return (sizes[this.className.split(' ')[0]] || [W, H])[0]; } get clientHeight() { return (sizes[this.className.split(' ')[0]] || [W, H])[1]; }
  get offsetWidth() { return this.clientWidth; } get offsetHeight() { return this.clientHeight; }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  is(sel) { if (sel.startsWith('.')) return sel.slice(1).split('.').every(c => this.classList.contains(c)); return this.tagName === sel.toUpperCase(); }
  querySelectorAll(sel) { const a = this.all(); if (sel.includes(':not')) return a.filter(e => e.tagName === 'BUTTON' && !e.disabled); const parts = sel.trim().split(/\s+/); return a.filter(e => { if (!e.is(parts[parts.length - 1])) return false; let p = e.parent; for (let i = parts.length - 2; i >= 0; i--) { while (p && !p.is(parts[i])) p = p.parent; if (!p) return false; p = p.parent; } return true; }); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  contains(e) { return e === this || this.all().includes(e); }
  focus() { doc.activeElement = this; for (let e = this; e; e = e.parent) for (const f of e.ls.focusin || []) f({ target: this }); } blur() { }
  click() { if (this.disabled) return; for (let e = this; e; e = e.parent) for (const f of e.ls.click || []) f({ target: this, stopPropagation: noop, preventDefault: noop }); this.onclick?.({ target: this }); }
  closest(s) { for (let e = this; e; e = e.parent) if (e.is(s)) return e; return null; }
  scrollIntoView() { } setPointerCapture() { } animate() { }
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = () => doc.uiRoot;
const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
let drawn = 0; const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? s => ({ width: String(s).length * 7 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' || k === 'createImageData' ? (w = 1, h = 1) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'fillRect' ? () => drawn++ : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; globalThis.addEventListener = noop; globalThis.removeEventListener = noop;
globalThis.innerWidth = W; globalThis.innerHeight = H; globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop; globalThis.devicePixelRatio = 1; globalThis.localStorage = { getItem: () => null, setItem: noop };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });
const imp = p => import(new URL('js/' + p, root));
const { G, V3 } = await imp('core.js'), Wd = await imp('world.js'), C = await imp('city.js'), { DISTRICTS, buildDistrict } = await imp('districts.js'), { linkNodes } = await imp('crowd.js');
const M = await imp('mapdata.js'), KH = await imp('khland.js');
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };

// Orbital charts and atmospheric entry share a registered destination.
const { registerPlanet, registerOrbit, orbitFor, localCampaignFor, surfaceFor, destinationsFrom, descentTarget } = await imp('universe.js');
const destination = { zone: 'test-surface', orbit: 'test-orbit', center: V3(100, 0, 0), entryRadius: 30, point: V3(150, 0, 0), skipRadius: 12 };
const orbitalCampaign = { update() {} };
const registeredOrbit = { zone: 'test-orbit', campaign: orbitalCampaign };
registerOrbit(registeredOrbit);
registerPlanet(destination);
ok(orbitFor('test-orbit') === registeredOrbit && localCampaignFor('test-orbit') === orbitalCampaign &&
  !localCampaignFor('test-surface'), 'orbital zones dispatch their own campaigns');
const previousZone = G.zone;
G.zone = 'test-orbit';
const clearOriginalFloor = Wd.setFloor(G.zone, () => 20);
const clearFloor = Wd.setFloor(G.zone, () => 25);
clearOriginalFloor();
const clearBoxes = Wd.addProvider(G.zone, (x, z, r, out) => out.push({ x0: -2, x1: 2, y0: 25, y1: 27, z0: -2, z1: 2 }));
ok(Wd.zoneRoot(G.zone) === Wd.zoneRoot(G.zone) && Wd.groundAt(20, 30, 20) === 25 &&
  Wd.solid(0, 26, 0, .5).length === 1 && M.layerOf(G.zone, 25) === 'orbit',
  'registered zones get independent roots, terrain, collision and orbital map layers');
clearBoxes(); clearFloor();
ok(Wd.groundAt(20, 30, 20) === -Infinity && !Wd.solid(0, 26, 0, .5).length,
  'departing environments can remove their terrain and collision registrations');
G.zone = previousZone;
ok(surfaceFor('test-surface') === destination && destinationsFrom('test-orbit')[0] === destination,
  'orbit maps and surface lookups use the same registered planet');
ok(descentTarget('test-orbit', V3(129, 0, 0)) === destination &&
  descentTarget('test-orbit', V3(130, 0, 0)) === null &&
  descentTarget('other-orbit', destination.center) === null,
  'descent uses the registered physical boundary in the correct orbit');

// ---- layers
ok(M.layerOf('city', 4750) === 'high' && M.layerOf('city', 150) === 'elevated' && M.layerOf('city', 0) === 'street' && M.layerOf('city', -480) === 'under' && M.layerOf('city', -848) === 'under' && M.layerOf('city', -899) === 'footings', 'height bands: platforms aloft, raised districts, Halden, the Sump and deep levels, the Footings');
ok(M.layerOf('space', 1e5) === 'orbit' && M.layerOf('kharuun', -20) === 'surface', 'one layer each in orbit and on Kharuun');
ok(M.relation('city', { layer: 'street', y: 0 }, { layer: 'under', y: -480 }) === 'below' && M.relation('city', { layer: 'street', y: 0 }, { layer: 'high', y: 2050 }) === 'above' && M.relation('city', { layer: 'elevated', y: 60 }, { layer: 'elevated', y: 80 }) === 'same' && M.relation('city', { layer: 'elevated', y: 60 }, { layer: 'elevated', y: 260 }) === 'above', 'above, below or on your level');
const room = { id: 'lantern', name: 'The Lantern', under: true, home: 'halden', y: 6000, x: 0, z: 0, door: { front: V3(30, 0, 12) } }, hal = { id: 'halden', y: 0, x: 160, z: 160 };
const st = M.standing('city', V3(5, 6000.5, 5), room, [hal, room]);
ok(st.x === 30 && st.z === 12 && st.layer === 'street' && st.indoors === 'The Lantern' && st.place === hal, `indoors you stand at the room's street door on its district's level (${JSON.stringify({ x: st.x, z: st.z, layer: st.layer })})`);
ok(M.placeLayer('city', room, [hal, room]) === 'street', 'a room belongs to its district\'s level, not to y 6000');

// ---- the real districts
G.zone = 'city'; G.handles = []; G.places = []; G.npcs = G.npcs || {}; G.flags = G.flags || {};
for (let i = 0; i < DISTRICTS.length; i++) {
  const D = DISTRICTS[i], b = buildDistrict(D), X = (D.cx + .5) * C.CH, Z = (D.cz + .5) * C.CH, pl = { id: D.id, name: D.name, zone: 'city', x: X, y: D.y, z: Z, pos: V3(X, D.y, Z), ...b }; pl.links = linkNodes(pl.nodes, pl.boxes); G.places.push(pl);
  Wd.addProvider('city', (x, z, r, out) => { if (Math.abs(x - X) < r + 170 && Math.abs(z - Z) < r + 170) for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) out.push(k); });
}
const { buildSilt } = await imp('silt.js'), { buildDeeps } = await imp('deeps.js'), DL = await imp('deeplevels.js'), F = await imp('footings.js'), { buildAloft } = await imp('aloft.js');
G.places.push(...buildAloft(), buildSilt(), buildDeeps(), ...DL.buildDeepLevels(), F.buildFootings());
const place = id => G.places.find(p => p.id === id);
const inside = (pl, p) => pl.zone === G.zone && Math.abs(p.x - pl.x) < 156 && Math.abs(p.z - pl.z) < 156 && (pl.under ? p.y > pl.y - 4 && p.y < pl.y + 7 : Math.abs(p.y - pl.y) < 95), placeAt = p => G.places.find(k => inside(k, p));
const geos = G.places.map(p => [p, M.placeGeo(p)]);
ok(geos.every(([p, g]) => g.decks.length > 0 || g.paths.length > 0), `every place has walkable ground or walk routes (${geos.filter(([, g]) => !g.decks.length).map(([p]) => p.id).join(', ') || 'all have decks'})`);
ok(geos.filter(([p]) => DISTRICTS.some(d => d.id === p.id)).every(([, g]) => g.blocks.length >= 10), `every district shows its buildings (fewest ${Math.min(...geos.filter(([p]) => DISTRICTS.some(d => d.id === p.id)).map(([, g]) => g.blocks.length))})`);
ok(geos.every(([p, g]) => g.bounds[0] >= p.x - 156.01 && g.bounds[2] <= p.x + 156.01 && g.bounds[1] >= p.z - 156.01 && g.bounds[3] <= p.z + 156.01), 'every outline stays within the 156 m a place reaches');
ok(M.placeGeo(place('halden')) === geos.find(([p]) => p.id === 'halden')[1], 'a place\'s geography is worked out once and kept');
ok(M.placeGeo(place('halden')).pads.length === place('halden').pads.length && place('halden').pads.length > 0, `pads come from the place (${place('halden').pads.length} at Halden)`);
const hb = M.placeGeo(place('halden')).blocks, hx = place('halden');
ok(hb.every(b => b[4] > 1 && b[4] < 141) && hb.some(b => b[4] > 10), 'buildings are what stands on the deck, with their heights');

// ---- towers
const ix = 2, iz = 2, tw = M.towers(C.chunk, C.CH, ix * 320 + 1, iz * 320 + 1, ix * 320 + 300, iz * 320 + 300);
ok(tw.rects.length > 0 && tw.rects.every(r => r[2] - r[0] >= 8 && r[3] - r[1] >= 8), `a city chunk gives tower footprints (${tw.rects.length})`);
ok(M.towers(C.chunk, C.CH, hx.x - 100, hx.z - 100, hx.x + 100, hx.z + 100).rects.length === 0, 'none where a district stands');
const big = M.towers(C.chunk, C.CH, 10000, 10000, 16000, 16000, 5);
ok(big.pending > 0 && big.rects.length > 0, `a wide first look works out a few chunks a call (${big.pending} left for later)`);
const again = M.towers(C.chunk, C.CH, ix * 320 + 1, iz * 320 + 1, ix * 320 + 300, iz * 320 + 300, 0);
ok(again.rects.length === tw.rects.length && !again.pending, 'chunks already seen cost nothing');

// ---- lifts and stairs: every one has its other end; together they join the levels
const silt = place('silt'), sump = place('sump'), deeps = place('deeps'); silt.spots.stair = V3(-536, -850, 820);
const pair = (a, b, la, lb, col, kind) => { G.handles.push({ pos: a, label: la, lift: col, peer: b, kind }, { pos: b, label: lb, lift: col, peer: a, kind }); };
pair(V3(silt.spots.lift.x, silt.spots.lift.y, silt.spots.lift.z), V3(sump.spots.spawn.x + 12, sump.y, sump.spots.spawn.z + 10), 'Lift up to the Sump', 'Lift down to the Silt', 0xffa63a, 'lift'); // as initLift in main.js
pair(silt.spots.stair, V3(deeps.spots.lift.x, deeps.spots.lift.y, deeps.spots.lift.z), 'Take the stair down to the Undercroft', 'Take the stair up to the Silt', null, 'stair');
DL.initDeepLevels(); F.initFootLifts();
const lifts = G.handles.filter(h => h.lift !== undefined || /stair/i.test(h.label));
ok(lifts.length >= 12 && lifts.every(h => h.peer && G.handles.some(o => o.pos === h.peer && o.peer === h.pos)), `every lift and stair handle names its other end (${lifts.length})`);
const conns = M.connections(G.handles, placeAt), walkable = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3); for (let i = 1; i < n; i++) { const t = i / n; if (Math.abs(Wd.groundAt(a[0] + (b[0] - a[0]) * t, a[1] + 1, a[2] + (b[2] - a[2]) * t) - a[1]) > .6) return false; } return Wd.lineClear(V3(a[0], a[1] + 1.2, a[2]), V3(b[0], b[1] + 1.2, b[2])); }, joins = M.walkJoins(G.places, walkable), g = M.graph([...conns, ...joins]);
ok(joins.some(j => [j.a.place, j.b.place].sort().join() === 'cross,deeps') && joins.some(j => [j.a.place, j.b.place].includes('stillwater')) && joins.every(j => Math.abs(j.a.y - j.b.y) < 1.5), `walk joins: ${joins.map(j => j.a.place + '-' + j.b.place).join(', ')}`);
ok(conns.length === lifts.length / 2 && conns.every(c => c.a.place && c.b.place && c.a.place !== c.b.place), `${conns.length} connections, each joining two places (${[...new Set(conns.map(c => c.a.place + '-' + c.b.place))].join(', ')})`);
ok(conns.filter(c => [c.a.place, c.b.place].includes('footings')).length === 5, 'five lifts reach the Footings');
const h1 = M.hops(g, 'sump', 'footings'), h2 = M.hops(g, 'halden', 'stillwater'), h3 = M.hops(g, 'footings', 'halden');
ok(h1?.length === 1 && /Footings/.test(h1[0].from.label), `the Sump to the Footings: one lift ("${h1?.[0].from.label}")`);
ok(h2?.length === 1, 'Halden Terrace to Stillwater: the freight lift');
ok(Array.isArray(h3) && h3.length >= 2, `the Footings to Halden Terrace on foot and by lift: ${h3?.map(e => e.to).join(' > ')}`);
ok(M.hops(g, 'glass', 'canopy') === null, 'no lift joins two raised districts, so no walking route is claimed');

// ---- walking routes follow the walk graph's links, which are only made where the way is clear
const sp = sump.spots.spawn, lift = h1[0].from, wp = M.walkPath(sump, { x: sp.x, y: sp.y, z: sp.z }, lift);
const N = sump.nodes, isNode = q => N.findIndex(n => Math.abs(n[0] - q[0]) < 1e-6 && Math.abs(n[2] - q[1]) < 1e-6);
const inner = wp ? wp.slice(1, -1).map(isNode) : [];
ok(wp && inner.length >= 1 && inner.every(i => i >= 0) && inner.every((i, j) => j === 0 || sump.links[inner[j - 1]].includes(i)), `the walk from the Sump's spawn to the lift uses only linked nodes (${inner.length} nodes, ${Math.round(M.pathLength(wp || []))} m)`);
const me = M.standing('city', V3(sp.x, sp.y, sp.z), sump, G.places);
const p1 = M.plan({ zone: 'city', mode: 'foot', me, dest: { x: place('footings').x, y: -899, z: place('footings').z, place: place('footings') }, g, places: G.places, taxi: true });
ok(p1.steps.some(s => /Lift down to the Footings/.test(s)) && p1.legs.length === 1 && p1.legs[0].place === 'sump', `the Sump to the Footings: ${p1.steps.join(' ')}`);
const hs = hx.spots.spawn, meH = M.standing('city', V3(hs.x, hs.y, hs.z), hx, G.places);
const p2 = M.plan({ zone: 'city', mode: 'foot', me: meH, dest: { x: place('glass').x, y: 60, z: place('glass').z, place: place('glass') }, g, places: G.places, taxi: true });
ok(p2.steps.length === 1 && /sky-taxi/.test(p2.steps[0]) && !p2.legs.length, `Halden to the Glass Market: ${p2.steps.join(' ')}`);
const fs = place('footings').spots.spawn, meF = M.standing('city', V3(fs.x, fs.y, fs.z), place('footings'), G.places);
const p3 = M.plan({ zone: 'city', mode: 'foot', me: meF, dest: { x: place('glass').x, y: 60, z: place('glass').z, place: place('glass') }, g, places: G.places, taxi: true });
ok(/Lift up/.test(p3.steps[0]) && /Fly there/.test(p3.steps[p3.steps.length - 1]), `the Footings (no pad) to the Glass Market: ${p3.steps.join(' ')}`);
const p4 = M.plan({ zone: 'city', mode: 'foot', me: meH, dest: { x: hx.x + 30, y: 0, z: hx.z - 40, place: hx }, g, places: G.places });
ok(p4.legs.length === 1 && /^Walk about \d+ m\.$/.test(p4.steps[0]), `inside Halden: ${p4.steps[0]}`);
const p5 = M.plan({ zone: 'city', mode: 'foot', me: meH, dest: { x: place('cross').x, y: -848, z: place('cross').z, place: place('cross') }, g, places: G.places, taxi: true });
ok(/freight|Stillwater/i.test(p5.steps[0]) && /Culvert Cross/.test(p5.steps.join(' ')), `Halden to Culvert Cross, underground: ${p5.steps.join(' ')}`);

// ---- the view
const v = { cx: 100, cz: -50, k: 2 }, I = { t: 40, r: 300, b: 0, l: 0 }, [sx, sy] = M.toScreen(v, 1000, 600, I, 130, -20), [bx, bz] = M.toWorld(v, 1000, 600, I, sx, sy);
ok(Math.abs(bx - 130) < 1e-9 && Math.abs(bz + 20) < 1e-9, 'screen and world points convert both ways');
ok(M.toScreen(v, 1000, 600, I, 100, -50).every((q, i) => Math.abs(q - [350, 320][i]) < 1e-9), 'the view centre is the middle of the part no panel covers');
const z2 = M.zoomAt(v, 1000, 600, I, 200, 150, 2.5), keep = M.toWorld(z2, 1000, 600, I, 200, 150), was = M.toWorld(v, 1000, 600, I, 200, 150);
ok(Math.abs(keep[0] - was[0]) < 1e-9 && Math.abs(keep[1] - was[1]) < 1e-9 && z2.k === 5, 'zooming keeps the point under the finger in place');
const b = [0, 0, 2000, 1000], f = M.fit(b, 1000, 600, I, 20), c0 = M.toScreen(f, 1000, 600, I, 0, 0), c1 = M.toScreen(f, 1000, 600, I, 2000, 1000);
ok(c0[0] >= 19.9 && c1[0] <= 700.1 && c0[1] >= 59.9 && c1[1] <= 580.1, 'fitting puts the whole area in the open part');
const far = M.clampView({ cx: 99999, cz: -99999, k: 50 }, b, 1000, 600, I, .1, 4);
ok(far.k === 4 && far.cx <= 2000 && far.cz >= 0, `panning and zoom stop where the map runs out (${far.cx.toFixed(0)}, ${far.cz.toFixed(0)}, k ${far.k})`);

// ---- labels
const items = [{ x: 100, y: 100, w: 80, h: 18, r: 10, pri: 50, text: 'a' }, { x: 104, y: 100, w: 80, h: 18, r: 10, pri: 90, text: 'b' }, { x: 108, y: 102, w: 80, h: 18, r: 10, pri: 10, text: 'c' }, { x: 990, y: 5, w: 60, h: 18, r: 10, pri: 1, text: 'd' }];
const placed = M.placeLabels(items, 1000, 600, [[90, 112, 200, 128]]), ov = (p, q) => p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1];
ok(placed[0].text === 'b' && placed.every((p, i) => placed.every((q, j) => i === j || !ov(p.box, q.box))) && placed.every(p => !ov(p.box, [90, 112, 200, 128])), `labels never overlap each other or a kept box (${placed.map(p => p.text).join('')} placed)`);
ok(placed.every(p => p.box[0] >= 2 && p.box[2] <= 998 && p.box[1] >= 2 && p.box[3] <= 598), 'labels stay on the canvas');

// ---- Kharuun's ground
const kg = M.kharuunGround(), first = kg.fill(1); let calls = 1; while (!kg.fill(20)) calls++;
ok(!first && calls > 1 && kg.rows === kg.nz, `the ground fills a few rows at a time (${calls} calls)`);
ok(kg.rgba.length === kg.nx * kg.nz * 4 && Object.values(KH.SITES).every(q => q.x > kg.bounds[0] && q.x < kg.bounds[2] && q.z > kg.bounds[1] && q.z < kg.bounds[3]) && M.kharuunGround() === kg, `Kharuun's ground covers every site, once (${kg.nx} x ${kg.nz} samples)`);
const px = (x, z) => { const i = Math.floor((x - kg.x0) / kg.step), j = Math.floor((z - kg.z0) / kg.step), k = (j * kg.nx + i) * 4; return [kg.rgba[k], kg.rgba[k + 1], kg.rgba[k + 2]]; };
const wells = px(1700, 330), dunes = px(300, 600); ok(wells[1] > wells[0] && dunes[0] > dunes[1], `the Wells' terraces read green, the dunes sand (${wells} / ${dunes})`);

// ---- the screen: rows, filters, levels, pan, zoom, pinch, selection, keys
const { ui } = await imp('ui.js');
const ps = G.places.filter(p => !p.under).map(p => ({ id: p.id, name: p.name, x: p.x, z: p.z, y: p.y, layer: M.placeLayer('city', p, G.places), kind: 'place', dist: Math.hypot(p.x - hs.x, p.z - hs.z), travel: true, blurb: 'b' }));
ps.push({ id: 'shop:x', name: 'Stall', x: hx.x + 10, z: hx.z, y: 0, layer: 'street', kind: 'shop', group: 'Arms', dist: 12, travel: false });
const areas = G.places.map(p => ({ id: p.id, name: p.name, x: p.x, z: p.z, y: p.y, layer: M.placeLayer('city', p, G.places), geo: M.placeGeo(p), row: !p.under }));
let way = null, travel = null, closed = 0, filt = null;
const open = (over = {}) => ui.map({ zone: 'city', places: ps, here: { name: 'Halden Terrace', planet: 'Veyra', alt: 'Alt 900 m', mode: 'On foot', modeId: 'foot' }, player: { x: hs.x, z: hs.z, y: 0, layer: 'street', heading: .5, place: 'halden' },
  markers: [{ x: place('glass').x, z: place('glass').z, y: 60, layer: 'elevated', label: 'Meet Tamsin', kind: 'story', objective: true, active: true }, { x: hx.x, z: hx.z, y: 0, layer: 'street', label: 'A job', kind: 'job', objective: true, active: false }],
  geo: { areas, conns, towers: (a, b2, c, d) => M.towers(C.chunk, C.CH, a, b2, c, d), doors: [], enemies: [] }, route: q => M.plan({ zone: 'city', mode: 'foot', me: meH, g, places: G.places, taxi: true, dest: { x: q.x, y: q.y, z: q.z, place: place(q.id) || placeAt(V3(q.x, q.y ?? 0, q.z)) } }),
  travelLabel: 'Take a sky-taxi, 40 cr', filter: {}, onFilter: q => { filt = q; }, onWaypoint: id => { way = id; }, onWaypointAt: q => { way = q; }, onTravel: id => { travel = id; }, onClose: () => closed++, ...over });
sizes['chart'] = [1256, 600]; sizes['panel-list'] = [340, 560]; sizes['layers'] = [130, 220];
drawn = 0; open();
const Q = s => doc.uiRoot.querySelector(s), QA = s => doc.uiRoot.querySelectorAll(s), cv = Q('.chart');
const rowsAll = QA('.map .places li'), names = rowsAll.map(l => l.querySelectorAll('b').map(b => b.textContent));
ok(rowsAll.length === ps.length && names.every(n => n.length === 1), `${rowsAll.length} rows, one name each`);
ok(rowsAll.every(l => /\d/.test(l.querySelector('em').textContent)) && rowsAll.filter(l => l.dataset.kind !== 'shop').every(l => !l.hidden) && rowsAll.find(l => l.dataset.kind === 'shop').hidden, 'every row has its distance; places shown, shops behind their filter');
ok(rowsAll.find(l => l.querySelector('b').textContent === 'Glass Market').querySelectorAll('button').some(b => /sky-taxi/.test(b.textContent)), 'a row keeps its sky-taxi button');
ok(cv.dataset.marks === `${ps.length - 1} places, 2 objectives`, `the chart counts what it draws ("${cv.dataset.marks}")`);
ok(cv.dataset.layer === 'street' && QA('.layers button').find(b => b.classList.contains('me'))?.textContent === 'Street level' && QA('.layers button').find(b => b.getAttribute('aria-pressed') === 'true')?.textContent === 'Street level', 'it opens on your level, and that level\'s button says so');
ok(drawn > 50, `it drew the city (${drawn} filled shapes)`);
const objectiveToggle = Q('.objective-list-toggle'), objectiveList = Q('.objective-list');
ok(objectiveToggle.tagName === 'BUTTON' && !objectiveToggle.hidden && objectiveToggle.getAttribute('aria-expanded') === 'false' && objectiveList.hidden && objectiveToggle.getAttribute('aria-controls') === objectiveList.id && objectiveList.getAttribute('role') === 'group', 'objective list starts compact with an accessible toggle');
objectiveToggle.focus(); objectiveToggle.click();
const objectiveButtons = QA('.objective-list button');
ok(objectiveToggle.getAttribute('aria-expanded') === 'true' && !objectiveList.hidden && objectiveButtons.length === 2 && objectiveButtons[0].textContent === 'Active: Meet Tamsin' && objectiveButtons[1].textContent === 'Side: A job', 'keyboard-focusable buttons expose only the two already-visible objective markers');
objectiveButtons[0].focus(); objectiveButtons[0].click();
const objectiveCard = Q('.pick');
ok(!objectiveCard.hidden && /Meet Tamsin/.test(objectiveCard.textContent) && /Above you/.test(objectiveCard.textContent) && cv.dataset.layer === 'elevated' && objectiveList.hidden && doc.activeElement?.textContent === 'Set waypoint', 'opening an objective card reveals its correct level and moves focus to the existing waypoint action');
ok(!objectiveCard.querySelectorAll('button').some(b => /sky-taxi/.test(b.textContent)) && !way && !travel, 'opening an objective card cannot travel or set a waypoint automatically');
objectiveCard.querySelectorAll('button').find(b => b.textContent === 'Clear').click();
QA('.layers button').find(b => b.textContent === 'Street level').click();
objectiveToggle.click(); objectiveButtons[1].click();
ok(!objectiveCard.hidden && /A job/.test(objectiveCard.textContent), 'side objective can be selected without finding its tiny canvas symbol');

ok(/You are here/.test(Q('.here').textContent) && /Halden Terrace/.test(Q('.here').textContent) && /Street level/.test(Q('.here').textContent) && /On foot/.test(Q('.here').textContent), `the strip says where you are: "${Q('.here').textContent}"`);
const k0 = +cv.dataset.zoom;
cv.fire('wheel', { deltaY: -200, clientX: 400, clientY: 300 }); const k1 = +cv.dataset.zoom; ok(k1 > k0, `the wheel zooms in (${k0} to ${k1})`);
cv.fire('pointerdown', { pointerId: 1, clientX: 300, clientY: 300 }); cv.fire('pointerdown', { pointerId: 2, clientX: 500, clientY: 300 }); cv.fire('pointermove', { pointerId: 2, clientX: 400, clientY: 300 }); cv.fire('pointerup', { pointerId: 2, clientX: 400, clientY: 300 }); cv.fire('pointerup', { pointerId: 1, clientX: 300, clientY: 300 });
const k2 = +cv.dataset.zoom; ok(k2 < k1, `pinching in zooms out (${k1} to ${k2})`);
QA('.zoom button').find(b => b.textContent === 'Center on me').click(); const k3 = +cv.dataset.zoom; ok(k3 > 0, 'Center on me works');
QA('.filters button').find(b => b.textContent === 'Shops').click(); ok(!rowsAll.find(l => l.dataset.kind === 'shop').hidden && /1 shops$/.test(cv.dataset.marks) && filt?.shops === true, 'the Shops filter lists and draws shops, and the choice is kept');
QA('.filters button').find(b => b.textContent === 'Objectives').click(); ok(/1 objectives/.test(cv.dataset.marks), 'Objectives off keeps the active one');
ok(objectiveCard.hidden && objectiveToggle.textContent === 'Locate objectives (1)' && objectiveButtons[1].hidden && !objectiveButtons[0].hidden, 'disabled Objectives filter clears selected side objective and retains only the active list marker');
objectiveToggle.click(); objectiveButtons[1].click();
ok(objectiveCard.hidden && !way, 'a filtered-out side objective cannot be selected by a stale button');
objectiveToggle.click();

QA('.layers button').find(b => b.textContent === 'Elevated').click(); ok(cv.dataset.layer === 'elevated', 'a level button shows that level');
const glassRow = rowsAll.find(l => l.querySelector('b').textContent === 'Glass Market'); glassRow.click();
const card = Q('.pick'); ok(!card.hidden && /Glass Market/.test(card.textContent) && /Above you/.test(card.textContent) && /sky-taxi/.test(card.textContent) && glassRow.classList.contains('sel'), `picking a row shows its details and route: "${card.textContent.slice(0, 120)}"`);
const ftRow = rowsAll.find(l => l.querySelector('b').textContent === 'The Footings'); ftRow.click(); ok(/Below you/.test(card.textContent) && /Lift/.test(card.textContent), `the Footings from Halden: "${card.querySelector('ol')?.textContent}"`);
card.querySelectorAll('button').find(b => b.textContent === 'Clear').click(); ok(card.hidden && !ftRow.classList.contains('sel'), 'Clear puts the details away');
// a tap on the canvas where the active objective is drawn picks it
QA('.layers button').find(b => b.textContent === 'All levels').click(); QA('.zoom button').find(b => b.textContent === 'Fit all').click();
const tapOn = (x, y) => { cv.fire('pointerdown', { pointerId: 9, clientX: x, clientY: y }); cv.fire('pointerup', { pointerId: 9, clientX: x, clientY: y }); };
let hitIt = false; for (let y = 10; y < 600 && !hitIt; y += 12) for (let x = 10; x < 900 && !hitIt; x += 12) { tapOn(x, y); if (!card.hidden && /Meet Tamsin/.test(card.textContent)) hitIt = true; }
ok(hitIt, 'tapping the objective on the chart picks it and shows its card');
card.querySelectorAll('button').find(b => b.textContent === 'Set waypoint').click(); ok(way?.label === 'Meet Tamsin' && closed === 1, 'a waypoint can be set on something that is not a row, and that closes the map');
open(); const scr = () => doc.uiRoot.querySelector('.map');
ok(!!scr(), 'it opens again');
const r2 = QA('.map .places li').find(l => l.querySelector('b').textContent === 'Glass Market'); r2.querySelectorAll('button').find(b => /sky-taxi/.test(b.textContent)).click(); ok(travel === 'glass' && closed === 2, 'a row\'s sky-taxi button still travels');
// phone: the panel is a bottom sheet the player marker keeps clear of
W = 390; H = 844; globalThis.innerWidth = W; globalThis.innerHeight = H; sizes['chart'] = [378, 668]; sizes['panel-list'] = [378, 240]; sizes['layers'] = [366, 34];
open(); const pcv = Q('.chart'), grip = Q('.grip');
ok(Q('.panel-list').dataset.sheet === 'peek' && /Destinations \(\d+\)/.test(grip.textContent), `phones get a bottom sheet, half open ("${grip.textContent}")`);
ok(+pcv.dataset.zoom > 0, `the phone map frames you (zoom ${pcv.dataset.zoom})`);
grip.click(); ok(Q('.panel-list').dataset.sheet === 'open', 'the grip opens it further'); grip.click(); ok(Q('.panel-list').dataset.sheet === 'shut', 'and shuts it');
ok(Q('.objective-list-toggle').hidden && Q('.objective-list').hidden, 'closed mobile sheet hides objective controls');
grip.click(); ok(Q('.panel-list').dataset.sheet === 'peek', 'and back');
Q('.objective-list-toggle').click(); ok(Q('.panel-list').dataset.sheet === 'open' && !Q('.objective-list').hidden, 'on phone the objective list opens the existing larger sheet');
QA('.objective-list button').find(b => b.textContent === 'Side: A job').click();
ok(!Q('.pick').hidden && /A job/.test(Q('.pick').textContent), 'phone-sized fixture opens the same side objective card');
Q('.pick').querySelectorAll('button').find(b => b.textContent === 'Set waypoint').click();
ok(way?.label === 'A job' && way.x === hx.x && way.z === hx.z && way.y === 0 && !Q('.map'), 'side objective uses exact previously-disclosed coordinates and closes through the original waypoint action');


// Remote worlds are directions to another orbit, never local waypoint targets.
const remote={id:'chandra',name:'Chandra',kind:'place',layer:'orbit',x:900,z:1000,y:20,dist:1300,remote:true,travel:true,blurb:'Parallax Station; Assembly of Tables.'};
const nearby={id:'local',name:'Local dock',kind:'place',layer:'orbit',x:30,z:20,y:0,dist:50,travel:false};
open({zone:'test-orbit',places:[remote,nearby],player:{x:0,y:0,z:0,layer:'orbit'},geo:{},markers:[],here:{name:'An orbit',modeId:'fly'},route:M.chartDirections,travelLabel:'Skip drive'});
ok(Q('.objective-list-toggle').hidden && Q('.objective-list').hidden && !QA('.objective-list button').length, 'no objective navigation UI for chart with no disclosed markers');
const rr=QA('.map .places li').find(l=>l.querySelector('b').textContent==='Chandra');
const lr=QA('.map .places li').find(l=>l.querySelector('b').textContent==='Local dock');
ok(rr.querySelector('em').textContent==='Other orbit'&&!rr.querySelectorAll('button').some(b=>b.textContent==='Set waypoint')&&lr.querySelectorAll('button').some(b=>b.textContent==='Set waypoint'),'remote row distinguishes passage from local waypoint');
rr.click(); const rc=Q('.pick');
ok(/Interplanetary passage/.test(rc.textContent)&&/Parallax Station/.test(rc.textContent)&&/skip drive/.test(rc.textContent)&&!rc.querySelectorAll('button').some(b=>b.textContent==='Set waypoint'),'remote detail gives actual civic destination and safe travel guidance');
rc.querySelectorAll('button').find(b=>b.textContent==='Skip drive').click();
ok(travel==='chandra','remote travel action still invokes existing skip drive');
open({zone:'test-orbit',places:[{...remote,travel:false}],player:{x:0,y:0,z:0,layer:'orbit'},geo:{},markers:[],here:{modeId:'foot'},route:M.chartDirections,travelLabel:null});
const docked=QA('.map .places li')[0]; docked.click();
ok(!docked.querySelectorAll('button').length&&/not available/.test(Q('.pick').textContent),'unavailable interplanetary passage remains informative but cannot travel');ui.close();

// Focused mission card: same model and waypoint action on compact portrait
// and landscape charts. Native state/contract only; actual clipped action
// hit-testing and scrolling are independently covered by the browser fixture.
for (const [w, h] of [[390, 844], [844, 390]]) {
  W = w; H = h; globalThis.innerWidth = W; globalThis.innerHeight = H;
  sizes['chart'] = [w - 12, h - 150]; sizes['panel-list'] = [330, h - 170]; sizes['layers'] = [80, 34];
  const offer = { id: 'offer:fac_traders1', cls: 'side', role: 'offer', title: 'The stall round', giverName: 'Ngozi', x: hx.x, y: 0, z: hx.z, layer: 'street' };
  way = null; open({ missionPins: [offer], focusPin: offer.id });
  const panel = Q('.panel-list'), detail = Q('.pick');
  ok(panel.dataset.selectedMission === 'true' && panel.dataset.missionList === 'false' && detail.dataset.kind === 'mission' && !detail.hidden && /The stall round/.test(detail.textContent), 'compact chart opens the focused mission card: ' + w + 'x' + h);
  if (w === 390) ok(panel.dataset.sheet === 'open', 'portrait mission selection opens its larger sheet');
  detail.querySelectorAll('button').find(b => b.textContent === 'Clear').click();
  ok(panel.dataset.selectedMission === 'false' && panel.dataset.missionList === 'true' && detail.hidden && !Q('.mission-pins').hidden, 'Clear restores the priority mission list');
  const missionTab = QA('.filters button').find(b => b.textContent === 'Missions');
  missionTab.click(); ok(panel.dataset.missionList === 'false' && Q('.mission-pins').hidden && !Q('.places').hidden, 'turning Missions off restores ordinary destinations');
  missionTab.click(); ok(panel.dataset.missionList === 'true' && !Q('.mission-pins').hidden, 'turning Missions on restores the scrollable mission list mode');
  const pickOffer = QA('.mission-pins button').find(b => b.textContent.includes('The stall round'));
  pickOffer.click();
  ok(panel.dataset.selectedMission === 'true' && panel.dataset.missionList === 'false' && !detail.hidden, 'reselecting from the existing mission list restores card priority');
  detail.querySelectorAll('button').find(b => b.textContent === 'Set waypoint').click();
  ok(way?.label === offer.title && way.x === offer.x && way.y === offer.y && way.z === offer.z && !Q('.map'), 'mission pin retains exact coordinates and closes via the ordinary waypoint action');
}

console.log(bad ? `${bad} FAILED` : 'all passed');
process.exit(bad ? 1 : 0);
