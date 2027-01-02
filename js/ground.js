// Reusable, non-flying ground vehicles. Content registers per surface; the
// engine keeps the existing drive input and parked collision paths.
import { G, THREE, V3, clamp, damp } from './core.js';
import { zoneRoot, groundAt, pushOut, solid } from './world.js';
import { groundRecord, cleanParking, parkGround } from './vehicle-state.js';

const models = new Map();
const F = V3(0, 0, -1), UP = V3(0, 1, 0), dir = V3(), before = V3(), sample = V3();
const turn = new THREE.Quaternion(), previousRotation = new THREE.Quaternion();
const corners = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

export function registerGround(zone, id, entry) {
  if (!models.has(zone)) models.set(zone, new Map());
  const types = models.get(zone);
  if (types.has(id)) throw new Error(`Ground vehicle already registered: ${zone}/${id}`);
  const D = entry?.spec;
  const positive = x => Number.isFinite(x) && x > 0;
  if (!D || !['r', 'rest', 'cam', 'seatY', 'max', 'boost', 'boostTime', 'turn'].every(k => positive(D[k])) ||
      (D.half != null && !(Array.isArray(D.half) && D.half.length === 2 && D.half.every(positive))) ||
      D.space !== false || typeof entry.build !== 'function' || typeof entry.support !== 'function') {
    throw new Error(`Ground vehicle needs a valid non-flying spec, model and support: ${zone}/${id}`);
  }
  if (!entry.continuous && (!positive(D.bodyHeight) ||
      ![entry.maxRise, entry.maxDrop].every(n => Number.isFinite(n) && n >= 0))) {
    throw new Error(`Bounded ground vehicle needs height and rise/drop limits: ${zone}/${id}`);
  }
  types.set(id, entry);
}
export const groundFor = (zone, id) => models.get(zone)?.get(id);
export const groundTypes = zone => [...(models.get(zone)?.keys() || [])];

export function syncGround(v) {
  v.group.position.copy(v.pos); v.group.quaternion.copy(v.q);
}
export function setGroundBox(v) {
  const D = v.D, [width, length] = D.half || [D.r * .27, D.r * .7];
  dir.copy(F).applyQuaternion(v.q);
  const cx = Math.abs(dir.x), cz = Math.abs(dir.z);
  const w = width * cz + length * cx, l = width * cx + length * cz;
  const floor = v.pos.y - D.rest;
  v.box = { x0: v.pos.x - w, x1: v.pos.x + w, y0: floor,
    y1: D.bodyHeight == null ? v.pos.y + .5 : floor + D.bodyHeight,
    z0: v.pos.z - l, z1: v.pos.z + l };
}
export function makeGround(id, zone, pos, yaw) {
  const def = groundFor(zone, id);
  if (!def) throw new Error(`Unknown ground vehicle: ${zone}/${id}`);
  const D = def.spec, model = def.build(), group = model.group, hull = D.hull ?? 60;
  const v = { ...model, type: id, D, zone, ground: true, groundDef: def,
    pos: V3().copy(pos), q: new THREE.Quaternion().setFromAxisAngle(UP, yaw),
    group, inner: model.inner || group, owned: false, kept: true,
    hull, hullMax: hull, shield: 0, shieldMax: 0, missiles: 0,
    parked: true, vel: V3(), thr: 0, boost: 1, heat: 0, flames: [], bank: 0 };
  syncGround(v); setGroundBox(v); zoneRoot(zone).add(group); G.vehicles.push(v);
  return v;
}

