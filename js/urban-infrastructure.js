// Proposed interchange contract only. The existing district, road, collision,
// navigation, interior and transit systems remain the authorities for play.
// Positions are [x, y, z] in city-world metres; bounds use world coordinates.
//
// Every record has a globally unique id and a source identifying its
// authoritative producer. IDs are references, not new save or merchant IDs.
//
// roads:        {id, source, points, width}
// sidewalks:    {id, source, points, width, roadId}
// intersections:{id, source, bounds, roadIds}
// footprints:   {id, source, bounds}
// entrances:    {id, source, position, footprintId, destinationId}
// destinations: {id, source, placeId}
// pedestrianRoutes: {id, source, points, width}
// transitStops: {id, source, position, routeId}
// verticalConnections: {id, source, from, to, kind}
//
// bounds are {x0,x1,y0,y1,z0,z1}; points contain at least two
// distinct, finite positions. destinationId may be null for an unactivated
// frontage. A routeId on a transit stop is an existing transit authority ID,
// not a pedestrian route reference. Validation establishes shape and local
// references only; it does not establish support, clearance or accessibility.

const categories = [
  'roads', 'sidewalks', 'intersections', 'footprints', 'entrances',
  'destinations', 'pedestrianRoutes', 'transitStops', 'verticalConnections'
];
const finite = n => typeof n === 'number' && Number.isFinite(n);
const text = s => typeof s === 'string' && s.trim().length > 0;
const point = p => Array.isArray(p) && p.length === 3 && p.every(finite);
const bounds = b => b && ['x', 'y', 'z'].every(axis =>
  finite(b[axis + '0']) && finite(b[axis + '1']) && b[axis + '0'] < b[axis + '1']);
const points = ps => Array.isArray(ps) && ps.length >= 2 && ps.every(point) &&
  ps.slice(1).every((p, i) => p.some((n, axis) => n !== ps[i][axis]));
const width = n => finite(n) && n > 0;

export function validateUrbanInfrastructure(plan) {
  if (!plan || typeof plan !== 'object') throw new Error('Invalid urban infrastructure plan');
  const ids = new Set();
  for (const category of categories) {
    if (!Array.isArray(plan[category])) throw new Error(`Missing urban infrastructure category: ${category}`);
    for (const record of plan[category]) {
      if (!record || !text(record.id) || !text(record.source)) throw new Error(`Invalid ${category} identity`);
      if (ids.has(record.id)) throw new Error(`Duplicate urban infrastructure id: ${record.id}`);
      ids.add(record.id);
    }
  }
  const roadIds = new Set(plan.roads.map(r => r.id));
  const footprintIds = new Set(plan.footprints.map(r => r.id));
  const destinationIds = new Set(plan.destinations.map(r => r.id));
  for (const r of plan.roads) {
    if (!points(r.points) || !width(r.width)) throw new Error(`Invalid road: ${r.id}`);
  }
  for (const s of plan.sidewalks) {
    if (!points(s.points) || !width(s.width) || !roadIds.has(s.roadId)) throw new Error(`Invalid sidewalk: ${s.id}`);
  }
  for (const i of plan.intersections) {
    if (!bounds(i.bounds) || !Array.isArray(i.roadIds) || new Set(i.roadIds).size < 2 ||
        i.roadIds.some(id => !roadIds.has(id))) throw new Error(`Invalid intersection: ${i.id}`);
  }
  for (const f of plan.footprints) {
    if (!bounds(f.bounds)) throw new Error(`Invalid footprint: ${f.id}`);
  }
  for (const d of plan.destinations) {
    if (!text(d.placeId)) throw new Error(`Invalid destination: ${d.id}`);
  }
  for (const e of plan.entrances) {
    if (!point(e.position) || !footprintIds.has(e.footprintId) ||
        (e.destinationId !== null && !destinationIds.has(e.destinationId))) throw new Error(`Invalid entrance: ${e.id}`);
  }
  for (const r of plan.pedestrianRoutes) {
    if (!points(r.points) || !width(r.width)) throw new Error(`Invalid pedestrian route: ${r.id}`);
  }
  for (const s of plan.transitStops) {
    if (!point(s.position) || !text(s.routeId)) throw new Error(`Invalid transit stop: ${s.id}`);
  }
  for (const v of plan.verticalConnections) {
    if (!point(v.from) || !point(v.to) || v.from[1] === v.to[1] ||
        !['ramp', 'stairs', 'lift'].includes(v.kind)) throw new Error(`Invalid vertical connection: ${v.id}`);
  }
  return true;
}
