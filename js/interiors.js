// Interiors: walk-in rooms behind street doors. Three cantinas, two shops, a room for each safehouse and a Dominion garrison.
// Each room is a sealed box 6 km up, over its own district. Nothing else is built that high and nothing flies there (ships cross
// to orbit at 5200 m, ground cars stop at 1400 m), so no street, weather or traffic shows inside and no room is seen from outside.
// A door on a facade below leads in. Own rng streams and flat tints, so nothing elsewhere moves. Every room is a place shaped like
// buildDeeps() returns, with `under: true, home: <district>`. Life inside (barkeeps, regulars, clerks, the garrison) is interiorlife.js.
import { THREE, G, V3, Kit, mats, rng, sign, packSurface } from './core.js';
import { freeReplaced } from './static-buffers.js';
import { urbanMaterial } from './urban.js';
import { roots, addProvider, raycast, groundAt, solid } from './world.js';
import { linkNodes, populate } from './crowd.js';
import { placePlayer } from './player.js';
import { reachable } from './finds.js';
import { postList } from './liberation.js';
import { HOUSES, doorList, owned, openHouse } from './safehouse.js';
import { CODEX } from './journal.js';
import { LINES } from './lines.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import * as life from './interiorlife.js';
import {legacyInteriorCentre} from './connected-worlds-plan.js';
import { CAMPAIGN_ROOMS } from './veyra-campaign-rooms.js';

export const ALT = 6000;
const PI = Math.PI, H2 = PI / 2, f = (o = {}) => ({ ...o, flat: true });
// where each room hangs, from the centre of its district: one slot per room there, 360 m apart
const SLOTS = [[0, -360], [360, 0], [-360, 0], [0, 360]];
const AMB = 0xffa63a, WARM = 0xffc88a, VIOLET = 0xa56bff, DARK = 0x221e1c, WOOD = 0x6a4c34, PLANK = 0x8a6a48, IRON = 0x4a443c, RUST = 0x7a4228;

// ---------------------------------------------------------------- painted surfaces
// Floors, walls and ceilings carry their shade and lamp light in vertex colours. The triangles are appended to the room's own two
// Kit meshes (floor and walls lit, ceiling unlit so it never goes black), so they cost no draw call and no texture.
const tint = new THREE.Color(), lin = c => { tint.set(c); return [tint.r, tint.g, tint.b]; };
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, j, k = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
// one quad, corners in order round it (front face by the right-hand rule), a colour at each corner
function face(out, pts, col) { for (const i of [0, 1, 2, 0, 2, 3]) { out.p.push(...pts[i]); out.c.push(...col(...pts[i])); } }
function append(group, key, mat, add) {
  if (!add.p.length) return;
  let m = group.userData[key];
  if (!m) { m = new THREE.Mesh(new THREE.BufferGeometry(), mat); group.add(m); group.userData[key] = m; }
  const g = new THREE.BufferGeometry();
  for (const [name, more] of [['position', add.p], ['color', add.c]]) {
    // the batch may be packed (16-bit colour), so read it through the getters, never the raw array
    const was = m.geometry.attributes[name], n = was ? was.count * 3 : 0, all = new Float32Array(n + more.length);
    for (let i = 0; i < n; i += 3) { const v = i / 3; all[i] = was.getX(v); all[i + 1] = was.getY(v); all[i + 2] = was.getZ(v); } // getX also decodes half floats
    all.set(more, n); g.setAttribute(name, new THREE.BufferAttribute(all, 3));
  }
  g.computeVertexNormals(); m.geometry.dispose(); m.geometry = freeReplaced(g, packSurface);
}
// light pooled round a point, tinted by the lamp: -> the colour brightened
function lamplit(c, sources, x, y, z, r, k) {
  let R = 0, G_ = 0, B_ = 0;
  for (const l of sources) { const dx = x - l.x, dy = y === null ? 0 : y - l.y, dz = z - l.z, v = Math.exp(-(dx * dx + dy * dy + dz * dz) / (r * r)); R += v * l.c[0]; G_ += v * l.c[1]; B_ += v * l.c[2]; }
  return [c[0] * (1 + k * Math.min(1.3, R)), c[1] * (1 + k * Math.min(1.3, G_)), c[2] * (1 + k * Math.min(1.3, B_))];
}
function paint(B, st, rects, walls, foot, lamps, glows) {
  const lit = { p: [], c: [] }, un = { p: [], c: [] }, H = B.H;
  const shade = (x, z) => { let s = 1; for (const [x0, x1, z0, z1] of foot) { const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); s = Math.min(s, .38 + .62 * sm(0, .8, d)); } return s; };
  const [kind, floorC, cw, cd] = st.floor, base = lin(floorC);
  // floor: planks, tiles or plates, seams left open onto the darker slab below
  for (const [x0, x1, z0, z1, door] of rects) {
    const nx = Math.max(1, Math.round((x1 - x0) / cw)), nz = Math.max(1, Math.round((z1 - z0) / cd)), sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const run = kind === 'plank' ? 3 : kind === 'plate' ? 2 : 1, o = kind === 'plank' ? j * 2 % 3 : 0, ui = Math.floor((i + o) / run), uj = kind === 'plate' ? Math.floor(j / 2) : j;
      const v = .82 + hash(ui, uj, B.def.seed % 97) * .34 + (kind === 'tile' && (i + j) & 1 ? .22 : 0);
      const gl = (i + o) % run ? 0 : .012, gn = kind === 'plate' && j % 2 ? 0 : .014;
      const a = x0 + i * sx + gl, b = x0 + (i + 1) * sx, c = z0 + j * sz + gn, d = z0 + (j + 1) * sz;
      face(lit, [[a, .016, c], [a, .016, d], [b, .016, d], [b, .016, c]], (x, y, z) => {
        // walked paler down the middle and from the door, grime and shadow along the walls and under things
        const worn = door ? Math.exp(-((x * x) / 6)) * .2 : 0, wall = .55 + .45 * sm(0, 1.3, Math.min(x - x0, x1 - x, z - z0, z1 - z));
        const k = v * wall * shade(x, z) * (1 + worn * (.6 + hash(x * 3 | 0, z * 3 | 0) * .8));
        return lamplit([base[0] * k, base[1] * k, base[2] * k], lamps, x, null, z, 1.9, 1.5 * (.35 + .65 * shade(x, z)));
      });
    }
    // ceiling: unlit, faintly warm, brighter round each fitting and darker into the corners
    const C = lin(st.ceil), mx = Math.ceil((x1 - x0) / 1.4), mz = Math.ceil((z1 - z0) / 1.4), ux = (x1 - x0) / mx, uz = (z1 - z0) / mz;
    for (let j = 0; j < mz; j++) for (let i = 0; i < mx; i++) {
      const a = x0 + i * ux, b = a + ux, c = z0 + j * uz, d = c + uz, v = .85 + hash(i, j, 5) * .3;
      face(un, [[a, H - .006, c], [b, H - .006, c], [b, H - .006, d], [a, H - .006, d]], (x, y, z) => {
        const k = v * (.6 + .4 * sm(0, 2, Math.min(x - x0, x1 - x, z - z0, z1 - z)));
        return lamplit([C[0] * k, C[1] * k, C[2] * k], lamps, x, null, z, 1.5, 4);
      });
    }
  }
  // walls: skirting, wainscot, rail and upper wall. (ax, az) to (bx, bz), seen from the left-hand side of that run
  const Sk = lin(st.skirt), Wa = lin(st.wains), Ra = lin(st.rail), Up = lin(st.upper), wh = st.wh || 1.25;
  for (const [ax, az, bx, bz] of walls) {
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, n = Math.max(1, Math.round(len / (st.pw || 1.1))), w = len / n;
    const nx = -dz, nz = dx, out = .008;
    const band = (i, y0, y1, c, v, inset = 0) => {
      const p = (t, y) => [ax + dx * t + nx * out, y, az + dz * t + nz * out], a = i * w + inset, b = (i + 1) * w - inset;
      face(lit, [p(a, y0), p(b, y0), p(b, y1), p(a, y1)], (x, y, z) => {
        const t = (x - ax) * dx + (z - az) * dz, k = v * (.45 + .55 * sm(0, .55, y)) * (1 - .45 * sm(H * .5, H, y)) * (.6 + .4 * sm(0, 1.2, Math.min(t, len - t)));
        return lamplit(lamplit([c[0] * k, c[1] * k, c[2] * k], glows, x, y, z, .95, 2.6), lamps, x, y, z, 2.6, .8);
      });
    };
    for (let i = 0; i < n; i++) {
      const v = .86 + hash(i, ax * 3 + az, 2) * .28;
      band(i, 0, .17, Sk, 1);
      band(i, .17, wh, Wa, .6); band(i, .17, wh - .08, Wa, v, .05);
      band(i, wh, wh + .1, Ra, 1);
      const rows = Math.max(2, Math.round((H - wh - .1) / .6)), h = (H - wh - .1) / rows, u = .93 + hash(i >> 1, az + ax * 7, 3) * .14;
      for (let r = 0; r < rows; r++) band(i, wh + .1 + r * h, wh + .1 + (r + 1) * h, Up, u);
    }
  }
  return [lit, un];
}