// Validate a saved pose against the active world's actual support and clearance,
// not the fact that its coordinates happened to parse. An unreachable or blocked
// imported parking record is recovered at the content's established parking bay.
export function validGroundParking(def, zone, pose, exclude = null) {
  const p = cleanParking(pose);
  if (!def || !p || G.zone !== zone) return false;
  const [x, y, z] = p.pos, D = def.spec, bottom = y - D.rest;
  const [w, l] = D.half || [D.r * .27, D.r * .7], c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  const floor = def.support(x, z, y + 1.4);
  if (!Number.isFinite(floor) || Math.abs(floor - bottom) >= 1.4) return false;
  for (const [sx, sz] of corners) {
    const h = def.support(x + sx * w * c + sz * l * s, z - sx * w * s + sz * l * c, y + 1.4);
    if (!Number.isFinite(h) || h - floor > (def.maxRise ?? Infinity) || floor - h > (def.maxDrop ?? Infinity)) return false;
  }
  const dx = Math.abs(c) * w + Math.abs(s) * l, dz = Math.abs(s) * w + Math.abs(c) * l;
  const body = D.parkHeight ?? D.bodyHeight ?? D.rest + .5;
  return !solid(x, floor + body / 2, z, Math.max(dx, dz), body / 2)
    .some(o => o !== exclude && !o.foot && o.y1 > floor + .08 && o.y0 < floor + body &&
      o.x1 > x - dx && o.x0 < x + dx && o.z1 > z - dz && o.z0 < z + dz);
}
export function makeOwnedGround(id, zone, owner, home) {
  if (groundRecord(G.flags, owner.planet, owner.id)?.type !== id) return null;
  const existing = G.vehicles.find(v => v.groundOwner?.planet === owner.planet && v.groundOwner?.id === owner.id);
  if (existing) return existing.zone === zone && existing.type === id ? existing : null;
  const def = groundFor(zone, id), record = groundRecord(G.flags, owner.planet, owner.id), saved = record.park;
  const valid = validGroundParking(def, zone, saved);
  const pose = valid ? cleanParking(saved) : validGroundParking(def,zone,home) ? cleanParking(home) : null;
  if (saved && !valid) delete record.park;
  if (!pose || !def) return null;
  const v = makeGround(id, zone, V3(...pose.pos), pose.yaw);
  v.groundOwner = { ...owner };
  return v;
}
export function recordGroundParking(v) {
  if (!v?.groundOwner || !v.parked) return false;
  const pose = { pos: v.pos.toArray(), yaw: new THREE.Euler().setFromQuaternion(v.q, 'YXZ').y };
  if (!validGroundParking(v.groundDef, v.zone, pose, v.box)) return false;
  return parkGround(G.flags, v.groundOwner.planet, v.groundOwner.id, pose);
}
export function recallOwnedGround(v, home) {
  if (!v?.groundOwner || groundRecord(G.flags, v.groundOwner.planet, v.groundOwner.id)?.type !== v.type || !v.parked || G.veh === v || !validGroundParking(v.groundDef, v.zone, home, v.box)) return false;
  const pose = cleanParking(home);
  v.pos.set(...pose.pos); v.q.setFromAxisAngle(UP, pose.yaw); v.vel.set(0, 0, 0); v.thr = v.wy = 0;
  syncGround(v); setGroundBox(v);
  return recordGroundParking(v);
}

// Every registered type supplies terrain support. Check the centre and footprint;
// optional height tolerances are relative to the previous accepted surface.
function supported(v, floor) {
  const { support, continuous = false, maxRise = Infinity, maxDrop = Infinity } = v.groundDef;
  const [w, l] = v.D.half || [v.D.r * .27, v.D.r * .7];
  const valid = (x, z) => {
    const h = support(x, z, v.pos.y + 1.4);
    return Number.isFinite(h) && h - floor <= maxRise && floor - h <= maxDrop;
  };
  if (!valid(v.pos.x, v.pos.z)) return false;
  // A continuous terrain with its own fence does not have unsupported deck edges.
  if (continuous) return true;
  for (const [sx, sz] of corners) {
    sample.set(sx * w, 0, sz * l).applyQuaternion(v.q).add(v.pos);
    if (!valid(sample.x, sample.z)) return false;
  }
  return true;
}

