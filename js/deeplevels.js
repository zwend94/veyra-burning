// The deep levels: roofed tunnels, galleries and chambers at the city floor, joined to the Undercroft by its south culvert.
// Three places, one per 312 m tile along the street under the cz 3/4 chunk line (placeAt and the crowd name each part):
// Sumpward Reach (west: Rag Row, the Gutter Choir's den, the lifts to the Sump and Keelside), Culvert Cross (middle: the hub,
// the Drowned Gallery, the Pipe Chapel) and Stillwater (east: the Brass Hand's den, the Halden lift, the Listener hall).
// Every box stays between y -858 and -832, within 40 m of a chunk line outside chunk (-2,3), and out of every district chunk.
// Own rng streams and flat tints, so nothing elsewhere moves. No pads (`under`, craft wait at `home`).
import { THREE, G, V3, Kit, rng, sign, damp } from './core.js';
import { urbanMaterial, SURF } from './urban.js';
import { roots, addProvider } from './world.js';
import { linkNodes, populate, addNamed } from './crowd.js';
import { LOOKS, makePerson, animatePerson } from './people.js';
import { LINES } from './lines.js';
import { CODEX, bump, note, unlock } from './journal.js';
import { P, applyStats } from './player.js';
import { reachable } from './finds.js';
import { goto } from './safehouse.js';
import { flash, sparks } from './fx.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const PI = Math.PI, Y = -848, ZC = 1300, H = 5.5;
export const DEEP_TILES = [
  { id: 'sumpward', name: 'Sumpward Reach', x: -798, home: 'sump', folk: 4, seed: 1471, blurb: 'Rag stalls and old lift shafts below the Sump. The Gutter Choir sings here, for a fee.' },
  { id: 'cross', name: 'Culvert Cross', x: -486, home: 'silt', folk: 4, seed: 1483, blurb: 'Where the Undercroft culvert meets the long drain. Tea, gossip and a gallery that floods.' },
  { id: 'stillwater', name: 'Stillwater', x: -174, home: 'halden', folk: 2, seed: 1499, blurb: 'The east end of the drain. The Brass Hand keeps a den here, and past it a door nobody opens.' },
];
export const DEEP_IDS = DEEP_TILES.map(t => t.id);
export const DEEP_NAMES = { tarrow: 'Ambrose Tarrow', tibbet: 'Tibbet Marr', knuckle: 'Knuckle', sorrel: 'Sorrel', saffi: 'Saffi Corrow', brine: 'Brine', gast: 'Gast', wren: 'Wren', pellam: 'Pellam Dusk', yarrow: 'Yarrow Pike', hessel: 'Hessel' };
// the lifts: [district, tile, spot at the bottom, label going up, label coming down, arrival facing (x, z)]
export const DEEP_LIFTS = [
  ['sump', 'sumpward', 'lift_sump', 'Lift up to the Sump', 'Lift down to Sumpward Reach', 1, 0],
  ['keelside', 'sumpward', 'lift_keel', 'Lift up to Keelside', 'Lift down to Sumpward Reach', 1, 0],
  ['halden', 'stillwater', 'lift_halden', 'Freight lift up to Halden Terrace', 'Freight lift down to Stillwater', 0, -1],
];
const BRASS = 0xb08a3a, CHOIR = 0x3fa89a;
// whoever owes the Brass Hand this time stands at one of these spots while the job runs (G.flags.deepl.debtor names it)
const DEBTOR = { debtor_a: { ...LOOKS.marsh, coat: 0x5a4a6a, coat2: 0xc9b896 }, debtor_b: { ...LOOKS.pim, coat: 0x3a5a4a, coat2: 0xd9a441 }, debtor_c: { ...LOOKS.grist, species: 'human', skin: 0xc48a64, coat: 0x6a3a2a, beard: false, build: 1, height: 1.74 } };
Object.assign(LOOKS, {
  tarrow: { ...LOOKS.grist, species: 'human', skin: 0xa8704e, hair: 0x2a2018, hairStyle: 0, coat: 0x5a3e1c, coat2: BRASS, vest: 0x2e2216, beard: true, height: 1.88, build: 1.2 },
  tibbet: { ...LOOKS.pim, species: 'finned', skin: 0x7a9aa0, fin: 0xd9a441, coat: 0x4a3a2a, coat2: BRASS, hat: 'band', hatColor: 0x2e2216, height: 1.6, build: 0.88 },
  knuckle: { ...LOOKS.thug, coat2: BRASS, hatColor: BRASS },
  sorrel: { ...LOOKS.thug, species: 'horned', skin: 0x8a5a4a, coat2: BRASS, hat: null, beard: false, height: 1.9 },
  saffi: { ...LOOKS.sable, species: 'crested', skin: 0x8d9a86, bone: 0xd8cbb0, coat: 0x24302e, coat2: CHOIR, sash: CHOIR, height: 1.76 },
  brine: { ...LOOKS.quill, skin: 0x5f8890, fin: 0x9ad06a, coat: 0x34444a, coat2: 0x9ad06a, height: 1.66 },
  gast: { ...LOOKS.thug, coat2: CHOIR, hatColor: CHOIR, skin: 0x8a6048 },
  wren: { ...LOOKS.thug, species: 'crested', skin: 0x8d9478, coat2: CHOIR, hat: null, beard: false, height: 1.74, build: 1 },
  pellam: { ...LOOKS.marsh, coat: 0x6a5a3a, coat2: 0xffa63a, height: 1.7 },
  yarrow: { ...LOOKS.grist, species: 'horned', skin: 0x7a6a5a, coat: 0x34443e, coat2: 0x9dff5a, hat: 'goggles', beard: false, height: 1.8 },
  hessel: { ...LOOKS.ledger, skin: 0x9aa0a8, coat: 0x4f5a68, coat2: 0x88c8c0, glow: 0x7fd6d0, height: 1.72 },
});
Object.assign(LINES, {
  sumpward: ['The lifts still run. Nobody knows who pays for them, and nobody asks twice.', 'Rag Row sells everything twice: once to you, once back to the owner.', 'If you hear singing, keep walking. If it stops, walk faster.', 'The Sump drips on us. We drip on nobody. That is the only advantage.'],
  cross: ['Pellam\'s tea is mostly pipe water. The other part is why you keep drinking it.', 'The gallery floods when the city flushes. The city flushes when it likes.', 'Follow the drain east and you reach the Brass Hand. Follow it further and you reach nothing at all.', 'Somebody chalked a hand on the culvert wall. Somebody else chalked a smaller hand inside it.'],
  stillwater: ['Tarrow lends at a rate the Dominion would call ambitious.', 'That door at the end hums at night. Hessel says it is listening.', 'The freight lift goes up to Halden. Mind your fingers; it does not.', 'Nobody has opened the far door in my lifetime. Several have tried with crowbars.'],
});
const E = (cat, id, title, text) => ({ id, cat, title, text });
for (const e of [
  E('places', 'sumpward', 'Sumpward Reach', 'The west end of the long drain, under the Sump. Rag stalls, two old lifts and the den of the Gutter Choir.'),
  E('places', 'cross', 'Culvert Cross', 'Where the Undercroft\'s culvert meets the long drain. A tea stall, a basin of doubtful water and a gallery that floods.'),
  E('places', 'stillwater', 'Stillwater', 'The east end of the drain. A freight lift to Halden, the Brass Hand\'s den, and a door with no handle on this side.'),
  E('hush', 'stillhall', 'The Hall of Still Water', 'A Listener hall under the long drain. Its doors open to a push of the Hush, its bridges to a pull. The air in it will not hold a jet.'),
  E('hush', 'still_echo', 'Echo: Still Water', 'A pool that does not ripple when the hall shakes. Someone kneels beside it and says: the quiet does not hide you, it holds you.'),
  E('people', 'tarrow', 'Ambrose Tarrow', 'Keeps the Brass Hand, a den that lends, collects and deals cards. Forgives nothing, but will reschedule.'),
  E('people', 'tibbet', 'Tibbet Marr', 'Fence to the Brass Hand. Can price anything by weight, smell or the look on its owner.'),
  E('people', 'saffi', 'Saffi Corrow', 'Leads the Gutter Choir, a den that sings the tolls it charges. Plays dice like a hymn: slowly, then all at once.'),
  E('people', 'brine', 'Brine', 'Fence to the Gutter Choir. Takes goods, gives credits, forgets faces on request.'),
  E('people', 'pellam', 'Pellam Dusk', 'Keeps the tea stall at Culvert Cross and the lamps along the drain, when the oil comes.'),
  E('people', 'yarrow', 'Yarrow Pike', 'Pump warden of the Drowned Gallery. Has drained it forty times and expects to drain it forty more.'),
  E('people', 'hessel', 'Hessel', 'An archive automaton who walked down from somewhere and sat beside the far door to listen. It has not finished.'),
]) CODEX[e.id] = e;

