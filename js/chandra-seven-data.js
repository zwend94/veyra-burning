// Sevenbridge: Chandra's canal city, south of Votive by the Common Avenue.
// Pure data and maths, no three.js. World metres on the Chandra surface; local
// points are written [u, v] from the city's centre, u east and v south.
export const C = [0, 1476], STREET = 4, WATER = 2.1, BED = .4;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const W = (u, v) => [C[0] + u, C[1] + v];

// ------------------------------------------------------------ canals and the seven bridges
export const CITY = { u0: -290, u1: 290, v0: -250, v1: 262 };
export const CANALS = [{ u0: -290, u1: 290, v0: -70, v1: -54 }, { u0: -290, u1: 290, v0: 83, v1: 99 }, { u0: -8, u1: 8, v0: -54, v1: 83 }]; // Long Canal, Kiln Canal, the Cut
export const inCanal = (u, v, pad = 0) => CANALS.some(c => u > c.u0 - pad && u < c.u1 + pad && v > c.v0 - pad && v < c.v1 + pad);
// Four banks: north, market island (west), stage island (east), south. Two of them have an odd number of bridges,
// so the whole set can be crossed once each only by starting on one of those and ending on the other.
export const BANKS = ['Station side', 'Market Island', 'Stage Island', 'Kilnside'];
export const BRIDGES = [
  { id: 'lantern', name: 'Lantern Bridge', at: [-58, -62], ns: true, banks: [0, 1] }, { id: 'copper', name: 'Copper Bridge', at: [-202, -62], ns: true, banks: [0, 1] },
  { id: 'overture', name: 'Overture Bridge', at: [94, -62], ns: true, banks: [0, 2] }, { id: 'quarrel', name: 'Quarrel Bridge', at: [0, 20], ns: false, banks: [1, 2] },
  { id: 'cooper', name: 'Tilers\u2019 Bridge', at: [-112, 91], ns: true, banks: [1, 3] }, { id: 'letter', name: 'Letter Bridge', at: [58, 91], ns: true, banks: [2, 3] }, { id: 'last', name: 'Last Light Bridge', at: [202, 91], ns: true, banks: [2, 3] },
];
export const BRIDGE_HALF = 4.6, REACH = 19, RISE = 2.3; // half width, half length of the hump, crown height
export function bridgeAt(u, v) {
  for (let i = 0; i < BRIDGES.length; i++) { const b = BRIDGES[i], a = b.ns ? v - b.at[1] : u - b.at[0], c = b.ns ? u - b.at[0] : v - b.at[1]; if (Math.abs(c) <= BRIDGE_HALF && Math.abs(a) <= REACH) return [i, a]; }
  return null;
}
const deck = a => STREET + RISE * (1 + Math.cos(Math.PI * a / REACH)) / 2;
export const bankOf = (u, v) => (v < -62 ? 0 : v > 91 ? 3 : u < 0 ? 1 : 2);

