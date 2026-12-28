// Remote planet charts for the map (M). Viewing another registered world shows its orbit from registry data only:
// planetChartRow and chartedPlanetsFrom are stateless, so no world is loaded, no position changes and no travel
// happens. A world's surface chart needs its live state, so it stays on the planet itself.
import { allPlanets, orbitFor, chartedPlanetsFrom } from './universe.js';
import { planetChartRow } from './mapdata.js';

// Every registered planet in registration order. `here` marks the world or orbit the player is actually in.
export function planetRegistry(liveZone) {
  return [...allPlanets()].map(p => ({ id: p.id, name: p.name, zone: p.zone, orbit: p.orbit, here: p.zone === liveZone || p.orbit === liveZone }));
}

// Map overrides that show a planet's orbit remotely. Every waypoint, travel and marker action is removed.
export function remoteView(id) {
  const planet = [...allPlanets()].find(p => p.id === id), orbit = planet && orbitFor(planet.orbit);
  if (!planet || !orbit) return null;
  const title = orbit.chartTitle || orbit.name || planet.name;
  const dests = chartedPlanetsFrom(planet.orbit).filter(d => d.point);
  const places = dests.map(d => ({ ...planetChartRow(planet.orbit, d), viewed: d.id === planet.id }));
  return {
    zone: planet.orbit, title, places, markers: [], player: null, route: () => null,
    travelLabel: null, onWaypoint: null, onWaypointAt: null, onTravel: null,
    geo: { areas: [], conns: [], enemies: [], roads: [], doors: [], towers: null, way: null, space: { bodies: dests.flatMap(d => d.body ? [d.body] : []) } },
    viewing: { id: planet.id, name: planet.name, orbit: title },
  };
}
