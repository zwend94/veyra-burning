// World map data: layers, geography, level connections and routes, read from what the game already builds (places with their
// collision boxes, walk graphs and pads, the streamed city's chunks, lift and stair handles, Kharuun's height function).
// Nothing here is drawn or simulated, and nothing is copied: every shape comes from those sources, and each place's or chunk's
// shapes are worked out once, on the first map that needs them. Pure logic, no three.js and no DOM: `node tests/mapdata.mjs`.
// Axes as everywhere: x east, z south (north is -z, up on the map), y up, metres.
import { height as khHeight, greenness as khGreen, roadDist as khRoad, axisDist as khAxis, EDGE as KH_EDGE } from './khland.js';

import { orbitFor, orbitJump } from './universe.js';

// Visitor-facing notices describe already implemented public destinations; no new access or faction gates.
const VISITOR_NOTICES = {
  veyra: 'Zenith Exchange offers orbital commerce and entertainment; Halden and the connected surface districts lie below.',
  kharuun: 'Copper Ledger and Sundial serve the frontier trade; descend for Ashwater and the Reach communities.',
  elyndra: 'Open Water Observatory and Chart Assembly serve survey crews; Crownwater is the gateway to field studies.',
  chandra: 'Parallax Station serves civic passage; Votive Capital houses the Assembly of Tables, with Lakecrest and Orchard Rise beyond.',
  habes: 'Marrowlight Exchange serves the charter monarchy; Glassmere offers public gardens and court precincts.',
};
// An interplanetary chart symbol is a direction, not a locally flyable waypoint.
export function planetChartRow(zone, d) {
  const jump = orbitJump(zone, d), at = (jump && d.celestial?.position) || d.point;
  return { id: d.id, name: d.name, x: at.x, z: at.z, y: at.y, layer: 'orbit', blurb: [d.blurb, VISITOR_NOTICES[d.id]].filter(Boolean).join(' '), kind: 'place', p: at, skipRadius: d.skipRadius, heading: jump?.heading ?? d.heading, arrival: jump?.arrival, transferPlanet: jump ? d : undefined, remote: !!jump };
}
export const chartTravel = (q, far, space, restricted = false) => far && (!restricted || q.id === 'kharuun') && !q.noTaxi && !q.accessWhy && (q.remote || q.dist > (space ? 2600 : 200));
export function chartDirections(q) {
  if (!q.remote) return null;
  if(q.accessWhy)return {steps:[q.accessWhy,'You can still leave your current world or visit its local stations.'],legs:[]};
  return { steps: [q.travel ? 'Use the skip drive to enter this world’s orbit.' : 'Passage is not available in your current state. Open the chart while flying a space-capable craft when travel is permitted.', 'On arrival, open the local chart for stations and services, or fly toward the planet to descend.'], legs: [] };
}

// ------------------------------------------------------------ layers
// Bands of height, top first. Interiors (y 6000, `under`) are shown at their street door, on their district's layer.
export const LAYERS = {
  city: [
    { id: 'high', name: 'Upper air', lo: 1000, hi: Infinity },
    { id: 'elevated', name: 'Elevated', lo: 20, hi: 1000 },
    { id: 'street', name: 'Street level', lo: -100, hi: 20 },
    { id: 'under', name: 'Underground', lo: -870, hi: -100 },
    { id: 'footings', name: 'The Footings', lo: -Infinity, hi: -870 },
  ],
  space: [{ id: 'orbit', name: 'Orbit', lo: -Infinity, hi: Infinity }],
  kharuun: [{ id: 'surface', name: 'Surface', lo: -Infinity, hi: Infinity }],
};
export const INDOORS = 5500, CITY_FLOOR = -900;
export const mapKind = zone => zone === 'city' ? 'city' : zone === 'space' || orbitFor(zone) ? 'space' : 'kharuun';
export const mapLayers = zone => LAYERS[mapKind(zone)];
const lays = mapLayers;
export function layerOf(zone, y) { const L = lays(zone); return (L.find(l => y >= l.lo && y < l.hi) || L[L.length - 1]).id; }
export const layerIndex = (zone, id) => lays(zone).findIndex(l => l.id === id);
export const layerName = (zone, id) => lays(zone).find(l => l.id === id)?.name || '';
const interiorEntry = (room, places) => room.door?.pl || places.find(p => p.id === (room.def?.entry || room.home));
// The layer a place belongs to: its deck height; an interior goes by the district its door opens on
export function placeLayer(zone, pl, places = []) {
  if (zone !== 'city') return lays(zone)[0].id;
  if (pl.under && pl.y > INDOORS) return layerOf(zone, pl.door?.front?.y ?? interiorEntry(pl, places)?.y ?? 0);
  return layerOf(zone, pl.y);
}
// Where a target is, seen from the player: another layer up or down, or on this one but well above or below
const SAME = { city: 45, space: 400, kharuun: 25 };
export function relation(zone, from, to) {
  if (zone === 'city' && from.layer !== to.layer) return layerIndex(zone, to.layer) < layerIndex(zone, from.layer) ? 'above' : 'below';
  const dy = to.y - from.y; return Math.abs(dy) < (SAME[mapKind(zone)] || 45) ? 'same' : dy > 0 ? 'above' : 'below';
}
// The player as the map shows them: indoors, at the door of the room they are in
export function standing(zone, pos, here, places = []) {
  if (zone === 'city' && here?.under && here.y > INDOORS) {
    const home = interiorEntry(here, places), d = here.door?.front, y = d?.y ?? home?.y ?? 0;
    return { x: d ? d.x : home ? home.x : pos.x, z: d ? d.z : home ? home.z : pos.z, y, layer: layerOf(zone, y), indoors: here.name, place: home || null, room: here };
  }
  return { x: pos.x, z: pos.z, y: pos.y, layer: zone === 'city' && here && !here.cap ? placeLayer(zone, here, places) : layerOf(zone, pos.y), place: here || null };
}

