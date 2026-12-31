// What each Spire floor looks like: one builder per floor id in tower-plan.js, made from tower-kit.js and the interior
// builder. Staff who belong to the building are here; anyone a mission or a job brings is added by a scene (towers.js).
import { LOOKS } from './people.js';
import { table, stool } from './interiors.js';
import * as K from './tower-kit.js';

const PI = Math.PI, H2 = PI / 2, C = K.C;
const civ = (coat, coat2, more = {}) => ({ ...LOOKS.ngozi, coat, coat2, ...more });
Object.assign(LOOKS, {
  spire_clerk: { ...LOOKS.ngozi, coat: 0x3a3d52, coat2: 0xb0924a, hat: 'band', hatColor: 0x3a3d52, robe: false },
  spire_civ_a: civ(0x6a4a3c, 0xd9a441), spire_civ_b: { ...LOOKS.tobin, pack: false, coat: 0x376d92, coat2: 0xe8dcc0 }, spire_civ_c: { ...LOOKS.mirel, coat: 0x55636f, hatColor: 0x6a3a48 },
  spire_civ_d: { ...LOOKS.hob, coat: 0x4a4a3a, apron: 0x4a4a3a }, spire_civ_e: civ(0x7a3a6a, 0x58d8d0, { skin: 0x5f8fa0 }), spire_host: { ...LOOKS.wenna, coat: 0x2b6e73, coat2: 0xe8dcc0 },
  spire_guard: { ...LOOKS.trooper, gun: false },
});

const STONE = { floor: ['tile', 0x5c5a68, 1.6, 1.6], skirt: 0x1c1c24, wains: 0x45404e, rail: 0xb0924a, upper: 0x8a8494, ceil: 0x2c2a34, wh: 1.2, pw: 1.6 };
const WARMSTONE = { floor: ['plank', 0x6a503c, 1.4, .7], skirt: 0x241a14, wains: 0x6a4432, rail: 0xb0924a, upper: 0x9a8a78, ceil: 0x302a26, wh: 1.05, pw: 1.4 };

const people = (B, rows) => { for (const [role, look, x, z, yaw, o] of rows) B.seat(role, look, x, z, yaw, o); };