const f = (o = {}) => ({ ...o, flat: true });
const AMB = 0xffa63a, SICK = 0x9dff5a, TEAL = 0x3fd0c8, BRICK = 0x54423a, STONE = 0x66707a, PALE = 0x8a98a8, DARK = 0x221e1c, IRON = 0x4a443c, RUST = 0x7a4228, WOOD = 0x6a4c34, CHALK = 0xd8d4c4, MOSS = 0x3a5a4a;

// The drains are old brick with the damp showing, over worn flags; iron and timber keep their own grain.
const DRAINS = { surface: { grime: 1, brick: [.62, .2], paving: 1.3, puddles: .4, damp: .5, moss: [0x2f4636, .55], panel: [2.4, 1.6, .4] } };
const FLAGS = 0x4b443d, FACING = new Map([[BRICK, SURF.masonry], [STONE, SURF.masonry], [PALE, SURF.masonry], [IRON, SURF.metal], [RUST, SURF.metal], [WOOD, SURF.wood], [FLAGS, SURF.paving]]);

// ------------------------------------------------------------ builder (local coordinates: tile centre on the street line, floor top y=0)
function builder(def) {
  const X = def.x, Z = ZC, K = new Kit(), group = new THREE.Group(), boxes = [], nodes = [], npcs = [], spots = {}, lamps = [], signs = [];
  group.position.set(X, Y, Z);
  const box = (x0, x1, y0, y1, z0, z1) => ({ x0: X + x0, x1: X + x1, y0: Y + y0, y1: Y + y1, z0: Z + z0, z1: Z + z1 });
  const B = {
    K, group, box, X, Z,
    b(x, z, w, d, y0, y1, c, o) { K.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, c, f({ surf: o?.glow ? 0 : FACING.get(c), ...o })); },
    col(x, z, w, d, y0, y1) { const k = box(x - w / 2, x + w / 2, y0, y1, z - d / 2, z + d / 2); boxes.push(k); return k; },
    solid(x, z, w, d, y0, y1, c, o) { B.b(x, z, w, d, y0, y1, c, o); return B.col(x, z, w, d, y0, y1); },
    node(x, z) { nodes.push([X + x, Y, Z + z]); },
    npc(id, x, z, yaw) { npcs.push({ id, x: X + x, y: Y, z: Z + z, yaw, role: 'vendor' }); },
    spot(name, x, z, y = 0) { spots[name] = { x: X + x, y: Y + y, z: Z + z }; },
    lamp(x, z, c, h = H) { B.b(x, z, 2.4, .5, h - .15, h, c, { glow: 1.8 }); if (lamps.length < 14) lamps.push([X + x, Y + Math.max(4.4, h - 1), Z + z, c]); },
    sign(text, w, color, x, y, z, ry = 0) { const m = sign(text, w, color); m.material.side = THREE.FrontSide; m.position.set(x, y, z); m.rotation.y = ry; group.add(m); signs.push(m); },
    // Walls stand outside the floor rectangle; doors = {n,s:[x0,x1], w,e:[z0,z1]} or 'open' for a whole side.
    // Gaps run from the floor to 5 m with a lintel above; o.y0 < 0 drops the walls into a pit, closed below the floor.
    // North and south walls span the floor's width; west and east ones take the corners, unless the side beside them is open.
    room(x0, x1, z0, z1, doors, c, h = H, o = {}) {
      const wy = o.y0 || 0, open = s => doors[s] === 'open';
      const run = (a, b, gap, wall) => { if (gap === 'open') return; if (wy < 0) wall(a, b, wy, 0); if (!gap) return wall(a, b, 0, h); if (gap[0] > a) wall(a, gap[0], 0, h); if (b > gap[1]) wall(gap[1], b, 0, h); if (h > 5.05) wall(gap[0], gap[1], 5, h); };
      for (const [s, z] of [['n', z0 - .5], ['s', z1 + .5]]) run(x0, x1, doors[s], (a, b, y0, y1) => B.solid((a + b) / 2, z, b - a, 1, y0, y1, c));
      const za = open('n') ? z0 : z0 - 1, zb = open('s') ? z1 : z1 + 1;
      for (const [s, x] of [['w', x0 - .5], ['e', x1 + .5]]) run(za, zb, doors[s], (a, b, y0, y1) => B.solid(x, (a + b) / 2, 1, b - a, y0, y1, c));
      if (o.floor !== false) B.solid((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 2, z1 - z0 + 2, -2, 0, FLAGS);
      B.solid((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 2, z1 - z0 + 2, h, h + 1, DARK).noland = true;
    },
    // paving scuffs and ceiling ribs along a run of tunnel
    wear(r, x0, x1, z0, z1, n, h = H) {
      for (let i = 0; i < n; i++) B.b(x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), 1 + r() * 2, 1 + r() * 2, 0, .008 + (i % 6) * .003, [0x2e2824, 0x3a322c, 0x34302c, 0x40362e][i % 4]);
      for (let x = x0 + 4; x < x1; x += 9) B.b(x, (z0 + z1) / 2, .5, z1 - z0, h - .35, h, WOOD);
    },
    // a pipe laid along x at height y, beside a wall
    pipe(x0, x1, z, y, rad, c) { K.cyl((x0 + x1) / 2, y, z, rad, rad, x1 - x0, c, f({ seg: 8, rz: PI / 2 })); },
    done() {
      const hull = K.build({ split: 2.5, staticBuffers: true, pack: true, mat: urbanMaterial(DRAINS) }); group.add(hull); group.userData.detail = hull.userData.detail; group.userData.far = [...(hull.userData.detail ? [hull.userData.detail] : []), ...signs];
      group.traverse(m => { if (m.isMesh && m.material.map) m.castShadow = false; });
      for (const k of boxes) if (k.y0 > Y + 5.4) k.noland = true; // nobody parks on the roofs or the lift heads
      return { id: def.id, name: def.name, blurb: def.blurb, zone: 'city', under: true, home: def.home, x: X, y: Y, z: Z, pos: V3(X, Y, Z), seed: def.seed, folk: def.folk, group, boxes, pads: [], nodes, npcs, spots, lamps, parked: [] };
    },
  };
  return B;
}
// A small moving part: its own mesh in the tile's group, and one box that follows it
function part(B, make, w, h, d) {
  const K = new Kit(); make(K); const m = K.build({ cast: false }); B.group.add(m);
  // Keep only the fixed tile origin in the moving part closure. Capturing B
  // would retain the full Stillwater construction buffers for the entire run.
  const { X, Z } = B, k = { x0: 0, x1: 0, y0: 0, y1: 0, z0: 0, z1: 0, on: true };
  return { m, k, set(x, y, z) { m.position.set(x, y, z); Object.assign(k, { x0: X + x - w / 2, x1: X + x + w / 2, y0: Y + y, y1: Y + y + h, z0: Z + z - d / 2, z1: Z + z + d / 2 }); } };
}

