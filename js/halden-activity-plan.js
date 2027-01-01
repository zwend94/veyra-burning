// Halden Terrace civilian simulation & transportation plan: pure data and math, no Three.js/DOM imports.
// Coordinates are world-space metres on Halden's deck (center 160, 0, 160; deck 40..280, y=0).

export const HALDEN_BOULEVARD = Object.freeze({
  id: 'boulevard',
  speed: 9.5,
  pts: Object.freeze([[87, 87], [233, 87], [233, 233], [87, 233]]),
});

export const HALDEN_FREIGHT_LOOP = Object.freeze({
  id: 'freight',
  speed: 7.0,
  pts: Object.freeze([[185, 87], [185, 233], [233, 233], [233, 87]]),
  stops: Object.freeze([
    Object.freeze({ x: 233, z: 160, label: 'East Arrival Gate' }),
    Object.freeze({ x: 185, z: 87, label: 'North Market Bay' }),
  ]),
  dwell: 6.0,
});

export const HALDEN_SPEEDERS = Object.freeze([
  Object.freeze({ id: 'hs-0', loop: 'boulevard', model: 0, frac: 0.00, color: 0xc9873f }),
  Object.freeze({ id: 'hs-1', loop: 'boulevard', model: 0, frac: 0.25, color: 0x3f6a68 }),
  Object.freeze({ id: 'hs-2', loop: 'boulevard', model: 0, frac: 0.50, color: 0xa4573a }),
  Object.freeze({ id: 'hs-3', loop: 'boulevard', model: 0, frac: 0.75, color: 0xd9a441 }),
  Object.freeze({ id: 'hf-0', loop: 'freight', model: 3, frac: 0.15, color: 0x8a7668, freight: true }),
]);

export function loopLength(pts) {
  let L = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    L += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return L;
}

export function loopPose(pts, s, out = {}) {
  const L = loopLength(pts);
  let d = ((s % L) + L) % L;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= len || i === pts.length - 1) {
      const k = len > 0 ? d / len : 0;
      out.x = a[0] + (b[0] - a[0]) * k;
      out.z = a[1] + (b[1] - a[1]) * k;
      out.dx = len > 0 ? (b[0] - a[0]) / len : 0;
      out.dz = len > 0 ? (b[1] - a[1]) / len : 1;
      return out;
    }
    d -= len;
  }
  return out;
}

export function inWay(pose, tx, tz, dist = 10, wide = 2.4) {
  const rx = tx - pose.x, rz = tz - pose.z;
  const ahead = rx * pose.dx + rz * pose.dz;
  if (ahead <= 0 || ahead > dist) return false;
  const side = Math.abs(rx * pose.dz - rz * pose.dx);
  return side < wide;
}

// Public transit stops in Halden (all verified collision-clear of boxes, doors, and pads).
export const HALDEN_TRANSIT_STOPS = Object.freeze([
  Object.freeze({ id: 'halden-east-gate', name: 'East Arrival Gate', at: [268, 0, 144], yaw: Math.PI, blurb: 'Pad gate, speeder stand & freight curb' }),
  Object.freeze({ id: 'halden-compass', name: 'Broken Compass & Market', at: [135, 0, 118], yaw: Math.PI / 2, blurb: 'Central cantina, job board & stalls' }),
  Object.freeze({ id: 'halden-concord-gate', name: 'Concord Road North Gate', at: [92, 0, 60], yaw: 0, blurb: 'North boulevard link to Dominion Quarter' }),
  Object.freeze({ id: 'halden-west-clinic', name: 'Sable Clinic & West Gate', at: [87, 0, 160], yaw: -Math.PI / 2, blurb: 'West medical street & residential blocks' }),
]);

// Connected city district arrivals over the approved surface network / Concord Road.
export const HALDEN_CITY_LINKS = Object.freeze([
  Object.freeze({ id: 'legation', name: 'Legation Terraces (Dominion Quarter)', at: [-1376, 180, -985], fare: 12, blurb: 'Via Concord Road' }),
  Object.freeze({ id: 'anchorage', name: 'The Anchorage (Spaceport)', at: [-1110, 30, -1018], fare: 12, blurb: 'Via surface network' }),
  Object.freeze({ id: 'glass', name: 'Glass Market', at: [-996, 60, -1440], fare: 12, blurb: 'Via surface network' }),
]);

export function transitFare(dest, freeHalden) {
  if (dest.fare) return freeHalden ? Math.ceil(dest.fare / 2) : dest.fare;
  return freeHalden ? 0 : 4;
}

export function transitDestinations(fromId, freeHalden) {
  const local = HALDEN_TRANSIT_STOPS.filter(s => s.id !== fromId).map(s => ({
    ...s, local: true, cost: transitFare(s, freeHalden),
  }));
  const links = HALDEN_CITY_LINKS.map(s => ({
    ...s, local: false, cost: transitFare(s, freeHalden),
  }));
  return [...local, ...links];
}

