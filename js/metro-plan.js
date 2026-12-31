// The Dominion Quarter: Sovereign Court grown into one continuous, layered district block (metropolis Phase II).
// This file is the only description of it: geometry, collision, street and level layout, lifts, the tram, walk
// routes and map data all read from here. Pure data and maths, no three.js and no DOM, so `node tests/metro.mjs`
// checks the same numbers the game runs. Axes as everywhere: x east, z south, y up, metres, world coordinates.

export const BLOCK = { x0: -1920, x1: -1280, z0: -1600, z1: -960 };
export const DECK = 180, UPPER = 194, TRANSIT = 202, LOWER = 166;
export const COURT_DECK = { x0: -1880, x1: -1640, z0: -1560, z1: -1320 };
// The Court's own east and south pads sit just outside its deck; the new deck goes round them
export const COURT_PADS = [{ x: -1624, z: -1440 }, { x: -1760, z: -1304 }];
const sq = (p, h) => ({ x0: p.x - h, x1: p.x + h, z0: p.z - h, z1: p.z + h });
const rect = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });
const inRect = (r, x, z, m = 0) => x >= r.x0 - m && x <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m;

export const METRO_PLACES = [
  { id: 'concord', name: 'Concord of Measures', cx: -1440, cz: -1440, folk: 34, seed: 3101, blurb: 'The Dominion seat of government: the Assembly of Measures, the Plaza of the Count and the ministries round them.' },
  { id: 'tacet', name: 'The Tacet House', cx: -1760, cz: -1120, folk: 14, seed: 3109, blurb: 'A public hall with quiet chambers and an archive of tuned stones.' },
  { id: 'legation', name: 'Legation Terraces', cx: -1440, cz: -1120, folk: 46, seed: 3119, blurb: 'Envoys, residences and the best-lit shops in the quarter, with the Tally Walk underneath.' },
];
export const METRO_CELLS = [{ cx: -5, cz: -5 }, { cx: -6, cz: -4 }, { cx: -5, cz: -4 }];
export const placeOf = (x, z) => z <= -1280 ? 'concord' : x <= -1600 ? 'tacet' : 'legation';

// ------------------------------------------------------------ pads, deck, lower floor
export const PADS = {
  concord: [{ x: -1297, z: -1440 }, { x: -1440, z: -1583 }],
  tacet: [{ x: -1760, z: -977 }, { x: -1903, z: -1120 }],
  legation: [{ x: -1297, z: -1120 }, { x: -1440, z: -977 }],
};
// The drivable ramp down to the Tally Walk runs through this slot in the deck
export const SLOT = rect(-1450, -1330, -1255, -1245);
export const DECK_RECTS = [
  rect(-1640, -1280, -1600, -1456), rect(-1608, -1280, -1456, -1424), rect(-1640, -1280, -1424, -1280),
  rect(-1920, -1776, -1320, -1280), rect(-1744, -1640, -1320, -1280), rect(-1776, -1744, -1288, -1280),
  rect(-1920, -1600, -1280, -960),
  // Legation, round the ramp slot
  rect(-1600, -1450, -1280, -960), rect(-1450, -1330, -1280, -1255), rect(-1450, -1330, -1245, -960), rect(-1330, -1280, -1280, -960),
];
export const TALLY_RECTS = [rect(-1560, -1320, -1288, -1272), rect(-1506, -1494, -1272, -1150), rect(-1455, -1445, -1272, -1245)];
export const deckAt = (x, z) => DECK_RECTS.some(r => inRect(r, x, z));

// Vehicle streets (drivable, kept clear of every solid). `court` rows continue the Court's own streets.
export const STREETS = [
  { name: 'Boulevard of the Count', ...rect(-1920, -1280, -1292, -1268) },
  { name: 'Envoy Avenue', ...rect(-1612, -1588, -1552, -960) },
  { name: 'North Measure Street', ...rect(-1640, -1320, -1519, -1505) },
  { name: 'South Measure Street', ...rect(-1640, -1320, -1375, -1361) },
  { name: 'Count Street north', court: true, ...rect(-1640, -1505, -1471, -1457) },
  { name: 'Count Street south', court: true, ...rect(-1640, -1505, -1423, -1409) },
  { name: 'Assembly Walk', ...rect(-1519, -1505, -1600, -960) },
  { name: 'Ministry Walk', ...rect(-1375, -1361, -1600, -1268) },
  { name: 'Ministry Walk south', ...rect(-1375, -1361, -1241, -960) },
  { name: 'Legation Row', ...rect(-1600, -1280, -1199, -1185) },
  { name: 'Terrace Row', ...rect(-1600, -1280, -1055, -1041) },
  { name: 'Quiet Road', ...rect(-1839, -1825, -1320, -960) },
  { name: 'Keeper Road', ...rect(-1695, -1681, -1320, -960) },
];
// Openings in the Court's own perimeter rail, so its streets run on into the new districts
const eastWall = (z0, z1) => ({ x0: -1640.35, y0: 180, z0, x1: -1640.05, y1: 181.1, z1 });
const southWall = (x0, x1) => ({ x0, y0: 180, z0: -1320.35, x1, y1: 181.1, z1: -1320.05 });
// and one in Halden's north rail, where the Concord Road comes in
export const HALDEN_CUTS = [{ place: 'halden', wall: { x0: 40, y0: 0, z0: 40.05, x1: 144, y1: 1.1, z1: 40.35 }, axis: 'x', lo: 81, hi: 93 }];
export const COURT_CUTS = [
  ...[-72, -24].map(d => ({ place: 'court', wall: eastWall(-1560, -1456), axis: 'z', lo: -1440 + d - 7, hi: -1440 + d + 7 })),
  ...[24, 72].map(d => ({ place: 'court', wall: eastWall(-1424, -1320), axis: 'z', lo: -1440 + d - 7, hi: -1440 + d + 7 })),
  ...[-72, -24].map(d => ({ place: 'court', wall: southWall(-1880, -1776), axis: 'x', lo: -1760 + d - 7, hi: -1760 + d + 7 })),
  ...[24, 72].map(d => ({ place: 'court', wall: southWall(-1744, -1640), axis: 'x', lo: -1760 + d - 7, hi: -1760 + d + 7 })),
];

// ------------------------------------------------------------ the elevated road and the service ramp (built by surface-network.js)
export const METRO_ROADS = [
  { from: 'Envoy Skyway', to: 'Concord', width: 10, points: [[-1320, 180, -985], [-1320, 194, -1125], [-1320, 194, -1560], [-1500, 194, -1560], [-1628, 180, -1560]] },
  // the ground link to the older city: out of Legation, down the gap between the towers along the grid lines, into Halden
  { from: 'concord', to: 'halden', name: 'Concord Road', width: 10, points: [[-1368, 180, -975], [-1368, 180, -940], [-1280, 180, -940], [-1280, 104, 0], [87, 0, 0], [87, 0, 55]] },
  { from: 'Tally ramp', to: 'Tally Walk', width: 9, points: [[-1326, 180, -1250], [-1336, 180, -1250], [-1450, 166, -1250], [-1450, 166, -1272]] },
];

// ------------------------------------------------------------ elevated walks, station platforms and roofs (walkable slabs)
export const UPPER_RECTS = [
  rect(-1548, -1542, -1500, -1377), rect(-1548, -1472, -1383, -1377), rect(-1478, -1472, -1383, -1222),
  rect(-1478, -1437, -1228, -1222), rect(-1443, -1437, -1228, -1090),
  // terraces at the lift heads
  rect(-1551, -1539, -1503, -1491), rect(-1481, -1469, -1306, -1294), rect(-1446, -1434, -1098, -1086),
];
export const STATIONS = [
  { id: 'court-gate', name: 'Court Gate', platform: rect(-1568.2, -1562, -1410, -1390), lift: [-1556, -1400], stop: [-1570, -1400] },
  { id: 'assembly', name: 'Assembly', platform: rect(-1358, -1351.8, -1450, -1430), lift: [-1357, -1412], stop: [-1350, -1440] },
  { id: 'legation', name: 'Legation', platform: rect(-1450, -1430, -1068.2, -1062), lift: [-1425, -1074], stop: [-1440, -1060] },
  { id: 'tacet', name: 'Tacet House', platform: rect(-1688.2, -1682, -1160, -1140), lift: [-1676, -1132], stop: [-1680, -1150] },
];
export const ROOFS = [
  { id: 'observation', name: 'Ministry observation deck', via: 'Ministry lift', y: DECK + 62, rect: rect(-1442, -1398, -1356, -1308), lift: [-1446, -1332] },
  { id: 'garden', name: 'Terrace rooftop garden', via: 'garden lift', y: DECK + 24, rect: rect(-1573, -1533, -1183, -1147), lift: [-1553, -1141] },
];
// Public lifts: foot -> head. `level` names the head's surface for directions and the map.
export const LIFTS = [
  { id: 'plaza', name: 'Plaza lift', foot: [-1537, DECK, -1497], head: [-1545, UPPER, -1497], level: 'upper walk' },
  { id: 'boulevard', name: 'Boulevard lift', foot: [-1466, DECK, -1300], head: [-1475, UPPER, -1300], level: 'upper walk' },
  { id: 'row', name: 'Terrace Row lift', foot: [-1431, DECK, -1092], head: [-1440, UPPER, -1092], level: 'upper walk' },
  { id: 'tally-north', name: 'Tally Walk lift', foot: [-1540, DECK, -1304], head: [-1540, LOWER, -1280], level: 'lower walk' },
  { id: 'tally-south', name: 'Legation service lift', foot: [-1527, DECK, -1160], head: [-1500, LOWER, -1158], level: 'lower walk' },
  ...STATIONS.map(s => ({ id: 'tram-' + s.id, name: s.name + ' platform lift', foot: [s.lift[0], DECK, s.lift[1]], head: [(s.platform.x0 + s.platform.x1) / 2, TRANSIT, s.platform.z1 - 3], level: 'tram platform' })),
  ...ROOFS.map(r => ({ id: r.id, name: r.via, foot: [r.lift[0], DECK, r.lift[1]], head: [(r.rect.x0 + r.rect.x1) / 2, r.y, r.rect.z1 - 5], level: r.name.toLowerCase() })),
];

