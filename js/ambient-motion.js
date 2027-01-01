// Moving set dressing: cloth and working machinery for any zone. One site is one merged mesh and one draw; every vertex
// says how it moves (attributes below) and the vertex shader does the work, so nothing is updated per piece per frame.
// THREE.LOD drops a site beyond its range. Placements are data (ambient-sites.js); no random stream is drawn.
import { THREE, G } from './core.js';

// aMove = [mode, speed, phase, amplitude]
const STILL = 0, WAVE = 1, SPIN = 2, ROCK = 3, SLIDE = 4;
const time = { value: 0 };
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let material = null, users = 0;

const HEAD = `attribute vec3 aPivot, aAxis; attribute vec4 aMove; attribute float aGlow; varying float vGlow; uniform float uAmbientTime;
float ambientAngle() { return aMove.x > 2.5 ? sin(uAmbientTime * aMove.y + aMove.z) * aMove.w : uAmbientTime * aMove.y + aMove.z; }
vec3 ambientTurn(vec3 v, float a) { return v * cos(a) + cross(aAxis, v) * sin(a) + aAxis * dot(aAxis, v) * (1.0 - cos(a)); }`;

function ambientMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .82, metalness: .08 });
  m.onBeforeCompile = s => {
    s.uniforms.uAmbientTime = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
      // cloth: tilt the normal with the slope of the wave so folds catch the light
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        if (aMove.x > 1.5 && aMove.x < 3.5) objectNormal = ambientTurn(objectNormal, ambientAngle());
        else if (aMove.x > .5 && aMove.x < 1.5) objectNormal = normalize(objectNormal + aPivot * cos(uAmbientTime * aMove.y + aMove.z) * aMove.w * 2.5);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGlow = aGlow;
        if (aMove.x > 3.5) transformed += aAxis * sin(uAmbientTime * aMove.y + aMove.z) * aMove.w;
        else if (aMove.x > 1.5) transformed = aPivot + ambientTurn(transformed - aPivot, ambientAngle());
        else if (aMove.x > .5) transformed += aAxis * sin(uAmbientTime * aMove.y + aMove.z) * aMove.w;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow;');
  };
  m.customProgramCacheKey = () => 'ambient-motion';
  return m;
}

