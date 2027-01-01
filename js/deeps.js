// The Undercroft: pump tunnels and cellars beside the Silt, roofed over, with a syndicate den and a sealed Listener cell.
// Own rng stream and flat tints, so nothing elsewhere moves. No landing pad: its craft stay at `home` (the Silt).
import { THREE, G, V3, Kit, rng, sign } from './core.js';
import { roots, addProvider } from './world.js';
import { linkNodes, populate, addNamed } from './crowd.js';
import { LOOKS } from './people.js';
import { LINES } from './lines.js';
import { CODEX } from './journal.js';

const PI = Math.PI, H = 5.5;
// y -848: on-foot rescue starts below -860 and the city floor is -900, so the floor cannot go under the Silt's -850 deck.
// The next block south (cz 3) keeps it clear of the Silt and its piles.
export const DEEPS = { id: 'deeps', name: 'The Undercroft', cx: -2, cz: 3, y: -848, folk: 4, blurb: 'Pump tunnels under the city. Dry in places, discreet in all of them.' };
export const DEEP_NAMES = { lusk: 'Corvina Lusk', ferrin: 'Dob Ferrin' };
Object.assign(LOOKS, {
  lusk: { ...LOOKS.sable, species: 'horned', skin: 0x8a5a62, coat: 0x3a2430, coat2: 0xd9a441, sash: 0xd9a441, height: 1.84, hairStyle: -1 },
  ferrin: { ...LOOKS.grist, species: 'crested', skin: 0x9a9480, bone: 0xd8cbb0, coat: 0x40505a, coat2: 0xe0622d, vest: 0x2a3438, beard: false, height: 1.62, build: 0.9 },
});
Object.assign(LINES, {
  deeps: ['Speak up. No, on second thoughts, do not.', 'The damp gets into everything. Mostly boots, then opinions.', 'I have not seen the sky since spring. I hear it is much the same.', 'Lusk keeps the peace down here. She charges for it, but she keeps it.', 'There is a shut door at the far end. It was shut from the other side. Think about that, or do not.'],
});
const E = (cat, id, title, text) => ({ id, cat, title, text });
for (const e of [
  E('places', 'deeps', 'The Undercroft', 'Old pump tunnels beside the Silt. The pumps gave up, the Syndicate moved in, and one door at the far end stayed shut.'),
  E('people', 'lusk', 'Corvina Lusk', 'Runs the den in the Undercroft. Counts everything twice and forgives nothing under fifty credits.'),
  E('people', 'ferrin', 'Dob Ferrin', 'Keeps the old pumps, in the sense that nobody has taken them away from him.'),
]) CODEX[e.id] = e;

const f = (o = {}) => ({ ...o, flat: true });
const AMB = 0xffa63a, SICK = 0x9dff5a, TEAL = 0x3fd0c8, BRICK = 0x54423a, STONE = 0x66707a, DARK = 0x221e1c, IRON = 0x4a443c, RUST = 0x7a4228, WOOD = 0x6a4c34, CHALK = 0xd8d4c4;

