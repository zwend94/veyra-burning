// The Glass Market's streets: every solid clear of the district's own walls, crowd lines, named places, parked craft and the
// carriageways; walked and driven end to end; nothing hangs into a street; built near, thinner on low, given back on leaving.
import assert from 'node:assert/strict';
import { imp, root } from './node-dom.mjs';
const { G, V3 } = await imp('core.js'), W = await imp('world.js'), S = await imp('glass-streets-plan.js'), F = await imp('metropolitan-plan.js'), M = await imp('metropolitan-fabric.js');
await imp('apron-transit.js'); const { DISTRICTS, buildDistrict } = await imp('districts.js'), { linkNodes } = await imp('crowd.js'), { driveGround, makeGround } = await imp('ground.js'), { overlapBox } = await imp('road.js');
const [X, Y, Z] = S.GLASS_CENTRE, at = b => [b.x0 - X, b.y0 - Y, b.z0 - Z, b.x1 - X, b.y1 - Y, b.z1 - Z].map(n => +n.toFixed(1)).join(','), report = {};
G.zone = 'city'; G.mode = 'foot'; G.quality = 2; G.vehicles = []; G.npcs = {}; G.handles = []; G.flags = {}; G.time = 0; G.cargo = {}; G.credits = 0;
G.player = { alive: true, pos: V3(), vel: V3(), body: { p: V3(), v: V3(), w: .35, h: 1.8, ground: true } };
G.api = { interact(o) { const h = { ...o, remove() { G.handles.splice(G.handles.indexOf(h), 1); } }; G.handles.push(h); return h; }, placeAtPoint() {}, shop() {}, save() {} };
const def = DISTRICTS.find(d => d.id === 'glass'), pl = { ...def, ...buildDistrict(def, { surfaceRoads: true }), x: X, z: Z, zone: 'city' }; G.places = [pl];
assert.deepEqual([(def.cx + .5) * 320, def.y, (def.cz + .5) * 320], [X, Y, Z]);
W.addProvider('city', (x, z, r, out) => { for (const b of pl.boxes) if (b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); }); M.ensureFabric();
const solids = S.glassStreetBoxes, low = solids.filter(b => b.y0 < Y + 2.6);
// ---------------- where it stands
for (const b of solids) { assert.ok(b.x0 > X - 119 && b.x1 < X + 119 && b.z0 > Z - 119 && b.z1 < Z + 119, 'on the deck ' + at(b)); assert.ok(b.y0 >= Y - .01, 'above it ' + at(b)); }
for (const b of low) for (const q of pl.boxes) if (q.y1 > Y + .05) assert.ok(!overlapBox({ x0: b.x0 + .02, x1: b.x1 - .02, y0: b.y0, y1: b.y1, z0: b.z0 + .02, z1: b.z1 - .02 }, q), `not in the district's own ${at(q)}: ${at(b)}`);
for (let i = 0; i < low.length; i++) for (let j = 0; j < i; j++) assert.ok(!overlapBox(low[i], low[j]), `two things in one place ${at(low[i])} ${at(low[j])}`);
const gap = (b, x, z) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
pl.links = linkNodes(pl.nodes, pl.boxes); let lines = 0;
for (const [i, l] of pl.links.entries()) for (const j of l) if (j > i) { lines++; const a = pl.nodes[i], b = pl.nodes[j], n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / .25); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n, hit = low.find(q => gap(q, x, z) < .4); assert.ok(!hit, `the crowd's line at ${[x - X, z - Z].map(Math.round)} is clear: ${hit && at(hit)}`); } }
for (const [k, s] of Object.entries(pl.spots)) { const hit = low.find(b => gap(b, s.x, s.z) < 2); assert.ok(!hit, `${k} is clear: ${hit && at(hit)}`); }
for (const s of pl.npcs) assert.ok(!low.some(b => gap(b, s.x, s.z) < 2), s.id + ' is clear');
for (const c of pl.nativeCounters) for (const q of [c.front, c.door]) { const hit = low.find(b => gap(b, q.x, q.z) < .8); assert.ok(!hit, `${c.anchor} can be reached: ${hit && at(hit)}`); }
for (const v of pl.parked) { const hit = solids.find(b => gap(b, v.x, v.z) < 3.4); assert.ok(!hit, `parked ${v.type} has open sky: ${hit && at(hit)}`); }
for (const p of pl.pads) assert.ok(!solids.some(b => gap(b, p.x, p.z) < 16), 'pads are open to the sky');
// carriageways: nothing solid within 5 m of a centre line, nothing drawn between knee height and 5 m over one
for (const b of solids) for (const v of [-72, -24, 24, 72]) for (const [a0, a1] of [[b.x0 - X, b.x1 - X], [b.z0 - Z, b.z1 - Z]]) if (b.y0 < Y + S.CLEAR_HEIGHT) assert.ok(a0 >= v + S.CLEAR_HALF || a1 <= v - S.CLEAR_HALF, `street ${v} is clear of ${at(b)}`);
for (const p of S.GLASS_STREETS.pieces) for (const v of [-72, -24, 24, 72]) for (const [c, w] of [[p.x - X, p.w], [p.z - Z, p.d]]) if (p.y - Y - p.h / 2 < S.CLEAR_HEIGHT && p.y - Y + p.h / 2 > .3) assert.ok(c - w / 2 >= v + S.CLEAR_HALF - .5 || c + w / 2 <= v - S.CLEAR_HALF + .5, `nothing hangs into street ${v}: ${[p.x - X, p.y - Y, p.z - Z]}`);
for (const p of S.GLASS_STREETS.pieces) if (p.shape === 'flat') assert.ok(p.y > Y + .07 && p.y < Y + .13, 'floor glass is flush'); else assert.ok([p.x, p.y, p.z, p.w, p.h, p.d].every(Number.isFinite) && p.w > 0 && p.h > 0 && p.d > 0);
// what looks waist-high and stands off the pavement line is solid too: no floating goods without a base under them
for (const p of S.GLASS_STREETS.pieces) if (p.y - Y < 1.2 && p.h > .5 && Math.max(p.w, p.d) > .7) assert.ok(low.some(b => gap(b, p.x, p.z) < .6), `${[p.x - X, p.y - Y, p.z - Z].map(n => n.toFixed(1))} has something solid at it`);
// ---------------- walked and driven
const L = (x, z) => [X + x, Y, Z + z];
const walk = pts => { const b = { p: V3(...pts[0]), v: V3(), w: .35, h: 1.8, ground: true }; b.p.y += .1; for (const [x, , z] of pts.slice(1)) { let ok = false; for (let n = 0; n < 4000 && !ok; n++) { const dx = x - b.p.x, dz = z - b.p.z, d = Math.hypot(dx, dz); ok = d < .6; if (!ok) { b.v.set(dx / d * 5, b.ground ? -.6 : b.v.y - .9, dz / d * 5); W.moveBody(b, .05); } } assert.ok(ok, `walked; stuck at ${[b.p.x - X, b.p.y - Y, b.p.z - Z].map(n => n.toFixed(1))}`); assert.ok(Math.abs(b.p.y - Y) < .6); } };
const drive = pts => { const [a, b] = pts, v = makeGround('apron-runabout', 'city', V3(a[0], a[1] + .74, a[2]), Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]))); v.parked = false; let leg = 1; for (let n = 0; n < 12000 && leg < pts.length; n++) { const t = pts[leg], dx = t[0] - v.pos.x, dz = t[2] - v.pos.z, d = Math.hypot(dx, dz); if (d < 3.2) { leg++; continue; } const f = V3(0, 0, -1).applyQuaternion(v.q), steer = Math.max(-1, Math.min(1, Math.atan2(f.x * dz / d - f.z * dx / d, (f.x * dx + f.z * dz) / d) * 1.5)); driveGround(v, .05, { steer, throttle: d < 12 || Math.abs(steer) > .3 ? .3 : .7 }); } const p = v.pos.toArray().map(Math.round); v.group.removeFromParent(); G.vehicles = []; assert.equal(leg, pts.length, `drove it; stopped at ${p}`); };
for (const v of [-72, -24, 24, 72]) { for (const o of [-4, 0, 4]) { walk([L(v + o, 114), L(v + o, -114)]); walk([L(-114, v + o), L(114, v + o)]); } drive([L(v, 112), L(v, 0), L(v, -110)]); drive([L(-110, v), L(0, v), L(110, v)]); }
drive([L(24, 116), L(24, 24), L(-24, 24), L(-24, -72), L(72, -72), L(72, 24), L(24, 24), L(24, 116)]);
// a walker leaning into every pavement thing from the street side stops at it or slides by; none is entered or climbed into the air
for (const b of low) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, v = [-72, -24, 24, 72], sx = v.reduce((m, k) => Math.abs(k - (x - X)) < Math.abs(m - (x - X)) ? k : m), sz = v.reduce((m, k) => Math.abs(k - (z - Z)) < Math.abs(m - (z - Z)) ? k : m), byX = Math.abs(sx - (x - X)) < Math.abs(sz - (z - Z)), from = byX ? V3(X + sx, Y + .05, z) : V3(x, Y + .05, Z + sz), body = { p: from.clone(), v: V3(), w: .35, h: 1.8, ground: true }, d = V3(x - from.x, 0, z - from.z).normalize(); for (let n = 0; n < 60; n++) { body.v.set(d.x * 5, -.6, d.z * 5); W.moveBody(body, .05); } assert.ok(!(body.p.x > b.x0 && body.p.x < b.x1 && body.p.z > b.z0 && body.p.z < b.z1 && body.p.y < b.y1 - .05), 'solid ' + at(b)); }
// ---------------- streamed, thinner on low, given back
globalThis.location ??= { href: root.href }; const eye = V3(X, Y + 2, Z), { assetResources } = await imp('asset-library.js'), step = q => { for (let i = 0; i < 3; i++) M.updateFabric(eye, q); return M.glassStreetStats(); };
const lowest = step(0); assert.ok(lowest.street && lowest.models === 0); const base = assetResources().leases; assert.equal(base, 0);
const full = step(2); assert.ok(full.street && full.streetTriangles > lowest.streetTriangles + 2000, 'small goods only above the lowest setting');
for (let i = 0; i < 100 && M.glassStreetStats().models < 1; i++) await new Promise(r => setTimeout(r, 50)); assert.equal(M.glassStreetStats().models, 1, 'its trees arrive'); assert.ok(M.glassStreetStats().modelDraws <= 1);
Object.assign(report, { solids: solids.length, lines, pieces: S.GLASS_STREETS.pieces.length, signs: S.GLASS_STREETS.signs.length, low: lowest.streetTriangles, full: M.glassStreetStats().streetTriangles });
assert.ok(lowest.streetTriangles < 42000 && M.glassStreetStats().streetTriangles < 68000, `triangle allowance ${JSON.stringify(report)}`);
M.updateFabric(V3(X, Y, Z + 900), 2); assert.equal(M.glassStreetStats().street, false, 'leaves with distance'); for (let i = 0; i < 100 && assetResources().leases; i++) await new Promise(r => setTimeout(r, 50)); assert.equal(assetResources().leases, 0, 'nothing is held after leaving'); M.releaseFabric();
console.log('ok glass-streets', JSON.stringify(report)); process.exit(0);