// ------------------------------------------------------------ ways in and out: [u, v, height]
export const AVENUE = [[125, 84], [152, 150], [150, 262], [112, 420], [46, 590], [0, 740], [0, 900], [0, 1226]]; // world x, z; follows the ground
export const PATHS = [
  [[266, -78, 4], [294, -74, 4], [330, -66, 9], [392, -22, 18], [436, 44, 24], [446, 118, 26], [418, 186, 30]], // into the Glasswood
  [[-266, 106, 4], [-294, 109, 4], [-330, 112, 3], [-392, 84, 0], [-430, 30, -2]], // to the clay pits
  [[446, 118, 26], [500, 150, 34], [540, 214, 40]],
];
// Nearest point of a run: distance, with the height there left in segY. Called for every ground sample, so it makes no arrays.
let segY = 0;
function seg(run, u, v) {
  let d = 1e9, near = Infinity; segY = 0; // near: d squared, a hair wide
  for (let i = 1; i < run.length; i++) {
    const p = run[i - 1], q = run[i], a = p[0], b = p[1], h = p[2] ?? 0, k = q[2] ?? 0, dx = q[0] - a, dz = q[1] - b;
    const t = clamp(((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz), 0, 1), ou = u - a - dx * t, ov = v - b - dz * t;
    if (ou * ou + ov * ov > near) continue;
    const e = Math.hypot(ou, ov); if (e < d) { d = e; near = e * e * 1.000001; segY = h + (k - h) * t; }
  }
  return d;
}
const REACHES = PATHS.map(p => { const u = p.map(q => q[0]), v = p.map(q => q[1]); return [Math.min(...u) - 30, Math.max(...u) + 30, Math.min(...v) - 30, Math.max(...v) + 30]; });
export const pathDist = (u, v) => Math.min(...PATHS.map(p => seg(p, u, v)));
export const avenueDist = (x, z) => (z < 60 || Math.abs(x) > 260 ? 1e9 : seg(AVENUE, x, z));
export const SEVEN_ROADS = [AVENUE, ...PATHS.map(p => p.map(([u, v]) => W(u, v)))];
export const FLATS = [{ u: 418, v: 186, r: 15, fade: 26, y: 30 }, { u: -430, v: 20, r: 34, fade: 40, y: -2 }, { u: 548, v: 224, r: 15, fade: 34, y: 41 }]; // ranger's hut, clay pits, the glass tree
export const cityDist = (u, v) => { const a = Math.max(CITY.u0 - u, u - CITY.u1, 0), b = Math.max(CITY.v0 - v, v - CITY.v1, 0); return a === 0 ? b : b === 0 ? a : Math.hypot(a, b); };

// ------------------------------------------------------------ the land itself
export function cityHeight(u, v) { const b = bridgeAt(u, v); if (b) return deck(b[1]); return inCanal(u, v) ? BED : STREET; }
function hills(u, v) {
  const d = cityDist(u, v), z = C[1] + v, half = 62 + Math.max(0, 1010 - z) * .55, open = v < CITY.v0 ? ease((Math.abs(u) - half) / 150) : 1;
  const roll = .72 + .2 * Math.sin(u * .011 + 1.7) * Math.cos(v * .013) + .14 * Math.sin((u - v) * .023) + .08 * Math.sin(u * .049 + v * .037);
  let y = STREET + open * ease((d - 48) / 230) * 74 * roll;
  for (let i = 0; i < FLATS.length; i++) { const f = FLATS[i], r = f.r + f.fade; if (Math.abs(u - f.u) >= r || Math.abs(v - f.v) >= r) continue; const q = Math.hypot(u - f.u, v - f.v); if (q < f.r + f.fade) y = mix(f.y, y, ease((q - f.r) / f.fade)); }
  for (let i = 0; i < PATHS.length; i++) { const r = REACHES[i]; if (u < r[0] || u > r[1] || v < r[2] || v > r[3]) continue; const q = seg(PATHS[i], u, v); if (q < 30) y = mix(segY, y, ease((q - 4.5) / 25)); }
  return y;
}
// `h` is the older ground here; the avenue's southern half eases from it onto the city's own land.
export function sevenHeight(x, z, h) {
  const u = x - C[0], v = z - C[1]; if (z < 600) return h;
  if (u > CITY.u0 && u < CITY.u1 && v > CITY.v0 && v < CITY.v1) return cityHeight(u, v);
  return mix(h, hills(u, v), ease((z - 600) / 190));
}
export const canalAt = (x, z) => { const u = x - C[0], v = z - C[1]; return inCanal(u, v) && !bridgeAt(u, v); };

// ------------------------------------------------------------ limits: the old circle, or the city's valley
const RX = 640, RZ = 604;
export const inValley = (x, z) => ((x - C[0]) / RX) ** 2 + ((z - C[1]) / RZ) ** 2 <= 1;
export function sevenFence(p, limit, flying) {
  if (Math.hypot(p.x, p.z) <= limit || inValley(p.x, p.z)) return;
  if (flying) { const t = clamp(p.z / C[1], 0, 1), z = C[1] * t, r = mix(limit, 700, t), d = Math.hypot(p.x, p.z - z); if (d > r) { p.x *= r / d; p.z = z + (p.z - z) * r / d; } return; }
  const a = Math.hypot(p.x, p.z), ka = limit / a, k = 1 / Math.hypot((p.x - C[0]) / RX, (p.z - C[1]) / RZ), bx = C[0] + (p.x - C[0]) * k, bz = C[1] + (p.z - C[1]) * k;
  if (a * (1 - ka) < Math.hypot(p.x - bx, p.z - bz)) { p.x *= ka * .9999; p.z *= ka * .9999; } else { p.x = C[0] + (bx - C[0]) * .9999; p.z = C[1] + (bz - C[1]) * .9999; }
}
// Out of the water: the nearest quay.
export function ashore(p) {
  const u = p.x - C[0], v = p.z - C[1]; let best = null;
  for (const c of CANALS) if (u > c.u0 && u < c.u1 && v > c.v0 && v < c.v1) for (const q of c.u1 - c.u0 > 40 ? [[u, c.v0 - 1.6], [u, c.v1 + 1.6]] : [[c.u0 - 1.6, v], [c.u1 + 1.6, v]]) if (!inCanal(...q)) { const d = Math.hypot(q[0] - u, q[1] - v); if (!best || d < best[0]) best = [d, q]; }
  if (best) { p.x = C[0] + best[1][0]; p.z = C[1] + best[1][1]; p.y = STREET + (p.y > STREET ? p.y - STREET : 1.1); } return !!best;
}

// ------------------------------------------------------------ who and what is where
export const SPOTS = Object.freeze({
  clerk: [50.4, 6.2], vote: [46, 8.4], berit: [-122, 152], nela: [-48, 40], cosimo: [120, 22], hestia: [-75, -20], anselm: [71, 129], wren: [413, 181], mirabel: [-80, -101], teodor: [-41, -190], jun: [-70, 5], tram: [-34, -176],
  letters: [79, 131], prompter: [138, 22.4], tilework: [-138, 166], flat: [183.6, 76], notice: [-14, -140], plaque: [14, -118], ferrywoman: [-20, 74],
  post1: [352, -52], post2: [440, 78], post3: [500, 146], glasstree: [543, 219], kilnmark: [-205, 178], highwater: [-262, -48], trapdoor: [147, 22.4], signal: [-430, 22],
});
export const spotXZ = k => W(...SPOTS[k]);
export const PLACES = [
  { id: 'chandra-sevenbridge', name: 'Sevenbridge', at: [0, -140], pad: [31, -172], spawn: [18, -146], ext: 175, folk: 12, blurb: 'A canal city of tile and lamplight. Four banks, seven bridges and one permanent argument.' },
  { id: 'chandra-lantern-market', name: 'Lantern Market', at: [-70, 14], pad: null, spawn: [-58, -44], ext: 100, folk: 10, blurb: 'Market Island after dark, and most of the day as well.' },
  { id: 'chandra-kilnside', name: 'Kilnside', at: [-130, 160], pad: [-52, 214], spawn: [-60, 196], ext: 120, folk: 7, blurb: 'The tileworks, and the smoke that half the ward votes about.' },
  { id: 'chandra-glasswood', name: 'The Glasswood', at: [424, 150], pad: [418, 190], spawn: [424, 178], ext: 60, folk: 0, blurb: 'A hill forest whose leaves hold the daylight for an hour after dusk.' },
];
// The public city itself is an existing registered arrival. Keep its
// map row tied to that place, rather than approximating with a sublocation.
const mainTown=PLACES.find(p=>p.id==='chandra-sevenbridge');
export const CHART = [
  [mainTown.id,mainTown.name,mainTown.blurb,mainTown.at],
  ['seven-ward-hall', 'Ward Hall', 'Eight councillors, one clock, and a chair for borrowing.', [46.8, -18]], ['seven-playhouse', 'The Halcyon Playhouse', 'Three hundred seats and a prompter\u2019s box.', [129.6, -18]],
  ['seven-tileworks', 'Osk Tileworks', 'Three bottle kilns and forty kinds of white.', [-129.6, 134]], ['seven-letter-office', 'The Dead Letter Office', 'Where Chandra keeps what it could not deliver.', [75.6, 110]],
  ['seven-tram-hall', 'Tram Hall', 'The civic tram back to Votive, Lakecrest and Orchard Rise.', [-22, -180]], ['seven-clay-pits', 'The Clay Pits', 'Flooded workings west of the city, very quiet.', [-430, 30]],
];
export const TRAM = [['Votive Capital', [0, 118]], ['Lakecrest', [336, -166]], ['Orchard Rise', [-336, 255]]];

// ------------------------------------------------------------ The Borrowed Chair: a tied ward, three motions, eight councillors in four pairs
export const MOTIONS = Object.freeze({
  close: { t: 'The kilns leave the ward', after: 'The kilns are cold. The canal runs clear enough to see the coins in it, and forty families have moved to where the work is.' },
  hours: { t: 'The kilns fire by day only', after: 'The kilns fire until dusk. The evenings belong to the playhouse, the mornings to the smoke, and everybody has something to be patient about.' },
  keep: { t: 'The kilns stay, and pay for filters', after: 'The kilns stay lit, behind three new filter towers. Tiles cost more. The air is better than it was and worse than was promised.' },
});
export const PURSE = 2; // the ward can afford two paid promises
export const PROMISES = Object.freeze({
  berit: { base: ['keep'], a: { t: 'A year\u2019s wages for any kiln hand laid off', cost: 1, add: ['hours'] }, b: { t: 'The next bridge will be faced in Osk tile', cost: 0, add: [] } },
  nela: { base: ['close'], a: { t: 'Dredge the Kiln Canal', cost: 1, add: ['hours'] }, b: { t: 'License the night boats', cost: 0, add: ['hours'], upsets: 'cosimo' } },
  cosimo: { base: ['hours'], a: { t: 'Quiet on the water after ten', cost: 0, add: ['keep'], upsets: 'nela' }, b: { t: 'Repair the playhouse roof', cost: 1, add: ['keep'] } },
  hestia: { base: [], a: { t: 'Post the air readings at the school door', cost: 0, add: ['close', 'hours'] }, b: { t: 'A winter fuel fund', cost: 1, add: ['hours', 'keep'] } },
});
export const spent = p => Object.keys(PROMISES).reduce((n, k) => n + (p[k] ? PROMISES[k][p[k]].cost : 0), 0);
export function backers(p, motion) { // the pairs that will vote for it
  return Object.keys(PROMISES).filter(k => { if (Object.keys(PROMISES).some(o => p[o] && PROMISES[o][p[o]].upsets === k)) return false; return PROMISES[k].base.includes(motion) || (p[k] && PROMISES[k][p[k]].add.includes(motion)); });
}
export const votes = (p, motion) => 1 + 2 * backers(p, motion).length;

// ------------------------------------------------------------ whatever was promised has to be done
export const DUE_HOW = ['paid', 'renegotiated', 'dropped'], DUE_COST = 300;
// The first promise that cost the ward money runs short; failing that, the first one made.
function firstDue(p) { const made = Object.keys(PROMISES).filter(k => p[k]); return made.find(k => PROMISES[k][p[k]].cost) || made[0] || null; }
export const dueWho = raw => { const s = cleanSeven(raw); return s.step === 2 ? firstDue(s.promises) : null; };
export function settleDue(raw, how) { const s = cleanSeven(raw), who = dueWho(s); return who && !s.due && DUE_HOW.includes(how) ? { ...s, due: { who, how } } : null; }

// ------------------------------------------------------------ letters, the wood, the bridge walk, the prompter's box
export const LETTERS = ['berit', 'cosimo', 'wren', 'mirabel'];
export const FINDS = ['kilnmark', 'highwater', 'trapdoor', 'signal'];
export const WALK_TIERS = [['Gold', 150, 260], ['Silver', 200, 180], ['Bronze', 280, 110]];
export const walkPay = (t, n) => { const q = WALK_TIERS.find(q => t <= q[1]); return { tier: q?.[0] || 'Home', credits: Math.round((q ? q[2] : 60) * (n < 2 ? 1 : .35)) }; };
// One step of the walk: the bridge just crossed joins the set, or ends the attempt.
export const walkCross = (mask, i) => (mask >> i & 1 ? null : mask | 1 << i);
export const WALKED = (1 << BRIDGES.length) - 1;

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (n, m) => (Number.isInteger(n) && n >= 0 && n <= m ? n : 0);
export function cleanSeven(raw) {
  const a = plain(raw) ? raw : {}, p = plain(a.promises) ? a.promises : {}, promises = {}; for (const k of Object.keys(PROMISES)) promises[k] = p[k] === 'a' || p[k] === 'b' ? p[k] : null;
  const motion = Object.hasOwn(MOTIONS, a.motion) ? a.motion : null, w = plain(a.walk) ? a.walk : {}, o = plain(a.prompt) ? a.prompt : {}, g = plain(a.wood) ? a.wood : {}; let step = int(a.step, 2); if (step === 2 && !motion) step = 1;
  const choice = ['tell', 'keep'].includes(g.choice) ? g.choice : null; let wood = int(g.step, 3); if (wood === 3 && !choice) wood = 2;
  // One promise comes due after the vote: how it was met is kept, whose it is follows from what was promised.
  const due = step === 2 && plain(a.due) && a.due.who === firstDue(promises) && DUE_HOW.includes(a.due.how) ? { who: a.due.who, how: a.due.how } : null;
  return { step, motion: step === 2 ? motion : null, all: step === 2 && a.all === true, promises, due, letters: int(a.letters, 15), post: a.post === true, finds: int(a.finds, 15), wood: { step: wood, posts: int(g.posts, 7), choice: wood === 3 ? choice : null },
    walk: { day: int(w.day, 1e6), n: int(w.n, 99), best: Number.isFinite(w.best) && w.best > 0 && w.best < 3600 ? w.best : 0, done: w.done === true }, prompt: { day: int(o.day, 1e6), good: int(o.good, 9999) } };
}
export function promise(raw, who, which) {
  const s = cleanSeven(raw); if (s.step !== 1 || !PROMISES[who] || !['a', 'b'].includes(which) || s.promises[who] === which) return null;
  const next = { ...s.promises, [who]: which }; if (spent(next) > PURSE) return null; return { ...s, promises: next };
}
export function strike(raw) { const s = cleanSeven(raw); return s.step === 1 && Object.values(s.promises).some(Boolean) ? { ...s, promises: cleanSeven({}).promises } : null; }
export function deliver(raw, who, i) { const s = cleanSeven(raw), k = LETTERS.indexOf(who); return s.post && k >= 0 && k === i && !(s.letters >> i & 1) ? { ...s, letters: s.letters | 1 << i } : null; }
export function woodAct(raw, action, arg) {
  const s = cleanSeven(raw), w = s.wood, set = o => ({ ...s, wood: { ...w, ...o } });
  if (action === 'accept' && w.step === 0) return set({ step: 1 });
  if (action === 'post' && w.step === 1 && [0, 1, 2].includes(arg) && !(w.posts >> arg & 1)) { const posts = w.posts | 1 << arg; return set({ posts, step: posts === 7 ? 2 : 1 }); }
  if (action === 'choose' && w.step === 2 && ['tell', 'keep'].includes(arg)) return set({ step: 3, choice: arg });
  return null;
}
export function callVote(raw, motion) {
  const s = cleanSeven(raw); if (s.step !== 1 || !Object.hasOwn(MOTIONS, motion) || votes(s.promises, motion) < 5) return null;
  return { ...s, step: 2, motion, all: votes(s.promises, motion) === 9 };
}
// The prompter's box: an actor has dried. Which line completes the verse? Original verse, written for this.
export const SCENES = [
  { play: 'The Widow of Fenwater', cue: ['They tell me grief is water, and will drain;', 'I built my house on it. I have no fear.', 'So let the kind ones come and knock again\u2014'], lines: ['I shall be in, and I shall not be here.', 'My roof is made of slate and quite expensive.', 'The river has been rather low this year.'], right: 0 },
  { play: 'Two Clerks and a Goose', cue: ['The law says geese are neither goods nor guests.', 'I\u2019ve read it twice. I\u2019ve wept. I\u2019ve shown the bird.', 'She sat upon the statute, and she nests\u2014'], lines: ['And that is why I am late for work today.', 'On clause fifteen. The ruling is deferred.', 'She is a very fine and handsome goose.'], right: 1 },
  { play: 'The Bridge at Quarrel', cue: ['You held the left bank, I would hold the right,', 'And ten years\u2019 shouting taught us both to swim.', 'Your lamp went out. I crossed to give you light\u2014'], lines: ['It was a Tuesday, I believe, or Wednesday.', 'The lamp was brass, with a decorative rim.', 'You asked who came. I said, a friend of him.'], right: 2 },
  { play: 'A Tile for the Regent', cue: ['It took nine hundred firings to make white.', 'The first was grey. The last one was like bone.', 'He hung it in a room that has no light\u2014'], lines: ['And tells his guests he painted it alone.', 'Which seems a waste, considering the kiln.', 'It measures fifteen centimetres square.'], right: 0 },
  { play: 'The Tram to Nowhere', cue: ['I asked the driver where the last line ends.', 'He said that no one ever stays to see.', 'We rang the bell. We parted. We were friends\u2014'], lines: ['The fare was four, or three with a concession.', 'He kept the change. I kept the mystery.', 'The seats were hard, but the view was good.'], right: 1 },
  { play: 'Lady Vesper\u2019s Second Funeral', cue: ['The first time that I died, you wore a hat.', 'It was a cheerful hat. I marked the day.', 'I came back up those stairs because of that\u2014'], lines: ['The stairs are steep, and need a proper rail.', 'I hope the flowers were not too expensive.', 'Now let us bury me the proper way.'], right: 2 },
];
export const sceneFor = day => SCENES[((day * 5 + 2) % SCENES.length + SCENES.length) % SCENES.length];