function builder() {
  const X = (DEEPS.cx + .5) * 320, Y = DEEPS.y, Z = (DEEPS.cz + .5) * 320, K = new Kit(), group = new THREE.Group(), boxes = [], nodes = [], npcs = [], spots = {}, lamps = [], signs = [];
  group.position.set(X, Y, Z);
  const box = (x0, x1, y0, y1, z0, z1) => ({ x0: X + x0, x1: X + x1, y0: Y + y0, y1: Y + y1, z0: Z + z0, z1: Z + z1 });
  const B = {
    K, group, box,
    b(x, z, w, d, y0, y1, c, o) { K.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, c, f(o)); },
    col(x, z, w, d, y0, y1) { boxes.push(box(x - w / 2, x + w / 2, y0, y1, z - d / 2, z + d / 2)); },
    solid(x, z, w, d, y0, y1, c, o) { B.b(x, z, w, d, y0, y1, c, o); B.col(x, z, w, d, y0, y1); },
    node(x, z) { nodes.push([X + x, Y, Z + z]); },
    npc(id, x, z, yaw) { npcs.push({ id, x: X + x, y: Y, z: Z + z, yaw, role: 'vendor' }); },
    spot(name, x, z) { spots[name] = { x: X + x, y: Y, z: Z + z }; },
    // a ceiling strip with its light
    lamp(x, z, c) { B.b(x, z, 2.4, .5, H - .15, H, c, { glow: 1.8 }); if (lamps.length < 14) lamps.push([X + x, Y + 4.4, Z + z, c]); },
    sign(text, w, color, x, y, z, ry = 0) { const m = sign(text, w, color); m.material.side = THREE.FrontSide; m.position.set(x, y, z); m.rotation.y = ry; group.add(m); signs.push(m); },
    // A room's walls stand outside its floor rectangle; doors = {n,s:[x0,x1], w,e:[z0,z1]} leave gaps
    room(x0, x1, z0, z1, doors, c) {
      const run = (a, b, gap, wall) => { if (!gap) return wall(a, b); if (gap[0] > a) wall(a, gap[0]); if (b > gap[1]) wall(gap[1], b); };
      for (const [side, z] of [['n', z0 - .5], ['s', z1 + .5]]) run(x0, x1, doors[side], (a, b) => B.solid((a + b) / 2, z, b - a, 1, 0, H, c));
      for (const [side, x] of [['w', x0 - .5], ['e', x1 + .5]]) run(z0, z1, doors[side], (a, b) => B.solid(x, (a + b) / 2, 1, b - a, 0, H, c));
    },
    done() {
      const hull = K.build({ split: 2.5, pack: true }); group.add(hull); group.userData.detail = hull.userData.detail; group.userData.far = [...(hull.userData.detail ? [hull.userData.detail] : []), ...signs];
      group.traverse(m => { if (m.isMesh && m.material.map) m.castShadow = false; });
      return { id: DEEPS.id, name: DEEPS.name, blurb: DEEPS.blurb, zone: 'city', under: true, home: 'silt', x: X, y: Y, z: Z, pos: V3(X, Y, Z), seed: 1291, folk: DEEPS.folk, group, boxes, pads: [], nodes, npcs, spots, lamps, parked: [] };
    },
  };
  return B;
}

