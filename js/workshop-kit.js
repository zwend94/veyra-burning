// Reusable working-bay components: benches, tool walls, machines, storage, hoists,
// trusses, services and lamps, for any repair bay or shop floor. A component takes
// a frame (local metres, +y up, facing +z) and adds to the bay's three batches, so
// a whole room costs one lit, one glow and one additive draw however much is in it.
// Visual only: nothing here adds a collider. The place that uses a part owns that.
import { THREE, Kit, rng, textTexture, packSurface } from './core.js';
import { SURF, urbanMaterial } from './urban.js';
import { freeReplaced } from './static-buffers.js';

const H = Math.PI / 2;
export const PAL = Object.freeze({
  steel: 0x77797e, iron: 0x4b4a50, black: 0x232327, rubber: 0x2a2a2e, chrome: 0xa9adb2,
  brick: 0x8c4a36, mortar: 0x6f5a4c, cream: 0xd8c8a4, rust: 0xc4562a, amber: 0xffa53d, teal: 0x2b6e73,
  hazard: 0xd9a441, wood: 0x7a5436, woodDark: 0x54382a, red: 0xa8392a, olive: 0x5f6b48, concrete: 0x756d64, brass: 0xb08a3e,
  warm: 0xffcf8a, cool: 0x7fe6ff, green: 0x6ff0a0,
});
const sf = n => ({ surf: SURF[n] });
// No family of the urban shader: broad and fine mottling only, without its chips, rust or paving.
export const PLAIN = 10;
const METAL = sf('metal'), PAINT = sf('paint'), WOOD = sf('wood'), BRICK = sf('masonry'), CLOTH = sf('cloth');

const unit = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
// single faces for surfaces that are only ever seen from one side: floor plates and brickwork
const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).toNonIndexed(), front = new THREE.PlaneGeometry(1, 1).toNonIndexed();
const cylinders = new Map();
function cylinder(rt, rb, seg, open) {
  const key = [rt, rb, seg, open].join();
  if (!cylinders.has(key)) cylinders.set(key, new THREE.CylinderGeometry(rt, rb, 1, seg, 1, open).toNonIndexed());
  return cylinders.get(key);
}
const tori = new Map();
function torus(R, r, rs, seg, arc) {
  const key = [R, r, rs, seg, arc].join();
  if (!tori.has(key)) tori.set(key, new THREE.TorusGeometry(R, r, rs, seg, arc).toNonIndexed());
  return tori.get(key);
}
const UP = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _d = new THREE.Vector3();

// The bay's batches. frame(x, z, turn) gives a placed drawing frame; turn counts quarter turns.
export function createBay(seed = 7317) {
  const K = new Kit(), shafts = [], lamps = [], shades = [], random = rng(seed);
  function frame(place) {
    const yaw = place.yaw, c = Math.cos(yaw), s = Math.sin(yaw);
    const point = (x, y, z) => [place.x + x * c + z * s, place.y + y, place.z - x * s + z * c];
    const move = entry => { const p = entry.p; for (let i = 0; i < p.length; i += 3) { const [X, Y, Z] = point(p[i], p[i + 1], p[i + 2]); p[i] = X; p[i + 1] = Y; p[i + 2] = Z; } };
    const F = {
      yaw, random,
      point,
      add(geo, col, x, y, z, sx, sy, sz, o = {}) { K.add(geo, col, x, y, z, sx, sy, sz, o); const list = o.glow ? K.g : K.l; move(list[list.length - 1]); return F; },
      // box by footprint centre and height range
      b(x, z, w, d, y0, y1, col, o) { return F.add(unit, col, x, (y0 + y1) / 2, z, w, y1 - y0, d, o); },
      // one face by its centre: lying flat (seen from above), or upright (seen from +z)
      plate(x, z, w, d, y, col, o) { return F.add(flat, col, x, y, z, w, 1, d, o); },
      face(x, y, z, w, h, col, o) { return F.add(front, col, x, y, z, w, h, 1, o); },
      // box by centre, with any rotation
      box(x, y, z, w, h, d, col, o) { return F.add(unit, col, x, y, z, w, h, d, o); },
      cyl(x, y, z, rt, rb, h, col, o = {}) { return F.add(cylinder(rt, rb, o.seg || 8, !!o.open), col, x, y, z, 1, h, 1, o); },
      tor(x, y, z, R, r, col, o = {}) { return F.add(torus(R, r, o.rs || 4, o.seg || 12, o.arc || Math.PI * 2), col, x, y, z, 1, 1, 1, o); },
      // a square or round bar from one point to another
      strut(a, b, t, col, o = {}) {
        _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _d.length(); if (len < 1e-4) return F;
        _e.setFromQuaternion(_q.setFromUnitVectors(UP, _d.divideScalar(len)));
        const at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r = { ...o, rx: _e.x, ry: _e.y, rz: _e.z };
        return o.round ? F.add(cylinder(.5, .5, o.seg || 4, false), col, ...at, t, len, t, r) : F.add(unit, col, ...at, t, len, t, r);
      },
      // a hose or cable through points; a two-point run may sag like a slack line
      cable(points, t, col, sag = 0, n = 8) {
        let path = points;
        if (points.length === 2) { const [a, b] = points; path = []; for (let i = 0; i <= n; i++) { const u = i / n; path.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u]); } }
        for (let i = 1; i < path.length; i++) F.strut(path[i - 1], path[i], t, col, { round: true, seg: 4 });
        return F;
      },
      at(x, z, turn = 0, y = 0) { const [X, Y, Z] = point(x, y, z); return frame({ x: X, y: Y, z: Z, yaw: yaw + turn * H }); },
      // a baked light and a contact shadow for the lit batch (bay coordinates come from the frame)
      light(x, y, z, color, power, reach) { const [X, Y, Z] = point(x, y, z); lamps.push({ x: X, y: Y, z: Z, c: new THREE.Color(color), power, reach }); return F; },
      shade(x, z, w, d, k = .5) { const [X, , Z] = point(x, 0, z), turned = Math.abs(Math.sin(yaw)) > .7; shades.push({ x: X, z: Z, w: (turned ? d : w) / 2, d: (turned ? w : d) / 2, k }); return F; },
      // a flat pane of light in this frame's x/y plane, for holographic readouts
      veil(x, y, w, h, color, strength) {
        const tint = new THREE.Color(color), p = [], col = [];
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(...point(x + a * w / 2, y + b * h / 2, 0)); col.push(tint.r * strength, tint.g * strength, tint.b * strength); }
        shafts.push({ p, col }); return F;
      },
      // a soft cone of lamplit air under a fitting (additive: dark fades to nothing)
      shaft(x, y0, y1, z, r0, r1, color, strength) {
        const g = cylinder(r1 / r0, 1, 14, true), pos = g.attributes.position.array, n = pos.length, p = new Float32Array(n), col = new Float32Array(n), tint = new THREE.Color(color);
        for (let i = 0; i < n; i += 3) {
          const top = pos[i + 1] > 0, [X, Y, Z] = point(x + pos[i] * r0, top ? y1 : y0, z + pos[i + 2] * r0);
          p[i] = X; p[i + 1] = Y; p[i + 2] = Z; const k = top ? strength : 0; col[i] = tint.r * k; col[i + 1] = tint.g * k; col[i + 2] = tint.b * k;
        }
        shafts.push({ p, col }); return F;
      },
    };
    return F;
  }
  return { K, lamps, shades, shafts, frame: (x = 0, z = 0, turn = 0, y = 0) => frame({ x, y, z, yaw: turn * H }) };
}

