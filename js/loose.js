// Loose things in the city that the Hush lifts and throws: crates and lumps of wreckage, placed beside walk nodes with their own rng.
// powers.js calls tryLift, throwHeld and dropHeld; a thrown one shatters and is back at its spot later.
import { THREE, G, V3, Kit, mats, rng, clamp, damp } from './core.js';
import { roots, solid, raycast, lineClear, groundAt } from './world.js';
import { P } from './player.js';
import { hostile, fling, breakGuard } from './combat.js';
import { personOnRay } from './crowd.js';
import { debris, sparks } from './fx.js';
import { swinging } from './melee.js';
import { reachable } from './finds.js';
import { audio } from './audio.js';
import { stat } from './rpg.js';

const COUNT = 6, SPACING = 14, HALF = .35, RANGE = 14, CONE = Math.cos(Math.PI / 6), SPEED = 38, LIGHT = 5, HEAVY = 18, BACK = 60, AWAY = 30, SHOW = 180;
const items = [], meshes = [], a = V3(), b = V3(), c = V3(), d = V3(), m = new THREE.Matrix4(), one = V3(1, 1, 1);
let held = null, built = false;
G.holding = false;

function shapes() {
  const crate = new Kit().box(0, 0, 0, .66, .66, .66, 0x7d7560);
  for (const k of [-1, 1]) crate.box(0, k * .31, 0, .7, .08, .7, 0x34383c).box(k * .31, 0, k * .31, .09, .7, .09, 0x34383c).box(k * .31, 0, -k * .31, .09, .7, .09, 0x34383c);
  const wreck = new Kit()
    .box(0, -.14, 0, .7, .24, .46, 0x4a4f57, { ry: .4, rz: .12 }).box(.1, .08, -.06, .4, .26, .36, 0x6a3f2c, { rx: .5, ry: -.3 })
    .box(-.18, .1, .12, .12, .5, .1, 0x8a8f96, { rz: .9, rx: .3 }).box(.2, .02, .2, .46, .05, .28, 0x2e3238, { rx: -.6, rz: -.4 });
  return [crate.litGeo(), wreck.litGeo()];
}

export function initLoose() {
  if (built) return; built = true;
  G.places.forEach((pl, i) => {
    if (pl.zone !== 'city' || pl.under || !pl.nodes?.length) return;
    const r = rng(9103 + i * 137), nodes = reachable(pl), mine = [];
    for (let t = 0; t < 600 && mine.length < COUNT; t++) {
      const n = nodes[Math.floor(r() * nodes.length)], an = r() * 6.283, off = 1.5 + r(), x = n[0] + Math.sin(an) * off, z = n[2] + Math.cos(an) * off, y = groundAt(x, n[1] + .5, z);
      if (Math.abs(y - n[1]) > .25 || solid(x, y + .5, z, .5, .4).length || !lineClear(a.set(n[0], n[1] + .6, n[2]), b.set(x, y + .4, z))) continue;
      if (mine.some(k => Math.hypot(k.home.x - x, k.home.z - z) < SPACING) || pl.pads?.some(p => Math.hypot(p.x - x, p.z - z) < 8) || pl.npcs?.some(p => Math.hypot(p.x - x, p.z - z) < 1.5)) continue;
      const it = { id: `loose${i}_${mine.length}`, shape: mine.length % 2, home: V3(x, y + HALF, z), pos: V3(x, y + HALF, z), v: V3(), rot: new THREE.Euler(0, r() * 6.283, 0), q: new THREE.Quaternion(), state: 'home', soft: false, t: 0 };
      mine.push(it);
    }
    items.push(...mine);
  });
  for (const geo of shapes()) {
    const mesh = new THREE.InstancedMesh(geo, mats.lit, Math.max(1, items.filter(it => it.shape === meshes.length).length));
    mesh.receiveShadow = true; mesh.count = 0; mesh.visible = false; roots.city.add(mesh); meshes.push(mesh);
  }
}