// ------------------------------------------------------------ Sumpward Reach (west)
function sumpward(B) {
  const r = rng(51907), K = B.K, rr = (a, b) => a + r() * (b - a), pk = a => a[Math.floor(r() * a.length)];
  // the twin lifts: one car to the Sump, one to Keelside, head frames on the roof
  B.room(-152, -121, -40, 6, { e: [-22, -16] }, IRON, 8);
  [[-30, 'THE SUMP', '#ffa63a', 'lift_sump'], [-4, 'KEELSIDE', '#9dff5a', 'lift_keel']].forEach(([z, name, col, key]) => {
    for (const s of [-1, 1]) B.solid(-150.4, z + s * 2.2, .3, .3, 0, 8, 0x59605c);
    B.b(-150.4, z, 2.6, 4.4, .02, .06, IRON); B.b(-151.9, z, .1, 3.6, .4, 3.6, 0x35302c); B.b(-151.85, z, .06, 1.4, 3.9, 4.2, AMB, { glow: 1.5 });
    B.sign(name, 4, col, -151.8, 5.4, z, PI / 2); B.spot(key, -147, z);
    B.b(-149, z, 5, 5, 9, 15.5, DARK); B.b(-149, z, 5.4, 5.4, 15.5, 16, IRON); B.b(-146.4, z, .2, 2, 12, 12.4, col === '#ffa63a' ? AMB : SICK, { glow: 1.4 });
  });
  for (const [x, z] of [[-126, 2], [-126, -36], [-124, -33.4]]) B.solid(x, z, 2, 1.8, 0, pk([1, 1.4]), pk([RUST, WOOD, 0x55585a]));
  B.solid(-136, 3.6, 6, 1, 0, .45, WOOD); B.solid(-136, -37.4, 6, 1, 0, .45, WOOD);
  B.lamp(-136, -30, AMB, 8); B.lamp(-136, -4, 0xffc070, 8); B.spot('spawn', -138, -14);
  for (const [x, z] of [[-140, -34], [-140, -19], [-140, 0], [-130, -28], [-130, -10], [-127, -19]]) B.node(x, z);

  // the long drain, west run
  B.room(-120, -101, -22, -16, { w: 'open', e: 'open' }, BRICK); B.wear(r, -120, -101, -22, -16, 12); B.node(-110, -19);
  // Rag Row: stalls under awnings along the north wall
  B.room(-100, -10, -44, -14, { w: [-22, -16], e: [-22, -16] }, 0x4a4038, 6.5); B.wear(r, -100, -10, -44, -14, 40, 6.5);
  for (const x of [-90, -76, -62, -48, -34, -20]) {
    B.solid(x, -39, 6, 1.4, 0, 1, WOOD); B.b(x, -39, 6.3, 1.6, 1, 1.08, 0x8a6a48);
    B.b(x, -40.5, 7, 4, 3, 3.15, pk([0x7a3a2a, 0x3a5a6a, 0x6a6a2a, 0x5a3a5a, 0x2b6e73])); for (const s of [-1, 1]) B.solid(x + s * 3.3, -38.2, .2, .2, 0, 3, IRON);
    for (let k = 0; k < 5; k++) B.b(x - 2.4 + k * 1.2 + rr(-.2, .2), -39 + rr(-.3, .3), rr(.3, .6), rr(.3, .5), 1.08, 1.08 + rr(.2, .6), pk([0x8f8aa0, 0xc9b896, RUST, 0x2b6e73, 0xd9a441, 0x55585a]));
    B.b(x, -43.9, 5, .06, 1.4, 2.8, pk([0x5a4a3a, 0x3a3a4a, 0x4a3a2a]));
  }
  for (const [x, z] of [[-94, -15.6], [-58, -15.6], [-30, -15.4]]) B.solid(x, z, 1.8, 1.2, 0, 1.2, pk([RUST, WOOD]));
  B.sign('RAG ROW', 4, '#c9b896', -99.4, 4.4, -30, PI / 2);
  B.lamp(-72, -30, AMB, 6.5); B.lamp(-34, -30, 0xffc070, 6.5);
  for (const x of [-90, -75, -60, -45, -30, -15]) { B.node(x, -32); B.node(x, -19); }
  B.spot('debtor_a', -48, -34); [[-62, -26], [-34, -26], [-48, -19]].forEach(([x, z], i) => B.spot('brawl_a' + i, x, z));

  // the long drain, east run, with the Choir's door on its north side
  B.room(-9, 156, -22, -16, { w: 'open', e: 'open', n: [62, 68] }, BRICK); B.wear(r, -9, 156, -22, -16, 70);
  B.pipe(-9, 156, -21.6, 4.6, .18, RUST); B.pipe(-9, 61, -16.4, 3.9, .12, 0x59605c); B.pipe(69, 156, -16.4, 3.9, .12, 0x59605c);
  for (let x = 4; x < 156; x += 26) B.b(x, -16.05, 1.2, .1, 2.4, 2.6, MOSS, { glow: .4 });
  B.lamp(20, -19, 0xffc070); B.lamp(95, -19, AMB); B.lamp(140, -19, 0xbfe0d0);
  for (let x = 0; x <= 150; x += 22) B.node(x, -19);

  // the Gutter Choir: organ pipes behind the boss, a dice table, the fence's counter
  B.room(40, 100, -56, -24, { s: [62, 68] }, 0x2f3c3a, 7); B.wear(r, 40, 100, -56, -24, 30, 7);
  B.solid(70, -54.5, 14, 2, 0, 1.2, 0x24302e); for (let i = 0; i < 11; i++) K.cyl(64 + i * 1.2, 1.2 + (2 + Math.sin(i) * 1.2) / 2 + 1, -55, .22, .22, 2 + Math.sin(i) * 1.2 + 2, i % 3 ? 0x8a7a5a : 0x6a5a3a, f({ seg: 8 }));
  B.b(70, -55.9, 13, .08, 5.4, 5.7, CHOIR, { glow: 1.2 });
  B.solid(56, -38, 3, 2, 0, .9, 0x2a3a30); B.b(56, -38, 2.6, 1.6, .9, .94, 0x1f5a4a); B.b(55.6, -38.2, .16, .16, .94, 1.1, CHALK); B.b(56.3, -37.8, .16, .16, .94, 1.1, CHALK);
  for (const [x, z] of [[54, -39.8], [58, -39.8], [56, -35.8]]) B.b(x, z, .5, .5, 0, .45, WOOD);
  B.solid(92, -40, 1.2, 10, 0, 1.1, WOOD); B.b(92, -40, 1.5, 10.3, 1.1, 1.18, 0x8a6a48);
  B.solid(99.2, -40, .8, 12, 0, 3.4, 0x3a2a22); for (let y = .7; y < 3.2; y += .9) for (let z = -45.4; z < -34.6; z += .9) if (r() < .8) B.b(98.6, z, .3, rr(.3, .7), y, y + rr(.3, .6), pk([0x8f8aa0, 0xc9b896, RUST, 0x2b6e73, 0xd9a441]));
  B.sign('THE GUTTER CHOIR', 6, '#3fd0c8', 75, 3.2, -21.9, 0);
  B.npc('saffi', 70, -50, 0); B.npc('brine', 95.4, -40, -PI / 2); B.npc('gast', 58.5, -28, 0); B.npc('wren', 71.5, -28, 0);
  B.spot('dice', 56, -35.6); B.spot('fence2', 90.4, -40); B.lamp(60, -42, CHOIR, 7); B.lamp(84, -46, AMB, 7);
  for (const [x, z] of [[65, -30], [48, -30], [82, -30], [47, -48], [84, -50], [65, -42]]) B.node(x, z);
}

