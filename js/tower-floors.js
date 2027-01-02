// What each Spire floor looks like: one builder per floor id in tower-plan.js, made from tower-kit.js and the interior
// builder. Staff who belong to the building are here; anyone a mission or a job brings is added by a scene (towers.js).
import './tower-looks.js';
import { table, stool } from './interiors.js';
import * as K from './tower-kit.js';

const PI = Math.PI, H2 = PI / 2, C = K.C;

const STONE = { floor: ['tile', 0x5c5a68, 1.6, 1.6], skirt: 0x1c1c24, wains: 0x45404e, rail: 0xb0924a, upper: 0x8a8494, ceil: 0x2c2a34, wh: 1.2, pw: 1.6 };
const WARMSTONE = { floor: ['plank', 0x6a503c, 1.4, .7], skirt: 0x241a14, wains: 0x6a4432, rail: 0xb0924a, upper: 0x9a8a78, ceil: 0x302a26, wh: 1.05, pw: 1.4 };

const ARCHIVE = { floor: ['plank', 0x57483a, 1.4, .7], skirt: 0x1c1610, wains: 0x4a4436, rail: 0x8a8a5a, upper: 0x7a766a, ceil: 0x2a2822, wh: 1.1, pw: 1.2 };
const SECURE = { floor: ['plate', 0x45444f, 1.2, 1.2], skirt: 0x14141a, wains: 0x34343f, rail: 0x6a5a9a, upper: 0x62606c, ceil: 0x1e1e26, wh: 1.15, pw: 1.5 };
const PREFECT = { floor: ['tile', 0x4a3440, 2, 2], skirt: 0x1a1016, wains: 0x4a2a3a, rail: 0xb0924a, upper: 0x8a7a80, ceil: 0x2c2228, wh: 1.2, pw: 1.8 };
const VIGIL = { floor: ['tile', 0x34323e, 1.8, 1.8], skirt: 0x0e0e14, wains: 0x262432, rail: 0x6a4a9a, upper: 0x44404e, ceil: 0x15151c, wh: 1.25, pw: 1.4 };
const AIRSIDE = { floor: ['tile', 0x718087, 1.5, 1.5], skirt: 0x242b30, wains: 0x40545c, rail: 0xd9861f, upper: 0x8c9aa0, ceil: 0x202b33, wh: 1.15, pw: 1.4 };

const people = (B, rows) => { for (const [role, look, x, z, yaw, o] of rows) B.seat(role, look, x, z, yaw, o); };

