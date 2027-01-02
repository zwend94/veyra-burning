// The Footings: a walled street district on the city floor, directly under the Sump, whose central pillar comes down in the middle of the square.
// Built with the Silt's district builder; own rng stream and flat tints, so nothing elsewhere moves. Reached only by lift.
import { THREE, G, V3, Kit, rng, clamp, sign } from './core.js';
import { SURF } from './urban.js';
import { drawCrate } from './cargo-dress.js';
import { roots, addProvider, solid } from './world.js';
import { linkNodes, populate, addNamed } from './crowd.js';
import { builder } from './silt.js';
import { reachable } from './finds.js';
import { goto } from './safehouse.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { placeAssets } from './asset-places.js';
import { FOOT_NAMES } from './footlife.js';
import { portal } from './drain-road.js';
import { portalPieces } from './road.js';

const PI = Math.PI;
// y is one metre above the city floor (-900) so the two planes never fight; `floor` lifts the fall rescue for people here
export const FOOTINGS = { id: 'footings', name: 'The Footings', cx: -4, cz: 4, y: -899, folk: 24, seed: 2203, blurb: 'Directly below the Sump, on the floor of the city. Lifts down from the Sump, the Silt and the Undercroft.' };
const SOD = 0xffa63a, SICK = 0x9dff5a, PINK = 0xff4f8a, TEAL = 0x3fd0c8, DARK = 0x1c1917, IRON = 0x3a352f, RUST = 0x66361f, CONC = 0x4a4640, WALL = 0x2c2826;
const HULLS = [0x65544a, 0x505c60, 0x745844, 0x5c5653, 0x4c5e55, 0x7a604d, 0x5d494b];
// lift cages: x, z, sign. Order matters to initFootLifts
export const CAGES = [[-24, -22], [84, -92], [116, -92], [84, 94], [116, 94]];