// ------------------------------------------------------------ Culvert Cross (middle)
function cross(B) {
  const r = rng(51913), K = B.K, rr = (a, b) => a + r() * (b - a), pk = a => a[Math.floor(r() * a.length)];
  // the culvert from the Undercroft's south wall (world z 1172), through the cleared block
  B.room(-2, 2, -128, -25, { n: 'open', s: 'open', w: [-98, -94] }, BRICK); // the west door leads out to the Long Drain Road (drain-road.js)
  B.wear(r, -2, 2, -128, -26, 30);
  K.cyl(1.95, 4.4, -76.5, .16, .16, 103, RUST, f({ seg: 8, rx: PI / 2 })); K.cyl(-1.95, 4.9, -76.5, .1, .1, 103, 0x59605c, f({ seg: 6, rx: PI / 2 }));
  for (let z = -120; z < -28; z += 16) B.b(0, z, 1.6, .3, H - .12, H, 0x88c8c0, { glow: .9 });
  B.b(0, -76.5, .5, 103, .005, .02, 0x2a5a4a, { glow: .35 });
  B.sign('CROSS THIS WAY', 3, '#c9b896', -1.95, 2.4, -118, PI / 2);
  B.lamp(0, -108, 0xbfe0d0); B.lamp(0, -56, AMB); B.spot('culvert', 0, -118); B.node(0, -40);

  // the hub: a basin of doubtful water, a tea stall, benches and a notice board
  B.room(-16, 16, -24, 14, { n: [-2, 2], w: [-22, -16], e: [-22, -16] }, STONE, 8); B.wear(r, -16, 16, -24, 14, 36, 8);
  K.cyl(0, .45, -2, 3.8, 4, .9, STONE, f({ seg: 16 })); K.cyl(0, .91, -2, 3.4, 3.4, .03, 0x2a5a4a, { glow: .5, seg: 16 }); B.col(0, -2, 7.2, 7.2, 0, .9);
  B.solid(0, -2, .8, .8, .9, 2.6, IRON); B.b(0, -2, 1, 1, 2.6, 2.8, TEAL, { glow: 1 });
  B.solid(10, 9, 6, 1.2, 0, 1.05, WOOD); B.b(10, 9, 6.3, 1.5, 1.05, 1.12, 0x8a6a48); K.cyl(8.6, 1.35, 9, .3, .34, .45, 0x8a6a32, f({ seg: 10 })); B.b(8.6, 9, .2, .2, 1.6, 1.7, AMB, { glow: 1.2 });
  for (const x of [9.6, 10.6, 11.6]) B.b(x, 9, .16, .16, 1.12, 1.3, CHALK);
  B.b(10, 9.6, 7, 3, 3.1, 3.25, 0x7a3a2a); for (const s of [-1, 1]) B.solid(10 + s * 3.2, 10.2, .2, .2, 0, 3.1, IRON);
  B.solid(-10, 9.5, 5, 1, 0, .45, WOOD); B.solid(-10, -12, 5, 1, 0, .45, WOOD);
  B.b(-15.95, 0, .08, 8, 1.4, 3.2, 0x1c2420); for (let y = 1.7; y < 3; y += .35) for (let z = -3.4; z < 3.6; z += .6) if (r() < .55) B.b(-15.9, z, .03, .4, y, y + .07, CHALK);
  B.sign('CULVERT CROSS', 6, '#ffa63a', 0, 6.4, -23.9, 0);
  B.npc('pellam', 10, 11.3, PI); B.spot('tea', 10, 7.2); B.spot('spawn', 0, 6);
  B.lamp(-7, -8, AMB, 8); B.lamp(7, 3, 0xffc070, 8);
  for (const [x, z] of [[0, -18], [-11, -19], [11, -19], [-11, -2], [11, -4], [-3, 10.5], [0, 5.5]]) B.node(x, z);

  // the long drain, west: a run, the Drowned Gallery, a run to Sumpward
  B.room(-55, -17, -22, -16, { w: 'open', e: 'open' }, BRICK); B.wear(r, -55, -17, -22, -16, 14); B.node(-36, -19);
  B.room(-130, -56, -24, 16, { w: [-22, -16], e: [-22, -16] }, 0x3f4a44, 7); B.wear(r, -130, -56, -24, 16, 46, 7);
  [[-115, 0xc87533], [-93, 0x6a7a8a], [-71, 0x5aa05a]].forEach(([x, band], i) => {
    K.cyl(x, 1.6, 13, 1.5, 1.7, 3.2, RUST, f({ seg: 12 })); K.cyl(x, 3.5, 13, .9, .9, .6, IRON, f({ seg: 10 })); B.col(x, 13, 3.3, 3.3, 0, 3.8);
    K.cyl(x, 2.4, 13, 1.75, 1.75, .3, band, f({ seg: 12 })); K.tor(x, 1.5, 11.15, .6, .09, AMB, f({ seg: 14, rs: 5 })); B.b(x, 11.1, .14, .14, .9, 2.1, IRON);
    B.b(x + 2.3, 15.9, .3, .3, 0, 7, RUST); B.b(x, 15.95, 1.6, .06, 4.2, 4.6, band, { glow: .6 });
    B.spot('pump' + (i + 1), x, 9.4);
  });
  B.b(-93, -23.9, 12, .08, 1.6, 3.6, 0x1c2420); for (let i = 0; i < 6; i++) B.b(-98 + i * 2, -23.85, .5, .05, 2.2 + (i % 3) * .3, 2.6 + (i % 3) * .3, i < 2 ? SICK : AMB, { glow: .7 });
  for (const x of [-122, -100, -84, -62]) { B.b(x, -23.6, .5, .5, 3.4, 7, 0x59605c); B.b(x, -23.2, .6, .2, 3.2, 3.4, MOSS, { glow: .4 }); }
  B.sign('DROWNED GALLERY', 6, '#9dff5a', -93, 5.4, -23.9, 0);
  B.npc('yarrow', -62, 8, -PI / 2); B.lamp(-110, -4, 0xbfe0d0, 7); B.lamp(-76, -4, SICK, 7);
  for (const [x, z] of [[-122, -19], [-106, -19], [-90, -19], [-74, -19], [-62, -19], [-112, 2], [-93, 3], [-76, 2]]) B.node(x, z);
  B.room(-156, -131, -22, -16, { w: 'open', e: 'open' }, BRICK); B.wear(r, -156, -131, -22, -16, 10); B.node(-143, -19);
  [[-108, -2], [-90, -12], [-76, 6]].forEach(([x, z], i) => B.spot('rat' + i, x, z));

  // the long drain, east, past the Pipe Chapel
  B.room(17, 156, -22, -16, { w: 'open', e: 'open', s: [62, 74] }, BRICK); B.wear(r, 17, 156, -22, -16, 60);
  B.pipe(17, 156, -21.6, 4.6, .18, RUST); for (let x = 30; x < 156; x += 26) B.b(x, -21.95, 1.2, .1, 2.4, 2.6, MOSS, { glow: .4 });
  B.room(62, 74, -15, -5, { n: 'open' }, 0x4a3a3a, 4.6);
  B.solid(68, -6, 6, 1.2, 0, .9, 0x3a2a22); for (let i = 0; i < 9; i++) B.b(65.6 + i * .6, -6 + rr(-.3, .3), .08, .08, .9, .9 + rr(.15, .3), AMB, { glow: 1.6 });
  for (let i = 0; i < 14; i++) B.b(63 + r() * 10, -5.1, .05, .3, 1.2 + r() * 2.4, 1.6 + r() * 2.4, pk([0x8a6a32, CHALK, RUST]));
  B.lamp(68, -10, AMB, 4.6); B.lamp(40, -19, 0xffc070); B.lamp(118, -19, 0xbfe0d0);
  B.spot('debtor_b', 68, -9); [[58, -19], [78, -19], [68, -17]].forEach(([x, z], i) => B.spot('brawl_b' + i, x, z));
  for (const x of [30, 50, 68, 90, 110, 130, 150]) B.node(x, -19); B.node(68, -11);
}

