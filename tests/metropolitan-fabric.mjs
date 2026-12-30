// The metropolitan fabric: clear of lanes, roads, pads, the seeded city and every walkable place; streamed and released.
import assert from 'node:assert/strict';
import { imp, root } from './node-dom.mjs';
let missing = null; const disk = globalThis.fetch; globalThis.fetch = async u => missing && String(u).includes(missing) ? { ok: false } : disk(u); // before the asset library is loaded, which keeps the first one it sees
const { G, V3 } = await imp('core.js'), W = await imp('world.js'), C = await imp('city.js'), F = await imp('metropolitan-plan.js'), M = await imp('metropolitan-fabric.js');
const { DISTRICTS, buildDistrict } = await imp('districts.js');
const N = await imp('surface-network.js'), P = await imp('metro-plan.js'), FR = await imp('compact-frontage.js'), { driveGround, makeGround } = await imp('ground.js');
const { linkNodes } = await imp('crowd.js'), { routinePlan } = await imp('civilian-routines.js'), { compactBoulevardPlan } = await imp('connected-worlds-plan.js'); await imp('apron-transit.js'); const { overlapBox } = await imp('road.js');
const at = b => [b.x0, b.y0, b.z0, b.x1, b.y1, b.z1].map(n => Math.round(n)).join(','), report = { boxes: F.fabricBoxes.length };

// ---------------- the seeded city and its air lanes (320 m grid lines, cars up to 18 m either side, at fixed heights)
const LANES = [[-300, 8], [-170, 8], [-75, 8], [105, 8], [170, 8], [250, 8]].flatMap(([y, m]) => [[y, m, 'z'], [y + 22, m, 'x']]);
const bad = [];
for (const b of F.fabricBoxes) {
  for (let i = Math.floor(b.x0 / 320); i <= Math.floor(b.x1 / 320); i++) for (let j = Math.floor(b.z0 / 320); j <= Math.floor(b.z1 / 320); j++) for (const t of C.chunk(i, j).boxes) if (overlapBox(b, t)) bad.push('tower ' + at(b));
  for (const [y, m, along] of LANES) {
    const lo = along === 'x' ? b.z0 : b.x0, hi = along === 'x' ? b.z1 : b.x1, k = Math.round((lo + hi) / 640) * 320;
    if (b.y0 < y + m && b.y1 > y - m && lo < k + 22 && hi > k - 22) { // the lanes climb over the quarter, so ask where a car would really be
      const real = P.liftLane((b.x0 + b.x1) / 2, y, (b.z0 + b.z1) / 2); if (b.y0 < real + m && b.y1 > real - m) bad.push(`lane ${y}${along} ${at(b)}`);
    }
  }
}
assert.deepEqual([...new Set(bad)], [], 'clear of the seeded city and the air lanes');