// ------------------------------------------------------------ geography of a place
// decks: walkable slabs at the place's level. blocks: anything standing on them (buildings, walls, stalls), with its height.
// paths: the walk graph's links, which are only made where a straight walk is clear, so they never cross a wall.
const geo = new WeakMap(), area = b => (b[2] - b[0]) * (b[3] - b[1]);
export function placeGeo(pl) {
  let g = geo.get(pl); if (g) return g;
  const y = pl.y, decks = [], blocks = [];
  for (const b of pl.boxes || []) {
    const w = b.x1 - b.x0, d = b.z1 - b.z0, top = b.y1 - y; if (!(w > 0 && d > 0) || top > 140 || top < -6) continue;
    if (top < 1.25) { if (w * d >= 20 && b.y1 - b.y0 < 30 || w * d >= 400) decks.push([b.x0, b.z0, b.x1, b.z1, top]); }
    else if (b.y0 < y + 8 && w * d >= 1.5) blocks.push([b.x0, b.z0, b.x1, b.z1, top]);
  }
  blocks.sort((a, b) => area(b) - area(a)); if (blocks.length > 900) blocks.length = 900;
  const N = pl.nodes || [], L = pl.links || [], paths = [];
  for (let i = 0; i < N.length; i++) for (const j of L[i] || []) if (j > i && N[j]) paths.push([N[i][0], N[i][2], N[j][0], N[j][2]]);
  const pads = (pl.pads || []).map(p => [p.x ?? p[0], p.z ?? p[2]]);
  // the outline: the decks' extent, else the walk graph's, held to the 156 m a place reaches (placeAt in main.js)
  const src = decks.length ? decks : N.map(n => [n[0], n[2], n[0], n[2]]);
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const b of src) { x0 = Math.min(x0, b[0]); z0 = Math.min(z0, b[1]); x1 = Math.max(x1, b[2]); z1 = Math.max(z1, b[3]); }
  const R = pl.ext || 156, cl = (v, c) => Math.max(c - R, Math.min(c + R, v));
  const bounds = isFinite(x0) ? [cl(x0, pl.x), cl(z0, pl.z), cl(x1, pl.x), cl(z1, pl.z)] : [pl.x - 40, pl.z - 40, pl.x + 40, pl.z + 40];
  g = { decks, blocks, paths, pads, bounds }; geo.set(pl, g); return g;
}

// ------------------------------------------------------------ the streamed city's towers
// Footprints of a chunk's towers and bridges (boxes at least 8 m across), with their tops; worked out once per chunk.
// `chunk(ix, iz)` is city.js's own generator. At most `budget` new chunks a call, so a first look never stalls.
const towerCache = new Map();
export function towers(chunk, CH, x0, z0, x1, z1, budget = 48) {
  const out = []; let pending = 0;
  for (let ix = Math.floor(x0 / CH); ix <= Math.floor(x1 / CH); ix++) for (let iz = Math.floor(z0 / CH); iz <= Math.floor(z1 / CH); iz++) {
    const key = ix * 100003 + iz; let r = towerCache.get(key);
    if (!r) { if (budget-- <= 0) { pending++; continue; } r = []; for (const b of chunk(ix, iz).boxes) if (b.x1 - b.x0 >= 8 && b.z1 - b.z0 >= 8) r.push([b.x0, b.z0, b.x1, b.z1, b.y1]); towerCache.set(key, r); }
    for (const t of r) out.push(t);
  }
  return { rects: out, pending };
}

