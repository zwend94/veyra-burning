// Shared ownership queries over the existing ship/garage records plus optional
// planet-local ground records. No renderer or engine dependency.
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const key = v => typeof v === 'string' && /^[a-zA-Z0-9_-]+$/.test(v) &&
  !['__proto__', 'constructor', 'prototype'].includes(v);
const own = (o, k) => plain(o) && Object.hasOwn(o, k) ? o[k] : undefined;
const validType = key;

export const ownedShips = state => Array.isArray(state?.owned) ? [...new Set(state.owned.filter(key))] : [];
export const ownsShip = (state, type) => ownedShips(state).includes(type);
export function grantShip(state, type, definitions) {
  if (!key(type) || !definitions || !Object.hasOwn(definitions, type) || ownsShip(state, type)) return false;
  state.owned = [...ownedShips(state), type];
  return true;
}
export function cleanParking(pose) {
  if (!plain(pose) || !Array.isArray(pose.pos) || pose.pos.length !== 3 ||
      !pose.pos.every(n => Number.isFinite(n) && Math.abs(n) <= 1e7) || !Number.isFinite(pose.yaw)) return null;
  return { pos: [...pose.pos], yaw: ((pose.yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) };
}
export function cleanGroundRecords(records) {
  if (!plain(records)) return {};
  const result = {};
  for (const [id, record] of Object.entries(records)) {
    if (!key(id) || !plain(record) || !validType(record.type)) continue;
    const r = { ...record }, park = cleanParking(record.park);
    if (park) r.park = park; else delete r.park;
    result[id] = r;
  }
  return result;
}
export function groundRecord(flags, planet, id) {
  if (!key(planet) || !key(id)) return null;
  const r = own(own(own(flags, planet), 'ground'), id);
  return plain(r) && validType(r.type) ? r : null;
}
export function claimGround(flags, planet, id, type) {
  if (!plain(flags) || !key(planet) || !key(id) || !validType(type)) return false;
  const old = groundRecord(flags, planet, id);
  if (old) return old.type === type;
  const p = plain(own(flags, planet)) ? flags[planet] : (flags[planet] = {});
  if (!plain(p.ground)) p.ground = {};
  p.ground[id] = { type };
  return true;
}
export function parkGround(flags, planet, id, pose) {
  const r = groundRecord(flags, planet, id), park = cleanParking(pose);
  if (!r || !park) return false;
  r.park = park;
  return true;
}
export function vehicleRoster(state) {
  const ships = ownedShips(state).map(type => ({ kind: 'ship', type, active: state.ship === type }));
  const cars = Array.isArray(state.flags?.garage?.cars) ? state.flags.garage.cars
    .filter(car => plain(car) && Number.isInteger(car.m) && Number.isInteger(car.c))
    .map(car => ({ kind: 'aircar', model: car.m, color: car.c })) : [];
  const ground = [];
  if (plain(state.flags)) for (const [planet, p] of Object.entries(state.flags)) {
    if (!key(planet) || !plain(p) || !plain(p.ground)) continue;
    for (const [id, r] of Object.entries(cleanGroundRecords(p.ground))) {
      ground.push({ kind: 'ground', planet, id, type: r.type, park: r.park || null });
    }
  }
  return [...ships, ...cars, ...ground];
}
