// Veyra's connection between the city and orbit.
import { G, V3 } from './core.js';
import { TOP, streamCity, releaseCityChunks, restoreCityStatics } from './city.js';
import { PC, PR } from './space.js';
import { missions } from './missions.js';
import { inp } from './input.js';
import { ui } from './ui.js';
import { registerPlanet } from './universe.js';
import { smoothstep } from './celestial.js';

// Veyra from another world: the same kind of land, drowned basins, lit city and warm-to-teal air as the planet
// under Veyra orbit (space.js), at the detail a disc a few hundred pixels wide can show.
// One globe asks for these millions of times on the way to orbit, so nothing here may allocate: no closures, no arrays.
const frac = v => v - Math.floor(v), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
function corner(a, b, c) { const d = a * (b + 33.33) + b * (a + 33.33) + c * (c + 33.33); return frac((a + d + (b + d)) * (c + d)); }
function n3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ease(x - i), v = ease(y - j), w = ease(z - k);
  const a = frac(i * .1031), A = frac((i + 1) * .1031), b = frac(j * .103), B = frac((j + 1) * .103), c = frac(k * .0973), C = frac((k + 1) * .0973);
  return mix(mix(mix(corner(a, b, c), corner(A, b, c), u), mix(corner(a, B, c), corner(A, B, c), u), v), mix(mix(corner(a, b, C), corner(A, b, C), u), mix(corner(a, B, C), corner(A, B, C), u), v), w);
}
function fbm(x, y, z) { let a = .5, s = 0; for (let i = 0; i < 4; i++) { s += a * n3(x, y, z); x = x * 2.03 + 7; y = y * 2.03 + 7; z = z * 2.03 + 7; a *= .5; } return s; }
export function paintVeyra(x, y, z, color) {
  const wx = x + (fbm(x * 4, y * 4, z * 4) - .5) * .22, wy = y + (fbm(x * 4 + 5, y * 4 + 5, z * 4 + 5) - .5) * .22, wz = z + (fbm(x * 4 + 9, y * 4 + 9, z * 4 + 9) - .5) * .22;
  const at = (k, o) => fbm(wx * k + o, wy * k + o, wz * k + o);
  const region = at(4.2, 0), fine = fbm(x * 22, y * 22, z * 22), sink = smoothstep(.52, .58, at(2.6, 4)), urban = smoothstep(.34, .62, at(11, 2)) * (1 - sink);
  const shade = .75 + .55 * region;
  color.setRGB((.13 + .27 * fine) * shade, (.11 + .21 * fine) * shade, (.12 + .15 * fine) * shade);
  color.setRGB(color.r + (.035 - color.r) * sink, color.g + (.09 - color.g) * sink, color.b + (.12 - color.b) * sink);
  const cloud = smoothstep(.5, .8, fbm(wx * 5, wy * 5, wz * 5) + .2 * fbm(x * 24, y * 24, z * 24)) * .62;
  color.setRGB(color.r + (.68 - color.r) * cloud, color.g + (.5 - color.g) * cloud, color.b + (.44 - color.b) * cloud);
  return urban * (.45 + .55 * smoothstep(.55, .75, at(17, 7))) * (1 - cloud);
}

registerPlanet({
  load: restoreCityStatics, unload: releaseCityChunks,
  id: 'veyra', name: 'Veyra', zone: 'city', orbit: 'space', top: TOP, launchClamp: TOP - 2,
  center: PC, entryRadius: PR + 500, point: V3(0, -2500, 0),
  skipRadius: 0, orbitArrival: V3(0, -2700, 0), heading: V3(0, -9000, 0),
  body: { x: 0, z: 0, r: 3200, color: 'rgba(255,160,102,.38)' },
  celestial: { position: V3(0, 0, 0), radius: 4400, air: [.35, .68, .8], dusk: [1, .36, .18], glow: [1.25, .72, .34], paint: paintVeyra },
  blurb: 'Home. Skip to the edge of the air, then dive.',
  arrive({ v, e, changeZone, banner }) {
    const last = G.api.recoveryPlace();
    const pl = last?.zone === 'city' ? last : G.api.place('halden');
    const m = missions.markers().find(m => m?.pos && m.zone === 'city' && (m.kind !== 'hush' || missions.callingObjective()));
    const [x, z] = m ? [m.pos.x + 500, m.pos.z + 3600] : G.ret || [pl.x + 300, pl.z + 900];
    changeZone('city');
    v.pos.set(x, TOP - 1700, z);
    if (m) e.y = Math.atan2(500, 3600);
    e.x = -.45;
    streamCity(v.pos, true);
    banner('Veyra', 'Welcome back to the noise');
  },
  depart({ v, e, changeZone, banner }) {
    G.ret = [v.pos.x, v.pos.z];
    changeZone('space');
    v.pos.set(0, -2900, 0);
    e.x = Math.max(e.x, .35);
    if (!G.flags.orbit) {
      G.flags.orbit = 1;
      ui.toast(inp.touch ? 'Map: skip drive to anywhere in orbit' : 'J opens the skip drive', 'info');
    }
    banner('Veyra orbit', 'Forty billion people, one sky');
  },
});
