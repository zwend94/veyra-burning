// The Silt: a dredging works at the bottom of the city that pulls up mud and whatever fell into it.
// Everything here draws from its own rng stream and builds with flat tints, so nothing elsewhere in the city moves.
import { THREE, G, V3, Kit, rng, sign } from './core.js';
import { urbanMaterial, SURF } from './urban.js';
import { roots, addProvider } from './world.js';
import { linkNodes, populate, addNamed } from './crowd.js';
import { LOOKS } from './people.js';
import { LINES } from './lines.js';
import { CODEX } from './journal.js';

const PI = Math.PI;
export const SILT = { id: 'silt', name: 'The Silt', cx: -2, cz: 2, y: -850, folk: 22, blurb: 'A dredging works at the bottom of everything. What falls in the city ends up here, sooner or later.' };
export const SILT_NAMES = { vessa: 'Vessa Crome', tallant: 'Odo Tallant', sprat: 'Sprat' };
Object.assign(LOOKS, {
  vessa: { ...LOOKS.grist, skin: 0x8a5a48, coat: 0x6a5a2a, coat2: 0xff9a3a, vest: 0x3a3a30, beard: false, padSide: 'L', height: 1.86, build: 1.1 },
  tallant: { ...LOOKS.marsh, species: 'crested', skin: 0x8d9a86, bone: 0xd8cbb0, coat: 0x3a4a44, coat2: 0xe8dcc0, hat: 'goggles', tails: true, beard: false, height: 1.76, build: 0.9 },
  sprat: { ...LOOKS.pim, species: 'finned', skin: 0x6f98a0, fin: 0x9ad06a, coat: 0x7a4a2a, coat2: 0x9ad06a, hat: 'cap', hatColor: 0x3a4a3a, hairStyle: -1, height: 1.55, build: 0.86 },
});
Object.assign(LINES, {
  silt: ['Everything comes down here eventually. Usually head first.', 'I found a wedding ring this morning. I did not find the rest of the story.', 'The wheel has not stopped in thirty years. Neither has the noise.', 'Wipe your boots. No, I am joking. There is nowhere to wipe them to.', 'The Dominion put stakes in last month. We have been using them to dry socks.', 'Tallant writes down every name. Even the ones that come back to argue.'],
});
const E = (cat, id, title, text) => ({ id, cat, title, text });
for (const e of [
  E('places', 'silt', 'The Silt', 'A dredging works on the floor of the city. It pulls up mud, scrap and lost things, and somebody has to sort out which is which.'),
  E('people', 'vessa', 'Vessa Crome', 'Dredge master at the Silt. Speaks to the great wheel more politely than to most people.'),
  E('people', 'tallant', 'Odo Tallant', 'Keeper of the tally house. Records everything the mud gives back, and hangs the names where people can read them.'),
  E('people', 'sprat', 'Sprat', 'Works the sorting belt. Small, quick, and able to tell a coin from a washer by the sound it makes.'),
]) CODEX[e.id] = e;

