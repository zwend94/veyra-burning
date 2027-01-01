// Screens in the world that show the running game. One atlas texture, one mesh and one draw for all of them: the few
// nearest the visitor that face them each hold a cell, a cell is redrawn only when its words change, and never more than
// one a tick. What they say comes from display-pages.js; this file only finds room, draws and lights them.
import { THREE, G, V3 } from './core.js';
import { zoneRoot } from './world.js';

const SIZE = 1024, WIDE_H = 168, TICK = .25, TURN = 9;
// Cells: one wide board across the top, six ordinary screens in two columns under it. [x, y, w, h] in atlas pixels.
const CELLS = [{ wide: true, at: [0, 0, SIZE, WIDE_H] }, ...Array.from({ length: 6 }, (_, i) => ({ wide: false, at: [(i % 2) * 512, WIDE_H + Math.floor(i / 2) * 285, 512, 285] }))];
const FACE = '"Saira Condensed","Arial Narrow",sans-serif', TONES = { good: '#8ff0a8', bad: '#ff8f7a', dim: '#8d98a3', accent: '#ffd27a', '': '#eef3f6' };

export function drawPage(x, p, [X, Y, W, H], wide = false) {
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.fillStyle = '#0a1016'; x.fillRect(X, Y, W, H);
  const pad = wide ? 22 : 16, tint = p?.tint || '#8fb8c8'; x.textBaseline = 'middle';
  const fit = (t, size, weight, room, least = .62) => { let s = size; x.font = `${weight} ${s}px ${FACE}`; const w = x.measureText(t).width; if (w > room) { s = Math.max(size * least, size * room / w); x.font = `${weight} ${s}px ${FACE}`; } if (x.measureText(t).width > room) { while (t.length > 3 && x.measureText(t + '…').width > room) t = t.slice(0, -1); t = t.trimEnd() + '…'; } return t; };
  if (!p) { x.fillStyle = tint; x.globalAlpha = .5; x.fillRect(X + pad, Y + H / 2 - 1, W - pad * 2, 2); x.restore(); return; }
  const head = wide ? 46 : 54; x.fillStyle = tint; x.globalAlpha = .2; x.fillRect(X, Y, W, head); x.globalAlpha = 1; x.fillRect(X, Y + head - 3, W, 3);
  x.textAlign = 'left'; x.fillStyle = tint; x.fillText(fit(p.title, wide ? 36 : 34, 800, W * (p.sub ? .58 : .94) - pad), X + pad, Y + head / 2);
  if (p.sub) { x.textAlign = 'right'; x.fillStyle = '#b9c6cf'; x.fillText(fit(p.sub, wide ? 26 : 21, 600, W * .4 - pad), X + W - pad, Y + head / 2 + 1); }
  const foot = p.foot && !wide ? 34 : 0, rows = p.rows.slice(0, wide ? 6 : 5), cols = wide ? 2 : 1, per = Math.ceil(rows.length / cols), cw = (W - pad * (cols + 1)) / cols, rh = Math.min(wide ? 56 : 42, (H - head - foot - 8) / Math.max(per, wide ? 3 : 5));
  rows.forEach(([left, right = '', tone = '', bar], i) => {
    const cx = X + pad + Math.floor(i / per) * (cw + pad), cy = Y + head + 6 + (i % per + .5) * rh, size = Math.min(wide ? 32 : 26, rh * .66); x.textAlign = 'right'; x.fillStyle = TONES[tone] || TONES['']; const r = fit(String(right), size, 700, cw * .56), rw = right ? x.measureText(r).width : 0; if (right) x.fillText(r, cx + cw, cy);
    x.textAlign = 'left'; x.fillStyle = tone === 'dim' ? TONES.dim : '#e7edf1'; x.fillText(fit(String(left), size, 600, cw - rw - 14), cx, cy);
    if (Number.isFinite(bar)) { const v = Math.max(0, Math.min(1, bar)), by = cy + rh * .4; x.fillStyle = '#24313a'; x.fillRect(cx, by, cw, 4); x.fillStyle = TONES[tone] || tint; x.fillRect(cx, by, cw * v, 4); }
  });
  if (foot) { x.fillStyle = '#16212a'; x.fillRect(X, Y + H - foot, W, foot); x.textAlign = 'left'; x.fillStyle = tint; x.fillText(fit(p.foot, 21, 600, W - pad * 2), X + pad, Y + H - foot / 2 + 1); }
  x.strokeStyle = tint; x.globalAlpha = .55; x.lineWidth = 3; x.strokeRect(X + 1.5, Y + 1.5, W - 3, H - 3); x.restore();
}

// A display: { id, zone, pos: V3 (middle of the glass), yaw (way it faces), tilt?, w, h, wide?, reach?, pages: () => [page, ...] }
const list = [], byZone = new Map();
export function addDisplay(d) {
  const q = { reach: d.wide ? 130 : 42, tilt: 0, ...d, n: new THREE.Vector3(Math.sin(d.yaw), 0, Math.cos(d.yaw)), cell: -1, turn: 0 }; list.push(q); (byZone.get(q.zone) || byZone.set(q.zone, []).get(q.zone)).push(q);
  return { ...q, remove() { const a = byZone.get(q.zone); if (!a) return; const i = a.indexOf(q); if (i >= 0) a.splice(i, 1); if (!a.length) byZone.delete(q.zone); const j = list.indexOf(q); if (j >= 0) list.splice(j, 1); if (q.cell >= 0) { holders[q.cell] = null; shown[q.cell] = null; q.cell = -1; dirty = true; } } };
}
export const displays = zone => (zone ? byZone.get(zone) || [] : list);