function build(B) {
  const r = rng(83311), K = B.K, rr = (a, b) => a + r() * (b - a), pk = a => a[Math.floor(r() * a.length)];
  // the block: floor, roof, outer shell and the piles under it (to the city floor, 52 m down)
  B.solid(0, -1, 92, 106, -2, 0, DARK); B.solid(0, -1, 92, 106, H, H + 1, DARK);
  B.room(-45, 45, -53, 51, { s: [-8, -4] }, IRON);
  for (const x of [-40, 0, 40]) for (const z of [-48, 0, 46]) B.solid(x, z, 3, 3, -52, -2, DARK);
  // rooms and tunnels
  B.room(-10, 10, 31, 50, { n: [-3, 3], s: [-8, -4] }, BRICK);                                       // lift hall
  B.room(-3, 3, 7, 30, { n: [-3, 3], s: [-3, 3] }, BRICK);                              // south tunnel
  B.room(-16, 16, -14, 6, { n: [-3, 3], s: [-3, 3], w: [-7, -1], e: [-7, -1] }, STONE); // cistern
  B.room(17, 23, -7, -1, { w: [-7, -1], e: [-7, -1] }, BRICK);
  B.room(24, 44, -16, 10, { w: [-7, -1] }, 0x4a2a30);                                   // den
  B.room(-23, -17, -7, -1, { w: [-7, -1], e: [-7, -1] }, BRICK);
  B.room(-44, -24, -16, 10, { e: [-7, -1] }, 0x3f4a44);                                 // pump gallery
  B.room(-3, 3, -27, -15, { n: [-3, 3], s: [-3, 3] }, BRICK);
  B.room(-12, 12, -52, -28, { s: [-3, 3] }, 0x8a98a8);                                  // the listening cell
  B.solid(0, 30.5, 6, 1, 4, H, BRICK);                                                  // lintel under the name
  // worn paving and ceiling ribs
  for (let i = 0; i < 220; i++) B.b(rr(-43, 43), rr(-51, 49), rr(1, 3), rr(1, 3), 0, .008 + (i % 6) * .003, pk([0x2e2824, 0x3a322c, 0x34302c, 0x40362e]));
  for (let z = 10; z < 30; z += 6) B.b(0, z, 6, .5, H - .35, H, WOOD);
  for (const x of [-10, 0, 10]) B.b(x, -4, .6, 20, H - .4, H, IRON);

  // lift hall: an open car against the far wall, and what people left while waiting
  for (const s of [-1, 1]) B.solid(s * 2, 49, .3, .3, 0, H, 0x59605c);
  B.b(0, 49, 4.4, 1.6, .02, .06, IRON); B.b(0, 49.7, 3.6, .1, .4, 3.6, 0x35302c); B.b(0, 49.6, 1.4, .06, 3.9, 4.2, AMB, { glow: 1.5 });
  for (const [x, z] of [[8.6, 48], [8.6, 46], [-8.6, 33]]) B.solid(x, z, 1.8, 1.8, 0, 1.5, pk([RUST, 0x55585a, WOOD]));
  B.sign('THE UNDERCROFT', 5.6, '#ffa63a', 0, 4.4, 31.1, 0);
  B.spot('lift', 0, 47); B.spot('spawn', 0, 40); B.lamp(0, 42, AMB); B.lamp(0, 19, 0xffc070);

  // cistern: an old waterline on the walls, pillars, a channel with paper boats that never left
  for (const x of [-15.95, 15.95]) { B.b(x, -11, .08, 6, 2.2, 2.4, 0x3a5a4a); B.b(x, 2.5, .08, 7, 2.2, 2.4, 0x3a5a4a); }
  for (const [x, z] of [[-4.5, -8], [4.5, -8], [-11, 1], [11, 1]]) { B.solid(x, z, 1, 1, 0, H, STONE); B.b(x, z, 1.1, 1.1, 2.2, 2.4, 0x3a5a4a); }
  B.b(0, 4, 30, 1.4, .02, .04, 0x2a5a4a, { glow: .5 });
  for (let i = 0; i < 7; i++) K.taper(rr(-13, 13), .13, 4 + rr(-.3, .3), .5, .18, .22, 1.3, .3, CHALK, f({ ry: rr(-.5, .5) }));
  // the drop: a floor grate in the corner
  for (let i = 0; i < 6; i++) B.b(-13.6 + i * .45, -11.5, .12, 2.4, .02, .08, IRON);
  B.spot('drop', -12.4, -11.5);
  [[7, -10], [-6, 0], [11, -3]].forEach(([x, z], i) => B.spot('ambush' + (i + 1), x, z));
  // three counterweights, and above each a carved hand that says how it should sit: fist (pull), palm (push), fist (pull)
  [[6, false], [9, true], [12, false]].forEach(([x, palm], i) => {
    B.solid(x, -13.6, 1.2, .8, 0, 1.2, IRON); B.b(x, -13.1, .16, .5, 1.2, 1.9, RUST); B.b(x, -12.85, .5, .2, 1.8, 2, AMB, { glow: .8 });
    B.b(x, -13.96, .8, .06, 2.8, 3.5, CHALK);
    if (palm) for (let k = -2; k <= 2; k++) B.b(x + k * .18, -13.96, .11, .06, 3.5, 4.1 - Math.abs(k) * .1, CHALK); else B.b(x, -13.92, .8, .06, 3.2, 3.3, DARK);
    B.spot('weight' + (i + 1), x, -12.2);
  });
  B.lamp(-7, -4, 0xbfe0d0); B.lamp(7, -4, AMB);

  // the den: counter, shelves of other people's property, tables, a board of debts
  B.solid(37, -4, 1.2, 10, 0, 1.1, WOOD); B.b(37, -4, 1.5, 10.3, 1.1, 1.18, 0x8a6a48);
  for (let z = -8; z <= 0; z += 2) B.b(37, z + rr(-.4, .4), .24, .24, 1.18, 1.55, pk([SICK, AMB, TEAL]), { glow: .8 });
  B.solid(43.4, -4, 1.2, 12, 0, 3.6, 0x3a2a22); for (let y = .7; y < 3.4; y += .9) for (let z = -9.6; z < 2; z += .9) if (r() < .8) B.b(42.7, z, .3, rr(.3, .7), y, y + rr(.3, .7), pk([0x8f8aa0, 0xc9b896, RUST, 0x2b6e73, 0xd9a441]));
  for (const [x, z] of [[28, 6], [34, -14.6]]) { B.solid(x, z, 1.8, 1.8, 0, 1, WOOD); B.b(x, z, .3, .3, 1, 1.35, AMB, { glow: 1 }); }
  B.b(33, 9.95, 6, .08, 1.4, 3.4, 0x1c2420); for (let y = 1.7; y < 3.2; y += .35) for (let x = 30.6; x < 35.4; x += .5) if (r() < .6) B.b(x, 9.9, .28, .03, y, y + .07, CHALK);
  // Dominion plating, filed for resale
  for (const [x, z] of [[42, 8], [42, 6]]) { B.solid(x, z, 1.8, 1.8, 0, 1.4, 0x2b2b35); B.b(x, z, 1.85, .2, .9, 1.1, 0xa06bff, { glow: .7 }); }
  B.sign('NO CREDIT. NO NAMES.', 6, '#9dff5a', 43.9, 4.4, 5, -PI / 2);
  B.npc('lusk', 39, -4, -PI / 2); B.npc('ferrin', 30, 6, PI); B.spot('counter', 35.6, -4); B.lamp(31, -4, AMB); B.lamp(39, -8, SICK);

  // pump gallery: dead pumps, three cocks chalked with strokes (two, three, one), and a bed somebody meant to return to
  for (const [x, z] of [[-30, 5], [-40, 5]]) { K.cyl(x, 1.4, z, 1.5, 1.7, 2.8, RUST, f({ seg: 12 })); K.cyl(x, 3.1, z, .9, .9, .6, IRON, f({ seg: 10 })); B.col(x, z, 3.2, 3.2, 0, 3.4); }
  [[-28, 2], [-34, 3], [-40, 1]].forEach(([x, n], i) => {
    B.solid(x, -15.2, 1.4, 1.4, 0, 1.3, IRON); K.tor(x, 1.6, -14.4, .5, .09, AMB, f({ seg: 14, rs: 5 })); B.b(x + 1, -15.8, .3, .3, 0, H, RUST);
    for (let k = 0; k < n; k++) B.b(x - (n - 1) * .22 + k * .44, -15.96, .14, .06, 2.4, 3.3, CHALK);
    B.spot('cock' + (i + 1), x, -13.4);
  });
  B.solid(-42.6, -11, 2, 3.4, 0, .5, 0x55463a); B.b(-42.6, -11.6, 1.8, 2, .5, .6, 0x6a3a30); B.b(-42.6, -9.8, 1.2, .6, .5, .7, CHALK); B.b(-40.8, -9.4, .4, .4, 0, .25, IRON);
  for (let i = 0; i < 34; i++) B.b(-43.96, -12 + (i % 12) * .42 + Math.floor(i % 12 / 5) * .2, .05, .08, 3 - Math.floor(i / 12) * .7, 3.5 - Math.floor(i / 12) * .7, CHALK);
  B.sign('PUMP GALLERY 3', 5, '#c9b896', -24.1, 4.3, 4, -PI / 2);
  B.lamp(-34, -8, SICK); B.lamp(-34, 4, 0xbfe0d0); B.lamp(0, -21, 0x88c8c0);

  // the listening cell: mats in a ring, unlit niches, one bowl still faintly awake
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; B.b(Math.sin(a) * 6.5, -40 + Math.cos(a) * 6.5, 1.4, 1.4, .02, .1, i === 6 ? 0x6a3a30 : 0x4f5a68, { ry: a }); }
  B.solid(0, -42, 1.6, 1.6, 0, 1, STONE); K.cyl(0, 1.15, -42, .6, .3, .3, 0x8a6a32, f({ seg: 10 })); K.sph(0, 1.35, -42, .4, .25, .4, TEAL, { glow: 1.6 });
  for (const s of [-1, 1]) for (let z = -48; z <= -34; z += 3.5) { B.b(s * 11.96, z, .06, 1.4, 1.4, 3, DARK); B.b(s * 11.8, z, .3, .5, 1.4, 1.7, 0x8a6a32); }
  for (let i = 0; i < 40; i++) B.b(rr(-11, 11), -51.96, rr(.1, .5), .05, 1 + (i % 8) * .4, 1.08 + (i % 8) * .4, 0x3a5a5a);
  B.spot('plinth', 0, -40); B.lamp(0, -36, TEAL); B.lamp(0, -48, TEAL);

  // walk graph: none inside the sealed cell, so nobody strolls through its door
  for (const [x, z] of [[0, 40], [-6, 35], [6, 35], [-6, 45], [6, 45], [0, 33], [0, 28], [0, 18], [0, 9], [0, 0], [-8, 2], [8, 2], [-8, -10], [8, -10], [0, -12], [-13, -4], [13, -4],
    [20, -4], [27, -4], [32, -4], [32, 6], [40, -12], [40, 6], [30, -12], [-20, -4], [-27, -4], [-34, -4], [-34, 6], [-34, -11], [-41, -4], [0, -18], [0, -24]]) B.node(x, z);
}

