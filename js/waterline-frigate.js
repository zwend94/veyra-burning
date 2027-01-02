// One native capital contact representing the blockade's fighter supply route.
// The hull, collision plan and native turrets are leased only within encounter range.
import { V3, tints } from './core.js';
import { mountCapitalBattleStations } from './combat.js';
import { addProvider, zoneRoot } from './world.js';
import { mountHull, reserveHull } from './hull-stream.js';
import { createMountScope } from './world-lifecycle.js';
import { KPOS, KR } from './khland.js';

export const BLOCKADE_CARRIER = 'blockade-carrier';
export const frigatePosition = V3(KPOS.x + 3310, KPOS.y + 330, KPOS.z + KR + 3080);
const NAME = 'Dominion blockade tender';
const ZONE = 'kharuun-orbit';

export function mountWaterlineFrigate({ health, change }) {
  const scope = createMountScope('waterline-blockade-tender');
  try {
    const hull = tints.replay(tints.mark(), () => reserveHull('frigate', frigatePosition));
    const cap = { name: NAME, group: hull.group, alive: true, angry: true };
    const parts = hull.subs.map((part, i) => ({
      id: part.kind === 'core' ? 'core' : 'turret-' + i, kind: part.kind,
      name: part.name, pos: part.p, hull: part.hull, radius: part.r,
    }));
    parts.push(
      { id: 'shield', kind: 'shield', name: 'Shield emitter', pos: [-34, 47, -15], hull: 115, radius: 9 },
      { id: 'engine', kind: 'engine', name: 'Drive housing', pos: [0, 15, 184], hull: 100, radius: 8 },
    );
    zoneRoot(ZONE).add(hull.group);
    scope.own(() => hull.group.removeFromParent());
    mountHull(hull, scope);
    scope.own(addProvider(ZONE, (x, z, range, out) => {
      for (const box of hull.boxes) {
        if (box.x0 < x + range && box.x1 > x - range && box.z0 < z + range && box.z1 > z - range) out.push(box);
      }
    }));
    const battery = mountCapitalBattleStations({ id: BLOCKADE_CARRIER, faction: 'dominion',
      zone: ZONE, cap, stations: parts, saved: health, hostileToPlayer: true, onChange: change });
    if (!battery) { scope.dispose(); return null; }
    scope.own(battery);
    return { dispose: () => scope.dispose() };
  } catch (error) {
    scope.dispose();
    throw error;
  }
}

export function blockadeChartPoint() {
  return { id: 'waterline-blockade-tender', name: NAME, x: frigatePosition.x, y: frigatePosition.y,
    z: frigatePosition.z, p: frigatePosition.clone(), layer: 'orbit', kind: 'place', noTaxi: true,
    skipRadius: 700, blurb: 'Cut this reinforcement route by taking down the shield emitter and reactor.' };
}
