// Universal transport contract. Pure data and rules: no engine imports, so Node tests, planet
// packages and the runtime (transport-runtime.js) all read the same answers. A model becomes
// interactive transport by having an entry here; a future planet inherits boarding, access,
// ownership, parking, economics and promotion by registering its rows, not by new code.
//
// movement: 'ground' and 'hover' run on ground.js (driveGround, ownership records, parking);
//   'fly' is the existing VEH flight system (hangar, garage, fleet.js); 'rail' is scheduled metro
//   carriage; 'none' is scenery that must say why (access.mode 'restricted' or 'story').
// tier: 1 common, 2 professional, 3 elite (the tiers of vehicle-tiers.js).
export const TIERS = Object.freeze([1, 2, 3]);
export const ACCESS_MODES = Object.freeze(['borrow', 'rent', 'purchase', 'commandeer', 'restricted', 'story']);
export const MOVEMENTS = Object.freeze(['ground', 'hover', 'fly', 'rail', 'none']);

// Class templates. Speeds are m/s like ground.js; base prices are credits at tier 1.
// `seats` counts the driver. Specs scale with tier by TIER_SCALE.
export const CLASSES = Object.freeze({
  'hoverbike':           { movement: 'hover',  seats: 1, max: 42, boost: 64, accel: 8,   turn: 2.6, hull: 45,  hold: 0,  price: 1800, purpose: 'Fast single-rider errands and courier runs' },
  'landspeeder':         { movement: 'hover',  seats: 2, max: 36, boost: 54, accel: 7,   turn: 2.2, hull: 70,  hold: 2,  price: 2200, purpose: 'Two-seat local travel between districts' },
  'racer':               { movement: 'hover',  seats: 1, max: 55, boost: 75, accel: 9,   turn: 2.4, hull: 40,  hold: 0,  price: 3800, purpose: 'Trial-ground sprinting and prize runs' },
  'ground-car':          { movement: 'ground', seats: 4, max: 28, boost: 40, accel: 6,   turn: 2.0, hull: 80,  hold: 4,  price: 1400, purpose: 'Passenger hire and family travel on public roads' },
  'utility-vehicle':     { movement: 'ground', seats: 2, max: 16, boost: 22, accel: 4,   turn: 1.7, hull: 110, hold: 6,  price: 900,  purpose: 'Field, orchard and yard work' },
  'cargo-hauler':        { movement: 'ground', seats: 2, max: 20, boost: 28, accel: 3.5, turn: 1.4, hull: 150, hold: 20, price: 2600, purpose: 'Moving crates and ore between depots' },
  'hover-hauler':        { movement: 'hover',  seats: 2, max: 24, boost: 34, accel: 4,   turn: 1.5, hull: 140, hold: 18, price: 2800, purpose: 'Dock, yard and basin freight without roads' },
  'public-transit':      { movement: 'ground', seats: 10, max: 18, boost: 24, accel: 3,  turn: 1.2, hull: 200, hold: 0,  price: 3200, purpose: 'Scheduled passenger service' },
  'air-taxi':            { movement: 'fly',    seats: 3, price: 0, purpose: 'Hire flights inside a city or district' },
  'passenger-shuttle':   { movement: 'fly',    seats: 12, price: 0, purpose: 'Scheduled passenger shuttles between pads and stations' },
  'barge':               { movement: 'fly',    seats: 8, price: 0, purpose: 'Slow heavy lift of passengers and goods' },
  'civilian-spacecraft': { movement: 'fly',    seats: 2, price: 0, purpose: 'Private and trade spaceflight' },
  'capital-vessel':      { movement: 'fly',    seats: 1, price: 0, purpose: 'Flagship and fleet command' },
  'rail-transit':        { movement: 'rail',   seats: 40, price: 0, purpose: 'Metro and monorail passenger service' },
});
export const TIER_SCALE = Object.freeze({ 1: { speed: 1, hull: 1, price: 1 }, 2: { speed: 1.12, hull: 1.4, price: 2 }, 3: { speed: 1.25, hull: 2, price: 3.6 } });
export const SELL_RATE = .45;                 // the garage's rate (Meridian 15,500 sells at 6,975)
export const RENT_MINUTES = 15;               // one hire
export const RENT_RATE = .06;                 // of the purchase price, per hire
export const COMMANDEER_HEAT = 1;             // wanted level where the engine has one (Veyra's city)

const key = s => typeof s === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s);
const table = new Map();