const torso = out => out.copy(P.pos).setY(P.pos.y + .4);
// Where a lifted thing hovers: 1.6 m up, 1.2 m to the right front, drawn in if a wall is there
function holdPoint(out) {
  const s = Math.sin(P.camYaw), k = Math.cos(P.camYaw), r = 1.2 * Math.SQRT1_2;
  out.set(P.body.p.x + (k - s) * r, P.body.p.y + 1.6, P.body.p.z + (-s - k) * r);
  torso(c); d.subVectors(out, c); const L = d.length(), wall = raycast(c, d.normalize(), L + HALF);
  return wall < L + HALF ? out.copy(c).addScaledVector(d, Math.max(0, wall - HALF)) : out;
}

// Lifts the nearest thing ahead that lies closer to the aim line than min (a cosine).
// null: nothing to lift. false: pay() refused. true: it is on its way up.
export function tryLift(min = CONE, pay) {
  if (held || G.zone !== 'city' || G.mode !== 'foot' || !P.alive) return null;
  const fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw); let best = null, bd = RANGE;
  for (const it of items) {
    if (it.state !== 'home') continue;
    const dx = it.pos.x - P.pos.x, dz = it.pos.z - P.pos.z, dist = Math.hypot(dx, dz);
    if (dist > bd || Math.abs(it.pos.y - P.pos.y) > 4 || dx * fx + dz * fz < dist * min || !lineClear(torso(a), it.pos)) continue;
    best = it; bd = dist;
  }
  if (!best) return null; if (pay && !pay()) return false;
  held = best; held.state = 'held'; G.holding = true; return true;
}

// Toward what the crosshair is on: the first wall or enemy along the camera ray, starting level with the hero
function aim(from) {
  const o = G.cam.position, dir = G.cam.getWorldDirection(b), start = a.copy(o).addScaledVector(dir, Math.max(0, torso(c).sub(o).dot(dir)));
  const L = Math.min(40, raycast(start, dir, 40)); let foe = null, best = L + 1;
  for (const e of G.ents) { // a little help: a foe within a metre, or four degrees, of the line is what was meant, and is led
    if (e.kind !== 'troop' || !e.alive || !hostile(e, P)) continue;
    const t = c.subVectors(e.pos, start).dot(dir);
    if (t > 0 && t < best && c.copy(start).addScaledVector(dir, t).distanceTo(e.pos) < .9 + t * .07 && lineClear(from, e.pos)) { best = t; foe = e; }
  }
  if (foe) { const T = foe.pos.distanceTo(from) / SPEED; c.copy(foe.pos); if (foe.vel) c.addScaledVector(foe.vel, T); c.y = foe.pos.y + LIGHT * T * T / 2; return c.sub(from).normalize(); }
  return start.addScaledVector(dir, Math.max(L, 3)).sub(from).normalize();
}

export function throwHeld(dir) {
  const it = held; if (!it) return false;
  if (!lineClear(torso(a), it.pos)) it.pos.copy(a);
  it.v.copy(dir || aim(it.pos)).multiplyScalar(SPEED); it.state = 'air'; it.soft = false; it.t = 0; held = null; G.holding = false;
  return true;
}
export function dropHeld() {
  const it = held; if (!it) return false;
  it.v.set(0, 0, 0); it.state = 'air'; it.soft = true; it.t = 0; held = null; G.holding = false;
  return true;
}