// A room with no painted finish of its own (the sealed halls) gets cut stone and worn flags from the city's surface kit.
const BARE = { surface: { grime: .35, brick: [1.4, .6], paving: 1.8, puddles: 0, gloss: .2, panel: [2.6, 1.7, .5] } };
// ---------------------------------------------------------------- builder (local metres, origin at the floor's centre, way out on +z)
export function roomBuilder(def) {
  const X = def.x, Y = def.y ?? ALT, Z = def.z, H = def.h, K = new Kit(), group = new THREE.Group(), boxes = [], nodes = [], spots = {}, lamps = [], signs = [], uses = [], seats = [], grids = [];
  const rects = [], walls = [], foot = [], pools = [], glows = [];
  let style = null;
  group.position.set(X, Y, Z);
  const box = (x0, x1, y0, y1, z0, z1) => ({ x0: X + x0, x1: X + x1, y0: Y + y0, y1: Y + y1, z0: Z + z0, z1: Z + z1 });
  const B = {
    K, group, H, def, r: rng(def.seed), boxes,
    d: rng(def.seed * 7 + 13),   // dressing only, so the layout's stream r is never moved
    b(x, z, w, d, y0, y1, c, o) { K.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, c, f(o)); },
    col(x, z, w, d, y0, y1) { boxes.push(box(x - w / 2, x + w / 2, y0, y1, z - d / 2, z + d / 2)); },
    solid(x, z, w, d, y0, y1, c, o) { B.b(x, z, w, d, y0, y1, c, o); B.col(x, z, w, d, y0, y1); },
    spot(name, x, z) { spots[name] = V3(X + x, Y, Z + z); },
    lamp(x, z, c = WARM) { pools.push({ x, y: H - .5, z, c: lin(c) }); B.b(x, z, 1.02, 1.02, H - .06, H, 0x2a2420); B.b(x, z, .8, .8, H - .12, H - .06, c, { glow: 1.8 }); if (lamps.length < 8) lamps.push([X + x, Y + Math.min(H - .4, 4.4), Z + z, c]); },
    sign(text, w, color, x, y, z, ry = 0) { const m = sign(text, w, color); m.material.side = THREE.FrontSide; m.position.set(x, y, z); m.rotation.y = ry; group.add(m); signs.push(m); },
    // walls stand outside the floor rectangle; doors = {n,s:[x0,x1], w,e:[z0,z1]} leave gaps
    room(x0, x1, z0, z1, doors, c) {
      const run = (a, b, gap, wall) => { if (!gap) return wall(a, b); if (gap[0] > a) wall(a, gap[0]); if (b > gap[1]) wall(gap[1], b); };
      for (const [side, z] of [['n', z0 - .5], ['s', z1 + .5]]) run(x0 - 1, x1 + 1, doors[side], (a, b) => B.solid((a + b) / 2, z, b - a, 1, 0, H, c));
      for (const [side, x] of [['w', x0 - .5], ['e', x1 + .5]]) run(z0, z1, doors[side], (a, b) => B.solid(x, (a + b) / 2, 1, b - a, 0, H, c));
    },
    // floor, roof and four walls round one rectangle
    shell(w, d, wall, floor, roof) { B.solid(0, 0, w * 2 + 2, d * 2 + 2, -.6, 0, floor); B.solid(0, 0, w * 2 + 2, d * 2 + 2, H, H + .6, roof); B.room(-w, w, -d, d, {}, wall); B.grid(-w, w, -d, d); B.dress(-w, w, -d, d); },
    // looks only, from here to `beam`: the room's colours, its painted surfaces, contact shade and fittings
    style(s) { style = s; },
    wall(ax, az, bx, bz) { walls.push([ax, az, bx, bz]); },
    dress(x0, x1, z0, z1, doors = {}) {
      rects.push([x0, x1, z0, z1, z1 > 0]);
      const run = (a, b, gap, put) => { if (!gap) return put(a, b); if (gap[0] > a) put(a, gap[0]); if (b > gap[1]) put(gap[1], b); };
      run(x0, x1, doors.n, (a, b) => B.wall(a, z0, b, z0)); run(x0, x1, doors.s, (a, b) => B.wall(b, z1, a, z1));
      run(z0, z1, doors.w, (a, b) => B.wall(x0, b, x0, a)); run(z0, z1, doors.e, (a, b) => B.wall(x1, a, x1, b));
    },
    foot(x, z, w, d) { foot.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); },
    // a wall light at head height and above, with its glow painted on the wall behind; (nx, nz) points into the room
    sconce(x, z, nx, nz, c = WARM, y = 2.35) {
      const ax = Math.abs(nx), az = Math.abs(nz);
      B.b(x + nx * .04, z + nz * .04, ax * .08 + az * .34, az * .08 + ax * .34, y - .22, y + .22, 0x2a2420);
      B.b(x + nx * .13, z + nz * .13, ax * .12 + az * .2, az * .12 + ax * .2, y - .13, y + .15, c, { glow: 1.5 });
      glows.push({ x, y: y + .1, z, c: lin(c) });
    },
    // a ceiling beam or duct, unlit so it reads against the dark: a darker body with a paler underside
    beam(x, z, w, d, c = 0x3a2a20, drop = .34) { B.b(x, z, w, d, H - drop, H - .01, c, { glow: .75 }); B.b(x, z, w > d ? w : w * .6, w > d ? d * .6 : d, H - drop - .02, H - drop, c, { glow: 1.25 }); },
    // the way back to the street: a door on the inside of the +z wall at z = d
    exit(x, d, panel, glow) {
      B.b(x, d - .04, 2, .08, 0, 2.8, 0x2a2622); B.b(x, d - .1, 1.5, .06, 0, 2.6, panel); B.b(x + .5, d - .16, .08, .3, 1.1, 1.4, 0xd9a441); B.b(x, d - .12, 1.6, .08, 2.7, 2.8, glow, { glow: 1.8 });
      B.spot('exit', x, d - 1.3); B.spot('spawn', x, d - 2.4); uses.push({ x, z: d - 1.3, r: 2.2, label: () => `Out to ${G.places.find(p => p.id === def.town)?.name || 'the street'}`, act: rm => leave(rm) });
    },
    // something to walk up to: a handle at (x, z)
    use(x, z, label, act, o = {}) { uses.push({ x, z, label, act, r: o.r || 2.2, on: o.on }); },
    // a seated or standing figure drawn by interiorlife.js: role, look id, where, facing
    seat(role, look, x, z, yaw, o = {}) { seats.push({ role, look, x, z, yaw, sit: o.sit !== false, y: o.y || 0 }); },
    grid(x0, x1, z0, z1, step = def.step || 2.6, clear = def.clear ?? .9) { grids.push([x0, x1, z0, z1, step, clear]); },
    done() {
      // walk nodes on a grid, kept where nothing solid stands within `clear`
      for (const [x0, x1, z0, z1, step, cl] of grids) {
        const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step));
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          const x = X + x0 + (i + .5) * (x1 - x0) / nx, z = Z + z0 + (j + .5) * (z1 - z0) / nz;
          if (!boxes.some(k => k.y1 > Y + .3 && k.y0 < Y + 1.8 && x > k.x0 - cl && x < k.x1 + cl && z > k.z0 - cl && z < k.z1 + cl)) nodes.push([x, Y, z]);
        }
      }
      const hull = K.build({ pack: true, ...(style ? {} : { mat: urbanMaterial(BARE) }) }); group.add(hull);
      if (style) {
        for (const k of boxes) { const w = k.x1 - k.x0, d = k.z1 - k.z0; if (k.y0 - Y < 1.05 && k.y1 - Y > .2 && (k.y1 - k.y0 < H - .1 || Math.max(w, d) < 2.5)) foot.push([k.x0 - X, k.x1 - X, k.z0 - Z, k.z1 - Z]); }
        const [lit, un] = paint(B, style, rects, walls, foot, pools, glows);
        append(hull, 'lit', mats.lit, lit); append(hull, 'glow', mats.glow, un);
        hull.userData.lit.receiveShadow = true;
      }
      group.traverse(m => { if (m.isMesh && m.material.map) m.castShadow = false; });
      let ext = 0; for (const k of boxes) ext = Math.max(ext, Math.abs(k.x0 - X), Math.abs(k.x1 - X), Math.abs(k.z0 - Z), Math.abs(k.z1 - Z));
      return {
        id: def.id, name: def.name, blurb: def.blurb, zone: 'city', under: true, home: def.town, kind: def.kind, def, x: X, y: Y, z: Z, pos: V3(X, Y, Z), seed: def.seed, folk: def.folk || 0,
        group, boxes, pads: [], nodes, npcs: [], spots, lamps, parked: [], signs, seats, ext, H,
        uses: uses.map(u => ({ ...u, pos: V3(X + u.x, Y, Z + u.z) })),
      };
    },
  };
  return B;
}

// ---------------------------------------------------------------- props (shared with other room authors, e.g. tower-kit.js)
export function legs(B, x, z, w, d, h, c, t = .09) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.b(x + sx * (w - t) / 2, z + sz * (d - t) / 2, t, t, 0, h, c); }
export function table(B, x, z, w = 1.3, d = 1.3, c = WOOD) { B.col(x, z, w, d, 0, .78); legs(B, x, z, w - .08, d - .08, .78, c, .12); B.b(x, z, w - .1, d - .1, .62, .78, c); B.b(x, z, w + .12, d + .12, .78, .84, PLANK); }
export function stool(B, x, z, c = 0x5a4234) { legs(B, x, z, .38, .38, .42, 0x32241c, .07); B.b(x, z, .44, .44, .42, .49, c); B.foot(x, z, .3, .3); }
export function bench(B, x, z, w, d, c = WOOD) { B.col(x, z, w, d, 0, .45); for (const s of [-1, 1]) B.b(x + s * (w / 2 - .14), z, .14, d - .06, 0, .32, 0x32241c); B.b(x, z, w, d, .3, .45, c); }
// mugs, cups and jugs standing on a surface at height y
export function mugs(B, x, z, w, d, y, n, cols = [0x8a8f98, 0xd9a441, 0xe8dcc0]) { const r = B.d; for (let i = 0; i < n; i++) { const s = .09 + r() * .05; B.b(x + (r() - .5) * w, z + (r() - .5) * d, s, s, y, y + .1 + r() * .12, cols[Math.floor(r() * cols.length)]); } }
// the face of a counter toward the room: stiles, a rail to rest a boot on and a shadow under the lip
export function front(B, x, z, w, h, c, step = 1.2) { for (let i = 0, n = Math.round(w / step); i <= n; i++) B.b(x - w / 2 + .06 + i * (w - .12) / n, z + .03, .12, .06, 0, h - .1, c); B.b(x, z + .02, w, .04, h - .12, h - .02, 0x1c1612); B.b(x, z + .16, w - .2, .07, .2, .27, 0xb0802a); }
// shallow open shelving flat on a wall facing +z, crowded with goods (no collision: it is within a shoulder of the wall)
export function rack(B, x, z, w, y0, rows, goods) { const r = B.d; for (let j = 0; j < rows; j++) { const y = y0 + j * .62; B.b(x, z + .14, w, .28, y, y + .05, 0x7a5a3a); for (let t = -w / 2 + .15; t < w / 2 - .15;) { const s = .14 + r() * .34; if (r() < .85) B.b(x + t + s / 2, z + .14, s, .22, y + .05, y + .14 + r() * .34, goods[Math.floor(r() * goods.length)]); t += s + .05; } } for (let t = 0; t <= 3; t++) B.b(x - w / 2 + t * w / 3, z + .14, .07, .3, y0 - .3, y0 + rows * .62, 0x2a201a); }
export function bottles(B, x0, x1, z, y, cols) { const r = B.r; for (let x = x0; x < x1; x += .34) if (r() < .8) B.b(x, z, .14, .14, y, y + .22 + r() * .16, cols[Math.floor(r() * cols.length)], { glow: .7 }); }
export function shelf(B, x, z, w, d, h, c, items) { B.solid(x, z, w, d, 0, h, c); const r = B.r; for (let y = .55; y < h - .2; y += .7) for (let i = 0; i < w / .5; i++) if (r() < .7) B.b(x - w / 2 + .3 + i * .5, z + (d > .6 ? 0 : d * .2), .32, d * .6, y, y + .2 + r() * .3, items[Math.floor(r() * items.length)]); }
export function crate(B, x, z, s, c) { B.solid(x, z, s, s, 0, s, c); B.b(x, z, s + .04, s + .04, s * .42, s * .56, 0x3a3230); legs(B, x, z, s + .05, s + .05, s + .02, 0x42352a, .1); for (const k of [-1, 0, 1]) B.b(x + k * s * .3, z, s * .24, s * .92, s, s + .015, 0x8a7256); }
function coil(B, x, z, c = 0x9a8a62) { B.K.tor(x, .16, z, .45, .14, c, f({ rx: H2, seg: 16, rs: 5 })); B.K.tor(x, .4, z, .38, .13, c, f({ rx: H2, seg: 16, rs: 5 })); B.col(x, z, 1.1, 1.1, 0, .55); }