// ---------------------------------------------------------------- baked light
// Every lit vertex carries the light it gets from the bay's own fittings, added as
// emission, so the room reads at Low without one more scene light or shadow pass.
export function bakeLight(geo, lamps, shades) {
  const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.color.array, out = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2], nx = n[i], ny = n[i + 1], nz = n[i + 2];
    let ao = 1;
    if (y < .06 && ny > .5) for (const s of shades) { const d = Math.hypot(Math.max(Math.abs(x - s.x) - s.w, 0), Math.max(Math.abs(z - s.z) - s.d, 0)); if (d < .9) ao = Math.min(ao, s.k + (1 - s.k) * d / .9); }
    else if (y < .8) ao = .62 + .38 * Math.max(0, y) / .8;
    let r = .035, g = .03, b = .032;
    if (ny < -.5) { r = .015; g = .013; b = .015; }
    for (const l of lamps) {
      const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > l.reach * l.reach * 6) continue;
      const d = Math.sqrt(d2) || 1, facing = .25 + .75 * Math.max(0, (dx * nx + dy * ny + dz * nz) / d), k = .25 * l.power * facing / (1 + d2 / (l.reach * l.reach) * 4.5);
      r += l.c.r * k; g += l.c.g * k; b += l.c.b * k;
    }
    c[i] *= .55 + .45 * ao; c[i + 1] *= .55 + .45 * ao; c[i + 2] *= .55 + .45 * ao;
    out[i] = Math.min(2, r * ao); out[i + 1] = Math.min(2, g * ao); out[i + 2] = Math.min(2, b * ao);
  }
  const packed = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) packed[i] = Math.round(out[i] * 127.5);
  geo.setAttribute('bake', new THREE.BufferAttribute(packed, 3, true));
}

let lit = null, glow = null, air = null;
export function bayMaterials(look) {
  if (!lit) {
    const base = urbanMaterial(look);
    lit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .05 });
    lit.onBeforeCompile = shader => {
      base.onBeforeCompile(shader);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bake; varying vec3 vBake;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake=bake*2.;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBake;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vBake;');
    };
    lit.customProgramCacheKey = () => 'workshop-bay';
    glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    air = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  }
  return { lit, glow, air };
}

// Turns a bay's batches into meshes. Lamps and contact shadows may come from another bay sharing the room.
export function buildBay(bay, look, lighting = bay) {
  const mats = bayMaterials(look), group = new THREE.Group();
  // hand the float arrays back once the colours and normals are packed
  const finish = geo => freeReplaced(geo, packSurface);
  if (bay.K.l.length) {
    const geo = Kit.merge(bay.K.l, true);
    bakeLight(geo, lighting.lamps, lighting.shades);
    const mesh = new THREE.Mesh(finish(geo), mats.lit); mesh.receiveShadow = true; mesh.name = 'bay lit'; group.add(mesh);
  }
  if (bay.K.g.length) { const mesh = new THREE.Mesh(finish(Kit.merge(bay.K.g, false, false)), mats.glow); mesh.name = 'bay glow'; group.add(mesh); }
  if (bay.shafts.length) {
    const n = bay.shafts.reduce((a, s) => a + s.p.length, 0), p = new Float32Array(n), c = new Float32Array(n); let k = 0;
    for (const s of bay.shafts) { p.set(s.p, k); c.set(s.col, k); k += s.p.length; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const mesh = new THREE.Mesh(finish(geo), mats.air); mesh.name = 'bay shafts'; mesh.renderOrder = 2; group.add(mesh);
  }
  bay.K.l.length = bay.K.g.length = bay.shafts.length = 0;
  return group;
}

// ---------------------------------------------------------------- the building
// A working floor: slab, painted steel plates, hazard bays, drain, stains.
export function floor(F, x0, x1, z0, z1, { bays = [], lane = null } = {}) {
  const cell = .7, nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + .5) * sx, z = z0 + (j + .5) * sz, tile = (Math.floor(i / 4) * 7 + Math.floor(j / 3) * 13) % 5;
    const col = [0x494644, 0x42403f, 0x4e4a46, 0x3f3e3e, 0x474542][tile];
    F.plate(x, z, sx - (i % 4 === 3 ? .025 : 0), sz - (j % 3 === 2 ? .025 : 0), .022, col, { surf: PLAIN });
  }
  for (const [cx, cz, w, d] of bays) {
    F.b(cx, cz, w - .2, d - .2, .022, .03, 0x4c4a4c, METAL);
    const stripe = (ax, az, len, alongX) => { const n = Math.round(len / .42); for (let k = 0; k < n; k++) F.b(ax + (alongX ? (k + .5) * len / n : 0), az + (alongX ? 0 : (k + .5) * len / n), alongX ? len / n : .2, alongX ? .2 : len / n, .03, .036, k & 1 ? PAL.black : PAL.hazard, PAINT); };
    stripe(cx - w / 2, cz - d / 2, w, true); stripe(cx - w / 2, cz + d / 2, w, true); stripe(cx - w / 2, cz - d / 2, d, false); stripe(cx + w / 2, cz - d / 2, d, false);
    for (let k = 0; k < 5; k++) F.cyl(cx + (F.random() - .5) * w * .6, .031 + k * .0004, cz + (F.random() - .5) * d * .6, .2 + F.random() * .45, .2 + F.random() * .45, .004, k ? 0x2c2622 : 0x1c1a1a, { seg: 9, ...PAINT });
  }
  for (let k = 0; k < 26; k++) F.cyl(x0 + 1 + F.random() * (x1 - x0 - 2), .0222 + k * .00003, z0 + 1 + F.random() * (z1 - z0 - 2), .12 + F.random() * .4, .12 + F.random() * .4, .001, k % 3 ? 0x35302d : 0x3f342a, { seg: 9, surf: PLAIN });
  if (lane) { const [ax, az, bz] = lane; for (let z = az; z < bz; z += 1.5) for (const e of [-1, 1]) F.b(ax + e * 1.3, z + .5, .1, 1, .022, .03, PAL.cream, PAINT); }
  // drain channel across the floor, with its grate bars
  const dz = z1 - 4.2;
  F.b((x0 + x1) / 2, dz, x1 - x0 - 1.2, .34, .022, .028, 0x19191c, METAL);
  for (let x = x0 + .8; x < x1 - .8; x += .22) F.b(x, dz, .07, .34, .028, .04, PAL.iron, METAL);
}