// ------------------------------------------------------------ Stillwater (east) and the Listener hall
function stillwater(B) {
  const r = rng(51929), K = B.K, rr = (a, b) => a + r() * (b - a), pk = a => a[Math.floor(r() * a.length)];
  B.room(-156, -20, -22, -16, { w: 'open', e: 'open', n: [-128, -122], s: [-72, -66] }, BRICK); B.wear(r, -156, -20, -22, -16, 50);
  B.pipe(-156, -20, -21.6, 4.6, .18, RUST); B.lamp(-100, -19, 0xffc070); B.lamp(-40, -19, 0x88c8c0);
  for (let x = -150; x <= -30; x += 20) B.node(x, -19); B.node(-125, -19);

  // the Brass Hand: a dais under a brass hand, a card table, the fence's shelves
  B.room(-150, -96, -56, -24, { s: [-128, -122] }, 0x4a3a22, 6.5); B.wear(r, -150, -96, -56, -24, 30, 6.5);
  B.solid(-123, -54.5, 12, 2, 0, .45, 0x3a2a1a);
  B.b(-123, -55.9, 1.6, .1, 2.6, 4.4, BRASS, { glow: .9 }); for (let k = 0; k < 4; k++) B.b(-123.6 + k * .4, -55.9, .26, .1, 4.4, 5.3 - Math.abs(k - 1.5) * .25, BRASS, { glow: .9 }); B.b(-122.2, -55.9, .3, .1, 3.2, 4, BRASS, { glow: .9 });
  B.solid(-110, -38, 3, 2, 0, .9, 0x3a2a1a); B.b(-110, -38, 2.6, 1.6, .9, .94, 0x2a5a32); for (let k = 0; k < 4; k++) B.b(-111 + k * .6, -38, .3, .42, .94, .96, CHALK);
  for (const [x, z] of [[-112, -39.8], [-108, -39.8], [-110, -35.8]]) B.b(x, z, .5, .5, 0, .45, WOOD);
  B.solid(-142, -40, 1.2, 10, 0, 1.1, WOOD); B.b(-142, -40, 1.5, 10.3, 1.1, 1.18, 0x8a6a48);
  B.solid(-149.2, -40, .8, 12, 0, 3.4, 0x3a2a22); for (let y = .7; y < 3.2; y += .9) for (let z = -45.4; z < -34.6; z += .9) if (r() < .8) B.b(-148.6, z, .3, rr(.3, .7), y, y + rr(.3, .6), pk([0x8f8aa0, 0xc9b896, RUST, 0x2b6e73, 0xd9a441]));
  B.sign('THE BRASS HAND', 6, '#d9a441', -114, 3.2, -21.9, 0);
  B.npc('tarrow', -123, -50.4, 0); B.npc('tibbet', -145, -40, PI / 2); B.npc('knuckle', -131.5, -28, 0); B.npc('sorrel', -118.5, -28, 0);
  B.spot('cards', -110, -35.6); B.spot('fence1', -140.4, -40); B.lamp(-123, -44, BRASS, 6.5); B.lamp(-104, -32, AMB, 6.5);
  for (const [x, z] of [[-125, -30], [-138, -30], [-104, -30], [-136, -50], [-104, -50], [-123, -40]]) B.node(x, z);

  // the freight lift to Halden
  B.room(-84, -54, -14, 12, { n: [-72, -66] }, IRON, 7); B.wear(r, -84, -54, -14, 12, 16, 7);
  for (const s of [-1, 1]) B.solid(-69 + s * 2.4, 10.6, .3, .3, 0, 7, 0x59605c);
  B.b(-69, 10.6, 4.6, 2.6, .02, .06, IRON); B.b(-69, 11.9, 3.8, .1, .4, 3.6, 0x35302c); B.b(-69, 11.85, 1.4, .06, 3.9, 4.2, AMB, { glow: 1.5 });
  B.b(-69, 9.5, 5, 5, 8, 15.5, DARK); B.b(-69, 9.5, 5.4, 5.4, 15.5, 16, IRON);
  B.sign('HALDEN TERRACE', 4.4, '#ffa63a', -69, 5.4, 11.95, PI);
  for (const [x, z] of [[-81, 8], [-81, 6], [-57, -10]]) B.solid(x, z, 1.8, 1.8, 0, 1.4, pk([RUST, WOOD, 0x55585a]));
  B.solid(-78, -9, 5, 1, 0, .45, WOOD);
  B.spot('lift_halden', -69, 7.6); B.spot('spawn', -69, 2); B.lamp(-69, -2, AMB, 7);
  B.spot('debtor_c', -60, 2); [[-77, -2], [-60, -8], [-74, 4]].forEach(([x, z], i) => B.spot('brawl_c' + i, x, z));
  for (const [x, z] of [[-69, -8], [-78, 3], [-60, 4]]) B.node(x, z);
  B.npc('hessel', -27, -17.4, -PI / 2);

  // ---- the Hall of Still Water. No walk nodes past its door, so nobody strolls in.
  B.room(-19, -1, -32, -6, { w: [-22, -16], e: [-22, -16] }, PALE, 7);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; B.b(-9.5 + Math.sin(a) * 4.5, -26 + Math.cos(a) * 2.2, 1.2, 1.2, .02, .08, 0x4f5a68, { ry: a }); }
  for (const z of [-31.95, -6.05]) for (let x = -17; x < -1; x += 3) { B.b(x, z, 1.2, .06, 1.4, 3, DARK); B.b(x, z + (z < -19 ? .1 : -.1), .5, .3, 1.4, 1.7, 0x8a6a32); }
  for (const [x, z] of [[-15, -10], [-4, -10]]) { K.cyl(x, .5, z, .5, .3, .3, 0x8a6a32, f({ seg: 10 })); K.sph(x, .7, z, .35, .2, .35, TEAL, { glow: 1.4 }); }
  B.sign('SIT. BE STILL. THEN SPEAK.', 6, '#88c8c0', -1.05, 6, -19, -PI / 2); B.lamp(-10, -19, TEAL, 7);

  // chasm: a twenty-metre pit, steps down on the near side, a bridge in the pit and a counterweight across it
  B.room(1, 60, -34, -4, { w: [-22, -16], e: [-22, -16] }, STONE, 14, { floor: false, y0: -9 });
  B.solid(9.5, -19, 17, 30, -9, 0, DARK); B.solid(49, -19, 22, 30, -9, 0, DARK); B.solid(28, -19, 20, 30, -10, -8, 0x1a1816);
  for (let i = 0; i < 15; i++) B.solid(18 + 1.3 * (i + .5), -32.2, 1.3, 3.2, -8, -.5 - .5 * i, STONE);
  for (const x of [18.1, 37.9]) B.b(x, -19, .2, 30, -.1, .02, CHALK);
  B.b(47, -28, 14, .3, .02, .1, IRON); B.b(47, -29.6, 14, .3, .02, .1, IRON); B.b(39.5, -28.8, 3, 3, -.05, .01, 0x0e0c0c);
  for (const x of [20, 36]) for (const z of [-21.6, -16.4]) { B.b(x, z, .3, .3, 13, 14, IRON); K.tor(x, 12.6, z, .5, .1, IRON, f({ seg: 12, rs: 4, ry: PI / 2 })); B.b(x, z, .08, .08, 1, 12.4, 0x59605c); }
  // a fist above the weight: pull it toward you
  B.b(59.95, -28.8, .06, 1.2, 6, 7, CHALK); for (let k = 0; k < 4; k++) B.b(59.95, -29.25 + k * .3, .06, .22, 7, 7.35, CHALK);
  B.sign('THE BRIDGE COMES TO THOSE WHO CALL IT', 7, '#88c8c0', 59.95, 10, -19, -PI / 2);
  B.lamp(9, -19, TEAL, 14); B.lamp(49, -19, 0xbfe0d0, 14);

  // the stone hall: a groove, a socket, a palm above it, a grate on the way on
  B.room(62, 95, -42, 0, { w: [-22, -16], e: [-22, -16] }, PALE, 9);
  B.b(78, -21, 1.2, 22, .005, .02, DARK); for (const z of [-31.6, -28.4]) B.b(78, z, 3.4, .2, .01, .04, TEAL, { glow: .7 }); for (const x of [76.4, 79.6]) B.b(x, -30, .2, 3.4, .01, .04, TEAL, { glow: .7 });
  B.b(78, -41.95, 1.4, .06, 4, 5.4, CHALK); for (let k = -2; k <= 2; k++) B.b(78 + k * .3, -41.95, .2, .06, 5.4, 6.3 - Math.abs(k) * .15, CHALK);
  B.lamp(78, -21, 0xbfe0d0, 9);

  // the leap hall: a gap of 13.5 m, past a jump with a dash (about 11.7 m) and within a leap (about 16); the sanctum and its echo beyond
  B.room(97, 150, -36, -2, { w: [-22, -16] }, PALE, 12, { floor: false, y0: -9 });
  B.solid(108, -19, 24, 34, -9, 0, DARK); B.solid(126.75, -19, 13.5, 34, -10, -8, 0x1a1816); B.solid(141.75, -19, 16.5, 34, -9, 0, DARK);
  for (let i = 0; i < 15; i++) B.solid(120 + .9 * (i + .5), -34, .9, 3.2, -8, -.5 - .5 * i, STONE);
  for (const x of [120.1, 133.4]) B.b(x, -19, .2, 34, -.1, .02, CHALK);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; B.b(143 + Math.sin(a) * 4.5, -19 + Math.cos(a) * 4.5, 1.2, 1.2, .02, .08, i === 4 ? 0x6a3a30 : 0x4f5a68, { ry: a }); }
  B.solid(143, -19, 1.6, 1.6, 0, 1, STONE); K.cyl(143, 1.12, -19, .62, .32, .24, 0x8a6a32, f({ seg: 10 }));
  for (const s of [-1, 1]) for (let x = 134; x <= 148; x += 3.5) { B.b(x, -19 + s * 16.95, 1.4, .06, 1.4, 3, DARK); B.b(x, -19 + s * 16.8, .5, .3, 1.4, 1.7, 0x8a6a32); }
  for (let i = 0; i < 40; i++) B.b(149.95, -34 + r() * 30, .05, rr(.1, .5), 1 + (i % 8) * .4, 1.08 + (i % 8) * .4, 0x3a5a5a);
  B.sign('THE QUIET CARRIES YOU', 6, '#88c8c0', 96.95, 9, -27, PI / 2);
  B.spot('echo', 143, -19, 1.4); B.lamp(108, -19, 0xbfe0d0, 12); B.lamp(141, -19, TEAL, 12);
}