function goHome(it) { it.pos.copy(it.home); it.v.set(0, 0, 0); it.rot.x = it.rot.z = 0; it.state = 'home'; }
function shatter(it) {
  it.state = 'gone'; it.t = BACK;
  debris(it.pos, 9, 8, .18, 1.1); sparks(it.pos, 16, 0xffd9a0, 10, .2, .45); audio.sfx('land', { vol: .9, pitch: .7 }); audio.sfx('hit', { vol: .6 });
}
function strike(e, dir) {
  if (e.guard > 0) breakGuard(e);
  e.hit(stat('throwDmg', 45), P, dir);
  if (e.type === 'wisp') { if (e.alive) { e.fl.set(dir.x * 9, 2, dir.z * 9); e.stag = 1; } }
  else fling(e, dir.x * 8, 4, dir.z * 8, .9, 4, 0);
}
// One frame of flight: the first enemy, bystander or wall on the way stops it
function fly(it, dt) {
  it.v.y -= (it.soft ? HEAVY : LIGHT) * dt; it.t += dt;
  if (it.soft) {
    const floor = groundAt(it.pos.x, it.pos.y - HALF + .1, it.pos.z) + HALF;
    it.pos.y = Math.max(floor, it.pos.y + it.v.y * dt);
    if (it.pos.y <= floor) { it.v.set(0, 0, 0); it.rot.x = it.rot.z = 0; it.state = 'home'; }
    else if (it.pos.y < it.home.y - 60) { it.state = 'gone'; it.t = BACK; }
    return;
  }
  const L = it.v.length() * dt, dir = d.copy(it.v).normalize();
  let at = raycast(it.pos, dir, L + HALF) - HALF, foe = null, soul = null;
  for (const e of G.ents) {
    if (e.kind !== 'troop' || !e.alive || !hostile(e, P)) continue;
    const t = clamp(a.subVectors(e.pos, it.pos).dot(dir), 0, L); a.copy(it.pos).addScaledVector(dir, t);
    if (t < at && Math.hypot(a.x - e.pos.x, a.z - e.pos.z) < .8 && Math.abs(a.y - e.pos.y) < 1.2) { at = t; foe = e; }
  }
  const q = personOnRay(it.pos, dir, L, HALF);
  if (q && q.t < at) { at = q.t; foe = null; soul = q.q; }
  if (at > L) { it.pos.addScaledVector(it.v, dt); if (it.t > 4 || it.pos.y < it.home.y - 60) shatter(it); return; }
  it.pos.addScaledVector(dir, Math.max(0, at));
  const push = b.copy(dir); shatter(it);
  if (foe) strike(foe, push); else if (soul) soul.hit(stat('throwDmg', 45), P);
}

export function updateLoose(dt) {
  if (!built) return;
  const city = G.zone === 'city';
  // no hands for it: dead, aboard, gone elsewhere, swinging the blade, or moved away in one jump
  if (held && (!P.alive || G.mode !== 'foot' || !city || swinging() || held.pos.distanceTo(P.pos) > 8)) dropHeld();
  const n = [0, 0];
  for (const it of items) {
    if (!city && (it.state === 'air' || it.state === 'held')) goHome(it);
    if (it.state === 'held') {
      holdPoint(a).y += Math.sin(G.time * 3) * .06;
      it.pos.set(damp(it.pos.x, a.x, 12, dt), damp(it.pos.y, a.y, 12, dt), damp(it.pos.z, a.z, 12, dt)); it.rot.x += dt * .7; it.rot.y += dt * 1.1;
    } else if (it.state === 'air') { if (!it.soft) { it.rot.x += dt * 11; it.rot.z += dt * 7; } fly(it, dt); }
    else if (it.state === 'gone') { it.t = Math.max(0, it.t - dt); if (!it.t && city && P.pos.distanceTo(it.home) > AWAY) goHome(it); }
    if (it.state !== 'gone' && city && P.pos.distanceToSquared(it.pos) < SHOW * SHOW) meshes[it.shape].setMatrixAt(n[it.shape]++, m.compose(it.pos, it.q.setFromEuler(it.rot), one));
  }
  // Packed slots are the actual nearby props. Refresh their conservative
  // bounds after all current transforms so normal frustum checks can skip
  // off-camera meshes without touching collision, state or visible detail.
  meshes.forEach((mesh, i) => {
    mesh.count = n[i]; mesh.visible = n[i] > 0;
    if (n[i]) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
  });
}

// Read-only view for tests
export const loose = () => items.map(it => ({ id: it.id, x: it.pos.x, y: it.pos.y, z: it.pos.z, state: it.state }));