// One wall, `len` long, standing along local x and facing +z: brick plinth, rail, ribbed steel
// sheets, cream band, steel columns with plates and bolts, conduit and boxes.
export function wall(F, len, { height = 5.9, bay = 4.6, band = PAL.rust, posts = null, conduit = true } = {}) {
  const x0 = -len / 2, courses = 6, ch = 1.32 / courses;
  F.b(0, .02, len, .05, 0, height, 0x55463c, BRICK);
  for (let r = 0; r < courses; r++) for (let x = x0 - (r & 1 ? .3 : 0); x < len / 2; x += .6) {
    const a = Math.max(x0, x), b = Math.min(len / 2, x + .575); if (b - a < .08) continue;
    const v = F.random(); F.face((a + b) / 2, (r + .5) * ch + .008, .115, b - a, ch - .024, v < .12 ? 0x6e372a : v < .24 ? 0xa45a40 : PAL.brick);
  }
  F.b(0, .11, len, .18, 1.32, 1.46, PAL.iron, METAL);
  for (let x = x0 + .3; x < len / 2; x += .9) F.cyl(x, 1.39, .21, .028, .028, .03, PAL.chrome, { rx: H, seg: 6 });
  F.b(0, .08, len, .05, 1.46, 1.86, PAL.cream, PAINT);
  F.b(0, .11, len, .012, 1.62, 1.72, band, PAINT);
  // ribbed sheet above, in panels with slightly different weathering
  const panels = Math.max(1, Math.round(len / 1.5)), pw = len / panels;
  for (let i = 0; i < panels; i++) {
    const x = x0 + (i + .5) * pw, col = [0x7c7266, 0x706a62, 0x84766a, 0x686460][(i * 5 + 1) % 4];
    for (const [y0, y1] of [[1.86, 2.9], [2.9, 3.95], [3.95, 5]]) {
      F.b(x, .07, pw - .03, .04, y0 + .012, y1 - .012, col, { surf: PLAIN });
      for (let k = 0; k < 4; k++) F.b(x - pw / 2 + (k + .5) * pw / 4, .105, .09, .045, y0 + .05, y1 - .05, col, { surf: PLAIN });
    }
  }
  F.b(0, .1, len, .14, 5, 5.14, PAL.iron, METAL);
  F.b(0, .07, len, .05, 5.14, height, 0x463c38, PAINT);
  const n = Math.max(1, Math.round(len / bay));
  for (const x of posts ?? Array.from({ length: n + 1 }, (_, i) => Math.min(len / 2 - .16, Math.max(x0 + .16, x0 + i * len / n)))) {
      F.b(x, .2, .09, .22, 0, height, PAL.iron, METAL); F.b(x, .32, .28, .06, 0, height, 0x55545a, METAL); F.b(x, .1, .28, .06, 0, height, PAL.iron, METAL);
      F.b(x, .22, .46, .34, 0, .06, PAL.black, METAL);
      for (const e of [-1, 1]) for (const zz of [.12, .34]) F.cyl(x + e * .17, .085, zz, .03, .03, .05, PAL.chrome, { seg: 6 });
      // knee braces up into the roof steel
      F.strut([x, height - .85, .34], [x, height - .1, 1.15], .09, PAL.iron, METAL);
      F.b(x, .36, .34, .03, 1.28, 1.5, PAL.hazard, PAINT);
  }
  if (conduit) {
    for (const [y, t, col] of [[2.42, .05, PAL.chrome], [2.56, .035, 0x8a5a3c]]) {
      F.strut([x0 + .4, y, .2], [len / 2 - .4, y, .2], t, col, { round: true, ...METAL });
      for (let x = x0 + .9; x < len / 2 - .5; x += 1.7) F.b(x, .15, .07, .1, y - .05, y + .05, PAL.black, METAL);
    }
    for (let i = 0, n = Math.floor(len / 6); i < n; i++) {
      const x = x0 + 2.4 + i * (len - 4.8) / Math.max(1, n - 1);
      F.b(x, .18, .42, .14, 2.22, 2.74, i & 1 ? PAL.teal : 0x5c5d63, PAINT);
      F.b(x - .09, .26, .06, .02, 2.62, 2.68, PAL.green, { glow: 1.6 }); F.b(x + .08, .26, .06, .02, 2.62, 2.68, PAL.amber, { glow: 1.6 });
      F.cable([[x, 2.22, .2], [x + .05, 1.9, .24]], .03, PAL.black);
    }
  }
}

// A roof truss across the bay, along local x.
export function truss(F, span, y0, y1) {
  for (const y of [y0, y1]) F.b(0, 0, span, .14, y - .06, y + .06, PAL.iron, METAL);
  const n = Math.round(span / 1.8), w = span / n;
  for (let i = 0; i <= n; i++) {
    const x = -span / 2 + i * w;
    F.b(x, 0, .08, .1, y0, y1, PAL.iron, METAL);
    if (i < n) F.strut(i & 1 ? [x, y0, 0] : [x, y1, 0], i & 1 ? [x + w, y1, 0] : [x + w, y0, 0], .07, 0x55545a, METAL);
    F.b(x, 0, .3, .17, y0 - .02, y0 + .14, 0x3c3b42, METAL);
  }
}

// Spiral-seamed duct along local x with collars, hangers and grilles.
export function duct(F, len, r = .3) {
  F.cyl(0, 0, 0, r, r, len, 0x8b8d90, { rz: H, seg: 10, ...PAINT });
  for (let x = -len / 2 + .6; x < len / 2; x += 1.5) {
    F.cyl(x, 0, 0, r + .03, r + .03, .09, PAL.steel, { rz: H, seg: 10, ...METAL });
    F.strut([x, r, 0], [x, r + .55, 0], .03, PAL.black);
  }
  for (let x = -len / 2 + 2; x < len / 2 - 1; x += 4.5) { F.b(x, 0, .7, r * 1.5, -r - .1, -r + .03, PAL.iron, METAL); for (let k = -2; k <= 2; k++) F.b(x + k * .12, 0, .05, r * 1.35, -r - .12, -r - .09, PAL.black); }
}

// A flanged pipe run through corner points, with a hand wheel.
export function pipes(F, points, r, col, wheel = -1) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    F.strut(a, b, r * 2, col, { round: true, seg: 8, ...METAL });
    for (const u of [.06, .94]) { const p = a.map((v, k) => v + (b[k] - v) * u), q = a.map((v, k) => v + (b[k] - v) * Math.min(1, u + .018)); F.strut(p, q, r * 2.7, PAL.iron, { round: true, seg: 8, ...METAL }); }
  }
  for (const p of points.slice(1, -1)) F.box(...p, r * 2.5, r * 2.5, r * 2.5, col, METAL);
  if (wheel >= 0) { const p = points[wheel]; F.strut(p, [p[0], p[1], p[2] + r * 3], .04, PAL.black); F.tor(p[0], p[1], p[2] + r * 3, r * 1.8, .025, PAL.red); for (const e of [0, H]) F.box(p[0], p[1], p[2] + r * 3, r * 3.6, .025, .025, PAL.red, { rz: e }); }
}

// Ladder-type cable tray along local x with loose loops hanging from it.
export function cableTray(F, len, loops = 5) {
  for (const z of [-.17, .17]) F.b(0, z, len, .03, -.04, .05, PAL.iron, METAL);
  for (let x = -len / 2 + .2; x < len / 2; x += .5) F.b(x, 0, .05, .34, -.03, -.01, PAL.iron, METAL);
  for (let k = 0; k < 3; k++) F.strut([-len / 2, .012, -.09 + k * .09], [len / 2, .012, -.09 + k * .09], .045, [PAL.black, PAL.rust, PAL.teal][k], { round: true, seg: 5 });
  for (let i = 0; i < loops; i++) { const x = -len / 2 + (i + .5) * len / loops + (F.random() - .5); F.cable([[x - .5, 0, .1], [x + .5, 0, .1]], .035, i & 1 ? PAL.black : 0x3a2c26, .35 + F.random() * .55, 7); }
}

// A hung work lamp: stem, enamel shade, bulb, baked pool and a shaft of lit air.
export function pendant(F, x, y, z, ceiling, { color = PAL.warm, power = 1.15, reach = 4.4, shaft = .05 } = {}) {
  F.strut([x, y + .25, z], [x, ceiling, z], .03, PAL.black);
  F.cyl(x, y + .28, z, .07, .09, .14, PAL.iron, { seg: 8, ...METAL });
  F.cyl(x, y + .1, z, .13, .46, .26, PAL.teal, { seg: 12, open: true, ...PAINT });
  F.cyl(x, y + .09, z, .11, .43, .25, 0xffe2b0, { seg: 12, open: true, glow: .75 });
  F.cyl(x, y + .04, z, .1, .1, .09, color, { seg: 8, glow: 2.6 });
  F.tor(x, y - .02, z, .46, .018, PAL.iron, { rx: H, seg: 16, rs: 4 });
  F.light(x, y - .1, z, color, power, reach);
  if (shaft) F.shaft(x, .05, y - .02, z, .42, 1.9, color, shaft);
}

// Roll-up shutter housed over an opening `w` wide, partly lowered, with its guide rails.
export function shutter(F, w, top, drop = .75) {
  F.cyl(0, top - .28, -.1, .27, .27, w, 0x6a6c70, { rz: H, seg: 12, ...METAL });
  F.b(0, -.1, w + .2, .66, top - .02, top + .07, PAL.iron, METAL);
  for (let y = top - .5, i = 0; y > top - .5 - drop; y -= .13, i++) F.b(0, .16, w - .1, .05, y - .115, y, i & 1 ? 0x8b8880 : 0x7a776f, PAINT);
  F.b(0, .17, w - .08, .09, top - .57 - drop, top - .5 - drop, PAL.hazard, PAINT);
  for (let x = -w / 2 + .4; x < w / 2; x += .8) F.box(x, top - .535 - drop, .222, .3, .06, .012, PAL.black, { rz: .7 });
  for (const e of [-1, 1]) { F.b(e * (w / 2 + .02), .16, .12, .2, 0, top, PAL.iron, METAL); F.b(e * (w / 2 - .05), .27, .05, .03, 0, top - 1, PAL.black, METAL); }
  F.b(w / 2 - .35, .3, .24, .1, 1.2, 1.62, PAL.iron, METAL);
  for (const [y, c] of [[1.5, PAL.green], [1.34, PAL.red]]) F.cyl(w / 2 - .35, y, .36, .045, .045, .03, c, { rx: H, seg: 8, glow: 1.4 });
}

