// Active surface and orbit definitions. Surface IDs and zone keys stay stable for existing saves.
import { createRuntimeSlot } from './world-lifecycle.js';

const planets = new Map(), orbits = new Map(), runtimes = new Map();

// A `celestial` entry also puts the planet in every other orbit's sky (celestial.js).
export function registerPlanet(planet) {
  if (zoneFor(planet.zone)) throw new Error(`Planetary zone already registered: ${planet.zone}`);
  planets.set(planet.zone, planet);
}

export function registerOrbit(orbit) {
  if (zoneFor(orbit.zone)) throw new Error(`Zone already registered: ${orbit.zone}`);
  orbits.set(orbit.zone, orbit);
}

// Adds content to a registered orbit. Both sides' hooks run and both charts are listed; the orbit's own
// capitals, policy and campaign stay as they were.
export function extendOrbit(zone, part) {
  const base = orbits.get(zone);
  if (!base) throw new Error(`No orbit to extend: ${zone}`);
  const both = key => (...args) => { base[key]?.(...args); part[key]?.(...args); };
  orbits.set(zone, { ...base, load: both('load'), unload: both('unload'), update: both('update'), ambient: both('ambient'), refresh: both('refresh'),
    chart() {
      const chart = base.chart?.() ?? { places: [] }, listed = new Set(chart.places.map(p => p.id));
      return { ...chart, places: [...chart.places, ...(part.chart?.() ?? []).filter(p => !listed.has(p.id))] };
    } });
}

// The descriptor remains stable for charts, routing and saved places. An
// importer prepares code only. All scene and gameplay handles belong to the
// active mount and must be released on exit, including a partial mount. The
// slot serves surfaces and orbits; `mounted` is the runtime module or null.
export function registerZoneRuntime(zone, importer) {
  if (runtimes.has(zone)) throw new Error(`World runtime already registered: ${zone}`);
  const slot = createRuntimeSlot(zone, importer);
  runtimes.set(zone, slot);
  return Object.freeze({
    get mounted() { return slot.mounted; },
    load: slot.load,
    unload: slot.unload,
    relight(...args) { return slot.mounted?.relight?.(...args); },
    refresh() { slot.mounted?.refresh?.(); },
    campaign: Object.freeze({
      update(...args) { slot.mounted?.campaign?.update?.(...args); },
      objective() { return slot.mounted?.campaign?.objective?.(); },
      marker() { return slot.mounted?.campaign?.marker?.(); },
    }),
  });
}

// Legacy zones and previously prepared modules enter synchronously.
export const prepareZone = zone => runtimes.get(zone)?.prepare() ?? null;

export const orbitFor = zone => orbits.get(zone);
export const zoneFor = zone => planets.get(zone) ?? orbitFor(zone);
export const allOrbits = () => orbits.values();
export const localCampaignFor = zone => zoneFor(zone)?.campaign;

export const allPlanets = () => planets.values();
export const surfaceFor = zone => planets.get(zone);
export const destinationsFrom = orbit => Array.from(planets.values()).filter(p => p.orbit === orbit);
// Local descent remains scoped. The chart additionally offers registered remote
// planets that declare an arrival point outside their physical entry boundary.
export function orbitJump(from, target) {
  if (!orbitFor(from) || !target || surfaceFor(target.zone) !== target || target.orbit === from || !orbitFor(target.orbit)) return null;
  const a = target.orbitArrival, c = target.center;
  if (!a || !c || ![a.x, a.y, a.z, c.x, c.y, c.z, target.entryRadius].every(Number.isFinite) ||
      !(target.entryRadius > 0) || Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z) <= target.entryRadius + 150) return null;
  return { zone: target.orbit, arrival: a, heading: c };
}
export function chartedPlanetsFrom(orbit) {
  return orbitFor(orbit) ? [...planets.values()].filter(p => p.orbit === orbit || orbitJump(orbit, p)) : [];
}
export function descentTarget(orbit, pos) {
  for (const planet of planets.values()) {
    if (planet.orbit === orbit && pos.distanceTo(planet.center) < planet.entryRadius) return planet;
  }
  return null;
}

// Place IDs historically span the city and its orbit. An active-zone match
// wins; a unique remote match remains usable by cross-zone missions/saves.
export function findPlace(places, id, zone) {
  let remote, ambiguous = false;
  for (const place of places) if (place.id === id) {
    if (place.zone === zone) return place;
    if (remote) ambiguous = true;
    remote = place;
  }
  return ambiguous ? undefined : remote;
}

// Saves with a scope never restore to a different facility of the same ID.
export function savedPlace(places, id, zone) {
  if (zone != null) return places.find(p => p.id === id && p.zone === zone);
  return findPlace(places, id); // old saves retain their globally unique IDs
}

// A surface transition is only valid between the registered surface and its
// declared orbit; a stale or foreign descriptor cannot move the active craft.
export function planetTransit(from, planet, direction) {
  if (!planet || surfaceFor(planet.zone) !== planet || !orbitFor(planet.orbit)) return null;
  if (direction === 'depart' && from === planet.zone && typeof planet.depart === 'function') {
    return { zone: planet.orbit, run: planet.depart, launchClamp: planet.launchClamp };
  }
  if (direction === 'arrive' && from === planet.orbit && typeof planet.arrive === 'function') {
    return { zone: planet.zone, run: planet.arrive };
  }
  return null;
}