// the cell door: its box leaves the provider once the weights have been set (see deepslife.js)
function door(B) {
  const K = new Kit();
  K.box(0, H / 2, 0, 6, H, .8, 0x6f7e8e, f()); for (let y = .7; y < H; y += 1.1) K.box(0, y, .42, 5.6, .14, .08, 0x444f60, f()); K.tor(0, 2.6, .45, 1, .08, TEAL, { glow: .8, seg: 24, rs: 4 });
  const m = K.build(); m.position.set(0, 0, -27.5); B.group.add(m);
  return { mesh: m, box: B.box(-3, 3, 0, H, -28, -27) };
}

let place = null, gate = null;
const open = () => !!G.flags.deeps?.gate;
export function buildDeeps() {
  const B = builder(); build(B); gate = door(B); const pl = B.done(), X = pl.x, Z = pl.z; for (const k of pl.boxes) if (k.y0 > pl.y + H - .01) k.noland = true; /* nobody parks on the roof */ roots.city.add(pl.group);
  addProvider('city', (x, z, r, o) => { if (Math.abs(x - X) > r + 60 || Math.abs(z - Z) > r + 60) return; for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); const g = gate.box; if (!open() && g.x1 > x - r && g.x0 < x + r && g.z1 > z - r && g.z0 < z + r) o.push(g); });
  pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); addNamed(pl); for (const n of pl.npcs) if (G.npcs[n.id]) G.npcs[n.id].name = DEEP_NAMES[n.id];
  return (place = pl);
}
const away = new Set();
export function updateDeeps(camPos, dt) {
  if (!place) return;
  place.group.visible = place.pos.distanceTo(camPos) < 420;
  // in the tunnels the districts above cannot be seen but would still be drawn: skip them (as the deep levels do), and bring them back on leaving
  // (the Silt lies 300 m off at the same depth, so being this low is not enough: the eye has to be between these walls)
  const walled = place.group.visible && camPos.y < -820 && Math.abs(camPos.x - place.x) < 62 && Math.abs(camPos.z - place.z) < 62;
  for (const q of G.places) {
    if (walled && q.zone === 'city' && !q.under && q.group?.visible) { q.group.visible = false; away.add(q); }
    else if (!walled && away.delete(q)) q.group.visible = true;
  }
  if (!place.group.visible) return;
  // the door climbs into the roof, out of sight above the ceiling
  const want = open() ? H + .2 : 0, y = gate.mesh.position.y; gate.mesh.position.y = y + Math.sign(want - y) * Math.min(Math.abs(want - y), dt * 1.6);
  gate.mesh.visible = gate.mesh.position.y < H;
}