// ---------------- nothing pokes up through a district, a pad approach, a road or the quarter's lower street
G.zone = 'city'; G.mode = 'foot'; G.quality = 2; G.vehicles = []; G.npcs = {}; G.handles = []; G.flags = {}; G.time = 0; G.cargo = {}; G.credits = 0;
G.player = { alive: true, pos: V3(), vel: V3(), body: { p: V3(), v: V3(), w: .35, h: 1.8, ground: true } };
G.api = { interact(o) { const h = { ...o, remove() { G.handles.splice(G.handles.indexOf(h), 1); } }; G.handles.push(h); return h; }, placeAtPoint() {}, shop() {}, save() {} };
G.places = DISTRICTS.map(d => ({ ...d, ...buildDistrict(d, { surfaceRoads: true }), x: (d.cx + .5) * 320, z: (d.cz + .5) * 320, zone: 'city' }));
for (const p of G.places) for (const b of p.boxes) W.addProvider('city', (x, z, r, out) => { if (b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); });
for (const p of G.places) for (const b of F.fabricBoxes) {
  if (b.x1 > p.x - 119 && b.x0 < p.x + 119 && b.z1 > p.z - 119 && b.z0 < p.z + 119) assert.ok(b.y1 <= p.y - 9 || (p.id === 'anchorage' && b.y0 >= p.y - .01), `${p.id}: stays under the deck, or stands on the port's own floor ${at(b)}`);
  for (const q of p.pads || []) assert.ok(!(b.x0 < q.x + 16 && b.x1 > q.x - 16 && b.z0 < q.z + 16 && b.z1 > q.z - 16 && b.y1 > q.y - .5), `${p.id}: pad is open to the sky ${at(b)}`);
}
for (const s of P.parts.filter(p => p.solid && p.y >= 165 && p.y < 179)) { const b = P.boxOf(s); for (const f of F.fabricBoxes) if (f.y1 > 164.9 && overlapBox(f, b)) assert.fail('Tally Walk is clear of ' + at(f)); }
for (const id of ['anchorage', 'glass']) { const p = G.places.find(q => q.id === id); p.links = linkNodes(p.nodes, p.boxes); if (id === 'glass') assert.ok(routinePlan(p, linkNodes), 'the market has rounds of its own'); }
N.ensureSurfaceRoads();
let sampled = 0; const near = [];
for (const r of [...N.NETWORK_ROUTES, ...P.METRO_ROADS]) for (let i = 1; i < r.points.length; i++) {
  const [a, b] = [r.points[i - 1], r.points[i]], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, h = r.width / 2 - .3;
  for (let t = 0; t <= L; t += 1.5) for (const s of [-h, 0, h]) {
    const x = a[0] + ux * t - uz * s, z = a[2] + uz * t + ux * s, y = a[1] + (b[1] - a[1]) * t / L; near.length = 0; F.fabricNear(x, z, .1, near); sampled++;
    for (const q of near) assert.ok(q.y1 < y - .4 || q.y0 > y + 5.2, `${r.from || r.name} road is clear at ${[x, y, z].map(Math.round)}: ${at(q)}`);
  }
}
for (let x = -1126; x < -1032; x += .7) for (let z = Math.abs(x + 1082) < 7 ? -1279 : -1269.5; z < -1246.5; z += .7) { const y = FR.frontageSupport(x, z); if (!Number.isFinite(y)) continue; near.length = 0; F.fabricNear(x, z, .1, near); for (const q of near) assert.ok(q.y1 < y - .4 || q.y0 > y + 3, 'the market pavement is clear ' + at(q)); }
report.sampled = sampled;