// ------------------------------------------------------------ the hall's moving parts and its puzzle
const HALL = { door: [-19.5, -19], weight: [[54, -28.8], [41.2, -28.8]], stone: [78, -12, -30], echo: [143, -19] };
const state = () => (G.flags.deepl ||= {});
let tiles = [], hall = null, water = null, lastPush = 0, lastPull = 0, still = false, edge = false, debtor = null;
function hallParts(B) {
  const door = part(B, K => { K.box(0, 2.5, 0, 1, 5, 6, 0x6f7e8e, f()); for (let y = .7; y < 5; y += 1.1) K.box(-.52, y, 0, .08, .14, 5.6, 0x444f60, f()); K.tor(-.55, 2.6, 0, .9, .08, TEAL, { glow: .8, seg: 24, rs: 4, ry: PI / 2 }); }, 1, 5, 6);
  const deck = K => { K.box(0, .25, 0, 20, .5, 5, 0x5a6470, f()); for (let x = -9; x <= 9; x += 2) K.box(x, .51, 0, .12, .02, 5, 0x3a4450, f()); for (const s of [-1, 1]) K.box(0, .95, s * 2.4, 20, .12, .12, IRON, f()); K.box(0, .53, 0, 19.6, .02, .2, TEAL, { glow: .6 }); };
  const bridge = part(B, deck, 20, .5, 5), back = part(B, K => { K.box(0, .25, 0, 13.5, .5, 4, 0x5a6470, f()); K.box(0, .53, 0, 13.2, .02, .2, TEAL, { glow: .6 }); }, 13.5, .5, 4);
  const weight = part(B, K => { K.box(0, 1.5, 0, 2.4, 3, 2.4, IRON, f()); K.box(0, 3.1, 0, 1.2, .2, 1.2, RUST, f()); K.box(0, 1.5, 1.22, .8, .8, .04, AMB, { glow: .9 }); K.box(0, 8.6, 0, .12, 11, .12, 0x59605c, f()); }, 2.4, 3, 2.4);
  const stone = part(B, K => { K.box(0, 1.3, 0, 2.6, 2.6, 2.6, 0x7a8490, f()); for (const s of [-1, 1]) K.box(s * 1.31, 1.3, 0, .04, 1.6, 1.6, CHALK, f()); K.box(0, 2.61, 0, 1.2, .02, 1.2, TEAL, { glow: .6 }); }, 2.6, 2.6, 2.6);
  const grate = part(B, K => { for (let z = -2.6; z <= 2.6; z += .65) K.box(0, 2.5, z, .16, 5, .16, IRON, f()); for (const y of [.6, 2.5, 4.4]) K.box(0, y, 0, .2, .2, 6, RUST, f()); }, 1, 5, 6);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.34, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x7fd6d0).multiplyScalar(2.2) })); orb.position.set(HALL.echo[0], 1.6, HALL.echo[1]); B.group.add(orb);
  const s = state();
  const v = { door: s.door ? H + .3 : 0, bridge: s.bridge ? 0 : -7.7, weight: s.bridge ? 1 : 0, stone: s.sz ?? HALL.stone[1], grate: s.stone ? 5.3 : 0, back: s.echo ? 0 : -7.7 };
  return { door, bridge, back, weight, stone, grate, orb, v, parts: [door, bridge, back, weight, stone, grate] };
}
function poseHall(dt) {
  const s = state(), v = hall.v, go = (k, want, rate) => { v[k] += Math.sign(want - v[k]) * Math.min(Math.abs(want - v[k]), rate * dt); };
  go('door', s.door ? H + .3 : 0, 1.6); go('bridge', s.bridge && v.weight > .95 ? 0 : -7.7, 2); go('weight', s.bridge ? 1 : 0, .5); go('stone', s.sz ?? HALL.stone[1], 4); go('grate', s.stone ? 5.3 : 0, 1.4); go('back', s.echo ? 0 : -7.7, 2);
  const [w0, w1] = HALL.weight, t = v.weight;
  hall.door.set(HALL.door[0], v.door, HALL.door[1]); hall.door.m.visible = v.door < H; hall.door.k.on = v.door < 4.5;
  hall.bridge.set(28, v.bridge - .5, -19); hall.back.set(126.75, v.back - .5, -19);
  hall.weight.set(w0[0] + (w1[0] - w0[0]) * t, -1.4 * Math.max(0, t * 3 - 2), w0[1]);
  hall.stone.set(HALL.stone[0], s.stone ? -.3 : 0, v.stone);
  hall.grate.set(95.5, v.grate, -19); hall.grate.m.visible = v.grate < 5; hall.grate.k.on = v.grate < 4.2;
  hall.orb.visible = !s.echo; hall.orb.position.y = 1.7 + Math.sin(G.time * 2) * .15;
}

