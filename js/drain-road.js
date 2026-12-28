// The Long Drain Road: the surveyed link from the Footings to Culvert Cross and the Undercroft (docs/GROUND_TRANSPORT.md,
// "Detailed alignment"). The lower city becomes one place you can walk or drive through; both old lifts stay.
// The road strip, rails and collision come from surface-network.js; this file holds the line, everything beside it and the stop at its end.
import { G, Kit, V3, rng, sign } from './core.js';
import { roots, addProvider } from './world.js';
import { populate } from './crowd.js';
import { registerMerchant } from './merchants.js';
import { roadPlan } from './road.js';
import { footingsRoadProposal, FOOTINGS_ROAD_PORTALS } from './footings-road-plan.js';

const FEET = -899, END = -848;
// The survey's own bends. It starts at the Footings' east wall, whose floor it continues, and stops at the turnaround.
export const DRAIN_ROAD = { from: 'footings', to: 'cross', name: 'Long Drain Road', width: 12, under: true, points: [[-980, FEET, 1441], [-955, FEET, 1441], [-806, -888, 1439], [-706, -878, 1438], [-654, -866, 1354], [-654, -857, 1263], [-566, -850.2, 1218.9], [-546, END, 1212.4], [-537, END, 1209.5]] };
export const YARD = { x0: -538, x1: -508, z0: 1192, z1: 1216 };
export const WALKWAY = { x0: -508, x1: -488.9, z0: 1202, z1: 1206 };
export const FEET_FLOOR = { x0: -1259, x1: -979, z0: 1311, z1: 1569 };
export const portal = place => FOOTINGS_ROAD_PORTALS.find(p => p.place === place);
const line = roadPlan(DRAIN_ROAD.points, { halfWidth: 6, maxStep: 4 });
const inside = (r, x, z, m = 0) => x >= r.x0 - m && x <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m;
// Floors a ground vehicle may use down here besides the road strip itself
export function drainSupport(x, z, ceiling = Infinity) {
  if (FEET <= ceiling && inside(FEET_FLOOR, x, z)) return FEET;
  return END <= ceiling && inside(YARD, x, z) ? END : -Infinity;
}
export const DRAIN_BAYS = [
  { home: { pos: [-1000, FEET + .74, 1437], yaw: -Math.PI / 2 }, counter: [-1005, FEET, 1436.6] },
  { home: { pos: [-529, END + .74, 1197], yaw: Math.PI / 2 }, counter: [-522.5, END, 1195] },
];

