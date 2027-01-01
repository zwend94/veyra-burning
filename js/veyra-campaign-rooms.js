// Only campaign geometry. Reuses the city's sealed-room builder and draw
// ownership without altering any existing district, road or interior.
import { G, Kit } from './core.js';

const TEAL = 0x70d7c8, STONE = 0x536373, DARK = 0x222933, VIOLET = 0xa56bff;
const flat = { flat: true };
function device(B, x, z, y = 1.1, col = TEAL) {
  B.solid(x, z, 1.1, 1.1, 0, y, STONE);
  B.b(x, z, .72, .72, y, y + .06, col, { glow: 1.5 });
  B.K.tor(x, y + .45, z, .34, .06, col, { glow: 1.4, seg: 12, rs: 5, flat: true });
}
function gate(B, name, x, z, w) {
  const K = new Kit();
  K.box(x, B.H / 2, z, w, B.H, .5, DARK, flat);
  for (let a = -w / 2 + .35; a < w / 2; a += .6) K.box(x + a, B.H / 2, z + .27, .07, B.H - .6, .06, TEAL, { glow: 1 });
  const mesh = K.build({ cast: false }); B.group.add(mesh);
  B.col(x, z, w, .5, 0, B.H); B.group.userData[name] = { mesh, box: B.boxes.at(-1) };
}
function updateGate(pl, name, open) {
  const d = pl.group.userData[name];
  if (!d || d.box.off === !!open) return false;
  d.mesh.visible = !open; d.box.off = !!open; return true;
}

export const CAMPAIGN_ROOMS = [
  { id: 'counterhall', kind: 'campaign', town: 'foundry', name: 'Hall of the Counterweight',
    blurb: 'An old Listener room behind the Foundry’s pressure wall. Two plates answer to different hands.',
    sign: 'COUNTERWEIGHT', col: '#70d7c8', door: [DARK, STONE, TEAL], h: 5.4, seed: 7117, amb: [0xc0efe1, .87], clear: .8,
    open: () => !!G.flags.veyraCampaign?.stillwater,
    build(B) {
      B.shell(12, 21, STONE, 0x3a4c50, 0x253337);
      for (const side of [-1, 1]) {
        B.solid(side * 8.75, 7, 6.5, 1.1, 0, B.H, STONE);
        B.solid(side * 8.75, -6, 6.5, 1.1, 0, B.H, STONE);
        for (const z of [-17, -10, 0, 11, 17]) {
          B.solid(side * 10.7, z, .75, .95, 0, B.H, DARK);
          B.sconce(side * 12, z, -side, 0, TEAL, 2.7);
        }
      }
      gate(B, 'gatePush', 0, 7, 11);
      gate(B, 'gatePull', 0, -6, 11);
      device(B, -6, 11.1); B.spot('push', -6, 12);
      device(B, 6, 1.1); B.spot('pull', 6, 2);
      device(B, 0, -17); B.spot('cut', 0, -14.8);
      B.spot('guard1', -4, -12); B.spot('guard2', 4, -12); B.spot('boss', 0, -11);
      for (const [x, z] of [[0, -13], [0, 0], [0, 13]]) B.lamp(x, z, TEAL);
      B.exit(0, 21, DARK, TEAL);
    },
    update(pl) { const a = updateGate(pl, 'gatePush', G.flags.veyraCampaign?.counterPush === 1); return updateGate(pl, 'gatePull', G.flags.veyraCampaign?.counterPull === 1) || a; },
  },
  { id: 'quietannex', kind: 'campaign', town: 'sump', entry: 'sumpward', name: 'Quiet Works Annex',
    blurb: 'A sealed intake and listening room under the Sumpward lift. The intake lamp is never off.',
    sign: 'ANNEX INTAKE', col: '#a56bff', door: [DARK, STONE, VIOLET], h: 5.2, seed: 7119, amb: [0xe5d6f4, .75], clear: .8,
    open: () => (G.flags.ug?.ch || 0) >= 5 || (G.flags.ug?.ch === 4 && !!G.flags.ug.ingress),
    build(B) {
      B.shell(14, 19, 0x5c5968, 0x413f4e, 0x302a38);
      // Side approach and central processing desk. The partitions leave
      // continuous walkable lines along both flanks and between the consoles.
      B.solid(0, 11, 6, 1.2, 0, 1.1, DARK);
      B.solid(-6, 2, 1.1, 12, 0, 3.8, 0x56505c);
      B.solid(6, 2, 1.1, 12, 0, 3.8, 0x56505c);
      for (const [x, z] of [[-10, 7], [10, 5], [-10, -8], [10, -8]]) B.solid(x, z, 1.3, 1.3, 0, 1.4, STONE);
      for (const [x, z] of [[-8, 12], [8, 12], [0, 2], [-10, -11], [10, -11], [0, -15]]) B.lamp(x, z, x ? 0xe2d8ca : VIOLET);
      device(B, -10, -14, 1.15, VIOLET); device(B, 10, -14, 1.15, VIOLET);
      B.solid(0, -16, 6, 1.2, 0, 1.2, STONE); B.b(0, -16, 5.6, .85, 1.2, 1.25, VIOLET, { glow: .8 });
      B.spot('intake', 0, 13.4); B.spot('service', -10, 2); B.spot('files', -10, -12.35);
      B.spot('venn', 0, -13.7); B.spot('damper', 10, -12.35);
      B.spot('guard1', -2.6, 4); B.spot('guard2', 2.6, 4); B.spot('guard3', 0, -6);
      B.exit(0, 19, DARK, VIOLET);
    },
  },
];