// ---------------------------------------------------------------- the rooms
// kind: cantina | shop | home | garrison. town: the district whose street door leads here. house: the safehouse it belongs to.
const DEFS = [
  { id: 'hawser', kind: 'cantina', town: 'anchorage', name: 'The Slack Hawser', blurb: 'A dockside drinking hall. Rope on the walls, salt in the beer.', sign: 'THE SLACK HAWSER', col: '#ffb45e',
    door: [0x6a3a28, 0xd9a441, AMB], w: 14, d: 9, h: 5.2, folk: 2, seed: 4101, amb: [0xffd8b0, .8],
    build(B) {
      B.style({ floor: ['plank', 0x6a5038, 1.1, .6], skirt: 0x241a14, wains: 0x6e4a2e, rail: 0xb08a58, upper: 0x9a8a72, ceil: 0x2e2824, pw: .9 });
      B.shell(14, 9, 0x5a4e46, 0x2a221e, 0x2a2624);
      for (const x of [-12, -6, 0, 6, 12]) B.beam(x, 0, .5, 18, 0x4a3424, .45);
      for (const z of [-4.5, 4.5]) B.beam(0, z, 28, .24, 0x35261c, .24);
      for (const x of [-10, 6, 10]) B.sconce(x, -9, 0, 1);
      for (const x of [-9.5, 9.5]) B.sconce(x, 9, 0, -1);
      for (const z of [-6, 0]) B.sconce(14, z === 0 ? 8 : z, -1, 0); B.sconce(-14, -6.5, 1, 0); B.sconce(-14, 1.5, 1, 0);
      front(B, -3, -5.85, 12, 1.1, 0x6e4a2e, 1.5); mugs(B, -3, -6.3, 11, .9, 1.18, 22);
      for (let x = -8; x <= 2; x += 1.6) { stool(B, x, -5.3); }
      for (const x of [-7.5, -3, 1.5]) { B.b(x, -6.6, .08, .08, 1.18, 1.55, 0x8a8f98); B.b(x, -6.45, .08, .3, 1.5, 1.57, 0xb0802a); }
      for (const x of [4.6, 6.4]) { B.K.cyl(x, .6, -8.55, .55, .55, 1.2, 0x6a4a30, f({ seg: 10 })); for (const y of [.2, 1]) B.K.cyl(x, y, -8.55, .58, .58, .07, 0x2a2420, f({ seg: 10 })); }
      // life rings and a net of floats hung for decoration
      for (const z of [-1.5, 2.2]) { B.K.tor(-13.9, 3.1, z - 5, .55, .12, 0xc4562a, f({ ry: H2, seg: 14, rs: 5 })); B.K.tor(-13.9, 3.1, z - 5, .55, .125, 0xe8dcc0, f({ ry: H2, seg: 6, rs: 5, arc: .5 })); }
      for (let i = 0; i <= 8; i++) B.b(-13.93, -4 + i * 1.1, .03, .05, 2.9, 3.6, 0x9a8a62);
      for (const y of [2.9, 3.6]) B.b(-13.93, .4, .04, 9, y, y + .05, 0x9a8a62);
      // the bar along the back wall, bottles behind it
      B.solid(-3, -6.4, 12, 1.1, 0, 1.1, 0x4a3426); B.b(-3, -6.4, 12.3, 1.4, 1.1, 1.18, PLANK);
      B.solid(-3, -8.7, 12, .6, 0, 3.2, 0x2e2420); for (const y of [1.3, 2.1, 2.9]) bottles(B, -8.6, 2.6, -8.3, y, [0xffb45e, 0x7dff5a, 0xd9a441, 0x6ff0e0]);
      B.sign('RUM  STOUT  CHOWDER', 6, '#ffd79a', -3, 3.8, -8.95);
      B.seat('keep', 'hawser_keep', -3, -7.6, 0, { sit: false }); B.use(-3, -5.1, () => `Talk to ${life.who('hawser')}`, life.bar, { r: 2.6 });
      // a window on the docks: dark glass and the lamps of the berths
      B.b(13.94, 0, .06, 14, 1.7, 3.6, 0x16222e); for (let i = 0; i < 18; i++) B.b(13.9, -6.5 + i * .76 + B.r() * .3, .04, .12, 2 + B.r() * 1.2, 2.12 + B.r() * 1.2, i % 4 ? 0xffb45e : 0x6ff0e0, { glow: 1.4 });
      for (const [x, z] of [[-12.6, -7.6], [-12.6, -5.8], [12.6, 7.6], [-12.6, 7.4]]) coil(B, x, z);
      for (let i = 0; i < 9; i++) B.b(-13.95, -4 + i * 1.1, .05, .06, 1 + (i % 3) * .2, 3.6, 0x9a8a62);
      // crate tables, two regulars
      for (const [x, z] of [[-9, 0], [-4, 4], [2, -1], [4, 5]]) { crate(B, x, z, 1.1, 0x6a5a44); mugs(B, x, z, .7, .7, 1.11, 3); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) stool(B, x + a * 1.1, z + b * 1.1); }
      B.seat('regular', 'hawser_a', -9, 1.1, PI); B.seat('regular', 'hawser_b', 3.1, -1, -H2);
      // the music corner: a crate stage, a drum and a drummer
      B.solid(10.5, -6.5, 4.5, 3.6, 0, .25, 0x4a3a30); B.b(10.5, -6.5, 4.6, 3.7, .25, .27, PLANK);
      B.K.cyl(10.5, .25 + .45, -5.6, .5, .45, .9, 0x8a3a30, f({ seg: 12 })); B.b(10.5, -5.6, 1.05, 1.05, 1.14, 1.17, 0xe8dcc0); B.col(10.5, -5.6, 1, 1, 0, 1.2);
      B.b(10.9, -6.9, .5, .5, .25, .75, 0x5a4234); B.seat('band', 'hawser_band', 10.9, -6.9, 0, { y: .25 }); B.use(10.5, -3.6, 'Tip the drummer (5 cr)', life.tip);
      // the card table
      B.K.cyl(8, .39, 6, .9, .9, .78, WOOD, f({ seg: 14 })); B.col(8, 6, 1.7, 1.7, 0, .8); for (let i = 0; i < 5; i++) B.b(7.6 + i * .18, 6 + (i % 2) * .2, .14, .2, .8, .82, 0xf0e8d8);
      stool(B, 9.2, 6); B.seat('cards', 'hawser_cards', 9.2, 6, -H2); B.use(6.6, 6, () => `Play Undertow with ${life.who('hawser', 'cards')}`, life.cards);
      B.sign('THE SLACK HAWSER', 5, '#ffb45e', -13.92, 4.2, 4, H2);
      B.exit(0, 9, 0x6a3a28, AMB);
      for (const [x, z] of [[-3, -5], [-9, 1], [3, 1], [10.5, -5], [8, 5], [0, 6]]) B.lamp(x, z);
    } },
  { id: 'kettles', kind: 'cantina', town: 'glass', name: 'Seven Kettles', blurb: 'A tea house off the market. Low tables, paper screens, a kettle for every mood.', sign: 'SEVEN KETTLES', col: '#6ff0e0',
    door: [0x2b6e73, 0xe8dcc0, 0x6ff0e0], w: 11, d: 10, h: 4.6, folk: 2, seed: 4202, amb: [0xfff0d8, .9], clear: 1,
    build(B) {
      B.style({ floor: ['tile', 0x6e563c, 1.1, 1.1], skirt: 0x241612, wains: 0x6a3a2a, rail: 0x2b6e73, upper: 0xa89878, ceil: 0x3a2e28, wh: 1.05, pw: 1.3 });
      B.shell(11, 10, 0xc9b896, 0x2a2018, 0x3a2c26);
      for (const z of [-6.5, -1.5, 3.5, 8]) B.beam(0, z, 22, .34, 0x5a3424, .3);
      for (const x of [-7.5, 7.5]) B.beam(x, 0, .26, 20, 0x46281c, .2);
      for (const x of [-7.5, 7.5]) { B.sconce(x, -10, 0, 1, 0xfff0d0); B.sconce(x, 10, 0, -1, 0xfff0d0); }
      front(B, 0, -7.5, 10, 1, 0x7a4a30, .9); mugs(B, 0, -7.75, 9, .4, 1.06, 16, [0xe8dcc0, 0x2b6e73]);
      // tea chests on a high shelf, and hanging scrolls
      rack(B, -8, -10, 3.6, 1.5, 3, [0x2b6e73, 0x8a3a30, 0xd9a441, 0xe8dcc0]); rack(B, 8, -10, 3.6, 1.5, 3, [0x2b6e73, 0x8a3a30, 0xd9a441, 0xe8dcc0]);
      for (const s of [-1, 1]) for (const z of [-3.5, 1.5, 7]) { B.b(s * 10.95, z, .05, .9, 1.5, 3.5, 0xd8c9a6); for (const y of [1.45, 3.5]) B.b(s * 10.92, z, .08, 1.05, y, y + .07, 0x2a1a14); for (let i = 0; i < 5; i++) B.b(s * 10.9, z + (B.d() - .5) * .2, .02, .18 + B.d() * .2, 2 + i * .25, 2.12 + i * .25, i ? 0x3a2a22 : 0x8a3a30); }
      // paper screens lit from behind
      for (const z of [-6, -1, 4]) for (const s of [-1, 1]) { B.b(s * 10.94, z, .06, 3.4, .3, 3.8, 0xe8c48c, { glow: .34 }); for (const y of [.3, 1.3, 2.5, 3.72]) B.b(s * 10.89, z, .05, 3.5, y, y + .07, 0x5a3a2a); for (let i = 0; i <= 6; i++) B.b(s * 10.89, z - 1.7 + i * 3.4 / 6, .05, i % 6 ? .035 : .1, .3, 3.8, 0x5a3a2a); }
      // the kettle counter: seven kettles, tins behind
      B.solid(0, -8, 10, 1, 0, 1, 0x5a3a2a); B.b(0, -8, 10.2, 1.2, 1, 1.06, 0x8a5a3a);
      for (let i = 0; i < 7; i++) { const x = -4.5 + i * 1.5; B.K.cyl(x, 1.25, -8, .22, .3, .38, [0xb0802a, 0x8a8f98, 0xc4562a, 0x2b6e73][i % 4], f({ seg: 10 })); B.b(x + .28, -8, .18, .05, 1.36, 1.4, 0xffd79a, { glow: 1.2 }); }
      B.solid(0, -9.6, 10, .6, 0, 3, 0x3a2a22); for (const y of [1.2, 2]) bottles(B, -4.8, 4.8, -9.3, y, [0xd9a441, 0x2b6e73, 0xe85d9a, 0xe8dcc0]);
      B.sign('SEVEN KETTLES', 4.6, '#6ff0e0', 0, 3.6, -9.95);
      B.seat('keep', 'kettles_keep', 0, -9, 0, { sit: false }); B.use(0, -6.7, () => `Talk to ${life.who('kettles')}`, life.bar, { r: 2.6 });
      // low tables with benches either side
      for (const x of [-6, 0, 6]) for (const z of [-2, 4]) { if (x === 6 && z === -2) continue; B.col(x, z, 1.6, 1, 0, .4); legs(B, x, z, 1.5, .9, .3, 0x32201a, .12); B.b(x, z, 1.6, 1, .28, .4, 0x7a4a30); B.b(x, z, .5, 1.02, .4, .412, 0x8a3a30); B.K.cyl(x - .35, .51, z, .1, .15, .2, 0x2b6e73, f({ seg: 8 })); mugs(B, x + .3, z, .6, .6, .41, 3, [0xe8dcc0]); for (const s of [-1, 1]) bench(B, x, z + s * 1.05, 1.6, .5, 0x8a3a30); }
      B.seat('regular', 'kettles_a', -6, -3.05, 0); B.seat('regular', 'kettles_b', 0, 5.05, PI);
      // lanterns
      for (const [x, z] of [[-6, 1], [0, 1], [6, 1], [-3, 7], [3, 7]]) { B.b(x, z, .03, .03, 3.2, B.H, 0x2a2420); B.K.sph(x, 3, z, .55, .7, .55, x ? 0xff8a5a : 0xffd79a, { glow: 1.5 }); }
      // the music corner: a zither on a low stand
      B.solid(-8.5, -6.5, 1.6, .6, 0, .5, 0x3a2a22); B.b(-8.5, -6.5, 1.5, .5, .5, .6, 0x8a5a3a); for (let i = 0; i < 6; i++) B.b(-8.5, -6.7 + i * .08, 1.3, .01, .61, .62, 0xffe6b0, { glow: 1 });
      bench(B, -8.5, -7.5, 1, .5, 0x8a3a30); B.seat('band', 'kettles_band', -8.5, -7.5, 0); B.use(-8.5, -4.8, 'Tip the zither player (5 cr)', life.tip);
      // a screened alcove for cards
      B.solid(5.5, -4.4, .1, 3, 0, 2.4, 0xe8c48c, { glow: .3 }); for (let i = 0; i <= 5; i++) B.b(5.5, -5.9 + i * .6, .14, i % 5 ? .035 : .09, 0, 2.4, 0x5a3a2a); for (const y of [0, 1.15, 2.34]) B.b(5.5, -4.4, .14, 3.08, y, y + .06, 0x5a3a2a); table(B, 8.5, -4, 1.3, 1, 0x5a3a2a); for (let i = 0; i < 4; i++) B.b(8.2 + i * .2, -4, .14, .2, .84, .86, 0xf0e8d8);
      stool(B, 8.5, -5.1); B.seat('cards', 'kettles_cards', 8.5, -5.1, 0); B.use(8.5, -2.6, () => `Play Undertow with ${life.who('kettles', 'cards')}`, life.cards);
      B.exit(0, 10, 0x2b6e73, 0x6ff0e0);
      for (const [x, z] of [[0, -6], [-6, 0], [6, 0], [0, 6], [-8, -5], [8, -3]]) B.lamp(x, z, 0xfff0d0);
    } },
  { id: 'drip', kind: 'cantina', town: 'sump', name: 'The Drip', blurb: 'A Sump dive under a leaking main. Nobody minds the leak. It is the cleanest thing in here.', sign: 'THE DRIP', col: '#7dff5a',
    door: [0x3a3f35, 0x8a5230, 0x7dff5a], w: 9, d: 7, h: 4.2, folk: 2, seed: 4303, amb: [0xc8e0b0, .7], clear: .8,
    build(B) {
      B.style({ floor: ['plate', 0x46463c, .9, .9], skirt: 0x14160f, wains: 0x4a4632, rail: 0x8a5230, upper: 0x59604e, ceil: 0x22261e, wh: 1.15, pw: 1 });
      B.shell(9, 7, 0x3a3a34, 0x14140f, 0x1e1c1a);
      for (const x of [-6, 0, 6]) B.beam(x, 0, .4, 14, 0x3a3328, .22);
      for (const x of [-6, .5]) B.sconce(x, -7, 0, 1, 0x9dff5a); B.sconce(5, -7, 0, 1); B.sconce(-9, -3, 1, 0); B.sconce(-9, 4, 1, 0, 0xff7ac0); B.sconce(4, 7, 0, -1);
      // corrugated front to the bar, taps and mugs on it
      for (let z = -4.8; z < 3; z += .4) B.b(5.47, z, .06, .18, .05, 1, z % .8 > -.4 ? 0x6a5232 : 0x55402c); B.b(5.34, -1, .07, 7.8, .2, .27, 0xb0802a); mugs(B, 6, -1, .8, 7.4, 1.16, 16, [0x8a8f98, 0x7a4228]);
      // a standpipe, a leak and the bucket under it
      B.K.cyl(-8.7, B.H / 2, -1, .14, .14, B.H, RUST, f({ seg: 8 })); for (const y of [.5, 1.9, 3.3]) B.K.cyl(-8.7, y, -1, .19, .19, .12, IRON, f({ seg: 8 }));
      B.K.cyl(-3.5, .2, -5.9, .28, .22, .4, 0x8a8f98, f({ seg: 9 })); B.b(-3.5, -5.9, .03, .03, .9, 1.3, 0x7dff5a, { glow: .8 }); B.foot(-3.5, -5.9, .5, .5);
      for (const z of [-5, -1.5, 3]) { B.K.cyl(0, B.H - .45, z, .28, .28, 18, RUST, f({ rz: H2, seg: 8 })); for (let x = -8; x <= 8; x += 4) B.K.cyl(x, B.H - .45, z, .34, .34, .2, IRON, f({ rz: H2, seg: 8 })); }
      for (let i = 0; i < 7; i++) B.b(-7 + i * 2.3 + B.r(), -6 + B.r() * 12, .8 + B.r(), .6 + B.r(), .018, .022, 0x1c2a1e, { glow: .25 });
      for (let i = 0; i < 30; i++) B.b(-8.95, -6 + B.r() * 12, .05, .3 + B.r() * .8, .3 + B.r() * 3, .4 + B.r() * 3.2, [0x4a4a3a, 0x2f3a2c, 0x5a4232][i % 3]);
      // the bar down the east side
      B.solid(6, -1, 1, 8, 0, 1.1, 0x3a2f2a); B.b(6, -1, 1.3, 8.2, 1.1, 1.16, 0x55402c);
      B.solid(8.6, -1, .6, 8, 0, 2.8, 0x2a2420); for (const y of [1.2, 2]) for (let z = -4.6; z < 2.8; z += .36) if (B.r() < .75) B.b(8.3, z, .14, .14, y, y + .25, [0x7dff5a, 0x8a8a3a, 0xff4fa8][Math.floor(B.r() * 3)], { glow: .7 });
      B.sign('THE DRIP', 3.4, '#7dff5a', 8.25, 3.4, -1, -H2);
      B.seat('keep', 'drip_keep', 7.5, -1, -H2, { sit: false }); B.use(4.7, -1, () => `Talk to ${life.who('drip')}`, life.bar, { r: 2.6 });
      // barrels for tables
      for (const [x, z] of [[-2, -3], [1, 2.5], [-5.5, 3]]) { B.K.cyl(x, .5, z, .5, .5, 1, 0x5a4232, f({ seg: 10 })); B.b(x, z, 1.05, 1.05, 1, 1.03, 0x3a2f2a); for (const y of [.18, .8]) B.K.cyl(x, y, z, .53, .53, .08, IRON, f({ seg: 10 })); mugs(B, x, z, .6, .6, 1.03, 3); B.col(x, z, 1, 1, 0, 1); }
      for (const [x, z] of [[-2, -4.1], [-6.6, 3], [2.1, 2.5]]) stool(B, x, z);
      B.seat('regular', 'drip_a', -2, -4.1, 0); B.seat('regular', 'drip_b', -6.6, 3, H2);
      // the music corner: a squeezebox and the automaton who plays it
      crate(B, -7.6, -5.6, .55, 0x4a4a3a); B.seat('band', 'drip_band', -7.6, -5.6, PI / 4); B.b(-7.1, -5.1, .5, .3, .8, 1.2, 0x8a3a30); B.use(-5.6, -4, 'Tip the squeezebox player (5 cr)', life.tip);
      // cards at the back
      table(B, 2.5, -5, 1.4, 1, 0x3a2f2a); for (let i = 0; i < 5; i++) B.b(2.1 + i * .2, -5, .14, .2, .84, .86, 0xf0e8d8);
      stool(B, 2.5, -6.1); B.seat('cards', 'drip_cards', 2.5, -6.1, 0); B.use(2.5, -3.6, () => `Play Undertow with ${life.who('drip', 'cards')}`, life.cards);
      B.exit(-3, 7, 0x3a3f35, 0x7dff5a);
      for (const [x, z, c] of [[5, -1, 0x9dff5a], [-2, -3, WARM], [1, 2.5, WARM], [-6, -4, 0xff7ac0], [2.5, -5, WARM]]) B.lamp(x, z, c);
    } },
  { id: 'gristshed', kind: 'shop', town: 'sump', vendor: 'grist', name: "Grist's Back Shed", blurb: 'Where the good scrap goes before the yard sees it.', sign: "GRIST'S BACK SHED", col: '#ffa53d',
    door: [0x55402c, 0x8a8a3a, 0xffa53d], w: 8, d: 6, h: 4.4, folk: 1, seed: 4404, amb: [0xffe0c0, .8], clear: .8,
    build(B) {
      B.style({ floor: ['plate', 0x4e4234, .8, .8], skirt: 0x1c1610, wains: 0x7a4a2a, rail: 0x8a8a3a, upper: 0x6e6458, ceil: 0x2a241c, pw: .6 });
      B.shell(8, 6, 0x5a4a3a, 0x1e1a14, 0x2a2620);
      for (const x of [-5.3, 0, 5.3]) B.beam(x, 0, .36, 12, 0x4a3a26, .3); B.beam(0, -3.6, 16, .3, 0x5a3a22, .5);
      for (const x of [-7.3, 7.3]) B.sconce(x, -6, 0, 1, 0xffd09a, 2.9); B.sconce(-8, -1.5, 1, 0); B.sconce(8, 2.5, -1, 0);
      // scrap sorted on shelving behind the counter, sheets and tools on the side walls, hooks and chain overhead
      const scrap = [0x8a8f98, 0xc4562a, 0x5a6a4a, 0x2b6e73, 0xb0802a, 0x55585e];
      rack(B, -4.8, -6, 4.8, .5, 4, scrap); rack(B, 4.8, -6, 4.8, .5, 4, scrap); rack(B, 0, -6, 3.6, .5, 4, scrap);
      for (let i = 0; i < 9; i++) { const z = -5 + i * 1.2, h = .5 + B.d() * 1.2; B.b(-7.94, z, .08, .7 + B.d() * .4, 1.5, 1.5 + h, scrap[i % 6]); B.b(7.92, z, .08, .1, 1.5 + B.d() * .4, 2.6 + B.d() * .5, 0x8a8f98); B.b(7.9, z, .12, .34, 2.6, 2.82, i % 2 ? 0xc4562a : 0x55585e); }
      for (const [x, y] of [[-4.2, 2.7], [3.9, 3.1], [5.4, 2.5]]) { for (let h = y; h < B.H - .5; h += .16) B.b(x, -3.6, h % .32 < .16 ? .09 : .03, h % .32 < .16 ? .03 : .09, h, h + .13, 0x8a8f98); B.K.tor(x, y - .15, -3.6, .15, .035, 0x8a8f98, f({ seg: 8, rs: 4, arc: 4.6 })); }
      for (const [x, z, t] of [[-7.2, -2.6, 0], [-7, -1.4, 1], [6.9, -4.6, 2]]) { for (let i = 0; i < 3; i++) B.K.tor(x, .16 + i * .24, z, .42, .13, 0x26221e, f({ rx: H2, seg: 12, rs: 5 })); B.foot(x, z, 1, 1); }
      front(B, 0, -2.1, 7, 1.05, 0x3a2a1c, 1); mugs(B, -1, -2.5, 3, .7, 1.1, 9, scrap);
      B.b(3.1, -2.6, .1, .1, 1.1, 1.7, 0x55585e); B.b(3.1, -2.6, .9, .06, 1.68, 1.72, 0xb0802a); for (const s of [-1, 1]) B.K.cyl(3.1 + s * .42, 1.38, -2.6, .2, .14, .06, 0xb0802a, f({ seg: 8 }));
      B.solid(0, -2.6, 7, 1, 0, 1.05, 0x55402c); B.b(0, -2.6, 7.2, 1.2, 1.05, 1.1, 0x8a6a48); B.b(-2, -2.6, .5, .4, 1.1, 1.4, 0x8a8f98); B.b(2.2, -2.6, .7, .5, 1.1, 1.3, 0xffa53d, { glow: 1 });
      shelf(B, -3.5, -6.4, 6, .7, 3.2, 0x3a2a22, [0x8a8f98, 0xc4562a, 0x5a6a4a, 0x2b6e73]); shelf(B, 3.5, -6.4, 6, .7, 3.2, 0x3a2a22, [0x8a8f98, 0x55585e, 0xb0802a]);
      for (const [x, z] of [[-6.8, 3.5], [-6.6, 1], [6.8, 4.4]]) { const s = .8 + B.r() * .6; crate(B, x, z, s, [0x6a5a44, 0x55585e, RUST][Math.floor(B.r() * 3)]); }
      B.solid(6.9, 0, 1.2, 3.4, 0, .95, 0x3a3a42); B.b(6.9, 0, 1.3, 3.5, .95, 1, 0x8a8f98); B.b(6.7, .6, .2, .2, 1, 1.3, 0x6ff0e0, { glow: 2.2 }); for (let i = 0; i < 6; i++) B.b(6.9, -1.4 + i * .5, .3, .2, 1, 1.1 + B.r() * .3, 0x8a8a3a);
      B.seat('clerk', 'grist_clerk', 0, -3.8, 0, { sit: false }); B.use(0, -1.2, `Buy and sell at Grist's counter`, life.shop, { r: 2.6 });
      B.sign("GRIST'S BACK SHED", 4.4, '#ffa53d', 0, 3.55, -5.93);
      B.exit(0, 6, 0x55402c, 0xffa53d);
      for (const [x, z] of [[0, -2], [-5, 2], [5, 2]]) B.lamp(x, z, 0xffd09a);
    } },
  { id: 'cobbspares', kind: 'shop', town: 'keelside', vendor: 'cobb', name: "Cobb's Spares", blurb: 'Parts of a liner, sold one careful piece at a time.', sign: "COBB'S SPARES", col: '#ffa04a',
    door: [0x7a4a30, 0xd9a441, 0xffa04a], w: 9, d: 6, h: 4.8, folk: 1, seed: 4505, amb: [0xffe4c8, .8], clear: .8,
    build(B) {
      B.style({ floor: ['plate', 0x4a3c34, .9, .9], skirt: 0x1a1210, wains: 0x7a4a30, rail: 0xd9a441, upper: 0x7e746a, ceil: 0x2a2220, pw: 1.2 });
      B.shell(9, 6, 0x4a3e36, 0x1c1614, 0x221c1a);
      for (let z = -5; z <= 5; z += 2.5) B.beam(0, z, 18, .4, 0x4a3428, .3);
      for (const x of [-3.2, 8]) B.sconce(x, -6, 0, 1, 0xffd8a8, 2.9); B.sconce(-9, 0, 1, 0); B.sconce(9, 3.6, -1, 0);
      // hull frames on the back wall, spares racked and numbered, a turbine ring and pipe runs
      for (let x = -8; x <= 8; x += 2) B.b(x, -5.95, .22, .1, 0, 1.3, 0x3a2e28);
      rack(B, 3.5, -6, 6.6, .5, 4, [0x8a8f98, 0x55585e, 0xd9a441, 0x7a4a30, 0xc4562a]);
      B.K.tor(-2, 2.6, -5.86, .85, .14, 0x8a8f98, f({ seg: 18, rs: 5 })); for (let i = 0; i < 6; i++) B.K.box(-2, 2.6, -5.9, .12, 1.6, .06, 0x6a6f76, f({ rz: i * PI / 6 }));
      for (const y of [1.7, 2.1]) B.K.cyl(-8.8, y, 0, .09, .09, 11, y > 2 ? RUST : 0x8a8f98, f({ rx: H2, seg: 7 }));
      front(B, 0, -1.9, 8, 1.05, 0x55382a, 1); mugs(B, -1.5, -2.3, 4, .6, 1.1, 9, [0x8a8f98, 0x55585e, 0xd9a441]);
      B.solid(0, -2.4, 8, 1, 0, 1.05, 0x7a4a30); B.b(0, -2.4, 8.2, 1.2, 1.05, 1.1, 0x8a6a48);
      // a drive core that is still warm, behind a rail
      B.K.cyl(-6.4, 1.4, -4.4, 1.1, 1.3, 2.8, 0x55585e, f({ seg: 14 })); B.K.cyl(-6.4, 1.4, -4.4, 1.16, 1.16, .3, 0xffa04a, { glow: 1.6, seg: 14 }); B.col(-6.4, -4.4, 2.8, 2.8, 0, 2.8);
      B.solid(-4.6, -4.4, .1, 3, 0, 1, 0x8a8f98);
      shelf(B, 3.5, -6.4, 7, .7, 3.4, 0x3a2a22, [0x8a8f98, 0x55585e, 0xd9a441, 0x7a4a30]);
      for (let i = 0; i < 4; i++) B.b(8.92, -4 + i * 2.4, .06, 2, .6, 3.6, [0x6a6f76, 0x55585e, 0x7a848a][i % 3]);
      // each hung hull plate has its frames, a rivet row and the yard's paint stripe
      for (let i = 0; i < 4; i++) { const z = -4 + i * 2.4; for (const y of [.72, 2.1, 3.48]) B.b(8.86, z, .08, 1.96, y - .05, y + .05, 0x3e4248); for (const o of [-.92, .92]) B.b(8.86, z + o, .08, .09, .6, 3.6, 0x3e4248); for (let j = 0; j < 7; j++) B.b(8.84, z - .78 + j * .26, .06, .06, 2.24, 2.3, 0x9aa0a6); B.b(8.87, z, .06, 1.7, 2.9, 3.1, [0xd9a441, 0xc4562a][i % 2]); }
      for (const [x, z] of [[7.6, 4], [-7.4, 3.6], [7.4, 1.6]]) crate(B, x, z, .9, [0x6a5a44, 0x55585e][Math.floor(B.r() * 2)]);
      B.seat('clerk', 'cobb_clerk', 0, -3.6, 0, { sit: false }); B.use(0, -1, `Buy and sell at Cobb's counter`, life.shop, { r: 2.6 });
      B.sign("COBB'S SPARES", 4, '#ffa04a', 3.5, 3.65, -5.93);
      B.exit(0, 6, 0x7a4a30, 0xffa04a);
      for (const [x, z] of [[0, -2], [-5, 1], [5, 1]]) B.lamp(x, z, 0xffd8a8);
    } },
  // one room behind each safehouse door; o: size and dressing
  ...[
    { house: 'sump', w: 5, d: 4, wall: 0x5a4636, floor: 0x3a2e26, glow: 0xff7a3a, bed: [-3, -2.4], extra(B) { B.K.cyl(-3, .5, -2.4, .8, .8, 1, 0x5c3426, f({ rx: H2, seg: 12 })); B.b(-3, -1.3, 1.4, .1, .2, .7, 0xff6a1a, { glow: 1.6 }); for (const x of [-4.6, 4.6]) B.b(x, 0, .3, 8, B.H - .5, B.H - .2, RUST); } },
    { house: 'halden', w: 6, d: 4.5, wall: 0x8a5a42, floor: 0x5a4434, glow: 0xffd79a, bed: [-4, -2.8], extra(B) { for (let i = 0; i < 5; i++) B.solid(2 - (i % 2) * .7, -3.8 + Math.floor(i / 2) * .7, .6, .55, 0, .55 + (i % 3) * .1, 0xe8dcc0); B.b(-1.5, -4.47, 3, .06, 1.4, 3, 0x2a3a4a); B.b(-1.5, -4.43, 2.6, .04, 1.6, 2.8, 0xffd79a, { glow: .7 }); } },
    { house: 'anchorage', w: 4.5, d: 5, wall: 0x6e7078, floor: 0x3a3c42, glow: 0xff9a3a, bed: [-2.8, -3.2], extra(B) { for (let z = -4.5; z <= 4.5; z += 1.5) for (const s of [-1, 1]) B.b(s * 4.45, z, .12, .2, 0, B.H, 0x55585e); coil(B, -3.4, 3.8); coil(B, -2.1, 3.9, 0xb7a58a); } },
    { house: 'canopy', w: 7, d: 4.5, wall: 0xb8b09c, floor: 0x6a5a44, glow: 0xffe6b0, bed: [-5, -2.8], extra(B) { B.room(-7, 1, -4.5, 4.5, { e: [-1.2, 1.2] }, 0xa8a08c); for (const [a, b] of [[-4.5, -1.2], [1.2, 4.5]]) { B.wall(1, a, 1, b); B.wall(2, b, 2, a); } B.sconce(2, 2.9, 1, 0, 0xffe6b0); B.sconce(2, -2.9, 1, 0, 0xffe6b0); for (let i = 0; i < 6; i++) { const x = 2.2 + (i % 2) * 1.4, z = -3.7 + Math.floor(i / 2) * 1.3; B.solid(x, z, .7, .7, 0, .5, 0x7a5a44); B.K.sph(x, .9, z, .8, .8, .8, [0x4f7a3a, 0x6a8a3a, 0x3f6a4a][i % 3], f()); } for (let y = .6; y < 3.6; y += .45) B.b(-6.95, -1 + Math.sin(y * 3) * .4, .06, .5, y, y + .4, 0x4f7a3a); } },
    { house: 'glass', w: 6, d: 5, wall: 0x2a3440, floor: 0x3a3a44, glow: 0xff5fa8, bed: [-4, -3.2], extra(B) { const C = [0xff5fa8, 0x6ff0e0, 0xffd860, 0x9a6ad0]; for (const s of [-1, 1]) for (let z = -4; z <= 4; z += 2.6) B.b(s * 5.94, z, .06, 2.2, 1, 3.4, C[(z + 4 + s) & 3], { glow: .9 }); for (let x = -4; x <= 4; x += 2.6) B.b(x, -4.94, 2.2, .06, 1, 3.4, C[(x + 5) & 3], { glow: .9 }); } },
  ].map(o => ({ ...o, id: 'home_' + o.house, kind: 'home', town: o.house, name: HOUSES.find(h => h.id === o.house).name, blurb: HOUSES.find(h => h.id === o.house).blurb, h: 4, seed: 4600 + o.house.length * 13 + o.w * 7, amb: [0xffe8d0, .8], clear: .7, step: 1.8, build: home })),
  { id: 'garrison', kind: 'garrison', town: 'ward', name: 'Ward Garrison House', blurb: 'Barracks, armoury and the duty office for the Quiet Ward. The doors lock from the inside.', sign: 'GARRISON  -  AUTHORISED ONLY', col: '#a56bff',
    door: [0x34343e, 0x565664, VIOLET], h: 5.5, seed: 4707, amb: [0xd8d0ff, .75], clear: .8, build: garrison,
    // where each squad stands, and the room that wakes it (local x0, x1, z0, z1)
    zones: [
      { id: 'hall', r: [-7, 7, 6, 16], squad: ['trooper', 'bulwark'], at: [[-4.5, 9], [4.5, 7.4]] },
      { id: 'hold', r: [-7, 7, -10, 5], squad: ['trooper', 'marksman', 'trooper'], at: [[-4, -6], [4, -8], [0, -2]] },
      { id: 'barracks', r: [-21, -8, -10, 4], squad: ['trooper', 'baton', 'trooper'], at: [[-14.5, -3], [-11, -6], [-18, 1]] },
      { id: 'armoury', r: [8, 21, -10, 4], squad: ['bulwark', 'marksman', 'wisp'], at: [[14.5, -3], [11, -6], [18, 0]] },
      { id: 'office', r: [-7, 7, -22, -11], squad: ['officer', 'trooper'], at: [[-4, -14], [4, -19.5]] },
    ] },
];

