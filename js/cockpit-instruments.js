// The glass in a cockpit: flight, ship and weapons, scope, and one line of guidance. Every figure comes from the same frame
// state the HUD is drawn from, plus the ship itself; nothing here is a prop. cockpits.js builds the frame round it.
// instrumentModel() is plain data and can be checked without a renderer; the drawing is one texture, one mesh, one draw.
import { THREE } from './core.js';
import { HULL_YARD } from './ship-modules.js';

const W = 1024, H = 384, LINE = 96, TICK = .1, FACE = '"Saira Condensed","Arial Narrow",sans-serif';
const GOOD = '#8ff0a8', WARN = '#ffc46a', BAD = '#ff7a66', INK = '#eef5f8', DIM = '#8a98a4';
// Each yard letters its glass in its own colour; each class of hull arranges it in its own way.
const YARD = { veyran: '#59d8ff', kharuun: '#52f0c8', frontier: '#ffa04a', elyndran: '#7dffb0', chandran: '#a8beff', habesian: '#d0a8ff' };
export const LAYOUTS = Object.freeze({
  fighter: { order: ['flight', 'scope', 'ship'], dial: false, round: true },
  racer: { order: ['ship', 'flight', 'scope'], dial: true, round: true },
  hauler: { order: ['scope', 'flight', 'ship'], dial: false, round: false, hold: true },
  courier: { order: ['scope', 'flight', 'ship'], dial: false, round: true, hold: true },
  light: { order: ['flight', 'scope', 'ship'], dial: true, round: false },
});
const num = v => Math.round(v).toLocaleString('en-US'), far = m => m < 995 ? Math.round(m / 5) * 5 + ' m' : (m / 1000).toFixed(m < 9950 ? 1 : 0) + ' km', unit = (v, m) => m > 0 ? Math.max(0, Math.min(1, v / m)) : 0;
const WINDS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

// s: the HUD's frame state. ship: the craft being flown. x: { heading, pitch (radians, up is positive), rack, hold, holdMax, threats, dock }
//   dock: { name, dist, rise (metres the pad is over the ship), closing (m/s), ok, why } or null
export function instrumentModel(s, ship, x = {}) {
  const gun = ship.D.gun, hull = unit(s.hull, s.hullMax), bearing = ((-(x.heading || 0) * 180 / Math.PI) % 360 + 360) % 360;
  const t = s.target, line = guidance(s, x);
  return {
    type: ship.type, speed: Math.round(s.speed || 0), top: ship.D.boost, throttle: s.throttle || 0, thrusting: s.speed > ship.D.max * 1.05, boost: unit(s.boost ?? 0, 1), vector: !!ship.vector,
    alt: s.alt == null ? null : Math.round(s.alt), medium: s.alt == null ? 'Vacuum' : 'Atmosphere', bearing: Math.round(bearing) % 360, wind: WINDS[Math.round(bearing / 45) % 8], pitch: Math.round((x.pitch || 0) * 180 / Math.PI), roll: ship.bank || 0,
    hull, hullN: Math.ceil(s.hull || 0), shield: s.shieldMax > 0 ? unit(s.shield, s.shieldMax) : null, shieldN: Math.ceil(s.shield || 0),
    armed: ship.D.guns.length > 0, heat: unit(ship.heat || 0, 1), gun: ship.over ? 'Overheated' : ship.cd > .4 ? 'Cycling' : 'Ready', rate: gun?.cd, missiles: s.missiles ?? null, rack: x.rack ?? null, reload: s.missiles != null && s.missiles < (x.rack ?? 0) ? unit(ship.mr, ship.D.reload) : null,
    hold: x.holdMax ? [x.hold || 0, x.holdMax] : null, range: s.radar?.range || 0, blips: s.radar?.blips || [], threats: x.threats || 0,
    target: t ? { name: t.name || 'Contact', dist: t.dist, hull: unit(t.hull, 1), shield: unit(t.shield, 1), lock: unit(t.lock, 1), hostile: !!t.hostile, on: !!t.on } : null, line,
  };
}
// The glass scope shows moving contacts, not collision footprints. Keep the existing
// full radar for atmospheric approach and whenever the frame contains obstacles.
// Empty-space cockpits can hide the redundant HUD radar without losing information.
export function cockpitRadarNeeded(s) { return s.alt != null || (s.radar?.rects?.length || 0) > 0; }
// One line, whichever matters most now: incoming fire, the dock in reach, the locked target, then where you are going.
export function guidance(s, x) {
  const d = x.dock, t = s.target;
  if (x.threats > 0) return { tone: 'bad', left: x.threats > 1 ? `${x.threats} ships on you` : 'A ship is on you', right: t?.hostile ? `${t.name}, ${far(t.dist)}` : 'No target picked' };
  if (d) return d.ok ? { tone: d.fast ? 'warn' : 'good', left: `${d.verb || 'Dock'}: ${d.name}`, right: `${far(d.dist)}${Math.abs(d.rise) > 8 ? `, ${d.rise > 0 ? 'up' : 'down'} ${far(Math.abs(d.rise))}` : ''}${d.fast ? ', slow down' : ''}` } : { tone: 'bad', left: d.name, right: d.why };
  if (t) return { tone: t.hostile ? 'warn' : 'good', left: t.name || 'Contact', right: `${far(t.dist)}${t.lock > 0 ? `, lock ${Math.round(Math.min(1, t.lock) * 100)}%` : ''}` };
  const ob = s.objective || s.job; if (x.way) return { tone: '', left: x.way.label, right: far(x.way.dist) };
  return ob ? { tone: '', left: ob.title || ob.text, right: s.dist != null ? far(s.dist) : '' } : { tone: '', left: 'No course set', right: '' };
}

