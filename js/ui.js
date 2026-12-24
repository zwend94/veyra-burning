// DOM interface: HUD, panels, menus and map. Conventions the engine relies on:
//  heading = view yaw in radians, forward = (-sin h, -cos h), north is -Z
//  marker.angle = screen-space radians (atan2(dy,dx)); damage(dir): 0 = ahead, positive = right
//  reticle.stick and every other x,y = CSS px; radar rects = [minX,minZ,w,d,tier] in blip units, world axes (drawRadar rotates them by heading)
import { G, clamp } from './core.js';
import { audio } from './audio.js';

const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const button = (parent, text, cls, fn) => { const b = $('button', cls || 'btn', parent, text); b.type = 'button'; if (fn) b.onclick = fn; return b; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer:coarse)');
const fmtDist = d => d == null || d === '' ? '' : typeof d !== 'number' ? d : d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m';

// cached DOM writes
const txt = (e, v) => { v = v == null ? '' : String(v); if (e._t !== v) e.textContent = e._t = v; };
const show = (e, on) => { on = !!on; if (e._h !== !on) e.hidden = e._h = !on; };
const sty = (e, k, v) => { const c = e._s || (e._s = {}); if (c[k] !== v) e.style[k] = c[k] = v; };
const cls = (e, k, on) => { const c = e._c || (e._c = {}); on = !!on; if (c[k] !== on) e.classList.toggle(k, c[k] = on); };
const move = (e, x, y, extra = '') => sty(e, 'transform', `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)${extra}`);

let root, hudEl, H, onChange = null, io = null, inited = false;
const stack = [];

// ------------------------------------------------------------- screen stack
function open(kind, o = {}) {
  ui.init();
  const el = $('div', 'screen ' + kind, root);
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.label || kind);
  const s = { kind, el, t0: performance.now(), ...o };
  el.addEventListener('click', e => {
    if (performance.now() - s.t0 < 180) { e.stopPropagation(); e.preventDefault(); return; }
    if (e.target.closest('button')) audio.sfx('ui');
  }, true);
  stack.push(s);
  document.body.classList.add('modal');
  if (document.pointerLockElement) document.exitPointerLock();
  startPad();
  return s;
}
function remove(s) {
  const i = stack.indexOf(s); if (i < 0) return false;
  stack.splice(i, 1); s.el.remove(); s.dispose?.();
  const top = stack[stack.length - 1];
  if (top) { top.el.hidden = false; top.ret?.focus({ preventScroll: true }); }
  else { document.body.classList.remove('modal'); document.activeElement?.blur?.(); }
  return true;
}
// open a sub page over the current menu, hiding the menu until it closes
function sub(kind, o) {
  const under = stack[stack.length - 1];
  if (under) under.ret = document.activeElement;
  const s = open(kind, o);
  if (under) under.el.hidden = true;
  return s;
}
const focusables = el => [...el.querySelectorAll('button:not([disabled]),input,[tabindex="0"]')].filter(e => e.offsetParent !== null);
const focusFirst = el => focusables(el)[0]?.focus({ preventScroll: true });
function moveFocus(s, d) {
  const l = focusables(s.el); if (!l.length) return;
  const i = l.indexOf(document.activeElement);
  l[i < 0 ? 0 : (i + d + l.length) % l.length].focus();
}

addEventListener('keydown', e => {
  const s = stack[stack.length - 1]; if (!s || e.ctrlKey || e.metaKey || e.altKey) return;
  e.stopPropagation();
  if (e.code === 'Tab') return;
  const early = performance.now() - s.t0 < 180;
  const range = e.target.tagName === 'INPUT' && /Arrow(Left|Right)/.test(e.code);
  if (range) return;
  if (/^(Arrow|Space|Enter|NumpadEnter|Escape)/.test(e.code)) e.preventDefault();
  if (early || (e.repeat && !e.code.startsWith('Arrow'))) return;
  if (s.key?.(e)) return;
  if (e.code === 'Escape') s.back?.();
  else if (e.code === 'ArrowDown' || e.code === 'ArrowRight') moveFocus(s, 1);
  else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') moveFocus(s, -1);
  else if (/^(Enter|NumpadEnter|Space)$/.test(e.code)) {
    const a = document.activeElement;
    if (a && s.el.contains(a)) { a.click(); } else focusFirst(s.el);
  }
}, true);

let padOn = false, padPrev = null;
function startPad() {
  if (padOn) { padPrev = null; return; }
  padOn = true; padPrev = null;
  const tick = () => {
    if (!stack.length) { padOn = false; return; }
    requestAnimationFrame(tick);
    const p = [...(navigator.getGamepads?.() || [])].find(g => g);
    if (!p) return;
    const b = i => !!p.buttons[i]?.pressed, ax = p.axes;
    const now = { up: b(12) || ax[1] < -0.6, down: b(13) || ax[1] > 0.6, left: b(14) || ax[0] < -0.6, right: b(15) || ax[0] > 0.6, a: b(0), b: b(1), start: b(9) };
    const was = padPrev || now; padPrev = now;
    const s = stack[stack.length - 1], hit = k => now[k] && !was[k];
    if (performance.now() - s.t0 < 180) return;
    const f = document.activeElement, range = f?.type === 'range' && s.el.contains(f);
    if (range && (hit('left') || hit('right'))) { hit('left') ? f.stepDown() : f.stepUp(); f.dispatchEvent(new Event('input')); }
    else if (hit('up') || hit('left')) moveFocus(s, -1);
    else if (hit('down') || hit('right')) moveFocus(s, 1);
    else if (hit('a')) { if (s.advance?.()) return; if (f && s.el.contains(f)) f.click(); else focusFirst(s.el); }
    else if (hit('b') || (hit('start') && s.kind === 'pause')) s.back?.();
  };
  requestAnimationFrame(tick);
}

// ------------------------------------------------------------- HUD build
const EYE = '<svg viewBox="0 0 32 20" aria-hidden="true"><path class="lid" d="M1 10 9 3h14l8 7-8 7H9z"/><path class="iris" d="M16 4.5 20 10l-4 5.5L12 10z"/></svg>';

// cost and cd mirror PUSH and PULL in powers.js
const POWERS = [{ act: 'push', key: 'F', name: 'Push', cost: 30, cd: 1.2 }, { act: 'pull', key: 'R', name: 'Pull', cost: 25, cd: 1.5 }];

