// Halden arrival-pad speeder service: pure layout and timetable, no engine imports.
// Coordinates are metres local to the Halden district centre, deck at y 0. The east pad spans x 120..152,
// z -16..16 (the pilot's ship stands in its middle), so both curbs sit in open air just off its sides:
// the taxi and freight berths to the north, the sales line to the south. Models index ships.js carSpec().
export const PASSENGER_PERIOD = 40;

// Sales line: existing garage models, nose toward the pad.
export const YARD = Object.freeze([
  Object.freeze({ model: 0, x: 126, z: 20.6, colour: 0x2b6e73 }),
  Object.freeze({ model: 1, x: 133.5, z: 21.2, colour: 0xd9a441 }),
  Object.freeze({ model: 4, x: 141, z: 20.6, colour: 0xc4562a }),
]);
export const YARD_COUNTER = Object.freeze([133.5, 0, 14.6]);
// Passenger service uses the existing approved district spawns; no road, entrance
// or district layout is owned here. A fare goes through commerce.spend.
export const TAXI_STOPS = Object.freeze([
  Object.freeze({ id: 'anchorage', fare: 20 }),
  Object.freeze({ id: 'glass', fare: 24 }),
  Object.freeze({ id: 'collegium', fare: 28 }),
  Object.freeze({ id: 'canopy', fare: 32 }),
]);

// A visit: fly in high, settle, wait at the curb, lift, fly out. Times are seconds inside `period`.
export const VISITS = Object.freeze([
  Object.freeze({ id: 'taxi', model: 0, colour: 0xe8dcc0, period: PASSENGER_PERIOD, offset: 3, dock: [130, -18.8], from: [196, 17, -72], to: [208, 24, -50], land: 8, lift: 25, gone: 33, yaw: Math.PI / 2 }),
  Object.freeze({ id: 'freight', model: 3, colour: 0x9aa4ae, period: 56, offset: 20, dock: [131, -34], from: [214, 26, -108], to: [220, 20, -52], land: 11, lift: 36, gone: 47, yaw: Math.PI / 2 }),
]);
// Interactions stand on the pedestrian side of the approved berth openings,
// never at the hovercraft's off-deck center.
export const TAXI_CURB = Object.freeze([124, 0, -14]);
export const FREIGHT_CURB = Object.freeze([118.5, 0, -28]);

// Who steps off and who gets on: a polyline on the deck walked between two times of the taxi's visit.
export const PASSENGERS = Object.freeze([
  Object.freeze({ id: 'arriving', t0: 10, t1: 24, path: [[130, -17.4], [127, -14], [118, -14], [116.6, -18], [116.6, -34]], look: Object.freeze({ co: 0x2f6a70, lg: 0x3a3430, sk: 0xb98263, h: 1 }) }),
  Object.freeze({ id: 'departing', t0: 4, t1: 23, path: [[116.6, 26], [116.6, -10], [127, -14], [130, -17.4]], look: Object.freeze({ co: 0x8a4a32, lg: 0x2a2d36, sk: 0x8a5c43, h: .97 }) }),
]);

const smooth = u => u * u * (3 - 2 * u);
const wrap = (t, n) => ((t % n) + n) % n;

// Where one visiting speeder is at clock time `clock`. `lift` is height above its resting hover.
export function visitPose(visit, clock, out = {}) {
  const t = wrap(clock + visit.offset, visit.period), [dx, dz] = visit.dock;
  out.t = t; out.visible = t < visit.gone; out.docked = false; out.thrust = .15; out.yaw = visit.yaw;
  let x = dx, y = 0, z = dz;
  if (t < visit.land) {
    const u = t / visit.land, e = 1 - (1 - u) * (1 - u), [fx, fy, fz] = visit.from;
    x = fx + (dx - fx) * e; z = fz + (dz - fz) * e; y = fy * (1 - smooth(u));
    out.thrust = 1 - .75 * u;
    // Nose along the approach, turning to lie along the curb for the last third.
    const heading = Math.atan2(-(dx - fx), -(dz - fz));
    out.yaw = turnToward(heading, visit.yaw, smooth(Math.max(0, (u - .65) / .35)));
  } else if (t < visit.lift) out.docked = true;
  else if (t < visit.gone) {
    const u = (t - visit.lift) / (visit.gone - visit.lift), [tx, ty, tz] = visit.to, run = u * u;
    x = dx + (tx - dx) * run; z = dz + (tz - dz) * run; y = ty * smooth(u);
    out.thrust = .45 + .55 * u;
    out.yaw = turnToward(visit.yaw, Math.atan2(-(tx - dx), -(tz - dz)), smooth(Math.min(1, u * 2.2)));
  }
  out.x = x; out.y = y; out.z = z;
  return out;
}
function turnToward(a, b, u) { return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u; }

// Where a passenger is, or visible:false outside their walk. `phase` is distance walked, for the gait.
export function passengerPose(person, clock, out = {}) {
  const taxi = VISITS[0], t = wrap(clock + taxi.offset, taxi.period);
  out.visible = t >= person.t0 && t < person.t1;
  if (!out.visible) return out;
  const p = person.path;
  let total = 0; for (let i = 1; i < p.length; i++) total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  let left = out.phase = total * (t - person.t0) / (person.t1 - person.t0);
  for (let i = 1; i < p.length; i++) {
    const dx = p[i][0] - p[i - 1][0], dz = p[i][1] - p[i - 1][1], d = Math.hypot(dx, dz);
    if (left <= d || i === p.length - 1) {
      const u = Math.min(1, left / d);
      out.x = p[i - 1][0] + dx * u; out.z = p[i - 1][1] + dz * u; out.yaw = Math.atan2(dx, dz);
      // Only past the side of the pad, off the deck, are they stepping up into or down out of the cab.
      out.y = out.x > 120 ? Math.max(0, -16 - out.z) * .35 : 0;
      return out;
    }
    left -= d;
  }
  return out;
}
