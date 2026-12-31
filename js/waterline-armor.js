// The Waterline borrows one existing Titan chassis as a relief carrier.
// The operation owns it; ownership, dealer recall and stored rovers are separate.
import { G, V3 } from './core.js';
import { groundFor, makeGround, validGroundParking } from './ground.js';
import { enterRover, removeVehicle } from './player.js';
import { height } from './khland.js';

const ZONE = 'kharuun', TYPE = 'titan';
const DISPATCH_DISTANCE = 135, ARRIVAL_DISTANCE = 13;
const arrival = V3();
const origins = [[43, 43], [48, 22], [35, 54]];
const hold = [19, 12];

export function createWaterlineArmor() {
  let vehicle = null, handle = null;
  function dispose() {
    handle?.remove();
    handle = null;
    if (vehicle) removeVehicle(vehicle);
    vehicle = null;
  }
  function update(point, needed) {
    if (!needed || G.zone !== ZONE) {
      if (vehicle && G.veh !== vehicle) dispose();
      return;
    }
    arrival.set(point.x + hold[0], height(point.x + hold[0], point.z + hold[1]), point.z + hold[1]);
    if (!vehicle && G.player.pos.distanceToSquared(point) < DISPATCH_DISTANCE ** 2) {
      const def = groundFor(ZONE, TYPE);
      if (!def) return;
      const bay = origins.map(([dx, dz]) => {
        const x = point.x + dx, z = point.z + dz;
        return { pos: [x, height(x, z) + def.spec.rest, z], yaw: 0 };
      }).find(pose => validGroundParking(def, ZONE, pose));
      if (!bay) return;
      const borrowed = vehicle = makeGround(TYPE, ZONE, V3(...bay.pos), bay.yaw);
      // The normal generic prompt stays out of the way; this handle explains
      // the temporary assignment and still uses the standard rover controller.
      borrowed.gated = true;
      handle = G.api.interact({ zone: ZONE, pos: borrowed.pos, r: 4.6, footOnly: true,
        label: 'Board the convoy Titan', f: () => {
          if (vehicle === borrowed && borrowed.parked && G.player?.alive &&
              G.player.pos.distanceToSquared(borrowed.pos) < 5.3 ** 2) enterRover(borrowed);
        },
      });
    }
    if (handle) {
      handle.zone = vehicle.parked ? ZONE : '';
      handle.pos.copy(vehicle.pos);
    }
  }
  function positioned() {
    if (!vehicle?.parked) return false;
    return Math.hypot(vehicle.pos.x - arrival.x, vehicle.pos.z - arrival.z) <= ARRIVAL_DISTANCE;
  }
  function marker() {
    if (!vehicle) return null;
    const driving = G.veh === vehicle;
    return { pos: driving ? arrival.clone() : vehicle.pos,
      label: driving ? 'Park the convoy Titan here' : 'Convoy relief Titan' };
  }
  return { update, positioned, dispose, marker };

}
