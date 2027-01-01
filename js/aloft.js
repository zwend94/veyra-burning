// Upper atmosphere: four sky platforms between the cloud decks and orbit, the lanes of craft to and from orbit, and job props up there.
// Everything here draws from its own rng streams and builds with flat tints, so no district, tower or ship moves or changes colour.
import { THREE, G, V3, Kit, rng, mats, sign, clamp } from './core.js';
import { drawCrate, drawGoods } from './cargo-dress.js';
import { roots, addProvider } from './world.js';
import { linkNodes, populate, addNamed } from './crowd.js';
import { LOOKS } from './people.js';
import { LINES } from './lines.js';
import { CODEX } from './journal.js';

const PI = Math.PI, TOP = 5200;
export const ALOFT = [
  { id: 'tether', name: 'Tether Spire', x: 900, y: 2050, z: -700, folk: 10, blurb: 'Fuel, hot drinks and a very long way down. Pads open all hours.' },
  { id: 'drift', name: 'Driftmarket', x: -1500, y: 2650, z: 900, folk: 14, blurb: 'A market lashed to an old ore barge. It goes where the wind and the rent are kind.' },
  { id: 'skein', name: 'Skein Rig', x: 2400, y: 3450, z: 1900, folk: 5, blurb: 'Skimmers comb the cloud deck for ice and charge. Mind the hoses.' },
  { id: 'earshot', name: 'Earshot Post', x: -400, y: 4750, z: -2600, folk: 0, blurb: 'A Dominion listening post, stripped and left to drift. It still hums at night.' },
];
const NAMES = { vane: 'Vane', orlo: 'Orlo', kettle: 'Kettle' };
Object.assign(LOOKS, {
  vane: { ...LOOKS.deke, skin: 0x8a5a42, hair: 0xd9d2c4, coat: 0x2f8f8a, coat2: 0xff9a3a, trousers: 0x3a3d47, scarf: 0xe8dcc0, height: 1.74 },
  orlo: { ...LOOKS.trader, species: 'finned', skin: 0x7f9ab0, fin: 0xd9a441, coat: 0x6b1f4a, coat2: 0xd9a441, scarf: 0x2b6e73, height: 1.72 },
  kettle: { ...LOOKS.cobb, species: 'horned', skin: 0x9a6a50, coat: 0x4f6a70, coat2: 0x6ff0e0, hairStyle: -1, beard: false, height: 1.83 },
});
Object.assign(LINES, {
  tether: ['Fuel is cheaper down there. So is everything, and you have to be down there to buy it.', 'I came up for one cup and stayed for the view. Eleven years.', 'If you drop something, do not wait for it to land. It is a long wait.', 'Vane can land a barge on a coin. Vane cannot make coffee.'],
  drift: ['We moved forty kilometres overnight. The rent stayed exactly where it was.', 'Everything floats up here, prices included.', 'Do not lean on the rail. The rail has opinions about that.', 'Orlo will sell you anything. Some of it twice.'],
  skein: ['The deck below is full of ice and lightning. We sell both.', 'If a hose starts singing, step back. Further than that.', 'Kettle says the storm season is early. Kettle says that every season.'],
});
const E = (cat, id, title, text) => ({ id, cat, title, text });
for (const e of [
  E('places', 'tether', 'Tether Spire', 'A refuelling mast above the first cloud deck, held up by four lift fans and a great deal of optimism. The pads never close.'),
  E('places', 'drift', 'Driftmarket', 'An old ore barge that lost its engines and found a better trade. Stalls, lanterns and a strictly enforced lack of questions.'),
  E('places', 'skein', 'Skein Rig', 'A skimming rig that trails its hoses into the cloud deck for ice and stored charge. Loud when it rains, louder when it thunders.'),
  E('places', 'earshot', 'Earshot Post', 'A Dominion listening post near the edge of the air. Abandoned on paper, and visited far more often than that suggests.'),
  E('people', 'vane', 'Vane', 'Pad marshal at the Tether Spire. Talks every pilot down personally and remembers how each one landed.'),
  E('people', 'orlo', 'Orlo', 'A fixer at the Driftmarket. Knows where every crate came from and is prepared to forget for a fee.'),
  E('people', 'kettle', 'Kettle', 'Foreman of the Skein Rig. Measures the weather in burnt fingertips.'),
]) CODEX[e.id] = e;