// ------------------------------------------------------------ connections between levels
// Lift and stair handles carry `peer`, the other end's front. Each pair becomes one connection with both places and labels.
const pk = p => `${Math.round(p.x * 10)},${Math.round(p.y * 10)},${Math.round(p.z * 10)}`;
export function connections(handles, placeAt) {
  const by = new Map(), out = [], seen = new Set();
  for (const h of handles) if (h.pos && h.peer) by.set(pk(h.pos), h);
  for (const h of by.values()) {
    const a = pk(h.pos), b = pk(h.peer), k = a < b ? a + '|' + b : b + '|' + a; if (seen.has(k)) continue; seen.add(k);
    const o = by.get(b), end = (p, hd) => ({ x: p.x, y: p.y, z: p.z, place: placeAt(p)?.id || null, label: typeof hd?.label === 'string' ? hd.label : '' });
    out.push({ kind: h.kind || (h.lift != null ? 'lift' : 'stair'), color: h.lift ?? null, a: end(h.pos, h), b: end(h.peer, o) });
  }
  return out;
}
// Places joined on foot with no lift or stair: two walk graphs at the same height with nodes a short, clear walk apart
// (the deep levels' tiles along the drain, the Undercroft's culvert). `clear(a, b)` says a straight walk from node a to node b
// has floor all the way and nothing in the way (main.js builds it from world.js groundAt and lineClear); without it, 40 m apart.
// Worked out once per set of places.
let joinsFor = null, joinsOut = [];
export function walkJoins(places, clear) {
  if (joinsFor === places) return joinsOut; const out = [], P = places.filter(p => p.zone === 'city' && p.nodes?.length && !(p.under && p.y > INDOORS));
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], b = P[j]; if (Math.abs(a.y - b.y) > 3 || Math.hypot(a.x - b.x, a.z - b.z) > 420) continue;
    const near = []; for (const n of a.nodes) for (const m of b.nodes) { const d = Math.hypot(n[0] - m[0], n[2] - m[2]); if (d < (clear ? 130 : 40) && Math.abs(n[1] - m[1]) < 1.5) near.push([d, n, m]); }
    near.sort((p, q) => p[0] - q[0]); const best = near.slice(0, 16).find(([, n, m]) => !clear || clear(n, m)); if (!best) continue;
    const [, n, m] = best; out.push({ kind: 'walk', color: null, a: { x: n[0], y: n[1], z: n[2], place: a.id, label: `Walk on to ${b.name}` }, b: { x: m[0], y: m[1], z: m[2], place: b.id, label: `Walk on to ${a.name}` } });
  }
  joinsFor = places; return (joinsOut = out);
}
export function graph(conns) {
  const g = {};
  for (const c of conns) if (c.a.place && c.b.place && c.a.place !== c.b.place) { (g[c.a.place] ||= []).push({ to: c.b.place, c, from: c.a, at: c.b }); (g[c.b.place] ||= []).push({ to: c.a.place, c, from: c.b, at: c.a }); }
  return g;
}
// Fewest lifts and stairs from one place to another (or to the first place `goal` accepts): the edges, or null
export function hops(g, from, goal) {
  const ok = typeof goal === 'function' ? goal : id => id === goal; if (!from) return null; if (ok(from)) return [];
  const prev = { [from]: null }, q = [from];
  while (q.length) { const id = q.shift(); for (const e of g[id] || []) { if (e.to in prev) continue; prev[e.to] = e; if (ok(e.to)) { const path = []; for (let k = e; k; k = prev[k.from.place]) path.unshift(k); return path; } q.push(e.to); } }
  return null;
}