// A sliding steel door on its track, closed, facing +z.
export function slidingDoor(F, w = 2.6, h = 3) {
  F.b(0, .05, w + .5, .1, 0, h + .3, PAL.black, METAL);
  F.b(0, .13, w, .08, .04, h, 0x5f6668, PAINT);
  for (const y of [.14, h / 2, h - .12]) F.b(0, .185, w, .03, y, y + .1, PAL.iron, METAL);
  for (const x of [-w / 2 + .07, 0, w / 2 - .07]) F.b(x, .19, .09, .03, .06, h - .02, PAL.iron, METAL);
  F.strut([-w / 2, h / 2 + .1, .21], [0, h - .14, .21], .06, PAL.iron, METAL); F.strut([w / 2, .25, .21], [0, h / 2, .21], .06, PAL.iron, METAL);
  F.b(0, .18, w + 1.3, .1, h + .08, h + .18, PAL.steel, METAL);
  for (const x of [-w / 3, w / 3]) { F.b(x, .22, .09, .04, h - .05, h + .1, PAL.black, METAL); F.cyl(x, h + .17, .25, .08, .08, .05, PAL.chrome, { rx: H, seg: 8 }); }
  F.strut([w / 2 - .3, .95, .28], [w / 2 - .3, 1.45, .28], .05, PAL.chrome, { round: true });
  F.b(-w / 4, .2, .7, .02, 1.7, 2.05, PAL.hazard, PAINT); F.b(w / 2 + .42, .16, .2, .1, 1.25, 1.62, PAL.iron, METAL); F.b(w / 2 + .42, .22, .09, .02, 1.48, 1.55, PAL.green, { glow: 1.8 });
}

// ---------------------------------------------------------------- hand tools and small parts
export function wrench(F, x, y, z, len, col = PAL.chrome) {
  F.box(x, y, z, len * .11, len, .025, col, METAL);
  F.tor(x, y - len * .56, z, len * .11, len * .045, col, { seg: 9, rs: 4, ...METAL });
  F.tor(x, y + len * .57, z, len * .13, len * .05, col, { seg: 9, rs: 4, arc: Math.PI * 1.5, rz: Math.PI * .75, ...METAL });
}
export function hammer(F, x, y, z, len) {
  F.box(x, y - len * .08, z, .045, len, .035, PAL.wood, WOOD);
  F.box(x, y + len * .45, z, len * .42, .09, .075, PAL.iron, METAL);
}
export function saw(F, x, y, z, len) {
  F.box(x, y, z, len, len * .24, .012, PAL.chrome, METAL);
  for (let i = 0; i < 12; i++) F.box(x - len / 2 + (i + .5) * len / 12, y - len * .13, z, len / 17, len / 17, .012, PAL.chrome, { rz: Math.PI / 4 });
  F.tor(x + len / 2 + len * .1, y, z, len * .1, .03, PAL.rust, { seg: 10, rs: 4 });
}
export function coil(F, x, y, z, r, col, flat = false) {
  for (let i = 0; i < 3; i++) F.tor(x + (flat ? 0 : i * .008), y + (flat ? i * .045 : 0), z + (flat ? 0 : i * .024), r - i * .018, .024, col, { rx: flat ? H : 0, seg: 10, rs: 3 });
}
export function canister(F, x, y, z, r, h, col) {
  F.cyl(x, y + h / 2, z, r, r, h, col, { seg: 7, ...PAINT }); F.cyl(x, y + h + .025, z, r * .4, r * .55, .05, PAL.chrome, { seg: 5, ...METAL });
  F.cyl(x, y + h * .62, z, r * 1.04, r * 1.04, h * .12, PAL.cream, { seg: 7, open: true });
}
export function gear(F, x, y, z, r, o = {}) {
  F.cyl(x, y, z, r, r, .06, PAL.steel, { seg: 12, ...o, ...METAL });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (o.rx) F.box(x + Math.cos(a) * r, y + Math.sin(a) * r, z, r * .28, r * .18, .06, PAL.steel, { rz: a }); else F.box(x + Math.cos(a) * r, y, z + Math.sin(a) * r, r * .28, .06, r * .18, PAL.steel, { ry: -a }); }
  F.cyl(x, y, z, r * .3, r * .3, .09, PAL.black, { seg: 8, ...o });
}

// ---------------------------------------------------------------- furniture and machines
// A long steel-topped bench with drawers, a shelf, vice, soldering post and task lamp.
export function workbench(F, w = 6, d = 1, { lamp = true } = {}) {
  const top = .95;
  F.b(0, 0, w, d, top - .06, top, 0x6f7176, METAL); F.b(0, 0, w - .06, d - .06, top - .14, top - .06, PAL.woodDark, WOOD);
  F.b(0, d / 2, w, .035, top - .085, top - .015, PAL.brass, METAL);
  const legs = Math.round(w / 2.2);
  for (let i = 0; i <= legs; i++) for (const z of [-d / 2 + .08, d / 2 - .08]) { const x = -w / 2 + .1 + i * (w - .2) / legs; F.b(x, z, .1, .1, 0, top - .1, PAL.iron, METAL); F.b(x, z, .17, .17, 0, .035, PAL.black); }
  F.b(0, 0, w - .2, d - .18, .26, .31, PAL.iron, METAL);
  for (const [at, n] of [[-w * .32, 3], [w * .22, 4]]) {
    F.b(at, .02, 1.1, d - .14, .36, .82, at < 0 ? PAL.red : PAL.teal, PAINT);
    for (let k = 0; k < n; k++) { const y = .36 + k * .46 / n; F.b(at, d / 2 - .05, 1.02, .015, y + .015, y + .46 / n - .012, at < 0 ? 0x8c2f24 : 0x255c60, PAINT); F.b(at, d / 2 - .03, .34, .03, y + .46 / n - .06, y + .46 / n - .035, PAL.chrome, METAL); }
  }
  for (let x = -w / 2 + .5; x < w / 2 - .3; x += .55) if (Math.abs(x + w * .32) > .7 && Math.abs(x - w * .22) > .7) (F.random() < .5 ? canister(F, x, .31, 0, .11, .22 + F.random() * .2, [PAL.rust, PAL.olive, PAL.hazard][Math.floor(F.random() * 3)]) : F.b(x, 0, .38, .5, .31, .43 + F.random() * .22, [0x6a6f76, PAL.wood, PAL.olive][Math.floor(F.random() * 3)], PAINT));
  // vice
  const vx = w / 2 - .45;
  F.b(vx, d / 2 - .16, .24, .24, top, top + .08, PAL.iron, METAL);
  for (const e of [-.1, .12]) F.b(vx, d / 2 - .16 + e, .3, .07, top + .08, top + .24, PAL.teal, METAL);
  F.strut([vx, top + .13, d / 2 - .1], [vx, top + .13, d / 2 + .2], .035, PAL.chrome, { round: true }); F.strut([vx - .12, top + .13, d / 2 + .2], [vx + .12, top + .13, d / 2 + .2], .022, PAL.chrome, { round: true });
  // soldering station, parts trays, a gutted board and loose hardware
  F.b(-w * .12, -.14, .36, .26, top, top + .17, PAL.iron, PAINT); F.b(-w * .12 - .06, -.008, .12, .012, top + .06, top + .11, PAL.amber, { glow: 1.6 });
  F.cable([[-w * .12 + .18, top + .08, -.05], [-w * .12 + .62, top + .06, .2]], .018, PAL.black, -.16, 7);
  F.strut([-w * .12 + .62, top + .05, .2], [-w * .12 + .86, top + .04, .26], .03, PAL.chrome, { round: true });
  for (let i = 0; i < 3; i++) {
    const x = w * .02 + i * .36; F.b(x, -.22, .3, .28, top, top + .03, [PAL.red, PAL.hazard, PAL.teal][i], PAINT);
    for (const e of [-1, 1]) { F.b(x + e * .145, -.22, .012, .28, top, top + .09, [PAL.red, PAL.hazard, PAL.teal][i], PAINT); F.b(x, -.22 + e * .135, .3, .012, top, top + .09, [PAL.red, PAL.hazard, PAL.teal][i], PAINT); }
    for (let k = 0; k < 7; k++) F.cyl(x - .1 + F.random() * .2, top + .05, -.3 + F.random() * .18, .022, .022, .04, PAL.chrome, { seg: 6, rz: F.random() * 1.5 });
  }
  F.b(-w * .42, 0, .55, .4, top, top + .025, 0x1f4a34, PAINT);
  for (let k = 0; k < 9; k++) F.b(-w * .42 - .2 + (k % 3) * .2, -.12 + Math.floor(k / 3) * .12, .07, .05, top + .025, top + .045 + F.random() * .03, k % 4 ? PAL.black : PAL.chrome);
  gear(F, w * .36, top + .035, -.05, .17); gear(F, w * .36 - .38, top + .035, .14, .1);
  wrench(F.at(w * .12, .22), 0, top + .02, 0, .0001);
  for (let k = 0; k < 3; k++) F.strut([w * .08 + k * .12, top + .025, .12], [w * .2 + k * .12, top + .025, .34], .032, PAL.chrome, METAL);
  F.cyl(-w * .02, top + .09, .24, .06, .055, .18, PAL.cream, { seg: 9 }); F.tor(-w * .02 + .07, top + .09, .24, .045, .012, PAL.cream, { seg: 8, rs: 4 });
  if (lamp) for (const x of [-w * .27, w * .42]) {
    F.strut([x, top, -d / 2 + .12], [x, top + .5, -d / 2 + .12], .035, PAL.iron, { round: true });
    F.strut([x, top + .5, -d / 2 + .12], [x + .05, top + .72, -.02], .035, PAL.iron, { round: true });
    F.cyl(x + .05, top + .72, .02, .05, .13, .14, PAL.rust, { seg: 9, rx: .35, ...PAINT }); F.cyl(x + .05, top + .66, .035, .09, .09, .02, PAL.warm, { seg: 9, rx: .35, glow: 2.2 });
    F.light(x + .05, top + .55, .12, PAL.warm, .9, 1.1);
  }
  F.shade(0, 0, w, d, .55);
}