function bar(parent, name, kind) {
  const r = $('div', 'bar ' + kind, parent), l = $('span', 'lab', r, name), t = $('i', 'trk', r), f = $('i', 'fill', t), v = $('span', 'val', r);
  return { r, l, f, v, set(frac, val) { sty(f, 'transform', `scaleX(${clamp(frac || 0, 0, 1).toFixed(3)})`); if (val != null) txt(v, val); cls(r, 'low', frac < 0.3); } };
}
function buildHud() {
  const h = hudEl, o = {};
  o.vig = $('div', 'vig', h);
  o.arcs = [0, 1, 2, 3].map(() => $('div', 'arc', h)); o.arcI = 0;
  o.marks = $('div', 'layer', h); o.pool = [];
  o.lead = $('div', 'lead', h);
  o.tgt = $('div', 'tgt', h); o.tbox = $('div', 'tbox', o.tgt); o.tinfo = $('div', 'tinfo', o.tgt);
  o.tname = $('b', '', o.tinfo); o.tdist = $('span', '', o.tinfo);
  o.tsh = $('i', 'tbar sh', o.tinfo); o.tsh.f = $('i', '', o.tsh); o.thu = $('i', 'tbar hu', o.tinfo); o.thu.f = $('i', '', o.thu);
  o.lock = $('div', 'lockring', o.tgt); o.lockt = $('span', 'locktxt', o.tgt);
  o.stick = $('div', 'stick', h); o.stickLine = $('div', 'stickline', h);
  o.ret = $('div', 'ret', h); o.ticks = ['n', 'e', 's', 'w'].map(d => $('i', 't ' + d, o.ret)); $('i', 'dot', o.ret); $('i', 'sweep', o.ret); $('i', 'hitx', o.ret);

  const tl = $('div', 'tl', h);
  o.obj = $('div', 'plate obj', tl); o.otitle = $('b', '', o.obj); o.otext = $('p', '', o.obj); o.osub = $('small', '', o.obj); o.odist = $('em', '', o.obj); o.ohint = $('span', 'hint', o.obj);
  o.job = $('div', 'plate obj job', tl); o.jtitle = $('b', '', o.job); o.jtext = $('p', '', o.job); o.jsub = $('small', '', o.job);
  o.tip = $('div', 'plate tip', tl); o.tip.hidden = true; o.tipk = $('span', 'hint', o.tip);
  o.zone = $('div', 'zone', h);
  const tr = $('div', 'tr', h);
  o.radar = $('canvas', 'radar', tr); o.radar.setAttribute('aria-label', 'Radar');
  o.heat = $('div', 'heat', tr); o.pips = [0, 1, 2, 3, 4].map(() => { const p = $('i', 'pip', o.heat); p.innerHTML = EYE; return p; });
  o.credits = $('div', 'credits', tr);
  const bl = $('div', 'plate bl', h);
  o.veh = $('b', 'veh', bl);
  o.hp = bar(bl, 'Health', 'hp'); o.sh = bar(bl, 'Shield', 'sh');
  o.foc = bar(bl, 'Focus', 'focus'); show(o.foc.r, false);
  o.pows = $('div', 'pows', bl); show(o.pows, false);
  o.keys = POWERS.map(p => { const e = $('span', 'pow', o.pows), k = $('kbd', '', e, p.key); $('span', '', e, p.name); return { e, sweep: $('i', 'cd', k) }; });
  { const e = $('span', 'pow sel', o.pows), k = $('kbd', '', e, 'T'); o.sel = { e, name: $('span', '', e), cost: $('small', '', e), next: $('small', 'next', e, 'Z next'), sweep: $('i', 'cd', k) }; show(e, false); }
  o.veil = $('div', 'slowveil', h); show(o.veil, false);
  const br = $('div', 'plate br', h);
  const big = $('div', 'big', br);
  const sp = $('div', 'spd', big); o.speed = $('strong', '', sp); $('span', '', sp, 'm/s');
  o.altw = $('div', 'alt', big); $('span', '', o.altw, 'Alt'); o.alt = $('strong', '', o.altw);
  o.misw = $('div', 'mis', big); $('span', '', o.misw, 'Missiles'); o.mis = $('strong', '', o.misw);
  o.big = big;
  o.thr = bar(br, 'Throttle', 'thr'); o.bst = bar(br, 'Boost', 'bst'); o.pack = bar(br, 'Pack', 'bst'); o.gun = bar(br, 'Gun heat', 'gun');
  o.blade = $('span', 'bld', o.gun.r); show(o.blade, false);
  o.combo = $('span', 'combo', o.blade); o.cpips = [0, 1, 2].map(() => $('i', '', o.combo)); o.guard = $('b', '', o.blade, 'Block');
  return o;
}

function marker(i) {
  let m = H.pool[i];
  if (!m) { m = H.pool[i] = $('div', 'mk', H.marks); m.ic = $('i', 'ic', m); m.ar = $('i', 'ar', m); m.lb = $('span', '', m); m.nm = $('b', '', m.lb); m.ds = $('small', '', m.lb); }
  return m;
}

const BLIP = { story: '#ff7a3c', job: '#ffd36b', place: '#5fd0c8', enemy: '#b78aff', hostile: '#b78aff', ally: '#ffb347', way: '#ffe9cf', civil: '#a8988a' };
const RECT = ['rgba(104,196,189,.12)', 'rgba(104,196,189,.22)', 'rgba(122,214,206,.34)']; // structure footprints by height tier
let radarCtx = null, radarSize = 0, radarBg = null;
function drawRadar(r, heading) {
  const cv = H.radar, css = cv.clientWidth; if (!css) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), px = Math.round(css * dpr);
  if (px !== radarSize || !radarCtx) { cv.width = cv.height = radarSize = px; radarCtx = cv.getContext('2d'); radarBg = null; }
  const x = radarCtx, c = css / 2, R = c - 8, h = heading || 0;
  if (!radarBg) { radarBg = x.createRadialGradient(c, c, R * .25, c, c, c); radarBg.addColorStop(0, 'rgba(24,11,16,.56)'); radarBg.addColorStop(.75, 'rgba(18,8,12,.74)'); radarBg.addColorStop(1, 'rgba(10,4,7,.92)'); }
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, css, css);
  const ring = k => { x.beginPath(); x.arc(c, c, k, 0, 7); };
  ring(c - 1); x.fillStyle = radarBg; x.fill();
  x.save(); ring(R); x.clip();
  // structures: footprints in world axes, so the ground turns around the player
  if (r.rects?.length) {
    x.save(); x.translate(c, c); x.rotate(h);
    for (const q of r.rects) { x.fillStyle = RECT[q[4]] || RECT[0]; x.fillRect(q[0] * R, q[1] * R, q[2] * R, q[3] * R); }
    x.restore();
  }
  x.lineWidth = 1; x.strokeStyle = 'rgba(255,233,207,.1)'; ring(R * .38); x.stroke(); ring(R * .72); x.stroke();
  x.strokeStyle = 'rgba(255,233,207,.06)'; x.beginPath(); x.moveTo(c - R, c); x.lineTo(c + R, c); x.moveTo(c, c - R); x.lineTo(c, c + R); x.stroke();
  const a = (performance.now() % 2800) / 2800 * Math.PI * 2; // the sweep
  if (x.createConicGradient) {
    const g = x.createConicGradient(a, c, c); g.addColorStop(0, 'rgba(95,208,200,0)'); g.addColorStop(.82, 'rgba(95,208,200,0)'); g.addColorStop(1, 'rgba(95,208,200,.18)');
    x.fillStyle = g; ring(R); x.fill();
    x.strokeStyle = 'rgba(133,226,218,.35)'; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); x.stroke();
  }
  for (const b of r.blips || []) {
    let bx = b.x, by = b.y; const d = Math.hypot(bx, by), out = d > .96; if (out) { bx = bx / d * .96; by = by / d * .96; }
    const X = c + bx * R, Y = c - by * R, col = BLIP[b.kind] || '#ffe9cf';
    x.fillStyle = col;
    if (b.kind === 'civil') { x.globalAlpha = .55; x.beginPath(); x.arc(X, Y, 1.6, 0, 7); x.fill(); x.globalAlpha = 1; continue; }
    if (out) { // off the dial: a chevron on the rim pointing the way
      x.save(); x.translate(X, Y); x.rotate(Math.atan2(Y - c, X - c) + Math.PI / 2); x.globalAlpha = .9;
      x.beginPath(); x.moveTo(0, -5.5); x.lineTo(4.5, 1.5); x.lineTo(-4.5, 1.5); x.closePath(); x.fill(); x.restore(); x.globalAlpha = 1; continue;
    }
    x.globalAlpha = .22; x.beginPath(); x.arc(X, Y, 7, 0, 7); x.fill(); x.globalAlpha = 1; // halo
    x.beginPath();
    if (b.kind === 'enemy' || b.kind === 'hostile') { x.moveTo(X, Y - 4.5); x.lineTo(X + 4, Y + 3.5); x.lineTo(X - 4, Y + 3.5); }
    else if (b.kind === 'story' || b.kind === 'job' || b.kind === 'way') { x.moveTo(X, Y - 5); x.lineTo(X + 5, Y); x.lineTo(X, Y + 5); x.lineTo(X - 5, Y); }
    else x.rect(X - 2.5, Y - 2.5, 5, 5);
    x.fill();
  }
  x.restore();
  ring(c - 1); x.strokeStyle = 'rgba(255,233,207,.16)'; x.lineWidth = 1; x.stroke();
  ring(c - 3); x.strokeStyle = 'rgba(95,208,200,.5)'; x.lineWidth = 1.5; x.stroke();
  x.strokeStyle = 'rgba(255,233,207,.4)'; // rim ticks every 45 degrees, turning with the world
  for (let i = 0; i < 8; i++) { const t = h - Math.PI / 2 + i * Math.PI / 4, M = i % 2 ? 3 : 5, cs = Math.cos(t), sn = Math.sin(t); x.beginPath(); x.moveTo(c + cs * (c - 2), c + sn * (c - 2)); x.lineTo(c + cs * (c - 2 - M), c + sn * (c - 2 - M)); x.stroke(); }
  x.beginPath(); x.moveTo(c, c - 7.5); x.lineTo(c + 5.5, c + 6); x.lineTo(c, c + 2.5); x.lineTo(c - 5.5, c + 6); x.closePath(); // the player
  x.fillStyle = '#ffe9cf'; x.fill(); x.strokeStyle = 'rgba(22,10,14,.7)'; x.lineWidth = 1; x.stroke();
  if (heading != null) { // north, on the rim
    const nx = c + Math.sin(h) * (c - 10), ny = c - Math.cos(h) * (c - 10);
    x.beginPath(); x.arc(nx, ny, 7.5, 0, 7); x.fillStyle = 'rgba(16,7,10,.85)'; x.fill(); x.strokeStyle = 'rgba(255,122,60,.8)'; x.stroke();
    x.font = '700 10px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9cf'; x.fillText('N', nx, ny + .5);
  }
  if (r.range) { x.font = '600 10px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,233,207,.55)'; x.fillText(r.range >= 1000 ? r.range / 1000 + ' km' : r.range + ' m', c, css - 14); }
}