// ------------------------------------------------------------ walking inside a place
// Shortest route over the walk graph between the nodes nearest two points, as [x, z] points from a to b; null if they are not joined
export function walkPath(pl, a, b) {
  const N = pl?.nodes, L = pl?.links; if (!N?.length || !L) return null;
  const near = p => { let bi = -1, bd = Infinity; for (let i = 0; i < N.length; i++) { const d = Math.hypot(N[i][0] - p.x, N[i][2] - p.z) + Math.abs(N[i][1] - (p.y ?? N[i][1])) * 2; if (d < bd) { bd = d; bi = i; } } return bi; };
  const s = near(a), t = near(b); if (s < 0 || t < 0) return null;
  const d = (i, j) => Math.hypot(N[i][0] - N[j][0], N[i][2] - N[j][2]), gs = new Float64Array(N.length).fill(Infinity), from = new Int32Array(N.length).fill(-1), done = new Uint8Array(N.length), open = [s]; gs[s] = 0;
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (gs[open[i]] + d(open[i], t) < gs[open[bi]] + d(open[bi], t)) bi = i;
    const i = open.splice(bi, 1)[0]; if (i === t) break; if (done[i]) continue; done[i] = 1;
    for (const j of L[i] || []) { const v = gs[i] + d(i, j); if (v < gs[j]) { gs[j] = v; from[j] = i; open.push(j); } }
  }
  if (s !== t && from[t] < 0) return null;
  const pts = [[b.x, b.z]]; for (let i = t; i >= 0; i = from[i]) { pts.push([N[i][0], N[i][2]]); if (i === s) break; } pts.push([a.x, a.z]);
  return pts.reverse();
}
export const pathLength = pts => { let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n; };

// ------------------------------------------------------------ how to get there
// Steps in plain words, and the walking legs to draw. Only from what the game joins: walk graphs, lifts and stairs, pads.
// me: standing(); dest: { x, y, z, place } (place object or null); places: G.places; canFly: a pad or a ship is in reach
export function plan({ zone, mode, me, dest, g, places, taxi }) {
  if (zone !== 'city' || !dest) return { steps: [], legs: [] };
  const P = id => places.find(p => p.id === id), here = me.indoors ? null : me.place, there = dest.place, steps = [], legs = [];
  const name = id => P(id)?.name || 'there', walk = (pl, a, b) => { const pts = pl && walkPath(pl, a, b); if (pts) legs.push({ place: pl.id, pts }); return pts; };
  if (me.indoors) steps.push(`Leave ${me.indoors} by its street door.`);
  if (!there) return { steps, legs };
  if (here && here.id === there.id) {
    if (mode === 'foot') { const pts = walk(here, me, dest); steps.push(pts ? `Walk about ${Math.max(10, Math.round(pathLength(pts) / 10) * 10)} m.` : 'Walk there.'); }
    return { steps, legs };
  }
  const from = here || me.place, on = from && hops(g, from.id, there.id);
  if (on && on.length) {
    on.forEach((e, i) => { if (i === 0 && mode === 'foot' && here) walk(here, me, e.from); steps.push(`${e.from.label || 'Take the lift'} (${name(e.from.place)} to ${name(e.to)}).`); });
    steps.push(`Walk on to ${there.name}.`); return { steps, legs };
  }
  // no lift or stair joins them: fly, or take a sky-taxi where the map offers one
  const pad = p => !!p && !p.under && p.pads?.length;
  if (from && !pad(from)) { const up = hops(g, from.id, id => pad(P(id))); if (up?.length) { up.forEach((e, i) => { if (i === 0 && mode === 'foot' && here) walk(here, me, e.from); steps.push(`${e.from.label || 'Take the lift'} (${name(e.from.place)} to ${name(e.to)}).`); }); } }
  if (pad(there)) steps.push(taxi ? 'Fly there, or take a sky-taxi.' : 'Fly there.');
  else { const down = hops(g, there.id, id => pad(P(id))); if (down?.length) { const e = down[down.length - 1]; steps.push(`Fly to ${name(e.to)}.`); for (const k of [...down].reverse()) steps.push(`${k.at.label || 'Take the lift'} (${name(k.to)} to ${name(k.from.place)}).`); } else steps.push('No known way in from here.'); }
  return { steps, legs };
}