// ------------------------------------------------------------ platform builder (local coordinates, deck top at y=0)
const UPV = V3(0, 1, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V3();
function builder(def) {
  const X = def.x, Y = def.y, Z = def.z, K = new Kit(), group = new THREE.Group(), boxes = [], nodes = [], npcs = [], spots = {}, lamps = [], pads = [], signs = [], local = [];
  group.position.set(X, Y, Z);
  const f = (o = {}) => ({ ...o, flat: true });
  const B = {
    K, pads, spots,
    b(x, z, w, d, y0, y1, c, o) { K.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, c, f(o)); },
    col(x, z, w, d, y0, y1, foot) { const k = { x0: X + x - w / 2, x1: X + x + w / 2, y0: Y + y0, y1: Y + y1, z0: Z + z - d / 2, z1: Z + z + d / 2 }; if (foot) k.foot = true; boxes.push(k); },
    // a loose case-sized block on a deck is a packing case, so it is drawn as one
    solid(x, z, w, d, y0, y1, c, o) { const h = y1 - y0; if (!o && Math.min(w, d, h) >= .7 && Math.max(w, d, h) <= 3 && Math.max(w, d, h) / Math.min(w, d, h) < 1.9) drawCrate(B.b, x, z, w, d, y0, y1, c); else B.b(x, z, w, d, y0, y1, c, o); B.col(x, z, w, d, y0, y1); },
    cyl(x, y, z, rt, rb, h, c, o = {}) { K.cyl(x, y, z, rt, rb, h, c, f({ seg: 10, ...o })); },
    beam(ax, ay, az, bx, by, bz, r, c, o = {}) { _v.set(bx - ax, by - ay, bz - az); const L = _v.length(); _e.setFromQuaternion(_q.setFromUnitVectors(UPV, _v.normalize())); K.cyl((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, r, r, L, c, f({ seg: 6, ...o, rx: _e.x, ry: _e.y, rz: _e.z })); },
    deck(x, z, w, d, c, trim, th = 3) { B.solid(x, z, w, d, -th, 0, c); B.b(x, z, w + .3, d + .3, -th * .6, -th * .35, trim, { glow: 1.2 }); },
    // edge fence: posts and a top bar to look at, a person-only wall to stop walkers stepping off
    fence(x0, z0, x1, z1, c) {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 6)), ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      B.b(mx, mz, ax ? L : .14, ax ? .14 : L, 1.05, 1.18, c); B.b(mx, mz, ax ? L : .06, ax ? .06 : L, .55, .62, c); for (let i = 0; i <= n; i++) B.b(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, .16, .16, 0, 1.1, c);
      B.col(mx, mz, ax ? L : .5, ax ? .5 : L, 0, 1.5, true);
    },
    ring(w, d, c) { const a = w / 2, b = d / 2; B.fence(-a, -b, a, -b, c); B.fence(-a, b, a, b, c); B.fence(-a, -b, -a, b, c); B.fence(a, -b, a, b, c); },
    pad(x, z, c) { B.solid(x, z, 16, 16, 0, .2, 0x3a3c44); K.tor(x, .24, z, 6.8, .16, c, f({ rx: PI / 2, glow: 1.6, seg: 32, rs: 3 })); for (const s of [-1, 1]) B.b(x + s * 7.4, z, .5, 6, .2, .26, c, { glow: 1.3 }); pads.push({ x: X + x, y: Y + .2, z: Z + z }); local.push([x, z]); },
    walk(x0, z0, x1, z1, s = 10, y = 0) { for (let x = x0; x <= x1 + .01; x += s) for (let z = z0; z <= z1 + .01; z += s) nodes.push([X + x, Y + y, Z + z]); },
    npc(id, x, z, yaw, y = 0) { npcs.push({ id, x: X + x, y: Y + y, z: Z + z, yaw, role: 'vendor' }); },
    spot(name, x, z, y = 0) { spots[name] = { x: X + x, y: Y + y, z: Z + z }; },
    lamp(x, y, z, c) { if (lamps.length < 14) lamps.push([X + x, Y + y, Z + z, c]); },
    post(x, z, c) { B.cyl(x, 2, z, .1, .14, 4, 0x2c2c32, { seg: 6 }); B.b(x, z, .55, .55, 3.9, 4.3, c, { glow: 1.6 }); B.col(x, z, .3, .3, 0, 4.2); B.lamp(x, 4.6, z, c); },
    sign(text, w, color, x, y, z, ry = 0, o) { const m = sign(text, w, color, o); m.material.side = THREE.FrontSide; m.position.set(x, y, z); m.rotation.y = ry; group.add(m); signs.push(m); },
    // ducted lift fan slung under the deck
    lift(x, z, y, r, c, glow) { B.cyl(x, y, z, r, r * .86, 4.4, c, { seg: 14 }); B.cyl(x, y - 2.3, z, r * .78, r * .78, .3, glow, { glow: 2.2, seg: 14 }); B.cyl(x, y + 2.3, z, r * 1.05, r * 1.05, .5, 0x2c2c32, { seg: 14 }); B.b(x, z, 1.4, 1.4, y + 2.4, -.5, c); },
    done() {
      const hull = K.build({ mat: mats.hull, split: 2.5, staticBuffers: true, pack: true }); group.add(hull); group.userData.detail = hull.userData.detail; group.userData.far = [...(hull.userData.detail ? [hull.userData.detail] : []), ...signs];
      group.traverse(m => { if (m.isMesh && m.material.map) m.castShadow = false; });
      const free = n => !boxes.some(b => b.x0 < n[0] + .7 && b.x1 > n[0] - .7 && b.z0 < n[2] + .7 && b.z1 > n[2] - .7 && b.y1 > n[1] + .3 && b.y0 < n[1] + 1.8) && !local.some(([x, z]) => Math.abs(n[0] - X - x) < 9.5 && Math.abs(n[2] - Z - z) < 9.5);
      return { id: def.id, name: def.name, blurb: def.blurb, zone: 'city', x: X, y: Y, z: Z, pos: V3(X, Y, Z), seed: 401 + ALOFT.indexOf(def) * 13, folk: def.folk, sky: true, group, boxes, pads, nodes: nodes.filter(free), npcs, spots, lamps, parked: [] };
    },
  };
  return B;
}