// The city's own footings: wet slabs underfoot, poured walls, brick tenements and a lot of rusting iron.
const UNDERTOWN = { surface: { grime: 1, brick: [.7, .24], paving: 2.2, puddles: .6, damp: .5, moss: [0x3b4a2c, .45], panel: [2.8, 1.9, .35] } };
const UNDER_SURFACES = { ground: SURF.paving, of: new Map([[DARK, SURF.metal], [IRON, SURF.metal], [RUST, SURF.metal], [CONC, SURF.masonry], [WALL, SURF.masonry], [0x454039, SURF.paving], [0x4a3626, SURF.wood], ...HULLS.map(c => [c, SURF.masonry])]) };
function build(B) {
  const r = rng(91033), K = B.K, rr = (a, b) => a + r() * (b - a), pk = a => a[Math.floor(r() * a.length)];
  // street level: wet slab, patched
  B.solid(0, 0, 282, 262, -1.5, 0, 0x454039);
  for (let i = 0; i < 260; i++) B.b(rr(-134, 134), rr(-124, 124), rr(1.5, 8), rr(1.2, 6), 0, .012 + (i % 9) * .003, pk([0x35312d, 0x524a40, 0x3e4036, 0x5a5046, 0x303632]), { ry: i % 3 ? 0 : rr(0, PI) });
  // gutters down the streets, and the light that pools in them
  for (const s of [-1, 1]) {
    B.b(s * 58, 0, .9, 250, .03, .05, 0x101210); B.b(0, s * 58, 270, .9, .03, .05, 0x101210);
    for (let t = -118; t < 122; t += 17) { B.b(s * 58, t + rr(-3, 3), .5, rr(2, 7), .05, .06, SICK, { glow: .5 }); B.b(t * 1.1 + rr(-3, 3), s * 58, rr(2, 7), .5, .05, .06, pk([SICK, TEAL]), { glow: .5 }); }
  }

  // the outer wall
  for (const s of [-1, 1]) {
    // the east wall is open to the Long Drain Road under its own lintel; every other wall is whole
    if (s > 0) { const g = portal('footings'); for (const k of portalPieces(g.wall, g.opening)) B.solid(140, (k.z0 + k.z1) / 2 - 1440, 3, k.z1 - k.z0, k.y0 + 899, k.y1 + 899, WALL); } else B.solid(s * 140, 0, 3, 263, 0, 18, WALL);
    B.solid(0, s * 130, 283, 3, 0, 18, WALL);
    for (let t = -126; t <= 126; t += 9) { B.b(s * 138.3, t, .5, 1.2, s > 0 && Math.abs(t - 1) < 8 ? 5 : 0, 18, IRON); if (r() < .3) B.b(s * 138.4, t + 4, .2, 2.6, rr(5, 12), rr(12.2, 13), pk([SOD, DARK, DARK]), { glow: .7 }); }
    for (let t = -135; t <= 135; t += 9) { B.b(t, s * 128.3, 1.2, .5, 0, 18, IRON); if (r() < .3) B.b(t + 4, s * 128.4, 2.6, .2, rr(5, 12), rr(12.2, 13), pk([SOD, DARK, DARK]), { glow: .7 }); }
  }

  // one stacked tenement, solid all the way through, dressed on all four sides
  function house(x, z, w, d, h) {
    const c = pk(HULLS), lit = pk([SOD, SOD, 0xffc890, SICK, TEAL]);
    B.solid(x, z, w, d, 0, h, c);
    B.b(x, z, w + .7, d + .7, h, h + .35, DARK);
    for (let y = 3.3; y < h - 1; y += 3.3) B.b(x, z, w + .25, d + .25, y, y + .18, DARK);
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const L = nx ? d : w, out = (nx ? w : d) / 2, at = (u, o) => [x + nx * (out + o) + (nx ? 0 : u), z + nz * (out + o) + (nx ? u : 0)];
      const face = (u, o, wid, dep, y0, y1, col, opt) => { const [px, pz] = at(u, o); B.b(px, pz, nx ? dep : wid, nx ? wid : dep, y0, y1, col, opt); };
      // windows: most dark, a few lit
      for (let y = 4.1; y < h - 1.6; y += 3.3) for (let u = -L / 2 + 1.5; u < L / 2 - 1; u += 2.4) { if (r() < .3) continue; const on = r() < .26; face(u, .03, 1.1, .08, y, y + 1.5, on ? lit : 0x12161a, on ? { glow: .85 } : undefined); }
      // ground floor: a shutter or door, an awning, something bolted on
      const u = rr(-L / 4, L / 4);
      face(u, .06, 2.6, .1, 0, 2.6, pk([RUST, IRON, 0x2a3a38])); for (let y = .4; y < 2.5; y += .4) face(u, .13, 2.6, .04, y, y + .07, DARK);
      if (r() < .6) { face(u, .9, rr(3, 5), 1.8, 2.9, 3.05, pk([0x6a2e24, 0x2b4a44, 0x5a4a22, 0x3a2a44])); face(u, .2, .8, .14, 2.65, 2.85, lit, { glow: 1.5 }); }
      if (r() < .7) face(-u - 1.5, .45, 1.4, .8, rr(3.4, 5), rr(5.4, 6.2), pk([IRON, CONC, RUST]));
      const [px, pz] = at(L / 2 - .5, .3); B.col(px, pz, .36, .36, 0, h); K.cyl(px, h / 2, pz, .18, .18, h, pk([IRON, RUST]), { seg: 6, flat: true });
      if (h > 12 && r() < .5) { face(0, .7, L * .7, 1.3, 7.1, 7.25, IRON); face(0, 1.32, L * .7, .08, 7.25, 8.2, DARK); }
      if (r() < .22) face(rr(-L / 3, L / 3), .2, .5, .25, 4, Math.min(h - 1, rr(8, 14)), pk([PINK, TEAL, SOD, SICK]), { glow: 1.6 });
    }
    // roof clutter and washing that nobody can dry
    for (let k = 0; k < 3; k++) B.b(x + rr(-w, w) * .3, z + rr(-d, d) * .3, rr(1, 3), rr(1, 3), h + .35, h + rr(1, 2.6), pk([IRON, RUST, CONC]));
    if (r() < .4) { K.cyl(x, h + 2.2, z, 1.6, 1.6, 2.8, RUST, { seg: 9, flat: true }); B.b(x, z, .3, .3, h, h + 1, DARK); }
  }
  // fill a rectangle with tenements, leaving alleys between
  function block(x0, x1, z0, z1, lo = 9, hi = 24) {
    const nx = Math.max(1, Math.round((x1 - x0) / 23)), nz = Math.max(1, Math.round((z1 - z0) / 23)), A = 3.6, w = (x1 - x0 - (nx - 1) * A) / nx, d = (z1 - z0 - (nz - 1) * A) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) house(x0 + w / 2 + i * (w + A), z0 + d / 2 + j * (d + A), w - rr(0, 1.2), d - rr(0, 1.2), rr(lo, hi));
  }
  // north and south bands
  block(-136, -66, -126, -66); block(-50, -4, -126, -66); block(8, 50, -126, -66);
  block(-50, -6, 66, 126); block(6, 50, 66, 126);
  // west and east
  block(-136, -66, -50, -6, 8, 20); block(-136, -66, 8, 50, 8, 18);
  block(66, 136, -50, -6, 8, 18); block(66, 136, 8, 50, 8, 22);
  // the ring round the square, open to the four streets
  block(-50, -34, -50, 2, 8, 15); block(-50, -34, 18, 50, 8, 15); block(34, 50, -50, 2, 8, 15); block(34, 50, 18, 50, 8, 15);
  block(-30, -7, -50, -34, 7, 12); block(7, 30, -50, -34, 7, 12); block(-30, -7, 44, 50, 5, 8); block(7, 30, 44, 50, 5, 8);

  // the Sump's pillar (20 m across at the top, 14 m in radius here; rings every 55 m above): a plinth, and the collision the Sump never needed
  B.solid(0, 0, 32, 32, 0, 1.3, CONC); B.b(0, 0, 33, 33, 1.3, 1.55, DARK); B.col(0, 0, 27, 27, 1.3, 60);
  for (let y = 7; y < 18; y += 9) K.tor(0, y, 0, 14.6, .7, RUST, { rx: PI / 2, seg: 28, rs: 4, flat: true });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { B.beam(sx * 15, 1.5, sz * 15, sx * 9.5, 20, sz * 9.5, .6, IRON); B.b(sx * 15, sz * 15, 1.2, 1.2, 1.55, 2.3, SOD, { glow: 1.6 }); B.col(sx * 14.4, sz * 14.4, 1.8, 1.8, 1.3, 6); }

  // cables, pipes and strung bulbs over the streets
  const string = (ax, az, bx, bz, y, col) => {
    B.beam(ax, y, az, (ax + bx) / 2, y - 1.1, (az + bz) / 2, .05, DARK); B.beam((ax + bx) / 2, y - 1.1, (az + bz) / 2, bx, y, bz, .05, DARK);
    for (let i = 1; i < 8; i++) { const t = i / 8, sag = 1.1 * (1 - Math.abs(t * 2 - 1)); B.b(ax + (bx - ax) * t, az + (bz - az) * t, .22, .22, y - sag - .35, y - sag - .08, col, { glow: 2 }); }
  };
  for (let z = -112; z <= 112; z += 28) for (const x of [-58, 58]) string(x - 9, z, x + 9, z + 3, rr(6.5, 9), pk([SOD, SOD, PINK, TEAL]));
  for (let x = -112; x <= 112; x += 28) for (const z of [-58, 58]) string(x, z - 9, x + 3, z + 9, rr(6.5, 9), pk([SOD, SOD, SICK]));
  for (let z = -18; z <= 36; z += 18) string(-33, z, 33, z + 4, 9.5, SOD);
  for (const [x, z, ax] of [[-58, -30, 1], [58, 30, 1], [-20, -58, 0], [28, 58, 0], [-90, 58, 0], [96, -58, 0]]) B.cyl(x, 11, z, .8, .8, 18, IRON, ax ? { rz: PI / 2, seg: 8 } : { rx: PI / 2, seg: 8 });

  // stalls, crates and barrels: something to walk round
  const barrel = (x, z) => { B.cyl(x, .7, z, .6, .6, 1.4, pk([RUST, 0x3a4a30, 0x2b3a44]), { seg: 9 }); B.col(x, z, 1.2, 1.2, 0, 1.4); };
  const crate = (x, z, s = 1.4) => { drawCrate(B.b, x, z, s, s, 0, s, pk([0x4a3626, 0x3a3e40, RUST])); B.col(x, z, s, s, 0, s); };
  function stall(x, z, c) {
    B.solid(x, z, 5, 1.6, 0, 1.1, 0x4a3626); for (const s of [-1, 1]) B.solid(x + s * 2.4, z - .9, .2, .2, 0, 3.1, IRON);
    B.b(x, z - .2, 5.4, 2.6, 3.1, 3.25, c); B.b(x, z + 1.08, 5.4, .08, 2.8, 3.1, c); B.b(x, z - .2, 2, .2, 2.95, 3.1, SOD, { glow: 1.8 });
    for (let u = -2; u <= 2; u += .7) B.b(x + u, z + rr(-.3, .3), .4, .4, 1.1, 1.1 + rr(.2, .5), pk([0x8a7a4a, 0x6a3a30, 0x3a6a58, 0x9a8a6a]));
  }
  stall(18, 26, 0x6a2e24); stall(-14, 34, 0x2b4a44); stall(20, -24, 0x5a4a22); stall(-24, 6, 0x3a2a44);
  for (const [x, z] of [[-30, 38], [30, 38], [31, -27], [-31, -28], [-63, 22], [63, -26], [-44, -55], [40, 55], [-100, -55], [100, 55], [3, 60], [-3, -61]]) { crate(x, z); barrel(x + 1.6, z + .4); }

  // Silt yard (north east) and pump yard (south east), each with two lifts
  for (const [x, z] of [[72, -72], [132, -72], [72, -122], [132, -122], [72, 72], [132, 72], [72, 122], [132, 122]]) { crate(x, z, 2); barrel(x + 2, z); }
  // Ratchet yard (south west): their shack, their junk, their colour
  B.solid(-118, 112, 20, 12, 0, 5, 0x3a2a26); B.b(-118, 112, 21, 13, 5, 5.4, RUST); B.b(-118, 105.9, 5, .1, 0, 3, DARK); B.b(-118, 105.8, 8, .1, 3.4, 3.7, PINK, { glow: 1.6 });
  for (const [x, z] of [[-78, 74], [-90, 100], [-104, 76], [-128, 84], [-74, 114], [-96, 118]]) { crate(x, z, rr(1.4, 2.4)); barrel(x - 2, z + 1); }
  B.col(-84, 88.2, 9, 4.9, 0, 3); B.b(-84, 88, 9, 4.4, .5, 2, 0x4a3a32, { rz: .06 }); B.b(-84.5, 88, 5, 4, 2, 3, DARK, { rz: .06 }); for (const s of [-1, 1]) B.cyl(-84 + s * 3, .6, 90.2, .8, .8, .5, DARK, { rx: PI / 2, seg: 10 });

  // lift cages: open frames, lit, under a shaft that runs up into the dark
  CAGES.forEach(([x, z], i) => {
    B.solid(x, z, 7, 7, 0, .18, IRON);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.solid(x + sx * 3.2, z + sz * 3.2, .45, .45, 0, 7, 0x59605c);
    B.solid(x, z - 3.2, 6.4, .3, 0, 6.6, DARK); B.b(x, z, 7.2, 7.2, 7, 7.6, DARK);
    const top = i ? (i < 3 ? 70 : 74) : 419, c = i ? (i < 3 ? SICK : TEAL) : SOD;
    for (const s of [-1, 1]) { B.cyl(x + s * 2.4, (7.6 + top) / 2, z - 2.4, .16, .16, top - 7.6, IRON, { seg: 5 }); B.b(x + s * 3.25, z + 3.25, .12, .12, .6, 6.6, c, { glow: 1.7 }); }
    for (let y = 16; y < top; y += 14) B.b(x, z - 2.4, 5, .12, y, y + .2, c, { glow: 1 });
    B.b(x, z - 3, 2.2, .1, 2.4, 2.8, c, { glow: 2 });
  });
  B.sign('LIFT TO THE SUMP', 10, '#ffa63a', -24, 8.8, -18.3, 0);
  B.sign('LIFTS TO THE SILT', 14, '#9dff5a', 100, 9.6, -92, 0);
  B.sign('LIFTS TO THE UNDERCROFT', 17, '#6ff0e0', 100, 9.8, 94, PI);
  B.sign('THE FOOTINGS', 12, '#ffd9a0', 0, 5.4, 16.6, 0);
  B.sign('MABRY\'S', 4.5, '#ff8aa8', 18, 3.9, 27.2, 0);
  B.sign('RATCHET GROUND', 9, '#ff4f8a', -63.6, 5.2, 70, PI / 2);

  // lamps: the only real lights (14 at most)
  for (const [x, z, c] of [[-28, 24, SOD], [28, 24, SOD], [-8, -28, SOD], [24, 4, SICK], [-58, -10, SOD], [58, 4, SOD], [-20, 58, SICK], [20, -58, SOD], [-58, 76, PINK], [100, -76, SICK], [100, 78, TEAL], [58, -76, SOD], [-90, 58, PINK], [-58, -90, SICK]]) B.post(x, z, c);

  B.spot('spawn', -24, -13); B.spot('square', 0, 23); B.spot('den', -106, 98); B.spot('pump', -126, 98);
  [[-32, 30], [44, 58], [-58, -44]].forEach(([x, z], i) => B.spot('lamp' + (i + 1), x, z));
  B.npc('mabry', 18, 23.8, 0); B.npc('dessa', -12, 20, 0); B.npc('corm', 12, -22, PI * .1);

  // Braxton's small salvaged booth faces the square, off the main street.
  B.solid(20,39,5,1.8,0,1.05,IRON); B.b(20,39,5.6,2.6,3,3.2,0x31584f);
  for (const dx of [-2.5,2.5]) B.solid(20+dx,39.7,.22,.22,0,3,IRON);
  B.sign("BRAXTON'S MINI GOLF",6.1,'#84f5d4',20,3.6,37.6,PI);
  B.b(20,38.04,4.4,.07,.7,.88,TEAL,{glow:1.5});
  B.spot('braxtonGolf',20,34); B.npc('braxton',20,34,PI);
  // Registered holo-table used as the course preview kiosk beside the counter.
  B.solid(26,39,4.02,2.02,0,.25,IRON); B.col(26,39,4.02,2.02,.25,2.29);
  // walk graph: down every street, over the square and the yards
  for (let t = -116; t <= 116; t += 11) for (const s of [-1, 1]) { B.node(s * 58 + 3, t); B.node(s * 58 - 3, t); B.node(t, s * 58 + 3); B.node(t, s * 58 - 3); }
  for (let x = -28; x <= 28; x += 8) for (let z = -28; z <= 40; z += 8) B.node(x, z);
  for (const x of [-52, -46, -40, -34, 34, 40, 46, 52]) B.node(x, 10);
  for (const z of [-52, -46, -40, -34, 44, 52]) B.node(0, z);
  for (const [cx, cz] of [[100, -96], [100, 96], [-100, 90]]) for (let x = -28; x <= 28; x += 9) for (let z = -24; z <= 24; z += 8) B.node(cx + x, cz + z);
}