// ---------------- Market Rise is walked and driven, port to market and back, with the new walls in place
const rise = [[-1145, 30, -1200], [-1145, 30, -1252], [-1008, 45, -1252], [-1008, 52, -1308], [-1095, 60, -1308], [-1095, 60, -1345]];
const walk = pts => { const b = { p: V3(...pts[0]), v: V3(), w: .35, h: 1.8, ground: true }; b.p.y += .1; for (const [x, , z] of pts.slice(1)) { let ok = false; for (let n = 0; n < 5000 && !ok; n++) { const dx = x - b.p.x, dz = z - b.p.z, d = Math.hypot(dx, dz); ok = d < .6; if (!ok) { b.v.set(dx / d * 5, b.ground ? -.6 : b.v.y - .9, dz / d * 5); W.moveBody(b, .05); } } assert.ok(ok, `walked the rise; stuck at ${b.p.toArray().map(n => n.toFixed(1))}`); } return b.p.y; };
assert.ok(Math.abs(walk(rise) - 60) < .4); assert.ok(Math.abs(walk([...rise].reverse()) - 30) < .4);
const drive = pts => { const [a, b] = pts, v = makeGround('apron-runabout', 'city', V3(a[0], a[1] + .74, a[2]), Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]))); v.parked = false; let leg = 1; for (let n = 0; n < 9000 && leg < pts.length; n++) { const t = pts[leg], dx = t[0] - v.pos.x, dz = t[2] - v.pos.z, d = Math.hypot(dx, dz); if (d < 3.2) { leg++; continue; } const f = V3(0, 0, -1).applyQuaternion(v.q), steer = Math.max(-1, Math.min(1, Math.atan2(f.x * dz / d - f.z * dx / d, (f.x * dx + f.z * dz) / d) * 1.5)); driveGround(v, .05, { steer, throttle: d < 12 || Math.abs(steer) > .3 ? .3 : .7 }); } const p = v.pos.toArray().map(Math.round); v.group.removeFromParent(); G.vehicles = []; assert.equal(leg, pts.length, 'drove the rise; stopped at ' + p); };
drive(rise); drive([...rise].reverse());
// the new pavement: walked end to end beside the houses, both levels, and round the corner by the crossing
{ const pts = [[-1095, 60, -1312], [-1089, F.paveUpper(-1089), -1303], [-1082, F.paveUpper(-1082), -1300.7], [-1021, F.paveUpper(-1021), -1300.7], [-1010, 52, -1306], [-1001, F.paveEast(-1306), -1306], [-1000.9, F.paveEast(-1254), -1254]]; assert.ok(Math.abs(walk(pts) - F.paveEast(-1254)) < .5); assert.ok(Math.abs(walk([...pts].reverse()) - 60) < .6); }
// every crowd node has floor under it and nothing solid in it, and each chain joins its district
for (const [id, w] of Object.entries(F.RISE_WALKS)) for (const [i, n] of w.nodes.entries()) {
  assert.ok(Math.abs(W.groundAt(n[0], n[1] + .6, n[2]) - n[1]) < .2, `${id} walk ${i} has floor: ${n.map(v => v.toFixed(1))} ${W.groundAt(n[0], n[1] + .6, n[2])}`);
  near.length = 0; F.fabricNear(n[0], n[2], .4, near); assert.ok(!near.some(b => b.y0 < n[1] + 1.8 && b.y1 > n[1] + .3), `${id} walk ${i} is clear`);
  if (i) assert.ok(Math.hypot(n[0] - w.nodes[i - 1][0], n[2] - w.nodes[i - 1][2]) < 17);
}
// the Arrivals Walk leaves every line the port's own crowd walks open, the marked service lane clear, and a clear way through itself
{ const p = G.places.find(q => q.id === 'anchorage'), clear = (a, b, r, why) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let t = 0; t <= L; t += .5) { const x = a[0] + (b[0] - a[0]) * t / L, z = a[2] + (b[2] - a[2]) * t / L; near.length = 0; F.fabricNear(x, z, r, near); const hit = near.find(q => q.y0 < 31.8 && q.y1 > 30.3); assert.ok(!hit, `${why} ${[x, z].map(Math.round)}: ${hit && at(hit)}`); } };
  for (const [i, links] of p.links.entries()) for (const j of links) if (j > i) clear(p.nodes[i], p.nodes[j], .4, 'port crowd line');
  clear([-1130, 30, -1200], [-1130, 30, -1015], 5, 'service lane'); clear([F.ARRIVALS.x - .8, 30, -1018], [F.ARRIVALS.x - .8, 30, -1199], 1.2, 'under the roof');
  for (const q of Object.values(p.spots)) { const c = Array.isArray(q) ? q : [q.x, q.y, q.z]; near.length = 0; F.fabricNear(c[0], c[2], 2, near); assert.ok(!near.some(b => b.y1 > 30.3 && b.y0 < 33), 'named places are clear'); }
  for (const v of p.parked || []) { near.length = 0; F.fabricNear(v.x ?? v[0], v.z ?? v[2], 3, near); assert.ok(!near.some(q => q.y1 > 30.3 && q.y0 < 33), 'parked craft are clear'); } }
// the planted corners at both ends of the lower pavement are a safety edge: past them the pavement tapers away over the drop. Road to pavement stays open beside each.
{ const edge = F.RISE.pieces.filter(p => p.solid && Math.abs(p.w - 1) < .01 && p.h === 14 && p.z < -1258); assert.equal(edge.length, 14); for (const p of edge) assert.ok(p.y + p.h / 2 > F.riseLower(p.x) + .9, 'taller than a step');
  for (const [out, on] of [[[-1130, F.riseLower(-1130), -1254], [-1120, F.riseLower(-1120), -1263]], [[-1027, F.riseLower(-1027), -1254], [-1036, F.riseLower(-1036), -1263]]]) { walk([out, on]); walk([on, out]); } }