// an apartment: bed, stash, wardrobe, trophy wall, a map of the back doors, and the door out
function home(B) {
  const o = B.def, w = o.w, d = o.d, q = () => houseOf(o.house);
  const dim = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
  B.style({ floor: ['plank', o.floor, .7, .45], skirt: dim(o.floor, .4), wains: dim(o.wall, .5), rail: dim(o.glow, .5), upper: o.wall, ceil: 0x2e2824, wh: 1.05 });
  B.shell(w, d, o.wall, dim(o.floor, .4), 0x2a2420);
  for (let x = -w + 1.6; x < w; x += 2.8) B.beam(x, 0, .26, d * 2, dim(o.floor, .8), .22);
  B.sconce(-w, -.8, 1, 0, o.glow); B.sconce(w * .45, -d, 0, 1, o.glow, 2.6); B.sconce(-w * .4, d, 0, -1, o.glow);
  // a rug, and a shelf of small belongings
  B.b(.2, -.2, 2.8, 2, .018, .024, dim(o.glow, .3)); B.b(.2, -.2, 2.4, 1.6, .024, .028, dim(o.wall, .55)); B.b(.2, -.2, 1.2, .8, .028, .032, dim(o.glow, .4));
  rack(B, o.house === 'halden' ? 1.7 : .4, -d, 2.2, 1.5, 2, [0x8a3a30, 0x2b6e73, 0xd9a441, 0xe8dcc0, 0x55585e]);
  const [bx, bz] = o.bed, by = o.house === 'sump' ? 1 : 0;
  B.solid(bx, bz, 2.2, 1.4, by, by + .5, 0x5a4234); B.b(bx, bz, 2.1, 1.3, by + .5, by + .62, 0xe8dcc0); B.b(bx - .75, bz, .5, 1.1, by + .62, by + .78, 0xd8c9a6); B.b(bx + .25, bz, 1.4, 1.32, by + .55, by + .66, 0x8a3a30);
  if (by) B.col(bx, bz, 2.2, 1.4, 0, by);
  B.use(bx + 1.8, bz + .4, 'Lie down on the bed', () => openHouse(q(), 'room'));
  // stash: a chest at the foot of the bed
  const sx = w - 1.2, sz = -d + .9; B.solid(sx, sz, 1.4, .8, 0, .7, 0x6a4a34); B.b(sx, sz, 1.46, .86, .44, .5, 0xb0802a); B.b(sx, sz + .42, .2, .04, .3, .5, 0xd9a441);
  B.use(sx, sz + 1.6, 'Open the stash', () => openHouse(q(), 'stash'));
  // wardrobe against the west wall
  B.solid(-w + .4, 1.4, .8, 1.6, 0, 2.3, 0x4a3426); B.b(-w + .82, 1.4, .04, .04, .4, 2.1, 0x2a1e18); for (const z of [1.1, 1.7]) B.b(-w + .82, z, .06, .08, 1.1, 1.3, 0xd9a441);
  B.use(-w + 1.8, 1.4, 'Open the wardrobe', () => openHouse(q(), 'wardrobe'));
  // trophy wall on the east wall: hooks, and a few things already hung
  B.b(w - .04, 1.4, .06, 2.6, 1, 3, 0x3a2a22); for (let i = 0; i < 8; i++) B.b(w - .1, .35 + (i % 4) * .6, .08, .3, 1.4 + Math.floor(i / 4) * .9, 1.7 + Math.floor(i / 4) * .9, i % 3 ? 0x8a8f98 : o.glow, i % 3 ? {} : { glow: 1 });
  B.use(w - 1.4, 1.4, 'Look at the trophy wall', () => openHouse(q(), 'trophies'));
  // a small table with the map of back doors
  table(B, 0, d - 3.4, 1.2, .9); B.b(0, d - 3.4, 1, .7, .84, .86, 0xd8c9a6, { glow: .4 });
  B.use(0, d - 2.1, 'Look at the map of back doors', () => openHouse(q(), 'travel'));
  o.extra?.(B);
  B.exit(w > 5 ? 2.5 : 1.8, d, 0x5a3a2a, o.glow);
  B.lamp(0, 0, 0xffd8a8); B.lamp(bx, bz, o.glow);
}