function build(def) {
  const B = builder(def); ({ sumpward, cross, stillwater })[def.id](B);
  const extra = def.id === 'stillwater' ? hallParts(B) : def.id === 'cross' ? floodPart(B) : null;
  const pl = B.done(); // Keep the finished tile, not its builder and duplicate Kit buffers.
  if (def.id === 'stillwater') hall = extra; if (def.id === 'cross') water = extra;
  return pl;
}
function floodPart(B) { const K = new Kit(); K.box(0, 0, 0, 73, .05, 39, 0x1d3a36, { glow: .32 }); for (let i = 0; i < 30; i++) K.box((i * 37 % 70) - 35, .03, (i * 23 % 36) - 18, .8, .01, .08, 0x4a8a7a, { glow: .6 }); const m = K.build({ cast: false }); m.position.set(-93, .7, -4); B.group.add(m); return { m, y: .7 }; }

// Coarse buckets along x, so a collision query reads a handful of boxes
function bucket(pl) {
  const S = 24, map = new Map(), X0 = pl.x - 200;
  for (const k of pl.boxes) for (let i = Math.floor((k.x0 - X0) / S); i <= Math.floor((k.x1 - X0) / S); i++) { if (!map.has(i)) map.set(i, []); map.get(i).push(k); }
  return (x, z, r, o) => {
    if (Math.abs(x - pl.x) > r + 180 || Math.abs(z - pl.z) > r + 180) return;
    const seen = new Set();
    for (let i = Math.floor((x - r - X0) / S); i <= Math.floor((x + r - X0) / S); i++) for (const k of map.get(i) || []) if (!seen.has(k) && k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) { seen.add(k); o.push(k); }
  };
}

export function buildDeepLevels() {
  tiles = DEEP_TILES.map(build);
  for (const pl of tiles) {
    roots.city.add(pl.group); addProvider('city', bucket(pl));
    pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); addNamed(pl); for (const n of pl.npcs) if (G.npcs[n.id]) G.npcs[n.id].name = DEEP_NAMES[n.id];
  }
  // the hall's moving parts take part in collision while they stand in the way
  const E = tiles[2];
  addProvider('city', (x, z, r, o) => { if (Math.abs(x - E.x) > r + 180 || Math.abs(z - E.z) > r + 180) return; for (const p of hall.parts) { const k = p.k; if (k.on !== false && k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); } });
  poseHall(1e3);
  return tiles;
}

// Travel: three lifts up to districts and back, with a frame at each top; the hall door's listening handle. Call after places and initLift.
export function initDeepLevels() {
  const place = id => G.places.find(p => p.id === id), K = new Kit(), fl = { flat: true }, tops = [];
  const frame = (x, y, z) => { for (const s of [-1, 1]) K.box(x + s * 1.5, y + 1.6, z - 1.2, .18, 3.2, .18, 0x59605c, fl); K.box(x, y + 3.2, z - 1.2, 3.2, .3, .3, 0x7a4228, fl); K.box(x, y + 2.8, z - 1.1, 1.8, .35, .08, 0x9dff5a, { glow: 1.6 }); K.box(x, y + .03, z, 3, .06, 2.6, 0x4a443c, fl); };
  for (const [did, tid, key, up, down, ox, oz] of DEEP_LIFTS) {
    const top = place(did), tile = place(tid), s = tile?.spots?.[key]; if (!top || !s) continue;
    const at = top.spots.spawn || top, list = top.links ? reachable(top) : top.nodes || [];
    const near = list.filter(n => { const d = Math.hypot(n[0] - at.x, n[2] - at.z); return d > 8 && d < 45 && G.handles.every(h => h.pos.distanceTo(V3(...n)) > 5) && tops.every(t => t.distanceTo(V3(...n)) > 6); })
      .sort((a, b) => Math.hypot(a[0] - at.x, a[2] - at.z) - Math.hypot(b[0] - at.x, b[2] - at.z))[0] || [at.x + 6, at.y, at.z + 6];
    // The Halden pad is itself a walk node. Anchor this door to Odessa's bay
    // instead of selecting the node nearest the pad; preserve the other lifts.
    const odessa = did === 'halden' && top.npcs.find(n => n.id === 'odessa');
    let hi = V3(...near);
    if (odessa) {
      const c = Math.cos(odessa.yaw), s = Math.sin(odessa.yaw);
      const x = odessa.x - (c + 7 * s), z = odessa.z - (-s + 7 * c);
      hi = V3(x - 18 * c, odessa.y, z + 18 * s);
      const label = sign('STILLWATER', 2.8, '#9dff5a');
      label.position.set(hi.x, hi.y + 3.45, hi.z - 1.08); roots.city.add(label);
      // The two frame posts are solid; the entrance and arrival stay clear.
      for (const dx of [-1.5, 1.5]) {
        const box = { x0: hi.x + dx - .09, x1: hi.x + dx + .09, y0: hi.y, y1: hi.y + 3.2, z0: hi.z - 1.29, z1: hi.z - 1.11 };
        addProvider('city', (x, z, r, out) => { if (Math.abs(x - hi.x) < r + 2 && Math.abs(z - hi.z) < r + 2) out.push(box); });
      }
    }
    tops.push(hi); frame(hi.x, hi.y, hi.z); tile.spots['top_' + did] = { x: hi.x, y: hi.y, z: hi.z };
    const ends = [{ pl: tile, front: V3(s.x, s.y, s.z), ox, oz }, { pl: top, front: hi, ox: 0, oz: 1 }];
    ends.forEach((e, i) => G.handles.push({ get zone() { return G.mode === 'foot' ? 'city' : ''; }, pos: e.front, r: 2.6, noBoard: did === 'halden' && i === 1, label: i ? down : up, lift: 0x9dff5a, peer: ends[1 - i].front, kind: 'lift', f: () => { if (G.heat >= 1) return ui.toast('The lift is held while a patrol is looking for you', 'bad'); audio.sfx('dock'); goto(ends[1 - i]); }, remove() { } }));
  }
  roots.city.add(K.build({ cast: false }));
  const E = place('stillwater'); if (!E) return;
  const pos = V3(E.x + HALL.door[0] - 3, Y, E.z + HALL.door[1]);
  G.handles.push({ get zone() { return G.mode === 'foot' && !state().door ? 'city' : ''; }, pos, r: 2.4, get label() { return G.flags.hush ? 'Listen at the door' : 'Touch the sealed door'; },
    f: () => ui.toast(G.flags.hush ? 'It is listening back. It wants a push, not a hand.' : 'Cold stone, and under it a hum like a held breath. It is not waiting for you. Not yet.', 'info'), remove() { } });
}