// nobody walks off the rise: straight walks in sixteen directions from all along it never end in a fall
{ let walks = 0; for (const [k, r] of compactBoulevardPlan().rows.entries()) for (let a = k % 2; a < 16; a += 2) {
  const b = { p: V3(r.center[0], r.center[1] + .05, r.center[2]), v: V3(), w: .35, h: 1.8, ground: true }, vx = Math.cos(a * Math.PI / 8) * 6, vz = Math.sin(a * Math.PI / 8) * 6; let y = b.p.y; walks++;
  for (let n = 0; n < 110; n++) { b.v.set(vx, b.ground ? -.6 : b.v.y - .9, vz); W.moveBody(b, .05); if (b.ground) y = b.p.y; const pad = Math.abs(b.p.x + 1120) < 17 && b.p.z < -1287; assert.ok(b.p.y > y - 3 || pad, `fell from the rise at ${b.p.toArray().map(Math.round)}`); }
} report.walks = walks; }
// the new house fronts hold a walker who leans on them
{ const b = { p: V3(-1045, F.paveUpper(-1045) + .3, -1304), v: V3(), w: .35, h: 1.8, ground: true }; for (let n = 0; n < 200; n++) { b.v.set(0, -.6, 4); W.moveBody(b, .05); } assert.ok(b.p.z < -1298, 'house fronts are solid'); }

// ---------------- signs name things and never promise a way in; streaming builds, then gives everything back
assert.ok(F.RISE.signs.length >= 12 && F.RISE.signs.every(s => s.text && [s.x, s.y, s.z, s.yaw].every(Number.isFinite)));
globalThis.location ??= { href: root.href };
M.updateFabric(V3(-1100, 40, -1255), 2); const s = M.fabricStats(); assert.ok(s.street && s.masses > 500); Object.assign(report, s);
for (const id of ['anchorage', 'glass']) { const p = G.places.find(q => q.id === id), first = p.nodes.length - F.RISE_WALKS[id].nodes.length; assert.ok(p.links[first].some(i => i < first), `${id}'s crowd can reach the rise`); assert.equal(p.links.length, p.nodes.length); if (routinePlan(p)) assert.equal(routinePlan(p).links.length, p.nodes.length, 'a routine map made earlier knows the new nodes'); }
assert.ok(F.fabricBoxes.slice(0, F.UNDER.flatMap(u => [...u.hull, ...u.shacks]).length).every(b => b.noland), 'a ledge never counts as arriving at the district above');
assert.ok(s.massTriangles < 46000 && s.streetTriangles < 34000, `triangle allowance ${s.massTriangles} ${s.streetTriangles}`);
// the street-front bays, vehicles and trees load once each, change detail with the setting, and are all given back
{ const { assetResources } = await imp('asset-library.js'), wait = async n => { for (let i = 0; i < 100 && M.fabricStats().models < n; i++) await new Promise(r => setTimeout(r, 50)); assert.equal(M.fabricStats().models, n); }, kinds = new Set(F.RISE.props.map(p => p.id)).size + 1;
  for (const q of [2, 1]) { M.updateFabric(V3(-1100, 40, -1255), q); await wait(kinds); assert.ok(assetResources().leases > 0 && assetResources().leases <= 3, 'only the leases whose materials are drawn are held'); assert.ok(M.fabricStats().modelDraws <= 3, 'seven models in three draws'); assert.ok(M.fabricStats().streetTriangles < 70000, 'street with its models'); }
  // one missing file leaves only its own plain version, and the rest still arrive
  { missing = 'crew-bus'; M.updateFabric(V3(-1100, 40, -1255), 0); M.updateFabric(V3(-1100, 40, -1255), 1); await wait(kinds - 1); assert.equal(M.fabricStats().plain, F.RISE.stand.filter(b => b.id === 'crew-bus').length); missing = null; }
  M.updateFabric(V3(-1100, 40, -1255), 0); assert.equal(assetResources().leases, 0, 'nothing is held on the lowest setting'); report.models = kinds;
  for (const p of F.RISE.props) { near.length = 0; F.fabricNear(p.at[0], p.at[2], .6, near); assert.ok(near.some(b => b.y0 <= 30 && b.y1 > 31), `${p.id} is solid whether or not its model has arrived`); } }