function garrison(B) {
  const H = B.H, WALL = 0x34343e, TRIM = 0x565664, FL = 0x16161c;
  B.style({ floor: ['plate', 0x44444f, 1, 1], skirt: 0x121218, wains: 0x2c2c38, rail: 0x6a3ac0, upper: 0x64647a, ceil: 0x20202a, wh: 1.35, pw: 1.4 });
  B.dress(-7, 7, 6, 16, { n: [-2, 2] }); B.dress(-7, 7, -10, 5, { s: [-2, 2], w: [-4, 0], e: [-4, 0], n: [-2, 2] });
  B.dress(-21, -8, -10, 4, { e: [-4, 0] }); B.dress(8, 21, -10, 4, { w: [-4, 0] }); B.dress(-7, 7, -22, -11, { s: [-2, 2] });
  for (const [x, z, w, d] of [[0, 14.5, 14, .4], [0, 8.5, 14, .4], [0, 2, 14, .4], [0, -7.5, 14, .4], [-14.5, .5, 13, .4], [-14.5, -6.5, 13, .4], [14.5, .5, 13, .4], [14.5, -6.5, 13, .4], [0, -14, 14, .4], [0, -19.5, 14, .4]]) B.beam(x, z, w, d, 0x3a3a48, .34);
  for (const [x, z, nx] of [[-7, 2, 1], [7, 2, -1], [-7, -7.5, 1], [7, -7.5, -1], [-7, 13, 1], [7, 13, -1], [-7, -17, 1], [7, -17, -1], [-21, -8, 1], [21, -5, -1]]) B.sconce(x, z, nx, 0, VIOLET, 2.7);
  B.solid(0, -3, 46, 42, -.6, 0, FL); B.solid(0, -3, 46, 42, H, H + .6, 0x1d1d24);
  B.room(-7, 7, 6, 16, { n: [-2, 2] }, WALL); B.grid(-7, 7, 6, 16);
  B.room(-7, 7, -10, 5, { s: [-2, 2], w: [-4, 0], e: [-4, 0], n: [-2, 2] }, WALL); B.grid(-7, 7, -10, 5);
  B.room(-21, -8, -10, 4, { e: [-4, 0] }, WALL); B.grid(-21, -8, -10, 4);
  B.room(8, 21, -10, 4, { w: [-4, 0] }, WALL); B.grid(8, 21, -10, 4);
  B.room(-7, 7, -22, -11, { s: [-2, 2] }, WALL); B.grid(-7, 7, -22, -11);
  // the doorways' own nodes, so the rooms join up
  for (const [x, z] of [[0, 5.5], [-7.5, -2], [7.5, -2], [0, -10.5]]) B.grid(x - .5, x + .5, z - .5, z + .5, 1, 0);
  for (const s of [-1, 1]) B.b(s * 1.6, -3, .08, 37, .018, .022, 0x45217a, { glow: 1.3 });
  for (const [x, z] of [[-3.5, 6], [3.5, 6], [-3.5, -10], [3.5, -10]]) for (const y of [1.6, 2.5, 3.4]) B.b(x, z + .06, 1.6, .1, y, y + .5, 0x3a3a48);
  const stripe = (x, z, w, d) => B.b(x, z, w, d, H - .3, H - .2, VIOLET, { glow: 1.4 });
  // hall: a checkpoint desk and a scanner arch
  B.solid(3.6, 11, 4, 1, 0, 1.1, 0x2b2b35); B.b(3.6, 10.48, 3.8, .06, .7, .9, VIOLET, { glow: 1.6 }); B.b(4.6, 11, .8, .5, 1.1, 1.5, 0x1d1d24);
  for (const s of [-1, 1]) B.solid(s * 2.6, 7.2, .5, .5, 0, 3.2, TRIM); B.b(0, 7.2, 5.7, .5, 3.2, 3.6, TRIM); B.b(0, 7.45, 4.6, .04, 3.25, 3.35, VIOLET, { glow: 2 });
  for (const s of [-1, 1]) { B.b(s * 7.45, 11, .06, 1.6, 1, 4.4, 0x45217a); B.b(s * 7.42, 11, .04, .6, 2.4, 3, VIOLET, { glow: 1.4 }); }
  // hold: pillars and a map table
  for (const [x, z] of [[-4, -3], [4, -3]]) B.solid(x, z, 1, 1, 0, H, TRIM);
  B.solid(0, -6.5, 3, 2, 0, .95, 0x2b2b35); B.b(0, -6.5, 2.8, 1.8, .95, .98, 0x3a2a6a, { glow: .9 });
  // barracks: two rows of bunks, lockers on the far wall
  for (let x = -19; x <= -10; x += 3) for (const z of [-8.6, 2.6]) { B.solid(x, z, 2.2, 1, 0, .5, 0x3a3947); B.b(x, z, 2.1, .9, .5, .62, 0x8f8aa0); B.solid(x, z, 2.2, 1, 1.4, 1.6, 0x3a3947); B.b(x, z, 2.1, .9, 1.6, 1.7, 0x8f8aa0); }
  for (let z = -6; z <= 0; z += 1.2) { B.solid(-20.6, z, .8, 1, 0, 2.2, 0x2b2b35); B.b(-20.18, z, .04, .1, 1.5, 1.6, VIOLET, { glow: 1 }); }
  // armoury: racks of carbines, ammunition cases
  for (let x = 10; x <= 19; x += 3) { B.solid(x, -9.4, 2.4, .5, 0, 2.6, 0x2b2b35); for (let i = 0; i < 5; i++) B.b(x - .9 + i * .45, -9.1, .1, .1, .6, 2, 0x55536a); }
  for (const [x, z] of [[19.6, -2], [19.6, .4], [10, 2.8], [12.2, 2.8]]) { B.solid(x, z, 1.2, .9, 0, .8, 0x3a3947); B.b(x, z, 1.24, .2, .5, .62, VIOLET, { glow: 1.2 }); }
  // office: a desk with a terminal, filing, banners
  B.solid(0, -18, 4, 1.6, 0, .9, 0x2b2b35); B.b(0, -18.6, 1.6, .1, .9, 1.9, 0x1d1d24); B.b(0, -18.54, 1.4, .04, 1.05, 1.8, 0x8f7bff, { glow: 1.8 });
  for (let x = -6; x <= -2; x += 1.1) B.solid(x, -21.4, .9, .7, 0, 1.6, 0x3a3947);
  for (const x of [-4, 4]) { B.b(x, -21.95, 1.4, .06, 1.8, 4.6, 0x45217a); B.b(x, -21.91, .6, .04, 3.4, 4, VIOLET, { glow: 1.4 }); }
  B.use(0, -16.3, life.rosterLabel, life.roster, { r: 2.4 });
  B.sign('DUTY OFFICE', 3, '#a56bff', 4.5, 3.4, -9.95, 0);
  for (const z of [11, -3, -16.5]) stripe(0, z, 6, .2); stripe(-14.5, -3, .2, 8); stripe(14.5, -3, .2, 8);
  B.exit(0, 16, 0x34343e, VIOLET);
  for (const [x, z] of [[0, 12], [0, -1], [0, -7], [-14.5, -3], [14.5, -3], [0, -17]]) B.lamp(x, z, 0xd8d0ff);
  for (const zn of B.def.zones) zn.at.forEach(([x, z], i) => B.spot(`${zn.id}${i}`, x, z));
}

