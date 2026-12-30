// Every transport model in the game, classified. Registered once, read by transport-runtime.js,
// the audit test and the placement tables. To add a vehicle: one row here (and its model in the asset
// library). To add a world: place rows; nothing here changes unless the world needs its own policy.
import { registerTransport, withTransport } from './transport.js';
export { withTransport };

// [id, title, cls, tier, [w,h,l] m, facing, zones, access, parking, extra]
const R = (id, title, cls, tier, size, facing, zones, access, parking, extra = {}) =>
  registerTransport({ id, title, cls, tier, size, facing, zones, access, parking, ...extra });
const ALL = '*', GROUND = 'persist';
const RAIL_NOT_YET = 'Scheduled carriages are boarded at metro stations; they are not driven.';
const NEEDS_HULLS = 'Landed craft need promotion onto an existing VEH hull for flight (docs/TRANSPORT.md, R3).';

// ---- Surface ground and hover craft: playable now (ground.js) ---------------------------------
R('ground-courier-van', 'Courier van', 'utility-vehicle', 1, [2.55, 2.3, 4.7], '+Z', ALL, { mode: 'rent' }, 'return');
R('ground-flatbed', 'Flatbed truck', 'cargo-hauler', 1, [2.55, 2.2, 4.7], '+Z', ALL, { mode: 'rent' }, 'return');
R('ground-delivery-box', 'Delivery box truck', 'cargo-hauler', 1, [2.55, 2.8, 5.5], '+Z', ALL, { mode: 'rent' }, 'return');
R('ground-field-tractor', 'Field tractor', 'utility-vehicle', 1, [2.3, 2.7, 3.7], '+Z', ALL, { mode: 'borrow' }, 'return');
R('ground-refuse-truck', 'Refuse truck', 'cargo-hauler', 1, [2.7, 2.7, 5.9], '+Z', ALL, { mode: 'commandeer' }, 'return');
R('ground-street-taxi', 'Street taxi', 'ground-car', 1, [2.55, 2.55, 4.7], '+Z', ALL, { mode: 'rent' }, 'return', { traffic: { npc: true, cap: 2 } });
R('ground-circuit-racer', 'Circuit racer', 'racer', 2, [2, 1.4, 4.5], '+Z', ALL, { mode: 'purchase' }, GROUND);
R('speeder-runabout', 'Runabout speeder', 'landspeeder', 1, [3.2, 1.3, 3.4], '-Z', ALL, { mode: 'purchase' }, GROUND);
R('speeder-wing', 'Wing speeder', 'landspeeder', 1, [3.2, 1, 3.2], '-Z', ALL, { mode: 'rent' }, 'return');
R('speeder-twin', 'Twin-boom speeder', 'landspeeder', 2, [4.5, 1, 3.1], '-Z', ALL, { mode: 'purchase' }, GROUND);
R('speeder-heavy', 'Heavy speeder', 'hover-hauler', 2, [4.5, 1.4, 3.6], '-Z', ALL, { mode: 'rent' }, 'return');
R('speeder-dart', 'Dart racer', 'hoverbike', 2, [1.9, 1.2, 3.2], '-Z', ALL, { mode: 'purchase' }, GROUND);
R('speeder-cargo', 'Cargo skiff', 'hover-hauler', 1, [2.6, 1.3, 3.9], '-Z', ALL, { mode: 'rent' }, 'return');
R('speeder-freighter', 'Cargo hopper', 'hover-hauler', 2, [2.4, 1.4, 4], '-Z', ALL, { mode: 'rent' }, 'return');
R('speeder-miner', 'Mining skiff', 'hover-hauler', 1, [2.9, 1.1, 4.2], '-Z', ALL, { mode: 'borrow' }, 'return');
R('elyndra-survey-cart', 'Survey cart', 'utility-vehicle', 1, [2.3, 3, 3.6], '+Z', ALL, { mode: 'borrow' }, 'return');
R('chandra-pod-runner', 'Pod runner', 'ground-car', 1, [2.1, 2.6, 3.4], '+Z', ALL, { mode: 'rent' }, 'return');
R('habes-court-carriage', 'Court carriage', 'ground-car', 2, [2.3, 3.2, 3.9], '+Z', ALL, { mode: 'rent' }, 'return');
R('kharuun-glass-skimmer', 'Glass skimmer', 'hoverbike', 1, [2.1, 2.4, 4.1], '+Z', ALL, { mode: 'purchase' }, GROUND);
R('kharuun-reach-crawler', 'Reach crawler', 'cargo-hauler', 2, [2.6, 3.1, 3.5], '+Z', ALL, { mode: 'rent' }, 'return');
R('ashwater-sand-hauler', 'Sand hauler', 'cargo-hauler', 1, [2.8, 3.3, 5.2], '+Z', ['kharuun'], { mode: 'rent' }, 'return',
  { live: false, reason: 'Placed in the Ashwater settlement frame; promotion needs that place transform (docs/TRANSPORT.md, R2).' });