export function driveGround(v, dt, { steer = 0, throttle = 0, boost = false } = {}) {
  const D = v.D, steerIn = clamp(steer, -1, 1), throttleIn = clamp(throttle, -1, 1);
  const boosting = boost && v.boost > 0;
  if (boosting) v.boost = Math.max(0, v.boost - dt / D.boostTime);
  else v.boost = Math.min(1, v.boost + dt / 6);
  before.copy(v.pos); previousRotation.copy(v.q);
  dir.copy(F).applyQuaternion(v.q);
  const fwdSpeed = v.vel.dot(dir);
  const targetSpeed = throttleIn * (boosting && throttleIn > 0 ? D.boost : D.max);
  const speedFactor = clamp(Math.abs(fwdSpeed) / 5, .2, 1);
  // Legacy rovers are tuned around accel 6.5. Only pickup uses the model's
  // published rating; release, braking and direction reversal keep their
  // established response. Old registrations lacking a rating are unchanged.
  const accelerating = Math.abs(targetSpeed) > Math.abs(v.thr) &&
    (v.thr === 0 || Math.sign(targetSpeed) === Math.sign(v.thr));
  const pickup = Number.isFinite(D.accel) && D.accel > 0 ? D.accel / 6.5 : 1;
  v.thr = damp(v.thr, targetSpeed, 3.2 * (accelerating ? pickup : 1), dt);
  v.wy = damp(v.wy || 0, -steerIn * D.turn * speedFactor * (fwdSpeed < -.3 ? -1 : 1), 7, dt);
  v.q.multiply(turn.setFromAxisAngle(UP, v.wy * dt)); v.q.normalize();
  dir.copy(F).applyQuaternion(v.q); v.vel.copy(dir).multiplyScalar(v.thr);
  v.pos.addScaledVector(v.vel, dt);
  const bonk = pushOut(v.pos, D.r * .5, {ground:true,groundFloor:before.y-D.rest,maxRise:Math.min(v.groundDef.maxRise??.55,.85)});
  if (bonk) { const into = -v.vel.dot(bonk.n); if (into > 0) { v.vel.addScaledVector(bonk.n, into * 1.1); v.thr *= .5; } }
  const floor = before.y - D.rest, g = groundAt(v.pos.x, v.pos.y + 1.4, v.pos.z);
  const { maxRise = Infinity, maxDrop = Infinity } = v.groundDef;
  if (!Number.isFinite(g) || g - floor > maxRise || floor - g > maxDrop || !supported(v, floor)) {
    v.pos.copy(before); v.q.copy(previousRotation); v.vel.set(0, 0, 0); v.thr = v.wy = 0;
    syncGround(v); setGroundBox(v);
    return 0;
  }
  v.pos.y = g + D.rest;
  // New bounded-deck models can declare their full vertical clearance. This
  // supplements the legacy spherical contact with a conservative footprint test.
  if (D.bodyHeight != null) {
    setGroundBox(v);
    const b = v.box, radius = Math.max(b.x1 - v.pos.x, b.z1 - v.pos.z);
    const blocked = solid(v.pos.x, (b.y0 + b.y1) / 2, v.pos.z, radius, D.bodyHeight / 2)
      .some(o => !o.foot && o.y1 > b.y0 + .05 && o.y0 < b.y1 &&
        o.x1 > b.x0 && o.x0 < b.x1 && o.z1 > b.z0 && o.z0 < b.z1);
    if (blocked) {
      v.pos.copy(before); v.q.copy(previousRotation); v.vel.set(0, 0, 0); v.thr = v.wy = 0;
      syncGround(v); setGroundBox(v); return 0;
    }
  }
  v.bank = damp(v.bank, clamp(-steerIn * .3, -1, 1), 5, dt);
  v.inner.rotation.set(0, 0, v.bank);
  syncGround(v); setGroundBox(v);
  v.groundDef.animate?.(v, fwdSpeed, dt);
  return fwdSpeed;
}