function powers(on, P) {
  const o = H; show(o.foc.r, on); show(o.pows, on);
  if (!on) { o.had = undefined; return; }
  const f = P.focus || 0, now = performance.now();
  o.foc.set(f / (P.focusMax || 100), Math.floor(f));
  if (o.had < POWERS[0].cost && f >= POWERS[0].cost) o.readyT = now + 900;
  o.had = f; cls(o.foc.r, 'ready', now < o.readyT);
  const sweep = (k, left, cost) => { const deg = Math.ceil(clamp(left, 0, 1) * 60) * 6; sty(k.sweep, 'background', deg ? `conic-gradient(transparent ${360 - deg}deg, rgba(10, 4, 6, .78) 0)` : 'none'); cls(k.e, 'dim', f < cost); };
  POWERS.forEach((p, i) => { for (const k of [o.keys[i], o.tpow?.[i]]) if (k) sweep(k, (P[p.act + 'Cd'] || 0) / p.cd, p.cost); });
  // the chosen learned power: name, focus cost and cooldown
  const c = P.sel; show(o.sel.e, c); if (!c) return;
  for (const k of [o.sel, o.tcast]) if (k) { txt(k.name, c.name); txt(k.cost, Math.round(c.cost)); sweep(k, c.cd / c.max, c.cost); }
  show(o.sel.next, c.n > 1);
}
// Buttons that only exist once the blade or the Hush is unlocked
function touchHud(foot, bladed, hush) {
  const o = H, hero = hush || !!G.flags.blade;
  cls(document.body, 'hero', hero);
  if (!o.tpow) return;
  txt(o.aimLabel, bladed ? 'Block' : 'Aim');
  for (const k of o.tpow) show(k.e, foot && hush);
  const sel = foot && hush && G.player.sel; show(o.tcast.e, sel); show(o.tnext, sel && sel.n > 1);
  show(o.hero, hero);
}