// ---------------------------------------------------------------- building, collision, doors
let rooms = [], cur = null, inited = false;
let commerceRoom=null;
const houseOf = id => { const h = HOUSES.find(q => q.id === id), rm = rooms.find(r => r.def.house === id), d = rm?.door; return { ...h, pl: G.places.find(p => p.id === id) || rm, front: d?.front || rm?.spots.exit, ox: d?.ox || 0, oz: d?.oz || 1 }; };
// world positions: over the district (from the districts' own table, so this needs no built place)
export function layout(centres) {
  const n = {}; return [...DEFS, ...CAMPAIGN_ROOMS].map(def => { const c = legacyInteriorCentre(def.town,centres[def.town]); if (!c) return null; const k = n[def.town] = (n[def.town] || 0) + 1, s = SLOTS[(k - 1) % SLOTS.length]; return { ...def, x: c[0] + s[0], z: c[1] + s[1] }; }).filter(Boolean);
}
export function buildInteriors(centres) {
  if (rooms.length) return rooms;
  if (!centres) { centres = {}; for (const p of G.places) if (p.zone === 'city' && !p.under) centres[p.id] = [p.x, p.z]; }
  for (const def of layout(centres)) {
    const B = roomBuilder(def); def.build(B); const pl = B.done(); pl.group.visible = false; roots.city.add(pl.group);
    pl.links = linkNodes(pl.nodes, pl.boxes); if (pl.folk) populate(pl);
    rooms.push(pl);
  }
  // only while the player is up here: nothing else is, and every other query skips these boxes
  addProvider('city', (x, z, r, o) => { const me = G.player?.pos; if (!me || me.y < ALT - 60) return; for (const pl of rooms) { if (Math.abs(x - pl.x) > r + pl.ext || Math.abs(z - pl.z) > r + pl.ext) continue; for (const k of pl.boxes) if (!k.off && k.x1 > x - r && k.x0 < x + r && k.z1 > z - r && k.z0 < z + r) o.push(k); } });
  for (const pl of rooms) if (pl.kind !== 'home') CODEX[pl.id] = { id: pl.id, cat: 'places', title: pl.name, text: pl.def.codex || pl.blurb };
  Object.assign(LINES, life.LINES);
  return rooms;
}

