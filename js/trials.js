// Time trials: six courses flown down the avenues between towers, against a ghost of your own best run.
// Courses and records are plain data; the small runtime flies the ghost. Jobs are built from missions.js's step helpers,
// like aloftjobs.js, and reach the engine through G.api (the ghost's mesh hangs on the city's scene root).
import { G, THREE, V3, Kit, rng, clamp } from './core.js';
import { roots } from './world.js';

const EVERY = .5, SAMPLES = 240, GRID = 320, GAP = 480;
// traffic flies these heights along every avenue
const LANES = [105, 127, 170, 192, 250, 272, 360, 382];
// each stop is [place, side x, side z, height]: the crossing 160 m off that place's centre
export const COURSES = [
  { id: 'terrace', name: 'Terrace to Market', stops: [['halden', -1, -1, 145], ['glass', -1, 1, 215], ['glass', 1, -1, 310]], desc: 'The short hop to the Glass Market. Jinx calls it a warm-up, then bets on it.' },
  { id: 'scholar', name: 'The Late Essay', stops: [['halden', 1, 1, 215], ['collegium', -1, -1, 310], ['canopy', -1, -1, 405]], desc: 'Halden to the Canopy by way of the Collegium, climbing like a student who has just seen the time.' },
  { id: 'anchor', name: 'Customs Run', stops: [['halden', 1, -1, 145], ['anchorage', -1, -1, 215], ['anchorage', 1, 1, 145]], desc: 'Out to the Anchorage and round it. Declare nothing, stop for nobody.' },
  { id: 'pier', name: 'Pier Pressure', stops: [['glass', 1, -1, 310], ['pier', -1, 1, 215], ['pier', 1, -1, 405], ['ward', 1, 1, 310]], desc: 'Past Lantern Pier towards the Quiet Ward. The Ward does not applaud.' },
  { id: 'violet', name: 'Under the Banners', stops: [['halden', -1, -1, 215], ['court', 1, 1, 405], ['court', -1, 1, 310]], desc: 'Right up to the Sovereign Court. Do not wave.' },
  { id: 'scrap', name: 'Downhill Scrap', stops: [['halden', -1, 1, 405], ['sump', 1, -1, 215], ['keelside', 1, -1, 145]], desc: 'Over the Sump to Keelside. Everything you drop is somebody\'s income.' },
];
const course = id => COURSES.find(c => c.id === id);
const snap = v => Math.round(v / GRID) * GRID;
const clearY = y => { for (const l of LANES) if (Math.abs(y - l) < 12) y = l + (y < l ? -12 : 12); return clamp(y, 120, 420); };

// The rings of a course: every leg runs along a gridline between blocks, where no tower stands
function points(c, seed) {
  const r = rng(seed), stops = c.stops.map(([id, sx, sz, y]) => { const p = G.api.place(id).pos; return V3(snap(p.x + sx * GRID / 2), y + Math.round((r() - .5) * 12), snap(p.z + sz * GRID / 2)); });
  const bends = [stops[0]];
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i], xFirst = r() < .5;
    if (a.x !== b.x && a.z !== b.z) bends.push(V3(xFirst ? b.x : a.x, clearY((a.y + b.y) / 2), xFirst ? a.z : b.z));
    bends.push(b);
  }
  const pts = [bends[0]];
  for (let i = 1; i < bends.length; i++) {
    const a = bends[i - 1], b = bends[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / GAP));
    for (let k = 1; k <= n; k++) { const p = V3().lerpVectors(a, b, k / n); if (k < n) p.y = clearY(p.y); pts.push(p); }
  }
  return pts;
}
export function courses() {
  return COURSES.map((c, i) => {
    const pts = points(c, 7100 + i), length = Math.round(pts.reduce((n, p, k) => n + (k ? p.distanceTo(pts[k - 1]) : 0), 0));
    const gold = Math.round(length / 105), silver = Math.round(length / 82), bronze = Math.round(length / 60);
    // the limit stays inside what a ghost can hold
    return { id: c.id, name: c.name, desc: c.desc, pts, length, gold, silver, bronze, limit: Math.min(SAMPLES * EVERY - 2, Math.ceil(bronze * 1.5)) };
  });
}
export const medal = (c, t) => (!(t > 0) ? null : t <= c.gold ? 'gold' : t <= c.silver ? 'silver' : t <= c.bronze ? 'bronze' : null);