// ---------------------------------------------------------------- one site's buffers
function builder() {
  const pos = [], nor = [], col = [], pivot = [], axis = [], move = [], glow = [];
  const boxes = [];
  const c = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3(), turn = new THREE.Matrix4(), world = new THREE.Matrix4(), normal = new THREE.Matrix3();
  function vertex(p, q, color, motion, g) {
    pos.push(p.x, p.y, p.z); nor.push(q.x, q.y, q.z); c.set(color); col.push(c.r, c.g, c.b); glow.push(g);
    pivot.push(...motion.pivot); axis.push(...motion.axis); move.push(motion.mode, motion.speed, motion.phase, motion.amp);
  }
  // A piece's local frame: +x forward, y up, turned by yaw about the piece origin.
  function frame(at, yaw = 0) {
    world.makeRotationY(yaw).setPosition(...at); turn.makeRotationY(yaw); normal.setFromMatrix4(turn);
    const point = p => v.fromArray(p).applyMatrix4(world).toArray();
    const dir = d => v.fromArray(d).applyMatrix3(normal).toArray();
    const motion = (mode = STILL, { speed = 0, phase = 0, amp = 0, pivot: at0 = [0, 0, 0], axis: ax = [0, 1, 0] } = {}) =>
      ({ mode, speed, phase, amp, pivot: mode === WAVE ? dir(at0) : point(at0), axis: dir(ax) });
    function shape(geometry, color, m = motion(), g = 0) {
      const flat = geometry.index ? geometry.toNonIndexed() : geometry, P = flat.attributes.position, N = flat.attributes.normal;
      const p = new THREE.Vector3(), q = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) {
        p.fromBufferAttribute(P, i).applyMatrix4(world); q.fromBufferAttribute(N, i).applyMatrix3(normal).normalize();
        vertex(p, q, color, m, g);
      }
      if (flat !== geometry) flat.dispose();
      geometry.dispose();
    }
    const box = (x, y, z, w, h, d, color, m, g, rz = 0, ry = 0) => {
      const geo = new THREE.BoxGeometry(w, h, d); if (rz) geo.rotateZ(rz); if (ry) geo.rotateY(ry); shape(geo.translate(x, y, z), color, m, g);
    };
    const tube = (x, y, z, r0, r1, h, color, m, seg = 8, rx = 0, rz = 0, g) => {
      const geo = new THREE.CylinderGeometry(r0, r1, h, seg); if (rx) geo.rotateX(rx); if (rz) geo.rotateZ(rz); shape(geo.translate(x, y, z), color, m, g);
    };
    // A sheet of cloth from `origin`, `along` away from its fixed edge, `across` beside it. The free end moves most.
    function cloth(origin, along, across, { colors, ripple = [1, 0, 0], amp = .18, speed = 2.6, phase = 0, waves = 1.2, segments = 10, tail = 0 }) {
      const length = Math.hypot(...along), A = new THREE.Vector3(...along), B = new THREE.Vector3(...across), O = new THREE.Vector3(...origin);
      const face = new THREE.Vector3().crossVectors(A, B).normalize(), grad = A.clone().normalize();
      if (face.dot(new THREE.Vector3(...ripple)) < 0) face.negate();
      n.copy(face).applyMatrix3(normal).normalize();
      const q = n.clone(), p = new THREE.Vector3();
      const at = (s, t) => {
        // a swallow-tail or point: the outer corners pull in towards the middle at the free end
        const cut = tail ? 1 - tail * (1 - Math.abs(t - .5) * 2) : 1;
        p.copy(O).addScaledVector(A, s * cut).addScaledVector(B, t).applyMatrix4(world);
        const weight = s * cut;
        const m = motion(WAVE, { speed, phase: phase - weight * waves * Math.PI * 2, amp: amp * weight * Math.min(1, length / 1.5), axis: ripple, pivot: grad.toArray() });
        return [p.clone(), m];
      };
      for (let i = 0; i < segments; i++) for (let j = 0; j < colors.length; j++) {
        const s0 = i / segments, s1 = (i + 1) / segments, t0 = j / colors.length, t1 = (j + 1) / colors.length;
        for (const [s, t] of [[s0, t0], [s1, t0], [s1, t1], [s0, t0], [s1, t1], [s0, t1]]) { const [pp, m] = at(s, t); vertex(pp, q, colors[j], m, 0); }
      }
    }
    return { box, tube, shape, cloth, motion, point };
  }
  const solid = (center, [w, h, d]) => boxes.push({ x0: center[0] - w / 2, x1: center[0] + w / 2, y0: center[1], y1: center[1] + h, z0: center[2] - d / 2, z1: center[2] + d / 2 });
  function geometry() {
    const g = new THREE.BufferGeometry();
    for (const [name, data, size] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aPivot', pivot, 3], ['aAxis', axis, 3], ['aMove', move, 4], ['aGlow', glow, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
    g.computeBoundingBox(); g.computeBoundingSphere(); g.boundingSphere.radius += 2; // motion reaches past the resting shape
    return g;
  }
  return { frame, solid, geometry, boxes };
}