export const FLOOR_BUILDERS = {
  // Ground floor: the public face of the Office of Civic Standing. Glass north and south, the street to the west, lifts east.
  'standing-lobby'(B, T) {
    K.shell(B, 16, 13, { n: 'window', s: 'window' }, STONE, { wall: 0x4a4854 });
    K.glassDoors(B, -16, 0, 1, 0);
    B.spot('street', -13.4, 0); B.spot('spawn', -13.4, 0);
    B.use(-14.6, 0, 'Out to Legation Terraces', () => T.street('standing'), { r: 2.2 });
    T.lift('standing', 16, -3.6, -1, 0); T.lift('standing', 16, 3.6, -1, 0);
    B.sign('OFFICE OF CIVIC STANDING', 9, '#ffd79a', 15.88, 4.7, 0, -H2); K.emblem(B, 16, 0, 5.6, -1, 0, C.brass, .55);
    B.sign('LEGATION TERRACES', 4, '#c9b0ff', -15.88, 4.4, 0, H2);
    // the long desk, its clerks, and the standing board above it
    K.desk(B, 4, 0, 11, 'z', -1, { accent: C.warm });
    for (const z of [-3, 2.4]) { stool(B, 5.3, z); B.seat('clerk', 'spire_clerk', 5.3, z, -H2); }
    B.use(2.6, 0, 'Speak to the desk', () => T.talk('lobby_desk'), { r: 2.4 });
    for (const z of [-5, 5]) B.b(4, z, .08, .08, 3.6, B.H, C.frame);
    B.b(4, 0, .2, 10.4, 3.55, 4.35, 0x14161e); B.b(3.88, 0, .04, 10, 3.62, 3.68, C.cyan, { glow: 1.6 });
    B.sign('NOW CALLING  4,118      WATER STANDING  SECOND CLASS', 9.6, '#46e8ff', 3.87, 3.98, 0, -H2);
    // queue lanes from the doors to the desk
    K.ropeline(B, -8, -2.4, 1.2, -2.4); K.ropeline(B, -8, 2.4, 1.2, 2.4);
    B.b(-9.4, -3.4, .5, .5, 0, 1.15, C.frame); K.screen(B, -9.4, -3.4, 1.15, 'z', C.warm); B.col(-9.4, -3.4, .5, .5, 0, 1.2); B.use(-9.4, -4.4, 'Take a number', () => T.talk('lobby_number'), { r: 1.6 });
    for (const x of [-6, 9]) for (const z of [-7.6, 7.6]) K.column(B, x, z, 1);
    // waiting seats under the windows
    for (const [x, z, f] of [[-9, -11.6, 1], [-1, -11.6, 1], [-9, 11.6, -1], [-1, 11.6, -1]]) K.sofa(B, x, z, 4.6, 'x', f);
    people(B, [['regular', 'spire_civ_a', -10, -11.5, 0], ['regular', 'spire_civ_b', -.2, -11.5, 0], ['regular', 'spire_civ_c', -8, 11.5, PI], ['regular', 'spire_civ_e', -2.2, 11.5, PI], ['regular', 'spire_civ_d', -5.5, .2, H2, { sit: false }]]);
    for (const [x, z] of [[-14, -11], [-14, 11], [14, -11], [14, 11]]) K.planter(B, x, z, 1.6, 1.6);
    // the watch post by the lifts
    K.desk(B, 12, -8.6, 3, 'x', 1, { c: C.dark, accent: C.violet });
    B.seat('guard', 'spire_guard', 12, -10, 0, { sit: false }); B.use(12, -7, 'Speak to the watch', () => T.talk('lobby_watch'), { r: 2 });
    K.securityEye(B, 14.6, 0, 4.2);
    // floor inlay: a brass standing wheel between the doors and the desk
    for (const r of [2.2, 3.1]) B.K.tor(-8, .03, 0, r, .06, C.brass, { flat: true, rx: H2, seg: 40, rs: 4 });
    for (const x of [-9, 0, 9]) B.beam(x, 0, .5, 26, 0x26242e, .35);
    for (const [x, z] of [[-10, 0], [0, -7], [0, 7], [10, -4], [10, 6]]) B.lamp(x, z, 0xfff0d8);
  },
  // Civic commerce: the Grey Cup counter, a standing agent's booth and the people who spend whole days here.
  'standing-concourse'(B, T) {
    K.shell(B, 16, 15, { n: 'window', s: 'window', w: 'window' }, WARMSTONE, { wall: 0x5a4a44 });
    T.lift('standing', 16, 0, -1, 0);
    // the tea counter along the north glass
    K.desk(B, -7, -10.2, 9, 'x', 1, { c: 0x5a3424, top: 0xb08a58, accent: C.warm, screen: C.warm });
    for (let i = 0; i < 6; i++) B.K.cyl(-10.4 + i * 1.4, 1.38, -10.3, .18, .24, .36, [0xb0802a, 0x8a8f98, 0xc4562a][i % 3], { flat: true, seg: 10 });
    for (const x of [-11.2, -2.8]) B.b(x, -10.2, .12, .12, 1.16, 3.4, C.frame);
    B.b(-7, -10.2, 8.8, .8, 3.3, 3.45, 0x5a3424); B.sign('THE GREY CUP', 4.4, '#ffd79a', -7, 3.9, -9.78);
    B.seat('keep', 'spire_host', -7, -12, 0, { sit: false });
    B.use(-7, -8.6, 'Buy at the Grey Cup', () => T.shop('s_nine_bells'), { r: 2.4 });
    for (const x of [-10, -7, -4]) stool(B, x, -8.9);
    // tables
    for (const [x, z] of [[-10, -1], [-10, 6], [-3, 2], [-3, 9]]) { table(B, x, z, 1.3, 1.3, 0x5a4234); for (const [a, b] of [[1.15, 0], [-1.15, 0]]) stool(B, x + a, z + b); B.K.cyl(x, .94, z, .1, .14, .2, 0x2b6e73, { flat: true, seg: 8 }); }
    people(B, [['regular', 'spire_civ_a', -11.15, -1, H2], ['regular', 'spire_civ_b', -8.85, -1, -H2], ['regular', 'spire_civ_c', -4.15, 2, H2], ['regular', 'spire_civ_e', -1.85, 9, -H2], ['regular', 'spire_civ_d', -11.15, 6, H2]]);
    B.use(-3, 3.9, 'Talk to the old claimant', () => T.talk('concourse_claimant'), { r: 1.8 });
    B.seat('regular', 'spire_civ_d', -3, 3.15, PI);
    // the standing agent's booth: forms, stamps and a screen of glass round it
    K.partition(B, 5, 7.4, 13, 7.4, { h: 2.6 }); K.partition(B, 13, 7.4, 13, 13.6, { h: 2.6 });
    K.desk(B, 8.6, 10, 3.6, 'x', -1, { c: C.wood, accent: C.cyan }); B.seat('clerk', 'spire_clerk', 8.6, 11.6, PI, { sit: false });
    B.sign('STANDING AGENT  \u00b7  FORMS FILED', 5.4, '#46e8ff', 9, 3.1, 7.28, PI);
    B.use(8.6, 8.4, 'Talk to the standing agent', () => T.talk('concourse_agent'), { r: 2 });
    // the water chit window and its queue
    B.solid(10, -11, 4, 1.2, 0, 2.4, 0x2e3140); B.b(10, -10.38, 2.4, .04, 1.1, 1.9, 0x7fa8c0, { glow: .7 }); B.sign('METER  CHITS', 3, '#7fd8ff', 10, 2.9, -10.36);
    K.ropeline(B, 7.6, -9.6, 7.6, -5.5); B.use(10, -9.2, 'Ask at the meter window', () => T.talk('concourse_meter'), { r: 2 });
    people(B, [['regular', 'spire_civ_b', 10, -8.4, PI, { sit: false }], ['regular', 'spire_civ_a', 10.3, -7, PI, { sit: false }]]);
    for (const x of [-6, 4]) for (const z of [-4.5, 4.5]) K.column(B, x, z, .8, 0x6a5a52);
    for (const [x, z] of [[-14, -13], [-14, 13], [14, -13], [1, -13]]) K.planter(B, x, z, 1.5, 1.5);
    K.planter(B, 1, -1, 3.4, 1.2); K.sofa(B, 1, .3, 3.4, 'x', 1, 0x2b6e73);
    for (const x of [-8, 0, 8]) B.beam(x, 0, .4, 30, 0x46342a, .3);
    for (const [x, z] of [[-7, -9], [-9, 2], [-3, 10], [8, 9], [9, -8], [8, 0]]) B.lamp(x, z, 0xffd8a8);
  },
};
