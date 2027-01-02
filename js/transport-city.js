// Veyra's lane traffic is instanced (metro.js). When the player on foot stands beside a lane car, one is lent to a
// drivable copy through the shared transport runtime and handed back when the copy goes away. The Tariff House
// haulers, crew bus and cab rank are fixed props: they carry explicit "Inspect" refusals instead.
import { G } from './core.js';
import { mountTransport } from './transport-runtime.js';
import { transportFor } from './transport.js';
import { nearestRoadCar } from './metro.js';
import { cityGroundSupport } from './surface-network.js';
import { updateHaldenBerths, releaseHaldenBerths } from './vehicle-berths.js';

const REACH = 7;
// Fixed street props (deck y 30): [id, x, z]
export const CITY_PROPS = Object.freeze([['freight-hauler', -1223.5, -1242.1], ['crew-bus', -1199, -1242.1], ['freight-hauler', -1174.5, -1242.1], ['civic-skycab', -1161, -1232], ['civic-skycab', -1161, -1214]]
  .map(([id, x, z]) => Object.freeze({ id, at: [x, z], y: 30, fixedY: true, transport: true })));
let svc = null, cool = 0;
function service() {
  return svc ||= mountTransport({ zone: 'city', planet: 'city', rows: CITY_PROPS, support: cityGroundSupport, ground: () => 30 });
}
export function adoptCityVehicle(row) {
  if (G.zone !== 'city' || G.mode !== 'foot') return false;
  return service().adopt(row);
}
export function updateCityTransport(pos, dt = 0) {
  if (G.zone !== 'city') { releaseCityTransport(); return; }
  service().update(dt, pos);
  updateHaldenBerths(pos, dt);
  cool = Math.max(0, cool - dt);
  if (G.mode !== 'foot' || cool > 0 || !transportFor('terrace-runabout')) return;
  const car = nearestRoadCar(pos.x, pos.z, REACH);
  if (!car) return;
  cool = 1.5;
  adoptCityVehicle({ id: 'terrace-runabout', at: [car.x, car.z], y: car.y, yaw: car.yaw, onTake: car.hold, onRelease: car.release });
}
export function releaseCityTransport() { svc?.dispose(); svc = null; releaseHaldenBerths(); }