// A framed pegboard of tools hung above a bench, facing +z.
export function toolWall(F, w = 7, y0 = 1.3, h = 1.7) {
  F.b(0, .03, w, .05, y0, y0 + h, 0x8a6a48, WOOD);
  for (const y of [y0, y0 + h]) F.b(0, .07, w + .1, .09, y - .04, y + .04, PAL.iron, METAL);
  for (const x of [-w / 2, -w / 6, w / 6, w / 2]) F.b(x, .07, .08, .09, y0, y0 + h, PAL.iron, METAL);
  for (let x = -w / 2 + .2; x < w / 2 - .1; x += .28) for (let y = y0 + .2; y < y0 + h - .1; y += .28) F.b(x, .058, .028, .004, y - .014, y + .014, 0x2c221c);
  const z = .11, mid = y0 + h * .55;
  let x = -w / 2 + .3;
  for (let i = 0; i < 6; i++) { wrench(F, x, mid + .15, z, .34 + i * .055); x += .17 + i * .006; }
  x += .2; hammer(F, x, mid, z, .5); hammer(F, x + .28, mid + .06, z, .38); x += .75;
  saw(F, x + .15, mid + .22, z, .6); saw(F, x + .15, mid - .28, z, .46); x += .9;
  coil(F, x, mid + .2, z + .02, .24, PAL.black); coil(F, x + .5, mid - .12, z + .02, .19, PAL.rust); x += 1;
  // power drivers
  for (let i = 0; i < 2; i++) { const px = x + i * .46; F.box(px, mid + .2, z + .04, .28, .14, .1, i ? PAL.teal : PAL.hazard, PAINT); F.box(px - .06, mid + .03, z + .04, .09, .2, .08, PAL.black); F.strut([px + .14, mid + .2, z + .04], [px + .28, mid + .2, z + .04], .035, PAL.chrome, { round: true }); F.box(px - .06, mid - .1, z + .04, .13, .07, .1, i ? PAL.teal : PAL.hazard, PAINT); }
  x += 1.05;
  for (let i = 0; i < 7; i++) { F.box(x + i * .11, mid + .26, z, .03, .3 + (i % 3) * .06, .03, PAL.chrome, METAL); F.box(x + i * .11, mid + .02 - (i % 3) * .03, z, .055, .16, .055, [PAL.red, PAL.hazard, PAL.teal][i % 3], PAINT); }
  for (let i = 0; i < 4; i++) gear(F, x + .1 + i * .24, y0 + .28, z, .07 + i * .012, { rx: H });
  // a shelf of tins along the top
  F.b(0, .2, w, .28, y0 + h + .06, y0 + h + .1, PAL.woodDark, WOOD);
  for (let px = -w / 2 + .25; px < w / 2 - .2; px += .27 + F.random() * .18) {
    const r = F.random();
    if (r < .55) canister(F, px, y0 + h + .1, .2, .08 + F.random() * .03, .14 + F.random() * .18, [PAL.amber, PAL.rust, PAL.teal, PAL.olive, PAL.cream][Math.floor(F.random() * 5)]);
    else if (r < .8) F.b(px, .2, .2, .2, y0 + h + .1, y0 + h + .2 + F.random() * .15, [0x8a6a42, 0x6a6f76][Math.floor(F.random() * 2)], PAINT);
  }
}

// Open steel racking with bins, spares, canisters and hoses, facing +z.
export function partsRack(F, w = 3, h = 3, d = .7) {
  const n = Math.max(1, Math.round(w / 1.6));
  for (let i = 0; i <= n; i++) for (const z of [-d / 2 + .05, d / 2 - .05]) {
    const x = -w / 2 + .05 + i * (w - .1) / n; F.b(x, z, .09, .09, 0, h, 0x35586a, PAINT);
    for (let y = .2; y < h - .1; y += .2) F.b(x, z + (z > 0 ? .047 : -.047), .025, .004, y, y + .06, PAL.black);
  }
  const levels = 4;
  for (let j = 0; j < levels; j++) {
    const y = .14 + j * (h - .35) / (levels - 1);
    F.b(0, 0, w, d, y - .05, y, PAL.iron, METAL); F.b(0, d / 2, w, .04, y - .09, y + .03, PAL.rust, PAINT);
    if (j === levels - 1) { coil(F, -w / 4, y + .03, 0, .28, PAL.black, true); F.cyl(w / 5, y + .14, 0, .14, .14, w * .4, PAL.steel, { rz: H, seg: 8, ...METAL }); continue; }
    for (let x = -w / 2 + .14; x < w / 2 - .2;) {
      const r = F.random(), s = .26 + F.random() * .3;
      if (r < .34) { F.b(x + s / 2, 0, s, d * .75, y, y + .12 + F.random() * .1, [PAL.red, PAL.hazard, PAL.teal, PAL.olive][Math.floor(F.random() * 4)], PAINT); F.b(x + s / 2, d * .38, s * .45, .012, y + .04, y + .09, PAL.cream); for (let k = 0; k < 3; k++) F.cyl(x + s * (.2 + k * .3), y + .2, F.random() * .2, .06, .06, .1, PAL.chrome, { seg: 7, rz: F.random() * 1.4, ...METAL }); }
      else if (r < .55) canister(F, x + s / 2, y, 0, Math.min(.15, s / 2), .3 + F.random() * .22, [PAL.rust, PAL.olive, 0x56606a][Math.floor(F.random() * 3)]);
      else if (r < .68) gear(F, x + s / 2, y + s * .5, 0, s * .42, { rx: H });
      else if (r < .8) coil(F, x + s / 2, y + .02, 0, s * .45, [PAL.black, PAL.teal, PAL.rust][Math.floor(F.random() * 3)], true);
      else if (r < .93) { F.b(x + s / 2, 0, s, d * .7, y, y + s * .7, PAL.wood, WOOD); F.b(x + s / 2, d * .352, s * .9, .01, y + s * .3, y + s * .42, PAL.black); }
      x += s + .06;
    }
  }
  F.shade(0, 0, w, d, .5);
}