// Reclaimed public dining furniture beside the existing food and golf
// services. Surveyed local positions; actual leases/collision use world metres.
// The open front and component-sized low boxes preserve the square's walks.
const seatingBoxes=Object.freeze([
 [-2,0,-1.61,-1.08,1.35,.61], [1.08,0,-1.61,2,1.35,.61],
 [-2,0,-1.61,2,1,-1.25], [-.815,0,-1.245,.815,.84,.405]
]);
export const FOOTINGS_SEATING=Object.freeze([[31.5,27],[31,32]].map(at=>Object.freeze({
 id:'zenith-dining-booth',at,turn:3,range:30,boxes:seatingBoxes
})));
// Workshop gear and a waiting corner (CC0 props, tools/intake), each against an
// existing wall, stall or crate and off the walk lines. [id, x, z, quarter turns, height].
export const FOOTINGS_PROPS=Object.freeze([
 // Repair bench along the front of the Ratchet shack, either side of its door.
 ['workshop-crate',-122.2,105.3,0],['workshop-trolley',-114.2,105.2,0],['field-repair-station',-130,105.4,2],
 ['workshop-rack',-126.4,105.5,2],['workshop-tool-chest',-124.6,105.4,2],['workshop-stool',-124.6,104.4,0],
 ['workshop-welding-cart',-112.6,105.4,2],['workshop-generator',-111.2,105.3,2],['workshop-jerrycan',-110.3,105.4,1],
 // Stores beside the trade stalls; a set on the west crate.
 ['workshop-generator',-19.2,5.4,1],['workshop-barrel',-21.9,7.2,0],
 ['workshop-jerrycan',23.4,-23.8,0],['workshop-radio',-30,38,0,1.4],
 // Somewhere to wait for a round at the golf kiosk.
 ['quarters-sofa',20.6,41.4,1],['quarters-lounge-chair',21.4,43.6,1],
].map(([id,x,z,turn,up=0])=>Object.freeze({id,at:Object.freeze([x,z]),turn,up,range:34})));
let place = null, highWater = null, golfKiosk = null, publicSeating = null, props = null; const golfCam=V3();
export const suspendFootGolf=()=>{golfKiosk?.suspend();publicSeating?.suspend();props?.suspend();};