// ------------------------------------------------------------ the view
// A view is { cx, cz, k }: the world point at the middle of the open part of the canvas, and pixels per metre.
// inset: { t, r, b, l } in pixels, the parts of the canvas covered by panels, which the player marker must stay out of.
export const mid = (w, h, i = {}) => [(i.l || 0) + (w - (i.l || 0) - (i.r || 0)) / 2, (i.t || 0) + (h - (i.t || 0) - (i.b || 0)) / 2];
export function toScreen(v, w, h, i, x, z) { const [sx, sy] = mid(w, h, i); return [sx + (x - v.cx) * v.k, sy + (z - v.cz) * v.k]; }
export function toWorld(v, w, h, i, px, py) { const [sx, sy] = mid(w, h, i); return [v.cx + (px - sx) / v.k, v.cz + (py - sy) / v.k]; }
export function fit(b, w, h, i = {}, pad = 28, min = 120) {
  const ow = Math.max(40, w - (i.l || 0) - (i.r || 0) - pad * 2), oh = Math.max(40, h - (i.t || 0) - (i.b || 0) - pad * 2);
  return { cx: (b[0] + b[2]) / 2, cz: (b[1] + b[3]) / 2, k: Math.min(ow / Math.max(b[2] - b[0], min), oh / Math.max(b[3] - b[1], min)) };
}
// Zoom limits, and a centre that keeps some of the content in view: panning stops where the map runs out
export function clampView(v, b, w, h, i = {}, kMin, kMax) {
  const k = Math.max(kMin, Math.min(kMax, v.k)), ow = (w - (i.l || 0) - (i.r || 0)) / 2 / k, oh = (h - (i.t || 0) - (i.b || 0)) / 2 / k;
  const span = (lo, hi, half, c) => hi - lo <= half * 2 ? Math.max(hi - half, Math.min(lo + half, c)) : Math.max(lo + half * .25, Math.min(hi - half * .25, c));
  return { cx: span(b[0], b[2], ow, v.cx), cz: span(b[1], b[3], oh, v.cz), k };
}
// Zoom about a screen point, so what is under the finger or cursor stays there
export function zoomAt(v, w, h, i, px, py, f) { const [x, z] = toWorld(v, w, h, i, px, py), k = v.k * f, [sx, sy] = mid(w, h, i); return { cx: x - (px - sx) / k, cz: z - (py - sy) / k, k }; }
export function grow(b, m) { return [b[0] - m, b[1] - m, b[2] + m, b[3] + m]; }
export function boundsOf(pts) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const p of pts) { if (p == null || p.x == null) continue; x0 = Math.min(x0, p.x); z0 = Math.min(z0, p.z); x1 = Math.max(x1, p.x); z1 = Math.max(z1, p.z); } return isFinite(x0) ? [x0, z0, x1, z1] : [-100, -100, 100, 100]; }

// ------------------------------------------------------------ labels
// Greedy placement, most important first: below, above, right, then left of each point; a label that fits nowhere is left out.
// items: { x, y, w, h, r (clearance from the point), pri, ... }. Returns the items placed, each with a box [x0, y0, x1, y1].
export function placeLabels(items, W, H, taken = []) {
  const used = taken.map(b => b.slice()), out = [], hit = b => used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]);
  for (const it of [...items].sort((a, b) => b.pri - a.pri)) {
    const { x, y, w, h } = it, r = it.r || 0;
    for (const [bx, by] of [[x - w / 2, y + r], [x - w / 2, y - r - h], [x + r, y - h / 2], [x - r - w, y - h / 2]]) {
      const b = [bx, by, bx + w, by + h]; if (b[0] < 2 || b[1] < 2 || b[2] > W - 2 || b[3] > H - 2 || hit(b)) continue;
      used.push(b); out.push({ ...it, box: b }); break;
    }
  }
  return out;
}

// ------------------------------------------------------------ Kharuun's ground
// Colour per sample from khland.js's own height, greenness, tracks and basin wall, lit from the north-west. Worked out once per
// session, a few rows at a time (`fill(ms)` returns true when done), so opening the map never waits for the whole basin.
let khCache = null;
export function kharuunGround(step = 16) {
  if (khCache && khCache.step === step) return khCache;
  const x0 = -1250, z0 = -1250, x1 = 2950, z1 = 1650, nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), rgba = new Uint8ClampedArray(nx * nz * 4);
  const g = khCache = { x0, z0, step, nx, nz, rgba, rows: 0, bounds: [x0, z0, x0 + nx * step, z0 + nz * step] };
  g.fill = (ms = 1e9) => {
    const t0 = Date.now();
    for (; g.rows < nz && Date.now() - t0 < ms; g.rows++) for (let i = 0, j = g.rows; i < nx; i++) {
      const x = x0 + (i + .5) * step, z = z0 + (j + .5) * step, h = khHeight(x, z), sh = Math.max(-1, Math.min(1, ((h - khHeight(x - step, z - step)) / step) * 1.6));
      const gr = khGreen(x, z), wall = Math.max(0, Math.min(1, (khAxis(x, z) - KH_EDGE + 40) / 120)), road = khRoad(x, z) < 6;
      let r = 150 + h * .5, gg = 104 + h * .35, b = 70 + h * .2;
      r += (78 - r) * gr * .8; gg += (124 - gg) * gr * .8; b += (66 - b) * gr * .8;
      if (road) { r = 196; gg = 160; b = 112; }
      const lit = 1 + sh * .35, dark = 1 - wall * .62, k = (j * nx + i) * 4;
      rgba[k] = r * lit * dark; rgba[k + 1] = gg * lit * dark; rgba[k + 2] = b * lit * dark; rgba[k + 3] = 255;
    }
    return g.rows >= nz;
  };
  return g;
}
