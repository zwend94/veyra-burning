// Catalogue additions use the existing yards, flight specs and hangar roles.
// Wings and tail planes are in the hull's own metre-scale X/Z coordinates.
const cinder = 'space/cinder', zenith = 'space/zenith', ashwater = 'kharuun-orbit/dry-measure',
  chandran = 'chandra-orbit/chandra-parallax', elyndran = 'elyndra-orbit/open-water-station',
  habesian = 'habes-orbit/marrowlight-exchange';
const pair = (x, y, z) => [[-x, y, z], [x, y, z]];
const engines = (x, y, z, radius) => pair(x, y, z).map(p => [...p, radius]);

function fighter(name, tier, role, yard, price, stats, frame) {
  const { r, max, boost, accel, turn, hull, shield, missiles, ...tuning } = stats;
  return {
    ...tuning, name, tier, hangarRole: role, yard, kind: 'Starfighter', price,
    r, max, boost, accel, turn, hull, shield, missiles, space: true,
    factoryPaint: frame.paint, cam: r * 3.3, rest: frame.rest, half: frame.half, seatY: frame.seatY,
    guns: frame.guns, engines: frame.engines, sale: { facilities: frame.facilities }, desc: frame.desc, frame,
  };
}

export const STARFIGHTERS = Object.freeze({
  rill: fighter('Rill', 1, 'interceptor', 'kharuun', 12400, {
    r: 5.5, max: 119, boost: 265, accel: 3.4, turn: 1.92, hull: 79, shield: 58, missiles: 2, boostTime: 4.1,
  }, {
    paint: [0xbebc9b, 0x53667d, 0x57a7a1, 0x2b333c], layout: 'runners',
    rest: 1.75, half: [4.5, 5], seatY: .64, nose: 4.9, tail: 4.35, body: 1.12,
    wing: [[.8,-2.6],[4.42,.22],[4.28,1.7],[2.14,2.7],[1.05,3.18]], tailplane: [[1.6,2.15],[3.05,3.45],[1.25,3.72]],
    guns: pair(1.2, -.05, -3.12), engines: engines(1.68, -.08, 4.4, .51), facilities: [cinder, ashwater, 'city/halden'],
    desc: 'Kharuun canal guard interceptor. It changes headings quickly and sprints between posts, with a thin shield and a two-missile rack.',
  }),
  saltfin: fighter('Saltfin', 1, 'escort', 'veyran', 14800, {
    r: 6.05, max: 96, boost: 192, accel: 2.45, turn: 1.62, hull: 122, shield: 88, missiles: 5, boostTime: 7.5, screen: .93,
  }, {
    paint: [0xc0bab0, 0x7c4433, 0xe7b45e, 0x332e2d], layout: 'keel',
    rest: 2.03, half: [4.62, 5.55], seatY: .75, nose: 5.42, tail: 4.8, body: 1.43,
    wing: [[1.2,-3.06],[4.2,-.86],[4.48,.35],[4.1,2.86],[1.1,3.56]], tailplane: [[1.3,2.2],[3.6,3.73],[3.36,4.2],[1.5,4.18]],
    guns: pair(2.53, -.12, -2.05), engines: engines(2.52, -.15, 4.52, .56), facilities: [cinder, ashwater, 'city/anchorage'],
    desc: 'A long-watch escort with efficient drives and good shield endurance. It stays with a convoy through repeated short engagements.',
  }),
  lanternwing: fighter('Lanternwing', 2, 'recon', 'elyndran', 23500, {
    r: 6.6, max: 123, boost: 244, accel: 2.85, turn: 1.77, hull: 85, shield: 125, missiles: 2, boostTime: 6, sensor: 1.36, lockRange: 2980, lock: 1.05,
  }, {
    paint: [0x879eb4, 0x395b54, 0xc6dbd4, 0x253137], layout: 'sensor-pod',
    rest: 2.2, half: [5.42, 6.05], seatY: .86, nose: 5.85, tail: 5.2, body: 1.06, scanner: true,
    wing: [[.9,-1.3],[3.2,-3.15],[5.34,-1.65],[4.92,.38],[2.18,2.84],[.92,3.28]], tailplane: [[1.1,3.1],[2.42,4.45],[2.8,5.04],[1.45,4.85]],
    guns: [[0,-.67,-4.22]], engines: engines(3.43, -.05, 4.27, .47), facilities: [cinder, elyndran],
    desc: 'An Elyndran survey fighter with an oversized sensor aperture. Its first lock comes quickly, and its single cannon is for safe withdrawal.',
  }),
  quarry: fighter('Quarry', 2, 'bomber', 'frontier', 28500, {
    r: 7.5, max: 87, boost: 175, accel: 1.78, turn: 1.02, hull: 199, shield: 122, missiles: 13, warhead: 1.28, reload: 11, power: .88,
  }, {
    paint: [0x909381, 0x625143, 0xcf8d3b, 0x302b28], layout: 'magazine',
    rest: 2.65, half: [5.74, 6.6], seatY: 1.02, nose: 6.22, tail: 5.75, body: 1.8, pylons: true,
    wing: [[1.5,-3.35],[3.62,-3.12],[5.62,-1.95],[5.5,1.72],[3.59,2.63],[1.65,3.4]], tailplane: [[1.45,3.11],[3.9,3.7],[3.9,4.69],[1.55,4.98]],
    guns: pair(4.25, -.22, -3.11), engines: engines(3.7, -.19, 5.85, .72), facilities: [cinder, zenith, ashwater],
    desc: 'An industrial strike conversion with deep external magazines. Its heavy payload needs a long reload and a fighter screen.',
  }),
  cutwater: fighter('Cutwater', 3, 'superiority', 'chandran', 58400, {
    r: 6.9, max: 111, boost: 228, accel: 2.78, turn: 1.8, hull: 172, shield: 146, missiles: 8, power: 1.12, heatMul: .88,
  }, {
    paint: [0x949aaf, 0x435f8a, 0xc4cee5, 0x2b3344], layout: 'vanes',
    rest: 2.32, half: [5.68, 6.55], seatY: .84, nose: 6.41, tail: 5.65, body: 1.35,
    wing: [[1.1,-2.65],[4.8,-4.94],[5.58,-3.71],[4.38,.46],[3.32,2.74],[1.1,3.4]], tailplane: [[1.55,3.1],[3.7,4.84],[3.41,5.3],[1.43,4.91]],
    guns: pair(3.51, .04, -4.19), engines: engines(2.77, .08, 5.67, .66), facilities: [cinder, zenith, chandran],
    desc: 'Chandran forward-swept superiority fighter. Efficient weapon cooling favors repeat passes, and the wing roots tolerate tight turns.',
  }),
  gavel: fighter('Gavel', 3, 'bomber', 'habesian', 69900, {
    r: 8, max: 92, boost: 198, accel: 1.83, turn: 1.15, hull: 218, shield: 188, missiles: 15, warhead: 1.43, reload: 12, resist: .9,
  }, {
    paint: [0x6c797c, 0x7b5f62, 0xcfada7, 0x262732], layout: 'strike-rails',
    rest: 2.9, half: [6.42, 6.65], seatY: 1.1, nose: 6.36, tail: 6.1, body: 1.77, pylons: true,
    wing: [[1.5,-2.9],[3.64,-3.22],[4.35,-.86],[6.3,-.56],[6,1.58],[4.84,2.49],[1.65,3.36]],
    tailplane: [[1.52,4.01],[4.74,4.06],[5.3,5.2],[1.57,5.7]],
    guns: [[0,-.48,-5.72], ...pair(4.61,-.28,-1.16)], engines: [...engines(3.25,-.18,6.05,.72), [0,.62,5.94,.5]],
    facilities: [cinder, zenith, habesian],
    desc: 'A Habesian shipyard bomber with three drives and a ventral strike rail. It delivers heavier ordnance than Quarry and takes longer to reload.',
  }),
  northglass: fighter('Northglass', 4, 'interceptor', 'elyndran', 124000, {
    r: 7.35, max: 144, boost: 291, accel: 3.55, turn: 1.78, hull: 139, shield: 171, missiles: 6, boostTime: 5.4, sensor: 1.44, lockRange: 3100, lock: .94,
  }, {
    paint: [0xafbbc3, 0x2d5f66, 0x79d1cc, 0x1e353e], layout: 'sensors',
    rest: 2.3, half: [5.18, 7.08], seatY: .86, nose: 6.95, tail: 6.75, body: 1.26, scanner: true,
    wing: [[.96,-3.45],[2.67,-4.23],[5.04,-2.81],[4.71,-1.72],[3.16,1.46],[.98,3.72]],
    tailplane: [[1.23,3.24],[4.64,4.77],[4.77,5.47],[2.52,5.7],[1.35,5.25]],
    guns: pair(2.31, -.24, -4.12), engines: [...engines(2.23, .05, 6.72, .55), [0,.13,6.5,.66]],
    facilities: [cinder, zenith, elyndran],
    desc: 'A long-range interceptor developed for Elyndran survey escorts. It makes the first pass with strong sensors and speed, at the cost of armor and sustained fire.',
  }),
  breakreef: fighter('Breakreef', 4, 'superiority', 'kharuun', 148000, {
    r: 8.7, max: 101, boost: 207, accel: 1.86, turn: 1.1, hull: 315, shield: 228, missiles: 10, power: 1.22, twin: 2, boostTime: 4.8, resist: .85,
  }, {
    paint: [0xb0a287, 0x80523b, 0xe9bc79, 0x3c3531], layout: 'armor',
    rest: 3.12, half: [7.14, 7.2], seatY: 1.45, nose: 6.82, tail: 6.62, body: 2.05, pylons: true,
    wing: [[1.9,-3.82],[4.41,-4.08],[6.94,-2.66],[7.0,.56],[5.95,2.85],[3.76,3.96],[1.87,4.06]],
    tailplane: [[1.75,3.8],[5.42,4.95],[5.12,6.32],[1.7,6.1]],
    guns: [...pair(2.83,.08,-4.44), ...pair(5.8,-.15,-3.45)], engines: [...engines(2.65,-.38,6.39,.86), ...engines(5.01,-.19,5.81,.64)],
    facilities: [cinder, zenith, ashwater],
    desc: 'Kharuun heavy assault fighter with paired batteries and reinforced plating. It holds in contested airspace but needs escorts to catch fast interceptors.',
  }),
});