// ------------------------------------------------------------ the four platforms
const AMB = 0xff9a3a, TEAL = 0x6ff0e0, VIO = 0xa06bff, STEEL = 0x59636a, DARK = 0x2c2c32;
const BUILD = {
  tether(B) {
    B.deck(0, 0, 110, 110, 0x6e7078, AMB); B.ring(110, 110, STEEL);
    for (const s of [-1, 1]) { B.b(0, s * 22, 70, 1.2, 0, .04, 0xc9873f); B.b(s * 22, 0, 1.2, 70, 0, .04, 0xc9873f); }
    // the spire, banded, with a beacon on top and four mooring cables to the deck edges (never over a pad)
    B.solid(0, 0, 16, 16, 0, 6, 0x4f5a60); B.b(0, 0, 16.4, 16.4, 4.6, 5.2, AMB, { glow: 1.5 });
    for (let i = 0; i < 7; i++) { const y0 = 6 + i * 13, s = 9 - i * .8; B.b(0, 0, s, s, y0, y0 + 13, i % 2 ? 0x5a646c : 0x4f5a60); B.b(0, 0, s + .4, s + .4, y0 + 11.4, y0 + 12.2, AMB, { glow: 1.5 }); }
    B.col(0, 0, 9, 9, 6, 97); B.cyl(0, 100, 0, .35, .6, 6, DARK, { seg: 6 }); B.b(0, 0, 1.8, 1.8, 103, 104.8, 0xff3a22, { glow: 3 });
    for (const [x, z] of [[53, 0], [-53, 0], [0, 53], [0, -53]]) { B.beam(x * .05, 88, z * .05, x, 1, z, .22, 0x8a8f96); B.solid(x * .98, z * .98, 2, 2, 0, 1.2, DARK); }
    B.sign('TETHER SPIRE', 12, '#ff9a3a', 0, 12, 4.75, 0); B.sign('TETHER SPIRE', 12, '#ff9a3a', 4.75, 12, 0, PI / 2);
    B.pad(36, -36, AMB); B.pad(36, 36, AMB); B.pad(-36, 36, AMB);
    // fuel farm, its feed line from the spire, and a drinks kiosk
    for (const [x, z] of [[-40, -40], [-30, -42], [-40, -30]]) { B.cyl(x, 4.5, z, 4, 4, 9, 0xb59a78, { seg: 14 }); B.cyl(x, 6.6, z, 4.1, 4.1, .4, AMB, { glow: 1.2, seg: 14 }); B.col(x, z, 7.4, 7.4, 0, 9); }
    B.beam(-3.5, 40, -3.5, -34, 9, -36, .5, 0x8a5230); B.sign('FUEL', 5, '#ff9a3a', -34, 11, -31.4, 0, { ratio: 2.5 });
    B.solid(-38, 0, 8, 12, 0, 3.6, 0x8a6a52); B.b(-38, 0, 9.5, 13, 3.6, 3.9, 0x2f8f8a); B.b(-33.6, 0, .6, 11, 1.1, 1.2, AMB, { glow: 1.4 }); B.sign('LAST CUP', 6, '#6ff0e0', -33.9, 5.2, 0, PI / 2, { ratio: 3 });
    for (const [x, z, a] of [[-26, 8, 0], [-26, -8, 0], [10, 44, 1], [-10, -44, 1]]) { B.solid(x, z, a ? 3 : .8, a ? .8 : 3, 0, .5, 0x7a5a42); }
    for (const [x, z] of [[20, 20], [-20, 20], [20, -20], [-20, -20], [45, 0], [0, 45], [0, -45]]) B.post(x, z, AMB);
    // underneath: a stepped keel and four lift fans
    B.K.taper(0, -24, 0, 16, 42, 16, 4.6, 4.6, 0x4a4e56, { flat: true, ry: 0 }); B.b(0, 0, 6, 6, -46, -45, AMB, { glow: 2 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.lift(sx * 46, sz * 46, -6, 5.5, 0x4f5a60, AMB);
    B.walk(-48, -48, 48, 48, 10); B.npc('vane', 14, -20, Math.atan2(22, -16)); B.spot('spawn', 20, -22);
  },
  drift(B) {
    const HULL = 0x6a5a4a, D = 0x8a6248;
    B.deck(0, 0, 150, 40, D, 0xd9a441); B.b(0, 0, 146, 36, -15, -3, HULL); B.K.taper(0, -18.5, 0, 120, 7, 20, 1.18, 1.6, 0x55463a, { flat: true });
    for (const s of [-1, 1]) B.b(s * 76, 0, 4, 30, -12, -1, 0x4a3c32);
    B.deck(-28, 36, 44, 32, 0x7a5a44, 0xff5fa8); B.deck(34, -36, 44, 32, 0x7a5a44, 0xff5fa8);
    for (const [x0, z0, x1, z1] of [[-75, -20, 12, -20], [56, -20, 75, -20], [-75, 20, -50, 20], [-6, 20, 75, 20], [-75, -20, -75, 20], [75, -20, 75, 20],
      [-50, 20, -50, 52], [-6, 20, -6, 52], [-50, 52, -6, 52], [12, -52, 12, -20], [56, -52, 56, -20], [12, -52, 56, -52]]) B.fence(x0, z0, x1, z1, 0x8a5a68);
    B.pad(60, 0, 0xffb02e); B.pad(-62, 0, 0xffb02e); B.pad(42, -40, 0xffb02e);
    // the old bridge, now the market office
    B.solid(-38, 0, 14, 24, 0, 10, 0x4f6a70); B.b(-39, 0, 10, 18, 10, 15, 0x5a6470); B.b(-33.9, 0, .2, 16, 12, 13.6, 0xffd79a, { glow: 1.5 }); B.col(-39, 0, 10, 18, 10, 15);
    B.cyl(-40, 21, 0, .3, .4, 12, DARK, { seg: 6 }); B.b(-40, 0, .9, .9, 27, 27.9, 0xff3a22, { glow: 2.5 }); B.sign('DRIFTMARKET', 13, '#ffb02e', -30.9, 7, 0, PI / 2);
    // two rows of stalls down the hull, awnings in every colour the wind has not taken
    const AW = [0x2b6e73, 0xc4562a, 0xd9a441, 0x6b1f4a, 0x1f5a66], r = rng(7311);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const x = -18 + i * 12, z = s * 13; B.solid(x, z, 8, 3, 0, 1.1, 0x7a5a42); B.b(x, z + s * .4, 8.6, 4.6, 3.3, 3.5, AW[(i * 2 + (s > 0)) % AW.length]);
      for (const e of [-1, 1]) B.solid(x + e * 4, z + s * 1.8, .2, .2, 0, 3.3, DARK);
      for (let k = 0; k < 3; k++) { const w = .9 + r(), h = .5 + r() * .6; drawGoods(B, x - 2.6 + k * 2.6, z, w, .8, 1.1, h, [0xe8dcc0, 0x8a6a42, 0x6f7a5a, 0xc9973f][(i + k) % 4]); }
      B.b(x, z + s * .4, .45, .45, 2.8, 3.25, [0xffd79a, 0xff7ab8, 0x6ff0e0][(i + (s > 0)) % 3], { glow: 2 });
    }
    B.sign('EVERYTHING FLOATS', 10, '#ff7ab8', 12, 5.2, -15.2, 0);
    // outrigger tables, a lantern string, Orlo's stall
    for (const [x, z] of [[-40, 30], [-28, 30], [-16, 30], [-40, 42], [-16, 42]]) { B.cyl(x, .5, z, .9, .9, 1, 0x8a6a42, { seg: 8 }); B.col(x, z, 1.6, 1.6, 0, 1); }
    for (let i = 0; i <= 12; i++) { const x = -48 + i * 3.6, y = 4.4 - Math.sin(i / 12 * PI) * .9; B.b(x, 47, 3.7, .05, y, y + .05, 0x1c1c22); B.b(x, 47, .4, .4, y - .45, y - .05, [0xffd79a, 0xff7ab8, 0x6ff0e0][i % 3], { glow: 1.8 }); }
    for (const e of [-1, 1]) B.solid(-28 + e * 22, 47, .25, .25, 0, 4.6, DARK);
    B.solid(-28, 50, 10, 2.4, 0, 1.1, 0x6b1f4a); B.b(-28, 50.4, 11, 3.6, 3.4, 3.6, 0xd9a441);
    for (const [x, z] of [[30, -28], [38, -46]]) for (let k = 0; k < 2; k++) B.solid(x + k * 2.2, z, 1.8, 1.8, 0, 1.8, 0x7d8590);
    // masts with sail vanes, lift fans beneath
    for (const x of [6, 30]) for (const s of [-1, 1]) { B.solid(x, s * 18.5, .8, .8, 0, 28, 0x4a3c32); B.b(x, s * 18.5, .3, 9, 12, 26, 0xd8cfb8); }
    for (const [x, z, y, rr] of [[-28, 36, -5, 6], [34, -36, -5, 6], [-52, 0, -19, 5], [52, 0, -19, 5]]) B.lift(x, z, y, rr, 0x5c4e44, 0xffb02e);
    for (const [x, z] of [[-10, 0], [22, 0], [46, 12], [-56, 12], [-28, 26], [34, -26]]) B.post(x, z, 0xffb45e);
    B.walk(-70, -16, 70, 16, 8); B.walk(-46, 24, -10, 48, 8); B.walk(16, -48, 52, -24, 8);
    B.npc('orlo', -28, 47.4, PI); B.spot('spawn', 46, 10);
  },
  skein(B) {
    const D = 0x5f6470, T = 0x4f6a70;
    B.deck(0, 0, 84, 64, D, TEAL); B.ring(84, 64, STEEL);
    B.pad(26, -15, TEAL); B.pad(26, 15, TEAL);
    B.solid(-24, 0, 16, 22, 0, 9, T); B.b(-24, 0, 17, 23, 9, 9.6, DARK); B.b(-15.9, 0, .2, 18, 6.6, 7.4, TEAL, { glow: 1.6 }); B.sign('SKEIN RIG', 11, '#6ff0e0', -15.85, 4.6, 0, PI / 2);
    for (const s of [-1, 1]) { B.cyl(-34, 3.5, s * 24, 4, 4, 7, 0xc9c2b4, { seg: 14 }); B.cyl(-34, 5, s * 24, 4.1, 4.1, .4, TEAL, { glow: 1.4, seg: 14 }); B.col(-34, s * 24, 7.4, 7.4, 0, 7); }
    B.solid(0, 0, 1.2, 1.2, 0, 42, DARK); for (const y of [24, 34]) B.b(0, 0, 18, .5, y, y + .5, STEEL); B.b(0, 0, 1.4, 1.4, 42, 43.4, 0xff3a22, { glow: 3 });
    // booms over the edge, each with a reel and a hose trailing down into the cloud deck
    for (const s of [-1, 1]) for (const x of [-26, 0, 22]) {
      const z1 = s * 64; B.solid(x, s * 47, 2.2, 32, 1.5, 3.7, 0x8a8f96); B.beam(x, 8, s * 30, x, 3.7, z1, .3, STEEL); B.solid(x, s * 30, 1, 1, 0, 8, DARK);
      B.cyl(x, 5, z1, 2.4, 2.4, 3, 0x8a5230, { rz: PI / 2, seg: 12 }); B.cyl(x, 2.6 - 210, z1, .55, .55, 420, 0x34363e, { seg: 6 }); B.cyl(x, -417, z1, 1.4, .6, 3, TEAL, { glow: 2.5, seg: 8 });
    }
    for (const [x, z] of [[-6, 22], [-6, -22], [8, 0], [-36, 0]]) B.post(x, z, TEAL);
    for (const [x, z] of [[4, 24], [4, -24], [-12, 26]]) for (let k = 0; k < 2; k++) B.solid(x + k * 1.9, z, 1.6, 1.6, 0, 1.6, 0x8a6a42);
    B.K.taper(0, -16, 0, 22, 26, 16, 3, 3.2, 0x44474f, { flat: true }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.lift(sx * 36, sz * 26, -5, 4.5, T, TEAL);
    B.walk(-38, -28, 38, 28, 9); B.npc('kettle', -8, 12, Math.atan2(30, -24)); B.spot('spawn', 14, -6);
  },
  earshot(B) {
    const D = 0x2b2b35, T = 0x8f8aa0;
    // the north-west corner has fallen away
    B.deck(0, 9, 76, 58, D, VIO); B.deck(9, -29, 58, 18, D, VIO);
    for (const [x0, z0, x1, z1] of [[-38, -20, -38, 38], [38, -38, 38, 38], [-38, 38, 38, 38], [-20, -38, 38, -38], [-38, -20, -20, -20], [-20, -38, -20, -20]]) B.fence(x0, z0, x1, z1, 0x55536a);
    for (let i = 0; i < 4; i++) B.b(-26 - i * 3, -26 - i * 2, 5, 2, -3 - i * 5, -1 - i * 5, D, { rx: .5 + i * .2, rz: .3 });
    B.pad(24, -26, VIO); B.pad(-24, 24, VIO);
    // the listening block and its tilted dish
    B.solid(0, 0, 22, 22, 0, 8, 0x34343f); B.b(0, 0, 22.4, 22.4, 6.4, 7, VIO, { glow: .9 }); B.solid(0, 0, 10, 10, 8, 12, 0x2b2b35);
    B.cyl(0, 15, -1, 9, 1.2, 3, 0x57556a, { rx: -.55, seg: 16 }); B.beam(0, 12, 0, 0, 22, -6, .3, T); B.b(0, -6, 1.2, 1.2, 22, 23.2, VIO, { glow: 2 });
    B.sign('SIGNAL STATION 41', 9, '#c9b0ff', 0, 4, 11.25, 0, { boost: .9 }); B.sign('EARSHOT', 7, '#a06bff', 11.25, 4, 0, PI / 2, { boost: .7 });
    // consoles where the log cores sit
    for (const [x, z, w, d, sx, sz] of [[0, 12.6, 4, 1.2, 0, 1], [12.6, 0, 1.2, 4, 1, 0], [29, 24, 1.2, 4, -1, 0]]) { B.solid(x, z, w, d, 0, 1.2, 0x3c3c4a); B.b(x + sx * .62, z + sz * .62, sz ? 3 : .04, sx ? 3 : .04, .7, 1.15, VIO, { glow: 1.4 }); }
    B.spot('log1', 0, 15); B.spot('log2', 15, 0); B.spot('log3', 26.4, 24);
    for (const [x, z, h] of [[-32, -12, 30], [30, -6, 22]]) { B.solid(x, z, 1.4, 1.4, 0, h, 0x3c3c4a); B.b(x, z, 6, .3, h - 6, h - 5.6, T); B.b(x, z, .9, .9, h, h + .9, VIO, { glow: 2 }); }
    for (const [x, z] of [[-12, 28], [14, 30], [-30, 2], [22, -12], [-8, -16]]) B.solid(x, z, 2, 2, 0, 1.6 + (x & 3) * .2, 0x4a4a58);
    B.b(18, 18, 6, 3.4, 0, .5, 0x57556a, { ry: .4 });
    for (const [x, z] of [[-10, 20], [20, 10], [10, -20]]) { B.solid(x, z, .5, .5, 0, 3.6, DARK); B.b(x, z, .7, .7, 3.6, 3.9, VIO, { glow: .8 }); B.lamp(x, 4.2, z, 0xc9b0ff); }
    B.K.taper(4, -18, 4, 18, 30, 18, 2.6, 2.6, 0x25252e, { flat: true }); for (const [x, z] of [[30, 30], [-30, 30], [30, -30]]) B.lift(x, z, -5, 4.5, 0x34343f, 0x3a3348);
    B.walk(-34, -16, 34, 34, 9); B.walk(-16, -34, 34, -16, 9); B.spot('spawn', 16, -14);
    [[-8, -12], [14, 18], [-18, 10], [8, -12], [22, 4]].forEach(([x, z], i) => B.spot('guard' + (i + 1), x, z));
  },
};

let places = [];
// Builds every platform, gives it collision and walkers, and returns places for G.places
export function buildAloft() {
  const out = [];
  for (const def of ALOFT) {
    const B = builder(def); BUILD[def.id](B); const pl = B.done(), X = pl.x, Z = pl.z; roots.city.add(pl.group);
    addProvider('city', (x, z, r, o) => { if (Math.abs(x - X) < r + 170 && Math.abs(z - Z) < r + 170) for (const k of pl.boxes) if (k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); });
    pl.links = linkNodes(pl.nodes, pl.boxes); populate(pl); addNamed(pl); for (const n of pl.npcs) if (G.npcs[n.id]) G.npcs[n.id].name = NAMES[n.id];
    out.push(pl);
  }
  return (places = out);
}

// ------------------------------------------------------------ high traffic: lanes to and from orbit, and loops around each platform
const sky = new THREE.Group(); roots.city.add(sky); sky.visible = false;
function craftGeo(k) {
  const K = new Kit(), o = (g, c) => ({ flat: true, ...(g ? { glow: g } : {}), ...c });
  if (k === 0) { // long lifter: cab, spine, two cargo pods, four engines
    K.box(0, 0, 0, 3.6, 2.8, 15, 0xc9c2b4, o()); K.box(0, .5, -8.6, 3, 2.2, 2.6, 0x8a8f96, o()); K.box(0, .9, -9.95, 2.4, .6, .1, 0xffd79a, o(1.6));
    for (const s of [-1, 1]) { K.box(s * 3, -.5, 1, 2.2, 2.4, 10, s > 0 ? 0xc4562a : 0x2b6e73, o()); K.cyl(s * 1.3, 0, 8, .8, .8, 1.6, 0x34363e, o(0, { rx: PI / 2, seg: 8 })); K.cyl(s * 1.3, 0, 8.85, .6, .6, .1, 0x59d8ff, o(2.5, { rx: PI / 2, seg: 8 })); K.box(s * 1.9, 0, -7, .2, .2, .2, s > 0 ? 0x4dff6a : 0xff3b30, o(3)); }
    K.box(0, -1.5, 0, 1.4, .1, 10, 0xffa53d, o(1.2));
  } else { // short tender with side pods
    K.box(0, 0, 0, 2.6, 1.5, 7, 0x9aa4ae, o()); K.box(0, .5, -3, 2, .9, 1.8, 0x34363e, o()); K.box(0, .62, -3.95, 1.7, .4, .1, 0xffd79a, o(1.5));
    for (const s of [-1, 1]) { K.cyl(s * 2, -.1, .8, .55, .55, 4.4, 0xd9a441, o(0, { rx: PI / 2, seg: 8 })); K.cyl(s * 2, -.1, 3.05, .42, .42, .1, 0x59d8ff, o(2.4, { rx: PI / 2, seg: 8 })); }
  }
  return { lit: K.litGeo(), glow: K.glowGeo() };
}
const CAP = 96, kinds = [0, 1].map(k => { const g = craftGeo(k), L = new THREE.InstancedMesh(g.lit, mats.lit, CAP), E = new THREE.InstancedMesh(g.glow, mats.glow, CAP); L.frustumCulled = E.frustumCulled = false; L.count = E.count = 0; sky.add(L, E); return { L, E, n: 0 }; });
const lanes = [], craft = [], marks = [];
{
  const r = rng(52021), FWD = V3(0, 0, -1);
  const line = (a, b, n, v, kind) => { const d = V3().subVectors(b, a), L = d.length(); d.divideScalar(L); const q = new THREE.Quaternion().setFromUnitVectors(FWD, d), ln = { a, d, L, q, v }; lanes.push(ln); for (let i = 0; i < n; i++) craft.push({ ln, t: (i + r() * .6) / n, k: kind ?? (r() < .45 ? 0 : 1), s: .9 + r() * .5 }); for (let s = 0; s < L; s += 420) marks.push([a.x + d.x * s, a.y + d.y * s, a.z + d.z * s, d.y > 0 ? 0 : 1]); };
  const loop = (c, rad, n, v) => { const ln = { c, rad, L: rad * 6.283, v: v * (r() < .5 ? 1 : -1), loop: true }; lanes.push(ln); for (let i = 0; i < n; i++) craft.push({ ln, t: i / n + r() * .05, k: 1, s: .8 + r() * .3, h: (r() - .5) * 30 }); };
  for (const p of ALOFT) {
    const a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), o = V3(p.x + c * 260, p.y + 50, p.z + s * 260), dir = V3(c * .55 - s * .3, .6, s * .55 + c * .3).normalize(), up = (TOP + 500 - o.y) / dir.y, side = V3(-s, 0, c).multiplyScalar(60);
    if (up > 400) { const n = clamp(Math.round(up / 500), 3, 10), top = o.clone().addScaledVector(dir, up); line(o, top, n, 85 + r() * 25); line(top.clone().add(side), o.clone().add(side), n, 75 + r() * 25); }
    loop(V3(p.x, p.y + 35, p.z), 320 + r() * 120, 5, 55 + r() * 15);
  }
  for (let i = 0; i < ALOFT.length - 1; i++) { const A = ALOFT[i], Bp = ALOFT[i + 1], a = V3(A.x, A.y + 150, A.z), b = V3(Bp.x, Bp.y + 150, Bp.z), sd = V3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(45); line(a, b, 5, 90, 0); line(b.clone().add(sd), a.clone().add(sd), 5, 90, 0); }
  for (let j = craft.length - 1; j >= 0; j--) { const c = craft[j]; c.m = kinds[c.k]; if (c.m.n >= CAP) craft.splice(j, 1); else c.i = c.m.n++; }
  for (const m of kinds) m.L.count = m.E.count = m.n;
}
const markMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), new THREE.MeshBasicMaterial({ color: 0xffffff }), marks.length);
{ const m = new THREE.Matrix4(), c = new THREE.Color(); marks.forEach((k, i) => { markMesh.setMatrixAt(i, m.makeTranslation(k[0], k[1], k[2])); markMesh.setColorAt(i, c.set(k[3] ? 0x6ff0e0 : 0xffa53d).multiplyScalar(2.2)); }); markMesh.frustumCulled = false; sky.add(markMesh); }