const holders = CELLS.map(() => null), shown = CELLS.map(() => null);
let mesh = null, texture = null, ctx = null, clock = 0, wait = 0, dirty = true, next = 0, root = null, drawn = 0, currentZone = null, currentParent = null, idle = 0;
function releaseAtlas() {
  holders.forEach((d, i) => { if (d) d.cell = -1; holders[i] = null; shown[i] = null; });
  if (mesh) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); texture.dispose(); }
  mesh = texture = ctx = root = null; dirty = true; idle = 0;
}
function make() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE; ctx = canvas.getContext('2d');
  texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = true; texture.minFilter = THREE.LinearMipmapLinearFilter; texture.anisotropy = 4;
  const g = new THREE.BufferGeometry(), n = CELLS.length, uv = [], ix = []; CELLS.forEach(({ at: [x, y, w, h] }, i) => { const l = x / SIZE, r = (x + w) / SIZE, t = 1 - y / SIZE, b = 1 - (y + h) / SIZE; uv.push(l, b, r, b, r, t, l, t); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.MeshBasicMaterial({ map: texture }); m.color.setScalar(1.25); mesh = new THREE.Mesh(g, m); mesh.name = 'live displays'; mesh.frustumCulled = false; mesh.userData.noShadow = true;
}
const _u = V3(), _s = V3(), _p = V3(), score = (d, eye) => { _p.subVectors(eye, d.pos); const far = _p.length(); return far > d.reach || _p.dot(d.n) < .05 ? -1 : d.w * (.35 + Math.max(0, _p.dot(d.n) / far)) / Math.max(1, far); };
function place() {
  const a = mesh.geometry.attributes.position; a.array.fill(0);
  holders.forEach((d, i) => { if (!d || shown[i] === null) return; _s.set(Math.cos(d.yaw), 0, -Math.sin(d.yaw)).multiplyScalar(d.w / 2); _u.set(-Math.sin(d.tilt) * d.n.x, Math.cos(d.tilt), -Math.sin(d.tilt) * d.n.z).multiplyScalar(d.h / 2);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, u], k) => a.setXYZ(i * 4 + k, d.pos.x + _s.x * s + _u.x * u, d.pos.y + _s.y * s + _u.y * u, d.pos.z + _s.z * s + _u.z * u)); });
  a.needsUpdate = true; dirty = false;
}
export function updateLiveDisplays(dt, eye, { zone = G.zone, active = true, parent = null } = {}) {
  clock += dt;
  if (!active || zone !== currentZone || parent !== currentParent) { releaseAtlas(); currentZone = zone; currentParent = parent; wait = 0; }
  if (!active || (wait -= dt) > 0) return; wait = TICK;
  const here = byZone.get(zone); if (!here?.length) { releaseAtlas(); return; }
  // The best-placed screens keep or take the cells; one that already has a cell is only pushed out by a clearly better one.
  const want = here.filter(d => (d.parent || null) === parent).map(d => [d, score(d, eye) * (d.cell >= 0 ? 1.25 : 1)]).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]), keep = new Set([...want.filter(q => q[0].wide).slice(0, 1), ...want.filter(q => !q[0].wide).slice(0, CELLS.length - 1)].map(q => q[0]));
  holders.forEach((d, i) => { if (d && !keep.has(d)) { d.cell = -1; holders[i] = null; shown[i] = null; dirty = true; } });
  for (const d of keep) if (d.cell < 0) { const i = CELLS.findIndex((c, n) => !holders[n] && c.wide === !!d.wide); if (i < 0) continue; holders[i] = d; d.cell = i; shown[i] = null; dirty = true; }
  if (!keep.size) { if (mesh) { mesh.visible = false; idle += TICK; if (idle >= 2) releaseAtlas(); } return; }
  idle = 0;
  if (!mesh) make(); const at = parent || zoneRoot(zone); if (root !== at || mesh.parent !== at) { root = at; at.add(mesh); } mesh.visible = true; if (dirty) place();
  // One redraw a tick, new screens first, so a crowd of them never costs a frame.
  const order = holders.map((d, i) => i).filter(i => holders[i]); order.sort((a, b) => (shown[a] === null ? 0 : 1) - (shown[b] === null ? 0 : 1) || ((a - next + CELLS.length) % CELLS.length) - ((b - next + CELLS.length) % CELLS.length)); const i = order[0], d = holders[i]; next = (i + 1) % CELLS.length;
  let pages = []; try { pages = d.pages().filter(Boolean); } catch { pages = []; } const p = pages.length ? pages[Math.floor(clock / TURN + i * .37) % pages.length] : null, key = JSON.stringify(p); if (shown[i]?.key === key) return; const first = !shown[i]; shown[i] = { key, page: p };
  drawPage(ctx, p, CELLS[i].at, CELLS[i].wide); texture.needsUpdate = true; drawn++; if (first) place();
}
export const liveDisplayStats = () => ({ registered: list.length, showing: holders.filter(Boolean).map(d => d.id), pages: shown.map(s => s?.page ?? null), draws: mesh?.visible ? 1 : 0, redraws: drawn, atlas: mesh ? 1 : 0 });
export function clearLiveDisplays() { releaseAtlas(); wait = 0; currentZone = null; currentParent = null; }
export function clearDisplayParent(parent) { if (parent && currentParent === parent) clearLiveDisplays(); }