const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]], a = V3(), d = V3();
// A door flat against a wall a walker can see: level ground before it, wall all the way up, clear of posts, pads, people,
// safehouse doors, every handle already placed and the other doors of this module
export function wallFor(pl, used = []) {
  const s = pl.spots.spawn, posts = postList().filter(p => p.town === pl.id), keep = [...Object.values(pl.spots), ...(pl.npcs || []), ...(pl.parked || [])];
  const busy = [...used, ...doorList().map(q => V3(...q.front)), ...G.handles.map(h => h.pos).filter(Boolean)];
  const nodes = [...reachable(pl)].filter(n => Math.abs(n[1] - s.y) < 6).sort((p, q) => Math.hypot(p[0] - s.x, p[2] - s.z) - Math.hypot(q[0] - s.x, q[2] - s.z));
  // open docks have few walls near a path: the last pass looks further, over level ground only
  for (const [room, far] of [[7, 14], [4, 14], [4, 40]]) for (const n of nodes) for (const [ox, oz] of DIRS) {
    const y = n[1], D = raycast(a.set(n[0], y + 1.2, n[2]), d.set(ox, 0, oz), far); if (D > far - 1 || D < 2) continue;
    const x = n[0] + ox * D, z = n[2] + oz * D, px = oz ? 1 : 0, pz = ox ? 1 : 0;
    let ok = true;
    for (const h of [.3, 1.4, 2.9, 3.6]) for (const k of [-1.3, 0, 1.3]) if (ok && Math.abs(raycast(a.set(n[0] + px * k, y + h, n[2] + pz * k), d, far) - D) > .06) ok = false;
    for (let t = 1; ok && far > 14 && t < D - 1; t++) if (Math.abs(groundAt(n[0] + ox * t, y + .5, n[2] + oz * t) - y) > .1) ok = false;
    const fx = x - ox * 1.2, fz = z - oz * 1.2;
    if (!ok || Math.abs(groundAt(fx, y + .5, fz) - y) > .1 || solid(fx, y + 1, fz, .5, .8).length) continue;
    if (keep.some(q => Math.hypot(q.x - fx, q.z - fz) < room) || posts.some(p => Math.hypot(p.x - fx, p.z - fz) < room + 3) || pl.pads.some(p => Math.hypot(p.x - fx, p.z - fz) < 16)) continue;
    if (busy.some(q => Math.hypot(q.x - fx, q.z - fz) < 9 && Math.abs(q.y - y) < 5)) continue;
    return { x, y, z, ox: -ox, oz: -oz, front: V3(fx, y, fz) };
  }
  return null;
}
function doorModel(rm, w) {
  const k = new Kit(), [panel, trim, glow] = rm.def.door, o = { flat: true };
  k.box(0, 1.5, .08, 2.4, 3, .16, 0x2a2622, o).box(0, 1.32, .17, 1.7, 2.64, .06, panel, o);
  for (const y of [.8, 1.9]) k.box(0, y, .21, 1.4, .06, .03, trim, o);
  k.box(.62, 1.25, .23, .08, .32, .07, trim, o).box(0, 2.86, .24, 1.9, .09, .1, glow, { glow: 1.8 }).box(0, .04, .5, 2.4, .08, .8, 0x4a4440, o);
  if (rm.kind === 'garrison') for (const s of [-1, 1]) k.box(s * 1.45, 1.6, .25, .14, 2.8, .1, glow, { glow: 1.3 });
  const g = k.build({ cast: false }), t = sign(rm.def.sign, Math.min(4.6, rm.def.sign.length * .28), rm.def.col);
  t.material.side = THREE.FrontSide; t.position.set(0, 3.5, .24); g.add(t);
  g.position.set(w.x, w.y, w.z); g.rotation.y = Math.atan2(w.ox, w.oz); return g;
}
function handle(pos, r, label, f, on) { return { get zone() { return G.mode === 'foot' && (!on || on()) ? 'city' : ''; }, pos, r, get label() { return typeof label === 'function' ? label() : label; }, f, remove() { } }; }
// After the places, liberation, safehouses and the lift: doors need their handles in place to keep clear of them
export function initInteriors() {
  if (inited) return; inited = true;
  const used = [];
  for (const rm of rooms) {
    const pl = G.places.find(p => p.id === (rm.def.entry || rm.home)); if (!pl) continue;
    if (rm.kind === 'home') {
      // the safehouse's own door: owned, it opens on this room instead of the sheet
      const dq = doorList().find(q => q.id === rm.def.house), h = dq && G.handles.find(k => k.pos && k.pos.distanceTo(V3(...dq.front)) < .01);
      if (!h) continue; rm.door = { pl, front: V3(...dq.front), ox: dq.out[0], oz: dq.out[1] };
      const was = h.f; h.f = () => (owned(rm.def.house) && G.heat < 1 ? knock(rm) : was()); continue;
    }
    const w = wallFor(pl, used);
    if (!w && rm.kind !== 'campaign') continue;
    // Some deep-level rooms have no qualifying exterior facade. Their lift
    // is a real mapped interact point on the existing walk graph.
    const n = !w && reachable(pl).find(([x, y, z]) => G.handles.every(h => !h.pos || h.pos.distanceTo(a.set(x, y, z)) >= 6));
    const front = w?.front || (n && V3(...n));
    if (!front) continue; used.push(front);
    const m = w ? doorModel(rm, w) : null;
    if (m) { roots.city.add(m); pl.group?.userData.far?.push(m); }
    rm.door = { pl, front, ox: w?.ox || 0, oz: w?.oz ?? 1, mesh: m };
    G.handles.push(handle(front, 2.4, () => life.doorLabel(rm), () => knock(rm), rm.def.open));
  }
  for (const rm of rooms) for (const u of rm.uses) G.handles.push(handle(u.pos, u.r, u.label, () => u.act(rm), u.on && (() => u.on(rm))));
}

// One on-demand retail room uses the existing interior builder, provider,
// lighting and fade. It is not a recovery place or a new save authority.
const nearCommerce=(p,r)=>G.mode==='foot'&&G.zone==='city'&&G.player?.alive!==false&&G.player?.pos&&Math.hypot(G.player.pos.x-p.x,G.player.pos.z-p.z)<=r&&Math.abs((G.player.body?.p?.y??G.player.pos.y)-p.y)<=3.2;
function disposeRoom(rm){
  if(!rm||rm.disposed)return;
  rm.disposed=true;
  for(const h of rm.transientHandles||[]){const i=G.handles.indexOf(h);if(i>=0)G.handles.splice(i,1);}
  // Static actor geometry/materials remain shared. Remove actor first and
  // release only its own moving cloth; the native hull geometry is private.
  for(const {g} of rm.rigs||[]){if(g.userData.cloth)g.userData.j.hips.children[0]?.geometry?.dispose();g.removeFromParent();}
  rm.rigs=[];for(const g of rm.extras||[]){if(g.userData.cloth)g.userData.j.hips.children[0]?.geometry?.dispose();g.removeFromParent();} // figures with shared geometry, added by others
  rm.group.traverse(m=>{if(m.isMesh)m.geometry?.dispose();});
  for(const sign of rm.signs){sign.material.map?.dispose();sign.material.dispose();}
  rm.group.removeFromParent();const i=rooms.indexOf(rm);if(i>=0)rooms.splice(i,1);
  if(commerceRoom===rm)commerceRoom=null;
  rm.onRelease?.(rm);
}

