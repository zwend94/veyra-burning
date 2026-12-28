// Ring Run: two timed ring courses on this folder's copy of the engine. It reaches the game only through window.VB and G.api.
import { courses } from './js/trials.js';

const KEY = 'veyra-ringrun', menu = document.getElementById('run'), clock = document.getElementById('clock');
// Eight gates on Halden's own walk nodes, each the furthest from those already picked, run in nearest-first order
function stroll(V) {
  const pl = VB.G.places.find(p => p.id === 'halden'), s = pl.spots.spawn, start = new V(s.x, s.y, s.z);
  const all = pl.nodes.filter(n => Math.abs(n[1] - s.y) < 1).map(n => new V(n[0], n[1] + 1.2, n[2]));
  const far = [], gap = p => Math.min(start.distanceTo(p), ...far.map(q => q.distanceTo(p)));
  while (far.length < 8 && far.length < all.length) far.push(all.reduce((a, b) => gap(b) > gap(a) ? b : a));
  const out = []; let at = start;
  while (far.length) { far.sort((a, b) => at.distanceTo(a) - at.distanceTo(b)); at = far.shift(); out.push(at); }
  return out;
}
const COURSES = {
  halden: { name: 'Halden Village, on foot', place: 'halden', zone: 'city', foot: true, pts: stroll },
  city: { name: 'City run', place: 'halden', zone: 'city', pts: () => courses()[0].pts },
  orbit: {
    name: 'Orbit run', place: 'cinder', zone: 'space',
    pts: V => { const o = VB.G.places.find(p => p.id === 'cinder').pos; return Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return new V(o.x + Math.cos(a) * 1100, o.y + 260 + Math.sin(a * 2) * 140, o.z + Math.sin(a) * 1100); }); },
  },
};
let begun = false, run = null;

const best = id => { try { return JSON.parse(window.ringStore.getItem(KEY))?.[id] || 0; } catch { return 0; } };
function keep(id, t) {
  if (best(id) && best(id) <= t) return false;
  try { const all = JSON.parse(window.ringStore.getItem(KEY)) || {}; all[id] = t; window.ringStore.setItem(KEY, JSON.stringify(all)); } catch { }
  return true;
}

function show(title, line) {
  VB.G.frozen = begun; document.exitPointerLock?.(); clock.hidden = true;
  menu.innerHTML = `<h1>${title}</h1><p>${line}</p>` + Object.entries(COURSES).map(([id, c]) => `<button data-id="${id}">${c.name}${best(id) ? ` (best ${best(id).toFixed(1)} s)` : ''}</button>`).join('') + '<a href="../">Full game</a>';
  menu.hidden = false; menu.querySelector('button').focus();
}

function start(id) {
  const c = COURSES[id];
  if (!begun) { VB.begin(true, 1); begun = true; }
  run?.rings.remove(); run = null; menu.hidden = true; VB.G.frozen = false;
  const { G, P } = VB; P.alive = true; G.mode = 'foot'; VB.spawnAt(c.place);
  const V = P.pos.constructor, v = G.vehicles.find(v => v.owned), pts = c.pts(V);
  if (c.foot) { const rings = G.api.ringSet(pts); for (const m of rings.m) m.scale.setScalar(.12); run = { id, c, rings, t0: G.time }; }
  else {
  VB.enter(v); G.mode = 'fly';
  const from = pts[0].clone().sub(pts[1]).setLength(220).add(pts[0]);
  v.pos.copy(from); v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(from, pts[0], new V(0, 1, 0))); v.vel.copy(pts[0]).sub(from).setLength(60); v.thr = .5;
  run = { id, c, v, rings: G.api.ringSet(pts), t0: G.time };
  }
  clock.hidden = false; try { document.getElementById('view').requestPointerLock()?.catch?.(() => { }); } catch { }
}

function tick() {
  if (!run) return;
  const { G, P } = VB, r = run.rings, t = G.time - run.t0;
  const end = (title, line) => { r.remove(); run = null; G.waypoint = null; show(title, line); };
  if (r.done) return end(keep(run.id, t) ? 'New best' : 'Finished', `${run.c.name}: ${t.toFixed(1)} s`);
  if (!P.alive) return end('Wrecked', 'Try that again.');
  if ((G.mode === 'foot') !== !!run.c.foot || (G.zone !== run.c.zone && !G.crossing)) return end('Off course', 'You left the run.');
  clock.textContent = `Ring ${r.next + 1} of ${r.m.length}   ${t.toFixed(1)} s`;
  G.waypoint = { zone: run.c.zone, pos: r.pts[r.next], label: 'Ring' };
}

menu.addEventListener('click', e => { const id = e.target.closest('button')?.dataset.id; if (id) start(id); });
addEventListener('veyra-ready', () => show('Ring Run', 'Take the rings in order, on foot or flying. Fastest time wins.'));
setInterval(tick, 50);
window.RING = { get run() { return run; }, start };