// entry: { id, title, cls, tier, size:[w,h,l] metres, facing:'+Z'|'-Z', zones:[...]|'*',
//   access:{ mode, price?, why? }, parking:'persist'|'return'|'none', traffic?:{ npc, cap },
//   system?:{ ship:'barge' } for 'fly' entries that map onto an existing VEH hull,
//   spec?: overrides, live:false + reason when no zone can run it yet }
export function registerTransport(e) {
  const cls = CLASSES[e?.cls], errors = [];
  if (!key(e?.id)) errors.push('id');
  if (!cls) errors.push('class');
  if (!TIERS.includes(e?.tier)) errors.push('tier');
  if (!(Array.isArray(e?.size) && e.size.length === 3 && e.size.every(n => Number.isFinite(n) && n > 0))) errors.push('size');
  if (!ACCESS_MODES.includes(e?.access?.mode)) errors.push('access');
  if (['restricted', 'story'].includes(e?.access?.mode) && !(typeof e.access.why === 'string' && e.access.why.length > 8)) errors.push('access.why (restricted and story vehicles must say why)');
  if (cls && cls.movement !== 'fly' && cls.movement !== 'rail' && !['borrow', 'rent', 'purchase', 'commandeer', 'restricted', 'story'].includes(e.access.mode)) errors.push('access');
  if (!['persist', 'return', 'none'].includes(e?.parking)) errors.push('parking');
  if (!['+Z', '-Z'].includes(e?.facing)) errors.push('facing');
  if (!(e?.zones === '*' || (Array.isArray(e?.zones) && e.zones.every(key)))) errors.push('zones');
  if (e?.live === false && !(typeof e.reason === 'string' && e.reason)) errors.push('reason (a vehicle that cannot run yet says why)');
  if (table.has(e?.id)) errors.push('duplicate');
  if (errors.length) throw new Error('Transport entry ' + (e?.id ?? '?') + ': ' + errors.join(', '));
  table.set(e.id, Object.freeze({ live: true, ...e, movement: cls.movement }));
  return table.get(e.id);
}
export const transportFor = id => table.get(id);
export const transportIds = () => [...table.keys()];
export const transportEntries = () => [...table.values()];
export const inZone = (e, zone) => e.zones === '*' || e.zones.includes(zone);

// Playable ground/hover specification in the units ground.js expects.
export function transportSpec(e) {
  const c = CLASSES[e.cls], s = TIER_SCALE[e.tier], [w, h, l] = e.size, hover = e.movement === 'hover';
  const spec = {
    name: e.title, r: Math.max(2, +(Math.hypot(w, l) * .62).toFixed(2)), half: [+(w / 2).toFixed(2), +(l / 2).toFixed(2)],
    rest: hover ? +(.55 + h * .12).toFixed(2) : +(Math.max(.45, h * .26)).toFixed(2),
    cam: +(5.5 + l * .75).toFixed(1), seatY: +(h * .55 + (hover ? .35 : .1)).toFixed(2),
    max: +(c.max * s.speed).toFixed(1), boost: +(c.boost * s.speed).toFixed(1), boostTime: 4.5, accel: c.accel, turn: c.turn,
    hull: Math.round(c.hull * s.hull), regen: .15, roll: hover ? 1.2 : .9, missiles: 0, guns: [], engines: [],
    hold: c.hold, space: false, patch: 0, parkHeight: +(h + .3).toFixed(2), bodyHeight: +(h + .1).toFixed(2), seats: c.seats,
  };
  return { ...spec, ...e.spec };
}
// Economics from class base and tier. Purchase and sale mirror the garage's rules.
export function transportEconomy(e) {
  const c = CLASSES[e.cls], price = e.access.price ?? Math.round(c.price * TIER_SCALE[e.tier].price / 50) * 50;
  return { price, sale: Math.round(price * SELL_RATE), rent: Math.max(25, Math.round(price * RENT_RATE / 5) * 5), rentMinutes: RENT_MINUTES, purpose: e.purpose || c.purpose };
}

// A static row stands down while its vehicle is promoted to a live entity, and for good once owned.
const promoted = new Set();
export const rowKey = row => row.id + '@' + row.at[0] + ',' + row.at[1];
export const setPromoted = (row, on) => on ? promoted.add(rowKey(row)) : promoted.delete(rowKey(row));
export const isPromoted = row => promoted.has(rowKey(row));
// Adds the stand-down hook to a placement row when its model is registered transport.
export const withTransport = row => transportFor(row.id) ? Object.freeze({ ...row, transport: true, when: () => !promoted.has(rowKey(row)) }) : row;