// ---------------------------------------------------------------- transient rooms for other modules (towers.js)
// Built when somebody is about to walk in, disposed once they are out: same builder, provider, lighting and fade as every
// other room. def: {id, name, blurb, town, x, z, y, w, d, h, seed, amb, build(B), update?}. Nothing here is saved.
export function mountRoom(def, o = {}) {
  const B = roomBuilder(def); def.build(B);
  const rm = B.done(); rm.transient = true; rm.door = o.door || null; rm.entryGuard = o.guard || (() => true); rm.onRelease = o.onRelease;
  rm.links = linkNodes(rm.nodes, rm.boxes);
  rm.group.visible = false; roots.city.add(rm.group); rooms.push(rm);
  rm.transientHandles = rm.uses.map(u => { const h = handle(u.pos, u.r, u.label, () => cur === rm && u.act(rm), () => cur === rm && (!u.on || u.on(rm))); h.footOnly = true; G.handles.push(h); return h; });
  return rm;
}
export const releaseRoom = rm => { if (rm !== cur) disposeRoom(rm); };
export function commerceInteriorView(){return commerceRoom;}
export async function openCommerceInterior(d,door,trade,custom=null){
  if(commerceRoom||!nearCommerce(door.front,2.4)||G.crossing||G.prologueActive)return false;
  if(G.heat>=1){audio.sfx('deny');ui.toast('The door stays shut while a patrol is looking for you. Lose them first.','bad');return false;}
  // Stay directly above the real doorway at ALT to retain the same streamed
  // city parcel and avoid an unrelated distant cache rebuild. Static rooms
  // use their own reserved slots; never overlap one.
  const x=door.front.x,z=door.front.z;
  if(rooms.some(r=>Math.abs(r.x-x)<r.ext+12&&Math.abs(r.z-z)<r.ext+12))return false;
  const lodging=d.lodging===true,dispatch=d.dispatch===true;
  const def=custom?{...custom.def,x,z,town:d.place||'halden',name:d.name,vendor:null}:{id:(lodging?'lodging:':dispatch?'dispatch:':'retail:')+d.id,name:d.name,blurb:lodging?'A quiet room with paid rest and a real bed.':dispatch?'A working regional courier dispatch office.':'An open, furnished working shop.',kind:lodging?'lodging':dispatch?'dispatch':'shop',town:d.place||'halden',vendor:lodging||dispatch?null:d.id,x,z,w:7,d:6,h:4.2,seed:9131,amb:[0xffe0c0,.8],clear:.75};
  const B=roomBuilder(def);
  if(custom)custom.build(B);else{
  B.style({floor:['plate',0x4a4236,.9,.9],skirt:0x241a14,wains:0x624835,rail:0xb08a58,upper:0x9a8872,ceil:0x2e2824,pw:.9});
  B.shell(7,6,0x5a4a3a,0x2a241c,0x332b22);
  for(const x of [-4.7,0,4.7])B.beam(x,0,.3,12,0x4a3428,.28);
  if(lodging){
    // Authentic sleeping quarters, using the same native solid bed shape
    // as a safehouse. The centre aisle remains clear to the reception desk.
    for(const [x,z] of [[-4,-2],[4,-2],[-4,1.4],[4,1.4]]){
      B.solid(x,z,2.2,1.4,0,.5,0x5a4234);
      B.b(x,z,2.1,1.3,.5,.62,0xe8dcc0);
      B.b(x-.75,z,.5,1.1,.62,.78,0xd8c9a6);
      B.b(x+.25,z,1.4,1.32,.55,.66,0x718e9b);
    }
    B.solid(0,-4.2,3.8,1,0,1.05,0x55402c);
    B.b(0,-4.2,3.95,1.2,1.05,1.12,0x9a7654);
    B.seat('clerk',d.look||'marsh',0,-5.15,0,{sit:false});
    B.use(0,-2.75,'Talk to '+d.keeper,rm=>trade(rm,'attendant'),{r:1.5});
    B.use(-2.4,1.4,'Rest in a bunk',rm=>trade(rm,'rest'),{r:1.5});
    B.b(0,2.4,2,2.5,.018,.026,0x685a4a);
  }else if(dispatch){
    // Collidable dispatch furniture and non-loot cargo racks. No cargo
    // authority is added: the mission registry alone owns courier objectives.
    B.solid(0,-3.4,4.6,1,0,1.05,0x55402c);
    B.b(0,-3.4,4.8,1.15,1.05,1.12,0x9a7654);
    B.b(-1.5,-3.4,.65,.7,1.12,1.7,0x35505b);
    B.b(-1.5,-3.03,.5,.06,1.25,1.6,0x8acbb6,{glow:.5});
    for(const [x,z] of [[-5,-3],[5,-3],[-5,1.4],[5,1.4]])crate(B,x,z,1.4,0x6a5040);
    B.seat('clerk',d.look||'cobb',0,-4.6,0,{sit:false});
    B.use(0,-1.9,'Talk to '+d.keeper,rm=>trade(rm),{r:1.7});
    B.b(0,2.4,1.2,2.5,.018,.026,0x7c7756);
  }else{
    const goods=[0x8a8f98,0xd9861f,0x2b6e73,0xb0802a,0x7a6450];
    for(const x of [-4,4])rack(B,x,-5.7,4.8,.55,4,goods);
    shelf(B,0,-5.7,3.4,.7,3.1,0x3a2a22,goods);
    B.solid(0,-2.1,6.8,1,0,1.05,0x55402c);front(B,0,-1.57,6.7,1.05,0x3a2a1c);
    B.b(0,-2.1,6.95,1.2,1.05,1.12,0x9a7654);mugs(B,0,-2.1,5,.75,1.13,8,goods);
    for(const x of [-5.6,5.6]){B.solid(x,0,1.15,3,0,.85,0x6a5040);B.b(x,0,1.3,3.2,.85,.94,0x9a7654);}
    crate(B,-5.6,3.8,.9,0x6a5040);crate(B,5.6,3.8,.9,0x5a4430);
    B.seat('clerk',d.look||'cobb',0,-3.4,0,{sit:false});
    B.use(0,-.65,'Talk to '+d.keeper,rm=>trade(rm),{r:2.3});
  }
  B.sign(d.name,5.6,'#ffd39b',0,3.35,-5.92);
  B.exit(0,6,0x55402c,0xffa53d);
  for(const [x,z] of [[0,-2],[-4,1],[4,1]])B.lamp(x,z,0xffd09a);
  }
  const rm=B.done();rm.transient=true;rm.pending=true;rm.door=door;
  rm.entryGuard=()=>nearCommerce(door.front,2.4)&&!G.crossing&&!G.prologueActive&&!(G.heat>=1);
  rm.links=linkNodes(rm.nodes,rm.boxes);
  rm.group.visible=false;roots.city.add(rm.group);rooms.push(rm);commerceRoom=rm;
  rm.transientHandles=rm.uses.map(u=>{const h=handle(u.pos,u.r,u.label,()=>nearCommerce(u.pos,u.r)&&commerceRoom===rm&&cur===rm&&(!u.on||u.on(rm))&&u.act(rm),()=>commerceRoom===rm&&cur===rm&&(!u.on||u.on(rm)));h.footOnly=true;G.handles.push(h);return h;});
  const entered=await enter(rm);
  rm.pending=false;if(!entered){disposeRoom(rm);return false;}
  return true;
}

// ---------------------------------------------------------------- in and out
function knock(rm) {
  if (G.mode !== 'foot' || (rm.def.open && !rm.def.open())) return;
  if (rm.kind !== 'garrison' && G.heat >= 1) { audio.sfx('deny'); return ui.toast('The door stays shut while a patrol is looking for you. Lose them first.', 'bad'); }
  if (rm.kind === 'garrison' && !life.cleared(rm)) return ui.choose({ name: rm.name, sub: 'Dominion garrison', text: 'Violet light under the door and boots on the other side. Going in starts a fight, and they will not be asking for papers.', opts: [
    { t: 'Go in', note: 'Hostile inside', f: () => enter(rm) }, { t: 'Not now' }] });
  enter(rm);
}
export function enter(rm, at = 'spawn', yaw = PI) {
  audio.sfx('dock', { vol: .5 });
  return ui.fade(true, .35).then(faded => { if (!faded) return false; if(rm.transient&&!rm.entryGuard?.()){ui.fade(false,.5);return false;} const s = rm.spots[at] || rm.spots.spawn; placePlayer(s.x, s.y, s.z, yaw); const was = cur; cur = null; if (was && was !== rm && was.transient) { life.leave(was); disposeRoom(was); } updateInteriors(0); ui.fade(false, .5); ui.toast(rm.name, 'info'); return true; });
}
export function leave(rm) {
  const q = rm.door; if (!q) return;
  audio.sfx('dock', { vol: .5 });
  return ui.fade(true, .35).then(faded => { if (!faded) return false; if(rm.transient&&(commerceRoom!==rm||!nearCommerce(rm.spots.exit,2.2))){ui.fade(false,.5);return false;} placePlayer(q.front.x, q.front.y, q.front.z, Math.atan2(q.ox, q.oz)); updateInteriors(0); ui.fade(false, .5); return true; });
}
// Indoors nothing outside can be seen, so the city's own meshes (towers, traffic, districts) are not drawn: what was on the
// city root and visible on the way in is hidden, and shown again on the way out. Whatever is added while inside is left alone.
const veiled = new Set();
function veil(on) {
  if (on) { const mine = new Set(rooms.map(r => r.group)); for (const o of roots.city.children) if (o.visible && !mine.has(o)) veiled.add(o); }
  else { for (const o of veiled) o.visible = true; veiled.clear(); }
}
const within = (rm, p) => Math.abs(p.x - rm.x) < rm.ext + 1 && Math.abs(p.z - rm.z) < rm.ext + 1 && p.y > rm.y - 4 && p.y < rm.y + rm.H + 1.5;
export function updateInteriors(dt) {
  const p = G.player?.pos, c = G.cam?.position || p; if (!p) return;
  const now = G.zone === 'city' && G.mode === 'foot' ? rooms.find(r => within(r, p)) || null : null;
  if (now !== cur) { const was = cur; cur = now; if (was) life.leave(was); veil(!!now); if (was?.transient) disposeRoom(was); if (now) { life.enter(now); audio.ambience('interior'); } else audio.ambience(G.zone); }
  if(commerceRoom&&!commerceRoom.pending&&commerceRoom!==now)disposeRoom(commerceRoom);
  if (cur) for (const o of veiled) o.visible = false;
  for (const r of rooms) r.group.visible = !!c && G.zone === 'city' && Math.abs(c.y - r.y) < 80 && Math.abs(c.x - r.x) < r.ext + 30 && Math.abs(c.z - r.z) < r.ext + 30;
  if (cur) { if (cur.def.update?.(cur)) cur.links = linkNodes(cur.nodes, cur.boxes.filter(k => !k.off)); life.tick(cur, dt); }
}

// ---------------------------------------------------------------- indoor light, for main.js (see HOOKS-inter.md)
export const indoors = () => cur;
// after relight(): no sun, no fog, a fixed exposure and a warm fill, whatever the hour and the weather outside
export function indoorLight(lights, renderer, scene) {
  if (!cur) return; const [c, k] = cur.def.amb || [0xffe0c0, .8];
  lights.sun.intensity = 0; lights.hemi.intensity = k * 1.4; lights.hemi.color.set(c); lights.hemi.groundColor.set(0x3a2c22);
  renderer.toneMappingExposure = 1; if (scene.fog) scene.fog.density = 0; scene.environmentIntensity = .32;
}
// the post pass's options: no haze, sun shafts, wet floors or rain indoors
export function indoorPost(o) { if (cur) Object.assign(o, { haze: 0, shaft: 0, wet: 0, rain: 0, night: 0 }); return o; }
// read-only view for tests
export const roomList = () => rooms.map(r => ({ id: r.id, kind: r.kind, home: r.home, x: r.x, y: r.y, z: r.z, ext: r.ext, door: r.door && { front: r.door.front.toArray(), out: [r.door.ox, r.door.oz] }, spots: Object.fromEntries(Object.entries(r.spots).map(([k, v]) => [k, v.toArray()])), uses: r.uses.map(u => ({ label: typeof u.label === 'function' ? u.label() : u.label, pos: u.pos.toArray() })) }));
export const roomById = id => rooms.find(r => r.id === id) || null;