// The keys of the lesson the current step teaches, and the touch controls it lights up
function coach(o, h) {
  const k = h ? h.keys.join('|') : ''; if (o.ohint._k === k) return; o.ohint._k = k; o.ohint.textContent = ''; document.body.dataset.coach = h ? h.coach : '';
  for (const [key, what] of h?.keys || []) { const e = $('span', '', o.ohint); $('kbd', '', e, key); e.append(' ' + what); }
}
function hud(s) {
  ui.init();
  const mode = s.mode || 'foot';
  if (document.body.dataset.mode !== mode) document.body.dataset.mode = mode;
  cls(document.body, 'touch', s.touch || coarse.matches);
  show(hudEl, mode !== 'title'); if (mode === 'title') return;
  const o = H, fly = mode !== 'foot', W = innerWidth, Ht = innerHeight;

  const ob = s.objective, jb = s.job;
  show(o.obj, ob); if (ob) { txt(o.otitle, ob.title); txt(o.otext, ob.text); txt(o.osub, ob.sub); txt(o.odist, fmtDist(s.dist)); coach(o, ob.hint); }
  show(o.job, jb); if (jb) { txt(o.jtitle, jb.title); txt(o.jtext, jb.text); txt(o.jsub, jb.sub); }
  show(o.tip, s.tip); if (s.tip) { const k = s.tip.join('|'); if (o.tip._k !== k) { o.tip._k = k; o.tipk.textContent = ''; for (const [key, what] of s.tip) { const e = $('span', '', o.tipk); $('kbd', '', e, key); e.append(' ' + what); } } }
  txt(o.zone, s.zoneName);
  txt(o.credits, `${Math.floor(s.credits || 0).toLocaleString('en-US')} cr`);
  const heat = Math.round(s.heat || 0);
  show(o.heat, heat > 0); o.heat.classList.toggle('hid', !!s.hidden);
  if (o.heat._n !== heat) { o.heat._n = heat; o.pips.forEach((p, i) => p.classList.toggle('lit', i < heat)); o.heat.setAttribute('aria-label', `Wanted level ${heat} of 5`); }

  show(o.veh, fly && s.vehName); txt(o.veh, s.vehName);
  txt(o.hp.l, fly ? 'Hull' : 'Health');
  const hv = fly ? s.hull : s.health, hm = (fly ? s.hullMax : s.healthMax) || 100;
  o.hp.set(hv / hm, Math.ceil(hv || 0));
  const ward = !fly && G.player?.ward > 0 ? G.player : null; txt(o.sh.l, ward ? 'Ward' : 'Shield');
  show(o.sh.r, ward || s.shieldMax > 0); if (ward) o.sh.set(ward.ward / ward.wardMax, Math.ceil(ward.ward)); else o.sh.set(s.shield / (s.shieldMax || 1), Math.ceil(s.shield || 0));
  show(o.veil, !fly && G.slow < 1);

  show(o.big, fly); show(o.thr.r, fly); show(o.bst.r, fly); show(o.pack.r, !fly);
  if (fly) {
    txt(o.speed, Math.round(s.speed || 0)); show(o.altw, s.alt != null); txt(o.alt, Math.round(s.alt || 0));
    show(o.misw, s.missiles != null); txt(o.mis, s.missiles);
    o.thr.set(s.throttle); o.bst.set(s.boost); if (o.lever) { const n = Math.round((s.throttle || 0) * 100); if (n !== o.leverV) { o.leverV = n; o.lever.style.setProperty('--v', n / 100); txt(o.leverN, n ? n + '%' : 'Stop'); } }
  } else o.pack.set(s.pack);
  const P = G.player || {}, bladed = !fly && s.weapon === 'Stillblade', hush = !!G.flags.hush;
  txt(o.gun.l, bladed ? s.weapon : s.weapon ? s.weapon + ' heat' : 'Gun heat'); o.gun.set(s.energy); cls(o.gun.r, 'low', false); cls(o.gun.r, 'hot', !bladed && s.energy > 0.85);
  cls(o.gun.r, 'blade', bladed); show(o.blade, bladed);
  if (bladed) {
    show(o.combo, P.combo > 0); o.cpips.forEach((p, i) => cls(p, 'lit', i < P.combo));
    show(o.guard, P.block > 0.5);
  }
  powers(!fly && hush, P);
  touchHud(!fly, bladed, hush);

  const r = s.reticle;
  show(o.ret, r && r.on); cls(o.ret, 'blade', bladed);
  if (r && r.on) {
    move(o.ret, r.x, r.y); cls(o.ret, 'hit', r.hit);
    const g = Math.round(6 + (r.spread || 0));
    if (o.ret._g !== g) { o.ret._g = g; o.ret.style.setProperty('--g', g + 'px'); }
  }
  const st = r && r.on && r.stick;
  show(o.stick, st); show(o.stickLine, st);
  if (st) {
    move(o.stick, st.x, st.y);
    const dx = st.x - r.x, dy = st.y - r.y;
    move(o.stickLine, r.x, r.y, ` rotate(${Math.atan2(dy, dx).toFixed(3)}rad) scaleX(${Math.round(Math.hypot(dx, dy))})`);
  }
  show(o.lead, s.lead); if (s.lead) move(o.lead, s.lead.x, s.lead.y);

  const t = s.target;
  show(o.tgt, t && t.on);
  if (t && t.on) {
    move(o.tgt, t.x, t.y);
    cls(o.tgt, 'friend', !t.hostile); cls(o.tgt, 'locked', t.lock >= 1); cls(o.tgt, 'flip', t.y > Ht - 190);
    txt(o.tname, t.name); txt(o.tdist, fmtDist(t.dist));
    show(o.tsh, t.shield > 0); sty(o.tsh.f, 'transform', `scaleX(${clamp(t.shield || 0, 0, 1).toFixed(2)})`);
    sty(o.thu.f, 'transform', `scaleX(${clamp(t.hull || 0, 0, 1).toFixed(2)})`);
    const lk = clamp(t.lock || 0, 0, 1);
    show(o.lock, lk > 0 && lk < 1); if (lk > 0 && lk < 1) sty(o.lock, 'transform', `scale(${(2 - lk).toFixed(2)}) rotate(${Math.round(lk * 90) + 45}deg)`);
    txt(o.lockt, lk >= 1 ? 'Locked' : lk > 0 ? 'Locking' : '');
  }

  const ms = s.markers || [];
  for (let i = 0; i < ms.length; i++) {
    const m = ms[i], e = marker(i);
    show(e, true);
    if (e._k !== m.kind) { e._k = m.kind; e.className = 'mk k-' + m.kind; e._c = null; e._s && delete e._s.transform; }
    const x = clamp(m.x, 28, W - 28), y = clamp(m.y, 28, Ht - 28);
    move(e, x, y); cls(e, 'off', !m.on); cls(e, 'left', x > W - 130);
    if (!m.on) sty(e.ar, 'transform', `rotate(${(m.angle || 0).toFixed(2)}rad)`);
    const quiet = !m.on && (m.kind === 'enemy' || m.kind === 'ally');
    txt(e.nm, quiet || !m.on && m.kind === 'place' ? '' : m.label); txt(e.ds, quiet ? '' : fmtDist(m.dist));
  }
  for (let i = ms.length; i < o.pool.length; i++) show(o.pool[i], false);

  if (s.radar) drawRadar(s.radar, s.heading);
}

// ------------------------------------------------------------- transient messages
let toastBox, radioEl, rWho, rText, radioT, bannerEl, bTitle, bSub, bannerT, promptEl, fadeEl, fadeT;

// At most three cards are up; the rest wait. A warning does not wait, and bundle() folds a burst of rewards into one card.
let held = null; const waiting = [];
function toast(text, kind) {
  ui.init();
  if (held) return void held.push(text);
  if (toastBox.children.length >= 3) {
    if (kind !== 'bad') { waiting.push([text, kind]); if (waiting.length > 8) waiting.shift(); return; }
    toastBox.firstChild.remove();
  }
  const t = $('div', 'toast ' + (kind || ''), toastBox, text), ms = 3200 + 900 * (String(text).split('\n').length - 1);
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => { t.remove(); const n = waiting.shift(); if (n) toast(...n); }, ms + 400);
}
function bundle(fn) {
  held = [];
  try { fn(); } finally { const all = held; held = null; if (all.length) toast(all.join('\n'), 'good'); }
}
function radio(who, text) {
  ui.init();
  clearTimeout(radioT);
  if (!text) { radioEl.hidden = true; return; }
  rWho.textContent = who || ''; rText.textContent = text; radioEl.hidden = false;
  radioT = setTimeout(() => { radioEl.hidden = true; }, 2500 + text.length * 45);
}
function banner(title, subtitle) {
  ui.init();
  clearTimeout(bannerT);
  bTitle.textContent = title || ''; bSub.textContent = subtitle || ''; bannerEl.hidden = true;
  void bannerEl.offsetWidth; bannerEl.hidden = !title;
  bannerT = setTimeout(() => { bannerEl.hidden = true; }, 3600);
}
function prompt(text) {
  ui.init();
  text = text || '';
  if (promptEl._p === text) return;
  promptEl._p = text; promptEl.textContent = '';
  promptEl.hidden = !text;
  const m = /^\[?(Space|Tab|[A-Z])\]?\s+(.*)$/.exec(text);
  if (m) { $('kbd', '', promptEl, m[1]); $('span', '', promptEl, m[2]); } else promptEl.textContent = text;
}
function damage(dir) {
  ui.init();
  const flash = (e, ms) => e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: ms });
  flash(H.vig, calm.matches ? 300 : 550);
  if (dir == null) return;
  const a = H.arcs[H.arcI = (H.arcI + 1) % H.arcs.length];
  a.style.transform = `translate(-50%,-50%) rotate(${dir}rad)`;
  flash(a, 900);
}
function fade(on, seconds = 0.5) {
  ui.init();
  clearTimeout(fadeT);
  fadeEl.style.transitionDuration = seconds + 's';
  void fadeEl.offsetWidth;
  fadeEl.classList.toggle('on', !!on);
  return new Promise(res => { fadeT = setTimeout(res, seconds * 1000); });
}