// ------------------------------------------------------------ builder (local coordinates, ground top at y=0)
const UPV = V3(0, 1, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V3();
const f = (o = {}) => ({ ...o, flat: true });
// Mud, plate and timber each keep their own grain. `surfaces` maps a colour to a surface family; anything thinner than a hand
// on the ground is part of the ground.
const MUDFLAT = { surface: { grime: .45, brick: [.9, .4], paving: 2, puddles: .4, damp: .25, moss: [0x3a3322, .5], panel: [3, 2, .4] } };
const MUD_SURFACES = { ground: SURF.foliage, of: new Map([[0x66523c, SURF.foliage], [0x7a4228, SURF.metal], [0x59605c, SURF.metal], [0x241f1c, SURF.metal], [0x4a443c, SURF.metal], [0x6a4c34, SURF.wood], [0x3a2a20, SURF.wood]]) };
export function builder(def = SILT, look = MUDFLAT, surfaces = MUD_SURFACES) {
  const surfOf = (y1, c, o) => o?.surf ?? (o?.glow ? 0 : y1 <= .25 && y1 > -.01 && !surfaces.of.has(c) ? surfaces.ground : surfaces.of.get(c) ?? 0);
  const X = (def.cx + .5) * 320, Y = def.y, Z = (def.cz + .5) * 320, K = new Kit(), group = new THREE.Group(), boxes = [], nodes = [], npcs = [], spots = {}, lamps = [], pads = [], signs = [], local = [];
  group.position.set(X, Y, Z);
  const B = {
    K, group,
    b(x, z, w, d, y0, y1, c, o) { K.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, c, f({ ...o, surf: surfOf(y1, c, o) })); },
    col(x, z, w, d, y0, y1, foot) { const k = { x0: X + x - w / 2, x1: X + x + w / 2, y0: Y + y0, y1: Y + y1, z0: Z + z - d / 2, z1: Z + z + d / 2 }; if (foot) k.foot = true; boxes.push(k); },
    solid(x, z, w, d, y0, y1, c, o) { B.b(x, z, w, d, y0, y1, c, o); B.col(x, z, w, d, y0, y1); },
    cyl(x, y, z, rt, rb, h, c, o = {}) { K.cyl(x, y, z, rt, rb, h, c, f({ seg: 10, ...o })); },
    beam(ax, ay, az, bx, by, bz, r, c, o = {}) { _v.set(bx - ax, by - ay, bz - az); const L = _v.length(); _e.setFromQuaternion(_q.setFromUnitVectors(UPV, _v.normalize())); K.cyl((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, r, r, L, c, f({ seg: 6, ...o, rx: _e.x, ry: _e.y, rz: _e.z })); },
    // edge fence: posts and a bar to look at, a person-only wall to stop walkers stepping off
    fence(x0, z0, x1, z1, c) {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 8)), ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      B.b(mx, mz, ax ? L : .14, ax ? .14 : L, 1.05, 1.18, c); for (let i = 0; i <= n; i++) B.b(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, .2, .2, 0, 1.2, c);
      B.col(mx, mz, ax ? L : .5, ax ? .5 : L, 0, 1.5, true);
    },
    plank(x, z, w, d) { B.solid(x, z, w, d, 0, .25, 0x6a4c34); const ax = w > d, L = ax ? w : d; for (let t = -L / 2 + 1; t < L / 2; t += 2) B.b(x + (ax ? t : 0), z + (ax ? 0 : t), ax ? .12 : w, ax ? d : .12, .25, .27, 0x3a2a20); },
    pad(x, z, c) { B.solid(x, z, 16, 16, 0, .2, 0x3a3c40); K.tor(x, .24, z, 6.8, .16, c, f({ rx: PI / 2, glow: 1.6, seg: 32, rs: 3 })); for (const s of [-1, 1]) B.b(x + s * 7.4, z, .5, 6, .2, .26, c, { glow: 1.3 }); pads.push({ x: X + x, y: Y + .2, z: Z + z }); local.push([x, z]); },
    node(x, z, y = 0) { nodes.push([X + x, Y + y, Z + z]); },
    npc(id, x, z, yaw, y = 0) { npcs.push({ id, x: X + x, y: Y + y, z: Z + z, yaw, role: 'vendor' }); },
    spot(name, x, z, y = 0) { spots[name] = { x: X + x, y: Y + y, z: Z + z }; },
    lamp(x, y, z, c) { if (lamps.length < 14) lamps.push([X + x, Y + y, Z + z, c]); },
    post(x, z, c) { B.cyl(x, 2.6, z, .12, .18, 5.2, 0x2c2a28, { seg: 6 }); B.b(x, z, .7, .7, 5.1, 5.6, c, { glow: 1.8 }); B.col(x, z, .3, .3, 0, 5.4); B.lamp(x, 5.8, z, c); },
    sign(text, w, color, x, y, z, ry = 0, o) { const m = sign(text, w, color, o); m.material.side = THREE.FrontSide; m.position.set(x, y, z); m.rotation.y = ry; group.add(m); signs.push(m); },
    done() {
      const hull = K.build({ split: 2.5, staticBuffers: true, pack: true, mat: urbanMaterial(look) }); group.add(hull); group.userData.detail = hull.userData.detail; group.userData.far = [...(hull.userData.detail ? [hull.userData.detail] : []), ...signs];
      group.traverse(m => { if (m.isMesh && m.material.map) m.castShadow = false; });
      const free = n => !boxes.some(b => b.x0 < n[0] + .7 && b.x1 > n[0] - .7 && b.z0 < n[2] + .7 && b.z1 > n[2] - .7 && b.y1 > n[1] + .3 && b.y0 < n[1] + 1.8) && !local.some(([x, z]) => Math.abs(n[0] - X - x) < 9.5 && Math.abs(n[2] - Z - z) < 9.5);
      // the arrival node sits outside the pad's keep-clear square, so it survives the filter
      return { id: def.id, name: def.name, blurb: def.blurb, zone: 'city', x: X, y: Y, z: Z, pos: V3(X, Y, Z), seed: def.seed || 977, folk: def.folk, group, boxes, pads, nodes: nodes.filter(free), npcs, spots, lamps, parked: [] };
    },
  };
  return B;
}

