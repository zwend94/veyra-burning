// Veyra's connection between the city and orbit.
import { G, V3 } from './core.js';
import { TOP, streamCity, releaseCityChunks } from './city.js';
import { PC, PR } from './space.js';
import { missions } from './missions.js';
import { inp } from './input.js';
import { ui } from './ui.js';
import { registerPlanet } from './universe.js';

registerPlanet({
  unload: releaseCityChunks,
  id: 'veyra', name: 'Veyra', zone: 'city', orbit: 'space', top: TOP, launchClamp: TOP - 2,
  center: PC, entryRadius: PR + 500, point: V3(0, -2500, 0),
  skipRadius: 0, orbitArrival: V3(0, -2700, 0), heading: V3(0, -9000, 0),
  body: { x: 0, z: 0, r: 3200, color: 'rgba(255,160,102,.38)' },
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