M.updateFabric(V3(-1100, 40, -200), 2); assert.equal(M.fabricStats().street, false, 'street detail leaves with distance');
M.updateFabric(V3(4000, 40, 4000), 2); assert.equal(M.fabricStats().cloth, 0, 'awnings leave with distance');
{ const rows = C.standing.splice(0), drawn = (x, z) => { C.releaseCityChunks(); C.streamCity(V3(x, 40, z), true); return C.cityDrawn(); }, bare = drawn(-1100, -1255); C.standing.push(...rows); const full = drawn(-1100, -1255);
  assert.equal(full.box - bare.box, s.masses, 'every mass is drawn with the skyline'); assert.equal(full.glow - bare.glow, s.lights); const away = drawn(9000, 9000); C.standing.splice(0); assert.deepEqual(away, drawn(9000, 9000), 'and none of them far away'); C.standing.push(...rows); report.skyline = full; }
M.updateFabric(V3(-1100, 40, -1255), 0); M.releaseFabric(); assert.deepEqual([M.fabricStats().cloth, M.fabricStats().street], [0, false], 'released');
// Existing Glassway Provisions: optional authored facade detail must retain
// the original Low skin, one live placement, surveyed collision and shop ID.
{
  const {assetManifest,assetResources}=await imp('asset-library.js');
  const entries=await assetManifest(), by=id=>entries.find(a=>a.id===id), old=by('storefront-provisions');
  const ids=['frontage-provisions','frontage-provisions-medium','frontage-provisions-high'];
  for(const id of ids){const a=by(id);assert.ok(a);for(const field of ['boundsM','dimensionsM','collision','facing','draws'])assert.deepEqual(a[field],old[field],id+' canonical '+field);}
  const previousShop=G.api.shop, previousPlayer=G.player.pos.clone(), received=[];
  G.api.shop=id=>received.push(id);G.mode='foot';G.zone='city';
  const [x,y,z]=FR.FRONTAGE_SHOP.point, pos=V3(x,y,z), distant=V3(x+41,y,z);
  G.player.pos.copy(pos);
  // district streaming above may have started background wall-fittings loads (js/wall-fittings.js); they release on
  // their own, but let them settle first so this section's own baseline is a clean one, as line 92 already is.
  for(let i=0;i<100&&assetResources().leases!==0;i++)await new Promise(r=>setTimeout(r,30));
  const baseline=assetResources().leases, f=FR.mountCompactFrontage(), shell=FR.frontageBoxes.map(at);
  const before=W.solid(x,y+.9,z,.35,.9).length;
  const facadeIds=()=>f.stats().assets.filter(id=>id==='storefront-provisions'||ids.includes(id));
  const wait=async (q,where,id)=>{
    for(let i=0;i<100;i++){f.update(where,q);if(facadeIds().length===1&&facadeIds()[0]===id)return;await new Promise(r=>setTimeout(r,40));}
    assert.deepEqual(facadeIds(),[id], 'one exact native provision facade at quality '+q);
  };
  try{
    await wait(0,pos,'storefront-provisions');
    await wait(1,pos,'frontage-provisions-medium');
    await wait(2,pos,'frontage-provisions-high');
    await wait(2,distant,'frontage-provisions');
    await wait(0,pos,'storefront-provisions');
    assert.deepEqual(FR.frontageBoxes.map(at),shell);
    assert.equal(W.solid(x,y+.9,z,.35,.9).length,before,'no optional facade collision at actual counter');
    const h=G.handles.filter(h=>h.label==='Browse Glassway provisions');
    assert.equal(h.length,1);h[0].f();assert.deepEqual(received,[FR.FRONTAGE_SHOP.id]);
    f.update(V3(x+700,y,z),2);assert.deepEqual(facadeIds(),[],'distance releases the optional storefront');
  }finally{f.release();G.api.shop=previousShop;G.player.pos.copy(previousPlayer);}
  for(let i=0;i<100&&assetResources().leases!==baseline;i++)await new Promise(r=>setTimeout(r,30));
  assert.equal(assetResources().leases,baseline,'quality swaps and exit release every lease');
  assert.ok(!G.handles.some(h=>h.label==='Browse Glassway provisions'),'original interaction handle removed on release');
  console.log('ok    Glassway existing provisions: original Low, native Medium/High/base, one live facade and unchanged counter/cleanup');
}
console.log('ok    metropolitan fabric', JSON.stringify(report));