// ---------------------------------------------------------------- the pieces
const IRON = 0x33333b, STEEL = 0x8a8f98;
export const AMBIENT_PIECES = {
  // A long hanging banner on a bracket; `from` is the bracket's fixed end (local z).
  drape(F, p) {
    const { height = 5.5, width = 1.5, colors, from = -1.4 } = p, half = width / 2, reach = from < 0 ? half + .15 : -half - .15;
    F.box(0, 0, (from + reach) / 2, .12, .14, Math.abs(reach - from), IRON);
    F.box(0, -.08, 0, .1, .08, width + .1, p.rod ?? 0xd9a441);
    F.cloth([0, -.12, -half], [0, -height, 0], [0, 0, width], { colors, amp: .26, speed: 1.9, phase: p.phase || 0, waves: .9, segments: 12, tail: .14 });
    F.box(0, -height * .36, 0, .06, .06, .06, IRON);
  },
  // A mast flag flying towards local +z. `pole` is the mast height below the piece origin's top.
  flag(F, p) {
    const { pole = 3, length = 2.4, drop = 1.3, colors, solid } = p;
    F.tube(0, pole / 2, 0, .055, .09, pole, IRON);
    F.box(0, pole + .1, 0, .18, .18, .18, p.knob ?? 0xd9a441, undefined, .5);
    F.cloth([0, pole - .05, .06], [0, -.12, length], [0, -drop, 0], { colors, amp: .34, speed: p.speed || 4.2, phase: p.phase || 0, waves: 1.35, segments: 12, tail: p.tail ?? .22 });
    if (solid) F.tube(0, .2, 0, .24, .3, .4, IRON);
  },
  // A line of small pennants across an opening, along local z.
  bunting(F, p) {
    const { span, colors, sag = .35, count = 9 } = p;
    const y = t => -sag * (1 - (t * 2 - 1) ** 2);
    for (let i = 0; i < count; i++) {
      const a = i / count, b = (i + 1) / count, za = (a - .5) * span, zb = (b - .5) * span;
      const geo = new THREE.BoxGeometry(.04, .04, Math.hypot(zb - za, y(b) - y(a))).rotateX(-Math.atan2(y(b) - y(a), zb - za)).translate(0, (y(a) + y(b)) / 2, (za + zb) / 2);
      F.shape(geo, IRON);
      const w = (zb - za) * .68;
      F.cloth([0, (y(a) + y(b)) / 2 - .02, (za + zb) / 2 - w / 2], [0, -.62, 0], [0, 0, w], { colors: [colors[i % colors.length]], amp: .2, speed: 4.5, phase: i * 1.7, waves: .6, segments: 4, tail: 0 });
    }
  },
  // A traffic dish sweeping on a short mast.
  dish(F, p) {
    F.tube(0, .35, 0, .16, .3, .7, IRON);
    const spin = F.motion(SPIN, { speed: p.speed ?? .9, phase: p.phase || 0 });
    F.tube(0, .82, 0, .22, .22, .24, STEEL, spin);
    const bowl = new THREE.SphereGeometry(1.05, 14, 4, 0, Math.PI * 2, 0, .82).rotateZ(Math.PI / 2 - .22).translate(.95, 1.55, 0);
    F.shape(bowl, p.color ?? 0xb9aa92, spin);
    F.box(.1, 1.25, 0, .16, .8, .5, IRON, spin);
    F.box(.62, 1.62, 0, .7, .06, .06, IRON, spin);
    F.box(.98, 1.66, 0, .14, .14, .14, p.light ?? 0xffb45e, spin, 2);
  },
  // A roof extractor: a turning crown of curved vanes.
  cowl(F, p) {
    const speed = p.speed ?? 2.4, spin = F.motion(SPIN, { speed, phase: p.phase || 0 });
    F.tube(0, .3, 0, .42, .5, .6, IRON);
    F.tube(0, .66, 0, .5, .5, .1, p.band ?? 0x8a5a3c);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      F.box(Math.cos(a) * .44, 1.05, Math.sin(a) * .44, .34, .68, .06, i % 2 ? STEEL : 0x9a6a48, spin, 0, 0, -a + .85);
    }
    F.tube(0, 1.46, 0, .08, .56, .16, STEEL, spin);
  },
  // A walking-beam pump: crank, connecting rods, nodding beam and polished rod, all in step.
  pumpjack(F, p) {
    const speed = p.speed ?? 1.35, amp = .2, paint = p.paint ?? 0xb56a2c, dark = 0x4a3628;
    const pivot = [0, 3.5, 0], front = 2.7, back = 2.1, crank = [-back, 1.35, 0];
    F.box(0, .14, 0, 7.4, .28, 2.4, 0x7a6252); // plinth
    for (const side of [-1, 1]) {
      // A-frame legs under the saddle bearing
      for (const lean of [-1, 1]) F.box(lean * .55, 1.85, side * .55, .2, 3.35, .2, dark, undefined, 0, lean * .32);
      F.box(0, 1.8, side * .55, 1.15, .12, .12, dark);
      // crank bearing pedestals
      F.box(crank[0], .82, side * .72, .42, 1.1, .2, IRON);
    }
    const beam = F.motion(ROCK, { speed, amp, pivot, axis: [0, 0, 1] });
    F.box((front - back) / 2, 3.72, 0, front + back, .34, .34, paint, beam);
    F.box(0, 3.5, 0, .5, .3, 1.3, IRON);
    // horse head: a curved face at the working end
    for (let i = -3; i <= 3; i++) { const a = i * .17; F.box(front - .28 + Math.cos(a) * .42, 3.72 + Math.sin(a) * 1.45, 0, .34, .3, .5, paint, beam, 0, a); }
    F.box(-back, 3.72, 0, .5, .46, .6, dark, beam);
    const crankSpin = F.motion(SPIN, { speed, pivot: crank, axis: [0, 0, 1] });
    for (const side of [-1, 1]) {
      F.box(crank[0] + .22, crank[1], side * .9, 1.15, .3, .14, paint, crankSpin);
      F.box(crank[0] - .42, crank[1], side * .9, .55, .72, .2, dark, crankSpin); // counterweight
      // pitman arms: rise and fall with the beam tail
      F.box(-back, 2.55, side * .72, .12, 2.3, .12, STEEL, F.motion(SLIDE, { speed, phase: Math.PI, amp: back * amp, axis: [0, 1, 0] }));
    }
    F.tube(crank[0], crank[1], 0, .14, .14, 2.05, IRON, undefined, 8, Math.PI / 2);
    // polished rod down to the wellhead, following the horse head
    const stroke = F.motion(SLIDE, { speed, amp: front * amp, axis: [0, 1, 0] });
    F.box(front + .16, 2.55, 0, .07, 2.5, .07, STEEL, stroke);
    F.box(front + .16, 1.35, 0, .34, .14, .34, IRON, stroke);
    F.tube(front + .16, .65, 0, .2, .28, 1, 0x59665e);
    F.box(front + .16, 1.18, 0, .42, .12, .42, IRON);
    // motor housing with its running lamp, and the flow line
    F.box(-3.2, .68, 0, .9, .8, 1.1, 0x3f6b66);
    F.box(-3.2, 1.14, .3, .16, .12, .16, 0xffb45e, undefined, 2.4);
    F.tube(front + .9, .42, 0, .1, .1, 1.4, IRON, undefined, 7, 0, Math.PI / 2);
  },
};

