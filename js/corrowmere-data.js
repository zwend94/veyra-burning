// Corrowmere: the pilots' isle east of Habes's royal island, reached by the
// Long Mole. Pure data and maths, no three.js. World metres on the same Habes
// surface; `C` is the isle's centre and local points are written [u, v] from it.
export const C = [1430, 760], SEA = -22;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
export const W = (u, v) => [C[0] + u, C[1] + v];

// ------------------------------------------------------------ roads: [u, v, height]
export const MOLE = [[-870, -430, 0], [-490, -250, -12]];
export const ISLE_GRADES = [
  [[-490, -250, -12], [-446, -182, -12], [-431, -118, -12.5], [-431, -100, -12.5]],
  [[-250, 55, 1], [-205, 78, 6], [-160, 100, 12], [-118, 112, 14], [-55, 185, 9], [0, 212, 5], [60, 214, 4], [165, 236, 5], [262, 200, 8], [322, 142, 10], [420, 40, 5], [468, -90, -4], [512, -170, -9], [520, -238, -12]],
  [[-250, 55, 1], [-224, 40, 4], [-206, -8, 12], [-150, -62, 28], [-66, -98, 48], [26, -76, 68], [104, -92, 86], [186, -106, 106], [222, -160, 124], [196, -196, 135], [160, -180, 142]],
];
// A foot trail only: too steep for a runabout, and the short way down to the ruins.
export const TRAIL = [[196, -196, 135], [262, -236, 104], [330, -206, 74], [372, -258, 48], [400, -300, 34], [448, -296, 14], [488, -278, -4], [508, -260, -12]];
const boxOf = (run, pad) => [Math.min(...run.map(p => p[0])) - pad, Math.max(...run.map(p => p[0])) + pad, Math.min(...run.map(p => p[1])) - pad, Math.max(...run.map(p => p[1])) + pad];
// Each leg is its own row with the reach of its shoulder, so far ground costs four comparisons.
const RUNS = [...ISLE_GRADES.map(r => [r, 6.5, 24]), [TRAIL, 2.2, 11]].map(([run, half, fade]) => [run, half, fade, boxOf(run, half + fade)]);
const outside = (b, u, v) => u < b[0] || u > b[1] || v < b[2] || v > b[3];
const toWorld = run => run.map(([u, v]) => W(u, v));
export const ISLE_ROADS = [toWorld(MOLE), ...ISLE_GRADES.map(toWorld)];
export const ISLE_TRAIL = toWorld(TRAIL);
export const MOLE_HALF = 7.4;

