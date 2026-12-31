// One cockpit per hull class, in camera space and looking down -Z. The HUD covers both lower corners, so what
// tells them apart is the canopy framing, the overhead and the middle of the dash. Built once, then kept.
import { THREE, Kit, C, mats, rng } from './core.js';
import { hullClass } from './fleet.js';

const FRAME = 0x343844, DARK = 0x1c1e26, F = { flat: true };
const cache = new Map();

function build(kind) {
  const k = new Kit();
  const accent = { fighter: C.ember, racer: 0xd94a3a, hauler: C.gold, courier: C.teal, light: C.teal }[kind];
  const beam = (a, b, t, c, o = {}) => {
    const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), len = d.length();
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    p.addScaledVector(d, len / 2); k.box(p.x, p.y, p.z, t, len, t, c, { rx: e.x, ry: e.y, rz: e.z, flat: true, ...o });
  };
  const lamp = (x, y, z, w, h, c, glow = 1.3) => k.box(x, y, z, w, h, .006, c, { glow });
  // a framed display with a few rows of readout
  const screen = (x, y, z, w, h, c, seed) => {
    const r = rng(seed);
    k.box(x, y, z - .012, w + .026, h + .026, .016, C.steel, F); k.box(x, y, z - .003, w, h, .006, 0x08222a, F);
    for (let i = 0; i < 4; i++) { const l = w * (.3 + r() * .55); lamp(x - (w - l) / 2 + .008, y + h * .32 - i * h * .21, z + .002, l - .016, h * .055, c, 1.15); }
  };
  // round scope: rings, a sweep line and contacts
  const scope = (x, y, z, r, c) => {
    k.cyl(x, y, z - .012, r * 1.16, r * 1.16, .018, C.steel, { seg: 20, rx: Math.PI / 2 });
    k.cyl(x, y, z - .004, r, r, .01, 0x061a20, { seg: 20, rx: Math.PI / 2 });
    for (const s of [.45, .9]) k.tor(x, y, z + .004, r * s, .0026, c, { seg: 24, rs: 3, glow: 1.1 });
    beam([x, y, z + .006], [x + r * .62, y + r * .62, z + .006], .004, c, { glow: 1.2 });
    for (const [dx, dy] of [[-.4, .2], [.15, -.5], [.5, .1]]) lamp(x + dx * r, y + dy * r, z + .008, .008, .008, C.ember, 1.6);
  };
  const switches = (x, y, z, n, step, seed) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { k.box(x + i * step, y, z, step * .55, .028, .014, DARK, F); lamp(x + i * step, y + .005, z + .009, step * .25, .008, r() < .3 ? accent : C.engine, r() < .5 ? 1.4 : .5); }
  };
  // coaming and dash, common to every class
  k.box(0, -.5, -1.06, 1.3, .08, .3, FRAME, { rx: .25 }); k.box(0, -.458, -1.17, 1.18, .016, .03, accent, F);
  k.box(0, -.66, -.98, 1.34, .3, .1, DARK, { rx: -.35 });
  for (const s of [-1, 1]) {
    k.box(s * .8, -.54, -.85, .32, .12, .78, FRAME, { rz: s * .18, ry: s * .22 }); k.box(s * .77, -.468, -.85, .22, .012, .58, DARK, { rz: s * .18, ry: s * .22 });
    for (let i = 0; i < 5; i++) { k.box(s * (.75 - i * .008), -.45, -1.02 + i * .09, .03, .035, .03, C.steel, F); k.box(s * (.84 - i * .008), -.44, -1 + i * .09, .022, .01, .022, i % 2 ? accent : C.engine, { glow: 1.3 }); }
  }
  // stick and grip
  k.cyl(0, -.55, -.72, .018, .028, .18, C.steel, { seg: 8, rx: -.25 }); k.box(0, -.46, -.745, .055, .09, .055, DARK, { rx: -.25 }); k.box(0, -.41, -.73, .02, .014, .02, accent, { glow: 1.4 });

  if (kind === 'fighter') {
    // a narrow armoured canopy: kinked side struts, a bow frame and a gunsight hood
    for (const s of [-1, 1]) {
      beam([s * .88, -.5, -1.1], [s * .82, .04, -1.02], .07, FRAME); beam([s * .82, .04, -1.02], [s * .5, .54, -.86], .06, FRAME);
      beam([s * .84, -.47, -1.075], [s * .785, .04, -.99], .012, accent, { glow: .9 });
      beam([s * .78, .1, -1.02], [s * 1.2, -.08, -.9], .03, DARK);
      for (let i = 0; i < 5; i++) lamp(s * (.8 - i * .06), .08 + i * .093, -.97, .012, .012, i === 4 ? accent : C.engine, 1.5);
      switches(s < 0 ? -.57 : .39, -.475, -.965, 4, .06, 7 + s);
    }
    beam([-.5, .54, -.86], [.5, .54, -.86], .055, FRAME); k.box(0, .505, -.85, .2, .03, .04, DARK, F); lamp(0, .492, -.827, .1, .008, accent);
    k.box(0, -.425, -1.07, .34, .05, .1, DARK, F); for (const s of [-1, 1]) beam([s * .14, -.41, -1.07], [s * .1, -.34, -1.08], .018, FRAME);
    scope(0, -.5, -.95, .07, C.kinGlow); screen(-.25, -.53, -.93, .2, .11, C.engine, 3); screen(.25, -.53, -.93, .2, .11, C.engine, 5);
  } else if (kind === 'racer') {
    // open bubble: two thin hoops and one big rate gauge
    for (const s of [-1, 1]) {
      const pts = [[.9, -.5], [.94, -.1], [.82, .24], [.6, .46], [.28, .57]];
      for (let i = 1; i < pts.length; i++) beam([s * pts[i - 1][0], pts[i - 1][1], -1.04], [s * pts[i][0], pts[i][1], -1.04], .026, FRAME);
      beam([s * .6, .46, -1.04], [s * .38, .66, -.7], .02, DARK);
      for (let i = 0; i < 7; i++) lamp(s * (.34 + i * .035), -.455 + i * .006, -1.02, .022, .012, i > 4 ? accent : C.engine, 1.6);
    }
    beam([-.28, .57, -1.04], [.28, .57, -1.04], .026, FRAME);
    scope(0, -.48, -.95, .095, accent); screen(-.23, -.54, -.93, .14, .08, C.engine, 9); screen(.23, -.54, -.93, .14, .08, C.kinGlow, 11);
  } else if (kind === 'hauler') {
    // a deep windscreen with mullions, a full overhead console and twin throttle levers
    for (const s of [-1, 1]) {
      beam([s * .96, -.5, -1.12], [s * .9, .46, -1.08], .1, FRAME); beam([s * .38, -.45, -1.2], [s * .36, .48, -1.16], .032, FRAME);
      beam([s * .93, .02, -1.09], [s * 1.3, .02, -.95], .05, DARK);
      for (let i = 0; i < 6; i++) k.box(s * .895, -.3 + i * .13, -1.02, .022, .022, .012, C.steel, F);
      k.box(s * .2, -.445, -.8, .05, .025, .2, DARK, F); beam([s * .2, -.44, -.8], [s * .2, -.37, -.84], .016, C.steel); k.box(s * .2, -.362, -.845, .05, .032, .032, accent, F);
    }
    k.box(0, .545, -.98, 2.0, .11, .14, FRAME, F); k.box(0, .49, -.95, 1.1, .06, .08, DARK, { rx: -.5, flat: true });
    switches(-.5, .488, -.905, 17, .0625, 21); lamp(0, .455, -.93, .5, .007, accent);
    for (let i = 0; i < 4; i++) screen(-.36 + i * .24, -.52, -.93, .19, .11, i % 2 ? C.engine : accent, 13 + i);
    switches(-.2, -.435, -1.0, 7, .066, 23);
  } else {
    // courier and light craft: an arched canopy with a route scope between two chart screens
    for (const s of [-1, 1]) {
      const pts = [[.92, -.5], [.9, .1], [.7, .42], [.36, .57]];
      for (let i = 1; i < pts.length; i++) beam([s * pts[i - 1][0], pts[i - 1][1], -1.05], [s * pts[i][0], pts[i][1], -1.05], .048, FRAME);
      beam([s * .87, -.46, -1.02], [s * .855, .1, -1.02], .01, accent, { glow: .9 }); switches(s < 0 ? -.58 : .4, -.475, -.965, 4, .06, 31 + s);
    }
    beam([-.36, .57, -1.05], [.36, .57, -1.05], .048, FRAME); for (let i = 0; i < 9; i++) lamp(-.2 + i * .05, .535, -1.015, .016, .01, i === 4 ? accent : C.engine, 1.4);
    screen(-.25, -.52, -.93, .22, .13, C.engine, 17); scope(0, -.495, -.945, .078, C.kinGlow); screen(.25, -.52, -.93, .22, .13, C.kinGlow, 19);
  }
  return { lit: k.litGeo(), glow: k.glowGeo() };
}

export function cockpit() {
  const g = new THREE.Group(), lit = new THREE.Mesh(new THREE.BufferGeometry(), mats.lit), glow = new THREE.Mesh(new THREE.BufferGeometry(), mats.glow);
  g.add(lit, glow);
  // swaps in the shared buffers for a hull, so one group serves every ship
  g.userData.fit = type => {
    const kind = hullClass(type); if (g.userData.kind === kind) return;
    let geo = cache.get(kind); if (!geo) cache.set(kind, geo = build(kind));
    g.userData.kind = kind; lit.geometry = geo.lit; glow.geometry = geo.glow;
  };
  g.userData.fit('kestrel');
  return g;
}