// ------------------------------------------------------------ every frame
const fwd = () => [-Math.sin(P.camYaw), -Math.cos(P.camYaw)];
function aimed(lx, lz, range, cone = .87) {
  const E = tiles[2], dx = E.x + lx - P.pos.x, dz = E.z + lz - P.pos.z, d = Math.hypot(dx, dz), [fx, fz] = fwd();
  return d < range && dx * fx + dz * fz > d * cone;
}
// where the player stands in the hall, in Stillwater's local coordinates
const local = () => { const E = tiles[2]; return [P.pos.x - E.x, P.pos.z - E.z, P.pos.y - Y]; };
const inRoom = (x0, x1, z0, z1) => { const [x, z, y] = local(); return x > x0 && x < x1 && z > z0 && z < z1 && y > -9 && y < 14; };
function pushed() {
  const s = state();
  if (!s.door && G.flags.hush && inRoom(-40, -19.6, -24, -14) && aimed(HALL.door[0], HALL.door[1], 10)) {
    s.door = 1; audio.sfx('dock'); flash(V3(tiles[2].x + HALL.door[0], Y + 2.5, tiles[2].z + HALL.door[1]), 4, 0x8fe8ff, .6, true);
    ui.toast('The door draws a breath, and lifts.', 'good'); unlock('stillhall'); note('Opened the Hall of Still Water'); G.api?.save?.(); return;
  }
  if (s.door && !s.stone && inRoom(61, 95, -42, 0) && aimed(HALL.stone[0], s.sz ?? HALL.stone[1], 16, .8)) {
    const [, fz] = fwd(), z = s.sz ?? HALL.stone[1];
    if (Math.abs(fz) < .5) return ui.toast('It shifts in its groove, and only along it.', 'info');
    s.sz = Math.max(HALL.stone[2], Math.min(HALL.stone[1], z + (fz < 0 ? -6 : 6))); audio.sfx('land', { vol: .8, pitch: .6 });
    if (s.sz <= HALL.stone[2]) { s.stone = 1; ui.toast('The stone drops into its socket. Somewhere a grate begins to climb.', 'good'); G.api?.save?.(); }
  }
}
function pulled(free) {
  const s = state();
  if (s.door && !s.bridge && inRoom(1, 38.5, -34, -4) && aimed(HALL.weight[0][0], HALL.weight[0][1], 50, .9)) {
    if (free) { if (P.focus < 25) { audio.sfx('empty', { vol: .4 }); return ui.toast('Not enough focus', 'info'); } P.focus -= 25; }
    s.bridge = 1; audio.sfx('dock'); sparks(V3(tiles[2].x + HALL.weight[0][0], Y + 1.5, tiles[2].z + HALL.weight[0][1]), 18, 0x8fe8ff, 8, .2, .4);
    ui.toast('The weight slides to you and drops. Chains run. Something rises out of the pit.', 'good'); G.api?.save?.(); return;
  }
  if (s.door && !s.stone && inRoom(61, 95, -42, 0) && aimed(HALL.stone[0], s.sz ?? HALL.stone[1], 16, .8)) {
    const [, fz] = fwd(); if (free) { if (P.focus < 25) return; P.focus -= 25; }
    if (Math.abs(fz) >= .5) s.sz = Math.max(HALL.stone[2], Math.min(HALL.stone[1], (s.sz ?? HALL.stone[1]) + (fz < 0 ? 6 : -6)));
  }
}
function echo() {
  const s = state(), E = tiles[2], dx = P.pos.x - E.x - HALL.echo[0], dz = P.pos.z - E.z - HALL.echo[1];
  if (s.echo || Math.hypot(dx, dz) > 2.2 || Math.abs(P.pos.y - (Y + 1.1)) > 2.5) return;
  s.echo = 1; const found = Array.isArray(G.flags.finds) ? G.flags.finds : (G.flags.finds = []); if (!found.includes('echo_still')) found.push('echo_still');
  applyStats(); P.focus = P.focusMax; bump('echoes'); unlock('still_echo'); note('Listener echo: Still Water'); audio.sfx('pickup');
  ui.banner('Still Water', CODEX.still_echo.text, 'narrative'); G.api?.save?.();
}
const away = new Set();
export function updateDeepLevels(camPos, dt) {
  if (!tiles.length) return;
  for (const pl of tiles) pl.group.visible = pl.pos.distanceTo(camPos) < 420;
  // down the drain the other districts cannot be seen but would still be drawn: skip them, as the Footings does, keeping this level's neighbours
  const walled = camPos.y < -820 && tiles.some(t => t.group.visible && Math.abs(camPos.x - t.x) < 200 && Math.abs(camPos.z - t.z) < 80);
  for (const q of G.places) {
    if (walled && q.zone === 'city' && !q.under && q.group?.visible) { q.group.visible = false; away.add(q); }
    else if (!walled && away.delete(q)) q.group.visible = true;
  }
  if (water) { const want = .02 + .68 * (state().flood ?? 1); water.y = damp(water.y, want, 1.2, dt); water.m.position.y = water.y; water.m.visible = water.y > .05 && tiles[1].group.visible; }
  tickDebtor(dt);
  if (!hall || !tiles[2].group.visible) return;
  const foot = G.zone === 'city' && G.mode === 'foot' && P.alive;
  if (foot && G.flags.hush) {
    if (P.pushCd > lastPush + .5) pushed();
    if (P.pullCd > lastPull + .2) pulled(P.pullCd < .5);
  }
  lastPush = P.pushCd; lastPull = P.pullCd;
  // the still air: no jet will light in the hall, so the gaps are crossed by the Hush or not at all
  const inside = foot && inRoom(1, 151, -43, 1);
  if (inside) { if (!still) ui.toast('Your pack coughs and dies in the still air.', 'info'); P.pack = 0; P.dry = true; } still = inside;
  if (foot && !state().echo && inRoom(114, 120, -36, -2)) { if (!edge) ui.toast('Too far to jump. Not too far to leap: jump, then jump again in the air.', 'info'); edge = true; } else if (!inRoom(97, 120, -36, -2)) edge = false;
  if (foot) echo();
  poseHall(dt);
}
function tickDebtor(dt) {
  const key = G.api?.busy?.() && state().debtor, pl = key && tiles.find(t => t.spots[key]);
  if ((debtor?.key || null) !== (pl ? key : null)) {
    if (debtor) roots.city.remove(debtor.g); debtor = null;
    if (pl) { const s = pl.spots[key], g = makePerson(DEBTOR[key] || LOOKS.marsh); g.position.set(s.x, s.y, s.z); roots.city.add(g); debtor = { key, g }; }
  }
  if (!debtor) return;
  const g = debtor.g, near = P.pos.distanceTo(g.position) < 9; g.visible = P.pos.distanceTo(g.position) < 120;
  if (near) g.rotation.y = Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z);
  if (g.visible) animatePerson(g, { speed: 0, talk: near }, dt);
}
// Read-only view for tests
export const deepState = () => ({ ...state(), water: water?.y, door: hall?.v.door, bridge: hall?.v.bridge, back: hall?.v.back, stone: hall?.v.stone, grate: hall?.v.grate });
export const deepHall = () => ({ ...HALL });