// ------------------------------------------------------------- conversation / shop
let talk = null;
function choose({ name, sub: subtitle, text, opts = [], onClose, wide }) {
  if (talk) remove(talk);
  const pages = (Array.isArray(text) ? text : [text || '']).map(String);
  let page = 0, n = 0, full = false, raf = 0, last = 0;
  const s = talk = open('talk', { label: name || 'Conversation' });
  const box = $('div', 'plate panel' + (wide ? ' wide' : ''), s.el);
  const head = $('header', '', box); $('h2', '', head, name || ''); if (subtitle) $('span', '', head, subtitle);
  button(head, 'Leave', 'btn small', () => s.back());
  const body = $('p', 'say', box); body.tabIndex = -1; body.setAttribute('aria-live', 'off');
  const seen = $('span', '', body), rest = $('span', 'ghost', body);
  const list = $('div', 'opts', box);
  const next = button(box, 'Next', 'btn next', () => advance());

  const paint = () => { const p = pages[page]; seen.textContent = p.slice(0, n | 0); rest.textContent = p.slice(n | 0); };
  function options() {
    list.textContent = '';
    const l = opts.length ? opts : [{ t: 'Goodbye' }];
    l.forEach((o, i) => {
      const b = button(list, null, 'btn opt', () => pickOpt(o));
      b.disabled = !!o.off;
      $('kbd', '', b, i < 9 ? i + 1 : ''); $('span', 'tx', b, o.t); if (o.note) $('em', '', b, o.note);
    });
  }
  function finish() {
    cancelAnimationFrame(raf); full = true; n = pages[page].length; paint();
    const end = page === pages.length - 1;
    next.hidden = end; list.hidden = !end;
    if (end) { options(); focusFirst(list); } else next.focus({ preventScroll: true });
  }
  function start() {
    full = false; n = 0; last = 0; list.hidden = true; next.hidden = false; paint(); body.focus({ preventScroll: true });
    if (calm.matches) return finish();
    const step = t => { n += last ? (t - last) * 0.06 : 0; last = t; if (n >= pages[page].length) return finish(); paint(); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  function advance() {
    if (!full) { finish(); return true; }
    if (page < pages.length - 1) { page++; start(); return true; }
    return false;
  }
  function pickOpt(o) {
    if (o.off) return;
    const r = o.f?.();
    if (talk !== s) return;
    if (r === 'stay') { const i = [...list.children].indexOf(document.activeElement); options(); const l = focusables(list); (list.children[i] && !list.children[i].disabled ? list.children[i] : l[0])?.focus(); }
    else remove(s);
  }
  s.advance = advance;
  s.back = () => { if (remove(s)) onClose?.(); };
  s.dispose = () => { cancelAnimationFrame(raf); if (talk === s) talk = null; };
  s.key = e => {
    const num = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (num) { if (full && page === pages.length - 1) list.children[num[1] - 1]?.click(); return true; }
    if (/^(Space|KeyE|Enter|NumpadEnter)$/.test(e.code)) {
      if (advance()) return true;
      const a = document.activeElement; if (a && box.contains(a)) a.click(); else focusFirst(list);
      return true;
    }
    return false;
  };
  s.el.addEventListener('click', e => { if (performance.now() - s.t0 >= 180 && !e.target.closest('button')) advance(); });
  start();
}

// ------------------------------------------------------------- menus
const CONTROLS = [
  ['On foot', [['W A S D', 'Move'], ['Mouse', 'Look'], ['Shift', 'Sprint'], ['Space', 'Jump'], ['C', 'Dash and dodge'], ['Hold Space in air', 'Boost pack'], ['Left mouse', 'Fire. Stillblade: strike, hold for a heavy cut'], ['Right mouse', 'Aim. Stillblade: block, just before a shot lands to deflect it'], ['1 2 3 or Q', 'Sidearm, scattergun, longbolt'], ['4 or Q', 'Stillblade'], ['F / R', 'The Hush: push / pull'], ['Space twice', 'The Hush: leap'], ['T', 'The Hush: cast the chosen power, once learned'], ['Z', 'The Hush: next power'], ['Gamepad Y / right stick click', 'The Hush: push / pull'], ['Gamepad RB / D-pad right', 'The Hush: cast / next power'], ['I, gamepad Guide or touchpad', 'Character screen'], ['G', 'Pulse charge'], ['B or gamepad D-pad left', 'Use a medkit'], ['E', 'Interact'], ['H', 'Call your ship'], ['M', 'Map']]],
  ['Flying', [['Mouse', 'Steer'], ['W / S', 'Throttle'], ['A / D', 'Roll'], ['Double tap A or D', 'Barrel roll, dodges shots'], ['Gamepad D-pad down, Roll button', 'Barrel roll toward the stick or A / D'], ['Shift', 'Boost'], ['Space / C', 'Rise and sink'], ['Left mouse', 'Guns'], ['Q or right mouse', 'Missile'], ['R or Tab', 'Target'], ['V', 'Cockpit view'], ['X', 'Flip'], ['E', 'Land, dock or exit'], ['J', 'Skip drive'], ['B', 'Use a hull patch kit']]],
];

function page(kind, title) {
  const s = sub(kind, { label: title });
  const box = $('div', 'plate sheet', s.el);
  $('h2', '', box, title);
  const body = $('div', 'body', box);
  s.back = () => remove(s);
  const back = button(box, 'Back', 'btn primary', () => s.back());
  return { s, body, back };
}
function controls() {
  const { body, back } = page('controls', 'Controls');
  body.tabIndex = 0;
  const cols = $('div', 'cols', body);
  for (const [h, rows] of CONTROLS) {
    const c = $('section', '', cols); $('h3', '', c, h);
    const dl = $('dl', '', c);
    for (const [k, v] of rows) { $('dt', '', dl, k); $('dd', '', dl, v); }
  }
  $('p', 'note', body, 'Esc pauses. A gamepad works too. On touch screens, the left thumb moves and the right side looks. In flight the left thumb steers and the Speed slider beside it sets the throttle, which stays where you leave it.');
  back.focus({ preventScroll: true });
}
function settings(arg) {
  const cb = typeof arg === 'function' ? arg : arg?.onChange || onChange;
  const { s, body } = page('settings', 'Settings');
  const set = (k, v) => { G[k] = v; if (k === 'volume') audio.setVolume(v); cb?.(k, v); };
  const slider = (label, key, min, max, step, fmt) => {
    const row = $('label', 'row', body); $('span', '', row, label);
    const i = $('input', '', row); Object.assign(i, { type: 'range', min, max, step }); i.value = G[key];
    const v = $('output', '', row, fmt(+i.value));
    i.oninput = () => { set(key, +i.value); v.textContent = fmt(+i.value); };
  };
  slider('Mouse sensitivity', 'sens', 0.2, 3, 0.1, v => v.toFixed(1));
  const inv = $('div', 'row', body); $('span', '', inv, 'Invert Y');
  const ib = button(inv, '', 'btn seg', () => { set('invert', !G.invert); paintInv(); });
  const paintInv = () => { ib.textContent = G.invert ? 'On' : 'Off'; ib.setAttribute('aria-pressed', !!G.invert); };
  paintInv();
  slider('Volume', 'volume', 0, 1, 0.05, v => Math.round(v * 100) + '%');
  const q = $('div', 'row', body); $('span', '', q, 'Quality');
  const grp = $('div', 'segs', q);
  const qs = ['Low', 'Medium', 'High'].map((n, i) => button(grp, n, 'btn seg', () => { set('quality', i); paintQ(); }));
  const paintQ = () => qs.forEach((b, i) => b.setAttribute('aria-pressed', G.quality === i));
  paintQ();
  if (io) {
    const r = $('div', 'row', body); $('span', '', r, `Save slot ${io.slot()}`);
    const g = $('div', 'segs', r), note = $('p', 'note', body); note.setAttribute('aria-live', 'polite');
    const say = (text, kind) => { note.textContent = text; toast(text, kind); };
    button(g, 'Export save', 'btn seg', () => {
      const f = io.export(); if (!f) return say('Nothing is saved in this slot yet.', 'bad');
      const a = $('a', '', document.body), url = URL.createObjectURL(new Blob([f.text], { type: 'application/json' }));
      a.href = url; a.download = f.name; a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      say(`Slot ${io.slot()} exported as ${f.name}.`, 'good');
    });
    button(g, 'Import save', 'btn seg', () => {
      const i = $('input'); i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = async () => {
        const f = i.files[0]; if (!f) return; let ok = false;
        try { ok = f.size < 1e6 && io.import(await f.text()); } catch { }
        if (ok === 'full') return say('Browser storage is full or blocked, so the save could not be imported.', 'bad');
        say(ok ? `Save imported into slot ${io.slot()}.` : 'That file is not a Veyra Burning save.', ok ? 'good' : 'bad');
      };
      i.click();
    });
  }
  focusFirst(s.el);
}
const when = at => at ? new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Earlier save';
const slotName = o => o.title ? `Chapter ${o.chapter}: ${o.title}` : 'Story complete';
// Pick one of the save slots; `empty` says whether unused slots can be chosen
function slots({ title: head, list = [], empty, onPick }) {
  const { body, back } = page('slots', head);
  const l = $('div', 'opts', body);
  for (const o of list) {
    const b = button(l, null, 'btn opt', () => onPick?.(o));
    b.disabled = !o.used && !empty && !o.broken;
    $('kbd', '', b, o.n); $('span', 'tx', b, o.used ? slotName(o) : o.broken === 'newer' ? 'Made by a newer version' : o.broken ? 'Damaged save' : 'Empty');
    if (o.broken) $('em', '', b, o.backup ? `Backup from ${when(o.backup.at)}` : 'No backup');
    if (o.used) $('em', '', b, `${o.credits} cr, ${when(o.at)}`);
  }
  (focusables(l)[0] || back).focus({ preventScroll: true });
}
function confirm(head, text, yes, fn) {
  const { body, back } = page('confirm', head);
  $('p', '', body, text);
  button(body, yes, 'btn', fn);
  back.focus({ preventScroll: true });
}
function credits() {
  const { body, back } = page('credits', 'Credits');
  $('p', '', body, 'Veyra Burning is set in an original universe.');
  $('p', '', body, 'Made with Three.js, used under the MIT licence.');
  $('p', '', body, 'All models, sound and music are generated in code.');
  back.focus({ preventScroll: true });
}

function title({ canContinue, slots: list, onRestore, onNew, onContinue, onLoad, onChange: cb } = {}) {
  clear();
  if (cb) onChange = cb;
  document.body.dataset.mode = 'title'; show(hudEl, false);
  const s = open('title', { label: 'Veyra Burning' });
  const h = $('h1', '', s.el); $('span', '', h, 'Veyra'); $('span', '', h, 'Burning');
  const nav = $('nav', '', s.el);
  const go = fn => () => { remove(s); fn?.(); };
  if (canContinue) button(nav, 'Continue', 'btn primary', go(onContinue));
  const pick = (head, empty, fn) => slots({ title: head, list: list(), empty, onPick: o => {
    const start = () => { clear(); fn?.(o.n); };
    if (o.broken && !empty) {
      if (!o.backup) return toast(o.broken === 'newer' ? 'This save needs a newer version of the game. Reload the page to update.' : 'This save cannot be read and has no backup. You can start a new game here.', 'bad');
      return confirm(`Restore slot ${o.n}?`, `This save cannot be read. Its backup from ${when(o.backup.at)} is ${slotName(o.backup)}, ${o.backup.credits} cr. The unreadable data is set aside.`, 'Restore', () => { clear(); toast(onRestore?.(o.n) ? `Slot ${o.n} restored` : 'The backup could not be restored', 'info'); });
    }
    if (o.broken) return confirm(`Use slot ${o.n}?`, `Something is saved here that this version cannot read. A new game here replaces it${o.backup ? '. Load game can restore its backup instead' : ''}.`, 'Replace', start);
    if (empty && o.used) confirm(`Overwrite slot ${o.n}?`, `${slotName(o)}, ${o.credits} cr, ${when(o.at)}. A new game here replaces it.`, 'Overwrite', start); else start();
  } });
  const used = () => !!list?.().some(o => o.used || o.broken);
  button(nav, 'New game', canContinue ? 'btn' : 'btn primary', () => used() ? pick('New game', true, onNew) : go(() => onNew?.(1))());
  if (list && used()) button(nav, 'Load game', 'btn', () => pick('Load game', false, onLoad));
  button(nav, 'Controls', 'btn', controls);
  button(nav, 'Settings', 'btn', () => settings());
  button(nav, 'Credits', 'btn', credits);
  focusFirst(nav);
}

function pause({ onResume, onMap, onControls, onSettings, onAbandon, onQuit, onPhoto, onChar, onChange: cb } = {}) {
  if (stack.some(s => s.kind === 'pause')) return;
  if (cb) onChange = cb;
  const s = open('pause', { label: 'Paused' });
  const box = $('div', 'plate menu', s.el); $('h2', '', box, 'Paused');
  const then = fn => () => { remove(s); fn?.(); };
  s.back = then(onResume);
  s.key = e => e.code === 'KeyP' && (s.back(), true);
  button(box, 'Resume', 'btn primary', s.back);
  if (onMap) button(box, 'Map', 'btn', then(onMap));
  if (onChar) button(box, 'Character and pack', 'btn', then(onChar)); // the only way to the pack on a touch screen
  if (onPhoto) button(box, 'Photo mode', 'btn', then(onPhoto));
  button(box, 'Controls', 'btn', onControls || controls);
  button(box, 'Settings', 'btn', () => onSettings ? onSettings() : settings());
  if (onAbandon) button(box, 'Abandon job', 'btn', () => { remove(s); onAbandon(); onResume?.(); });
  if (onQuit) button(box, 'Quit to title', 'btn', then(onQuit));
  focusFirst(box);
}

function dead({ text, onOk } = {}) {
  clear();
  const s = open('dead', { label: 'You went down' });
  $('h2', '', s.el, 'You went down');
  if (text) $('p', '', s.el, text);
  const b = button(s.el, 'Get back up', 'btn primary', () => { remove(s); onOk?.(); });
  b.focus({ preventScroll: true });
}

// ------------------------------------------------------------- map
function map({ zone, places = [], player, markers = [], travelLabel, filter = {}, onFilter, onWaypoint, onTravel, onClose } = {}) {
  if (stack.some(s => s.kind === 'map')) return;
  const s = sub('map', { label: 'Map' });
  const space = zone === 'space';
  const head = $('header', '', s.el); $('h2', '', head, space ? 'Space above Veyra' : 'Veyra');
  // Filters: Places (city or orbit places), Objectives (mission markers; the active one always shows), Enemies (hostile orbit places),
  // Shops (merchants the hero has found; a second row picks what they deal in)
  const FILTERS = [['places', 'Places'], ['objectives', 'Objectives'], ['enemies', 'Enemies'], ['shops', 'Shops']], fl = { places: true, objectives: true, enemies: true, shops: false, ...filter };
  const fbox = $('div', 'filters', head), fbtn = {};
  for (const [k, label] of FILTERS) { const b = button(fbox, label, 'btn seg', () => { fl[k] = !fl[k]; onFilter?.({ ...fl }); apply(); }); fbtn[k] = b; }
  const groups = ['All', ...new Set(places.filter(p => p.kind === 'shop').map(p => p.group))], tbtn = {};
  let tbox = null;
  let type = 'All';
  const done = () => { if (remove(s)) onClose?.(); };
  s.back = done;
  s.key = e => e.code === 'KeyM' && (done(), true);
  button(head, 'Close', 'btn small', done);
  tbox = $('div', 'filters types', head); // under the header row, scrolling sideways so it never crowds the chart
  for (const g of groups) tbtn[g] = button(tbox, g, 'btn seg', () => { type = g; apply(); });
  const cv = $('canvas', 'chart', s.el); cv.setAttribute('aria-label', 'Map of the area');
  const list = $('ul', 'places', s.el);
  const rows = new Map();
  let sel = null, pts = [];
  const shownPlace = p => p.kind === 'shop' ? fl.shops && (type === 'All' || p.group === type) : p.kind === 'enemy' ? fl.enemies : fl.places;
  const shownMarker = m => m.active || fl.objectives;
  function apply() {
    for (const [p, li] of rows) li.hidden = !shownPlace(p);
    if (sel && !shownPlace(sel)) sel = null;
    for (const [k] of FILTERS) fbtn[k].setAttribute('aria-pressed', fl[k]);
    if (fl.shops) list.prepend(...[...rows].filter(([p]) => p.kind === 'shop').map(([, li]) => li)); else for (const [p, li] of rows) if (p.kind === 'shop') list.append(li);
    tbox.hidden = !fl.shops || groups.length < 2; for (const g of groups) tbtn[g].setAttribute('aria-pressed', g === type);
    draw();
  }
  for (const p of places) {
    const li = $('li', '', list); rows.set(p, li);
    li.dataset.kind = p.kind;
    const h = $('div', 'ph', li); $('b', '', h, p.name); $('em', '', h, fmtDist(p.dist));
    if (p.blurb) $('p', '', li, p.blurb);
    const a = $('div', 'acts', li);
    button(a, 'Set waypoint', 'btn small', () => { done(); onWaypoint?.(p.id); });
    if (travelLabel && p.travel !== false) button(a, travelLabel, 'btn small primary', () => { done(); onTravel?.(p.id); });
    li.addEventListener('focusin', () => { sel = p; draw(); });
    li.addEventListener('pointerenter', () => { sel = p; draw(); });
  }
  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr;
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const all = [...places, ...(player ? [player] : [])], vis = places.filter(shownPlace), vm = markers.filter(shownMarker);
    const shops = vis.filter(p => p.kind === 'shop').length; cv.dataset.marks = `${vis.length - shops} places, ${vm.length} objectives${shops ? `, ${shops} shops` : ''}`;
    const xs = all.map(p => p.x), zs = all.map(p => p.z);
    const x0 = Math.min(...xs, 0), x1 = Math.max(...xs, 0), z0 = Math.min(...zs, 0), z1 = Math.max(...zs, 0);
    const pad = Math.min(56, w * 0.14);
    const k = Math.min((w - pad * 2) / Math.max(x1 - x0, 320), (h - pad * 2) / Math.max(z1 - z0, 320));
    const X = v => w / 2 + (v - (x0 + x1) / 2) * k, Y = v => h / 2 + (v - (z0 + z1) / 2) * k;
    x.fillStyle = space ? '#0b0912' : '#150a0f'; x.fillRect(0, 0, w, h);
    if (space) {
      x.fillStyle = 'rgba(255,233,207,.3)';
      for (let i = 0; i < 160; i++) x.fillRect((i * 137.508 * 7) % w, (i * 71.31 * 13) % h, i % 9 ? 1 : 2, i % 9 ? 1 : 2);
      x.strokeStyle = 'rgba(95,208,200,.12)'; x.lineWidth = 1;
      for (let i = 1; i < 6; i++) { x.beginPath(); x.arc(X(0), Y(0), i * Math.max(w, h) / 9, 0, 7); x.stroke(); }
    } else {
      let step = 320; while (step * k < 30) step *= 2;
      x.lineWidth = 1;
      for (const [vert, from, span] of [[true, X(0), w], [false, Y(0), h]]) {
        const gap = step * k;
        for (let v = ((from % gap) + gap) % gap, i = 0; v < span; v += gap, i++) {
          x.strokeStyle = i % 4 ? 'rgba(95,208,200,.07)' : 'rgba(95,208,200,.16)';
          x.beginPath(); if (vert) { x.moveTo(v, 0); x.lineTo(v, h); } else { x.moveTo(0, v); x.lineTo(w, v); } x.stroke();
        }
      }
    }
    const vig = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.hypot(w, h) * .62);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(5,2,3,.55)'); x.fillStyle = vig; x.fillRect(0, 0, w, h);
    const cut = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); };
    for (const p of vis) if (p.link) { x.strokeStyle = '#ffd36b'; x.lineWidth = 1.5; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(X(p.x), Y(p.z)); x.lineTo(X(p.link[0]), Y(p.link[1])); x.stroke(); x.setLineDash([]); }
    pts = [];
    const used = [];
    x.font = '600 14px "Saira Condensed","Arial Narrow",sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center';
    for (const p of [...vis].sort((a, b) => (b === sel) - (a === sel))) {
      const px = X(p.x), py = Y(p.z), on = p === sel; pts.push([px, py, p]);
      if (p.kind === 'shop') continue;
      if (space) {
        x.fillStyle = BLIP[p.kind] || '#5fd0c8'; x.beginPath();
        if (/station|carrier|frigate|dread|enemy|ally/.test(p.kind + ' ' + p.id) && p.id !== 'belt') { x.moveTo(px - 11, py); x.lineTo(px - 4, py - 6); x.lineTo(px + 11, py); x.lineTo(px - 4, py + 6); }
        else { x.moveTo(px, py - 8); x.lineTo(px + 8, py); x.lineTo(px, py + 8); x.lineTo(px - 8, py); }
        x.fill();
      } else {
        const nr = clamp(100 * k, 9, 34);
        x.globalAlpha = .18; cut(px, py, nr + 5); x.fillStyle = on ? '#ff7a3c' : '#5fd0c8'; x.fill(); x.globalAlpha = 1;
        cut(px, py, nr); x.fillStyle = on ? '#1f5a60' : '#2a141b'; x.fill();
        x.strokeStyle = on ? '#ffe9cf' : 'rgba(95,208,200,.8)'; x.lineWidth = on ? 2 : 1.5; x.stroke();
      }
      const off = (space ? 12 : clamp(100 * k, 9, 34)) + 12, tw = x.measureText(p.name).width + 14;
      const lx = clamp(px, tw / 2 + 2, w - tw / 2 - 2);
      for (const ly of [py + off, py - off]) {
        const b = [lx - tw / 2, ly - 9, lx + tw / 2, ly + 9];
        if (used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) continue;
        used.push(b); x.beginPath(); if (x.roundRect) x.roundRect(b[0], b[1], tw, 18, 9); else x.rect(b[0], b[1], tw, 18);
        x.fillStyle = 'rgba(12,5,8,.82)'; x.fill(); x.strokeStyle = on ? 'rgba(255,122,60,.6)' : 'rgba(255,233,207,.14)'; x.lineWidth = 1; x.stroke();
        x.fillStyle = on ? '#ff7a3c' : '#ffe9cf'; x.fillText(p.name, lx, ly + 1); break;
      }
    }
    for (const p of vis) if (p.kind === 'shop') { const px = X(p.x), py = Y(p.z), on = p === sel; x.fillStyle = on ? '#ff7a3c' : '#ffb347'; x.beginPath(); x.arc(px, py, on ? 6 : 3.5, 0, 7); x.fill(); x.strokeStyle = '#160a0e'; x.lineWidth = 1.5; x.stroke(); if (on) { const tw = x.measureText(p.name).width + 8, lx = clamp(px, tw / 2 + 2, w - tw / 2 - 2); x.beginPath(); if (x.roundRect) x.roundRect(lx - tw / 2, py - 28, tw, 18, 9); else x.rect(lx - tw / 2, py - 28, tw, 18); x.fillStyle = 'rgba(12,5,8,.92)'; x.fill(); x.fillStyle = '#ffe9cf'; x.fillText(p.name, lx, py - 18); } }
    if (sel && sel.kind !== 'shop') { x.save(); x.shadowColor = '#ff7a3c'; x.shadowBlur = 12; x.strokeStyle = '#ff7a3c'; x.lineWidth = 2; cut(X(sel.x), Y(sel.z), space ? 18 : clamp(100 * k, 9, 34) + 6); x.stroke(); x.restore(); }
    for (const m of vm) {
      if (m.x == null || m.z == null) continue;
      const px = X(m.x), py = Y(m.z), col = BLIP[m.kind] || '#ffd36b';
      x.globalAlpha = m.active ? .3 : .16; x.fillStyle = col; x.beginPath(); x.arc(px, py, 13, 0, 7); x.fill(); x.globalAlpha = 1;
      x.fillStyle = col; x.beginPath(); x.moveTo(px, py - 8); x.lineTo(px + 7, py); x.lineTo(px, py + 8); x.lineTo(px - 7, py); x.closePath(); x.fill();
      x.strokeStyle = '#160a0e'; x.lineWidth = 2; x.stroke();
    }
    if (player) {
      x.save(); x.translate(X(player.x), Y(player.z));
      x.globalAlpha = .2; x.fillStyle = '#ff7a3c'; x.beginPath(); x.arc(0, 0, 16, 0, 7); x.fill(); x.globalAlpha = 1;
      x.rotate(-(player.heading || 0));
      x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 8); x.lineTo(0, 4); x.lineTo(-8, 8); x.closePath();
      x.fillStyle = '#ffe9cf'; x.fill(); x.strokeStyle = '#ff7a3c'; x.lineWidth = 2; x.stroke(); x.restore();
    }
    x.beginPath(); x.arc(w - 26, 26, 14, 0, 7); x.fillStyle = 'rgba(12,5,8,.7)'; x.fill(); x.strokeStyle = 'rgba(255,233,207,.25)'; x.lineWidth = 1; x.stroke();
    x.fillStyle = '#ff7a3c'; x.beginPath(); x.moveTo(w - 26, 16); x.lineTo(w - 23, 23); x.lineTo(w - 29, 23); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,233,207,.9)'; x.font = '700 12px "Saira Condensed",sans-serif'; x.fillText('N', w - 26, 31);
    const SC = [100, 200, 500, 1000, 2000, 5000, 10000], mx = Math.min(150, w * .25); // scale bar
    let len = SC[0]; for (const s of SC) if (s * k <= mx) len = s;
    const sw = len * k, sx = 18, gy = h - 20;
    x.strokeStyle = 'rgba(255,233,207,.6)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(sx, gy); x.lineTo(sx + sw, gy); x.moveTo(sx, gy - 4); x.lineTo(sx, gy + 4); x.moveTo(sx + sw, gy - 4); x.lineTo(sx + sw, gy + 4); x.stroke();
    x.textAlign = 'left'; x.font = '600 12px "Saira Condensed",sans-serif'; x.fillStyle = 'rgba(255,233,207,.7)';
    x.fillText(len >= 1000 ? len / 1000 + ' km' : len + ' m', sx + sw + 8, gy + 1);
    x.textAlign = 'center';
  }
  cv.onclick = e => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const hit = pts.map(([x, y, p]) => [Math.hypot(x - mx, y - my), p]).sort((a, b) => a[0] - b[0])[0];
    if (hit && hit[0] < 40) { sel = hit[1]; draw(); rows.get(sel).querySelector('button').focus(); }
  };
  addEventListener('resize', draw); s.dispose = () => removeEventListener('resize', draw);
  apply(); document.fonts?.ready.then(() => s.el.isConnected && draw());
  focusFirst(list);
}