function nearest(run, u, v) {
  let d = 1e9, y = 0;
  for (let i = 1; i < run.length; i++) {
    const [a, b, h] = run[i - 1], [c, e, k] = run[i], dx = c - a, dz = e - b, t = clamp(((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz), 0, 1), q = Math.hypot(u - a - dx * t, v - b - dz * t);
    if (q < d) { d = q; y = h + (k - h) * t; }
  }
  return [d, y];
}
// Distance to the nearest isle road or trail; anything beyond a road's shoulder reads as far away.
export function isleRoad(u, v) { let d = 1e9; for (const [run, , , b] of RUNS) if (!outside(b, u, v)) d = Math.min(d, nearest(run, u, v)[0]); return d; }

// ------------------------------------------------------------ the town of Lanthorn: four terraces stepping down to the harbour
export const TOWN = { u0: -480, u1: -250, v0: -104, v1: 128 };
export const TERRACES = [{ u: -480, y: -19 }, { u: -438, y: -12.5 }, { u: -392, y: -6 }, { u: -340, y: 1 }]; // west edge of each level
// Ways up between levels: [v centre, half width, run in metres]. The two end ramps are drivable, the middle is a broad stair.
export const RAMPS = [[-94, 5.5, 30], [15, 6, 15], [118, 5.5, 30]];
export function townHeight(u, v) {
  let y = TERRACES[0].y;
  for (let i = 1; i < TERRACES.length; i++) {
    const { u: edge, y: top } = TERRACES[i], below = TERRACES[i - 1].y; let f = u >= edge ? 1 : 0;
    for (const [c, half, run] of RAMPS) if (Math.abs(v - c) <= half) f = clamp((u - (edge - run)) / run, 0, 1);
    if (f > 0) y = Math.max(y, mix(below, top, f));
  }
  return y;
}
export const inTown = (u, v, pad = 0) => u > TOWN.u0 - pad && u < TOWN.u1 + pad && v > TOWN.v0 - pad && v < TOWN.v1 + pad;

// ------------------------------------------------------------ other level ground: u, v, flat radius, fade, height
export const FLATS = [
  { id: 'sallow', u: -118, v: 118, r: 40, fade: 34, y: 14 },
  { id: 'estate', u: 60, v: 290, r: 92, fade: 42, y: 4 },
  { id: 'baths', u: 342, v: 144, r: 60, fade: 40, y: 10 },
  { id: 'lamp', u: 150, v: -178, r: 27, fade: 46, y: 142 },
  { id: 'struck', u: 528, v: -262, r: 38, fade: 34, y: -12 },
  { id: 'landfall', u: -490, v: -250, r: 14, fade: 30, y: -12 },
];
const bump = (u, v, cu, cv, su, sv = su) => Math.exp(-(((u - cu) / su) ** 2 + ((v - cv) / sv) ** 2));
// 0 at the shoreline, below 1 inland, above 1 at sea.
export function shoreRatio(u, v) {
  const d = Math.hypot(u, v); if (d < 1) return 0; const a = Math.atan2(v, u), cx = u / d / 690, cz = v / d / 505;
  return d * Math.hypot(cx, cz) / (1 + .06 * Math.sin(a * 3 + 1.1) + .045 * Math.sin(a * 5 + .4) + .02 * Math.sin(a * 11));
}
// Lanthorn's harbour: a round bay bitten out of the west coast.
const bay = (u, v) => (v > TOWN.v0 && v < TOWN.v1 ? +(u < TOWN.u0) : smooth((TOWN.u0 + 24 - u) / 24)) * smooth((158 - Math.hypot((u + 560) * .82, (v - 12) * .98)) / 26);
function natural(u, v) {
  const q = shoreRatio(u, v); if (q > 1.14) return -34; if (q > 1) return SEA - 12 * smooth((q - 1) / .12);
  const a = Math.atan2(v, u), cliff = smooth(Math.cos(a + 1.05) * 1.6), land = smooth((1 - q) / mix(.27, .085, cliff));
  const roll = 7 * Math.sin(u * .013 + 1) * Math.cos(v * .015) + 4 * Math.sin((u + v) * .027) + 1.6 * Math.sin(u * .061 - v * .043);
  const hills = 146 * bump(u, v, 160, -170, 175, 150) + 62 * bump(u, v, -70, -250, 130, 95) + 46 * bump(u, v, 352, -60, 95, 120) + 24 * bump(u, v, -300, 250, 120, 80) + 20 * bump(u, v, 210, 330, 80, 60);
  const crag = (Math.abs(Math.sin(u * .037 + 1.3 * Math.sin(v * .021))) + Math.abs(Math.sin(v * .043 - u * .017))) * 7 * smooth((hills - 34) / 60);
  return SEA + land * (30 + 12 * cliff + roll + hills + crag);
}
// The isle's own surface, or null where there is only sea.
export function isleHeight(x, z) {
  const u = x - C[0], v = z - C[1];
  if (u < -900 || u > 860 || v < -640 || v > 640) return null;
  if (inTown(u, v)) return townHeight(u, v);
  let y = natural(u, v);
  const b = bay(u, v); if (b > 0) y = mix(y, -30, b);
  for (const f of FLATS) { const d = Math.hypot(u - f.u, v - f.v); if (d < f.r + f.fade) y = mix(f.y, y, smooth((d - f.r) / f.fade)); }
  for (const [run, half, fade, b] of RUNS) { if (outside(b, u, v)) continue; const [d, h] = nearest(run, u, v); if (d < half + fade) y = mix(h, y, smooth((d - half) / fade)); }
  // Ground outside the town wall eases into the terraces.
  if (u >= TOWN.u0 && inTown(u, v, 34)) { const eu = Math.max(0, u - TOWN.u1), ev = Math.max(TOWN.v0 - v, v - TOWN.v1, 0), d = Math.hypot(eu, ev); y = mix(townHeight(clamp(u, TOWN.u0 + 1, TOWN.u1 - 1), clamp(v, TOWN.v0 + 13, TOWN.v1 - 13)), y, smooth(d / 34)); for (const [run, half, fade, b] of RUNS) { if (outside(b, u, v)) continue; const [q, h] = nearest(run, u, v); if (q < half + fade * .5) y = mix(h, y, smooth((q - half) / (fade * .5))); } }
  if (u > -478 || v > -240 || v < -442) return y;
  const [d, h] = nearest(MOLE, u, v); if (d < MOLE_HALF + .8) y = Math.max(y, mix(h, y, smooth((d - MOLE_HALF) / .8)));
  return y;
}
export const moleGrade = (x, z) => nearest(MOLE, x - C[0], z - C[1]);
export const onMole = (x, z) => nearest(MOLE, x - C[0], z - C[1])[0] <= MOLE_HALF;
// Jetties on the harbour front: [v centre, half width, reach west of the quay].
export const PIERS = [[-52, 2.6, 52], [22, 3.2, 66], [84, 2.6, 46]];
export const onPier = (x, z) => { const u = x - C[0], v = z - C[1]; return u <= TOWN.u0 + 1 && PIERS.some(([c, h, l]) => Math.abs(v - c) < h && u > TOWN.u0 - l); };
export const isleDry = (x, z) => { if (onPier(x, z)) return true; const y = isleHeight(x, z); return y != null && y > SEA + .4 && (onMole(x, z) || shoreRatio(x - C[0], z - C[1]) < 1.06); };

// ------------------------------------------------------------ limits. On foot or driving: dry ground. In the air: a wide lane over the strait.
export function isleFence(p, flying) {
  const u = p.x - C[0], v = p.z - C[1];
  if (flying) {
    const L = Math.hypot(...C), t = clamp((p.x * C[0] + p.z * C[1]) / (L * L), 0, 1), cx = C[0] * t, cz = C[1] * t, r = mix(840, 780, t), d = Math.hypot(p.x - cx, p.z - cz);
    if (d > r) { p.x = cx + (p.x - cx) * r / d; p.z = cz + (p.z - cz) * r / d; } return;
  }
  if (isleDry(p.x, p.z)) return;
  // Step back toward the mole while beside it, otherwise inland.
  const [a, b] = MOLE, dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((u - a[0]) * dx + (v - a[1]) * dz) / (dx * dx + dz * dz), 0, 1), mu = a[0] + dx * t, mv = a[1] + dz * t, md = Math.hypot(u - mu, v - mv);
  if (md < 60 || Math.hypot(u, v) > 700) { const k = Math.min(1, (MOLE_HALF - .1) / Math.max(.01, md)); p.x = C[0] + mu + (u - mu) * k; p.z = C[1] + mv + (v - mv) * k; return; }
  const d = Math.hypot(u, v) || 1; for (let s = .5; s < d; s += .5) { const x = p.x - u / d * s, z = p.z - v / d * s; if (isleDry(x, z)) { p.x = x; p.z = z; return; } }
}