// ---------------------------------------------------------------- everything beside the strip
const pieces = [], SOD = 0xffa63a, SICK = 0x9dff5a, TEAL = 0x3fd0c8, IRON = 0x3a352f, RUST = 0x66361f, CONC = 0x4a4640, DARK = 0x1c1917;
const solid = (x, y0, y1, z, w, d, c) => pieces.push({ x, y: (y0 + y1) / 2, z, w, h: y1 - y0, d, c, solid: true });
const deco = (x, y0, y1, z, w, d, c, glow, o = {}) => pieces.push({ x, y: (y0 + y1) / 2, z, w, h: y1 - y0, d, c, glow, ...o });
{
  const r = rng(77321);
  // piers where the survey cleared them; the last few give way to the yard's own footings
  for (const s of footingsRoadProposal().supports) if (s.x1 < -560) solid((s.x0 + s.x1) / 2, s.y0, s.y1 - .35, (s.z0 + s.z1) / 2, 2, 2, CONC);
  // the yard: a deck on four legs, railed, open to the road on the west and to the culvert on the east
  const Y = YARD, cx = (Y.x0 + Y.x1) / 2, cz = (Y.z0 + Y.z1) / 2;
  solid(cx, END - .6, END, cz, Y.x1 - Y.x0, Y.z1 - Y.z0, 0x454039);
  for (const x of [Y.x0 + 4, Y.x1 - 4]) for (const z of [Y.z0 + 3, Y.z1 - 3]) solid(x, -900, END - .6, z, 2.4, 2.4, CONC);
  for (const z of [Y.z0 + .15, Y.z1 - .15]) solid(cx, END, END + 1.15, z, Y.x1 - Y.x0, .3, RUST);
  solid(Y.x1 - .15, END, END + 1.15, (Y.z0 + WALKWAY.z0) / 2, .3, WALKWAY.z0 - Y.z0, RUST); solid(Y.x1 - .15, END, END + 1.15, (Y.z1 + WALKWAY.z1) / 2, .3, Y.z1 - WALKWAY.z1, RUST);
  solid(Y.x0 + .15, END, END + 1.15, (Y.z0 + 1202.6) / 2, .3, 1202.6 - Y.z0, RUST);
  // the foot link into the culvert
  const wx = (WALKWAY.x0 + WALKWAY.x1) / 2, wl = WALKWAY.x1 - WALKWAY.x0;
  solid(wx, END - .4, END, 1204, wl, 4, IRON); for (const z of [1202.1, 1205.9]) solid(wx, END, END + 1.1, z, wl, .2, RUST);
  for (let x = WALKWAY.x0 + 2; x < WALKWAY.x1; x += 4) deco(x, END + .005, END + .03, 1204, .3, 2.6, TEAL, .8);
  // the stop: a tea counter, a bench, stacked freight and a lamp mast you can see from the Footings gate
  solid(-513, END, END + 1.1, 1211, 1.2, 5, 0x5a4634); deco(-513, END + 1.1, END + 1.18, 1211, 1.6, 5.4, 0x8a6a48);
  for (const z of [1208.4, 1213.6]) solid(-511, END, END + 2.9, z, .2, .2, IRON); deco(-512, END + 2.9, END + 3.05, 1211, 4.4, 6.4, 0x6a2e24); deco(-514.1, END + 2.55, END + 2.85, 1211, .1, 4.6, SOD, 1.5);
  for (let k = 0; k < 5; k++) deco(-513, END + 1.18, END + 1.36 + r() * .2, 1209.2 + k * .9, .34, .34, [SOD, TEAL, 0xc9b896][k % 3], k % 2 ? .6 : 0);
  solid(-520, END, END + .45, 1214.4, 5, .8, 0x4a3a2a);
  for (const [x, z, s] of [[-535, 1194.4, 1.8], [-533, 1194.2, 1.3], [-534.6, 1194.4, 1.1]]) solid(x, END + (s === 1.1 ? 1.8 : 0), END + (s === 1.1 ? 1.8 : 0) + s, z, s, s, s === 1.3 ? 0x505c60 : 0x745844);
  solid(-509.4, END, END + 11, 1193.6, .35, .35, IRON); for (let h = 3; h < 11; h += 2) deco(-509.4, END + h, END + h + .3, 1193.6, 1.1, 1.1, h % 4 === 1 ? SOD : SICK, 1.6);
  // along the road: lamps on the rail, cables, and lean-tos hung on the outside of the parapet
  let next = 14, side = 1;
  for (const [i, row] of line.rows.entries()) {
    const b = line.rows[Math.min(i + 1, line.rows.length - 1)], a = line.rows[Math.max(0, i - 1)], dx = b.center[0] - a.center[0], dz = b.center[2] - a.center[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, [x, y, z] = row.center;
    if (i % 2 === 0) deco(x, y + .02, y + .05, z, .5, .5, SICK, .7);
    if (row.distance < next) continue; next += 26; side = -side;
    const out = 6.35 * side, px = x + nx * out, pz = z + nz * out;
    deco(px, y, y + 4.6, pz, .16, .16, IRON); deco(px - nx * side * .9, y + 4.4, y + 4.6, pz - nz * side * .9, .7 + Math.abs(nx) * 1.4, .7 + Math.abs(nz) * 1.4, DARK); deco(px - nx * side * 1.3, y + 4.2, y + 4.4, pz - nz * side * 1.3, .8, .8, SOD, 1.7);
    if (row.distance > 60 && row.distance < 560 && r() < .62) { // someone lives here
      const qx = x - nx * side * 8.6, qz = z - nz * side * 8.6, c = [0x65544a, 0x505c60, 0x745844, 0x4c5e55][Math.floor(r() * 4)], ry = Math.atan2(dx, dz);
      deco(qx, y - 1.4, y + 2.2, qz, 3.6, 7, c, 0, { ry, home: true }); deco(qx, y + 2.2, y + 2.4, qz, 4.4, 7.6, RUST, 0, { ry }); deco(qx + nx * side * 1.84, y + .3, y + 1.4, qz + nz * side * 1.84, .1, 3, r() < .5 ? SOD : TEAL, .9, { ry }); deco(qx, y - 6, y - 1.4, qz, .5, .5, IRON);
    }
  }
}
const box = p => ({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - p.h / 2, y1: p.y + p.h / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 });
export const drainBoxes = pieces.filter(p => p.solid).map(box);
export const drainHomes = pieces.filter(p => p.home).map(p => { const s = Math.max(p.w, p.d) / 2; return { x0: p.x - s, x1: p.x + s, y0: p.y - p.h / 2, y1: p.y + p.h / 2, z0: p.z - s, z1: p.z + s }; });

// ---------------------------------------------------------------- the place: a name, a floor for the fall rescue, people and a counter
const SHOP = 's_drain_lamp', COUNTER = [-515.5, END, 1211];
registerMerchant({ id: SHOP, who: SHOP, name: 'The Halfway Lamp', spec: 'salvage', place: 'drain-road', faction: 'syndicate', mul: 1.02, purse: 700, buys: ['material', 'component', 'valuable', 'food', 'drink'], stock: [['culvert_tea', 8], ['steam_bun', 6], ['medkit', 2], ['cool_gel', 4], ['repair_kit', 2]], services: [], keeper: 'Oss Undrey', stall: true, spot: COUNTER });
const onRoad = (p, m = 9) => p.x > -979 && p.x < -506 && line.rows.some(r => Math.abs(p.x - r.center[0]) < m && Math.abs(p.z - r.center[2]) < m && p.y > r.center[1] - 3 && p.y < r.center[1] + 9);
export function buildDrainRoad() {
  const nodes = [], step = roadPlan(DRAIN_ROAD.points, { halfWidth: 4.4, maxStep: 5 });
  for (const s of ['left', 'right']) for (const r of step.rows) if (r.center[0] > -974) nodes.push(r[s]);
  for (const x of [-532, -524, -517]) for (const z of [1198, 1205]) nodes.push([x, END, z]);
  for (const x of [-511, -504, -497, -491]) nodes.push([x, END, 1204]);
  const links = nodes.map(() => []);
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j], d = Math.hypot(a[0] - b[0], a[2] - b[2]); if (d > .5 && d < 9.4 && Math.abs(a[1] - b[1]) < .72) { links[i].push(j); links[j].push(i); } }
  const lamps = []; line.rows.forEach((r, i) => { if (i % 14 === 6 && lamps.length < 12) lamps.push([r.center[0], r.center[1] + 4, r.center[2], SOD]); }); lamps.push([-512, END + 3, 1211, SOD], [-522, END + 5, 1198, SICK]);
  const pl = { id: 'drain-road', name: 'Long Drain Road', blurb: 'The road out of the Footings, up past the drains to Culvert Cross and the Undercroft.', zone: 'city', floor: true, noTaxi: true, home: 'sump', x: -654, y: -862, z: 1310, pos: V3(-654, -862, 1310), ext: 340,
    contains: p => onRoad(p) || p.y > END - 3 && p.y < END + 9 && inside(YARD, p.x, p.z, .5), seed: 5201, folk: 9, nodes, links, boxes: drainBoxes, pads: [], npcs: [], lamps, parked: [], spots: { spawn: { x: -524, y: END, z: 1205 } } };
  populate(pl); const k = pl.people[0]; if (k) Object.assign(k, { x: -511.8, y: END, z: 1211, stationary: [-511.8, END, 1211], merchant: SHOP, name: 'Oss Undrey', job: 'shopkeeper', yaw: -Math.PI / 2, wait: 0 });
  return pl;
}