const cutSupply = () => G.flags.ug?.ch === 12 && G.flags.ug.ending === 'floor';
export function buildFootings({seatingAcquire,seatingManifest}={}) {
  const B = builder(FOOTINGS, UNDERTOWN, UNDER_SURFACES); build(B); const pl = B.done(), X = pl.x, Z = pl.z; pl.floor = true; pl.noTaxi = true; pl.home = 'sump'; roots.city.add(pl.group);
  addProvider('city', (x, z, r, o) => { if (Math.abs(x - X) < r + 170 && Math.abs(z - Z) < r + 170) for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); });
  // A single bounded flooded strip marks the Bell's aftermath; it does
  // not close or move a route, pad, character or recovery marker.
  highWater = new THREE.Mesh(new THREE.PlaneGeometry(52, 36), new THREE.MeshBasicMaterial({ color: 0x587b78, transparent: true, opacity: .54, depthWrite: false }));
  highWater.position.set(0, .045, 102); highWater.rotation.x = -Math.PI / 2; highWater.visible = false; pl.group.add(highWater);
  pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); addNamed(pl); for (const n of pl.npcs) if (G.npcs[n.id]) G.npcs[n.id].name = FOOT_NAMES[n.id];
  golfKiosk=placeAssets({parent:pl.group,zone:'city',rows:[{id:'holo-table',at:[0,0],y:.25,solid:false,range:45}]});
  // placeAssets' distances use world coordinates; its parent is local.
  golfKiosk.group.position.set(26,0,39);
  publicSeating?.dispose();
  publicSeating=placeAssets({parent:roots.city,zone:'city',rows:FOOTINGS_SEATING.map(q=>({...q,at:[X+q.at[0],Z+q.at[1]],y:pl.y})),acquire:seatingAcquire,manifest:seatingManifest});
  publicSeating.group.name='Footings public dining seating';
  props?.dispose();
  props=placeAssets({parent:roots.city,zone:'city',rows:FOOTINGS_PROPS.map(q=>({...q,at:[X+q.at[0],Z+q.at[1]],y:pl.y+q.up}))});
  props.group.name='Footings workshop props';
  return (place = pl);
}

