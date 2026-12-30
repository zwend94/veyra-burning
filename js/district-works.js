// Near-only architecture for the districts that are not made of towers: the Quiet Ward's prison, the Anchorage's port
// buildings, the Foundry's plant, Keelside's wreck and shanties, Lantern Pier's stalls. One generator per kind of
// building in `masses`, each step a frame's work. Rules and coordinates: docs/URBAN_KIT.md, "Near facades".
import { SURF } from './urban.js';

const { masonry: MA, paint: PA, metal: ME, cloth: CL, wood: WOOD } = SURF, up = { mitre: true };
const spread = (n, w, f) => { for (let i = 0; i <= n; i++) f(-w / 2 + w * i / n, i); };
const pick = (R, a) => a[Math.floor(R() * a.length)];

export const WORKS = {
  // A prison built like a dam: leaning buttresses, flared watch towers, a crowned eye over the yard
  ward: {
    *wall(m, { wall, bar }) {
      const stone = 0x55536a, iron = 0x24242d;
      for (let f = 0; f < 4; f++) {
        const g = wall(f); if (g.w < 20) continue;
        spread(Math.round(g.w / 14), g.w - 2, u => {
          if (f === 0 && Math.abs(g.at(u, 0, 0)[0] - 22) < 6) return; // the visiting-hours board hangs here
          g.run(u, 1.5, [[.29, 0], [.29, 3.1], [1, 4.3], [.7, 9.3], [0, 10]], stone, MA); bar(g.at(u, 9.6, .1), g.at(u, 11.5, 1), .12, iron, ME);
        });
        g.run(0, g.w, [[.2, 9.4], [.5, 9.8], [0, 10.5]], stone, MA);
        for (const [o, y] of [[.45, 10.4], [.7, 10.95], [.95, 11.45]]) g.box(0, g.w, o, o + .04, y, y + .05, iron, ME, 'ftr');
        yield;
      }
    },
    *gate(m, { wall, look }) {
      for (const f of [0, 2]) {
        const g = wall(f), stone = 0x55536a; for (const e of [-1, 1]) { g.run(e * 8.2, 3.4, [[.25, 0], [.25, 3.1], [.8, 5], [.5, 13], [-.6, 14]], stone, MA); g.lamp(e * 8.2, .3, .3, .95, 5.6, 12.2, 0x9a5cff, 1.4); }
        for (const [w, y0, y1] of [[11, 12, 14], [7, 14, 15.8], [3, 15.8, 18.4]]) { g.box(0, w, -2.5, -.7, y0, y1, stone, MA, 'fst'); g.box(0, w + .5, -2.5, -.5, y1 - .35, y1, 0x3a3948, MA, 'fstb'); }
        g.lamp(0, .5, -.9, -.5, 13, 17.6, 0x9a5cff, 1.5);
      }
      yield;
    },
    *eye(m, { wall }) {
      const stone = 0x55536a, dark = 0x33323f;
      for (let f = 0; f < 4; f++) {
        const g = wall(f); g.run(0, 7, [[3.4, 3], [2.6, 4.2], [.2, 9]], dark, MA, up); g.run(0, 7, [[0, 18], [.9, 23], [3, 28]], stone, MA, up);
        for (const u of [-5.9, -2, 2, 5.9]) g.run(u, .6, [[2.9, 27], [4.2, 28.6], [4.4, 34.4], [3.6, Math.abs(u) > 3 ? 39 : 36.6], [3.3, Math.abs(u) > 3 ? 39 : 36.6]], stone, MA);
        for (const u of [-2.6, 2.6]) g.run(u, .8, [[.1, 8], [.8, 9.5], [.5, 19], [0, 20]], dark, MA);
      }
      yield;
    },
    *watch(m, { wall }) {
      const stone = 0x55536a; for (let f = 0; f < 4; f++) {
        const g = wall(f); g.run(0, 3, [[0, 11.5], [.7, 14.5], [2.4, 18]], stone, MA, up); g.run(0, 3, [[2.6, 20.9], [3.2, 21.6], [1.4, 23.2]], 0x33323f, MA, up);
        g.run(0, 1.1, [[.29, 0], [.29, 3.1], [.9, 4], [.6, 9], [0, 12]], stone, MA); for (const e of [-1, 1]) g.box(e * 3.6, .5, 2.4, 2.75, 17.6, 21.2, stone, MA, 'fs');
      }
      yield;
    },
    *block(m, { wall, fine, look }) {
      const stone = 0x5b596e, dark = 0x33323f;
      for (let f = 0; f < 4; f++) {
        const g = wall(f), front = !(f & 1);
        if (front) for (let i = 0; i <= 8; i++) { const u = -24 + i * 6, y = f === 0 && i === 4 ? 9.4 : f ? 7 : 6.4; g.run(u, .8, [[0, y], [1, y + 1], [1, 12.6], [.5, 15], [-.3, 15]], stone, MA); }
        else for (const u of [-3.4, 0, 3.4]) g.run(u, .8, [[0, 7], [.9, 8], [.9, 12.6], [.5, 15], [-.3, 15]], stone, MA);
        g.run(0, g.w, [[.5, 13.5], [.8, 13.9], [.2, 14.6], [-.3, 14.6]], dark, MA, up);
        if (front) for (let i = 0; i < 8; i++) {
          const c = -21 + i * 6; if (f === 0) { g.run(c, 2, [[0, 11.3], [.8, 11.4], [.8, 11.7], [0, 12.2]], stone, MA); if (fine) for (const e of [-1, 1]) g.box(c + e * .6, .35, 0, .45, 8.5, 11.3, dark, MA, 'fs'); g.run(c, 2.8, [[-2, 13.6], [-2, 15.3], [-5.6, 13.6]], dark, ME); g.pane(c, 2.3, -1.97, 14.1, 15, 0x9a5cff, .9); }
          else g.run(c, 1.4, [[0, 9.4], [.5, 9.5], [.5, 11.4], [0, 11.8]], dark, MA);
        }
      }
      yield;
    },
  },

  // A civil port: arched trusses over the hangars, a folded canopy down the concourse, a flared control tower
  anchorage: {
    *hangar(m, { wall, lit, glow, bar, fine }) {
      const white = 0xd8d4c4, steel = 0x5a666e, teal = 0x2f8f8a, orange = 0xd9861f, g = wall(0), W = 20.4, n = fine ? 12 : 8, rise = 7.4;
      const p = (i, k = 0) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * (W + k), 13 + Math.sin(a) * (rise + k)]; };
      for (const [j, o] of [.7, -9, -18, -27, -35.8].entries()) for (let i = 0; i < n; i++) {
        const [a, b, c, d] = [p(i), p(i + 1), p(i + 1, .9), p(i, .9)], q = o - (j ? .5 : 1), col = j ? steel : white;
        lit.face([g.at(...a, o), g.at(...b, o), g.at(...c, o), g.at(...d, o)], col, ME); lit.face([g.at(...b, q), g.at(...a, q), g.at(...d, q), g.at(...c, q)], col, ME);
        lit.face([g.at(...d, o), g.at(...c, o), g.at(...c, q), g.at(...d, q)], j ? steel : orange, ME); lit.face([g.at(...b, o), g.at(...a, o), g.at(...a, q), g.at(...b, q)], col, ME);
      }
      // a glazed fan over the door, and purlins from truss to truss
      for (let i = 0; i < n; i++) { const a = p(i, -.1), b = p(i + 1, -.1); glow.face([g.at(a[0], 13.1, .25), g.at(b[0], 13.1, .25), g.at(b[0], Math.max(13.1, b[1]), .25), g.at(a[0], Math.max(13.1, a[1]), .25)], i % 3 ? 0x9fd8dc : 0xffd9a0, 0, .75); if (i) g.box(a[0], .22, .2, .5, 13, a[1], white, ME, 'fs'); }
      for (const i of [.25, .5, .75]) { const a = p(n * i, .3); bar(g.at(...a, .2), g.at(...a, -36), .4, steel, ME); }
      yield;
      for (const f of [1, 2, 3]) {
        const s = wall(f), k = Math.round(s.w / 6); spread(k, s.w - 1, u => s.run(u, .7, [[.29, 0], [.29, 3.1], [1.4, 8], [.9, 13.1], [0, 13.4]], white, ME));
        for (const y of [8.4, 11.3]) s.run(0, s.w, [[0, y], [.3, y + .05], [.3, y + .25], [0, y + .4]], teal, ME); for (let i = 0; i < k; i++) s.pane(-s.w / 2 + .5 + (s.w - 1) * (i + .5) / k, (s.w - 1) / k - 1.1, .05, 8.9, 11.2, i % 4 === 1 ? 0x46616a : 0xbfe6e4, .8);
        s.run(0, s.w, [[.05, 12.6], [.8, 13.1], [.8, 13.6], [-.2, 14.2]], steel, ME);
      }
      yield;
    },
    *concourse(m, { wall, lit, bar, fine }) { // under the gate signs, clear of heads
      const g = wall(1), n = fine ? 32 : 16, w = g.w / n, tip = i => (i & 1 ? 7.5 : 6.3), white = 0xe6e0cc, shadeCol = 0x9ab4b2;
      for (let i = 0; i < n; i++) { const a = -g.w / 2 + i * w, b = a + w, A = g.at(a, 7.55, .1), B = g.at(b, 7.55, .1), C = g.at(b, tip(i + 1), 5), D = g.at(a, tip(i), 5); lit.face([D, C, B, A], white, PA); lit.face([A, B, C, D], shadeCol, PA); }
      for (let z = -78; z <= 78; z += 19.5) for (const e of [-1, 1]) if (Math.abs(z + e * 4) < 80) bar(g.at(-z, 4.2, -.5), g.at(-z - e * 4, 6.7, 3.6), .3, 0xd9861f, ME);
      yield;
    },
    *control(m, { wall }) {
      const white = 0xd8d4c4, steel = 0x4a545c; for (let f = 0; f < 4; f++) {
        const g = wall(f); g.run(0, 7, [[0, 23], [.9, 28], [4, 34]], white, PA, up); for (const e of [-1, 1]) g.run(e * 2.7, .9, [[0, 6.2], [1.2, 7.5], [.7, 23], [0, 25]], white, PA);
        g.run(0, 7, [[4.5, 39.4], [5.7, 39.9], [5.7, 40.4], [1.5, 42]], steel, ME, up); g.run(0, 7, [[4, 34.6], [4.4, 34.8], [4.4, 35.5], [4, 35.5]], 0xd9861f, ME, up);
      }
      yield;
    },
    *terminal(m, { wall }) {
      for (let f = 0; f < 4; f++) { const g = wall(f); g.run(0, g.w, [[.3, 4.9], [1.8, 5.3], [1.8, 5.6], [.2, 6]], 0xd8d4c4, PA, up); spread(Math.round(g.w / 4), g.w - 1, u => { if (f || Math.abs(u) > 2.4) g.box(u, .45, 0, .28, 0, 5, 0xd8d4c4, PA, 'fs'); }); }
      yield;
    },
    *tank(m, { bar, ring, fine }) {
      const steel = 0x5a666e, orange = 0xd9861f, at = (a, r, y) => [m.x + Math.cos(a) * r, y, m.z + Math.sin(a) * r], n = 16;
      ring(0, 0, [[7.6, 9.9], [8.9, 10.2], [8.9, 10.4], [7.6, 10.4]], n, steel, ME); ring(0, 0, [[8.85, 11.4], [8.85, 11.55]], n, orange, ME);
      for (let i = 0; i < n; i += fine ? 1 : 2) bar(at(i * Math.PI / 8, 8.8, 10.4), at(i * Math.PI / 8, 8.8, 11.5), .1, orange, ME);
      if (fine) for (let i = 0; i < 20; i++) { const a = -.4 + i * .16, y = 3.4 + i * .35; bar(at(a, 7.6, y), at(a, 8.7, y), .24, steel, ME); if (i < 19) bar(at(a, 8.7, y + .9), at(a + .16, 8.7, y + 1.25), .1, orange, ME); }
      yield;
    },
  },

  // Heavy plant: raking brackets, saw-tooth roof lights, galleries and pipes round the crucibles
  foundry: {
    *mill(m, { wall, glow }) {
      const iron = 0x3a3433, rust = 0x7a4a30, ochre = 0xb0802a, hot = 0xffb040;
      for (const f of [1, 3]) {
        const g = wall(f); for (let i = 0; i < 9; i++) g.run((f === 1 ? 1 : -1) * (38.5 - i * 11), .9, [[-.5, 3.1], [1.2, 8.6], [1.2, 13.6], [0, 14]], rust, ME);
        g.run(0, 99, [[0, 13.9], [1.3, 14.2], [1.3, 15], [-.2, 15.4]], iron, ME); g.run(0, 96, [[-.3, 10.6], [.4, 10.4], [.8, 10.9], [.6, 11.6], [-.3, 11.7]], ochre, ME);
      }
      yield;
      const g = wall(0); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const o = -3 - k * 11, u = s * 12.6; g.run(u, 9.4, [[o, 15], [o, 17.8], [o - 7.5, 15]], rust, ME); g.pane(u, 8.6, o + .04, 15.5, 17.4, k % 3 ? hot : 0xff7a2a, .8); }
      for (const f of [0, 2]) {
        const e = wall(f); e.box(0, 18, -.4, .5, 14.2, 19, iron, ME, 'fstr'); e.box(0, 9.5, -.4, .5, 19, 21, iron, ME, 'fstr'); for (const [w, y] of [[19, 18.7], [10.5, 20.8]]) e.box(0, w, -.6, .8, y, y + .4, ochre, ME);
        const c = Array.from({ length: 8 }, (_, i) => e.at(Math.cos(i * Math.PI / 4 + .39) * 1.7, 17 + Math.sin(i * Math.PI / 4 + .39) * 1.7, .56)); glow.face(c, hot, 0, 1); for (const s of [-1, 1]) e.box(s * 15.6, 4, -.2, .7, 11, 15.8, rust, ME, 'fst');
      }
      yield;
    },
    *crucible(m, { ring, bar, fine }) {
      const iron = 0x3a3433, ochre = 0xb0802a, rust = 0x8a5230, at = (i, n, r, y) => { const a = (i + .5) * Math.PI * 2 / n; return [m.x + Math.cos(a) * r, y, m.z + Math.sin(a) * r]; };
      for (let i = 0; i < 8; i++) bar(at(i, 8, 9.9, 3.2), at(i, 8, 7.9, 25), .55, iron, ME);
      ring(0, 0, [[8.4, 18.4], [10.9, 18.9], [10.9, 19.2], [8.2, 19.2]], 14, iron, ME); ring(0, 0, [[10.8, 20.2], [10.8, 20.4]], 14, ochre, ME); for (let i = 0; i < 14; i += fine ? 1 : 2) bar(at(i, 14, 10.75, 19.2), at(i, 14, 10.75, 20.3), .1, ochre, ME);
      ring(0, 0, [[9.2, 10.6], [10.6, 10.9], [11.1, 11.6], [10.6, 12.3], [9, 12.6]], 14, rust, ME); for (let i = 0; i < 4; i++) bar(at(i, 4, 10.4, 11.4), at(i, 4, 9.4, 5), .8, rust, ME);
      ring(0, 0, [[9, 29.4], [10.6, 30.8], [10.6, 31.7], [9.2, 31.7], [8.2, 30.2]], 14, iron, ME);
      yield;
    },
    *stack(m, { ring, bar }) {
      ring(0, 0, [[2.7, 44.5], [3.9, 47.4], [3.9, 48.8], [2.9, 48.8]], 10, 0x3a3433, ME); for (const s of [-.35, .35]) bar([m.x + s, 3.2, m.z + 4.3], [m.x + s, 45, m.z + 3], .12, 0xb0802a, ME);
      for (let y = 5; y < 44; y += 3) bar([m.x - .35, y, m.z + 4.25 - (y - 3.2) * .031], [m.x + .35, y, m.z + 4.25 - (y - 3.2) * .031], .1, 0xb0802a, ME);
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; bar([m.x + Math.cos(a) * 3, 40, m.z + Math.sin(a) * 3], [m.x + Math.cos(a) * 7, 3.2, m.z + Math.sin(a) * 7], .1, 0x24201e, ME); }
      yield;
    },
    *office(m, { wall }) {
      const brick = 0x7a5a44, iron = 0x3a3433; for (let f = 0; f < 4; f++) {
        const g = wall(f); g.run(0, g.w, [[.5, 6.4], [1, 6.8], [1, 7.2], [-.4, 7.7]], iron, ME, up); g.run(0, g.w, [[.29, 0], [.29, .7], [.1, .9]], iron, MA, up);
        for (const u of f & 1 ? [-6.6, 6.6] : [-9.6, -4.7, 0, 4.7, 9.6]) g.box(u, .7, 0, .28, .9, 6, brick, MA, 'fs');
        if (!(f & 1)) { g.run(0, 12, [[-4, 6.5], [-4, 8.8], [-7, 9.8]], iron, ME); g.pane(0, 11, -3.96, 7.5, 8.6, 0xffc070, .8); }
      }
      yield;
    },
    *hopper(m, { wall, bar }) {
      for (let f = 0; f < 4; f++) {
        const g = wall(f), o = -.9; bar(g.at(-4, 3.2, o), g.at(4, 8.8, o), .3, 0x55585e, ME); bar(g.at(4, 3.2, o), g.at(-4, 8.8, o), .3, 0x55585e, ME);
        g.run(0, 10, [[0, 8.8], [.6, 9.2], [.6, 9.7], [0, 10]], 0x3a3433, ME, up); for (const u of [-3, 0, 3]) g.box(u, .45, 0, .4, 10, 12.4, 0x5c3626, ME, 'fs');
      }
      yield;
    },
  },

  // A liner nobody moved: strakes, davits and boats along the wreck, and shanties patched out of its plates
  keelside: {
    *hull(m, { wall, lit, bar, fine }) {
      const plate = 0x9a6a58, red = 0x8a3a30, rib = 0x5a4c44, white = 0xd8cbb4;
      for (const f of [0, 2]) {
        const g = wall(f);
        for (const [a, b] of [[-40, -31], [-23, -5], [5, 23], [31, 40]]) {
          for (const y of [3.15, 6.3]) g.run((a + b) / 2, b - a, [[0, y], [.24, y + .1], [.24, y + .45], [0, y + .6]], plate, ME);
          if (fine) for (let x = a + 2.5; x < b - 1; x += 4) g.run(x, 2.1, [[.05, 5.25], [.45, 5.3], [.45, 5.42], [.05, 5.7]], rib, ME);
        }
        g.run(0, 80, [[0, 9.4], [.25, 9.5], [.25, 9.85], [0, 10]], plate, ME);
        // the bulwark flares out, broken where the stair comes up on the south side
        for (const [a, b] of f ? [[-40, 40]] : [[-40, -12.5], [-5.5, 40]]) { g.run((a + b) / 2, b - a, [[.05, 10.6], [.6, 12.2], [1.2, 13.2], [1.2, 13.5], [.7, 13.5]], red, ME); g.box((a + b) / 2, b - a, .7, 1.35, 13.5, 13.62, white, WOOD); }
        for (let x = -36; x <= 36; x += 6) if (f || x < -13 || x > 16) g.run(x, .3, [[0, 8.2], [.35, 8.6], [.75, 12], [0, 12]], rib, ME);
        // boats on davits
        for (const u of f ? [-30, 0, 30] : [-30, 28]) {
          const cloth = f ? 0x3f6a68 : 0xb0562a, station = [[-3.6, .08], [-2.5, .72], [0, 1], [2.5, .72], [3.6, .08]].map(([x, k]) => [[-.75, 0], [-.6, -1], [0, -1.5], [.6, -1], [.75, 0], [0, .55]].map(([o, y]) => g.at(u + x, 10.5 + y * (y < 0 ? .4 + .6 * k : k) + (1 - k) * .35, 2.2 + o * k)));
          for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const p = station[i], q = station[i + 1], n = (j + 1) % 6; lit.face([q[j], q[n], p[n], p[j]], j > 3 ? cloth : white, j > 3 ? CL : PA); }
          for (const e of [-2.5, 2.5]) { bar(g.at(u + e, 12.4, .8), g.at(u + e, 14.3, 1.5), .22, rib, ME); bar(g.at(u + e, 14.3, 1.5), g.at(u + e, 14.5, 2.3), .2, rib, ME); bar(g.at(u + e, 14.5, 2.2), g.at(u + e, 10.7, 2.2), .07, 0x24201e, ME); }
        }
      }
      yield;
    },
    *stern(m, { wall, ring, fine }) {
      const plate = 0x9a6a58, rib = 0x5a4c44;
      for (const f of [0, 2]) {
        const g = wall(f); for (const y of [3.15, 6.2, 10.4]) g.run(0, 44, [[0, y], [.26, y + .1], [.26, y + .5], [0, y + .65]], plate, ME); spread(8, 43, u => g.run(u, .5, [[0, 3.1], [.4, 3.6], [.4, 11.4], [0, 12]], rib, ME));
        if (fine) for (let x = -16; x <= 18; x += 4) g.run(x * (f ? -1 : 1), 1.9, [[.05, 5.4], [.5, 5.45], [.5, 5.58], [.05, 5.85]], rib, ME);
      }
      for (const [x, z] of [[-14, 6], [-14, -6], [10, 8], [10, -8]]) { ring(x, z, [[.8, 16], [.8, 18.6], [1.3, 19], [1.5, 20.2], [.9, 21]], 8, 0x8a5230, ME); ring(x, z, [[1, 16], [1.15, 16.5], [.8, 16.8]], 8, rib, ME); }
      yield;
    },
    *funnel(m, { wall, bar }) {
      for (let f = 0; f < 4; f++) { const g = wall(f); for (const y of [19.4, 24.4]) g.run(0, g.w, [[0, y], [.9, y + .3], [.9, y + .7], [0, y + .9]], 0x5a4c44, ME, up); if (!(f & 1)) { spread(4, 12.6, u => g.box(u, .35, 0, .4, 16, 27, 0x5a4c44, ME, 'fs')); for (const u of [-5.5, 5.5]) bar(g.at(u, 26.5, .1), g.at(u * 1.8, 16.2, 13), .12, 0x24201e, ME); } }
      yield;
    },
    *shack(m, { wall, ring, lit, bar, R, fine }) {
      const rust = 0x7a4a30, plank = 0x6a5240, tin = [0x8a5a3c, 0x55686a, 0x6a6a4a, 0x8a3a30, 0x4f6a68], y = m.y, top = m.h, F = m.face > 0 ? 0 : 2, s = F ? -1 : 1;
      for (let f = 0; f < 4; f++) {
        const g = wall(f); for (const e of [-1, 1]) g.box(e * (g.w / 2 - .15), .34, 0, .2, y, top, plank, WOOD, 'fs');
        g.run(0, g.w, [[0, top - .5], [.2, top - .4], [.2, top + .1], [0, top + .15]], plank, WOOD);
        if (fine && f !== F) for (let i = 0; i < 2; i++) { const w = 1 + R() * 1.8, h = .7 + R() * 1.3, v = y + .3 + R() * (top - y - h - .6); g.box((R() - .5) * (g.w - w - 1), w, 0, .11, v, v + h, pick(R, tin), ME, 'fst'); }
      }
      // the front: window surround, a lamp by the door, and a second roof of loose sheets over the first
      const g = wall(F), u = s * m.w * .22; for (const e of [-1, 1]) g.box(u + e * .98, .24, 0, .24, y + 1.2, y + 2.6, plank, WOOD, 'fs'); g.box(u, 2.3, 0, .28, y + 1.02, y + 1.22, plank, WOOD, 'fst'); g.lamp(-s * m.w * .22 + 1.05, .24, .04, .27, y + 1.9, y + 2.35, 0xffb45e, 1.3);
      if (!m.two) {
        for (let i = 0, n = 3; i < n; i++) { const w = m.w / n + .5, a = -m.w / 2 + m.w * (i + .5) / n, o = .5 + R() * .7, z = top + .42 + R() * .12; g.run(a, w, [[o, z], [o, z + .08], [-m.d * .55, z + .85]], pick(R, tin), ME); g.run(a, w, [[-m.d * .55, z + .85], [-m.d - .4, z + .1], [-m.d - .4, z]], pick(R, tin), ME); }
        const k = R(); if (k < .4) { const x = (R() - .5) * m.w * .5; ring(x, 0, [[.24, top + .6], [.24, top + 2.6]], 6, rust, ME); ring(x, 0, [[.55, top + 2.6], [.05, top + 3.1]], 6, 0x2a2422, ME); }
        else if (k < .65) { const c = [m.x - m.w * .25, 0, m.z]; bar([c[0], top + .5, c[2]], [c[0], top + 3.4, c[2]], .1, 0x2a2422, ME); for (const h of [2.2, 2.7, 3.2]) bar([c[0] - .8 + h * .15, top + h, c[2]], [c[0] + .8 - h * .15, top + h, c[2]], .06, 0x8a8f98, ME); }
      } else { // two storeys: a railed terrace on the free half, with a cloth roof
        const x0 = -m.w / 2 + .3, x1 = x0 + m.w * .22, yb = top + .3, c = pick(R, [0xb0562a, 0x3f6a78, 0xb08a3a, 0x8a3a4a]), d = m.d / 2 - .3, P = (x, h, z) => [m.x + x, h, m.z + z];
        for (const z of [-d, 0, d]) bar(P(x0, yb, z), P(x0, yb + (z ? 2.3 : 2.7), z), .13, plank, WOOD); for (const h of [.5, 1]) bar(P(x0, yb + h, -d), P(x0, yb + h, d), .08, plank, WOOD); for (const z of [-d, d]) bar(P(x0, yb + 1, z), P(x1, yb + 1, z), .08, plank, WOOD);
        for (const e of [-1, 1]) for (const under of [0, 1]) { const q = [P(x0 - .4, yb + 2.7, 0), P(x1 + .5, yb + 2.9, 0), P(x1 + .5, yb + 2.4, e * (d + .5)), P(x0 - .4, yb + 2.2, e * (d + .5))]; lit.face((e < 0) !== !!under ? q : q.reverse(), c, CL, under ? .6 : 1); }
      }
      yield;
    },
  },

  // A pier's gaiety: sunburst crowns and scallops on the booths, onion finials and a paper moon over the stage
  pier: {
    *booth(m, { wall, lit, ring, fine }) {
      const cream = 0xf0e0d0, g = wall(0), n = 8; for (const f of [0, 2]) wall(f).run(0, 11.4, [[.2, 4.92], [.2, 5], [-4.3, 7]], m.wall, CL);
      if (m.crown) for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n), P = (t, k) => g.at(Math.cos(t) * 5 * k, 6.6 + Math.sin(t) * 1.4 * k, .3); lit.face([g.at(0, 6.6, .3), P(b, 1), P(a, 1)].reverse(), i & 1 ? cream : m.wall, PA); lit.face([g.at(0, 6.6, .1), P(b, 1), P(a, 1)], m.wall, PA); if (fine) { const t = (a + b) / 2, u = Math.cos(t) * 5.15, y = 6.6 + Math.sin(t) * 1.55; g.lamp(u, .26, .15, .42, y - .13, y + .13, i & 1 ? 0xffb02e : m.col, 1.6); } }
      spread(9, 10.2, (u, i) => { if (i < 9) { const w = 10.2 / 9; lit.face([g.at(u, 4.62, .32), g.at(u + w * .5, 4.05, .36), g.at(u + w, 4.62, .32), g.at(u + w, 4.95, .3), g.at(u, 4.95, .3)], i & 1 ? cream : m.wall, CL); } });
      for (const e of [-1, 1]) { ring(e * 5.5, 4.2, [[.3, 4.9], [.3, 6.4], [.5, 6.7], [.5, 7], [.28, 7.4], [.03, 8.4]], 6, 0xd9a441, ME); wall(e > 0 ? 1 : 3).run(0, 8.4, [[.05, 4.3], [.35, 4.5], [.35, 4.9], [0, 5]], cream, PA); }
      yield;
    },
    *stage(m, { wall, ring, lit, glow }) {
      const gold = 0xd9a441, plum = 0x8a2f60, g = wall(3), n = 14, w = 42 / n;
      for (let i = 0; i < n; i++) { const a = -21 + i * w, c = i & 1 ? plum : 0xc8527a; lit.face([g.at(a, 10.6, .25), g.at(a + w * .25, 9.5, .4), g.at(a + w * .5, 9.15, .45), g.at(a + w * .75, 9.5, .4), g.at(a + w, 10.6, .25)], c, CL); }
      for (const f of [0, 1, 2, 3]) wall(f).run(0, wall(f).w, [[.05, 11], [.6, 11.4], [.6, 11.9], [.2, 12.1]], gold, PA, up);
      for (const x of [-11, 11]) for (const z of [-21, 21]) ring(x, z, [[.7, 11.8], [1.3, 12.8], [1.1, 13.7], [.35, 14.8], [.05, 17]], 8, x < 0 ? 0x2b8a80 : plum, PA);
      for (const u of [-20.5, 20.5]) for (const y of [2, 6, 9.6]) g.box(u, 1.1, .1 - 1.9, .1 - 1, y, y + .4, gold, PA, 'fst');
      // the moon: a crescent over the name board
      for (let i = 0; i < 14; i++) { const P = (k, r, dx) => { const t = k / 14 * Math.PI * 1.5 + Math.PI * .75; return g.at(Math.cos(t) * r + dx, 18 + Math.sin(t) * r, .2); }, e = k => 1 - Math.sin(k / 14 * Math.PI) * .42, q = [P(i, 3.6, 0), P(i + 1, 3.6, 0), P(i + 1, 3.6 * e(i + 1), 0), P(i, 3.6 * e(i), 0)]; glow.face(q, 0xffe2a0, 0, 1.3); lit.face(q.slice().reverse(), gold, PA); }
      for (const u of [-1.2, 1.2]) g.box(u, .2, 0, .15, 12, 14.8, gold, ME, 'fsr');
      yield;
    },
  },
};