// ---------------------------------------------------------------- drawing
const text = (c, t, x, y, size, color, align = 'left', weight = 700, room = 0) => { t = String(t); c.font = `${weight} ${size}px ${FACE}`; if (room) { const w = c.measureText(t).width; if (w > room) { size = Math.max(size * .7, size * room / w); c.font = `${weight} ${size}px ${FACE}`; while (t.length > 3 && c.measureText(t).width > room) t = t.slice(0, -2).trimEnd() + '…'; } } c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(t, x, y); };
const bar = (c, x, y, w, h, v, color) => { c.fillStyle = '#1b2831'; c.fillRect(x, y, w, h); c.fillStyle = color; c.fillRect(x, y, w * Math.max(0, Math.min(1, v)), h); };
const level = v => v < .3 ? BAD : v < .6 ? WARN : GOOD;
const DRAW = {
  flight(c, m, w, h, ink, L) {
    if (L.dial) { const r = h * .4, x = h * .5, y = h * .52, a0 = Math.PI * .75, a = Math.PI * 1.5; c.lineWidth = 16; c.strokeStyle = '#1b2831'; c.beginPath(); c.arc(x, y, r, a0, a0 + a); c.stroke(); c.strokeStyle = m.thrusting ? WARN : ink; c.beginPath(); c.arc(x, y, r, a0, a0 + a * unit(m.speed, m.top) + .001); c.stroke(); text(c, num(m.speed), x, y - 4, 74, INK, 'center', 800, r * 1.7); text(c, 'm/s', x, y + 48, 28, DIM, 'center'); }
    else { text(c, num(m.speed), 14, 62, 94, INK, 'left', 800, w * .5); text(c, 'm/s', w * .5, 78, 30, DIM); bar(c, 14, 114, w * .52, 14, unit(m.speed, m.top), m.thrusting ? WARN : ink); }
    const x = L.dial ? h + 4 : w * .62, e = w - 14;
    text(c, `${String(m.bearing).padStart(3, '0')}° ${m.wind}`, e, 34, 36, ink, 'right', 800); text(c, `${m.pitch > 0 ? '+' : ''}${m.pitch}° pitch`, e, 76, 28, INK, 'right', 600);
    text(c, m.alt == null ? m.medium : `${num(m.alt)} m`, e, 118, m.alt == null ? 28 : 34, m.alt == null ? DIM : INK, 'right', 700, w * .42); if (m.alt != null) text(c, 'altitude', e, 146, 22, DIM, 'right', 600);
    const gauge = (name, y, v, col) => { if (L.dial) { text(c, name, x, y, 24, DIM, 'left', 600); bar(c, x + 2, y + 13, e - x - 2, 10, v, col); } else { text(c, name, 14, y, 28, DIM, 'left', 600); bar(c, 106, y - 8, e - 106, 16, v, col); } };
    gauge(m.vector ? 'Vector' : 'Thrust', L.dial ? 174 : 166, Math.abs(m.throttle), m.throttle < 0 ? WARN : ink); gauge('Boost', L.dial ? 212 : 208, m.boost, m.boost < .2 ? WARN : ink);
  },
  ship(c, m, w, h, ink, L) {
    const e = w - 14, row = (i, name, v, n, col) => { const y = 32 + i * 52; text(c, name, 14, y, 32, DIM, 'left', 600); if (v != null) bar(c, 116, y - 10, w - 220, 20, v, col); text(c, n, e, y, 36, col === ink ? INK : col, 'right', 800, v == null ? w - 130 : 90); };
    row(0, 'Hull', m.hull, m.hullN, level(m.hull)); if (m.shield != null) row(1, 'Shield', m.shield, m.shieldN, m.shield < .3 ? BAD : ink);
    if (m.armed) row(2, 'Guns', m.heat, m.gun === 'Ready' ? 'Ready' : m.gun === 'Cycling' ? 'Wait' : 'Hot', m.gun === 'Overheated' ? BAD : m.heat > .75 ? WARN : ink); else text(c, 'No guns fitted', 14, 136, 32, DIM, 'left', 600);
    const y = 188; if (m.missiles != null) { text(c, 'Missiles', 14, y, 32, DIM, 'left', 600); const n = m.rack || m.missiles, both = L.hold && m.hold, step = Math.min(24, (w * (both ? .22 : .42)) / Math.max(1, n)); for (let i = 0; i < n; i++) { c.fillStyle = i < m.missiles ? ink : '#1b2831'; c.fillRect(126 + i * step, y - 13, step * .6, 26); } if (m.reload != null) bar(c, 126, y + 19, n * step, 5, m.reload, WARN); text(c, m.missiles, both ? w * .64 : e, y, 36, m.missiles ? INK : BAD, 'right', 800); }
    if (L.hold && m.hold) text(c, `Hold ${m.hold[0]}/${m.hold[1]}`, e, y, 30, m.hold[0] >= m.hold[1] ? WARN : INK, 'right', 700);
  },
  scope(c, m, w, h, ink, L) {
    const x = w / 2, y = h / 2, r = Math.min(w, h) * .47; c.strokeStyle = ink; c.lineWidth = 2; c.globalAlpha = .4;
    for (const k of [.33, .66, 1]) { c.beginPath(); if (L.round) c.arc(x, y, r * k, 0, Math.PI * 2); else c.rect(x - r * k, y - r * k, r * k * 2, r * k * 2); c.stroke(); } c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = INK; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 8, y + 9); c.lineTo(x - 8, y + 9); c.fill();
    for (const b of m.blips) { const enemy = b.kind === 'enemy', col = enemy ? BAD : b.kind === 'ally' ? GOOD : b.kind === 'civil' ? DIM : WARN, q = enemy ? 8 : 6; c.fillStyle = col; const px = x + b.x * r * .96, py = y - b.y * r * .96; if (enemy) { c.beginPath(); c.moveTo(px, py - q); c.lineTo(px + q, py); c.lineTo(px, py + q); c.lineTo(px - q, py); c.fill(); } else c.fillRect(px - q / 2, py - q / 2, q, q); }
    if (m.range) text(c, far(m.range), w - 6, h - 14, 24, DIM, 'right', 600); if (m.threats) text(c, m.threats, x, y - r + 20, 34, BAD, 'center', 800);
  },
  line(c, m, w, h, ink) {
    const l = m.line, col = { good: GOOD, warn: WARN, bad: BAD }[l.tone] || ink; c.fillStyle = col; c.globalAlpha = .16; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.fillRect(0, 0, 10, h);
    const rw = l.right ? w * .44 : 0; text(c, l.left, 28, h / 2 + 2, 52, INK, 'left', 800, w - rw - 50); if (l.right) text(c, l.right, w - 20, h / 2 + 2, 52, col, 'right', 800, rw);
    if (m.target?.on) { bar(c, 28, h - 12, w - 56, 6, m.target.hull, m.target.hostile ? BAD : GOOD); if (m.target.lock > 0) bar(c, 28, 5, w - 56, 5, m.target.lock, m.target.lock >= 1 ? GOOD : WARN); }
  },
};
// Atlas: the guidance line across the top, then a wide page, the scope and a wide page.
const CELL = { flight: [0, LINE, 384, 288 - 48], scope: [384, LINE, 240, 240], ship: [624, LINE, 384, 240], line: [0, 0, W, LINE - 4] };
export function paint(c, m, part) { const [x, y, w, h] = CELL[part], ink = YARD[HULL_YARD[m.type]] || '#8fd8e6'; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.fillStyle = '#081016'; c.fillRect(0, 0, w, h); DRAW[part](c, m, w, h, ink, LAYOUTS[m.kind] || LAYOUTS.light); c.restore(); }