const SOD = 0xffa63a, SICK = 0x9dff5a, MUD = 0x66523c, RUST = 0x7a4228, STEEL = 0x59605c, DARK = 0x241f1c, IRON = 0x4a443c;

function build(B) {
  const r = rng(60217), K = B.K, rr = (a, b) => a + r() * (b - a), pk = a => a[Math.floor(r() * a.length)];
  // ground: a slab of mud on fifty-metre piles
  B.solid(0, 0, 200, 160, -2, 0, MUD);
  for (let x = -90; x <= 90; x += 45) for (let z = -70; z <= 70; z += 70) { B.solid(x, z, 3, 3, -50, -2, DARK); B.b(x, z, 4, 4, -8, -7, RUST); }
  for (let z = -70; z <= 70; z += 70) B.beam(-90, -20, z, 90, -20, z, .6, DARK);
  // wet patches and clods, none tall enough to stop a boot
  for (let i = 0; i < 170; i++) { const w = rr(2, 9), h = .01 + (i % 9) * .004; B.b(rr(-94, 94), rr(-74, 74), w, rr(1.5, 7), 0, h, pk([0x54422f, 0x7a6144, 0x463a2a, 0x87704c, 0x5a5a40]), { ry: rr(0, PI) }); }
  for (let i = 0; i < 90; i++) B.b(rr(-95, 95), rr(-75, 75), rr(.2, .8), rr(.2, .8), 0, rr(.05, .22), pk([0x2a2119, 0x57422c, RUST]), { ry: rr(0, PI) });
  B.fence(-100, -80, 100, -80, RUST); B.fence(-100, 80, 100, 80, RUST); B.fence(-100, -80, -100, 80, RUST); B.fence(100, -80, 100, 80, RUST);
  // plank walks
  B.plank(-12, 0, 150, 3); B.plank(-56, -17, 3, 31); B.plank(54, 16, 3, 29); B.plank(54, 32, 3, 3); B.plank(-6, -40, 3, 54); B.plank(80, -6, 3, 9);

  // landing pad and arrivals
  B.pad(72, 40, SOD); B.spot('spawn', 54, 40);
  B.post(58, 26, SOD); B.post(58, 52, SOD);

  // the lift: an open cage on a tall frame, the only way down that is not falling
  B.solid(80, -18, 12, 12, 0, .25, IRON);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { B.solid(80 + sx * 5.7, -18 + sz * 5.7, .6, .6, 0, 30, STEEL); B.beam(80 + sx * 5.7, 2, -18 + sz * 5.7, 80 + sx * 5.7, 29, -18 - sz * 5.7, .1, RUST); }
  B.solid(80, -18, 12.6, 12.6, 30, 30.8, DARK); B.cyl(80, 32, -18, 2.2, 2.2, 1, RUST, { rx: PI / 2, seg: 12 });
  for (const s of [-1, 1]) B.beam(80 + s * 2, 32, -18, 80 + s * 2, 30.8, -18, .08, 0x8a8f86);
  for (let i = 0; i < 12; i++) B.b(74.6 + i, -12.1, .5, .15, .25, .29, i & 1 ? SOD : DARK, i & 1 ? { glow: 1 } : undefined);
  B.sign('LIFT TO THE SUMP', 11, '#ffa63a', 80, 6, -11.6, 0); B.spot('lift', 80, -18, .25); B.lamp(80, 8, -18, SOD);

  // the dredge: a bucket wheel in a slurry pit; the wheel itself turns (see updateSilt), its whole sweep is one box
  B.col(4, -66, 27, 7.8, 0, 23);
  B.b(4, -66, 25, 7, .02, .3, 0x4a5a22); B.b(4, -66, 23, 5, .3, .34, SICK, { glow: .7 });
  for (const s of [-1, 1]) { B.b(4, -66 + s * 3.6, 26, .4, 0, 1, RUST); B.b(4 + s * 12.8, -66, .4, 7.4, 0, 1, RUST); B.beam(-5, 0, -66 + s * 3, 4, 11, -66 + s * 3, .55, STEEL); B.beam(13, 0, -66 + s * 3, 4, 11, -66 + s * 3, .55, STEEL); }
  B.cyl(4, 11, -66, .9, .9, 7.4, DARK, { rx: PI / 2 });
  B.solid(-22, -68, 9, 9, 0, 7, 0x5a5230); B.solid(-22, -68, 10, 10, 7, 7.6, DARK); B.b(-22, -63.4, 5, .15, 4, 5.2, SOD, { glow: 1.4 }); B.beam(-18, 7, -68, 4, 22, -66, .35, IRON);
  B.sign('THE SILT', 8, '#9dff5a', -22, 8.9, -63, 0);
  B.npc('vessa', -16, -58, 0); B.spot('dredge', -12, -56);

  // settling tanks with a skin of sick green, and overhead pipes to the sluices (overhead so the walk graph passes under)
  for (const x of [30, 50, 70]) {
    B.cyl(x, 2, -60, 8, 8.4, 4, x === 50 ? 0x5a6a5a : 0x6a5a44, { seg: 18 }); B.cyl(x, 4.05, -60, 7.4, 7.4, .12, 0x5f9a30, { glow: .8, seg: 18 }); K.tor(x, 4.2, -60, 8, .25, RUST, f({ rx: PI / 2, seg: 24, rs: 4 }));
    B.col(x, -60, 15, 15, 0, 4.2); B.beam(x, 3.4, -53, x, 3.4, -28, .4, IRON); B.col(x, -40.5, .8, 25, 3, 3.8);
  }
  B.post(40, -46, SICK); B.post(62, -46, SICK);

  // sluice channel and its three valves, each with its own colour of lamp
  for (const [x0, x1] of [[-2, 12], [20, 46]]) { const x = (x0 + x1) / 2, w = x1 - x0; B.solid(x, -26, w, .6, 0, 1.1, IRON); B.solid(x, -22, w, .6, 0, 1.1, IRON); B.solid(x, -24, w, 3.4, 0, .5, 0x3a5a24); B.b(x, -24, w, 3, .5, .52, 0x5f9a30, { glow: .6 }); }
  for (const x of [-2, 12, 20, 46]) B.solid(x, -24, .7, 4.6, 0, 1.8, STEEL);
  B.plank(16, -24, 6, 6);
  for (const [name, x, col] of [['red', 2, 0xff4a2a], ['white', 28, 0xf2f0e0], ['green', 40, 0x4dff7a]]) {
    B.solid(x, -19.6, .6, .6, 0, 1.4, DARK); K.tor(x, 1.5, -19.1, .7, .11, col, f({ seg: 16, rs: 5 })); for (const a of [0, 1]) B.b(x, -19.1, a ? .1 : 1.3, .1, a ? .85 : 1.45, a ? 2.15 : 1.55, col);
    B.cyl(x, 2.6, -20, .08, .08, 2.4, DARK, { seg: 5 }); B.b(x, -20, .5, .5, 3.8, 4.3, col, { glow: 2.2 }); B.spot('valve_' + name, x, -17.8);
  }

  // sorting belt (the lumps on it move)
  B.solid(-16, 18, 48, 3, 0, 1, IRON); B.b(-16, 18, 48, 2.4, 1, 1.06, DARK);
  for (let x = -38; x <= 6; x += 4) for (const s of [-1, 1]) B.b(x, 18 + s * 1.55, .5, .1, .2, 1.2, RUST);
  for (const x of [-36, -20, -4]) { B.solid(x, 14.6, 2.2, 1.6, 0, .9, pk([0x6a5a3a, 0x55585a])); for (let k = 0; k < 4; k++) B.b(x + rr(-.7, .7), 14.6 + rr(-.4, .4), .5, .4, .9, 1.1, pk([0xc9b896, 0x8a8f94, 0xd9a441]), { ry: r() * 3 }); }
  B.post(-30, 23, SOD); B.post(2, 23, SOD);
  B.npc('sprat', -12, 21.4, 0); B.spot('belt', -12, 25);

  // the tally house: walls, a doorway 3.4 wide and 3.6 above the floor, roof, desk, ledgers
  const HX = -56, HZ = -40, WALL = 0x6a5442;
  B.solid(HX, HZ, 18, 14, 0, .2, 0x4a3628);
  B.solid(HX, HZ - 6.7, 18, .6, 0, 5.4, WALL); for (const s of [-1, 1]) { B.solid(HX + s * 8.7, HZ, .6, 14, 0, 5.4, WALL); B.solid(HX + s * 5.35, HZ + 6.7, 7.3, .6, 0, 5.4, WALL); }
  B.solid(HX, HZ + 6.7, 3.4, .6, 3.8, 5.4, WALL); B.b(HX, HZ + 7.05, 3.8, .12, 3.8, 4.05, SOD, { glow: 1.3 });
  B.solid(HX, HZ, 19, 15, 5.4, 5.9, DARK); B.solid(HX - 4, HZ - 2, 6, 5, 5.9, 6.5, RUST);
  for (const s of [-1, 1]) B.b(HX + s * 4, HZ, .5, 9, 5.25, 5.4, 0xffd79a, { glow: 1.6 });
  B.lamp(HX, 4.8, HZ, 0xffc070); B.lamp(HX, 4.6, HZ + 10, SOD);
  B.solid(HX + 1, HZ - 2.4, 6, 1.6, .2, 1.3, 0x7a5a3a); B.b(HX, HZ - 2.4, 1.2, .9, 1.3, 1.4, 0xe8dcc0); B.b(HX + 3, HZ - 2.4, .3, .3, 1.3, 1.9, SICK, { glow: 1.5 });
  for (const x of [-6, -2, 2, 6]) { B.solid(HX + x, HZ - 5.9, 3, 1, .2, 4, 0x4a3628); for (let y = .8; y < 3.8; y += 1) for (let k = -1.2; k < 1.3; k += .4) B.b(HX + x + k, HZ - 5.35, .28, .1, y, y + rr(.5, .8), pk([0x8a3a30, 0x2b6e73, 0xc9b896, 0x6a5a2a])); }
  B.solid(HX - 7.4, HZ + 1, 1.6, 4, .2, 1, 0x55463a); for (let k = 0; k < 5; k++) B.b(HX - 7.4, HZ - .6 + k * .8, .8, .6, 1, 1.25 + r() * .3, pk([RUST, 0xc9b896, STEEL]));
  B.sign('TALLY HOUSE', 7, '#ffa63a', HX, 4.7, HZ + 7.15, 0);
  B.npc('tallant', HX + 1, HZ - 3.9, 0, .2); B.spot('tally', HX, HZ + 1, .2); B.spot('door', HX, HZ + 10);

  // the wall of names: tags on wires, shoes on shelves
  B.b(-28, -50, 20, .8, 0, 4.4, 0x4a3e34); B.col(-28, -49.7, 20, 1.4, 0, 4.4); B.solid(-28, -50, 20.6, 1.4, 4.4, 4.7, RUST);
  for (let row = 0; row < 3; row++) { B.b(-28, -49.55, 19.4, .06, 3.95 - row * .55, 3.99 - row * .55, DARK); for (let x = -37.3; x < -18.8; x += .62) if (r() < .85) B.b(x, -49.52, .34, .05, 3.6 - row * .55, 3.95 - row * .55, pk([0xd8d2bc, 0xb8a070, 0x8a9a9a]), { rz: rr(-.2, .2) }); }
  for (const y of [.5, 1.4]) { B.b(-28, -49.3, 19.4, .6, y - .1, y, 0x6a4c34); for (let x = -37.2; x < -18.8; x += .95) if (r() < .8) { const c = pk([DARK, 0x5a3a2a, 0x8a3a30, 0x3a4a54]); B.b(x, -49.25, .26, .5, y, y + .18, c, { ry: rr(-.4, .4) }); B.b(x + .34, -49.28, .26, .48, y, y + rr(.15, .5), c, { ry: rr(-.4, .4) }); } }
  B.sign('NAMES WE FOUND', 8, '#e8dcc0', -28, 5.5, -49.25, 0, { boost: 1 });
  B.post(-40, -47, SOD);

  // shanty of pump houses on the west edge
  for (const [x, z, h] of [[-87, -14, 4.6], [-86, 4, 3.6], [-86, 22, 5.2]]) {
    const c = pk([0x5a5a42, 0x6a4632, 0x4a5654]); B.solid(x, z, 8, 9, 0, h, c); B.b(x, z, 9, 10, h, h + .25, RUST, { rz: rr(-.06, .06) }); B.col(x, z, 8, 9, h, h + .25);
    for (let k = -3; k <= 3; k += 1.5) B.b(x, z + k, 8.1, .16, 0, h, DARK);
    B.b(x + 4.05, z - 1.5, .1, 1.5, 0, 2.3, DARK); B.b(x + 4.05, z + 2, .1, 1.5, 1.5, 2.6, pk([SOD, SICK]), { glow: .9 });
    B.cyl(x - 2, h + 1.6, z, .4, .4, 3, IRON, { seg: 8 }); B.col(x - 2, z, .8, .8, h, h + 3.1); B.cyl(x + 4.2, h / 2, z + 3.6, .25, .25, h, IRON, { seg: 8 });
  }
  B.post(-74, -6, SICK);

  // wreck of something with engines, nose down in the mud
  B.col(-60, 44, 32, 11, 0, 7); B.col(-70, 44, 8, 5, 7, 11);
  K.taper(-62, 2.6, 44, 24, 8, 10, .8, .7, 0x6a7072, f({ rz: .12 })); K.wedge(-48, 1, 44, 7, 4, 8, .3, .3, 0x5a5048, f({ ry: -PI / 2 }));
  B.b(-62, 44, 24.4, 10.2, 2.6, 3.4, 0x8a3a30, { rz: .12 }); B.b(-70, 44, 6, .7, 5, 11, 0x5a6062, { rz: .3 });
  for (const s of [-1, 1]) B.cyl(-74, 4.8, 44 + s * 3, 2, 2.3, 5, DARK, { rz: PI / 2 + .12, seg: 12 });
  for (let x = -70; x <= -56; x += 3.5) { const lit = r() < .3; B.b(x, 49.2, 1.2, .2, 3.6 + (x + 62) * .12, 4.6 + (x + 62) * .12, lit ? SICK : DARK, lit ? { glow: .6 } : undefined); }

  // the drowned tram: sunk to its sills, one end dark, one light still working
  B.col(-20, 56, 20.4, 5, 0, 3.6);
  B.b(-20, 56, 20, 4.4, -1, 2.9, 0x2f6a5a, { rz: .035 }); B.b(-20, 56, 20.4, 4.8, 2.9, 3.3, 0xc9b896, { rz: .035 }); B.b(-20, 56, 20.2, 4.6, .9, 1.2, 0xc9b896, { rz: .035 });
  for (let x = -28; x <= -12; x += 2.6) for (const s of [-1, 1]) { const lit = x > -13; B.b(x, 56 + s * 2.22, 1.8, .06, 1.4 + (x + 20) * .035, 2.6 + (x + 20) * .035, lit ? SICK : DARK, lit ? { glow: .8 } : undefined); }
  B.beam(-22, 3.3, 56, -18, 6, 56, .08, DARK); B.beam(-18, 6, 56, -24, 6.6, 56, .08, DARK);
  for (let i = 0; i < 16; i++) B.b(-20 + rr(-9, 9), 56 + (i & 1 ? 1 : -1) * rr(2.2, 3.4), rr(.6, 2), rr(.5, 1.4), 0, rr(.1, .45), 0x2a2119, { ry: rr(0, PI) });
  B.spot('tram', -7.4, 56);

  // drying racks hung with whatever came out wet
  for (const z of [54, 62]) {
    for (let x = 18; x <= 42; x += 8) B.solid(x, z, .3, .3, 0, 3.6, 0x55402c);
    B.b(30, z, 24.4, .14, 3.4, 3.55, 0x55402c); B.b(30, z, 24.4, .1, 2.3, 2.4, 0x55402c); B.col(30, z, 24.4, .3, 1.4, 3.55);
    for (let x = 19; x < 42; x += 1.7) if (r() < .75) B.b(x, z, rr(.5, 1.3), .08, rr(1.4, 2.4), 3.4, pk([0x8a7a5a, 0x6a3a30, 0x3a5a58, 0x9a8a6a]));
  }
  B.post(14, 58, SOD);

  // a Listener lamp, half dug out, still faintly awake
  B.b(40, 24, 6, 6, .02, .06, 0x1c1610);
  B.cyl(40, .9, 24, .5, 1.1, 2.6, 0x8a6a32, { rz: .55, seg: 8 }); B.cyl(39.2, 2.1, 24, 1, .6, .8, 0xa8843a, { rz: .55, seg: 8 }); K.sph(38.9, 2.6, 24, .9, .9, .9, 0x6ff0e0, { glow: 1.8 }); K.tor(38.9, 2.6, 24, .9, .07, 0xa8843a, f({ rz: .55, seg: 18, rs: 4 }));
  B.col(39.6, 24, 3.2, 2.4, 0, 3.2);
  for (const [x, z] of [[36, 27], [43, 26], [42, 20]]) B.b(x, z, rr(2, 3), rr(1.2, 2), 0, .35, 0x57422c, { ry: r() * 3 });
  B.beam(43.5, 0, 22, 42.6, 1.7, 22.6, .06, STEEL); B.col(43, 22.3, 1, .7, 0, 1.7); B.lamp(38.9, 3.2, 24, 0x6ff0e0);

  // Dominion survey stakes, straight as a ruler across other people's mud
  for (let x = 46; x <= 96; x += 5) { B.b(x, 68, .14, .14, 0, 1.5, 0x8f8aa0); B.col(x, 68, .2, .2, 0, 1.5); B.b(x + .3, 68, .5, .05, 1.15, 1.45, 0xa06bff, { glow: 1.6 }); if (x < 96) B.b(x + 2.5, 68, 5, .03, .95, .98, 0xa06bff, { glow: .7 }); }
  B.solid(94, 62, 1.6, 1.2, 0, 1.3, 0x2b2b35); B.sign('DOMINION SURVEY', 4.5, '#c9b0ff', 94, 1.9, 62.65, 0, { boost: .9 });

  // marked finds out on the flats, and where the welcoming party waits
  [[-90, 68], [2, 73], [93, -38], [-88, -70]].forEach(([x, z], i) => { B.b(x + 1.2, z, .12, .12, 0, 1.6, 0xc9b896); B.col(x + 1.2, z, .2, .2, 0, 1.6); B.b(x + 1.55, z, .6, .05, 1.2, 1.6, SOD, { glow: 1.5 }); B.b(x, z, 1.6, 1.3, 0, .12, 0x57422c, { ry: r() * 3 }); B.spot('dig' + (i + 1), x, z); });
  [[-78, -66], [-86, -56], [-74, -73]].forEach(([x, z], i) => B.spot('ambush' + (i + 1), x, z));

  // loose junk, kept clear of everything a job sends you to
  for (const [x, z] of [[-44, 40], [-38, 66], [10, 44], [16, 34], [-4, 40], [24, -44], [88, 10], [-70, -28]]) { B.solid(x, z, 1.8, 1.8, 0, 1.4, pk([RUST, 0x55585a, 0x6a5a3a])); B.cyl(x + 2, .7, z + .6, .65, .65, 1.4, pk([RUST, 0x4f6a64]), { seg: 10 }); B.col(x + 2, z + .6, 1.3, 1.3, 0, 1.4); }
  B.post(-52, 16, SOD); B.post(32, 8, SICK);

  // walk graph: a grid over the flats, then the way through the tally house door, the sluice bridge and the arrival spot
  for (let x = -90; x <= 90; x += 12) for (let z = -72; z <= 72; z += 12) B.node(x, z);
  B.node(HX, HZ + 10); B.node(HX, HZ + 6.7, .2); B.node(HX, HZ + 3, .2); B.node(HX - 3, HZ + .5, .2); B.node(HX + 5, HZ + .5, .2);
  B.node(16, -30); B.node(16, -18); B.node(54, 40);
}