// ------------------------------------------------------------ job props: drifting canisters a mission can place (G.api.pod)
const podG = (() => { const K = new Kit(), o = { flat: true }; K.cyl(0, 0, 0, .9, .9, 2.6, 0xc9c2b4, { ...o, seg: 10 }); for (const y of [-.85, .85]) K.cyl(0, y, 0, .96, .96, .24, 0x6ff0e0, { glow: 2.2, seg: 10 }); K.box(0, 1.5, 0, .3, .4, .3, 0xff3a22, { glow: 3 }); return { lit: K.litGeo(), glow: K.glowGeo() }; })();
const POD = 12, podM = [new THREE.InstancedMesh(podG.lit, mats.lit, POD), new THREE.InstancedMesh(podG.glow, mats.glow, POD)], pods = new Array(POD).fill(null);
for (const m of podM) { m.frustumCulled = false; m.count = POD; m.visible = false; roots.city.add(m); }
export const aloftApi = {
  pod(p) { const i = pods.indexOf(null); if (i < 0) return { remove() { } }; const k = pods[i] = { p: V3(p.x, p.y, p.z), ph: i * 1.7 }; return { pos: k.p, remove() { if (pods[i] === k) pods[i] = null; } }; },
};

const _m = new THREE.Matrix4(), _p = V3(), _s = V3(), _r = new THREE.Quaternion(), Y = V3(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), _e2 = new THREE.Euler(0, 0, 0, 'YXZ');
export function updateAloft(c, dt) {
  for (const pl of places) pl.group.visible = pl.pos.distanceTo(c) < 7000;
  let any = false; for (let i = 0; i < POD; i++) { const k = pods[i]; if (!k) { for (const m of podM) m.setMatrixAt(i, ZERO); continue; } any = true; _r.setFromAxisAngle(Y, G.time * .6 + k.ph); _m.compose(_p.set(k.p.x, k.p.y + Math.sin(G.time * 1.3 + k.ph) * 1.2, k.p.z), _r, _s.setScalar(3)); for (const m of podM) m.setMatrixAt(i, _m); }
  for (const m of podM) { m.visible = any; if (any) m.instanceMatrix.needsUpdate = true; }
  const on = c.y > 800; sky.visible = on; if (!on) return;
  const thin = G.quality === 0;
  for (let j = 0; j < craft.length; j++) {
    const k = craft[j], ln = k.ln, t = (((k.t + G.time * ln.v / ln.L) % 1) + 1) % 1;
    if (thin && j % 2) { k.m.L.setMatrixAt(k.i, ZERO); k.m.E.setMatrixAt(k.i, ZERO); continue; }
    if (ln.loop) { const a = t * 6.283, dir = Math.sign(ln.v); _p.set(ln.c.x + Math.cos(a) * ln.rad, ln.c.y + k.h + Math.sin(G.time * .4 + j) * 3, ln.c.z + Math.sin(a) * ln.rad); _e2.set(0, Math.atan2(Math.sin(a) * dir, -Math.cos(a) * dir), -.25 * dir); _r.setFromEuler(_e2); _s.setScalar(k.s * 1.6); }
    else { _p.copy(ln.a).addScaledVector(ln.d, t * ln.L); _r.copy(ln.q); _s.setScalar(k.s * (k.k ? 1.6 : 2.2) * Math.min(1, t * 25, (1 - t) * 25)); }
    _m.compose(_p, _r, _s); k.m.L.setMatrixAt(k.i, _m); k.m.E.setMatrixAt(k.i, _m);
  }
  for (const m of kinds) m.L.instanceMatrix.needsUpdate = m.E.instanceMatrix.needsUpdate = true;
}