// ------------------------------------------------------------ the Concord Line
export const TRAM_LOOP = [[-1350, -1505], [-1570, -1505], [-1570, -1240], [-1680, -1240], [-1680, -1060], [-1350, -1060]];
export const TRAM = { speed: 17, dwell: 9, width: 3.2, length: 14, floor: TRANSIT };
const loopLegs = TRAM_LOOP.map((a, i) => { const b = TRAM_LOOP[(i + 1) % TRAM_LOOP.length]; return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
export const TRAM_LENGTH = loopLegs.reduce((n, l) => n + l.len, 0);
export function tramPoint(s) {
  let d = ((s % TRAM_LENGTH) + TRAM_LENGTH) % TRAM_LENGTH;
  for (const l of loopLegs) {
    if (d <= l.len) { const t = d / l.len, dx = l.b[0] - l.a[0], dz = l.b[1] - l.a[1]; return { x: l.a[0] + dx * t, z: l.a[1] + dz * t, dx: dx / l.len, dz: dz / l.len }; }
    d -= l.len;
  }
  return tramPoint(0);
}
function alongLoop([x, z]) {
  let s = 0;
  for (const l of loopLegs) {
    const dx = (l.b[0] - l.a[0]) / l.len, dz = (l.b[1] - l.a[1]) / l.len, t = (x - l.a[0]) * dx + (z - l.a[1]) * dz;
    if (t >= -.5 && t <= l.len + .5 && Math.abs((x - l.a[0]) * dz - (z - l.a[1]) * dx) < .5) return s + t;
    s += l.len;
  }
  throw new Error(`tram stop off the line: ${x},${z}`);
}
export const TRAM_STOPS = STATIONS.map(st => ({ id: st.id, name: st.name, s: alongLoop(st.stop), station: st })).sort((a, b) => a.s - b.s);
const runs = TRAM_STOPS.map((st, i) => {
  const next = TRAM_STOPS[(i + 1) % TRAM_STOPS.length], len = ((next.s - st.s) % TRAM_LENGTH + TRAM_LENGTH) % TRAM_LENGTH;
  return { from: st, to: next, len, time: len / TRAM.speed + 3 };
});
export const TRAM_PERIOD = runs.reduce((n, r) => n + r.time + TRAM.dwell, 0);
// Where the car is at game time t: its distance round the loop, the stop it waits at (or null) and the one it goes to next
export function tramState(t) {
  let u = ((t % TRAM_PERIOD) + TRAM_PERIOD) % TRAM_PERIOD;
  for (const r of runs) {
    if (u < TRAM.dwell) return { s: r.from.s, at: r.from, next: r.to, wait: TRAM.dwell - u };
    u -= TRAM.dwell;
    if (u < r.time) { const k = u / r.time; return { s: r.from.s + r.len * k * k * (3 - 2 * k), at: null, next: r.to, wait: 0 }; }
    u -= r.time;
  }
  return tramState(0);
}

// ------------------------------------------------------------ ground traffic: three one-way laps, keeping right
export const TRAFFIC_LOOPS = [
  [[-1596.8, -1188.8], [-1515.2, -1188.8], [-1515.2, -1051.2], [-1596.8, -1051.2]],
  [[-1508.8, -1508.8], [-1371.2, -1508.8], [-1371.2, -1371.2], [-1508.8, -1371.2]],
  [[-1508.8, -1188.8], [-1371.2, -1188.8], [-1371.2, -1051.2], [-1508.8, -1051.2]],
].map(pts => {
  const legs = pts.map((a, i) => { const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, len, dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len }; });
  return { legs, length: legs.reduce((n, l) => n + l.len, 0) };
});
export function trafficPose(loop, s, out = {}) {
  let d = ((s % loop.length) + loop.length) % loop.length, leg = loop.legs[0];
  for (const l of loop.legs) { leg = l; if (d <= l.len) break; d -= l.len; }
  out.x = leg.a[0] + leg.dx * d; out.z = leg.a[1] + leg.dz * d; out.dx = leg.dx; out.dz = leg.dz;
  return out;
}
// Does something at (x,z) stand in the way of a vehicle at `pose`?
export const inWay = (pose, x, z, ahead = 9, side = 2.4) => {
  const f = (x - pose.x) * pose.dx + (z - pose.z) * pose.dz, r = Math.abs((x - pose.x) * pose.dz - (z - pose.z) * pose.dx);
  return f > .2 && f < ahead && r < side;
};

// ------------------------------------------------------------ city air lanes rise over the quarter
// The streamed city's traffic runs along the grid lines at fixed heights, two of which cross this deck. Within the
// block they climb to CLEAR, easing back down over MARGIN metres, so no car flies through a street or a walkway.
export const LANE_CLEAR = 268, LANE_MARGIN = 160;
export function liftLane(x, y, z) {
  if (y < 138 || y > 248) return y;
  const d = Math.hypot(Math.max(BLOCK.x0 - x, 0, x - BLOCK.x1), Math.max(BLOCK.z0 - z, 0, z - BLOCK.z1));
  if (d >= LANE_MARGIN) return y;
  const k = 1 - d / LANE_MARGIN, e = d <= 0 ? 1 : Math.min(1, k * 1.6);
  return y + (LANE_CLEAR - y) * e * e * (3 - 2 * e);
}

// ------------------------------------------------------------ geometry
export const C = {
  dark: 0x23252e, hull: 0x2e3140, slate: 0x3a3d4c, stone: 0x565566, pale: 0x8a889c, brass: 0x8f8aa0,
  violet: 0xa06bff, deep: 0x45217a, crimson: 0xc4304a, cyan: 0x46e8ff, warm: 0xffd79a, white: 0xdfe2ff,
  street: 0x333541, pave: 0x666474, deck: 0x55545f, water: 0x2a6a80, green: 0x3a5a4a,
};
export const parts = [];
// x,z: centre; y: bottom. solid collides; far is kept in the distant skyline; slot names a library model that may replace it.
function add(d, x, y, z, w, h, dz, c, o = {}) { const p = { d, x, y, z, w, h, dz, c, ...o }; parts.push(p); return p; }
const solid = (d, x, y, z, w, h, dz, c, o = {}) => add(d, x, y, z, w, h, dz, c, { solid: true, ...o });
const glow = (d, x, y, z, w, h, dz, c, g = 1.2, o = {}) => add(d, x, y, z, w, h, dz, c, { glow: g, ...o });
const hidden = (d, x, y, z, w, h, dz, o = {}) => add(d, x, y, z, w, h, dz, 0, { solid: true, draw: false, ...o });
// A closed building: occupied core, plinth, cornice, lit slot windows on four faces, a door to the street, roof gear
function building(d, x, z, w, dz, h, c, o = {}) {
  const start=parts.length;
  const lit = o.lit ?? C.warm, accent = o.accent ?? C.violet;
  const core=solid(d, x, DECK, z, w, h, dz, c, { far: true });
  add(d, x, DECK, z, w + .5, 1.2, dz + .5, C.dark);
  add(d, x, DECK + h - .7, z, w + 1.1, .9, dz + 1.1, C.brass, { far: true });
  glow(d, x, DECK + h - 1.9, z, w + .3, .35, dz + .3, accent, 1.5, { far: true });
  const floors = Math.max(1, Math.floor((h - 7) / 4.6));
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const L = nx ? dz : w, out = (nx ? w : dz) / 2;
    const face = (u, y, a, hh, o2, col, g) => add(d, x + nx * (out + o2) + (nx ? 0 : u), y, z + nz * (out + o2) + (nx ? u : 0), nx ? .14 : a, hh, nx ? a : .14, col, g ? { glow: g } : {});
    for (let u = -L / 2 + 3; u <= L / 2 - 3; u += 5.2) {
      face(u - 2.6, DECK + 1.2, .5, h - 2, .2, C.slate);
      for (let f = 0; f < floors; f++) if (((Math.round(u * 7 + f * 13 + x + z * 3 + nx * 5 + nz * 11) % 5) + 5) % 5 > 1)
        face(u, DECK + 6 + f * 4.6, 2.2, 2.3, .04, lit, .95);
    }
    if (o.shell) continue; // an accessible tower has one real entrance, built below; no painted doors beside it
    face(0, DECK, Math.min(6, L * .4), 4.2, .09, C.dark);
    face(0, DECK + 4.3, Math.min(7, L * .5), .35, .2, accent, 1.6);
  }
  if (!o.flatRoof) {
    add(d, x - w * .18, DECK + h, z - dz * .14, w * .28, 2.6, dz * .3, C.slate, { far: true });
    add(d, x + w * .22, DECK + h, z + dz * .2, w * .18, 1.6, dz * .22, C.hull, { far: true });
  }
  if(o.model){
    for(const row of parts.slice(start))row.slot=o.model;
    core.at=[x,DECK,z];
  }
}
// ---------------- the accessible Spires: what of them shows outside
// A canopied glass entrance on an east (out = 1) or west (out = -1) face at x
function spireEntrance(d, x, z, out, name, color, light) {
  add(d, x + out * .1, DECK, z, .2, 4.4, 6.4, C.dark);
  for (const s of [-1.3, 1.3]) glow(d, x + out * .22, DECK + .1, z + s, .08, 3.7, 2.4, 0x7fa8c0, .55);
  add(d, x + out * .28, DECK, z, .12, 3.9, .14, C.brass);
  glow(d, x + out * .3, DECK + 3.95, z, .1, .2, 5.6, light, 1.8);
  add(d, x + out * 1.7, DECK + 4.6, z, 3.4, .35, 9, C.brass);
  glow(d, x + out * 1.7, DECK + 4.56, z, 2.8, .05, 7.6, light, .9);
  for (const s of [-4, 4]) solid(d, x + out * 3, DECK, z + s, .4, 4.6, .4, C.brass);
  add(d, x + out * 2.2, DECK + .03, z, 4.4, .02, 7, C.pave);
  parts.push({ d, shape: 'sign', text: name, color, x: x + out * .2, y: DECK + 6, z, w: 12, ry: out * Math.PI / 2 });
}
// The covered bridge between the two, as the street sees it: deck, glazed walls, roof and light lines
function skybridge(d, x0, x1, z, y) {
  const x = (x0 + x1) / 2, w = x1 - x0, o = { far: true };
  add(d, x, y, z, w, .8, 8.4, C.slate, o); add(d, x, y + 4.6, z, w, .6, 8.8, C.hull, o);
  for (const s of [-4, 4]) {
    glow(d, x, y + 1, z + s, w, 3.4, .12, 0x35586e, .8, o);
    glow(d, x, y + .5, z + s * 1.06, w, .18, .1, C.cyan, 1.6, o);
    for (let u = x0 + 3; u < x1; u += 5) add(d, u, y + .8, z + s * 1.02, .3, 3.8, .2, C.brass, o);
  }
  hidden(d, x, y, z, w, 5.2, 8.8, o); // what flies cannot pass through it
  add(d, x, y - 1.6, z, w, .5, .8, C.dark, o); for (const s of [x0 + 2, x1 - 2]) add(d, s, y - 4, z, 3, 4, 2.2, C.dark, o);
}
// A landing pad on a flat roof: a walkable deck over the cornice, its markings, a low parapet and the lift head
function roofLanding(d, x, z, w, dz, top) {
  solid(d, x, top, z, w - .8, .35, dz - .8, C.street, { far: true });
  const y = top + .35;
  for (const [a, b, e, f] of [[0, -dz / 2 + 2.6, w - 6, .3], [0, 7.4, w - 6, .3], [-w / 2 + 3, -5, .3, dz / 2 + 5], [w / 2 - 3, -5, .3, dz / 2 + 5]]) glow(d, x + a, y + .02, z + b, e, .03, f, C.warm, 1.1);
  glow(d, x, y + .03, z - 5, 3.2, .02, .5, C.white, .9); for (const s of [-1.6, 1.6]) glow(d, x + s, y + .03, z - 5, .5, .02, 4.4, C.white, .9);
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) glow(d, x + px * (w / 2 - 1), y, z + pz * (dz / 2 - 1), .5, .5, .5, C.crimson, 2);
  // the lift head stands off the pad in the south-east corner; its door faces north
  solid(d, x + 6, y, z + 16, 5, 3, 3.4, C.hull); add(d, x + 6, y + 3, z + 16, 5.4, .25, 3.8, C.brass);
  add(d, x + 6, y, z + 14.25, 2.2, 2.5, .08, C.dark); glow(d, x + 6, y + 2.55, z + 14.2, 2.4, .16, .06, C.cyan, 1.8);
}
// ---------------- library pieces. A part with `slot` and no `at` is the placeholder shown until the model is in;
// an anchor says where one copy stands. Collision is always the plan's own, never the model's.
const anchor = (d, slot, x, y, z, ry = 0) => add(d, x, y, z, 0, 0, 0, 0, { shape: 'anchor', slot, at: [x, y, z], ry });
// A podium, two glass shafts and a crown from the tower kit: 8.45 + 16 + 16 + 13.3 m
function towerStack(d, x, z) {
  const o = slot => ({ slot, far: true });
  solid(d, x, DECK, z, 24, 8.45, 24, C.slate, o('tower-podium'));
  for (const k of [0, 1]) {
    const y = DECK + 8.45 + k * 16;
    solid(d, x, y, z, 18, 16, 18, C.hull, o('tower-shaft-glass'));
    for (let f = 0; f < 4; f++) glow(d, x, y + 1.6 + f * 4, z, 18.1, 1.1, 18.1, C.deep, .5, o('tower-shaft-glass'));
    anchor(d, 'tower-shaft-glass', x, y, z);
  }
  solid(d, x, DECK + 40.45, z, 17, 10, 17, C.slate, o('tower-crown'));
  add(d, x, DECK + 50.45, z, 6, 3, 6, C.brass, o('tower-crown'));
  anchor(d, 'tower-podium', x, DECK, z); anchor(d, 'tower-crown', x, DECK + 40.45, z);
}
// A colonnade column; the placeholder is swapped for the library column when that model is in the manifest
function column(d, x, z) {
  solid(d, x, DECK, z, 2.4, .6, 2.4, C.pale, { slot: 'dom-colonnade-column', at: [x, DECK, z] });
  add(d, x, DECK + .6, z, 1.6, 10.6, 1.6, C.stone, { slot: 'dom-colonnade-column' });
  add(d, x, DECK + 11.2, z, 2.6, .8, 2.6, C.pale, { slot: 'dom-colonnade-column' });
  hidden(d, x, DECK + .6, z, 1.6, 11.4, 1.6);
}
function lamp(d, x, z, c = C.violet, y = DECK) {
  solid(d, x, y, z, .5, 4, .5, C.dark);
  glow(d, x, y + 4, z, .8, .8, .8, c, 2);
}
function standard(d, x, z) {
  solid(d, x, DECK, z, .7, 13, .7, C.dark, { slot: 'dom-standard', at: [x, DECK, z] });
  add(d, x, DECK + 4.5, z + .5, 2.4, 8, .12, C.deep, { slot: 'dom-standard' });
  glow(d, x, DECK + 8.4, z + .58, 1.6, .3, .06, C.violet, 1.4, { slot: 'dom-standard' });
  glow(d, x, DECK + 6, z + .58, .3, 4.5, .06, C.crimson, 1.2, { slot: 'dom-standard' });
}
function statue(d, x, z) {
  const o = { slot: 'dom-statue' };
  solid(d, x, DECK, z, 3, 2, 3, C.stone, { ...o, at: [x, DECK, z] });
  add(d, x, DECK + 2, z, 1.4, 3.4, 1, C.pale, o); add(d, x, DECK + 5.4, z, 2.2, 1.6, .8, C.pale, o);
  add(d, x, DECK + 7, z, .9, .9, .9, C.pale, o); glow(d, x + 1.3, DECK + 5.4, z, .18, 3.4, .18, C.cyan, 1.6, o);
  hidden(d, x, DECK + 2, z, 1.8, 6, 1.4);
}
// A walk-in room: four walls with door gaps (side letter n s e w -> [offset, width]), optional roof
function room(d, r, h, c, doors = {}, o = {}) {
  const t = o.t ?? .8, w = r.x1 - r.x0, dz = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  for (const side of ['n', 's', 'e', 'w']) {
    const along = side === 'n' || side === 's', L = along ? w : dz, at = side === 'n' ? r.z0 + t / 2 : side === 's' ? r.z1 - t / 2 : side === 'w' ? r.x0 + t / 2 : r.x1 - t / 2;
    const seg = (a, b, y, hh, col, extra) => {
      if (b - a < .05) return;
      const m = (a + b) / 2;
      solid(d, along ? cx + m : at, y, along ? at : cz + m, along ? b - a : t, hh, along ? t : b - a, col, extra);
    };
    const door = doors[side];
    if (door === false) continue;
    if (!door) { seg(-L / 2, L / 2, DECK, h, c, o.far ? { far: true } : {}); continue; }
    const [off, gap, top = 5] = door;
    seg(-L / 2, off - gap / 2, DECK, h, c, o.far ? { far: true } : {});
    seg(off + gap / 2, L / 2, DECK, h, c, o.far ? { far: true } : {});
    if (h > top) seg(off - gap / 2, off + gap / 2, DECK + top, h - top, c, o.far ? { far: true } : {});
    for (const e of [-1, 1]) {
      const m = off + e * (gap / 2 + .12);
      glow(d, along ? cx + m : at, DECK, along ? at : cz + m, along ? .2 : t + .12, Math.min(top, h), along ? t + .12 : .2, o.trim ?? C.violet, 1.5);
    }
  }
  if (o.roof !== false) add(d, cx, DECK + h, cz, w + .6, .7, dz + .6, o.roofColor ?? C.hull, { solid: true, far: !!o.far });
}

