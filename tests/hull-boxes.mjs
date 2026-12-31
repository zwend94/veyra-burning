// Node check: moving traffic is solid where it is drawn, however it is turned.
// node tests/hull-boxes.mjs
import { hullBoxes, newBoxes, SLICES } from '../js/hull-boxes.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const b = { min: { x: -4, y: -2, z: -15 }, max: { x: 4, y: 2, z: 15 } };
const inside = (boxes, p) => boxes.some(o => p[0] >= o.x0 && p[0] <= o.x1 && p[1] >= o.y0 && p[1] <= o.y1 && p[2] >= o.z0 && p[2] <= o.z1);
const turn = (a, at) => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, ...at, 1];

let boxes = hullBoxes(b, turn(0, [100, 0, 0]), newBoxes());
ok(boxes.length === SLICES && inside(boxes, [100, 0, 14]) && inside(boxes, [100, 0, -14]), 'the whole keel is solid');
ok(!inside(boxes, [100, 0, 16]) && !inside(boxes, [105, 0, 0]), 'space beside and beyond it is not');
boxes = hullBoxes(b, turn(Math.PI / 4, [0, 0, 0]), boxes);
const d = Math.SQRT1_2 * 10;
ok(inside(boxes, [d, 0, d]) && inside(boxes, [-d, 0, -d]), 'turned 45 degrees, the keel is still solid');
ok(!inside(boxes, [d, 0, -d]), 'and the empty corner of its overall bounds is not');
process.exit(bad ? 1 : 0);
