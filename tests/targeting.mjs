// Node check: the target button reaches every contact in turn.
// node tests/targeting.mjs
import { createCycler, CYCLE_HOLD } from '../js/targeting.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const found = [{ e: 'b', s: 2 }, { e: 'a', s: 3 }, { e: 'd', s: 0 }, { e: 'c', s: 1 }], ahead = { x: 0, y: 0, z: -1 };
const walk = (pick, n, cur = null, t = 0, dir = ahead) => { const out = []; for (let i = 0; i < n; i++) { cur = pick(found, cur, dir, t += .4); out.push(cur); } return out; };

ok(walk(createCycler(), 6).join('') === 'abcdab', 'repeated presses walk every contact by score, then start over');
let pick = createCycler(); walk(pick, 3);
ok(pick(found, 'c', ahead, 1.2 + CYCLE_HOLD + .1) === 'a', 'after a pause the walk starts from the best again');
pick = createCycler(); walk(pick, 3);
ok(pick(found, 'c', { x: 1, y: 0, z: 0 }, 1.6) === 'a', 'looking elsewhere starts the walk again');
ok(createCycler()([{ e: 'a', s: 1 }], 'a', ahead, 0) === null, 'with one contact already selected, nothing changes');
ok(createCycler()([], null, ahead, 0) === null, 'no contacts, no target');
process.exit(bad ? 1 : 0);