// ------------------------------------------------------------ people, papers, trades and finds (local [u, v])
export const SPOTS = Object.freeze({
  ansa: [-271, 16], roll: [-257.6, 20.5], perrin: [-262, 6], imre: [-292, -65], infirmary: [-302, -70], inn: [-295, 101.8], table: [-308.6, 97.2], chandlery: [-413.6, -46], tully: [-416.5, 50.5], ines: [-364.9, -78], cellar: [-140, 131], vesna: [-112, 126], cathal: [60, 296], linnet: [122.5, 288], study: [84, 311], maze: [-3, 293],
  warden: [150, -187], glass: [160.2, -179.6], dead: [553, -256], baths: [350, 152], loft: [-377.2, 62], board: [-307.2, 39.6], blend: [-104, 134], ferry: [-474, 28.5],
  struckline: [508, -286.6], wreck: [-509, 304], grotto: [410, 200], etched: [142, -194], bell: [-486, -262],
});
export const spotXZ = k => W(...SPOTS[k]);
// Shore lamps for the round; the fourth burns only after the Struck Quay lamp is relit.
export const LAMPS = [
  { id: 'gate', name: 'Mole Gate lamp', at: [-474, -262] }, { id: 'quay', name: 'Harbour lamp', at: [-466, 108] },
  { id: 'point', name: 'Ashvale Point lamp', at: [118, 366] }, { id: 'steam', name: 'Emberwell lamp', at: [372, 96] },
  { id: 'struck', name: 'Struck Quay lamp', at: [556, -252], late: true },
];
export const ISLE_PLACES = [
  { id: 'lanthorn', name: 'Lanthorn', at: [-300, 30], pad: [-268, -38], spawn: [-284, -18], ext: 150, folk: 12, blurb: 'The old pilots\u2019 port. Four lime-washed terraces above a harbour that taught the Lantern Drift by heart.' },
  { id: 'ashvale-house', name: 'Ashvale House', at: [60, 290], pad: [60, 236], spawn: [44, 250], ext: 100, folk: 4, blurb: 'The Regent\u2019s family estate: a gallery, an orangery and a hedge maze open to anyone who can find the middle.' },
  { id: 'emberwell', name: 'Emberwell Baths', at: [332, 134], pad: [302, 116], spawn: [320, 124], ext: 60, folk: 3, blurb: 'Hot springs in a terraced pool hall. The water comes up warm from under the fell.' },
  { id: 'drift-lamp', name: 'Lampfell Station', at: [150, -178], pad: [143, -168.5], spawn: [156, -168], ext: 42, folk: 0, blurb: 'The highest of the drift lamps, and the glass that watches the others.' },
];
export const ISLE_CHART = [
  ['lanthorn-guildhall', 'Pilots\u2019 Guildhall', 'The roll of every pilot on the closed register, and the lamp levy beside it.', [-268, 16]],
  ['lanthorn-infirmary', 'Lanthorn Infirmary', 'Eight beds and a free door.', [-296, -66]],
  ['lanthorn-harbour', 'Lanthorn Harbour', 'Skiffs, nets and the ferry stage.', [-462, 15]],
  ['sallow-terraces', 'Sallow Terraces', 'A growers\u2019 cooperative of vines and one very old press.', [-118, 118]],
  ['struck-quay', 'The Struck Quay', 'The harbour that was taken out of the charter, and then out of the maps.', [528, -262]],
  ['ashvale-maze', 'Ashvale Maze', 'A hedge maze laid out for a child who wanted to be lost.', [-3, 293]],
];

