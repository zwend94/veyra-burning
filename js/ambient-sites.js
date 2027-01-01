// Where the moving set dressing stands (ambient-motion.js builds it). Data only.
const H = Math.PI / 2;
const VIOLET = 0xa06bff, CHARCOAL = 0x2b2b35, RUST = 0xa8442c, CREAM = 0xe8d8b4, AMBER = 0xe8a23c, TEAL = 0x2f7f78, OCHRE = 0xb9772f, INDIGO = 0x3d3f73;

// Halden Terrace, district coordinates: the arrival gate west of the east pad (posts at x 116.4, z -29.6 and -14.4, beam
// 6 to 10.7). The Dominion flies its colours over the port gate; the Terrace hangs its own warm cloth below them.
// Everything hangs from or stands on the gate, above head height, so there is nothing new to collide with.
export const HALDEN_AMBIENT = {
  id: 'halden-gate', at: [116.4, 0, -22], range: 230,
  pieces: [
    { type: 'flag', at: [0, 10.6, -7.5], yaw: Math.PI, pole: 3.6, length: 2.8, drop: 1.6, colors: [CHARCOAL, VIOLET, CHARCOAL, CHARCOAL], knob: VIOLET },
    { type: 'flag', at: [0, 10.6, 7.5], yaw: 0, pole: 3.6, length: 2.8, drop: 1.6, colors: [CHARCOAL, VIOLET, CHARCOAL, CHARCOAL], knob: VIOLET, phase: 2.1 },
    { type: 'dish', at: [0, 10.7, 0], yaw: 0 },
    { type: 'cowl', at: [-.1, 10.7, -4], band: OCHRE },
    { type: 'cowl', at: [-.1, 10.7, 4], speed: 1.9, phase: .7, band: OCHRE },
    // under the beam, over the street
    { type: 'bunting', at: [0, 5.95, 0], span: 14.4, count: 11, colors: [CREAM, RUST, AMBER, TEAL] },
    // outboard of each post, facing arrivals
    { type: 'drape', at: [.2, 9.4, -9], from: .9, height: 5.8, width: 1.5, colors: [RUST, RUST, CREAM, RUST, RUST] },
    { type: 'drape', at: [.2, 9.4, 9], from: -.9, height: 5.8, width: 1.5, colors: [RUST, RUST, CREAM, RUST, RUST], phase: 1.6 },
  ],
};

// Kharuun, world coordinates on Ashwater's level ground.
export const ASHWATER_AMBIENT = [
  // Marker flags either side of the way in from the pad, and a second, shorter pair by the square.
  { id: 'ashwater-way-in', at: [-40, 0, 1], range: 260, pieces: [
    { type: 'flag', at: [0, 0, -9.5], yaw: .25, pole: 7, length: 3.2, drop: 1.7, colors: [RUST, CREAM, RUST], solid: [.6, 7, .6] },
    { type: 'flag', at: [0, 0, 9], yaw: .25, pole: 6.2, length: 2.8, drop: 1.5, colors: [INDIGO, AMBER, INDIGO], phase: 1.9, solid: [.6, 6.2, .6] },
    { type: 'flag', at: [-22, 0, -17], yaw: .25, pole: 5, length: 2.6, drop: .9, tail: .8, colors: [AMBER, RUST], speed: 5, phase: .8, solid: [.6, 5, .6] },
  ] },
  // The water works' working beam pump and its extractor, north of the condenser.
  { id: 'ashwater-pump', at: [-56, 0, -34], range: 260, pieces: [
    { type: 'pumpjack', at: [0, 0, 0], yaw: H * .15, solid: [7.6, 4.2, 3.6] },
    { type: 'cowl', at: [-4.9, 0, 2.6], speed: 3.1, band: RUST, solid: [1.2, 1.5, 1.2] },
  ] },
];