// ------------------------------------------------------------- touch
function buildTouch() {
  const t = $('div', '', document.body); t.id = 'touch';
  $('div', '', t).id = 'tl-look';
  const st = $('div', '', t); st.id = 'tl-stick'; $('i', '', st);
  // the throttle of whatever is being flown: stays where the thumb leaves it (read in input.js)
  const th = H.lever = $('div', '', t); th.id = 'tl-thr'; $('i', '', th); $('b', '', th); $('span', '', th, 'Speed'); H.leverN = $('small', '', th);
  const names = { fire: 'Fire', aim: 'Aim', jump: 'Jump', act: 'Use', boost: 'Boost', missile: 'Missile', target: 'Target', map: 'Map', menu: 'Menu', call: 'Ship', down: 'Down', roll: 'Roll', flip: 'Flip' };
  const add = (act, n) => { const b = $('button', 'tb', t); b.type = 'button'; b.dataset.act = act; b.foot = $('span', 'on-foot', b, act === 'missile' ? 'Swap' : n); $('span', 'in-air', b, { jump: 'Up', act: 'Land' }[act] || n); return b; };
  for (const [act, n] of Object.entries(names)) { const b = add(act, n); if (act === 'aim') H.aimLabel = b.foot; }
  H.tpow = POWERS.map(p => { const e = add(p.act, p.name); show(e, false); return { e, sweep: $('i', 'cd', e) }; });
  H.hero = add('char', 'Hero'); show(H.hero, false);
  { const e = add('cast', ''), box = e.foot; H.tcast = { e, name: $('span', '', box), cost: $('small', '', box), sweep: $('i', 'cd', e) }; show(e, false); }
  H.tnext = add('power', 'Next'); show(H.tnext, false);
}