// ---------------------------------------------------------------- mesh, collision, handle
let clear = null, mesh = null, handle = null;
export function ensureDrainRoad() { clear ||= addProvider('city', (x, z, r, out) => { if (x + r < -985 || x - r > -486 || z + r < 1190 || z - r > 1450) return; for (const b of drainBoxes) if (b.x0 < x + r && b.x1 > x - r && b.z0 < z + r && b.z1 > z - r) out.push(b); }); }
function drop() { if (!mesh) return; mesh.removeFromParent(); mesh.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); mesh = null; }
export function updateDrainRoad(eye) {
  ensureDrainRoad();
  const near = eye.y < -640 && Math.hypot(Math.max(0, -985 - eye.x, eye.x + 486), Math.max(0, 1190 - eye.z, eye.z - 1450)) < 260;
  if (!near) { drop(); if (handle) { handle.remove(); handle = null; } return; }
  if (!handle && G.api?.interact) handle = G.api.interact({ zone: 'city', footOnly: true, pos: V3(...COUNTER), r: 3, label: 'Browse The Halfway Lamp', f: () => G.api.shop(SHOP) });
  if (mesh) return;
  const k = new Kit(); for (const p of pieces) k.box(p.x, p.y, p.z, p.w, p.h, p.d, p.c, { flat: true, glow: p.glow || undefined, ry: p.ry });
  mesh = k.build({ compact: true, cast: false });
  if (typeof document !== 'undefined') for (const [text, x, y, z, ry, w] of [['LONG DRAIN ROAD', -982.2, FEET + 6.4, 1441, -Math.PI / 2, 9], ['THE FOOTINGS', -977.8, FEET + 6.4, 1441, Math.PI / 2, 9], ['CULVERT CROSS', -508.4, END + 2.6, 1204, -Math.PI / 2, 3.6]]) { const m = sign(text, w, '#ffd9a0'); m.position.set(x, y, z); m.rotation.y = ry; mesh.add(m); }
  roots.city.add(mesh);
}
export function releaseDrainRoad() { drop(); handle?.remove(); handle = null; clear?.(); clear = null; }
export const drainStats = () => ({ mesh: !!mesh, boxes: drainBoxes.length });