// ------------------------------------------------------------ The Dark Lamp: pure story state in G.flags.corrowmere
// 0 not begun, 1 read the levy roll, 2 sight the lamps from Lampfell, 3 inspect the dead lamp, 4 read the Ashvale study book,
// 5 hear the infirmary, 6 decide in the guildhall, 7 relight the lamp, 8 closed.
export const ENDINGS = Object.freeze({ audit: 'audit', trust: 'trust', quiet: 'quiet' });
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
export const FINDS = ['maze', 'struckline', 'wreck', 'grotto', 'etched'];
export function cleanIsle(raw) {
  const a = plain(raw) ? raw : {}, choice = Object.hasOwn(ENDINGS, a.choice) ? a.choice : null; let step = int(a.step, 8); if (step >= 7 && !choice) step = 6;
  const r = plain(a.round) ? a.round : {}, b = plain(a.blend) ? a.blend : {};
  return { step, choice: step >= 7 ? choice : null, finds: int(a.finds, 31), round: { day: int(r.day, 1e6), n: int(r.n, 99), best: Number.isFinite(r.best) && r.best > 0 && r.best < 3600 ? r.best : 0 }, blend: { day: int(b.day, 1e6), good: int(b.good, 9999) }, lesson: int(a.lesson, LESSONS), skiff: cleanSkiff(a.skiff) };
}
const NEXT = { accept: 0, roll: 1, sight: 2, inspect: 3, book: 4, hear: 5, decide: 6, relight: 7 };
export function isleAct(raw, action, arg) {
  const s = cleanIsle(raw); if (NEXT[action] !== s.step) return null;
  if (action === 'sight' && arg !== 'struck') return null;
  if (action === 'decide') { if (!Object.hasOwn(ENDINGS, arg)) return null; s.choice = arg; }
  s.step++; return s;
}
export const GOALS = [null, ['Read the lamp levy roll in the Guildhall', 'roll'], ['Find the lamp that does not burn, from the glass on Lampfell', 'glass'], ['Inspect the dead lamp on the Struck Quay', 'dead'], ['Read the estate book in the Ashvale study', 'study'],
  ['Ask at the Lanthorn infirmary who pays for it', 'imre'], ['Tell Ansa Corrow what should be done', 'ansa'], ['Relight the lamp on the Struck Quay', 'dead']];