// Engine lathe along local x.
export function lathe(F) {
  F.b(-1.2, 0, .55, .8, 0, .72, PAL.olive, PAINT); F.b(1.25, 0, .45, .7, 0, .72, PAL.olive, PAINT);
  F.b(0, -.05, 3, .5, .72, .9, 0x66675f, PAINT); for (const z of [-.2, .12]) F.b(0, z, 2.9, .07, .9, .95, PAL.chrome, METAL);
  F.b(0, .02, 2.95, .85, .55, .62, PAL.iron, METAL);
  F.b(-1.2, -.04, .6, .6, .9, 1.55, PAL.olive, PAINT); F.b(-1.2, .27, .46, .02, 1.02, 1.42, PAL.cream, PAINT);
  for (let k = 0; k < 3; k++) F.cyl(-1.34 + k * .14, 1.28, .3, .04, .04, .05, k ? PAL.black : PAL.red, { rx: H, seg: 8 });
  F.cyl(-.82, 1.2, 0, .24, .24, .16, PAL.steel, { rz: H, seg: 12, ...METAL });
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; F.box(-.72, 1.2 + Math.cos(a) * .14, Math.sin(a) * .14, .08, .09, .06, PAL.black, { rx: -a }); }
  F.cyl(-.2, 1.2, 0, .07, .07, 1.1, PAL.chrome, { rz: H, seg: 9, ...METAL }); F.cyl(-.45, 1.2, 0, .1, .1, .2, PAL.brass, { rz: H, seg: 9, ...METAL });
  F.b(.25, .05, .42, .65, .95, 1.06, PAL.iron, METAL); F.b(.2, .2, .2, .22, 1.06, 1.22, PAL.iron, METAL); F.strut([.2, 1.18, .1], [.14, 1.2, -.02], .035, PAL.hazard);
  F.b(1.15, -.03, .36, .42, .95, 1.36, PAL.olive, PAINT); F.strut([.55, 1.2, 0], [.98, 1.2, 0], .09, PAL.chrome, { round: true });
  for (const [x, y, z] of [[1.4, 1.2, 0], [.25, .72, .5]]) { F.tor(x, y, z, .13, .022, PAL.black, { ry: x > 1 ? H : 0 }); F.strut([x, y, z - .1], [x, y, z + .02], .03, PAL.chrome, { round: true }); }
  F.strut([-.9, .72, .34], [1.3, .72, .34], .035, PAL.chrome, { round: true });
  F.b(0, -.42, 2.7, .05, .95, 1.6, PAL.iron, PAINT);
  for (let k = 0; k < 16; k++) F.tor(-.2 + F.random() * 1.2, .655 + F.random() * .03, F.random() * .3 - .1, .05, .009, PAL.chrome, { rx: H + F.random() * .6, seg: 8, rs: 3, arc: 4 });
  F.shade(0, 0, 3.1, .9, .5);
}

// Pillar drill.
export function drillPress(F) {
  F.b(0, 0, .65, .8, 0, .09, PAL.iron, METAL); F.cyl(0, 1.05, -.22, .075, .075, 2, PAL.chrome, { seg: 9, ...METAL });
  F.b(0, .03, .6, .55, 1, 1.07, PAL.steel, METAL); F.b(0, -.12, .2, .3, .9, 1.02, PAL.iron, METAL);
  F.b(0, .02, .38, .7, 1.75, 2.15, PAL.teal, PAINT); F.b(0, -.33, .3, .24, 1.8, 2.12, PAL.iron, PAINT);
  F.cyl(0, 2.24, -.05, .17, .17, .2, PAL.iron, { seg: 10, ...PAINT });
  F.cyl(0, 1.58, .2, .055, .055, .34, PAL.chrome, { seg: 8, ...METAL }); F.cyl(0, 1.37, .2, .045, .02, .1, PAL.black, { seg: 8 }); F.cyl(0, 1.22, .2, .012, .012, .22, PAL.chrome, { seg: 5 });
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; const p = [.24, 1.92 + Math.cos(a) * .22, .2 + Math.sin(a) * .22]; F.strut([.2, 1.92, .2], p, .025, PAL.chrome, { round: true }); F.box(...p, .06, .06, .06, PAL.black); }
  F.b(.1, .375, .07, .02, 1.95, 2.02, PAL.green, { glow: 1.6 });
  F.b(0, .08, .24, .2, 1.07, 1.17, PAL.rust, METAL);
  F.shade(0, 0, .7, .85, .55);
}

// Air receiver with pump, gauge and a coiled line.
export function compressor(F) {
  F.cyl(0, .55, 0, .34, .34, 1.4, PAL.red, { rz: H, seg: 14, ...PAINT });
  for (const e of [-1, 1]) { F.cyl(e * .72, .55, 0, .28, .34, .06, PAL.red, { rz: -e * H, seg: 14, ...PAINT }); F.b(e * .45, 0, .12, .6, 0, .28, PAL.iron, METAL); }
  F.b(-.18, 0, .5, .36, .9, 1.12, PAL.iron, METAL); for (let k = 0; k < 5; k++) F.b(-.3, 0, .26, .42, 1.12 + k * .055, 1.15 + k * .055, PAL.steel, METAL);
  F.cyl(.38, 1.05, 0, .17, .17, .32, PAL.teal, { rz: H, seg: 10, ...PAINT }); F.tor(.62, 1.05, 0, .17, .035, PAL.black, { ry: H });
  F.cyl(.1, 1.02, .28, .09, .09, .06, PAL.cream, { rx: H, seg: 12 }); F.box(.12, 1.04, .315, .012, .08, .006, PAL.red, { rz: -.6 });
  F.cable([[-.5, .86, .2], [-.75, .8, .34], [-.82, .2, .4], [-.3, .04, .55], [.2, .04, .62], [.45, .06, .42]], .045, PAL.hazard);
  F.shade(0, 0, 1.6, .8, .55);
}

// ---------------------------------------------------------------- vehicle work
// A two-post lift: columns, carriages, arms, rams and a control box. `y` is the carried height.
export function lift(F, y = 1.15, half = 1.62) {
  for (const e of [-1, 1]) {
    const x = e * half;
    F.b(x, 0, .26, .34, 0, 2.45, PAL.hazard, PAINT); F.b(x - e * .14, 0, .03, .12, .1, 2.35, PAL.black, METAL);
    F.b(x, 0, .56, .7, 0, .07, PAL.iron, METAL);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.cyl(x + a * .22, .09, b * .28, .035, .035, .05, PAL.chrome, { seg: 6 });
    for (let k = 0; k < 4; k++) F.box(x, .28 + k * .17, .172, .27, .07, .006, PAL.black, { rz: e * .5 });
    F.b(x - e * .2, 0, .14, .5, y - .2, y + .12, PAL.iron, METAL);
    for (const z of [-1, 1]) { F.strut([x - e * .24, y - .08, z * .2], [e * .72, y - .08, z * 1.05], .11, PAL.iron, METAL); F.cyl(e * .72, y, z * 1.05, .1, .1, .08, PAL.black, { seg: 10 }); }
    F.strut([x + e * .2, .1, 0], [x + e * .2, y, 0], .09, PAL.chrome, { round: true, ...METAL });
    F.cyl(x, 2.5, 0, .1, .14, .1, PAL.iron, { seg: 8 }); F.cyl(x, 2.57, 0, .05, .05, .05, PAL.amber, { seg: 8, glow: 2 });
  }
  F.cable([[-half, 2.45, 0], [half, 2.45, 0]], .045, PAL.black, .12, 10);
  F.b(half + .2, .28, .14, .2, 1.05, 1.5, PAL.iron, PAINT);
  for (const [py, c] of [[1.4, PAL.green], [1.27, PAL.hazard], [1.14, PAL.red]]) F.cyl(half + .28, py, .28, .04, .04, .03, c, { rz: H, seg: 8, glow: 1.3 });
  F.shade(0, 0, half * 2, 4.4, .55);
}