// ------------------------------------------------------------ moving parts: the bucket wheel and the lumps on the belt
const LUMP = 3;
function movers(group) {
  const W = new Kit(), R = 10.4;
  for (const s of [-1, 1]) { W.tor(0, 0, s * 1.4, R - 1, .4, RUST, f({ seg: 28, rs: 4 })); for (let i = 0; i < 6; i++) W.box(0, 0, s * 1.4, .45, (R - 1) * 2, .3, IRON, f({ rz: i * PI / 6 })); }
  for (let i = 0; i < 12; i++) { const a = i * PI / 6, x = Math.cos(a) * R, y = Math.sin(a) * R; W.box(x, y, 0, 1.8, 2.2, 3.8, i % 3 ? 0x6a5a30 : 0x8a4a28, f({ rz: a })); W.box(x * .93, y * .93, 0, 1.2, 1.4, 3.2, MUD, f({ rz: a })); }
  const wheel = W.build(); wheel.position.set(4, 11, -66);
  const L = new Kit(), r = rng(4411);
  for (let x = -39; x < 4; x += LUMP) L.box(x + r(), 1.25 + r() * .1, 18 + (r() - .5), .5 + r() * .8, .3 + r() * .4, .5 + r() * .7, [0x2a2119, 0x57422c, 0x8a8f94, 0xc9b896][Math.floor(r() * 4)], f({ ry: r() * 3 }));
  const lumps = L.build({ cast: false });
  group.add(wheel, lumps);
  return { wheel, lumps };
}

let place = null, moving = null, t = 0;
// Builds the district, gives it collision and walkers, and returns the place for G.places
export function buildSilt() {
  const B = builder(); build(B); const pl = B.done(), X = pl.x, Z = pl.z; moving = movers(pl.group); roots.city.add(pl.group);
  addProvider('city', (x, z, r, o) => { if (Math.abs(x - X) < r + 170 && Math.abs(z - Z) < r + 170) for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); });
  pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); addNamed(pl); for (const n of pl.npcs) if (G.npcs[n.id]) G.npcs[n.id].name = SILT_NAMES[n.id];
  return (place = pl);
}
export function updateSilt(camPos, dt) {
  if (!place) return;
  place.group.visible = place.pos.distanceTo(camPos) < 2500; if (!place.group.visible) return;
  t += dt; moving.wheel.rotation.z = -t * .22; moving.lumps.position.x = (t * .9) % LUMP;
}