export const FLOOR_BUILDERS = {
  'anchorage-control-lobby'(B, T) {
    K.shell(B, 13, 10, { n: 'window', s: 'window' }, AIRSIDE, { wall: 0x55636a });
    K.glassDoors(B, 0, 10, 0, -1, C.warm);
    B.spot('street', 0, 8.4); B.spot('spawn', 0, 8.4);
    B.use(0, 8.6, 'Out to the Anchorage', () => T.street('anchorage-control'), { r: 2.2 });
    T.lift('anchorage-control', 13, 0, -1, 0);
    K.desk(B, -4.5, -3.5, 10, 'x', 1, { c: 0x44535b, accent: C.warm });
    B.seat('clerk', 'airside_clerk', -4.5, -5, 0, { sit: false });
    B.spot('arrivals_desk', -4.5, -1.8);
    B.use(-4.5, -1.8, 'Speak to arrivals', () => T.talk('control_arrivals'), { r: 2.2 });
    B.sign('ARRIVALS  ·  DEPARTURES', 8, '#ffa53d', -4.5, 3.9, -9.86);
    for (const z of [-6.5, 0, 6.5]) K.sofa(B, -9, z, 3.6, 'z', 1, 0x3a5961);
    people(B, [['regular', 'airside_crew', -7, 6.5, PI], ['regular', 'airside_host', -7, 0, H2]]);
    for (const [x, z] of [[-10.8, -8], [8.5, -7.8], [-8.4, 7.8], [8.8, 7.8]]) K.planter(B, x, z, 1.5, 1.5);
    for (const x of [-8, 0, 8]) B.beam(x, 0, .45, 20, 0x27343b, .3);
    for (const [x, z] of [[-4, -2], [6, -6], [6, 5], [-4, 6]]) B.lamp(x, z, 0xffc078);
  },
  'anchorage-control-exchange'(B, T) {
    K.shell(B, 13, 11, { n: 'window', s: 'window', w: 'window' }, AIRSIDE, { wall: 0x4a5b61 });
    T.lift('anchorage-control', 13, 0, -1, 0);
    K.desk(B, -5, -6.5, 11, 'x', 1, { c: 0x3a4f56, top: 0xc48a42, accent: C.cyan });
    B.seat('keeper', 'airside_crew', -5, -8.1, 0, { sit: false });
    B.spot('counter', -5, -4.8); B.spot('keeper', -5, -7.8);
    B.use(-5, -4.8, 'Browse Berth Seven Chandlery', () => T.shop('s_chandler'), { r: 2.4 });
    B.sign('AIRFIELD EXCHANGE', 7, '#6ff0e0', -5, 3.8, -10.86);
    K.desk(B, 7, 6.8, 6, 'x', -1, { c: 0x554b3c, accent: C.warm });
    B.seat('clerk', 'airside_clerk', 7, 8.3, PI, { sit: false });
    B.spot('dispatch', 7, 5.2);
    B.use(7, 5.2, 'Read the contract board', () => T.service('contracts'), { r: 2.3 });
    for (const [x, z] of [[-9, 1], [-5, 4], [-1, 1]]) { table(B, x, z, 1.2, 1.2, 0x6a5038); stool(B, x + 1.1, z); stool(B, x - 1.1, z); }
    people(B, [['regular', 'airside_host', -8, 2, H2], ['regular', 'airside_crew', -1.8, 4, -H2]]);
    for (const [x, z] of [[-11, -9], [11, -9], [-11, 9], [1, 9]]) K.planter(B, x, z, 1.5, 1.5);
    for (const [x, z] of [[-6, -5], [6, -2], [-5, 7], [7, 5]]) B.lamp(x, z, 0xffc078);
  },
  'anchorage-control-operations'(B, T) {
    K.shell(B, 12, 11, { n: 'window', e: 'window' }, AIRSIDE, { wall: 0x35464f });
    T.lift('anchorage-control', 12, 5, -1, 0);
    K.holoTable(B, -1, 0, 3.1, C.cyan); B.spot('chart', -1, 4);
    B.use(-1, 4, 'Open the connected-world chart', () => T.service('openMap'), { r: 2.5 });
    K.desk(B, -7, -7.5, 5.5, 'x', 1, { c: 0x2d3b43, accent: C.cyan });
    B.seat('controller', 'airside_controller', -7, -9, 0, { sit: false });
    B.spot('controller', -7, -5.9);
    B.use(-7, -5.9, 'Speak to tower control', () => T.talk('control_services'), { r: 2.1 });
    K.desk(B, 7.5, 7.5, 3.5, 'x', -1, { c: 0x554b3c, accent: C.warm });
    B.seat('clerk', 'airside_clerk', 7.5, 9, PI, { sit: false });
    B.use(7.5, 5.9, 'Arrange a freight passage', () => T.service('contracts'), { r: 2.1 });
    for (const x of [-7, 0, 7]) for (const z of [-2, 5]) if (Math.abs(x) > 2 || Math.abs(z) > 2) B.seat('regular', 'airside_crew', x, z, 0);
    B.sign('FLIGHT SERVICES', 6.2, '#6ff0e0', 0, 3.8, -10.86);
    for (const [x, z] of [[-9.5, 8.5], [9.5, 8.5], [-9.5, -8.5], [9.5, -8.5]]) K.planter(B, x, z, 1.6, 1.6);
    for (const [x, z] of [[-1, 0], [-7, -6], [7, -6], [-7, 6], [7, 6]]) B.lamp(x, z, 0xbfe8ff);
  },
  'anchorage-control-lounge'(B, T) {
    K.shell(B, 12, 12, { n: 'window', e: 'window', s: 'window' }, AIRSIDE, { wall: 0x4e5b60 });
    T.lift('anchorage-control', 12, 0, -1, 0);
    for (const [x, z, f] of [[-7, -9, 1], [-7, 9, -1], [6, -9, 1], [6, 9, -1]]) K.sofa(B, x, z, 4.6, 'x', f, 0x3a5961);
    for (const [x, z] of [[-7, -4], [7, -4], [-7, 4], [7, 4]]) { table(B, x, z, 1.3, 1.3, 0x5a4234); stool(B, x + 1.15, z); }
    B.seat('host', 'airside_host', 0, -8.5, 0, { sit: false }); B.spot('host', 0, -6.8);
    B.use(0, -6.8, 'Ask about the aviation terrace', () => T.talk('control_terrace'), { r: 2.2 });
    B.spot('cards', 7, 5.7);
    B.use(7, 5.7, 'Start a table activity', () => T.service('cards'), { r: 2.1 });
    people(B, [['regular', 'airside_crew', -8.1, -4, H2], ['regular', 'airside_clerk', 8.1, 4, -H2], ['regular', 'airside_host', -8.1, 4, H2]]);
    K.planter(B, 0, 0, 2.6, 2.6);
    B.sign('AVIATION TERRACE', 7, '#ffd79a', -1, 3.9, 11.86, PI);
    for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8], [0, 0]]) B.lamp(x, z, 0xffd79a);
  },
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
    B.spot('desk', 2.6, 0); B.use(2.6, 0, 'Speak to the desk', () => T.talk('lobby_desk'), { r: 2.4 });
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
    // a quiet table by the south glass, where people who want not to be overheard sit
    table(B, 4, 10.6, 1.2, 1.2, 0x3a2a24); stool(B, 4, 11.8); stool(B, 2.8, 10.6); B.K.cyl(4, .94, 10.6, .08, .11, .16, 0xe8dcc0, { flat: true, seg: 8 });
    B.spot('contact', 4, 9.2); B.spot('booth', -3, 4.6); B.spot('counter', -7, -7.6); B.spot('contact_seat', 4, 11.8);
  },

  // The file floor: rows of household standing, the clerks who move them and the assessor who stamps them.
  'standing-registry'(B, T) {
    K.shell(B, 16, 16, { n: 'window', s: 'window' }, ARCHIVE, { wall: 0x3e3a46 });
    T.lift('standing', 16, 4, -1, 0);
    for (const z of [-11, -6.5, 6, 10.5]) K.fileRow(B, -5.5, z, 13, 'x');
    K.fileRow(B, -14.6, 0, 7, 'z', { h: 2.8, mark: C.violet });
    for (const [n, x, z] of [[1, -10, -8.75], [2, -1, 8.25], [3, -12.6, 3]]) B.spot('file' + n, x, z);
    // the assessor's glass office in the north-east corner
    K.partition(B, 6, -16, 6, -5.2); K.partition(B, 6, -5.2, 10.6, -5.2); K.partition(B, 13.4, -5.2, 16, -5.2);
    K.desk(B, 11, -10.2, 4.2, 'x', 1, { c: 0x4a3424, accent: C.warm }); K.fileRow(B, 7, -12.5, 4, 'z', { h: 1.8 });
    K.sofa(B, 14.4, -13, 3, 'z', -1, 0x3a4a5a);
    B.b(12.4, -10.1, .34, .34, 1.16, 1.3, C.brass); B.b(12.4, -10.1, .16, .16, 1.3, 1.46, C.red, { glow: 1.2 });
    B.sign('ASSESSOR OF STANDING', 4, '#ffd79a', 8.6, 3.5, -5.08);
    B.spot('assessor', 11, -12); B.spot('seal', 12.4, -8.9); B.spot('office', 12, -7);
    // the clerks' pool
    for (const [x, z] of [[1, -1.5], [6, -1.5], [6, 4]]) { K.desk(B, x, z, 2.6, 'x', 1, { accent: C.cyan }); stool(B, x, z - 1.3); B.seat('clerk', 'spire_clerk', x, z - 1.3, 0); }
    B.use(1, .2, 'Speak to the filing clerk', () => T.talk('registry_clerk'), { r: 1.8 });
    B.b(-12.6, 1.2, .6, .6, 0, 1.1, C.frame); K.screen(B, -12.6, 1.2, 1.1, 'z', C.cyan); B.col(-12.6, 1.2, .6, .6, 0, 1.3); B.spot('index', -11.6, 1.2);
    for (const x of [-9, 0, 9]) B.beam(x, 0, .3, 32, 0x2a2830, .26);
    for (const z of [-8.75, 0, 8.25]) B.b(-5.5, z, 13, .08, B.H - .5, B.H - .44, C.cyan, { glow: 1.1 });
    for (const [x, z] of [[-10, -8.5], [-10, 8], [0, 0], [11, -9], [10, 6], [-2, -8.5]]) B.lamp(x, z, 0xfff4e0);
  },
  // Where a visitor stops being one: the arch in the middle, a service passage along the south side.
  'standing-check'(B, T) {
    K.shell(B, 15, 16, { n: 'window' }, SECURE, { wall: 0x34343f });
    T.lift('standing', 15, -2, -1, 0);
    // the barrier across the hall, with the arch in it
    K.partition(B, 0, -16, 0, -1.6, { h: 5.4, tint: 0x6a5a9a }); K.partition(B, 0, 1.6, 0, 9.4, { h: 5.4, tint: 0x6a5a9a });
    K.archScanner(B, 0, 0, 'z'); K.gate(B, 'arch', 0, 0, .3, 1.9, C.violet, 2.5);
    B.solid(0, 0, .3, 3.2, 2.8, B.H, C.frame); B.spot('arch', 1.8, 0); B.spot('arch_far', -1.8, 0);
    // the watch desk
    K.desk(B, 4, -6, 4, 'x', 1, { c: C.dark, accent: C.violet }); B.spot('console', 4, -7.4); B.spot('decoy', 9, -3);
    for (const x of [6, 9]) K.partition(B, x, 3.4, x, 7.4, { h: 1.1 });
    B.sign('PRESENT SEAL AT THE ARCH', 5, '#c9b0ff', .2, 3.6, -5, H2);
    // the service passage: a solid wall with a door at each end of it
    B.solid(1.5, 9.8, 17, .5, 0, B.H, 0x2c2c36);
    for (const x of [-4.5, 3, 8]) B.solid(x, 13.6 + (x === 3 ? 1.5 : 0), 1.1, x === 3 ? 1.8 : 2.2, 0, 2.6, C.dark);
    B.b(1.5, 10.1, 16, .06, 2.7, 2.8, C.cyan, { glow: 1 }); B.sign('SERVICE  \u00b7  METER RISERS', 4.4, '#7fd8ff', 6, 3.3, 10.12);
    for (let x = -12; x <= 12; x += 3) B.K.cyl(x, B.H - .5, 14.8, .16, .16, 3, 0x7a4a30, { flat: true, rz: H2, seg: 8 });
    B.spot('passage_east', 12, 12.8); B.spot('passage_west', -11, 12.8);
    // the Prefect's private lift, beyond the barrier
    K.liftDoors(B, -15, 0, 1, 0, C.violet); B.spot('prefect_lift', -13, 0); B.use(-14.1, 0, 'The Prefect\u2019s lift', () => T.talk('prefect_lift'), { r: 2.2 });
    K.emblem(B, -15, -6, 3.2, 1, 0, C.brass, .8);
    for (const x of [-9, 9]) for (const z of [-9, 5]) K.column(B, x, z, .8, 0x3a3a46);
    K.securityEye(B, 2, -12, 4.2); K.securityEye(B, -8, 2, 4.2);
    for (const z of [-10, 0]) B.beam(0, z, 30, .5, 0x22222a, .4);
    for (const [x, z, c] of [[8, -8, 0xf0ecff], [8, 3, 0xf0ecff], [-8, -8, 0xc9b8ff], [-8, 3, 0xc9b8ff], [-6, 13, 0x8fd0ff], [8, 13, 0x8fd0ff]]) B.lamp(x, z, c);
  },
  // The Prefect's floor: the quarter laid out in light on a long table, and the one who decides what it is owed.
  'standing-command'(B, T) {
    K.shell(B, 16, 16, { n: 'window', s: 'window', w: 'window' }, PREFECT, { wall: 0x4a3a46 });
    T.lift('standing', 16, 0, -1, 0);
    K.holoTable(B, -1, 0, 3.4, C.cyan); B.spot('holo', -1, 4.6);
    for (const x of [-5.8, 3.8]) for (const z of [-2, 2]) stool(B, x, z, 0x6a3a48);
    K.desk(B, -11, -8, 4.4, 'z', 1, { c: 0x3a2030, accent: C.violet }); B.spot('prefect', -9.2, -8); B.spot('prefect_seat', -12.4, -8); B.spot('terminal', -9.4, -6.4);
    K.partition(B, -16, -2.6, -6.4, -2.6, { h: 1.1 });
    K.desk(B, 6, -11, 3, 'x', 1, { accent: C.cyan }); B.spot('secretary', 6, -12.3); B.spot('secretary_front', 6, -9.6);
    K.fileRow(B, 11, 10, 6, 'x', { h: 2, mark: C.violet }); B.spot('drawer', 9, 8.6);
    for (const [x, z] of [[-13, 12], [-9, 12]]) K.sofa(B, x, z, 3.4, 'x', -1, 0x5a2a3a);
    for (const [x, z] of [[-14, -14], [14, -14], [14, 14], [-4, 13]]) K.planter(B, x, z, 1.6, 1.6);
    for (const x of [-9, 7]) for (const z of [-6, 6]) K.column(B, x, z, .8, 0x5a4652);
    B.sign('WHO DRINKS, AND WHEN', 6, '#ffd79a', 15.86, 4.4, -8, -H2); K.emblem(B, 16, 8, 3.6, -1, 0, C.brass, 1);
    for (const r of [4.2, 4.6]) B.K.tor(-1, B.H - .1, 0, r, .06, C.violet, { glow: 1.4, rx: H2, seg: 48, rs: 4 });
    for (const [x, z] of [[-1, 0], [-10, -8], [7, -10], [9, 9], [-10, 9]]) B.lamp(x, z, 0xffe0d0);
  },
  // One floor in two towers and the glass walk between them: west is Vigil, east is Standing.
  span(B, T) {
    const H = B.H; B.style(SECURE);
    const floor = (x0, x1, z) => { B.solid((x0 + x1) / 2, 0, x1 - x0, z * 2, -.6, 0, 0x26252e); B.solid((x0 + x1) / 2, 0, x1 - x0, z * 2, H, H + .6, 0x1e1e26); B.grid(x0, x1, -z + .3, z - .3); };
    floor(-55, -32, 12); floor(-32, 28, 4); floor(28, 55, 12);
    // lobbies: solid sides, open mouths onto the bridge
    for (const [x0, x1, mouth, far] of [[-55, -32, 'e', -55], [28, 55, 'w', 55]]) {
      const x = (x0 + x1) / 2, w = x1 - x0;
      for (const s of [-1, 1]) B.solid(x, s * 12.5, w + 2, 1, 0, H, 0x383844);
      B.solid(far + Math.sign(far) * .5, 0, 1, 26, 0, H, 0x383844);
      const inner = mouth === 'e' ? x1 : x0, out = mouth === 'e' ? -1 : 1;
      for (const s of [-1, 1]) B.solid(inner + out * .4, s * 8.5, .8, 9, 0, H, 0x383844);
      B.dress(x0, x1, -12, 12, { [mouth]: [-4, 4] });
    }
    B.dress(-32, 28, -4, 4, { n: [-32, 28], s: [-32, 28], w: [-4, 4], e: [-4, 4] });
    for (const s of [-1, 1]) K.windowRun(B, -32, s * 4, 28, s * 4, 0, -s, { sill: .35, pitch: 3, rail: C.cyan });
    T.lift('vigil', -55, 0, 1, 0); T.lift('standing', 55, 0, -1, 0);
    // ribs, floor lights and the two halves of the sign
    for (let x = -29; x <= 25; x += 6) { B.b(x, 0, .3, 8, H - .22, H, C.frame); for (const s of [-1, 1]) B.b(x, s * 3.9, .22, .16, 0, H, C.brass); }
    for (const s of [-1, 1]) B.b(-2, s * 3.5, 59, .1, .012, .024, C.cyan, { glow: 1.6 });
    for (const x of [-17, -2, 13]) { K.planter(B, x, -3.1, 2.6, .9); K.planter(B, x + 7.5, 3.1, 2.6, .9); }
    B.sign('VIGIL', 2.4, '#c9b0ff', -31.1, 3.9, 0, H2); B.sign('CIVIC STANDING', 3.4, '#ffd79a', 27.1, 3.9, 0, -H2);
    // the Vigil end has a post of its own
    K.desk(B, -37, -7, 4, 'x', 1, { c: C.dark, accent: C.violet }); B.spot('post', -37, -8.4);
    K.archScanner(B, -32.6, 0, 'z'); K.gate(B, 'bridge', -32.6, 0, .3, 1.9, C.violet, 2.5);
    B.spot('gate', -30.6, 0); B.spot('panel', -30.9, 3); B.spot('vigil_side', -36, 0); B.spot('mid', -2, 0); B.spot('east', 24, 0);
    // the lobbies: what each office wants a crossing visitor to read
    for (const z of [-11.9, 11.9]) { for (const x of [-49, -43]) { B.b(x, z, 3.4, .06, 1.2, 3.2, 0x2a2438); B.b(x, z * .996, 2.8, .04, 1.5, 2.9, C.violet, { glow: .35 }); } for (const x of [40, 46]) { B.b(x, z, 3.4, .06, 1.2, 3.2, 0x3a3020); B.b(x, z * .996, 2.8, .04, 1.5, 2.9, C.warm, { glow: .35 }); } }
    B.sign('HOLD YOUR PASS UP', 4, '#c9b0ff', -54.86, 3.9, 0, H2); B.sign('THE OFFICE THANKS YOU FOR WAITING', 6, '#ffd79a', 54.86, 3.9, 0, -H2);
    for (const x of [-45, 41]) for (const r of [2.2, 2.8]) B.K.tor(x, .03, 0, r, .05, x < 0 ? C.violet : C.brass, { glow: .8, rx: H2, seg: 36, rs: 4 });
    for (const [x, z] of [[40, -8], [40, 8], [-40, 8]]) K.planter(B, x, z, 1.8, 1.8);
    K.sofa(B, 40, -11, 5, 'x', 1, 0x3a4a5a); K.sofa(B, -44, 11, 5, 'x', -1, 0x2a2a3a);
    for (const [x, z, c] of [[43, 0, 0xfff0d8], [20, 0, 0xbfe8ff], [4, 0, 0xbfe8ff], [-12, 0, 0xbfe8ff], [-28, 0, 0xc9b8ff], [-43, 0, 0xc9b8ff]]) B.lamp(x, z, c);
  },

  // ---------------------------------------------------------------- the Vigil Spire
  // Entered from the plaza by those who may: no chairs for the public, one desk and a great many lenses.
  'vigil-atrium'(B, T) {
    K.shell(B, 12, 14, { n: 'window' }, VIGIL, { wall: 0x262632, window: { sill: 2.4, pitch: 1.4 } });
    K.glassDoors(B, 12, 0, -1, 0, C.violet); B.spot('street', 9.4, 0);
    B.use(10.6, 0, 'Out to Legation Terraces', () => T.street('vigil'), { r: 2.2 });
    T.lift('vigil', -12, 0, 1, 0);
    K.desk(B, -3, 0, 6, 'z', 1, { c: C.dark, accent: C.violet, screen: C.violet }); B.seat('clerk', 'spire_clerk', -4.4, 0, H2, { sit: false });
    B.use(-1.4, 0, 'Speak to the night desk', () => T.talk('night_desk'), { r: 2.2 });
    for (const z of [-7, 7]) for (const x of [-7, 4]) K.column(B, x, z, 1.1, 0x2c2c3a);
    for (const z of [-10, -6, 6, 10]) K.securityEye(B, -11.4, z, 4.4);
    B.sign('WHAT IS SAID IS KEPT', 7, '#c9b0ff', -11.86, 4.5, -7, H2); K.emblem(B, -12, 7, 3.4, 1, 0, 0x8f8aa0, 1.2);
    for (const r of [2, 3.2]) B.K.tor(3, .03, 0, r, .05, C.violet, { glow: 1.2, rx: H2, seg: 40, rs: 4 });
    for (const x of [-6, 6]) B.beam(x, 0, .4, 28, 0x16161e, .4);
    for (const [x, z] of [[-6, 0], [4, -6], [4, 6], [9, 0]]) B.lamp(x, z, 0xb8a8ff);
  },
  // Banks of reels taking down the quarter, one cubicle to a listener.
  'vigil-listening'(B, T) {
    K.shell(B, 12, 17, { e: 'window', s: 'window' }, VIGIL, { wall: 0x262632 });
    T.lift('vigil', -12, 0, 1, 0);
    const reel = (x, z) => { B.solid(x, z, 1.6, .8, 0, 2.1, C.dark); for (const s of [-.4, .4]) { B.K.cyl(x + s, 1.55, z + .44, .3, .3, .08, C.steel, { flat: true, rx: H2, seg: 12 }); B.K.cyl(x + s, 1.55, z + .48, .1, .1, .1, C.violet, { glow: 1.6, rx: H2, seg: 8 }); } B.b(x, z + .42, 1.2, .04, .7, .95, C.cyan, { glow: B.d() < .5 ? 1.2 : .5 }); };
    for (const z of [-11, -6, 6, 11]) { for (const x of [-7, -5, -3, -1, 1, 3]) reel(x, z); for (const x of [-6, -2, 2]) stool(B, x, z + 1.6, 0x2a2a3a); }
    B.seat('clerk', 'spire_clerk', -6, -9.4, PI); B.seat('clerk', 'spire_clerk', 2, 12.6, PI);
    for (const [n, x, z] of [[1, -5, -9.8], [2, 1, 7.2], [3, -3, 12.2]]) B.spot('spool' + n, x, z);
    K.desk(B, 8, -12, 3.4, 'x', 1, { c: C.dark, accent: C.violet }); B.spot('duty', 8, -10.4); B.spot('duty_seat', 8, -13.4);
    B.b(1, -16.9, 14, .06, 1.2, 3.8, 0x0e0e16); for (let i = 0; i < 40; i++) B.b(-5.6 + (i % 10) * 1.45, -16.84, .9, .04, 1.4 + Math.floor(i / 10) * .6, 1.75 + Math.floor(i / 10) * .6, i % 7 === 3 ? C.red : C.violet, { glow: .5 + B.d() });
    for (const x of [-9, 5]) B.beam(x, 0, .3, 34, 0x14141c, .3);
    for (const [x, z] of [[-4, -8], [-4, 8], [8, -11], [8, 6], [-9, 0]]) B.lamp(x, z, 0x9fa8ff);
  },
  // Five rooms with a chair each. The doors answer to the officer's board.
  'vigil-cells'(B, T) {
    K.shell(B, 12, 17, { e: 'window' }, VIGIL, { wall: 0x2c2c36, window: { sill: 2, pitch: 1.2 } });
    T.lift('vigil', -12, 10, 1, 0);
    for (let i = 0; i < 5; i++) {
      const x = -9.6 + i * 4.8;
      if (i < 4) B.solid(x + 2.4, -13, .4, 8, 0, B.H, 0x34343f);
      B.solid(x - 1.75, -9, 1.3, .4, 0, B.H, 0x34343f); B.solid(x + 1.75, -9, 1.3, .4, 0, B.H, 0x34343f);
      K.gate(B, 'cell' + (i + 1), x, -9, 2.2, .3, i === 2 ? C.cyan : C.violet);
      stool(B, x, -13.4); B.b(x, -16.4, 2.4, .8, .4, .5, C.steel); B.b(x, -13, .5, .5, B.H - .1, B.H - .04, 0xfff0d0, { glow: 1.5 });
      B.sign(String(i + 1), .5, '#c9b0ff', x + 1.75, 2.4, -8.78);
      B.spot('cell' + (i + 1), x, -13.2); B.spot('cell_front' + (i + 1), x, -7.4);
    }
    K.desk(B, 3, 5, 5, 'x', -1, { c: C.dark, accent: C.violet }); B.spot('board', 3, 3.6); B.spot('officer', 3, 6.6);
    K.partition(B, -12, 4, -5, 4, { h: 2.8 }); K.sofa(B, 8, 13, 4, 'x', -1, 0x2a2a3a); K.fileRow(B, 9, 2, 5, 'z', { h: 2, mark: C.violet });
    B.b(0, -7.9, 23.6, .12, .012, .024, C.red, { glow: 1.4 });
    for (const [x, z] of [[-7, -5], [2, -5], [3, 6], [-8, 10], [8, 10]]) B.lamp(x, z, 0xc0b8ff);
  },
  // The Warden's own room: the schedules that are never posted, behind a round door, before a wall of glass.
  'vigil-vault'(B, T) {
    K.shell(B, 12, 17, { n: 'window', e: 'window', s: 'window' }, VIGIL, { wall: 0x20202a });
    T.lift('vigil', -12, 0, 1, 0);
    // the vault itself, free-standing in the north half
    B.solid(2, -12, 9, 4, 0, 4.6, 0x3a3a48); B.b(2, -12, 9.4, 4.4, 4.6, 4.9, C.brass);
    B.K.cyl(2, 2.2, -9.95, 1.8, 1.8, .2, C.steel, { flat: true, rx: H2, seg: 28 }); B.K.tor(2, 2.2, -9.82, 1.35, .12, C.brass, { flat: true, seg: 28, rs: 6 }); B.K.tor(2, 2.2, -9.8, .55, .08, C.violet, { glow: 1.7, seg: 18, rs: 5 });
    for (let i = 0; i < 4; i++) B.b(2, -9.78, i % 2 ? 2.2 : .14, .08, i % 2 ? 2.13 : 1.1, i % 2 ? 2.27 : 3.3, C.brass);
    B.spot('safe', 2, -8.6);
    K.desk(B, 6, 2, 5, 'z', -1, { c: 0x2a1c28, accent: C.red, screen: C.violet }); B.spot('warden', 8, 2); B.spot('warden_front', 3.6, 2);
    for (const z of [-5, 9]) for (const x of [-6, 0]) K.column(B, x, z, 1, 0x30303e);
    for (const z of [-1, 5]) K.fileRow(B, -8, z + 6, 5, 'x', { h: 2.4, mark: C.red });
    K.holoTable(B, -4, 2, 1.6, C.violet);
    for (const [x, z] of [[9, -13], [9, 13]]) K.planter(B, x, z, 1.4, 1.4);
    for (const r of [3, 4.4]) B.K.tor(5, B.H - .08, 2, r, .05, C.red, { glow: 1.1, rx: H2, seg: 48, rs: 4 });
    for (const [x, z, c] of [[5, 2, 0xffd0c8], [2, -7, 0xc9b8ff], [-7, -10, 0x9fa8ff], [-7, 10, 0x9fa8ff]]) B.lamp(x, z, c);
  },
};