// A small hover skimmer mid-repair, nose to +z, resting at height `y`, one cowling off.
export function skimmer(F, y = 1.2, hull = PAL.rust, trim = PAL.cream) {
  const K = F.at(0, 0, 0, y);
  K.b(0, -.1, 1.7, 2.7, .1, .52, hull, PAINT); K.b(0, -.1, 1.5, 2.9, 0, .1, PAL.iron, METAL);
  // tapered nose, cheek plates and a raked tail
  for (let k = 0; k < 4; k++) K.b(0, 1.34 + k * .24, 1.6 - k * .27, .25, .1 + k * .045, .5 - k * .06, hull, PAINT);
  K.b(0, 2.22, .5, .05, .22, .34, PAL.warm, { glow: 1.1 });
  K.b(0, -1.62, 1.5, .34, .18, .62, PAL.iron, METAL);
  for (const e of [-1, 1]) {
    K.b(e * .9, .2, .14, 2.2, .12, .34, trim, PAINT); K.box(e * .83, .56, -.3, .14, .08, 1.7, trim, { rz: -e * .35, ...PAINT });
    // drive pods: casing, intake ring, vanes and a dead nozzle
    const x = e * 1.17;
    K.cyl(x, .24, -.75, .3, .34, 1.35, 0x59595f, { rx: H, seg: 12, ...PAINT }); K.cyl(x, .24, -.75, .345, .345, .16, hull, { rx: H, seg: 12, ...PAINT });
    K.tor(x, .24, -.06, .27, .05, PAL.chrome, { seg: 14, rs: 5, ...METAL }); K.cyl(x, .24, -.1, .08, .02, .14, PAL.chrome, { rx: H, seg: 8, ...METAL });
    for (let k = 0; k < 6; k++) K.box(x, .24, -.1, .5, .035, .02, PAL.iron, { rz: k * Math.PI / 6 });
    K.cyl(x, .24, -1.52, .26, .2, .22, PAL.black, { rx: H, seg: 12, open: true, ...METAL }); K.tor(x, .24, -1.62, .2, .025, PAL.iron, { seg: 12, rs: 4 });
    K.b(e * .9, -.75, .34, .5, .2, .3, PAL.iron, METAL);
    K.b(e * .72, .9, .12, .9, -.1, .02, PAL.black, METAL); K.strut([e * .72, -.08, .6], [e * .72, -.2, .7], .06, PAL.steel);
    F.light(e * 1.2, y - .15, -.4, PAL.cool, .25, 1.4);
  }
  // cockpit: rim, glass, seat back and a folded-up canopy
  K.b(0, .34, 1.02, 1.3, .52, .6, PAL.iron, METAL); K.b(0, .34, .84, 1.1, .6, .63, 0x17222a, METAL);
  K.box(0, .86, -.16, .6, .5, .13, 0x6a3a2a, { rx: -.2, ...CLOTH }); K.box(0, 1.12, .2, .9, .05, 1.0, 0x2a4a5c, { rx: -.75 }); K.box(0, 1.14, .21, .98, .06, .06, trim, { rx: -.75 });
  K.strut([.42, .6, .1], [.42, 1.0, .35], .035, PAL.chrome, { round: true });
  K.b(0, .86, .5, .06, .6, .72, PAL.black); for (let k = 0; k < 4; k++) K.b(-.17 + k * .11, .89, .05, .012, .66, .69, k & 1 ? PAL.amber : PAL.cool, { glow: 1.8 });
  // the open engine bay behind the seat, with its glowing core and loose leads
  K.b(0, -.86, 1.1, .92, .5, .56, PAL.black, METAL);
  K.cyl(0, .66, -.86, .2, .2, .62, PAL.cool, { rz: H, seg: 10, glow: 1.15 });
  for (const x of [-.22, -.07, .08, .23]) K.tor(x, .66, -.86, .23, .028, PAL.brass, { ry: H, seg: 12, rs: 4, ...METAL });
  for (const z of [-1.24, -.5]) K.strut([-.5, .64, z], [.5, .64, z], .07, PAL.steel, { round: true, ...METAL });
  K.cable([[.3, .66, -.86], [.62, .82, -.7], [.9, .5, -.3], [1.05, -.2, .1], [1.2, -y + .06, .5]], .04, PAL.black);
  K.cable([[-.3, .66, -.7], [-.6, .9, -.5], [-.95, .45, -.2]], .03, PAL.hazard);
  for (const e of [-1, 1]) K.box(e * .56, .78, -.86, .05, .42, .9, hull, { rz: -e * .5, ...PAINT });
  // tail fin, panel lines, registry stripe and rivets
  K.box(0, .82, -1.5, .07, .55, .42, hull, { rx: -.3, ...PAINT }); K.box(0, 1.08, -1.6, .09, .07, .36, trim, { rx: -.3 });
  for (const z of [-.3, .9]) K.b(0, z, 1.72, .025, .515, .525, PAL.black);
  K.b(.56, .4, .2, 1.5, .52, .53, trim, PAINT);
  for (let z = -1.3; z < 1.2; z += .24) for (const e of [-1, 1]) K.cyl(e * .78, .525, z, .018, .018, .012, PAL.chrome, { seg: 5 });
  for (const e of [-1, 1]) K.b(e * .62, -1.8, .18, .03, .3, .42, PAL.red, { glow: 1.2 });
  F.shade(0, 0, 2.9, 4.4, .6);
}

// A wheeled cradle carrying a drive nacelle with its cowl off; the fan is separate so it can turn.
export function engineStand(F, y = 1.05) {
  for (const x of [-.85, .85]) for (const z of [-1.6, 0, 1.6]) { F.cyl(x, .14, z, .14, .14, .12, PAL.black, { rz: H, seg: 10 }); F.cyl(x, .14, z, .06, .06, .14, PAL.chrome, { rz: H, seg: 7 }); }
  for (const x of [-.85, .85]) F.b(x, 0, .14, 3.6, .22, .36, PAL.teal, PAINT);
  for (const z of [-1.3, 1.3]) { F.b(0, z, 1.85, .14, .22, .36, PAL.teal, PAINT); for (const e of [-1, 1]) F.strut([e * .82, .34, z], [e * .52, y - .35, z], .12, PAL.teal, PAINT); F.tor(0, y, z, .68, .06, PAL.teal, { seg: 18, rs: 4, ...PAINT }); }
  F.cyl(0, y, -.95, .62, .5, 1.3, 0x6b6e73, { rx: H, seg: 16, ...PAINT }); F.cyl(0, y, -1.72, .5, .34, .26, PAL.black, { rx: H, seg: 16, open: true, ...METAL });
  F.cyl(0, y, -1.7, .3, .12, .34, PAL.iron, { rx: -H, seg: 12, ...METAL }); F.cyl(0, y, -1.56, .26, .26, .03, PAL.amber, { rx: H, seg: 14, glow: .9 });
  for (const z of [-1.5, -.95, -.38]) F.tor(0, y, z, .6, .035, PAL.chrome, { seg: 20, rs: 4, ...METAL });
  // open middle section: spine, burner cans and fuel rail
  F.cyl(0, y, .2, .24, .24, 1.1, PAL.iron, { rx: H, seg: 10, ...METAL });
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, x = Math.cos(a) * .4, py = y + Math.sin(a) * .4; F.cyl(x, py, .2, .11, .11, .82, k === 2 ? PAL.rust : PAL.brass, { rx: H, seg: 8, ...METAL }); F.cyl(x, py, .66, .06, .09, .1, PAL.chrome, { rx: H, seg: 8 }); F.cable([[x, py, -.2], [x * 1.45, y + Math.sin(a) * .58, .1], [x * 1.2, y + Math.sin(a) * .48, .55]], .022, k & 1 ? PAL.black : PAL.rust); }
  F.tor(0, y, .68, .41, .03, PAL.chrome, { seg: 20, rs: 4, ...METAL });
  F.cyl(0, y, .98, .58, .62, .5, 0x6b6e73, { rx: H, seg: 16, open: true, ...PAINT }); F.tor(0, y, 1.25, .6, .08, PAL.rust, { seg: 20, rs: 6, ...PAINT });
  F.cyl(0, y, .8, .55, .55, .03, PAL.black, { rx: H, seg: 16 });
  F.shade(0, 0, 2, 3.9, .55);
}