// ---------------- streets and ground
for (const s of STREETS) {
  const along = s.x1 - s.x0 > s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
  if (s.court) continue;
  add('deck', cx, DECK + .02, cz, s.x1 - s.x0, .03 + (along ? .006 : 0), s.z1 - s.z0, C.street);
  for (let t = (along ? s.x0 : s.z0) + 6; t < (along ? s.x1 : s.z1) - 4; t += 14)
    if (deckAt(along ? t : cx, along ? cz : t)) glow('deck', along ? t : cx, DECK + .06, along ? cz : t, along ? 4 : .25, .02, along ? .25 : 4, C.violet, .8);
}
// ---------------- CONCORD: the Assembly of Measures
export const CHAMBER = { x: -1440, z: -1440, r: 46, h: 18 };
{
  const d = 'concord', { x, z, r, h } = CHAMBER, N = 32, seg = 2 * Math.PI * r / N;
  for (let i = 0; i < N; i++) {
    const a = i * 2 * Math.PI / N, door = [0, 8, 16, 24].includes(i);
    const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    if (door) continue;
    add(d, px, DECK, pz, seg + .5, h, 2.4, C.stone, { ry: Math.PI / 2 - a, far: true, slot: 'dom-assembly-wall-bay', at: [px, DECK, pz] });
    glow(d, x + Math.cos(a) * (r + 1.26), DECK + 4, z + Math.sin(a) * (r + 1.26), 1.3, 11, .14, i % 2 ? C.violet : C.cyan, 1.1, { ry: Math.PI / 2 - a, slot: 'dom-assembly-wall-bay' });
    glow(d, x + Math.cos(a) * (r - 1.26), DECK + 4, z + Math.sin(a) * (r - 1.26), 1.3, 11, .14, C.warm, .9, { ry: Math.PI / 2 - a });
    for (const k of [-.33, 0, .33]) { const b = a + k * seg / r; hidden(d, x + Math.cos(b) * r, DECK, z + Math.sin(b) * r, 3, h, 3); }
  }
  // drum cornice and the dome's ribs; the dome itself is one mesh (metro.js)
  for (let i = 0; i < N; i++) {
    const a = i * 2 * Math.PI / N;
    add(d, x + Math.cos(a) * r, DECK + h, z + Math.sin(a) * r, seg + .9, 1.4, 3.8, C.brass, { ry: Math.PI / 2 - a, far: true });
    glow(d, x + Math.cos(a) * (r + 1.95), DECK + h + .5, z + Math.sin(a) * (r + 1.95), seg + .6, .4, .1, C.violet, 1.8, { ry: Math.PI / 2 - a, far: true });
  }
  parts.push({ d, shape: 'dome', x, y: DECK + h + 1.4, z, r: r - 1, h: 22, c: C.pale, far: true });
  // the dome is solid to ships and keeps the rain off the floor
  for (const [t, thick, rr] of [[0, 6, 43], [6, 6, 38], [12, 8, 29]]) for (const [a, b] of [[.92, .39], [.71, .71], [.39, .92]])
    hidden(d, x, DECK + h + 1.4 + t, z, 2 * rr * a, thick, 2 * rr * b);
  add(d, x, DECK + h + 23.2, z, 5, 4, 5, C.brass, { far: true });
  glow(d, x, DECK + h + 27.2, z, 1.2, 10, 1.2, C.crimson, 2.4, { far: true });
  // four entrances: piers and lintel over an 8 m opening
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const ex = x + nx * r, ez = z + nz * r, o = { far: true, slot: 'dom-assembly-entrance' };
    for (const e of [-1, 1]) solid(d, ex + (nz ? e * 6 : 0), DECK, ez + (nx ? e * 6 : 0), nx ? 6 : 4, 16, nz ? 6 : 4, C.pale, o);
    solid(d, ex, DECK + 8, ez, nx ? 6 : 8, 8, nz ? 6 : 8, C.stone, o);
    glow(d, ex + nx * 3.06, DECK + 8.4, ez + nz * 3.06, nx ? .1 : 8, .5, nz ? .1 : 8, C.cyan, 1.8, { slot: 'dom-assembly-entrance' });
    parts.push({ d, shape: 'anchor', slot: 'dom-assembly-entrance', at: [ex, DECK, ez], ry: nx ? Math.PI / 2 : 0, x: ex, y: DECK, z: ez });
  }
  // seating: three stepped rings with aisles to every door
  for (const [rr, top] of [[39, 1.5], [33, 1], [27, .5]]) {
    const n = Math.round(2 * Math.PI * rr / 5);
    for (let i = 0; i < n; i++) {
      const a = (i + .5) * 2 * Math.PI / n, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
      if (Math.abs(px - x) < 8 || Math.abs(pz - z) < 8) continue;
      add(d, px, DECK, pz, 2 * Math.PI * rr / n + .3, top, 6, top > 1 ? C.hull : top > .5 ? C.slate : C.stone, { ry: Math.PI / 2 - a });
      hidden(d, px, DECK, pz, 4.4, top, 4.4);
      add(d, x + Math.cos(a) * (rr + 1.4), DECK + top, z + Math.sin(a) * (rr + 1.4), 2 * Math.PI * rr / n - .8, .42, .8, C.deep, { ry: Math.PI / 2 - a });
    }
  }
  solid(d, x, DECK, z, 12, .5, 12, C.pale); solid(d, x, DECK + .5, z, 8, .5, 8, C.brass);
  solid(d, x, DECK + 1, z - 2, 3, 1.1, 1, C.dark); glow(d, x, DECK + 1.3, z - 1.46, 2.2, .5, .06, C.cyan, 1.8);
  glow(d, x, DECK + 14, z, 7, .25, 7, C.white, 1.3);
  // the colonnade round the chamber, open on the four door axes
  for (let i = 0; i < 24; i++) {
    const a = (i + .5) * 2 * Math.PI / 24, px = x + Math.cos(a) * 56, pz = z + Math.sin(a) * 56;
    if (Math.abs(px - x) < 12 || Math.abs(pz - z) < 12) continue;
    column(d, px, pz);
  }
  // the ceremonial avenue from the Court's east gate and the Plaza of the Count
  add(d, -1570, DECK + .02, z, 132, .025, 30, C.pave);
  for (let px = -1600; px <= -1500; px += 16) if (Math.abs(px + 1512) > 10 && Math.abs(px + 1600) > 13) for (const e of [-12, 12]) column(d, px, z + e);
  for (const e of [-1, 1]) {
    statue(d, -1566, z + e * 36);
    for (const px of [-1580, -1553, -1530]) standard(d, px, z + e * 54);
    add(d, -1568, DECK + .04, z + e * 9, 40, .02, 5, C.water, { glow: .6 });
  }
  for (const px of [-1574, -1530]) for (const e of [-1, 1]) lamp(d, px, z + e * 44);
  // ministries: north row, south row, and the Ministry tower with its public deck
  building(d, -1562, -1537, 40, 24, 34, C.hull,{model:'dom-admin'});
  building(d, -1475, -1537, 46, 24, 26, C.slate, { accent: C.cyan });
  building(d, -1411, -1537, 52, 24, 40, C.hull, { accent: C.crimson });
  building(d, -1340, -1537, 24, 24, 22, C.slate);
  building(d, -1565, -1330, 30, 50, 24, C.slate);
  building(d, -1420, -1332, 44, 48, 62, C.hull, { flatRoof: true });
  building(d, -1342, -1326, 22, 40, 16, C.slate, { accent: C.cyan });
  // the tower's spine rises past the deck rails to make the landmark
  solid(d, -1436, DECK + 62, -1350, 8, 22, 8, C.slate, { far: true });
  glow(d, -1436, DECK + 84, -1350, 1.2, 14, 1.2, C.violet, 2.2, { far: true });
  // a public counter on the plaza
  solid(d, -1626, DECK, -1392, 6, 1.05, 2, C.hull); add(d, -1626, DECK + 3.4, -1392.4, 7, .25, 3.4, C.crimson);
  for (const e of [-3.2, 3.2]) solid(d, -1626 + e, DECK, -1393.6, .25, 3.4, .25, C.dark);
  glow(d, -1626, DECK + 1.2, -1391, 4.4, .25, .08, C.warm, 1.2);
  for (const [px, pz] of [[-1620, -1590], [-1530, -1590], [-1390, -1500], [-1390, -1380]]) lamp(d, px, pz);
}
// ---------------- TACET: the Listeners' upper house
export const HALL = { x0: -1792, x1: -1728, z0: -1150, z1: -1094 };
{
  const d = 'tacet', stone = 0x6f7e8e, teal = 0x4fd8d0, deep = 0x2a3242;
  add(d, -1760, DECK + .02, -1218, 34, .025, 136, C.pave);
  // the lamp seller's stall by the outer gate
  solid(d, -1776, DECK, -1022, 4, 1.05, 1.6, C.hull); add(d, -1776, DECK + 3, -1022.3, 4.8, .2, 2.8, C.violet);
  for (const e of [-2.1, 2.1]) solid(d, -1776 + e, DECK, -1023.4, .2, 3, .2, C.dark);
  glow(d, -1776, DECK + 1.2, -1021.1, 3, .2, .08, C.warm, 1.2);
  for (let z = -1262; z <= -1190; z += 18) for (const e of [-14, 14]) {
    solid(d, -1760 + e, DECK, z, .8, 4, .8, deep, { slot: 'tacet-lamp', at: [-1760 + e, DECK, z] });
    glow(d, -1760 + e, DECK + 4, z, .9, .5, .9, teal, 2, { slot: 'tacet-lamp' });
  }
  // gate
  for (const e of [-1, 1]) solid(d, -1760 + e * 6, DECK, -1178, 4, 18, 4, stone, { far: true, slot: 'tacet-gate' });
  solid(d, -1760, DECK + 9, -1178, 8, 9, 4, stone, { far: true, slot: 'tacet-gate' });
  glow(d, -1760, DECK + 9.6, -1180.1, 6, .35, .1, teal, 1.8, { slot: 'tacet-gate' });
  parts.push({ d, shape: 'anchor', slot: 'tacet-gate', at: [-1760, DECK, -1178], x: -1760, y: DECK, z: -1178 });
  // the great hall: open doors north, sealed doors to the inner house
  room(d, HALL, 22, stone, { n: [0, 10, 9], e: [0, 6, 5], w: [0, 6, 5], s: [0, 8, 6] }, { t: 2, far: true, trim: teal, roofColor: deep });
  for (const px of [-1776, -1744]) for (const pz of [-1138, -1122, -1106]) {
    solid(d, px, DECK, pz, 2.2, 22, 2.2, 0x55636f); glow(d, px, DECK + 3, pz, 2.4, .2, 2.4, teal, 1.3);
  }
  solid(d, -1760, DECK, -1122, 9, .45, 9, deep); add(d, -1760, DECK + .45, -1122, 7.6, .04, 7.6, C.water, { glow: .7 });
  hidden(d, -1760, DECK + .45, -1122, 1.6, .9, 1.6);
  add(d, -1760, DECK + .45, -1122, 2, .9, 2, 0xc9a45a, { shape: 'cyl', r: 1 }); add(d, -1760, DECK + 1.35, -1122, 1.7, .03, 1.7, C.water, { shape: 'cyl', r: .82, glow: .9 });
  glow(d, -1760, DECK + 12, -1122, .5, 7, .5, teal, 1.6);
  // the spire and the two lesser towers
  const tower = (px, pz, y, tiers, size) => {
    for (let i = 0; i < tiers; i++) {
      const s = size - i * 1.1;
      solid(d, px, y + i * 16, pz, s, 16, s, stone, { far: true, slot: 'tacet-tower-tier', at: [px, y + i * 16, pz] });
      add(d, px, y + i * 16 + 15.2, pz, s + 1.4, .8, s + 1.4, deep, { far: true, slot: 'tacet-tower-tier' });
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) glow(d, px + nx * (s / 2 + .06), y + i * 16 + 3, pz + nz * (s / 2 + .06), nx ? .12 : 1.4, 9, nz ? .12 : 1.4, teal, 1.1, { far: true, slot: 'tacet-tower-tier' });
    }
    const top = y + tiers * 16, s = size - tiers * 1.1;
    parts.push({ d, shape: 'cone', x: px, y: top, z: pz, r: s * .62, h: 18, c: deep, far: true, slot: 'tacet-tower-crown', at: [px, top, pz] });
    glow(d, px, top + 18, pz, .9, 6, .9, C.violet, 2.4, { far: true });
  };
  tower(-1760, -1122, DECK + 22.7, 5, 17);
  tower(-1808, -1170, DECK, 4, 14); tower(-1712, -1170, DECK, 4, 14);
  // archive wing (east)
  room(d, { x0: -1728, x1: -1700, z0: -1146, z1: -1098 }, 13, 0x596673, { w: [0, 6, 5], e: false }, { trim: teal, far: true });
  solid(d, -1700.5, DECK, -1122, 1, 13, 48, 0x596673, { far: true });
  for (let pz = -1141; pz <= -1104; pz += 7.4) if (Math.abs(pz + 1122) > 4) {
    solid(d, -1709, DECK, pz, 9, 7, 1.2, 0x3a3034, { slot: 'tacet-archive-shelf', at: [-1709, DECK, pz] });
    for (let k = 0; k < 4; k++) glow(d, -1709, DECK + 1 + k * 1.6, pz + .62, 8.2, .5, .05, [0xd9a441, teal, 0xc9c0a8, teal][k], .55, { slot: 'tacet-archive-shelf' });
  }
  solid(d, -1720, DECK, -1122, 2.4, .9, 3.6, 0x4a3428); glow(d, -1720, DECK + .92, -1122, 1.4, .06, 2, C.warm, 1.4);
  // meditation wing (west): three cells off one passage
  room(d, { x0: -1822, x1: -1792, z0: -1146, z1: -1098 }, 11, 0x596673, { e: [0, 6, 5], w: false }, { trim: teal, far: true });
  solid(d, -1821.5, DECK, -1122, 1, 11, 48, 0x596673, { far: true });
  for (const pz of [-1137, -1122, -1107]) {
    for (const e of [-6.6, 6.6]) if (pz + e > -1145 && pz + e < -1099) solid(d, -1815, DECK, pz + e, 12, 6, .6, deep);
    solid(d, -1817, DECK, pz, 2.6, .35, 2.6, 0x8a6a48); glow(d, -1820.5, DECK + 1, pz, .1, 3, 1.4, teal, 1.2);
  }
  // training court (south)
  room(d, { x0: -1790, x1: -1730, z0: -1094, z1: -1052 }, 7, 0x55636f, { n: false }, { trim: teal, roof: false });
  add(d, -1760, DECK + .02, -1073, 30, .03, 30, deep);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, px = -1760 + Math.cos(a) * 12, pz = -1073 + Math.sin(a) * 12;
    solid(d, px, DECK, pz, 1.1, 2.6, 1.1, 0x6a4c34, { slot: 'tacet-training-post', at: [px, DECK, pz] });
    glow(d, px, DECK + 2.6, pz, .4, .3, .4, C.violet, 1.8, { slot: 'tacet-training-post' });
  }
  glow(d, -1760, DECK + .06, -1073, 8, .02, 8, teal, .7);
  // quiet houses north and south of the precinct, and gardens beside the approach
  building(d, -1806, -1233, 28, 40, 18, 0x4a5563, { accent: teal });
  building(d, -1714, -1233, 28, 40, 16, 0x4a5563, { accent: teal });
  building(d, -1810, -1012, 22, 26, 20, 0x55636f, { accent: teal });
  building(d, -1717, -1012, 22, 26, 14, 0x55636f, { accent: teal });
  building(d, -1868, -1233, 40, 44, 34, C.hull, { accent: teal });
  building(d, -1868, -1190, 40, 26, 24, 0x4a5563, { accent: teal });
  building(d, -1868, -1035, 40, 60, 28, C.slate, { accent: teal });
  building(d, -1646, -1012, 36, 40, 30, C.hull, { accent: C.cyan });
  building(d, -1646, -1225, 36, 34, 26, C.slate, { accent: C.cyan });
  for (const px of [-1793, -1727]) for (const pz of [-1188, -1066]) {
    solid(d, px, DECK, pz, 6, .6, 6, deep); add(d, px, DECK + .6, pz, 5, .8, 5, C.green);
  }
  for (const [px, pz] of [[-1745, -1190], [-1775, -1045]]) lamp(d, px, pz, teal);
}
// ---------------- LEGATION: envoys, residences, shops and the motor court
// Walk-in shops along the pedestrian street; `n` rows open south, `s` rows open north
export const SHOPS = [
  { id: 'still', name: 'THE STILL TABLE', x: -1489, row: 'n', w: 24, color: '#ffd79a', food: true },
  { id: 'tailor', name: 'ENVOY TAILORING', x: -1462, row: 'n', w: 18, color: '#c9b0ff' },
  { id: 'prints', name: 'MEASURED PRINTS', x: -1415, row: 'n', w: 18, color: '#46e8ff' },
  { id: 'lobby', name: 'TERRACE LOBBY', x: -1392, row: 'n', w: 18, color: '#dfe2ff' },
  { id: 'tea', name: 'NINE BELLS TEA', x: -1490, row: 's', w: 22, color: '#ffa04a', food: true },
  { id: 'clinic', name: 'QUARTER CLINIC', x: -1464, row: 's', w: 18, color: '#46e8ff' },
  { id: 'lamps', name: 'VIOLET LAMPS', x: -1415, row: 's', w: 18, color: '#a06bff' },
  { id: 'tickets', name: 'PASSAGE OFFICE', x: -1391, row: 's', w: 20, color: '#ff6a7a' },
];
// Trading counters (merchants.js): the point a customer stands at
export const COUNTERS = [
  { merchant: 's_still_table', name: 'The Still Table', at: [-1489, DECK, -1137.2] },
  { merchant: 's_envoy_tailor', name: 'Envoy Tailoring', at: [-1462, DECK, -1137.2] },
  { merchant: 's_nine_bells', name: 'Nine Bells Tea', at: [-1490, DECK, -1102.8] },
  { merchant: 's_count_kiosk', name: 'the Count Kiosk', at: [-1626, DECK, -1389] },
  { merchant: 's_lamp_stall', name: 'the Lamp Stall', at: [-1776, DECK, -1019] },
];
{
  const d = 'legation';
  add(d, -1440, DECK + .02, -1120, 128, .025, 12, C.pave);
  for (const s of SHOPS) {
    const n = s.row === 'n', r = { x0: s.x - s.w / 2, x1: s.x + s.w / 2, z0: n ? -1143 : -1114, z1: n ? -1126 : -1097 };
    room(d, r, 6.4, s.food ? 0x4a3a4a : C.slate, n ? { s: [0, 8, 4.6] } : { n: [0, 8, 4.6] }, { t: .6, trim: s.food ? C.crimson : C.violet });
    const back = n ? r.z0 + 2.2 : r.z1 - 2.2, front = n ? r.z1 : r.z0, out = n ? 1 : -1;
    solid(d, s.x, DECK, back + out * 1.6, s.w - 8, 1.05, 1, 0x6a4432); add(d, s.x, DECK + 1.05, back + out * 1.6, s.w - 7.6, .1, 1.2, C.brass);
    for (let k = 0; k < 3; k++) glow(d, s.x, DECK + 1.4 + k * 1.2, back - out * 1.3, s.w - 5, .45, .25, [C.cyan, C.warm, C.violet][k], .6);
    glow(d, s.x, DECK + 5.9, (r.z0 + r.z1) / 2, s.w - 6, .15, .5, C.warm, 1.3);
    add(d, s.x, DECK + 4.7, front + out * .9, Math.min(9, s.w - 2), .25, 1.6, s.food ? C.crimson : C.deep);
    parts.push({ d, shape: 'sign', text: s.name, color: s.color, x: s.x, y: DECK + 5.5, z: front + out * .06, w: Math.min(8, s.w - 6), ry: n ? 0 : Math.PI });
    if (s.food) for (const px of [-s.w / 4, s.w / 4]) {
      const pz = back + out * 7.5;
      hidden(d, s.x + px, DECK, pz, 2.2, .9, 1.4);
      add(d, s.x + px, DECK, pz, 1.6, .9, 1.2, 0x8a6a48, { slot: 'table-set' }); glow(d, s.x + px, DECK + .92, pz, .25, .35, .25, C.warm, 1.6, { slot: 'table-set' });
      anchor(d, 'table-set', s.x + px, DECK, pz, n ? 0 : Math.PI);
    }
  }
  for (let px = -1497; px <= -1383; px += 19) lamp(d, px, -1120, C.cyan);
  // residences and towers
  // the two accessible Spires (js/tower-plan.js): their shells here, their floors behind the doors
  building(d, -1490, -1164, 26, 38, 52, C.hull, { accent: C.cyan, flatRoof: true, shell: true });
  building(d, -1400, -1164, 34, 38, 44, C.slate, { flatRoof: true, shell: true });
  spireEntrance(d, -1417, -1164, -1, 'OFFICE OF CIVIC STANDING', '#ffd79a', C.warm);
  spireEntrance(d, -1477, -1164, 1, 'DIRECTORATE OF VIGIL', '#c9b0ff', C.violet);
  skybridge(d, -1477, -1417, -1164, DECK + 33);
  roofLanding(d, -1490, -1164, 26, 38, DECK + 52);
  building(d, -1553, -1165, 40, 36, 24, C.slate, { flatRoof: true, accent: C.green });
  building(d, -1553, -1085, 40, 40, 34, C.hull);
  towerStack(d, -1298, -1165);
  towerStack(d, -1298, -1020);
  building(d, -1553, -1007, 42, 56, 30, C.slate, { accent: C.crimson });
  building(d, -1481, -1007, 34, 56, 18, C.hull,{model:'legation-residence'});
  building(d, -1553, -1232, 40, 56, 16, C.hull, { accent: C.cyan });
  building(d, -1483, -1228, 14, 30, 12, C.slate);
  building(d, -1405, -1222, 46, 34, 17, C.hull, { accent: C.crimson });
  building(d, -1296, -1232, 24, 58, 24, C.slate);
  // embassy villas with front gardens
  for (const [px, c] of [[-1482, C.cyan], [-1446, C.violet], [-1398, C.crimson]]) {
    building(d, px, -1082, 26, 18, 13, C.stone, { accent: c });
    for (const e of [-8, 8]) { solid(d, px + e, DECK, -1067, 5, .7, 4, C.hull); add(d, px + e, DECK + .7, -1067, 4.4, .9, 3.4, C.green); }
  }
  // motor court: canopy, marked bays and the recall post
  add(d, -1397, DECK + .03, -1003, 40, .02, 62, C.street);
  for (let px = -1414; px <= -1380; px += 8.5) glow(d, px, DECK + .07, -1003, .2, .02, 26, C.brass, .7);
  for (const px of [-1418, -1381]) for (const pz of [-1030, -1012]) solid(d, px, DECK, pz, .6, 5.6, .6, C.dark);
  add(d, -1399.5, DECK + 5.6, -1021, 40, .35, 22, C.hull, { solid: true });
  glow(d, -1399.5, DECK + 5.5, -1010, 38, .2, .3, C.violet, 1.6);
  parts.push({ d, shape: 'sign', text: 'LEGATION MOTOR COURT', color: '#c9b0ff', x: -1399.5, y: DECK + 7, z: -1009.8, w: 18, ry: 0 });
  solid(d, -1376, DECK, -995, .8, 1.4, .8, C.dark); glow(d, -1376, DECK + 1.4, -995, .9, .3, .9, C.cyan, 1.8);
  // the rooftop garden
  const g = ROOFS[1];
  for (const [px, pz] of [[-1566, -1176], [-1540, -1176], [-1566, -1156], [-1540, -1156]]) {
    solid(d, px, g.y, pz, 6, .6, 6, C.dark); add(d, px, g.y + .6, pz, 5, 1.4, 5, C.green);
    glow(d, px, g.y + 2, pz, .5, .5, .5, C.warm, 1.8);
  }
  add(d, -1553, g.y + .02, -1166, 6, .04, 22, C.water, { glow: .7 });
}
// ---------------- the Tally Walk underneath
{
  const d = 'lower', floor = 0x3c3a40;
  for (const r of TALLY_RECTS) solid(d, (r.x0 + r.x1) / 2, LOWER - 1, (r.z0 + r.z1) / 2, r.x1 - r.x0, 1, r.z1 - r.z0, floor);
  for (const w of boundary(TALLY_RECTS, TALLY_RECTS, [{ axis: 'x', at: -1445, lo: -1255, hi: -1245 }])) {
    const along = w.axis === 'z', m = (w.lo + w.hi) / 2;
    solid(d, along ? m : w.at + w.out * .4, LOWER - 1, along ? w.at + w.out * .4 : m, along ? w.hi - w.lo : .8, 13, along ? .8 : w.hi - w.lo, C.dark);
  }
  for (let x = -1550; x <= -1330; x += 14) {
    glow(d, x, LOWER + 9, -1287.6, 5, .3, .12, x % 28 ? C.cyan : C.crimson, 1.6);
    glow(d, x + 7, LOWER + .05, -1280, 3, .02, .3, C.warm, .8);
  }
  for (let x = -1548; x <= -1356; x += 24) if (Math.abs(x + 1500) > 9 && Math.abs(x + 1450) > 12 && Math.abs(x + 1540) > 6) {
    solid(d, x, LOWER, -1286, 5, 2.6, 2.2, 0x5a4a44); add(d, x, LOWER + 2.6, -1285.2, 5.6, .2, 3.4, C.deep);
    glow(d, x, LOWER + 1.6, -1284.86, 3.6, .7, .1, C.warm, .9);
  }
  for (let z = -1266; z <= -1160; z += 16) glow(d, -1505.6, LOWER + 3, z, .12, 4, .4, C.violet, 1.3);
  add(d, -1500, LOWER + 9.5, -1211, 1, 1, 120, 0x6a5a48); add(d, -1440, LOWER + 10, -1273, 230, 1.1, 1.1, 0x6a5a48);
}
// ---------------- deck slabs, undersides and pillars
for (const r of DECK_RECTS) solid('deck', (r.x0 + r.x1) / 2, DECK - 2, (r.z0 + r.z1) / 2, r.x1 - r.x0, 2, r.z1 - r.z0, C.deck, { far: true, slab: true });
for (const p of METRO_PLACES) {
  add('deck', p.cx, DECK - 14, p.cz, 46, 12, 46, C.dark, { far: true });
  parts.push({ d: 'deck', shape: 'cyl', x: p.cx, y: -900, z: p.cz, r: 16, h: 1066, c: C.hull, far: true });
  for (let y = 120; y > -860; y -= 110) add('deck', p.cx, y, p.cz, 38, 4, 38, C.dark, { far: true });
}
for (const x of [-1600, -1450, -1300]) add('deck', x, DECK - 6, -1284, 3, 4, 3, C.dark);
// deck edge rails: every edge of the new deck that does not meet more deck, the Court or a pad
for (const e of boundary(DECK_RECTS, [...DECK_RECTS, COURT_DECK, ...COURT_PADS.map(p => sq(p, 16))], [{ axis: 'x', at: -1330, lo: -1255, hi: -1245 }, { axis: 'z', at: -960, lo: -1374, hi: -1362 }])) {
  const along = e.axis === 'z', m = (e.lo + e.hi) / 2, x = along ? m : e.at - e.out * .15, z = along ? e.at - e.out * .15 : m, L = e.hi - e.lo;
  solid('deck', x, DECK, z, along ? L : .3, 1.1, along ? .3 : L, C.slate, { rail: true });
  glow('deck', x, DECK + 1.1, z, along ? L : .34, .08, along ? .34 : L, C.violet, 1.1);
}
// elevated walks, terraces, station platforms and roof decks
const raised = [
  { rects: UPPER_RECTS, y: UPPER, d: 'legation' },
  ...STATIONS.map(s => ({ rects: [s.platform], y: TRANSIT, d: placeOf(s.stop[0], s.stop[1]), station: s })),
];
for (const g of raised) {
  for (const r of g.rects) {
    const d = g.station ? g.d : placeOf((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2);
    solid(d, (r.x0 + r.x1) / 2, g.y - .5, (r.z0 + r.z1) / 2, r.x1 - r.x0, .5, r.z1 - r.z0, g.station ? C.slate : C.pave, { far: true, slab: true });
    glow(d, (r.x0 + r.x1) / 2, g.y - .62, (r.z0 + r.z1) / 2, Math.max(.2, r.x1 - r.x0 - 1), .08, Math.max(.2, r.z1 - r.z0 - 1), C.cyan, .7);
  }
  // the platform's edge facing the track stays open
  const open = g.station ? [edgeToward(g.station.platform, g.station.stop)] : [];
  for (const e of boundary(g.rects, g.rects, open)) {
    const along = e.axis === 'z', m = (e.lo + e.hi) / 2, x = along ? m : e.at - e.out * .12, z = along ? e.at - e.out * .12 : m, L = e.hi - e.lo;
    const d = g.station ? g.d : placeOf(x, z);
    solid(d, x, g.y, z, along ? L : .24, 1.1, along ? .24 : L, C.brass, { rail: true });
  }
}
function edgeToward(r, [sx, sz]) {
  if (sx >= r.x1) return { axis: 'x', at: r.x1, lo: r.z0, hi: r.z1 };
  if (sx <= r.x0) return { axis: 'x', at: r.x0, lo: r.z0, hi: r.z1 };
  return sz >= r.z1 ? { axis: 'z', at: r.z1, lo: r.x0, hi: r.x1 } : { axis: 'z', at: r.z0, lo: r.x0, hi: r.x1 };
}
for (const roof of ROOFS) {
  const r = roof.rect, d = placeOf((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2);
  for (const e of boundary([r], [r])) {
    const along = e.axis === 'z', m = (e.lo + e.hi) / 2;
    solid(d, along ? m : e.at - e.out * .15, roof.y, along ? e.at - e.out * .15 : m, along ? e.hi - e.lo : .3, 1.2, along ? .3 : e.hi - e.lo, C.brass, { rail: true, far: true });
  }
}
// lift shafts: a lit frame at the foot, and a spine up (or down) to the head, beside the walking line
export const LIFT_POSTS = [];
for (const l of LIFTS) {
  const [fx, fy, fz] = l.foot, [hx, hy] = l.head, d = placeOf(fx, fz), bx = fx + (hx < fx - 1 ? 1.9 : hx > fx + 1 ? -1.9 : 1.9);
  const low = Math.min(fy, hy), high = Math.max(fy, hy) + 3.4;
  solid(d, bx, low, fz, .9, high - low, .9, C.slate);
  glow(d, bx, low + 1, fz + .47, .25, high - low - 2, .05, C.cyan, 1.2);
  for (const y of [fy, hy]) glow(d, fx, y + .03, fz, 2.6, .03, 2.6, C.cyan, 1);
  LIFT_POSTS.push([bx, fz]);
}
// tram guideway beam and supports
export const PYLONS = [];
for (const l of loopLegs) {
  const along = l.a[1] === l.b[1], x = (l.a[0] + l.b[0]) / 2, z = (l.a[1] + l.b[1]) / 2;
  solid('deck', x, TRANSIT - 1.3, z, along ? l.len + 1 : 1.4, .7, along ? 1.4 : l.len + 1, C.slate, { far: true, guideway: true });
  glow('deck', x, TRANSIT - 1.4, z, along ? l.len : .3, .08, along ? .3 : l.len, C.violet, 1.4, { far: true });
}
for (let s = 0; s < TRAM_LENGTH; s += 44) {
  for (const off of [0, 8, -8, 16, -16]) {
    const p = tramPoint(s + off), blocked = STREETS.some(r => inRect(r, p.x, p.z, 1.2)) || !deckAt(p.x, p.z) ||
      parts.some(q => q.solid && !q.slab && !q.guideway && !q.rail && q.y < TRANSIT && q.y + q.h > DECK + .3 && Math.abs(q.x - p.x) < q.w / 2 + 1.5 && Math.abs(q.z - p.z) < q.dz / 2 + 1.5) ||
      Object.values(PADS).flat().concat(COURT_PADS).some(q => Math.hypot(q.x - p.x, q.z - p.z) < 19);
    if (blocked) continue;
    solid('deck', p.x, DECK, p.z, 1.1, TRANSIT - 1.3 - DECK, 1.1, C.dark, { far: true, pylon: true });
    PYLONS.push([p.x, p.z]); break;
  }
}
// ---------------- dressing from the asset library
// the two tall residences are capped with the kit's crown, and private skybridges join them to their neighbours
for (const [x, z, top] of [[-1490, -1164, 52], [-1400, -1164, 44]]) {
  solid('legation', x, DECK + top, z, 17, 10, 17, C.slate, { slot: 'tower-crown', far: true });
  add('legation', x, DECK + top + 10, z, 6, 3, 6, C.brass, { slot: 'tower-crown', far: true });
  anchor('legation', 'tower-crown', x, DECK + top, z);
}
for (const [x0, x1, y] of [[-1477, -1417, DECK + 28], [-1533, -1503, DECK + 18]]) {
  const n = Math.ceil((x1 - x0) / 8), z = -1165;
  hidden('legation', (x0 + x1) / 2, y - .62, z, x1 - x0, 1.77, 2.4, { far: true });
  for (let i = 0; i < n; i++) {
    const x = x0 + 4 + i * 8;
    anchor('legation', 'skywalk-span', x, y, z);
    const w = Math.min(8, x1 - (x - 4));
    add('legation', x - 4 + w / 2, y - .5, z, w, .5, 2.4, C.pale, { slot: 'skywalk-span', far: true });
    for (const e of [-1.1, 1.1]) glow('legation', x - 4 + w / 2, y + .9, z + e, w, .12, .12, C.violet, 1.6, { slot: 'skywalk-span', far: true });
  }
}
// facade bays each side of every shop door
for (const s of SHOPS) {
  const n = s.row === 'n', z = (n ? -1126 : -1114) + (n ? .5 : -.5), id = s.food ? 'facade-bay-shop' : 'facade-bay';
  for (const e of [-5.9, 5.9]) {
    const x = s.x + e;
    solid('legation', x, DECK, z + (n ? .17 : -.17), 3.4, 6.68, 1.35, C.hull, { slot: id });
    for (const y of [1.6, 4.4]) glow('legation', x, DECK + y, z + (n ? .86 : -.86), 2.2, 1.3, .04, C.warm, .7, { slot: id });
    anchor('legation', id, x, DECK, z, n ? 0 : Math.PI);
  }
}
// kiosk booths behind the two open-air counters
for (const [d, x, z] of [['concord', -1626, -1395], ['tacet', -1776, -1025.4]]) {
  solid(d, x, DECK, z, 5.4, 3.74, 1.27, C.hull, { slot: 'storefront-provisions' });
  glow(d, x, DECK + 2.9, z + .66, 4.4, .3, .04, C.warm, 1.1, { slot: 'storefront-provisions' });
  anchor(d, 'storefront-provisions', x, DECK, z);
}
// a keeper behind each counter
for (const [d, x, z, ry] of [['legation', -1489, -1140.3, 0], ['legation', -1462, -1140.3, 0], ['legation', -1490, -1099.7, Math.PI],
  ['concord', -1626, -1393.4, 0], ['tacet', -1776, -1023.3, 0]]) {
  add(d, x, DECK, z, .45, 1.35, .28, C.deep, { slot: 'market-vendor' }); add(d, x, DECK + 1.36, z, .3, .34, .3, 0xb98562, { slot: 'market-vendor' });
  anchor(d, 'market-vendor', x, DECK, z, ry);
}
// room for a piece standing on the deck: on solid ground, off the streets and pads, touching nothing
const near2 = (x, z, list, r) => list.some(([px, pz]) => Math.hypot(px - x, pz - z) < r);
const keepClear = () => [...LIFTS.flatMap(l => [l.foot, l.head].filter(q => q[1] === DECK).map(q => [q[0], q[2]])), ...COUNTERS.map(c => [c.at[0], c.at[2]])];
function roomFor(x, z, w, dz, margin = .7) {
  const rx = w / 2 + margin, rz = dz / 2 + margin;
  return [[-rx, -rz], [rx, -rz], [-rx, rz], [rx, rz]].every(([a, b]) => deckAt(x + a, z + b)) &&
    !STREETS.some(r => x + rx > r.x0 && x - rx < r.x1 && z + rz > r.z0 && z - rz < r.z1) &&
    !Object.values(PADS).flat().concat(COURT_PADS).some(p => Math.hypot(p.x - x, p.z - z) < 19) &&
    !near2(x, z, keepClear(), Math.max(rx, rz) + 2) &&
    !parts.some(q => q.solid && !q.slab && q.y < DECK + 4 && q.y + q.h > DECK + .05 && Math.abs(q.x - x) < q.w / 2 + rx && Math.abs(q.z - z) < q.dz / 2 + rz);
}
function tree(x, z) {
  if (!roomFor(x, z, 2.4, 2.3)) return;
  const d = placeOf(x, z);
  solid(d, x, DECK, z, 2.3, .7, 2.2, C.dark, { slot: 'street-tree' });
  hidden(d, x, DECK + .7, z, .5, 2.6, .5);
  add(d, x, DECK + .7, z, .3, 2.2, .3, 0x6a4a3a, { slot: 'street-tree' }); add(d, x, DECK + 2.6, z, 2.1, 1.9, 2.1, C.green, { slot: 'street-tree' });
  anchor(d, 'street-tree', x, DECK, z);
}
// along the ceremonial avenue, down both sidewalks of Envoy Avenue, between the villas and by the temple road
for (let x = -1592; x <= -1500; x += 16) for (const e of [-15.5, 15.5]) tree(x, -1440 + e);
for (let z = -1540; z <= -980; z += 22) for (const x of [-1616, -1584]) tree(x, z);
for (let x = -1494; x <= -1380; x += 18) { tree(x, -1070); tree(x, -1180); }
for (let z = -1260; z <= -1180; z += 16) for (const e of [-20, 20]) tree(-1760 + e, z);
for (let x = -1590; x <= -1340; x += 30) { tree(x, -1300); tree(x, -1262); }
// trees in the rooftop garden's planters
for (const [x, z] of [[-1566, -1176], [-1540, -1176], [-1566, -1156], [-1540, -1156]]) {
  add('legation', x, ROOFS[1].y + 2, z, 2.1, 1.9, 2.1, C.green, { slot: 'street-tree' });
  anchor('legation', 'street-tree', x, ROOFS[1].y + 1.3, z);
}
// a shelter on the sidewalk by each tram lift
for (const st of STATIONS) {
  const [lx, lz] = st.lift;
  const spot = [[0, 9], [0, -9], [9, 0], [-9, 0], [6, 12], [-6, -12], [12, 6], [-12, -6], [0, 16], [0, -16]].map(([a, b]) => [lx + a, lz + b]).find(([x, z]) => roomFor(x, z, 6.4, 2.6));
  if (!spot) continue;
  const [x, z] = spot, d = placeOf(x, z);
  solid(d, x, DECK, z - 1, 6.4, 2.6, .25, C.hull, { slot: 'transit-stop' }); add(d, x, DECK + 2.6, z, 6.4, .2, 2.6, C.violet, { slot: 'transit-stop' });
  for (const e of [-3.1, 3.1]) solid(d, x + e, DECK, z + 1.1, .18, 2.6, .18, C.dark, { slot: 'transit-stop' });
  solid(d, x, DECK, z - .55, 4.4, .5, .6, C.pale, { slot: 'transit-stop' });
  anchor(d, 'transit-stop', x, DECK, z);
}
// ---------------- metropolis kit: tram pavilions, sidewalk amenity islands, arcades and corner shelters
for (const st of STATIONS) {
  const p = st.platform, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, alongX = p.x1 - p.x0 > p.z1 - p.z0, d = placeOf(st.stop[0], st.stop[1]);
  const ry = alongX ? (st.stop[1] > cz ? 0 : Math.PI) : (st.stop[0] > cx ? Math.PI / 2 : -Math.PI / 2);
  anchor(d, 'metro-transit-platform', cx, TRANSIT, cz, ry);
  // its three back posts, on the side away from the track
  for (const e of [-5.63, 0, 5.63]) hidden(d, cx - Math.sin(ry) * 2.05 + Math.cos(ry) * e, TRANSIT, cz - Math.cos(ry) * 2.05 - Math.sin(ry) * e, .42, 3.8, .42);
}
{
  const slot = 'metro-sidewalk-service'; let count = 0;
  for (const [z, ry] of [[-1201.5, 0], [-1182.5, Math.PI], [-1057.5, 0], [-1038.5, Math.PI], [-1521.5, 0], [-1502.5, Math.PI], [-1377.5, 0], [-1358.5, Math.PI], [-1295, 0], [-1265, Math.PI]]) {
    let here = 0;
    for (let x = -1570; x <= -1300 && here < 2 && count < 14; x += 23) {
      if (!roomFor(x, z, 4.4, 1.7, .2)) continue;
      const d = placeOf(x, z), side = Math.cos(ry);
      solid(d, x - .2 * side, DECK, z - .32 * side, 4.3, .55, .7, C.pale, { slot });
      anchor(d, slot, x, DECK, z, ry); here++; count++; x += 46;
    }
  }
}
// two arcades and a corner shelter for each district, spread apart, rows nearest its middle first
{
  const put = [];
  const spots = (d, want, w, dz, gap, place) => {
    let count = 0;
    for (let n = 0; n < 70 && count < want; n++) for (let x = -1908; x <= -1296 && count < want; x += 4) {
      const z = -1280 + (d === 'concord' ? -1 : 1) * (40 + n * 4);
      if (placeOf(x, z) !== d || near2(x, z, put, gap) || !roomFor(x, z, w, dz, .2)) continue;
      place(x, z); put.push([x, z]); count++;
    }
  };
  for (const d of ['concord', 'tacet', 'legation']) {
    spots(d, 2, 3.9, 12.2, 60, (x, z) => {
      const slot = 'metro-civic-colonnade', ry = STREETS.some(r => inRect(r, x + 9, z)) ? Math.PI / 2 : -Math.PI / 2, out = Math.sin(ry);
      for (const e of [-5.5, 0, 5.5]) solid(d, x - 1.48 * out, DECK, z + e, .55, 4.85, .65, C.pale, { slot });
      add(d, x, DECK + 4.85, z, 3.6, .9, 12, C.slate, { slot });
      anchor(d, slot, x, DECK, z, ry);
    });
    spots(d, 1, 8.2, 8.2, 45, (x, z) => {
      const slot = 'metro-corner-storefront';
      solid(d, x - 3.85, DECK, z, .3, 5, 8, C.hull, { slot }); solid(d, x, DECK, z - 3.85, 8, 5, .3, C.hull, { slot });
      add(d, x, DECK + 4.22, z, 8, .78, 8, C.slate, { slot });
      anchor(d, slot, x, DECK, z);
    });
  }
}
// lamps along the upper walks, just inside the rails
for (const [ax, az, bx, bz] of [[-1545, -1488, -1545, -1390], [-1535, -1380, -1488, -1380], [-1475, -1370, -1475, -1236], [-1440, -1212, -1440, -1100]]) {
  const len = Math.hypot(bx - ax, bz - az);
  for (let t = 4; t < len; t += 22) {
    const x = ax + (bx - ax) * t / len + (ax === bx ? 2.55 : 0), z = az + (bz - az) * t / len + (ax === bx ? 0 : 2.55);
    solid(placeOf(x, z), x, UPPER, z, .2, 2.5, .2, C.dark, { slot: 'deck-lamp' }); glow(placeOf(x, z), x, UPPER + 2.3, z, .34, .2, .34, C.cyan, 2, { slot: 'deck-lamp' });
    anchor(placeOf(x, z), 'deck-lamp', x, UPPER, z);
  }
}
// freight along the Tally Walk, and its two end doors
for (const x of [-1535, -1528, -1481, -1413, -1406, -1372, -1340]) {
  solid('lower', x, LOWER, -1273.1, 1.21, .82, .82, 0x6a5a48, { slot: 'cargo-crate' });
  anchor('lower', 'cargo-crate', x, LOWER, -1273.1);
}
for (const [x, ry] of [[-1559.7, Math.PI / 2], [-1320.3, -Math.PI / 2]]) {
  add('lower', x, LOWER, -1280, .45, 3.1, 3.6, C.slate, { slot: 'bulkhead-door' });
  glow('lower', x, LOWER + 3.2, -1280, .5, .18, 3, C.warm, 1.4, { slot: 'bulkhead-door' });
  anchor('lower', 'bulkhead-door', x, LOWER, -1280, ry);
}
// skyway supports, only where the road is high enough to walk under and nothing is in the way
{
  const pts = METRO_ROADS[0].points; let next = 20, run = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (; next < run + len; next += 34) {
      const t = (next - run) / len, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
      const blocked = y - DECK < 5 || STREETS.some(r => inRect(r, x, z, 1.4)) || !deckAt(x, z) ||
        parts.some(q => q.solid && !q.slab && q.y < y && q.y + q.h > DECK + .3 && Math.abs(q.x - x) < q.w / 2 + 1.5 && Math.abs(q.z - z) < q.dz / 2 + 1.5);
      if (!blocked) solid('deck', x, DECK, z, 1.4, y - .6 - DECK, 1.4, C.dark, { far: true, pylon: true });
    }
    run += len;
  }
}
// landing pads
for (const [d, list] of Object.entries(PADS)) for (const p of list) {
  add(d, p.x, DECK + .06, p.z, 26, .02, 26, 0x2a2c36);
  for (const e of [-13, 13]) { glow(d, p.x + e, DECK + .08, p.z, .4, .04, 26, C.cyan, 1.2); glow(d, p.x, DECK + .08, p.z + e, 26, .04, .4, C.cyan, 1.2); }
  glow(d, p.x, DECK + .09, p.z, 6, .02, .5, C.white, 1); glow(d, p.x, DECK + .09, p.z, .5, .02, 6, C.white, 1);
}

// Edges of `of` that no rectangle in `within` continues past, less the `open` intervals.
// Returns {axis: the coordinate that is fixed, at, lo, hi, out: +1 or -1, the outward direction}.
function boundary(of, within, open = []) {
  const out = [], done = [];
  for (const r of of) for (const [axis, at, dir, lo, hi] of [['x', r.x0, -1, r.z0, r.z1], ['x', r.x1, 1, r.z0, r.z1], ['z', r.z0, -1, r.x0, r.x1], ['z', r.z1, 1, r.x0, r.x1]]) {
    let segs = [[lo, hi]];
    const cut = (a, b) => { segs = segs.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, Math.min(q, a)], [Math.max(p, b), q]].filter(([u, v]) => v - u > .05)); };
    const probe = at + dir * .01;
    for (const o of within) if (axis === 'x' ? probe > o.x0 && probe < o.x1 : probe > o.z0 && probe < o.z1) cut(axis === 'x' ? o.z0 : o.x0, axis === 'x' ? o.z1 : o.x1);
    for (const o of open) if (o.axis === axis && Math.abs(o.at - at) < .05) cut(o.lo, o.hi);
    for (const o of done) if (o.axis === axis && o.dir === dir && Math.abs(o.at - at) < .05) cut(o.lo, o.hi);
    done.push({ axis, at, dir, lo, hi });
    for (const [a, b] of segs) out.push({ axis, at, lo: a, hi: b, out: dir });
  }
  return out;
}