// ---------------------------------------------------------------- directions between the lower districts, on foot or at the wheel
const at = (q, me) => { const p = { x: q.x, z: q.z, y: (q.y ?? FEET) - (me ? 1.1 : 0) }; return inside(FEET_FLOOR, p.x, p.z) && p.y < FEET + 14 ? 'feet' : onRoad(p) || p.y < END + 8 && p.y > END - 4 && inside(YARD, p.x, p.z, 1) ? 'road' : p.y > END - 4 && p.y < END + 6 && inside({ x0: -580, x1: -400, z0: 1172, z1: 1345 }, p.x, p.z) ? 'cross' : null; };
export function drainDirections(me, q) {
  if (me.indoors || q.x == null || (G.mode !== 'foot' && G.mode !== 'drive')) return null;
  const a = at(me, true), b = at(q, false) || (q.id === 'cross' ? 'cross' : q.id === 'footings' ? 'feet' : null);
  if (!a || !b || a === b && a !== 'road') return null;
  const pts = line.rows.map(r => [r.center[0], r.center[2]]), nearest = p => pts.reduce((k, c, i) => Math.hypot(c[0] - p.x, c[1] - p.z) < Math.hypot(pts[k][0] - p.x, pts[k][1] - p.z) ? i : k, 0);
  const i = a === 'feet' ? 0 : a === 'cross' ? pts.length - 1 : nearest(me), j = b === 'feet' ? 0 : b === 'cross' ? pts.length - 1 : nearest(q), mid = i <= j ? pts.slice(i, j + 1) : pts.slice(j, i + 1).reverse();
  const door = [[-522, 1204], [-486, 1204]], legs = [{ place: 'drain-road', pts: [[me.x, me.z], ...(a === 'cross' ? [...door].reverse() : []), ...mid, ...(b === 'cross' ? G.mode === 'drive' ? [door[0]] : door : []), ...(b === 'cross' && G.mode === 'drive' ? [] : [[q.x, q.z]])] }];
  return { steps: [a === 'feet' ? 'Leave the Footings by the gate in the east wall.' : a === 'cross' ? 'Go out through the west door of the culvert.' : 'Follow the Long Drain Road.', b === 'cross' ? G.mode === 'drive' ? 'Drive up the Long Drain Road, park in the yard and walk into the culvert.' : 'Follow the road up to the yard and take the footway into the culvert.' : b === 'feet' ? 'Follow the Long Drain Road down to the Footings.' : 'The road runs all the way.'], legs };
}