function clear() { while (stack.length) remove(stack[stack.length - 1]); }

function init(opts) {
  if (opts?.onChange) onChange = opts.onChange;
  if (opts?.saves) io = opts.saves;
  if (inited) return; inited = true;
  hudEl = document.getElementById('hud'); root = document.getElementById('ui');
  H = buildHud();
  const msg = $('div', 'msgs', document.body);
  radioEl = $('div', 'plate radio', msg); rWho = $('b', '', radioEl); rText = $('span', '', radioEl); radioEl.hidden = true;
  radioEl.setAttribute('aria-live', 'polite');
  bannerEl = $('div', 'banner', msg); bTitle = $('strong', '', bannerEl); bSub = $('span', '', bannerEl); bannerEl.hidden = true;
  toastBox = $('div', 'toasts', msg); toastBox.setAttribute('aria-live', 'polite');
  promptEl = $('div', 'plate prompt', msg); promptEl.hidden = true;
  if (coarse.matches) { buildTouch(); document.body.classList.add('touch'); }
  fadeEl = $('div', 'fade', document.body);
  document.getElementById('boot')?.remove();
}

export const ui = { init, hud, choose, close: clear, isOpen: () => stack.length > 0, toast, bundle, radio, banner, prompt, damage, title, pause, settings, controls, credits, dead, fade, map };