// ---- Veyra city: lane cars are promoted (transport-city.js); the Tariff House and cab-rank props are baked
// into the district builder with fixed colliders, so they say why they stay put (docs/TRANSPORT.md, R1b).
const BAKED = 'Baked into the district with fixed colliders; promotion needs the prop builder to expose a hide hook (docs/TRANSPORT.md, R1b).';
R('terrace-runabout', 'Terrace runabout', 'ground-car', 1, [2.2, 1.6, 4], '-Z', ['city'], { mode: 'rent' }, 'return', { traffic: { npc: true, cap: 9 } });
R('civic-skycab', 'Civic skycab', 'air-taxi', 1, [2.6, 2.9, 4.8], '-Z', ['city'], { mode: 'restricted', why: 'The cab rank runs on a licensed rota. Hail a cab from the traffic overhead instead.' }, 'none', { live: false, reason: BAKED });
R('freight-hauler', 'Street freight hauler', 'hover-hauler', 1, [3, 2.5, 6.2], '-Z', ['city'], { mode: 'restricted', why: 'Waiting for the Tariff House scales; its driver is on shift and the load is under seal.' }, 'none', { live: false, reason: BAKED });
R('crew-bus', 'Crew transit bus', 'public-transit', 1, [3.2, 3.3, 7.1], '-Z', ['city'], { mode: 'restricted', why: 'The crew bus runs the stop-to-stop service. Board it at the stop, not from the forecourt.' }, 'none', { live: false, reason: BAKED });
R('monorail-car', 'Monorail car', 'rail-transit', 1, [10.5, 3, 2.4], '+Z', ['city'], { mode: 'restricted', why: RAIL_NOT_YET }, 'none', { live: false, reason: 'Rides are scheduled; seats and doors are not modelled (docs/TRANSPORT.md, R5).' });