// Fan blades centred on the origin in the x/y plane (spin about z).
export function fanBlades(F, r, n, col, pitch = .5) {
  F.cyl(0, 0, 0, r * .18, r * .18, .16, PAL.chrome, { rx: H, seg: 10 }); F.cyl(0, 0, .12, .01, r * .16, .12, PAL.chrome, { rx: H, seg: 10 });
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; F.box(Math.cos(a) * r * .57, Math.sin(a) * r * .57, 0, r * .84, r * .2, .025, col, { rz: a, rx: Math.cos(a) * pitch, ry: -Math.sin(a) * pitch }); }
}

// A travelling hoist on a ceiling rail along local x: trolley, chain and a slung drive block.
export function hoist(F, len, y, at, drop) {
  F.b(0, 0, len, .2, y, y + .06, PAL.hazard, PAINT); F.b(0, 0, len, .06, y + .06, y + .22, PAL.hazard, PAINT); F.b(0, 0, len, .2, y + .22, y + .28, PAL.hazard, PAINT);
  F.b(at, 0, .5, .34, y - .2, y, PAL.iron, PAINT); for (const e of [-1, 1]) F.cyl(at + e * .17, y - .02, .19, .07, .07, .05, PAL.black, { rx: H, seg: 8 });
  F.cyl(at, y - .34, 0, .14, .14, .36, PAL.teal, { rz: H, seg: 10, ...PAINT });
  const hook = y - drop;
  for (let h = y - .48, i = 0; h > hook + .16; h -= .085, i++) F.tor(at, h, 0, .05, .013, PAL.chrome, { ry: i & 1 ? H : 0, seg: 8, rs: 3, ...METAL });
  F.b(at, 0, .16, .14, hook, hook + .18, PAL.hazard, PAINT); F.tor(at, hook - .07, 0, .08, .025, PAL.iron, { seg: 10, rs: 4, arc: 4.7, rz: 2.4 });
  for (const e of [-1, 1]) F.strut([at, hook - .12, 0], [at + e * .42, hook - .55, 0], .03, PAL.black);
  // the slung block
  const by = hook - 1.02;
  F.b(at, 0, 1.05, .72, by, by + .44, 0x55585e, METAL); F.b(at, 0, .8, .56, by + .44, by + .52, PAL.iron, METAL);
  for (let k = 0; k < 4; k++) { F.cyl(at - .33 + k * .22, by + .56, 0, .085, .085, .16, PAL.rust, { seg: 8, ...METAL }); F.cyl(at - .33 + k * .22, by + .66, 0, .03, .03, .06, PAL.chrome, { seg: 6 }); }
  for (const z of [-.4, .4]) for (let k = 0; k < 3; k++) F.cyl(at - .3 + k * .3, by + .2, z, .09, .09, .1, PAL.chrome, { rx: H, seg: 9, ...METAL });
  F.cable([[at + .52, by + .3, .1], [at + .72, by + .1, .15], [at + .6, by - .2, .1]], .045, PAL.black);
}

// ---------------------------------------------------------------- instruments
// A round projector plinth; the hologram above it is made by holoShip().
export function projector(F) {
  F.cyl(0, .08, 0, .78, .86, .16, PAL.iron, { seg: 16, ...METAL }); F.cyl(0, .5, 0, .4, .52, .72, 0x48565e, { seg: 16, ...PAINT });
  F.cyl(0, .95, 0, .74, .56, .2, PAL.iron, { seg: 16, ...METAL }); F.tor(0, 1.055, 0, .66, .025, PAL.cool, { rx: H, seg: 24, rs: 4, glow: 1.7 });
  F.cyl(0, 1.065, 0, .3, .3, .03, PAL.cool, { seg: 14, glow: 1.3 }); F.tor(0, .17, 0, .7, .018, PAL.amber, { rx: H, seg: 24, rs: 4, glow: 1.3 });
  for (let i = 0; i < 4; i++) { const k = F.at(0, 0, i); k.b(0, .5, .34, .1, .72, .86, PAL.iron, PAINT); k.b(-.07, .556, .09, .012, .77, .82, PAL.green, { glow: 1.6 }); k.b(.07, .556, .09, .012, .77, .82, PAL.amber, { glow: 1.4 }); }
  F.shaft(0, 1.08, 2.6, 0, .95, .28, PAL.cool, 0);
  F.light(0, 1.5, 0, PAL.cool, .7, 1.9);
  F.shade(0, 0, 1.6, 1.6, .55);
}

// A wire hologram of a small ship: one line set, drawn additively.
export function holoShip(color = 0x2fc4ff) {
  const points = [], line = (a, b) => points.push(...a, ...b);
  const loop = list => list.forEach((p, i) => line(p, list[(i + 1) % list.length]));
  const sections = [[-.62, .2, .13], [-.3, .26, .17], [.12, .2, .14], [.5, .1, .08]];
  const rings = sections.map(([z, w, h]) => [[-w, 0, z], [-w * .5, h, z], [w * .5, h, z], [w, 0, z], [w * .5, -h * .6, z], [-w * .5, -h * .6, z]]);
  rings.forEach(loop);
  for (let i = 1; i < rings.length; i++) rings[i].forEach((p, k) => line(rings[i - 1][k], p));
  rings[3].forEach(p => line(p, [0, 0, .76]));
  for (const e of [-1, 1]) {
    loop([[e * .2, 0, .05], [e * .72, -.03, -.36], [e * .72, -.03, -.56], [e * .24, 0, -.46]]);
    loop([[e * .5, 0, -.22], [e * .5, 0, -.52]]);
    for (const z of [-.7, -.42]) loop(Array.from({ length: 8 }, (_, i) => [e * .74 + Math.cos(i * Math.PI / 4) * .09, -.03 + Math.sin(i * Math.PI / 4) * .09, z]));
    for (let i = 0; i < 4; i++) { const a = i * H; line([e * .74 + Math.cos(a) * .09, -.03 + Math.sin(a) * .09, -.7], [e * .74 + Math.cos(a) * .09, -.03 + Math.sin(a) * .09, -.42]); }
  }
  loop([[0, .16, -.35], [0, .4, -.66], [0, .14, -.62]]);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = (i + .6) / 40 * Math.PI * 2; line([Math.cos(a) * .98, -.34, Math.sin(a) * .98], [Math.cos(b) * .98, -.34, Math.sin(b) * .98]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line([Math.cos(a) * .98, -.34, Math.sin(a) * .98], [Math.cos(a) * 1.08, -.34, Math.sin(a) * 1.08]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points), 3));
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
}

// Painted lettering for a bay: the shared sign texture without its glow boost.
export function signTexture(text, color, ratio = 4) { return textTexture(text, { color, bg: '#1d1a19', w: 512, h: Math.round(512 / ratio) }); }