// ------------------------------------------------------------ lifts: the Sump, two from the Silt, two from the Undercroft
export function initFootLifts() {
  const get = id => G.places.find(p => p.id === id), K = new Kit(), boxes = [], taken = [];
  const f = { flat: true };
  // an open, clear walk node in the upper place, away from everything that already has a prompt
  const node = (pl, dx, dz) => {
    const free = reachable(pl).filter(n => !solid(n[0], n[1] + 1.8, n[2], 1.6, 1.4).length && G.handles.every(h => h.pos.distanceTo(V3(...n)) > 6) && (pl.npcs || []).every(q => Math.hypot(q.x - n[0], q.z - n[2]) > 5)
      && Object.values(pl.spots).every(q => Math.hypot(q.x - n[0], q.z - n[2]) > 4) && pl.pads.every(q => Math.hypot(q.x - n[0], q.z - n[2]) > 11) && taken.every(q => Math.hypot(q[0] - n[0], q[2] - n[2]) > 14));
    const d = n => Math.hypot(n[0] - pl.x - dx, n[2] - pl.z - dz), best = free.sort((a, b) => d(a) - d(b))[0] || [pl.spots.spawn.x, pl.spots.spawn.y, pl.spots.spawn.z];
    taken.push(best); return best;
  };
  const gateSign = sign('THE FOOTINGS', 3.4, '#ffd9a0'), sumpAt = get('sump').spots.spawn, links = [
    ['sump', sumpAt.x - get('sump').x + 14, sumpAt.z - get('sump').z, 'the Sump', SOD],
    ['silt', 30, 0, 'the Silt', SICK], ['silt', -70, 40, 'the Silt', SICK],
    ['deeps', -8, 30, 'the Undercroft', TEAL], ['deeps', 24, 0, 'the Undercroft', TEAL],
  ];
  links.forEach(([id, dx, dz, name, col], i) => {
    const up = get(id), at = node(up, dx, dz), [cx, cz] = CAGES[i], low = V3(place.x + cx, place.y + .18, place.z + cz);
    const ends = [{ pl: up, front: V3(...at), ox: 0, oz: 1 }, { pl: place, front: low, ox: 0, oz: 1 }];
    const labels = [`Lift down to the Footings`, `Lift up to ${name}`];
    ends.forEach((e, k) => G.handles.push({ get zone() { return G.mode === 'foot' ? 'city' : ''; }, pos: e.front, r: 2.6,
      get label() { return i === 0 && cutSupply() ? 'Supply lift sealed by the Floor' : labels[k]; },
      lift: col, get peer() { return i === 0 && cutSupply() ? null : ends[1 - k].front; }, kind: 'lift',
      f: () => { if (i === 0 && cutSupply()) return ui.toast('The supply cage is sealed. The Silt and Undercroft lifts still run.', 'info');
        if (G.heat >= 1) return ui.toast('The lift is held while a patrol is looking for you', 'bad'); audio.sfx('dock'); goto(ends[1 - k]); }, remove() { } }));
    // the upper gate: two solid posts behind the standing spot, a lintel and a lit board
    const [x, y, z] = at;
    for (const s of [-1, 1]) { K.box(x + s * 1.2, y + 1.6, z - 1.2, .2, 3.2, .2, 0x59605c, f); boxes.push({ x0: x + s * 1.2 - .12, x1: x + s * 1.2 + .12, y0: y, y1: y + 3.2, z0: z - 1.32, z1: z - 1.08 }); }
    K.box(x, y + 3.2, z - 1.2, 2.8, .3, .3, RUST, f); K.box(x, y + 2.8, z - 1.1, 1.8, .35, .08, col, { glow: 1.8 }); K.box(x, y + .03, z, 2.6, .06, 2.4, IRON, f);
    for (let n = 0; n < 3; n++) K.box(x, y + .07, z - .5 + n * .5, 1.2 - n * .35, .02, .18, col, { glow: 1.2 });
    const board = gateSign.clone(); board.position.set(x, y + (i ? 3.9 : 4.3), z - 1.05); board.scale.setScalar(i ? 1 : 1.9); roots.city.add(board); boards.push(board);
    // the Sump's gate carries a mast you can see across the district
    if (!i) { K.box(x, y + 7, z - 1.4, .25, 14, .25, IRON, f); for (let h = 4; h < 14; h += 2) K.box(x, y + h, z - 1.25, .9, .25, .08, col, { glow: 2 }); boxes.push({ x0: x - .15, x1: x + .15, y0: y, y1: y + 14, z0: z - 1.52, z1: z - 1.28 }); G.footLift = V3(x, y, z); }
  });
  roots.city.add(K.build({ cast: false }));
  addProvider('city', (x, z, r, o) => { for (const k of boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); });
}