// ------------------------------------------------------------ collision
export const boxOf = p => ({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y, y1: p.y + p.h, z0: p.z - p.dz / 2, z1: p.z + p.dz / 2 });
export const BOXES = parts.filter(p => p.solid).map(p => Object.assign(boxOf(p), { d: p.d }));
// Doors that only open for someone who has heard the Hush (G.flags.hush): meditation wing, training court
export const SEALS = [
  { id: 'meditation', name: 'Meditation cells', x0: -1793, x1: -1791, y0: DECK, y1: DECK + 5, z0: -1125, z1: -1119 },
  { id: 'training', name: 'Training court', x0: -1764, x1: -1756, y0: DECK, y1: DECK + 6, z0: -1096, z1: -1094 },
];
const CELL = 16, hash = new Map();
for (const b of BOXES) for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++) {
  const k = i + ',' + j; if (!hash.has(k)) hash.set(k, []); hash.get(k).push(b);
}
export function boxesNear(x, z, r, out = []) {
  const seen = new Set();
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++)
    for (const b of hash.get(i + ',' + j) || []) if (!seen.has(b) && b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) { seen.add(b); out.push(b); }
  return out;
}
// Nothing solid within `r` of (x,z) for someone standing at height y
export function standable(x, z, y, r = .5, h = 1.8) {
  return !boxesNear(x, z, r).some(b => b.y0 < y + h && b.y1 > y + .55);
}
// Ground under a vehicle: the deck or the Tally floor (the elevated road and ramp are surface-network.js's own). Pads stay clear.
export function metroGround(x, z, ceiling = Infinity) {
  if (x < BLOCK.x0 || x > BLOCK.x1 || z < BLOCK.z0 || z > BLOCK.z1) return -Infinity;
  if (Object.values(PADS).flat().concat(COURT_PADS).some(p => Math.hypot(p.x - x, p.z - z) < 16)) return -Infinity;
  if (ceiling >= DECK && (deckAt(x, z) || inRect(COURT_DECK, x, z))) return DECK;
  if (ceiling >= LOWER && TALLY_RECTS.some(r => inRect(r, x, z))) return LOWER;
  return -Infinity;
}

