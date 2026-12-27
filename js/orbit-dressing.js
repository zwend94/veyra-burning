// Library station modules and working craft as orbital scenery. One helper for
// every orbit: a new planet's orbit passes its own rows. Models load when the
// orbit loads and are released when it unloads.
import { zoneRoot } from './world.js';
import { placeAssets } from './asset-places.js';

const p = (id, [x, y, z], turn = 0, more) => Object.freeze({ id, at: [x, z], y, turn, range: 2600, ...more });
const box = (x0, y0, z0, x1, y1, z1) => [x0, y0, z0, x1, y1, z1];
// A working waystation from the station kit: hub, four ring quarters, two
// docking arms and a hangar bay slung underneath.
export function waystation([x, y, z]) {
  const hub = [box(-11.4, -16, -11.4, 11.4, 21.5, 11.4)], quarter = [box(-12, -4, 30, 12, 4, 44)];
  return [
    p('station-hub', [x, y, z], 0, { boxes: hub }),
    ...[0, 1, 2, 3].map(turn => p('station-ring', [x, y, z], turn, { boxes: quarter })),
    p('docking-arm', [x, y, z + 44], 0, { boxes: [box(-3.2, -5.6, 0, 3.2, 2.9, 29.5)] }),
    p('docking-arm', [x, y, z - 44], 2, { boxes: [box(-3.2, -5.6, 0, 3.2, 2.9, 29.5)] }),
    p('hangar-bay', [x, y - 30, z], 2, { boxes: [box(-12.6, 0, -10.6, 12.6, 1, 10)] }),
    p('cargo-tug', [x + 9, y - 3, z + 92], 0),
    p('relief-shuttle', [x - 12, y, z - 90], 2),
  ];
}
export const VEYRA_ORBIT_PLACES = Object.freeze([
  ...waystation([1150, 420, -650]),
  p('cargo-tug', [60, 250, -1290], 1),
  p('cargo-tug', [740, 330, -1300], 3),
  p('relief-shuttle', [-2830, 430, -2040], 2),
  p('relief-shuttle', [-3180, 410, -2090], 2),
  p('docking-arm', [1990, 660, 5820], 1),
  p('cargo-tug', [2040, 650, 5840], 1),
]);
export function orbitDressing(zone, rows, options) {
  let placed = null;
  return {
    get placed() { return placed; },
    load() { placed ||= placeAssets({ parent: zoneRoot(zone), zone, rows, ...options }); },
    update(dt, eye) { if (eye) placed?.update(dt, eye); },
    unload() { placed?.dispose(); placed = null; },
  };
}
