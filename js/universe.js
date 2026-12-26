// Planetary flight boundaries and the destinations offered from an orbital zone.
const planets = new Map();

export function registerPlanet(planet) {
  if (planets.has(planet.zone)) throw new Error(`Planetary zone already registered: ${planet.zone}`);
  planets.set(planet.zone, planet);
}

export const allPlanets = () => planets.values();
export const surfaceFor = zone => planets.get(zone);
export const destinationsFrom = orbit => Array.from(planets.values()).filter(p => p.orbit === orbit);
export function descentTarget(orbit, pos) {
  for (const planet of planets.values()) {
    if (planet.orbit === orbit && pos.distanceTo(planet.center) < planet.entryRadius) return planet;
  }
  return null;
}
