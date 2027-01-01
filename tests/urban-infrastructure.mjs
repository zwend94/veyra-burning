import assert from 'node:assert/strict';
import { validateUrbanInfrastructure } from '../js/urban-infrastructure.js';
import { LIFTS, METRO_ROADS, STATIONS } from '../js/metro-plan.js';

const road = METRO_ROADS.find(r => r.name === 'Concord Road');
const lift = LIFTS.find(l => l.id === 'plaza');
const station = STATIONS.find(s => s.id === 'court-gate');
const fixture = () => ({
  roads: [
    { id: 'concord-road', source: 'metro-plan:METRO_ROADS', points: road.points, width: road.width },
    { id: 'example-road', source: 'fixture', points: [[0, 0, 0], [10, 0, 0]], width: 10 }
  ],
  sidewalks: [{ id: 'walk', source: 'fixture', points: [[0, 0, 1], [10, 0, 1]], width: 2, roadId: 'example-road' }],
  intersections: [{ id: 'junction', source: 'fixture', bounds: { x0: 0, x1: 1, y0: 0, y1: 1, z0: 0, z1: 1 }, roadIds: ['concord-road', 'example-road'] }],
  footprints: [{ id: 'building', source: 'fixture', bounds: { x0: 0, x1: 5, y0: 0, y1: 8, z0: 0, z1: 5 } }],
  entrances: [{ id: 'door', source: 'fixture', position: [1, 0, 0], footprintId: 'building', destinationId: 'room' }],
  destinations: [{ id: 'room', source: 'fixture', placeId: 'halden' }],
  pedestrianRoutes: [{ id: 'footpath', source: 'fixture', points: [[0, 0, 0], [1, 0, 0]], width: 2 }],
  transitStops: [{ id: station.id, source: 'metro-plan:STATIONS', position: [station.stop[0], 202, station.stop[1]], routeId: 'concord-line' }],
  verticalConnections: [{ id: lift.id, source: 'metro-plan:LIFTS', from: lift.foot, to: lift.head, kind: 'lift' }]
});

assert.equal(validateUrbanInfrastructure(fixture()), true);
const unactivated = fixture();
unactivated.entrances[0].destinationId = null;
assert.equal(validateUrbanInfrastructure(unactivated), true);

for (const mutate of [
  p => { delete p.sidewalks; },
  p => { p.roads[1].id = p.roads[0].id; },
  p => { p.roads[0].points = [[0, 0, 0], [0, 0, 0]]; },
  p => { p.sidewalks[0].roadId = 'missing'; },
  p => { p.intersections[0].roadIds = ['example-road', 'example-road']; },
  p => { p.footprints[0].bounds.x1 = 0; },
  p => { p.entrances[0].destinationId = 'missing'; },
  p => { p.entrances[0].footprintId = 'missing'; },
  p => { p.pedestrianRoutes[0].width = 0; },
  p => { p.transitStops[0].routeId = ''; },
  p => { p.verticalConnections[0].to = p.verticalConnections[0].from; }
]) {
  const plan = fixture();
  mutate(plan);
  assert.throws(() => validateUrbanInfrastructure(plan));
}
console.log('Urban infrastructure interchange: valid records and invalid references rejected');