// Occupational NPCs: freight porters, maintenance technicians, security patrols.
export const HALDEN_WORK_ROSTER = Object.freeze([
  Object.freeze({ id: 'porter-east', name: 'Tovik Marr', job: 'freight porter', duty: 'freight', at: [240, 0, 152], yaw: -Math.PI / 2, coat: 0xc9873f, seed: 6101 }),
  Object.freeze({ id: 'porter-north', name: 'Sera Dain', job: 'market carrier', duty: 'freight', at: [180, 0, 92], yaw: Math.PI, coat: 0x8a5a3c, seed: 6102 }),
  Object.freeze({ id: 'maint-concord', name: 'Jorin Kelt', job: 'gate technician', duty: 'maintain', at: [82, 0, 58], yaw: Math.PI / 2, coat: 0x3f6a68, seed: 6103 }),
  Object.freeze({ id: 'maint-sw', name: 'Pell Vane', job: 'conduit fitter', duty: 'maintain', at: [92, 0, 228], yaw: 0, coat: 0x6a4a3c, seed: 6104 }),
  Object.freeze({ id: 'patrol-east', name: 'Veyra Watch', job: 'security patrol', duty: 'patrol', from: [242, 0, 135], to: [242, 0, 185], speed: 1.05, rest: 3.2, coat: 0x2c2b38, freeCoat: 0xb8552f, seed: 6105 }),
  Object.freeze({ id: 'patrol-north', name: 'Gate Patrol', job: 'security patrol', duty: 'patrol', from: [87, 0, 68], to: [87, 0, 112], speed: 1.05, rest: 3.2, coat: 0x2c2b38, freeCoat: 0x3f6a68, seed: 6106 }),
]);

// Occupational hinge poses written into crowd.js posture(pose[0..9]).
export function dutyPose(kind, t, stride, pose) {
  if (kind === 'maintain') {
    const work = t % 4.6 < 3.1 ? Math.sin(t * 5.0) : 0;
    pose[0] = -0.22; pose[1] = 0.38; pose[2] = 0.10; pose[3] = 0.16;
    pose[4] = -0.90; pose[5] = -0.40;
    pose[6] = -0.82 + work * 0.22; pose[7] = -0.78 - work * 0.35;
    pose[8] = 0.36; pose[9] = t % 4.6 < 3.1 ? 0 : 0.25 * Math.sin(t * 2.1);
  } else if (kind === 'freight') {
    const p = ((t % 6.0) + 6.0) % 6.0 / 6.0;
    const bend = p < 0.25 ? p / 0.25 : p < 0.45 ? 1 - (p - 0.25) / 0.2 : p > 0.7 && p < 0.9 ? (p - 0.7) / 0.2 : 0;
    const hold = p >= 0.25 && p < 0.75 ? 0.5 : 0;
    pose[0] = pose[2] = -0.28 * bend; pose[1] = pose[3] = 0.48 * bend;
    pose[4] = pose[6] = -0.2 - Math.max(bend, hold) * 0.7;
    pose[5] = pose[7] = hold ? -0.95 : -0.25 - bend * 0.2;
    pose[8] = 0.05 + 0.48 * bend; pose[9] = 0;
  } else if (kind === 'patrol') {
    const moving = stride !== null;
    const swing = moving ? Math.sin(stride) : 0, lift = moving ? Math.cos(stride) : 0;
    pose[0] = -0.42 * swing; pose[1] = 0.05 + 0.58 * Math.max(0, lift);
    pose[2] = 0.42 * swing; pose[3] = 0.05 + 0.58 * Math.max(0, -lift);
    pose[4] = 0.35 * swing; pose[5] = -0.22;
    pose[6] = -0.32 * swing; pose[7] = -0.45;
    pose[8] = 0.03; pose[9] = moving ? 0 : 0.5 * Math.sin(t * 0.9);
  }
  return pose;
}

export function haldenDutyLine(worker, flags = {}, { rain = 0, night = 0 } = {}, heat = 0) {
  const free = ((flags.posts?.halden | 0) & 7) === 7;
  if (worker.duty === 'patrol') {
    if (heat >= 1) return free ? 'Keep your head down until the watch settles. Even a free port keeps order.' : 'You are flagged on the net. Move along before I call a squad.';
    if (free) return rain > 0.3 ? 'Rain keeps the streets slick, but the port watch is our own now. Walk safe.' : 'All three Dominion posts are down. We keep the lanes clear for Halden’s own traffic.';
    if ((flags.posts?.halden | 0) > 0) return 'One of the relays is out. Stay on the lit streets and keep your transit pass ready.';
    return night > 0.5 ? 'Late shift on the Terrace. Curfew skips the pad crews, not loiterers.' : 'Standard Dominion check. Keep clear of the speeder lanes and move along.';
  }
  if (worker.duty === 'freight') {
    if (free) return 'Without the garrison tariffs, the haulers are running double loads between the east pad and the market.';
    if (flags.ibbForm) return 'Ibb’s drivers used to run half these crates. Now we log every pallet twice for the clerks.';
    return rain > 0.3 ? 'Tarps over the saltroot, dry seals on the cells. Rain slows the lift, not the manifest.' : 'East pad to the market stalls and back. A freight hauler clears the curb every few minutes.';
  }
  if (worker.duty === 'maintain') {
    if (free) return 'First thing we did after the barracks fell was re-wire the Concord gate lamps to amber.';
    return night > 0.5 ? 'Night crew checks the deck joints and transit beacons while traffic thins out.' : 'Keeping the Concord Road seam and street beacons level. Halden’s deck carries a lot of weight.';
  }
  return 'Keep moving through the Terrace.';
}