// ---- Landed craft, barges and spacecraft: explicit policy, flight through VEH hulls --------------
R('chandra-civic-courier', 'Civic courier', 'passenger-shuttle', 1, [5.7, 4.1, 7.7], '+Z', ['chandra'], { mode: 'restricted', why: 'Public courier on the civic pad: boarded by ticket at the pad desk, not flown by visitors.' }, 'none', { live: false, reason: NEEDS_HULLS, system: { ship: 'shuttle' } });
R('habes-court-barge', 'Court barge', 'barge', 2, [4.4, 4.7, 11], '+Z', ['habes'], { mode: 'restricted', why: 'The court barge belongs to the regency and sails on petition days only.' }, 'none', { live: false, reason: NEEDS_HULLS, system: { ship: 'barge' } });
R('kharuun-ore-lighter', 'Ore lighter', 'barge', 1, [5.7, 4.1, 8.8], '+Z', ['kharuun'], { mode: 'rent' }, 'return', { live: false, reason: NEEDS_HULLS, system: { ship: 'freighter' } });
R('kharuun-court-skiff', 'Court skiff', 'air-taxi', 2, [2.7, 3.5, 7.7], '+Z', ['kharuun'], { mode: 'rent' }, 'return', { live: false, reason: NEEDS_HULLS, system: { ship: 'shuttle' } });
R('elyndra-tide-skiff', 'Tide skiff', 'barge', 1, [5.7, 5.2, 9.1], '+Z', ['elyndra'], { mode: 'restricted', why: 'Hauled out on keel blocks for repair; the quay crew will not launch it.' }, 'none');
R('ashwater-supply-skiff', 'Supply skiff', 'civilian-spacecraft', 1, [6.2, 5, 8.7], '+Z', ['kharuun'], { mode: 'restricted', why: 'Settlement supply craft; its pilot is waiting on the Ashwater pad.' }, 'none', { live: false, reason: NEEDS_HULLS, system: { ship: 'shuttle' } });
R('relay-courier', 'Relay courier', 'civilian-spacecraft', 1, [5.2, 1.7, 6.5], '-Z', ALL, { mode: 'story', why: 'Dispatch craft of the opening relay rescue; it leaves with the scene.' }, 'none');
R('cargo-tug', 'Cargo tug', 'civilian-spacecraft', 1, [7.2, 5, 16], '-Z', ['space'], { mode: 'restricted', why: 'Station tug crews only; the tug is mid-job.' }, 'none');
R('relief-shuttle', 'Relief shuttle', 'passenger-shuttle', 1, [10, 3.3, 12.2], '-Z', ['space', 'city'], { mode: 'restricted', why: 'Scheduled relief and passenger service; board by ticket at the pad.' }, 'none', { system: { ship: 'shuttle' } });
R('crooked-lantern', 'Crooked Lantern', 'civilian-spacecraft', 1, [8.5, 4.6, 13.6], '-Z', ['space'], { mode: 'restricted', why: 'Privately owned vessel; its captain is aboard and will not let strangers fly it.' }, 'none');
R('elyndra-monitoring-skiff', 'Monitoring skiff', 'civilian-spacecraft', 1, [7.9, 1.4, 7.1], '-Z', ['elyndra-orbit', 'elyndra'], { mode: 'restricted', why: 'Conservation authority research craft; issued to its crew.' }, 'none');
R('measured-horizon', 'Measured Horizon (bridge exterior)', 'capital-vessel', 3, [61, 40.4, 173], '-Z', ALL, { mode: 'story', why: 'The flagship is commanded through the capital fleet system, not boarded from a model.' }, 'none');
R('measured-horizon-capital', 'Measured Horizon', 'capital-vessel', 3, [61.1, 40.4, 173.1], '-Z', ALL, { mode: 'story', why: 'Commanded through the capital fleet system (docs/CAPITAL_SHIPS.md).' }, 'none');

// Existing native hulls and garage cars are already interactive through fleet.js, garage.js and
// player.js. Their class and tier here is the audit record; specs stay in ships.js and VEHICLE_TIERS.md.
export const NATIVE = Object.freeze({
  kestrel: ['civilian-spacecraft', 1], stiletto: ['civilian-spacecraft', 1], mule: ['civilian-spacecraft', 1], heron: ['civilian-spacecraft', 1],
  skycar: ['air-taxi', 1], wasp: ['air-taxi', 1], finch: ['civilian-spacecraft', 1], lancet: ['civilian-spacecraft', 2], halberd: ['civilian-spacecraft', 2],
  scrapper: ['civilian-spacecraft', 1], freighter: ['barge', 1], barge: ['barge', 1], shuttle: ['passenger-shuttle', 1],
  vanguard: ['civilian-spacecraft', 2], atlas: ['civilian-spacecraft', 2], phantom: ['civilian-spacecraft', 2], meridian: ['air-taxi', 2], viper: ['hoverbike', 2],
  sovereign: ['civilian-spacecraft', 3], leviathan: ['civilian-spacecraft', 3], spectre: ['civilian-spacecraft', 3], regent: ['air-taxi', 3], tempest: ['hoverbike', 3],
  sedan: ['ground-car', 1], van: ['utility-vehicle', 1], bus: ['public-transit', 1], truck: ['cargo-hauler', 1], coupe: ['ground-car', 1],
  rover: ['utility-vehicle', 1], 'tide-runner': ['utility-vehicle', 2], 'civic-carriage': ['ground-car', 2], nomad: ['utility-vehicle', 2], titan: ['cargo-hauler', 3],
});