// ------------------------------------------------------------ walk surfaces and routes
export const SURFACES = [
  { id: 'deck', y: DECK, rects: [...DECK_RECTS, COURT_DECK, ...COURT_PADS.map(p => sq(p, 16))] },
  { id: 'upper', y: UPPER, rects: UPPER_RECTS },
  { id: 'lower', y: LOWER, rects: TALLY_RECTS },
  ...STATIONS.map(s => ({ id: 'tram-' + s.id, y: TRANSIT, rects: [s.platform] })),
  ...ROOFS.map(r => ({ id: r.id, y: r.y, rects: [r.rect] })),
];
export function surfaceAt(x, y, z) {
  let best = null, d = 4;
  for (const s of SURFACES) { const k = Math.abs(y - s.y); if (k < d && s.rects.some(r => inRect(r, x, z, 1))) { best = s; d = k; } }
  return best;
}
const STEP = 3;
// `courtBoxes` (the Court's own colliders) come from the running game; without them the Court is treated as open ground
let extra = () => false;
export function setRouteObstacles(fn) { extra = fn || (() => false); clearCache.clear(); }
const clearCache = new Map();
function clearAt(s, x, z) {
  const k = s.id + ':' + Math.round(x * 4) + ':' + Math.round(z * 4);
  let v = clearCache.get(k);
  if (v === undefined) {
    v = s.rects.some(r => inRect(r, x, z)) && standable(x, z, s.y, .5) && !extra(x, z, s.y);
    clearCache.set(k, v);
  }
  return v;
}
function lineClear(s, ax, az, bx, bz) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .75));
  for (let i = 0; i <= n; i++) if (!clearAt(s, ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false;
  return true;
}
// Shortest walk on one surface between two [x,z] points, as points from a to b; null if they are not joined
export function surfacePath(s, a, b) {
  if (lineClear(s, a[0], a[1], b[0], b[1])) return [a, b];
  const key = (i, j) => i + ',' + j, pos = k => k.split(',').map(n => +n * STEP);
  const anchors = p => {
    const out = [], ci = Math.round(p[0] / STEP), cj = Math.round(p[1] / STEP);
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) if (clearAt(s, i * STEP, j * STEP) && lineClear(s, p[0], p[1], i * STEP, j * STEP)) out.push(key(i, j));
    return out;
  };
  const start = anchors(a), goals = new Set(anchors(b));
  if (!start.length || !goals.size) return null;
  // A* with a binary heap
  const heap = [], g = new Map(), prev = new Map();
  const push = (f, k) => { heap.push([f, k]); for (let i = heap.length - 1; i > 0;) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { heap[0] = last; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } }
    return top;
  };
  const h = k => { const [x, z] = pos(k); return Math.hypot(x - b[0], z - b[1]); };
  for (const k of start) { const [x, z] = pos(k); g.set(k, Math.hypot(x - a[0], z - a[1])); prev.set(k, null); push(g.get(k) + h(k), k); }
  const done = new Set();
  let found = null;
  while (heap.length) {
    const [, k] = pop();
    if (done.has(k)) continue; done.add(k);
    if (goals.has(k)) { found = k; break; }
    const [i, j] = k.split(',').map(Number), [x, z] = pos(k);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = key(i + di, j + dj), nx = (i + di) * STEP, nz = (j + dj) * STEP;
      if (done.has(n) || !clearAt(s, nx, nz) || !lineClear(s, x, z, nx, nz)) continue;
      const cost = g.get(k) + Math.hypot(di, dj) * STEP;
      if (cost < (g.get(n) ?? Infinity)) { g.set(n, cost); prev.set(n, k); push(cost + h(n), n); }
    }
  }
  if (!found) return null;
  const pts = [b];
  for (let k = found; k; k = prev.get(k)) pts.push(pos(k));
  pts.push(a); pts.reverse();
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1;) {
    let j = Math.min(pts.length - 1, i + 24);
    while (j > i + 1 && !lineClear(s, pts[i][0], pts[i][1], pts[j][0], pts[j][1])) j--;
    out.push(pts[j]); i = j;
  }
  return out;
}
const surfaceOfLift = l => surfaceAt(l.head[0], l.head[1], l.head[2]);
// A walk inside the quarter from one world point to another, taking public lifts between levels.
// Returns {steps, legs:[{surface, pts}]} or null. Every level connects to the deck by its own lift.
export function metroRoute(from, to) {
  const a = surfaceAt(from.x, from.y, from.z), b = surfaceAt(to.x, to.y, to.z);
  if (!a || !b) return null;
  clearCache.clear(); // the sealed doors may have opened since the last walk was worked out
  const steps = [], legs = [];
  const walk = (s, p, q) => { const pts = surfacePath(s, p, q); if (pts) legs.push({ surface: s.id, pts }); return pts; };
  let at = [from.x, from.z], on = a;
  if (a.id !== b.id && a.id !== 'deck') {
    const l = LIFTS.find(q => surfaceOfLift(q)?.id === a.id && (a.id !== 'upper' || Math.hypot(q.head[0] - from.x, q.head[2] - from.z) === Math.min(...LIFTS.filter(r => r.level === 'upper walk').map(r => Math.hypot(r.head[0] - from.x, r.head[2] - from.z)))))
      || LIFTS.find(q => surfaceOfLift(q)?.id === a.id);
    if (!l || !walk(a, at, [l.head[0], l.head[2]])) return null;
    steps.push(`Take the ${l.name} ${l.head[1] > l.foot[1] ? 'down' : 'up'} to the street.`);
    on = SURFACES[0]; at = [l.foot[0], l.foot[2]];
  }
  if (on.id !== b.id) {
    const options = LIFTS.filter(q => surfaceOfLift(q)?.id === b.id)
      .sort((p, q) => Math.hypot(p.foot[0] - at[0], p.foot[2] - at[1]) + Math.hypot(p.head[0] - to.x, p.head[2] - to.z) - Math.hypot(q.foot[0] - at[0], q.foot[2] - at[1]) - Math.hypot(q.head[0] - to.x, q.head[2] - to.z));
    const l = options[0];
    if (!l || !walk(on, at, [l.foot[0], l.foot[2]])) return null;
    steps.push(`Take the ${l.name} ${l.head[1] > l.foot[1] ? 'up' : 'down'} to the ${l.level}.`);
    on = b; at = [l.head[0], l.head[2]];
  }
  const last = walk(on, at, [to.x, to.z]);
  if (!last) return null;
  const n = Math.round(legs.reduce((s, l) => s + l.pts.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - l.pts[i][0], p[1] - l.pts[i][1]), 0), 0) / 10) * 10;
  steps.push(`Walk about ${Math.max(10, n)} m in all.`);
  return { steps, legs };
}

