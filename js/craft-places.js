// Where the original Blender craft (tools/blender/worlds.py, kharuun.py) stand on
// Elyndra, Chandra, Habes and Kharuun's outer districts. Spots come from tools/forge/find-spots.cjs; `boxes` are
// local [x0,y0,z0,x1,y1,z1] where a model is not one solid block. The props (shore-,
// court-, house-, basin-) are converted CC0 models (tools/intake).
import { withTransport } from './transport-catalog.js';
// Registered transport rows also stand down while their vehicle is promoted to a live entity.
const at = (id, x, z, range, more) => withTransport(Object.freeze({ id, at: [x, z], range, ...more }));
const square = (x, z, half, y0, y1) => [x - half, y0, z - half, x + half, y1, z + half];
const around = (count, radius, turn, make) => Array.from({ length: count }, (_, i) => {
  const a = i * Math.PI * 2 / count + turn;
  return make(Math.cos(a) * radius, Math.sin(a) * radius);
});

// Both pavilions are open: a plinth low enough to step onto, then what stands on it.
const KIOSK = [[-2.2, 0, -2.2, 2.2, .37, 2.2], ...around(6, 2.25, Math.PI / 6, (x, z) => square(x, z, .18, .37, 3)),
  [-.52, .37, -.23, .52, 1.73, .23], [-2, .37, -1.3, -1.35, .83, 1.3], [1.35, .37, -1.3, 2, .83, 1.3]];
const TEA = [[-2.2, 0, -2.2, 2.2, .48, 2.2], ...around(6, 2.35, 0, (x, z) => square(x, z, .16, .48, 3.2)),
  [-.82, .48, -.82, .82, 1.1, .82], [-.95, .48, -2.05, .95, 1.95, -1.87], ...[.25, .5, .75].map(t => square(-2.26 + 1.13 * t, -.02 - 1.93 * t, .3, .48, 1.95))];

export const ELYNDRA_CRAFT = Object.freeze([
  at('elyndra-tide-skiff', -55, 26, 220, { turn: 1 }),
  at('elyndra-survey-cart', -34, 18, 120),
  at('elyndra-tide-lab', 96, 50, 200),
  at('elyndra-sample-bench', 102, 47, 60),
  at('shore-lantern', 100, 54, 80),
  at('shore-bucket', 103, 45, 60),
  at('shore-basket', 99, 46, 60),
  // Kenney CC0 vehicles (tools/intake/sources.mjs KENNEY).
  at('ground-courier-van', -20, 32, 120, { turn: 1 }),
  at('speeder-wing', -48, 40, 120, { turn: 2 }),
]);
export const CHANDRA_CRAFT = Object.freeze([
  at('chandra-civic-courier', -20, 150, 220),
  at('chandra-pod-runner', -34, 110, 120, { turn: 1 }),
  at('chandra-reading-kiosk', -20, 8, 200, { boxes: KIOSK }),
  at('chandra-archive-desk', 62, -10, 60),
  at('court-bench', -24, 14, 80),
  at('court-planter', -15, 14, 80),
  at('court-stool', 59, -10, 60),
  at('ground-delivery-box', -5, 133, 120, { turn: 2 }),
  at('speeder-runabout', -40, 125, 120, { turn: 3 }),
]);
export const HABES_CRAFT = Object.freeze([
  at('habes-court-barge', 414, 292, 220),
  at('habes-court-carriage', 30, 78, 120, { turn: 1 }),
  at('habes-tea-pavilion', 373, -312, 200, { boxes: TEA }),
  at('habes-petition-table', -340, 340, 60),
  at('house-table', 367, -312, 80),
  // On the table top.
  at('house-tea-set', 367, -312, 60, { y: 1.004, solid: false }),
  at('house-vase', 374, -309, 60),
  at('ground-street-taxi', 45, 90, 120, { turn: 1 }),
  at('ground-field-tractor', 62, 70, 120, { turn: 0 }),
  at('ground-circuit-racer', 20, 95, 120, { turn: 3 }),
  at('speeder-dart', 399, 284, 120, { turn: 2 }),
]);
// Irongrave, the Glass Expanse, Redscar, the Forgotten Reach and the green cities.
export const KHARUUN_CRAFT = Object.freeze([
  at('kharuun-ore-lighter', 532, 426, 220, { turn: 0 }),
  at('kharuun-assay-bench', 566, 394, 60, { turn: 0 }),
  at('kharuun-glass-skimmer', 428, -416, 120, { turn: 1 }),
  at('kharuun-wash-shelter', 1130, -146, 200, { turn: 0 }),
  at('kharuun-reach-crawler', 760, -624, 140, { turn: 1 }),
  at('kharuun-survey-tent', 768, -665, 180, { turn: 0 }),
  at('kharuun-court-skiff', 1891, 602, 220, { turn: 1 }),
  at('kharuun-seed-rack', 1628, 572, 60, { turn: 0 }),
  at('basin-cask', 540, 428, 80),
  at('basin-pot', 772, -660, 60),
  at('basin-hand-truck', 558, 396, 80),
  at('ground-flatbed', 545, 440, 120, { turn: 2 }),
  at('speeder-miner', 500, 374, 120, { turn: 2 }),
  at('speeder-freighter', 560, 430, 120, { turn: 1 }),
  at('speeder-twin', 440, -400, 120, { turn: 3 }),
  at('speeder-heavy', 775, -610, 120, { turn: 3 }),
  at('ground-refuse-truck', 1648, 565, 120, { turn: 0 }),
  at('speeder-cargo', 1874, 587, 120, { turn: 3 }),
]);