// ---------------------------------------------------------------- records
// ghost: [x, y, z, x, y, z, ...] in whole metres, one triple every half second
const goodGhost = g => Array.isArray(g) && g.length % 3 === 0 && g.length <= SAMPLES * 3 && g.every(Number.isInteger);
export function cleanTrials(v) {
  const out = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const c of COURSES) {
    const e = v[c.id];
    if (e && Number.isFinite(e.t) && e.t > 0 && e.t < 600) out[c.id] = { t: e.t, ghost: goodGhost(e.ghost) ? e.ghost : [] };
  }
  return out;
}
export const best = (id, flags = G.flags) => cleanTrials(flags.trials)[id] || null;
// Keep a run if it beats the record; true when it does
export function saveRun(id, t, ghost, flags = G.flags) {
  const all = cleanTrials(flags.trials);
  if (!course(id) || !(t > 0) || (all[id] && all[id].t <= t)) return false;
  all[id] = { t: Math.round(t * 100) / 100, ghost: ghost.slice(0, SAMPLES * 3).map(Math.round) };
  flags.trials = all;
  return true;
}
// Where the ghost is t seconds into its run; false when it has no path
export function ghostAt(g, t, out) {
  const n = g.length / 3; if (n < 1) return false;
  const u = clamp(t / EVERY, 0, n - 1), i = Math.floor(u), j = Math.min(n - 1, i + 1), k = u - i;
  out.set(g[i * 3] + (g[j * 3] - g[i * 3]) * k, g[i * 3 + 1] + (g[j * 3 + 1] - g[i * 3 + 1]) * k, g[i * 3 + 2] + (g[j * 3 + 2] - g[i * 3 + 2]) * k);
  return true;
}

// ---------------------------------------------------------------- the ghost craft
let craft = null, run = null;
function ghostCraft() {
  if (craft) return craft;
  // flat colours, so building it draws nothing from the kit's tint stream
  const k = new Kit(), f = { flat: true };
  k.wedge(0, 0, 0, 2.2, 1.1, 6.5, .25, .4, 0x9ff5ee, f).plate([[-4.6, 1.8], [0, -1.2], [4.6, 1.8], [0, 2.4]], -.1, .22, 0x5fd0c8, f).box(0, .9, 2.4, .2, 1.4, 1.2, 0xffe9cf, f);
  craft = new THREE.Mesh(k.litGeo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .34, depthWrite: false }));
  craft.visible = false; roots.city.add(craft);
  return craft;
}
const _p = V3(), _q = V3();
export function updateTrials() {
  if (!craft) return;
  craft.visible = !!run && G.zone === 'city' && ghostAt(run.ghost, run.t, craft.position);
  if (!craft.visible) return;
  // the nose is -Z, so look back along the path to face forward
  ghostAt(run.ghost, run.t + EVERY, _p); ghostAt(run.ghost, run.t - EVERY, _q);
  if (_p.distanceToSquared(_q) > 1) craft.lookAt(_q.sub(_p).add(craft.position));
}
const drop = () => { run = null; if (craft) craft.visible = false; };

// ---------------------------------------------------------------- the jobs
const BONUS = { gold: .6, silver: .35, bronze: .15 };
export function createTrials(H) {
  const { step, flying, worth, clock, toast } = H;
  const trial = id => () => {
    const c = courses().find(q => q.id === id), pts = c.pts;
    const j = { title: c.name, reward: worth(40, c.length * .6), desc: `${c.desc} Gold ${c.gold} s, silver ${c.silver} s, bronze ${c.bronze} s.` };
    let time = 0, path = [];
    const note = () => { const p = G.api.playerPos(); if (path.length < SAMPLES * 3) path.push(Math.round(p.x), Math.round(p.y), Math.round(p.z)); };
    j.steps = () => {
      const start = step(`Fly to the start of ${c.name}`, { marker: () => ({ zone: 'city', pos: pts[0], label: 'Start' }), tick: () => flying() && G.api.playerPos().distanceTo(pts[0]) < 40 });
      const race = step(`Time trial: ${c.name}`, {
        hot: true, marker: () => ({ zone: 'city', pos: pts[1 + (race.d?.r?.next || 0)] || pts[pts.length - 1], label: 'Ring' }),
        start: (s, b) => {
          s.d.r = b.rings(pts.slice(1)); path = []; time = 0; note();
          const rec = best(id); ghostCraft(); run = rec?.ghost.length ? { ghost: rec.ghost, t: 0 } : null;
          toast(run ? 'Your ghost flies with you. It has done this before.' : 'No record yet. The clock is running.');
        },
        tick: s => {
          time = s.t; if (run) run.t = s.t;
          while (path.length < SAMPLES * 3 && s.t >= path.length / 3 * EVERY) note();
          if (s.d.r.done) { note(); return true; }
          if (s.t > c.limit) s.failed = 'Out of time. The marshal has gone for lunch.';
          return false;
        },
        sub: s => { const rec = best(id); return `Ring ${Math.min((s.d.r?.next || 0) + 1, pts.length - 1)} of ${pts.length - 1}. ${s.t.toFixed(1)} s, limit ${clock(c.limit)}. ${rec ? `Best ${rec.t.toFixed(1)} s` : `Gold ${c.gold} s`}`; },
      });
      // the ghost leaves with the step, however it ends
      const end = race.end; race.end = () => { drop(); end(); };
      return [start, race];
    };
    j.bonus = () => Math.round(j.reward * (BONUS[medal(c, time)] || 0));
    j.win = () => { const m = medal(c, time), won = m ? ` ${m[0].toUpperCase() + m.slice(1)}.` : ' No medal. The ghost says nothing, loudly.'; toast(`${time.toFixed(1)} s${saveRun(id, time, path) ? ', a new record.' : '.'}${won}`); };
    return j;
  };
  return { jobs: Object.fromEntries(COURSES.map(c => ['trial_' + c.id, trial(c.id)])) };
}