// ------------------------------------------------------------ places, markers, walk points and people
export const MARKERS = [
  { id: 'metro:assembly', name: 'Assembly of Measures', p: [-1440, DECK, -1452], blurb: 'The circular chamber where the Dominion takes its votes.' },
  { id: 'metro:plaza', name: 'Plaza of the Count', p: [-1545, DECK, -1440], blurb: 'The ceremonial avenue from the Court to the Assembly.' },
  { id: 'metro:temple', name: 'Tacet House great hall', p: [-1760, DECK, -1132], blurb: 'The hall, the sounding bowl and the doors beyond.' },
  { id: 'metro:archive', name: 'Tacet archive', p: [-1716, DECK, -1117], blurb: 'Tuned stones and alloy rods; no written records.' },
  { id: 'metro:meditation', name: 'Tacet meditation cells', p: [-1803, DECK, -1122], blurb: 'Behind a door that opens only for someone who has heard the Hush.' },
  { id: 'metro:training', name: 'Tacet training court', p: [-1760, DECK, -1073], blurb: 'Behind a door that opens only for someone who has heard the Hush.' },
  { id: 'metro:market', name: 'Legation shop street', p: [-1430, DECK, -1120], blurb: 'Walk-in shops, two places to eat and the passage office.' },
  { id: 'metro:motor', name: 'Legation motor court', p: [-1380, DECK, -995], blurb: 'Claim or recall your runabout here.' },
  { id: 'metro:tally', name: 'Tally Walk', p: [-1420, LOWER, -1280], level: 'Lower level', blurb: 'The service street under the boulevard, by lift or by the ramp.' },
  { id: 'metro:walk', name: 'Plaza upper walk', p: [-1475, UPPER, -1350], level: 'Upper walk', blurb: 'Bridges from the plaza over the boulevard to Legation.' },
  { id: 'metro:observation', name: 'Ministry observation deck', p: [-1420, ROOFS[0].y, -1330], level: 'Roof', blurb: 'The whole quarter from the Ministry roof.' },
  { id: 'metro:garden', name: 'Terrace rooftop garden', p: [-1553, ROOFS[1].y, -1151], level: 'Roof', blurb: 'Water and leaves above the Legation streets.' },
  ...STATIONS.map(s => ({ id: 'metro:tram-' + s.id, name: s.name + ' tram stop', p: [(s.platform.x0 + s.platform.x1) / 2, TRANSIT, (s.platform.z0 + s.platform.z1) / 2], level: 'Tram platform', blurb: 'The Concord Line runs a loop of the quarter from here.' })),
];
export const METRO_NPCS = {
  concord: [{ id: 'anwe', x: -1524, z: -1430, yaw: -Math.PI / 2, role: 'registrar' }, { id: 'sarrow', x: -1440, z: -1436, yaw: Math.PI, y: 1, role: 'speaker' }],
  tacet: [{ id: 'ilse', x: -1752, z: -1130, yaw: 0, role: 'keeper' }],
  legation: [{ id: 'quellan', x: -1456, z: -1108, yaw: Math.PI / 2, role: 'envoy' }],
};
export const SPAWNS = { concord: [-1318, -1442], tacet: [-1760, -1000], legation: [-1318, -1100] };
// Walk points for townsfolk: a coarse grid over each district's deck, plus the upper walk and the Tally Walk
export function walkNodes(place) {
  const out = [], free = (x, z, y) => standable(x, z, y, 1.1);
  for (let x = BLOCK.x0 + 10; x < BLOCK.x1; x += 18) for (let z = BLOCK.z0 + 10; z < BLOCK.z1; z += 18)
    if (placeOf(x, z) === place && deckAt(x, z) && deckAt(x + 1, z + 1) && deckAt(x - 1, z - 1) && free(x, z, DECK) &&
      !Object.values(PADS).flat().concat(COURT_PADS).some(p => Math.hypot(p.x - x, p.z - z) < 17)) out.push([x, DECK, z]);
  if (place !== 'tacet') {
    const line = (ax, az, bx, bz, y) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 16)); for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (placeOf(x, z) === place && free(x, z, y)) out.push([x, y, z]); } };
    for (const [ax, az, bx, bz] of [[-1545, -1488, -1545, -1380], [-1545, -1380, -1475, -1380], [-1475, -1380, -1475, -1225], [-1475, -1225, -1440, -1225], [-1440, -1225, -1440, -1100]]) line(ax, az, bx, bz, UPPER);
  }
  if (place === 'legation') { for (let x = -1550; x <= -1330; x += 16) if (standable(x, -1280, LOWER, .8)) out.push([x, LOWER, -1280]); }
  return out;
}
