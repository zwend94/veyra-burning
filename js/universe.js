// Active surface and orbit definitions. Surface IDs and zone keys stay stable for existing saves.
const planets = new Map(), orbits = new Map();

// A `celestial` entry also puts the planet in every other orbit's sky (celestial.js).
export function registerPlanet(planet) {
  if (zoneFor(planet.zone)) throw new Error(`Planetary zone already registered: ${planet.zone}`);
  planets.set(planet.zone, planet);
}

export function registerOrbit(orbit) {
  if (zoneFor(orbit.zone)) throw new Error(`Zone already registered: ${orbit.zone}`);
  orbits.set(orbit.zone, orbit);
}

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