// Where the glass sits, in the camera's space. Three panes side by side on the dash with the line on the coaming over them.
const PANE = { flight: .4, scope: .25, ship: .4 }, TALL = .25, GAP = .018, Z = -.9, Y = -.435, LEAN = -.16;
export const GLASS_WIDTH = PANE.flight + PANE.scope + PANE.ship + GAP * 2;
export function glassSlots(kind) { const order = LAYOUTS[kind]?.order || LAYOUTS.light.order; let x = -GLASS_WIDTH / 2; const out = order.map(part => { const w = PANE[part], q = { part, x: x + w / 2, y: Y, w, h: TALL }; x += w + GAP; return q; }); out.push({ part: 'line', x: 0, y: Y + TALL / 2 + .05, w: GLASS_WIDTH * .72, h: .07 }); return out; }
export const glassPlace = Object.freeze({ z: Z, lean: LEAN });

export function createInstruments() {
  const g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(4 * 4 * 3), 3), uv = new THREE.BufferAttribute(new Float32Array(4 * 4 * 2), 2); g.setAttribute('position', at); g.setAttribute('uv', uv); g.setIndex([0, 1, 2, 3].flatMap(i => [0, 1, 2, 0, 2, 3].map(k => i * 4 + k)));
  let ctx = null, texture = null, kind = null, wait = 0, n = 0; const last = {}, mat = new THREE.MeshBasicMaterial({ toneMapped: false }), mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.name = 'cockpit instruments'; mesh.userData.noShadow = true;
  const make = () => { const el = document.createElement('canvas'); el.width = W; el.height = H; ctx = el.getContext('2d'); texture = new THREE.CanvasTexture(el); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; };
  const fit = k => { if (k === kind) return; kind = k; glassSlots(k).forEach(({ part, x, y, w, h }, i) => { const [u, v, cw, ch] = CELL[part], c = Math.cos(LEAN), s = Math.sin(LEAN); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q], j) => { at.setXYZ(i * 4 + j, x + p * w / 2, y + q * h / 2 * c, Z + q * h / 2 * s); uv.setXY(i * 4 + j, (u + (p + 1) / 2 * cw) / W, 1 - (v + (1 - q) / 2 * ch) / H); }); }); at.needsUpdate = uv.needsUpdate = true; for (const k of Object.keys(last)) delete last[k]; };
  return { mesh, fit, get redraws() { return n; },
    update(dt, model) { if ((wait -= dt) > 0) return; wait = TICK; if (!ctx) make(); const m = { ...model(), kind }; let changed = false; for (const part of ['flight', 'scope', 'ship', 'line']) { const key = signature(m, part); if (last[part] === key) continue; last[part] = key; paint(ctx, m, part); changed = true; n++; } if (changed) texture.needsUpdate = true; } };
}
const signature = (m, part) => { const { type, kind } = m, q = v => Math.round((v || 0) * 100); return part + JSON.stringify(part === 'flight' ? [type, kind, m.speed, q(m.throttle), q(m.boost), m.alt, m.bearing, m.pitch, m.vector] : part === 'ship' ? [type, kind, m.hullN, m.shieldN, m.gun, q(m.heat), m.missiles, m.rack, q(m.reload), m.hold] : part === 'scope' ? [type, kind, m.range, m.threats, m.blips.map(b => [b.kind, q(b.x), q(b.y)])] : [type, m.line, m.target && [q(m.target.hull), q(m.target.lock), m.target.on]]); };