// Mounts one site. `site`: { id, at, range, pieces: [{ type, at, yaw?, solid?, ... }] }; piece positions are relative to
// site.at. Returned boxes are in the parent's coordinates; the caller decides whether to register them.
// `lazy` builds nothing until a camera first comes within range, so it is only for sites without collision.
export function mountAmbient(site, { parent, lazy = false }) {
  const [sx, sy, sz] = site.at;
  for (const p of site.pieces) {
    if (!AMBIENT_PIECES[p.type]) throw new Error(`Unknown ambient piece: ${p.type}`);
    if (lazy && p.solid) throw new Error(`Lazy ambient site ${site.id} cannot have collision`);
  }
  const group = new THREE.LOD(); group.name = 'ambient ' + site.id; group.position.set(sx, sy, sz);
  group.addLevel(new THREE.Object3D(), site.range);
  let mesh = null, boxes = [], open = true;
  function build() {
    const B = builder();
    for (const p of site.pieces) {
      AMBIENT_PIECES[p.type](B.frame(p.at, p.yaw || 0), p);
      if (p.solid) B.solid([sx + p.at[0], sy + p.at[1], sz + p.at[2]], p.solid);
    }
    material ||= ambientMaterial(); users++;
    mesh = new THREE.Mesh(B.geometry(), material);
    mesh.name = group.name; mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.noShadow = true;
    mesh.onBeforeRender = () => { time.value = calm?.matches ? 0 : (G.time || 0) % 3600; };
    group.addLevel(mesh, 0);
    boxes = B.boxes;
  }
  if (lazy) {
    const here = new THREE.Vector3(), eye = new THREE.Vector3();
    group.update = camera => {
      if (!mesh && open && eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(here.setFromMatrixPosition(group.matrixWorld)) / camera.zoom < site.range) build();
      THREE.LOD.prototype.update.call(group, camera);
    };
  } else build();
  parent.add(group);
  return {
    group, get mesh() { return mesh; }, get boxes() { return boxes; },
    dispose() {
      if (!open) return;
      open = false; group.removeFromParent();
      if (!mesh) return;
      mesh.geometry.dispose();
      if (!--users) { material.dispose(); material = null; }
    },
  };
}