// ------------------------------------------------------------ The Last Skiff: 0 not begun, 1 fetch the nameplate, 2 choose, 3 launched
export const SKIFF = Object.freeze({
  ferry: { label: 'Put her on the ferry run to Tessivar', text: 'The last closed-register skiff now carries anyone with a coat across the strait. Her hull was drawn for secrets. She is mostly full of cabbages.' },
  school: { label: 'Give her to the school', text: 'Twelve children share one tiller. They have already painted a second name under the first, and nobody is going to scrape it off.' },
  roll: { label: 'Hang her in the Guildhall', text: 'She hangs dry over the roll of names, where the families can stand under her. Tully says a boat indoors is a sad thing. Tully visits every week.' },
});
function cleanSkiff(raw) { const a = plain(raw) ? raw : {}, choice = Object.hasOwn(SKIFF, a.choice) ? a.choice : null; let step = int(a.step, 3); if (step === 3 && !choice) step = 2; return { step, choice: step === 3 ? choice : null }; }
export function skiffAct(raw, action, arg) {
  const s = cleanSkiff(raw);
  if (action === 'accept' && s.step === 0) return { step: 1, choice: null };
  if (action === 'plate' && s.step === 1) return { step: 2, choice: null };
  if (action === 'launch' && s.step === 2 && Object.hasOwn(SKIFF, arg)) return { step: 3, choice: arg };
  return null;
}
// ------------------------------------------------------------ the Drift by heart: a chain of lamp calls to repeat back, longer each time
export const LESSONS = 3;
export const CALLS = ['Two long', 'One short', 'Long, short, long', 'Three short'];
export function lessonChain(level, seed) { const out = []; let x = (Math.imul(seed + 1, 2654435761) ^ (level + 1) * 40503) >>> 0; for (let i = 0; i < 3 + level; i++) { x = (Math.imul(x ^ x >>> 13, 1274126177) + 97) >>> 0; let k = (x >>> 9) % CALLS.length; if (i && k === out[i - 1]) k = (k + 1) % CALLS.length; out.push(k); } return out; }

// ------------------------------------------------------------ the lamp round: visit every burning shore lamp, in any order, against the tide
export const ROUND_TIERS = [['Gold', 210, 220], ['Silver', 300, 150], ['Bronze', 420, 95]]; // name, seconds, credits
export const ROUND_FULL = 2;
export const roundLamps = step => LAMPS.filter(l => !l.late || step === 8);
export const roundPay = (t, n, bonus) => { const tier = ROUND_TIERS.find(q => t <= q[1]); return { tier: tier?.[0] || 'Late', credits: Math.round((tier ? tier[2] : 45) * (n < ROUND_FULL ? 1 : .4) * (bonus ? 1.25 : 1)) }; };

// ------------------------------------------------------------ the day's blend at Sallow Terraces: match an order to one of three casks
const TRAITS = [['dry', 'sweet'], ['light', 'heavy'], ['young', 'old']];
const ORDERS = [
  [['dry', 'light', 'old'], 'a carrier crew that will drink it eleven days out, in thin air, with salt fish'],
  [['sweet', 'heavy', 'young'], 'a wedding on the upper terrace: children at the table, cake after, nothing kept for next year'],
  [['dry', 'heavy', 'old'], 'the Guildhall\u2019s winter roll-call, taken standing, beside a very hot stove'],
  [['sweet', 'light', 'old'], 'the infirmary: a spoonful at night, for patients who cannot face much'],
  [['dry', 'light', 'young'], 'the harbour stalls at noon, sold by the cup to people who still have work to do'],
  [['sweet', 'heavy', 'old'], 'the Regent\u2019s table, to be poured once and talked about for a week'],
];
export function blendDay(day) {
  const h = n => { let x = Math.imul(day + n * 97 + 11, 2654435761) >>> 0; x ^= x >>> 15; return x >>> 0; }, [want, who] = ORDERS[h(1) % ORDERS.length], flip = i => want.map((t, k) => (k === i ? TRAITS[k][TRAITS[k][0] === t ? 1 : 0] : t));
  const a = h(2) % 3, b = (a + 1 + h(3) % 2) % 3, casks = [want, flip(a), flip(b)], turn = h(4) % 3; const order = casks.map((_, i) => casks[(i + turn) % 3]);
  return { who, casks: order, right: order.indexOf(want) };
}
