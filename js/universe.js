// Active surface and orbit definitions. Surface IDs and zone keys stay stable for existing saves.
const planets = new Map(), orbits = new Map();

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
export function descentTarget(orbit, pos) {
  for (const planet of planets.values()) {
    if (planet.orbit === orbit && pos.distanceTo(planet.center) < planet.entryRadius) return planet;
  }
  return null;
}