// ------------------------------------------------------------ the air down here, and the gang that holds the south west
const inHere = p => !!place && Math.abs(p.x - place.x) < 150 && Math.abs(p.z - place.z) < 140 && p.y < place.y + 60;
const MURK = new THREE.Color(0x2a2018), FILL = new THREE.Color(0xc8a888);
// after updateSky: thicker, browner air and less of the sky's light
export function footAir(lights, renderer, scene, cam) {
  if (G.zone !== 'city' || !inHere(cam.position)) return;
  const k = clamp((place.y + 60 - cam.position.y) / 30, 0, 1);
  scene.fog.color.lerp(MURK, .75 * k); scene.fog.density *= 1 + 1.8 * k; renderer.toneMappingExposure *= 1 + .3 * k;
  lights.sun.intensity *= 1 - .6 * k; lights.hemi.intensity *= 1 + .8 * k; lights.hemi.color.lerp(FILL, .7 * k); lights.hemi.groundColor.lerp(FILL, .35 * k);
}
const TURF = { x: -100, z: 90 };
let gang = [], rest = 0;
const hidden = new Set(), boards = [];
export function updateFootings(cam, dt) {
  if (!place) return;
  golfKiosk?.update(dt,golfCam.set(cam.x-place.x-26,cam.y-place.y,cam.z-place.z-39));
  publicSeating?.update(dt,cam);
  props?.update(dt,cam);
  highWater.visible = G.flags.ug?.ch === 12 && G.flags.ug.ending === 'bell';
  for (const b of boards) b.visible = b.position.distanceTo(cam) < 300;
  place.group.visible = cam.y < -640 && Math.hypot(cam.x - place.x, cam.z - place.z) < 600;
  // behind the outer wall the other places are all but hidden and cost a phone its draw budget: skip them, except the Sump overhead
  const walled = inHere(cam) && cam.y < place.y + 20;
  for (const q of G.places) {
    if (walled && q !== place && q.id !== 'sump' && q.zone === 'city' && q.group?.visible) { q.group.visible = false; hidden.add(q); }
    else if (!walled && hidden.delete(q)) q.group.visible = true;
  }
  // the named folk are eight draws each: beyond 60 m the streets hide them anyway
  for (const n of place.npcs) { const q = G.npcs[n.id]; if (q && q.pos.distanceTo(cam) > 60) q.group.visible = false; }
  if (G.mode !== 'foot' || !dt) return;
  const p = G.player.pos, at = { x: place.x + TURF.x, z: place.z + TURF.z }, d = Math.hypot(p.x - at.x, p.z - at.z);
  if (gang.length && !gang.some(e => e.alive && G.ents.includes(e))) { gang = []; rest = G.time + 240; }
  else if (gang.length && (d > 170 || !inHere(p) || G.api.busy() && !gang.some(e => e.alert))) { G.api.removeEnts(gang); gang = []; }
  if (!gang.length && inHere(p) && d < 75 && d > 26 && G.time > rest && !G.api.busy()) {
    gang = G.api.spawnTroops(['thug', 'baton', 'thug'], 'pirate', [[-8, -6], [6, 4], [-14, 12]].map(([x, z]) => ({ x: at.x + x, y: place.y, z: at.z + z })), { mix: true });
    G.api.radio('Dessa', 'You are on Ratchet ground. They do not ask twice.');
  }
}
