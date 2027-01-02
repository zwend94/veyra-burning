import { GRAPHICS_LABELS } from './graphics-quality.js';
import { cockpitRadarNeeded } from './cockpit-instruments.js';
import { closeFlightSystems } from './flight-systems.js';
// DOM interface: HUD, panels, menus and map. Conventions the engine relies on:
//  heading = view yaw in radians, forward = (-sin h, -cos h), north is -Z
//  marker.angle = screen-space radians (atan2(dy,dx)); damage(dir): 0 = ahead, positive = right
//  reticle.stick and every other x,y = CSS px; radar rects = [minX,minZ,w,d,tier] in blip units, world axes (drawRadar rotates them by heading)
import { drawDeckDial, drawDeckSheet, deckSheetSize } from './capital-minimap.js';
import { gameplayMetrics } from './gameplay-metrics.js';
import { ambientFallback } from './npc-ambient-schema.js';
import { applyAmbientLine } from './npc-ambient.js';
import { G, clamp } from './core.js';
import { drawNpcSymbol } from './npc-map-symbol.js';
import { UI_THEME as T, BLIP_COLORS as BLIP, uiAlpha as alpha } from './ui-theme.js';
import { audio } from './audio.js';
import { createImmersionPresentation } from './immersion-presentation.js';
import { wayfarerScreen } from './wayfarer-ui.js';
import { DEFAULT_STARTING_CREDITS, MAX_STARTING_CREDITS, parseStartingCredits, startingCreditsPreference } from './starting-credits.js';
import { WORLD_ACCESS_MODES, worldAccessTargets, worldAccessPreference, setWorldAccessMode, setWorldAccessOverride } from './access.js';
import { mapScreen } from './mapui.js';
import { coachDismiss } from './coach.js';
import { flightMarkerPosition } from './flight-hud.js';
import { vectorSlider } from './flight-vector.js';
import { hudMarkersInPaintOrder, targetHudPosition } from './hud-markers.js';
import { notificationLane, notificationDuration } from './notifications.js';
import { AIM_KEYS, aimKey, aimKeyLabel, setAimKey } from './input.js';
import { bladeAvailable, hushAvailable, memoryKit } from './prologue-state.js';
import { createMissionHud } from './mission-hud.js';
import { journalScreen } from './mission-journal.js';
import { missionPrefs } from './mission-presentation.js';
import { loadReadability, saveReadability, applyReadability, uiMotionReduced } from './readability.js';

const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const button = (parent, text, cls, fn) => { const b = $('button', cls || 'btn', parent, text); b.type = 'button'; if (fn) b.onclick = fn; return b; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer:coarse)');
const uiStorage=()=>{try{return globalThis.localStorage;}catch{return null;}};
let readability=loadReadability(uiStorage());
const reduceUiMotion = () => uiMotionReduced(calm.matches,readability);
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
    if (kind !== 'title' && performance.now() - s.t0 < 180) { e.stopPropagation(); e.preventDefault(); return; }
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

// The canvas captures desktop mouse input during play. These live keys
// toggle the existing card preferences; modal shortcuts remain independent.
function objectiveShortcut(e) {
  const editable = el => el?.isContentEditable || el?.closest?.('input,textarea,select,[contenteditable="true"]');
  if (!['KeyL', 'KeyY', 'Semicolon'].includes(e.code) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat || e.isComposing ||
      editable(e.target) || editable(document.activeElement) || coarse.matches ||
      !hudEl || hudEl.hidden || !G.player?.alive || G.frozen || G.crossing || G.skip ||
      !['foot', 'fly', 'drive'].includes(G.mode)) return false;
  if (e.code === 'Semicolon') {
    const on = H?.mt?.toggleAll(); e.preventDefault(); e.stopPropagation();
    toast(on ? 'Mission tracking shown' : 'Mission tracking hidden. Press ; to show it.', 'info');
    return true;
  }
  if (!H?.mt?.toggleCard(e.code === 'KeyY' ? 'obj' : 'job')) return false;
  e.preventDefault(); e.stopPropagation();
  return true;
}
addEventListener('keydown', e => {
  const s = stack[stack.length - 1];
  if (!s) { objectiveShortcut(e); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  e.stopPropagation();
  if (e.code === 'Tab') return;
  // Text entry in the map is not a flight/map hotkey. Keep Escape as the usual back action.
  if (e.target.tagName === 'INPUT' && ['text','search'].includes(e.target.type) && e.code !== 'Escape') return;
  if (e.target.tagName === 'SELECT' && e.code !== 'Escape') return;
  const early = s.kind !== 'title' && performance.now() - s.t0 < 180;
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
    s.pad?.(p);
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
// Presentation only: mission state, markers and rewards never depend on this tracker.
function objectiveTracker(parent, panel, label, shortcut) {
  const keyHint = shortcut && !coarse.matches ? ' · ' + shortcut : '';
  const restore = button(parent, label + keyHint, 'btn small objective-restore', () => choose(true));
  restore.setAttribute('aria-label', label);
  const summary = $('span','objective-summary',restore);
  parent.insertBefore(restore, panel);
  const close = button(panel, 'Hide' + keyHint, 'btn small objective-hide', () => choose(false));
  close.setAttribute('aria-label', 'Collapse ' + label.toLowerCase());
  if (shortcut && !coarse.matches) {
    restore.setAttribute('aria-keyshortcuts', shortcut);
    close.setAttribute('aria-keyshortcuts', shortcut);
    restore.title = close.title = shortcut + ': Show or hide ' + label.toLowerCase();
  }
  // A player's explicit choice is sticky for this HUD's lifetime. Automatic
  // previews remain a desktop default, not a timer on an explicitly opened card.
  let key = '', present = false, timer, preference = null, lesson = false, base = null; // base: the group's default when the player has made no choice
  function choose(expanded) { preference = expanded; paint(expanded); }
  function paint(expanded) {
    clearTimeout(timer);
    if (expanded && lesson) parent.dispatchEvent(new CustomEvent('objective-expand', { detail: panel }));
    show(panel, present && expanded); show(restore, present && !expanded);
    restore.setAttribute('aria-expanded', String(present && expanded));
    if (present && expanded && preference === null && base === null && !lesson) timer = setTimeout(() => paint(false), 6500);
  }
  parent.addEventListener('objective-expand', e => {
    // On touch, choosing one expanded card replaces the other, not a second
    // overlay that could unexpectedly reclaim the same small HUD space.
    if (e.detail !== panel) choose(false);
  });
  // Keep interactions on these controls out of the engine's window input handlers.
  for (const el of [panel, restore]) {
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup'])
      el.addEventListener(type, e => e.stopPropagation());
  }
  const update = (value, touchFlight = false) => {
    present = !!value;
    // The authored first-flight lesson is the only coach text during this
    // step. Show it until the step ends, unless the player chose to hide it.
    const nextLesson = touchFlight && !!value?.hint?.keys?.length;
    if (lesson !== nextLesson) { lesson = nextLesson; panel.setAttribute('data-flight-lesson', String(lesson)); }
    // Distances and progress counters update every frame; only new instructions or an actual lesson transition trigger a preview.
    const next = value ? JSON.stringify([value.title, value.text, lesson]) : '';
    if (next !== key) { key = next; txt(summary, value?.text || value?.title || ''); paint(present && (preference ?? (lesson || (base ?? !coarse.matches)))); }
    else if (!present) paint(false);
  };
  update.toggle = () => {
    if (!present) return false;
    choose(panel.hidden);
    return true;
  };
  update.base = v => { base = v; paint(present && (preference ?? (lesson || v))); };
  update.close = close; update.choose = choose; update.panel = panel; update.restore = restore;
  return update;
}

// Desktop edge arrows use actual panel bounds. Observe the four persistent
// HUD panel sizes once; viewport/visibility changes refresh the cached
// rectangles, never forcing layout reads in the marker frame loop.
function desktopEdgeObstacles(panels) {
  if (coarse.matches || typeof ResizeObserver !== 'function') return () => [];
  let boxes = [], width = 0, height = 0;
  const refresh = () => {
    width = innerWidth; height = innerHeight;
    boxes = document.hidden || coarse.matches ? [] : panels.map(e => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom } : null;
    }).filter(Boolean);
  };
  const observer = new ResizeObserver(refresh);
  panels.forEach(e => observer.observe(e));
  observer.observe(hudEl); // fixed viewport root changes even when panels keep their sizes
  addEventListener('resize', refresh);
  addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  const dispose = event => {
    if (event.persisted) return; // a cached page resumes with its observer
    observer.disconnect();
    removeEventListener('resize', refresh);
    removeEventListener('pageshow', refresh);
    document.removeEventListener('visibilitychange', refresh);
    removeEventListener('pagehide', dispose);
  };
  addEventListener('pagehide', dispose);
  refresh();
  // Only a changed viewport key can force one immediate snapshot before
  // the observer/resize event arrives; stable frame dimensions read cache.
  return (w,h) => { if (w !== width || h !== height) refresh(); return boxes; };
}

function buildHud() {
  const h = hudEl, o = {};
  o.vig = $('div', 'vig', h);
  o.arcs = [0, 1, 2, 3].map(() => $('div', 'arc', h)); o.arcI = 0;
  o.marks = $('div', 'layer flight-markers', h); o.pool = [];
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
  o.trackObjective = objectiveTracker(tl, o.obj, 'Mission', 'Y');
  o.trackJob = objectiveTracker(tl, o.job, 'Side objective', 'L');
  // the category groups take over both cards; the cards' own text, hint and shortcuts stay as they were
  o.mt = createMissionHud(tl, { $, button, show, coarse }, { obj: { panel: o.obj, restore: o.trackObjective.restore, tracker: o.trackObjective }, job: { panel: o.job, restore: o.trackJob.restore, tracker: o.trackJob } });
  // a tip for a new player (coach.js); tapping or clicking it puts it away for good
  o.tip = $('div', 'plate tip', tl); o.tip.hidden = true; o.tip.setAttribute('role', 'status'); o.tipk = $('span', 'hint', o.tip); o.tipx = button(o.tip, 'Got it', 'tipx', () => { if (o.tip.dataset.id === 'memory-kit') o.tipDone = o.tip._k; else coachDismiss(); show(o.tip, false); });
  o.tipx.tabIndex = -1; o.tipx.setAttribute('aria-label', 'Hide this tip');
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
  const br = o.br = $('div', 'plate br', h);
  const big = $('div', 'big', br);
  const sp = $('div', 'spd', big); o.speed = $('strong', '', sp); $('span', '', sp, 'm/s');
  o.altw = $('div', 'alt', big); o.altw.title = 'Height above the world datum, in metres; not ground clearance'; $('span', '', o.altw, 'Alt'); o.alt = $('strong', '', o.altw);
  o.misw = $('div', 'mis', big); $('span', '', o.misw, 'Missiles'); o.mis = $('strong', '', o.misw);
  o.big = big;
  o.thr = bar(br, 'Throttle', 'thr'); o.bst = bar(br, 'Boost', 'bst'); o.pack = bar(br, 'Pack', 'bst'); o.gun = bar(br, 'Gun heat', 'gun');
  o.blade = $('span', 'bld', o.gun.r); show(o.blade, false);
  o.combo = $('span', 'combo', o.blade); o.cpips = [0, 1, 2, 3].map(() => $('i', '', o.combo)); o.guard = $('b', '', o.blade, 'Block');
  o.edgeObstacles = desktopEdgeObstacles([tl,tr,bl,br]);
  return o;
}

function marker(i) {
  let m = H.pool[i];
  if (!m) { m = H.pool[i] = $('div', 'mk', H.marks); m.ic = $('i', 'ic', m); m.ar = $('i', 'ar', m); m.lb = $('span', '', m); m.nm = $('b', '', m.lb); m.ds = $('small', '', m.lb); }
  return m;
}

const RECT = [alpha(T.navigation, .12), alpha(T.navigation, .22), alpha(T.navigation, .34)]; // structure footprints by height tier
let radarCtx = null, radarSize = 0, radarBg = null;
function drawRadar(r, heading, deck) {
  const cv = H.radar, css = cv.clientWidth; if (!css) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), px = Math.round(css * dpr);
  if (px !== radarSize || !radarCtx) { cv.width = cv.height = radarSize = px; radarCtx = cv.getContext('2d'); radarBg = null; }
  const x = radarCtx, c = css / 2, R = c - 8, h = heading || 0;
  if (!radarBg) { radarBg = x.createRadialGradient(c, c, R * .25, c, c, c); radarBg.addColorStop(0, alpha(T.surface, .86)); radarBg.addColorStop(.75, alpha(T.background, .9)); radarBg.addColorStop(1, alpha(T.background, .92)); }
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, css, css);
  if (deck) return drawDeckDial(x, css, deck, T, alpha);   // aboard your own ship the dial is its deck
  const ring = k => { x.beginPath(); x.arc(c, c, k, 0, 7); };
  ring(c - 1); x.fillStyle = radarBg; x.fill();
  x.save(); ring(R); x.clip();
  // structures: footprints in world axes, so the ground turns around the player
  if (r.rects?.length) {
    x.save(); x.translate(c, c); x.rotate(h);
    for (const q of r.rects) { x.fillStyle = RECT[q[4]] || RECT[0]; x.fillRect(q[0] * R, q[1] * R, q[2] * R, q[3] * R); }
    x.restore();
  }
  x.lineWidth = 1; x.strokeStyle = alpha(T.text, .1); ring(R * .38); x.stroke(); ring(R * .72); x.stroke();
  x.strokeStyle = alpha(T.text, .06); x.beginPath(); x.moveTo(c - R, c); x.lineTo(c + R, c); x.moveTo(c, c - R); x.lineTo(c, c + R); x.stroke();
  const a = (performance.now() % 2800) / 2800 * Math.PI * 2; // the sweep
  if (x.createConicGradient) {
    const g = x.createConicGradient(a, c, c); g.addColorStop(0, alpha(T.navigation, 0)); g.addColorStop(.82, alpha(T.navigation, 0)); g.addColorStop(1, alpha(T.navigation, .18));
    x.fillStyle = g; ring(R); x.fill();
    x.strokeStyle = alpha(T.navigation, .35); x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); x.stroke();
  }
  for (const b of r.blips || []) {
    let bx = b.x, by = b.y; const d = Math.hypot(bx, by), cap = b.kind === 'npc' ? .86 : .96, out = d > cap; if (out) { bx = bx / d * cap; by = by / d * cap; }
    const X = c + bx * R, Y = c - by * R, col = BLIP[b.kind] || T.text;
    x.fillStyle = col;
    if (b.kind === 'npc') { drawNpcSymbol(x, X, Y, 10, col, T.background); continue; }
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
  ring(c - 1); x.strokeStyle = alpha(T.text, .16); x.lineWidth = 1; x.stroke();
  ring(c - 3); x.strokeStyle = alpha(T.navigation, .5); x.lineWidth = 1.5; x.stroke();
  x.strokeStyle = alpha(T.text, .4); // rim ticks every 45 degrees, turning with the world
  for (let i = 0; i < 8; i++) { const t = h - Math.PI / 2 + i * Math.PI / 4, M = i % 2 ? 3 : 5, cs = Math.cos(t), sn = Math.sin(t); x.beginPath(); x.moveTo(c + cs * (c - 2), c + sn * (c - 2)); x.lineTo(c + cs * (c - 2 - M), c + sn * (c - 2 - M)); x.stroke(); }
  x.beginPath(); x.moveTo(c, c - 7.5); x.lineTo(c + 5.5, c + 6); x.lineTo(c, c + 2.5); x.lineTo(c - 5.5, c + 6); x.closePath(); // the player
  x.fillStyle = T.text; x.fill(); x.strokeStyle = alpha(T.background, .7); x.lineWidth = 1; x.stroke();
  if (heading != null) { // north, on the rim
    const nx = c + Math.sin(h) * (c - 10), ny = c - Math.cos(h) * (c - 10);
    x.beginPath(); x.arc(nx, ny, 7.5, 0, 7); x.fillStyle = alpha(T.background, .85); x.fill(); x.strokeStyle = alpha(T.navigation, .8); x.stroke();
    x.font = '700 10px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = T.text; x.fillText('N', nx, ny + .5);
  }
  if (r.range) { x.font = '600 10px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = T.muted; x.fillText(r.range >= 1000 ? r.range / 1000 + ' km' : r.range + ' m', c, css - 14); }
}

function powers(on, P) {
  const o = H; show(o.foc.r, on); show(o.pows, on);
  if (!on) { o.had = undefined; return; }
  const f = P.focus || 0, now = performance.now();
  o.foc.set(f / (P.focusMax || 100), Math.floor(f));
  if (o.had < POWERS[0].cost && f >= POWERS[0].cost) o.readyT = now + 900;
  o.had = f; cls(o.foc.r, 'ready', now < o.readyT);
  const sweep = (k, left, cost) => { const deg = Math.ceil(clamp(left, 0, 1) * 60) * 6; sty(k.sweep, 'background', deg ? `conic-gradient(transparent ${360 - deg}deg, ${alpha(T.background, .78)} 0)` : 'none'); cls(k.e, 'dim', f < cost); };
  POWERS.forEach((p, i) => { for (const k of [o.keys[i], o.tpow?.[i]]) if (k) sweep(k, (P[p.act + 'Cd'] || 0) / p.cd, p.cost); });
  // the chosen learned power: name, focus cost and cooldown
  const c = P.sel; show(o.sel.e, c); if (!c) return;
  for (const k of [o.sel, o.tcast]) if (k) { txt(k.name, c.name); txt(k.cost, Math.round(c.cost)); sweep(k, c.cd / c.max, c.cost); }
  show(o.sel.next, c.n > 1);
}
// Buttons that only exist once the blade or the Hush is unlocked
function touchHud(foot, bladed, hush) {
  const o = H, hero = hush || bladeAvailable(G);
  cls(document.body, 'hero', hero);
  cls(document.body, 'memory-kit', memoryKit(G)); // the opening keeps Push and Pull out of More
  if (!o.tpow) return;
  txt(o.aimLabel, bladed ? 'Block' : 'Aim');
  const gestureOn=!!(foot&&bladed&&!G.prologueActive&&G.player?.alive===true);
  show(o.bladeGesture,gestureOn);cls(document.body,'blade-gesture-on',gestureOn);
  if(o.groundSlots&&o.groundSlotChoice!==G.player?.weapon){
    o.groundSlotChoice=G.player?.weapon;
    o.groundSlots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===o.groundSlotChoice)));
  }
  for (const k of o.tpow) show(k.e, foot && hush);
  const sel = foot && hush && G.player.sel; show(o.tcast.e, sel); show(o.tnext, sel && sel.n > 1);
  show(o.hero, hero && !G.prologueActive);
  if (o.pulse) {
    show(o.pulse, foot);
    const n=G.player.charges??0;
    if(o.pulse._charges!==n){o.pulse._charges=n;txt(o.pulse.foot,`Pulse ${n}`);o.pulse.setAttribute('aria-label',`Pulse charge (${n} available)`);cls(o.pulse,'dim',!n);}
  }
}

// The keys of the lesson the current step teaches, and the touch controls it lights up
function coach(o, h) {
  const k = h ? h.keys.join('|') : ''; if (o.ohint._k === k) return; o.ohint._k = k; o.ohint.textContent = ''; document.body.dataset.coach = h ? h.coach : '';
  for (const [key, what] of h?.keys || []) { const e = $('span', '', o.ohint); $('kbd', '', e, key); e.append(' ' + what); }
}
const immersion = createImmersionPresentation(audio, ({ speaker, text, cue }) => {
  radio(speaker, text);
  if (cue) audio.cue?.(cue, { channel: 'ambience', volume: .24 });
});
function hud(s) {
  ui.init();
  const mode = s.mode || 'foot';
  if (document.body.dataset.mode !== mode) { document.body.dataset.mode = mode; syncTouchFlightAction(mode, promptEl?._p || ''); fitToastLane(); }
  cls(document.body, 'touch', s.touch || coarse.matches);
  show(hudEl, mode !== 'title'); if (mode === 'title') return;
  immersion(G, s, { modal: stack.length > 0, busyLane: !radioEl.hidden || !bannerEl.hidden });
  const o = H, fly = mode !== 'foot', W = innerWidth, Ht = innerHeight, touch = s.touch || coarse.matches;
  cls(document.body, 'cockpit-glass', !!s.glass); // the instruments are on the dash (cockpit-instruments.js), so the panels that repeat them go
  cls(document.body, 'cockpit-radar-needed', !!s.glass && cockpitRadarNeeded(s));

  const ob = s.objective, jb = s.job;
  o.trackObjective(ob, mode === 'fly' && (s.touch || coarse.matches) && G.hints !== false); o.mt.sync({ obj: ob ? s.objectiveCls || 'main' : null, job: jb ? s.jobCls || 'side' : null }); if (ob) { txt(o.otitle, ob.title); txt(o.otext, ob.text); txt(o.osub, ob.sub); txt(o.odist, fmtDist(s.dist)); coach(o, ob.hint); }
  o.trackJob(jb); if (jb) { txt(o.jtitle, jb.title); txt(o.jtext, jb.text); txt(o.jsub, jb.sub); }
  if (!s.tip) o.tipDone = null; const tp = s.tip && s.tip.id + s.tip.keys.join('|') !== o.tipDone ? s.tip : null; show(o.tip, tp); { const lit = tp?.lit || ''; if (document.body.dataset.tip !== lit) document.body.dataset.tip = lit; }
  if (tp) { const k = tp.id + tp.keys.join('|'); if (o.tip._k !== k) { o.tip._k = k; o.tip.dataset.id = tp.id; o.tipk.textContent = ''; for (const [key, what] of tp.keys) { const e = $('span', '', o.tipk); $('kbd', '', e, key); e.append(' ' + what); } } }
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

  show(o.gun.r, mode !== 'drive'); show(o.big, fly); show(o.thr.r, fly); show(o.bst.r, fly); show(o.pack.r, !fly);
  if (fly) {
    txt(o.speed, Math.round(s.speed || 0)); show(o.altw, s.alt != null); txt(o.alt, Math.round(s.alt || 0));
    show(o.misw, s.missiles != null); txt(o.mis, s.missiles);
    const vector = Boolean(G.veh?.vector), throttle = s.throttle || 0;
    o.thr.set(Math.abs(throttle)); o.bst.set(s.boost);
    // On touch the speed slider already shows the throttle, and a full boost or cold guns say nothing: those rows wait until they do.
    if (touch) { show(o.thr.r, !o.lever); show(o.bst.r, s.boost < .99); show(o.gun.r, mode !== 'drive' && s.energy > .04); }
    if (o.lever) {
      const n = Math.round(throttle * 100), slider = vector ? vectorSlider(throttle) : throttle;
      if (n !== o.leverV || o.leverVector !== vector) {
        o.leverV = n; o.leverVector = vector;
        o.lever.style.setProperty('--v', clamp(slider, 0, 1));
        txt(o.leverN, n ? n + '%' : vector ? 'Brake' : 'Stop');
      }
    }
    if (o.flightControls?.vector) {
      show(o.flightControls.vector, G.veh?.D.space && !G.prologueActive);
      o.flightControls.vector.setAttribute('aria-pressed', String(vector));
    }
  } else { o.pack.set(s.pack); if (touch) show(o.pack.r, s.pack < .99); }
  const P = G.player || {}, bladed = !fly && s.weapon === 'Stillblade', hush = hushAvailable(G);
  txt(o.gun.l, bladed ? s.weapon : s.weapon ? s.weapon + ' heat' : 'Gun heat'); o.gun.set(s.energy); cls(o.gun.r, 'low', false); cls(o.gun.r, 'hot', !bladed && s.energy > 0.85);
  cls(o.gun.r, 'blade', bladed); show(o.blade, bladed);
  // The ground panel on touch: a full pack and a cold sidearm say nothing, and with neither row there is no panel.
  if (touch && !fly) { const live = bladed || s.energy > .04; show(o.gun.r, live); show(o.br, live || s.pack < .99); } else show(o.br, true);
  if (bladed) {
    show(o.combo, P.combo > 0); o.cpips.forEach((p, i) => { show(p, i < (P.bladeChainCap || 3)); cls(p, 'lit', i < P.combo); });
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

  // Read the CSS-reserved marker lane only when its layout changes.
  const mobileFlight = mode === 'fly' && document.body.classList.contains('touch');
  if (o.flightControls) show(o.flightControls.missile, mode !== 'fly' || s.missiles != null);
  let lane = null;
  if (mobileFlight) {
    const key = [W, Ht, !!s.glass, document.body.dataset.secondary, document.body.dataset.coach?.split(' ').includes('roll')].join(':');
    if (o.flightLaneKey !== key) { o.flightLaneKey = key; o.flightLane = o.marks.getBoundingClientRect(); }
    lane = o.flightLane;
  } else o.flightLaneKey = null;

  const bounds = lane || {left:0,top:0,width:W,height:Ht};
  const tpos = targetHudPosition(t,bounds,touch);
  if (tpos) { sty(o.tinfo,'left',Math.round(tpos.dx)+'px');sty(o.tinfo,'top',Math.round(tpos.dy)+'px');sty(o.tinfo,'bottom','auto');
    sty(o.lockt,'left',Math.round(tpos.dx)+'px');sty(o.lockt,'top',Math.round(tpos.dy-15)+'px');sty(o.lockt,'bottom','auto'); }
  const projected = (s.markers || []).map(m=>{
    const p=lane?flightMarkerPosition(m,lane):null;
    return {...m,x:p?p.x:clamp(m.x,28,W-28),y:p?p.y:clamp(m.y,28,(s.glass?Ht*.64:Ht)-28),off:p?p.off:!m.on,angle:p?p.angle:m.angle||0};
  });
  const ms=hudMarkersInPaintOrder(projected,{width:bounds.width,height:bounds.height,touch,mobileFlight,target:tpos?.rect,occupied:touch?[]:o.edgeObstacles(W,Ht)});
  for(let i=0;i<ms.length;i++){
    const m=ms[i],e=marker(i);show(e,true);
    if(e._k!==m.kind){e._k=m.kind;e.className='mk k-'+m.kind;e._c=null;e._s&&delete e._s.transform;}
    const col=m.color!=null?'#'+m.color.toString(16).padStart(6,'0'):null;
    if(e._col!==col){e._col=col;if(col)e.style.setProperty('--c',col);else e.style.removeProperty('--c');}
    move(e,m.x,m.y);cls(e,'off',m.off);cls(e,'important',!!m.importance);
    if(m.off)sty(e.ar,'transform',`rotate(${m.angle.toFixed(2)}rad)`);
    show(e.lb,m.labelVisible); if(e._title!==m.label)e.title=e._title=m.label||'';
    if(m.labelVisible){
      sty(e.lb,'left',Math.round(m.dx)+'px');sty(e.lb,'top',Math.round((mobileFlight&&['story','job'].includes(m.kind)?8:10)+m.dy)+'px');
      txt(e.nm,m.label||'');txt(e.ds,fmtDist(m.dist));
    }
  }
  for(let i=ms.length;i<o.pool.length;i++)show(o.pool[i],false);

  if (H.radar._deck !== !!s.deck) H.radar.setAttribute('aria-label', (H.radar._deck = !!s.deck) ? 'Deck minimap' : 'Radar');
  if (s.radar) drawRadar(s.radar, s.heading, s.deck);
}

// ------------------------------------------------------------- transient messages
let toastBox, radioEl, rWho, rText, radioT, bannerEl, bTitle, bSub, bannerT, promptEl, fadeEl, cancelFade;

// At most three cards are up; the rest wait their turn. A warning does not wait, and bundle() folds a burst of rewards into one card.
let held = null; const waiting = [], urgent = [];
function drainToast() {
  while (waiting.length && toastBox.children.length < 3) {
    const [text, kind] = waiting.shift();
    const t = $('div', 'toast ' + (kind || ''), toastBox, text); t.dataset.kind = kind || '';
    if (toastBox.clientHeight < 20 || (toastBox.children.length > 1 && toastBox.scrollHeight > toastBox.clientHeight + 1)) {
      t.remove(); waiting.unshift([text, kind]); break;
    }
    const ms = notificationDuration(text, coarse.matches);
    setTimeout(() => t.classList.add('out'), ms);
    setTimeout(() => { if (t.parentNode === toastBox) { t.remove(); drainToast(); } }, ms + 400);
  }
}
// A newly opened banner or expanded controls can shrink the existing lane.
// Return clipped cards to the same bounded queue; removed cards' timeout
// callbacks already ignore detached elements. Do not expire unseen cards.
function fitToastLane() {
  if (!toastBox || !coarse.matches) return;
  if (!bannerEl.hidden) document.body.style.setProperty('--urgent-banner-bottom', (bannerEl.getBoundingClientRect().bottom + 4) + 'px');
  else document.body.style.removeProperty('--urgent-banner-bottom');
  while (toastBox.children.length && (toastBox.clientHeight < 20 ||
      (toastBox.children.length > 1 && toastBox.scrollHeight > toastBox.clientHeight + 1))) {
    const t = toastBox.lastElementChild;
    waiting.unshift([t.textContent, t.dataset.kind]); t.remove();
  }
  if (waiting.length > 8) waiting.length = 8;
  drainToast();
}
function toast(text, kind) {
  ui.init();
  if (held) return void held.push(text);
  if (!coarse.matches) {
    if (toastBox.children.length >= 3) {
      if (kind !== 'bad') { waiting.push([text, kind]); if (waiting.length > 8) waiting.shift(); return; }
      toastBox.firstChild.remove();
    }
    const t = $('div', 'toast ' + (kind || ''), toastBox, text), ms = notificationDuration(text, false);
    setTimeout(() => t.classList.add('out'), ms); setTimeout(() => { t.remove(); const n = waiting.shift(); if (n) toast(...n); }, ms + 400);
    return;
  }
  if (coarse.matches && (waiting.some(n => n[0] === text && n[1] === kind) || [...toastBox.children].some(t => t.textContent === text))) return;
  waiting.push([text, kind]); if (waiting.length > 8) waiting.shift();
  drainToast();
}
function bundle(fn) {
  held = [];
  try { fn(); } finally { const all = held.filter(Boolean); held = null; if (all.length) toast(all.join('\n'), 'good'); }
}
let pendingBanner = null;
function resumeBanner() {
  if (coarse.matches && !bannerEl.hidden) return;
  const next = coarse.matches ? urgent.shift() : pendingBanner;
  pendingBanner = null;
  if (next) banner(...next); else fitToastLane();
}
function radio(who, text, priority = 'routine') {
  ui.init();
  if (text && notificationLane(priority, coarse.matches) === 'feed') return toast([who, text].filter(Boolean).join(' — '), 'info');
  clearTimeout(radioT);
  if (!text) { radioEl.hidden = true; resumeBanner(); return; }
  if (!bannerEl.hidden) {
    const next = [bTitle.textContent, bSub.textContent, bannerEl.dataset.priority];
    if (coarse.matches) urgent.unshift(next); else pendingBanner = next;
    clearTimeout(bannerT); bannerEl.hidden = true; fitToastLane();
  }
  rWho.textContent = who || ''; rText.textContent = text; radioEl.hidden = false;
  radioT = setTimeout(() => { radioEl.hidden = true; resumeBanner(); }, coarse.matches ? 3600 : 2500 + text.length * 45);
}
function banner(title, subtitle, priority = 'routine') {
  ui.init();
  if (!title) { clearTimeout(bannerT); pendingBanner = null; urgent.length = 0; bannerEl.hidden = true; fitToastLane(); return; }
  if (notificationLane(priority, coarse.matches) === 'feed') return toast([title, subtitle].filter(Boolean).join(' — '), 'info');
  if (!radioEl.hidden || (coarse.matches && !bannerEl.hidden)) {
    if (coarse.matches) { if (urgent.length < 8) urgent.push([title, subtitle, priority]); }
    else { clearTimeout(bannerT); pendingBanner = [title, subtitle, priority]; bannerEl.hidden = true; }
    return;
  }
  clearTimeout(bannerT);
  bannerEl.dataset.priority = priority;
  bTitle.textContent = title || ''; bSub.textContent = subtitle || ''; bannerEl.hidden = true;
  void bannerEl.offsetWidth; bannerEl.hidden = false; fitToastLane();
  bannerT = setTimeout(() => { bannerEl.hidden = true; if (coarse.matches) resumeBanner(); }, 3600);
}
// Keep desktop's original reward/failure toast; mobile elevates only explicit mission events.
function missionNotice(text, kind, priority) {
  if (coarse.matches) ui.banner(text, '', priority);
  else ui.toast(text, kind);
}
// Mirror the authored interaction prompt, never infer safety from altitude or
// alter the shared act input. A Land prompt permits an attempt, not a guarantee.
function syncTouchFlightAction(mode, text) {
  const b = H?.flightControls?.action;
  if (!b) return;
  const dock = mode === 'fly' && /^Dock at .+/.test(text), setDown = mode === 'fly' && text === 'Set down';
  const label = dock ? 'Dock' : setDown ? 'Set down' : 'Land';
  const accessible = mode !== 'fly' ? '' : dock ? text : setDown ? 'Set down' : text === 'Land' ? 'Land' : 'Land or dock when the interaction prompt appears';
  const key = `${label}|${accessible}`;
  if (b._flightActionLabel === key) return;
  b._flightActionLabel = key;
  txt(b.air, label);
  b.dataset.flightActionLabel = setDown ? 'set-down' : dock ? 'dock' : 'land';
  if (accessible) b.setAttribute('aria-label', accessible); else b.removeAttribute('aria-label');
}
function prompt(text) {
  ui.init();
  text = text || '';
  syncTouchFlightAction(G.mode, text);
  if (promptEl._p === text) return;
  promptEl._p = text; promptEl.textContent = '';
  promptEl.hidden = !text;
  const m = /^\[?(Space|Tab|[A-Z])\]?\s+(.*)$/.exec(text);
  if (m) { $('kbd', '', promptEl, m[1]); $('span', '', promptEl, m[2]); } else promptEl.textContent = text;
}
function damage(dir) {
  ui.init();
  const flash = (e, ms) => e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: ms });
  if (!readability.reduceUiMotion) flash(H.vig, calm.matches ? 300 : 550);
  if (dir == null) return;
  const a = H.arcs[H.arcI = (H.arcI + 1) % H.arcs.length];
  a.style.transform = `translate(-50%,-50%) rotate(${dir}rad)`;
  flash(a, reduceUiMotion() ? 350 : 900);
}
function fade(on, seconds = 0.5) {
  ui.init();
  cancelFade?.();
  fadeEl.style.transitionDuration = seconds + 's';
  void fadeEl.offsetWidth;
  fadeEl.classList.toggle('on', !!on);
  return new Promise(resolve => {
    const timer = setTimeout(() => { cancelFade = null; resolve(true); }, seconds * 1000);
    cancelFade = () => { clearTimeout(timer); resolve(false); };
  });
}

// ------------------------------------------------------------- conversation / shop
let talk = null;
function choose({ name, sub: subtitle, text, opts = [], onClose, wide, ambientContext }) {
  if (talk) remove(talk);
  const ambient = ambientFallback(ambientContext);
  const pages = (ambient ? [ambient] : Array.isArray(text) ? text : [text || '']).map(String);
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
    if (reduceUiMotion()) return finish();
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
  if (ambient) {
    // Only an explicit ambient option supplies this static context. Display
    // authored text immediately; never reopen or change a closed/changed panel.
    finish(); body.dataset.ambientSource = 'authored'; body.setAttribute('aria-live', 'polite');
    void applyAmbientLine(ambientContext, {
      current: () => talk === s && s.el.isConnected && !s.el.hidden && stack[stack.length - 1] === s,
      show: line => { pages[0] = line; n = line.length; paint(); body.dataset.ambientSource = 'generated'; },
    });
  } else start();
}

// ------------------------------------------------------------- menus
const CONTROLS = [
  ['On foot', [['W A S D', 'Move'], ['Mouse', 'Look'], ['Shift', 'Sprint'], ['Space', 'Jump'], ['C', 'Dash and dodge'], ['Hold Space in air', 'Boost pack'], ['Left mouse or Left Ctrl', 'Fire. Stillblade: strike, hold for a heavy cut'], ['Right mouse', 'Aim. Stillblade: block, just before a shot lands to deflect it'], ['1 2 3 or Q', 'Sidearm, scattergun, longbolt'], ['4 or Q', 'Stillblade'], ['F / R', 'The Hush: push / pull'], ['Space twice', 'The Hush: leap'], ['T', 'The Hush: cast the chosen power, once learned'], ['Z', 'The Hush: next power'], ['Gamepad Y / right stick click', 'The Hush: push / pull'], ['Gamepad RB / D-pad right', 'The Hush: cast / next power'], ['I, gamepad Guide or touchpad', 'Character screen'], ['G', 'Pulse charge'], ['B or gamepad D-pad left', 'Use a medkit'], ['E', 'Interact'], ['H', 'Call your ship'], ['M', 'Map'], ['0', 'Deck plan and destination markers, aboard your capital ship'], ['Y', 'Show or hide mission objective'], ['L', 'Show or hide side objective']]],
  ['Flying', [['Mouse', 'Steer'], ['W / S or mouse wheel', 'Throttle'], ['Z', 'Vector controls. A / D strafe. While stopped, S reverses.'], ['A / D', 'Roll'], ['Double tap A or D', 'Barrel roll, dodges shots'], ['Gamepad D-pad down, Roll button', 'Barrel roll toward the stick or A / D'], ['Shift', 'Boost'], ['Space / C', 'Rise and sink'], ['Left mouse or Left Ctrl', 'Guns'], ['Q or right mouse', 'Missile'], ['R or Tab', 'Target'], ['V', 'Cockpit view'], ['X', 'Flip'], ['1 2 3', 'More power to engines, weapons or shields'], ['4', 'Even power'], ['T', 'Turn the screen fore, aft or even'], ['G', 'Flares, against missiles'], ['E', 'Land, dock or exit'], ['J', 'Skip drive'], ['B', 'Use a hull patch kit'], ['Y', 'Show or hide mission objective'], ['L', 'Show or hide side objective']]],
  ['Flagship combat', [['Left click or 1', 'Primary batteries'], ['Right click', 'Selected secondary'], ['Q', 'Cycle missiles, ion beam and proton torpedoes'], ['2', 'Broadside'], ['R or Tab', 'Cycle targets'], ['9', 'Fleet orders and targeting priorities']]],
];

const TOUCH_CONTROLS = [
  ['On foot', [['Left thumb', 'Move'], ['Drag the right side', 'Look around'], ['Boost', 'Hold to sprint'], ['Jump', 'Jump; hold in the air for the boost pack'], ['Use', 'Talk, board or interact when a prompt appears'], ['Ship', 'Call your ship when available'], ['Fire / Aim', 'Use or aim the equipped weapon'], ['Swap', 'Switch available weapons'], ['More', 'Additional actions, including Down for a dash and Pulse for a pulse charge']]],
  ['Aboard your capital ship', [['Deck', 'Deck plan and destination markers'], ['At the helm', 'Stick up or down sets the throttle, left or right turns']]],
  ['Flying', [['Left thumb', 'Steer'], ['Speed slider', 'Set throttle; it stays where you leave it'], ['Up / Down', 'Rise or descend'], ['Boost', 'Hold for a burst'], ['Target', 'Select a target'], ['SYS', 'Open Engines, Weapons, Shields, screen facing or Flares'], ['Fire / Missile', 'Use the ship controls when available'], ['Land / Dock', 'Use the action when its prompt appears'], ['More', 'Open Roll, Flip and Vector. In Vector, stick sideways strafes and the center of the Speed slider brakes. Use the lower half for reverse.']]],
  ['Flagship combat', [['Target', 'Cycle hostiles'], ['Primary / Broadside', 'Fire mounted batteries'], ['Missiles / Ion beam / Proton torpedoes', 'Cycle the secondary weapon'], ['Fire secondary', 'Fire the selected weapon when its mount can bear'], ['Fleet', 'Orders and targeting priorities']]],
  ['Driving', [['Left thumb', 'Drive and steer'], ['Speed slider', 'Set cruising speed'], ['Use', 'Get out when stopped']]],
  ['Navigation and menus', [['Map', 'Open the chart, choose a local waypoint or available travel option'], ['Menu', 'Pause, open Controls, Settings or Character and pack when available'], ['Mission / Side objective', 'Tap to expand; Hide collapses the card'], ['More', 'Show or hide secondary on-screen actions']]],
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
  for (const [h, rows] of (coarse.matches ? TOUCH_CONTROLS : CONTROLS)) {
    const c = $('section', '', cols); $('h3', '', c, h);
    const dl = $('dl', '', c);
    for (const [k, v] of rows) { $('dt', '', dl, h === 'On foot' && k === 'Right mouse' ? 'Right mouse or ' + aimKeyLabel() : k); $('dd', '', dl, v); }
  }
  $('p', 'note', body, coarse.matches ? 'You can use the left thumb and a second on-screen control together. Some actions appear only when the relevant vehicle, activity or ability is available.' : 'Esc pauses. A gamepad works too. On touch screens, the left thumb moves and the right side looks. In flight the left thumb steers and the Speed slider beside it sets the throttle, which stays where you leave it.');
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
  const ar = $('label', 'row', body); $('span', '', ar, 'Keyboard aim / block');
  const select = $('select', 'btn seg aim-binding', ar);
  select.setAttribute('aria-label', 'Keyboard aim binding');
  for (const code of AIM_KEYS) { const option = $('option', '', select, code.slice(3)); option.value = code; }
  select.value = aimKey();
  select.onchange = () => { if (setAimKey(select.value)) cb?.('aimKey', select.value); };
  slider('Volume', 'volume', 0, 1, 0.05, v => Math.round(v * 100) + '%');
  const levels = audio.channels?.();
  if (levels) {
    $('h3', '', body, 'Audio mix');
    for (const [channel, label] of Object.entries({
      music: 'Music', ambience: 'Ambience', dialogue: 'Dialogue',
      interface: 'Interface sounds', effects: 'Effects',
    })) {
      const row = $('div', 'row mix-row', body), control = $('label', '', row);
      $('span', '', control, label);
      const input = $('input', '', control);
      Object.assign(input, { type: 'range', min: 0, max: 1, step: .05, value: levels[channel].volume });
      const percent = $('output', '', control);
      const mute = button(row, 'Mute', 'btn seg', () => {
        audio.setChannel(channel, { muted: !audio.channels()[channel].muted });
        paint();
      });
      mute.setAttribute('aria-label', 'Mute ' + label.toLowerCase());
      function paint() {
        const state = audio.channels()[channel];
        percent.textContent = Math.round(state.volume * 100) + '%';
        mute.setAttribute('aria-pressed', String(state.muted));
      }
      input.oninput = () => { audio.setChannel(channel, { volume: +input.value }); paint(); };
      paint();
    }
  }
  $('h3', '', body, 'Gameplay');
  $('h4', '', body, 'World Access');
  const accessModes = $('div','segs world-access-modes',body);
  accessModes.style.flexWrap='wrap';
  accessModes.setAttribute('role','group'); accessModes.setAttribute('aria-label','World Access');
  const accessModeButtons = WORLD_ACCESS_MODES.map(row => [row.id,button(accessModes,row.label,'btn seg',()=>{
    set('worldAccess',setWorldAccessMode(G.worldAccess,row.id)); paintAccess();
  })]);
  const accessStatus=$('p','note',body); accessStatus.setAttribute('aria-live','polite');
  const overridePanel=$('div','world-access-overrides',body);
  $('p','note',overridePanel,'Only wired access rules appear here. Planet locks affect new interplanetary arrivals, not local descent, departure or saved returns. Overrides never modify progress or bypass safety checks.');
  const accessOverrideButtons=worldAccessTargets().map(row=>{
    const line=$('div','row',overridePanel); $('span','',line,row.label);
    const group=$('div','segs',line); group.style.flexWrap='wrap';
    const buttons=[[null,'Default'],['locked','Lock'],['unlocked','Unlock']].map(([choice,label])=>{
      const b=button(group,label,'btn seg',()=>{set('worldAccess',setWorldAccessOverride(G.worldAccess,row.key,choice));paintAccess();});
      b.setAttribute('aria-label',label+' '+row.label); return [choice,b];
    });
    return [row.key,buttons];
  });
  function paintAccess(){
    const config=worldAccessPreference(G.worldAccess);
    for(const [id,b] of accessModeButtons)b.setAttribute('aria-pressed',String(config.mode===id));
    overridePanel.hidden=config.mode!=='developer-override';
    for(const [key,buttons] of accessOverrideButtons)for(const [choice,b] of buttons)b.setAttribute('aria-pressed',String((config.overrides[key]??null)===choice));
    accessStatus.textContent=config.mode==='campaign-progression'?'Authored prerequisites apply to migrated access rules. Existing progress and safe return routes are preserved.':config.mode==='developer-override'?'Choose independent locks or unlocks for migrated features. Unspecified rules remain open.':'Open by default. Migrated narrative access gates are disabled; ownership, technical safety and mission state remain intact.';
  }
  paintAccess();
  const cr = $('div', 'row starting-credits-row', body), crLabel = $('label', '', cr, 'Starting Credits');
  const crInput = $('input', 'starting-credits', crLabel);
  crInput.type = 'text'; crInput.inputMode = 'numeric'; crInput.pattern = '[0-9]+'; crInput.autocomplete = 'off';
  crInput.setAttribute('aria-label', 'Starting Credits'); crInput.value = String(startingCreditsPreference(G.startingCredits));
  const crStatus = $('p', 'note', body); crStatus.setAttribute('aria-live', 'polite');
  const crHelp = 'One-time grant when a new ordinary campaign finishes the tutorial. Does not change existing balances or fleet playtest funds.';
  const paintStarting = () => { crInput.setAttribute('aria-invalid', 'false'); crStatus.textContent = crHelp; };
  const applyStarting = () => {
    const value = parseStartingCredits(crInput.value);
    if (value === null) { crInput.setAttribute('aria-invalid', 'true'); crStatus.textContent = 'Enter a whole number from 0 to ' + MAX_STARTING_CREDITS.toLocaleString('en-US') + '. Your previous preference is unchanged.'; return; }
    set('startingCredits', value); crInput.value = String(value); paintStarting();
  };
  crInput.addEventListener('change', applyStarting);
  crInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyStarting(); } });
  button(cr, 'Apply', 'btn seg', applyStarting);
  button(cr, 'Reset to default', 'btn seg', () => { crInput.value = String(DEFAULT_STARTING_CREDITS); applyStarting(); });
  paintStarting();
  const hr = $('div', 'row', body); $('span', '', hr, 'Tips for new players');
  const hb = button(hr, '', 'btn seg', () => { set('hints', G.hints === false); paintH(); });
  const paintH = () => { const on = G.hints !== false; hb.textContent = on ? 'On' : 'Off'; hb.setAttribute('aria-pressed', on); };
  paintH();
  if (gameplayMetrics.available) {
    const mr=$('div','row',body); $('span','',mr,'Share anonymous gameplay statistics');
    const mb=button(mr,'','btn seg',()=>{set('anonymousMetrics',G.anonymousMetrics!==true);paintMetrics();});
    mb.setAttribute('aria-label','Share anonymous gameplay statistics');
    const paintMetrics=()=>{const on=G.anonymousMetrics===true;mb.textContent=on?'On':'Off';mb.setAttribute('aria-pressed',String(on));};
    paintMetrics();
    $('p','note',body,'Optional. A 10% sample of consenting play sessions sends small aggregate mission counts, scene changes and performance timings; never save contents, names or identifiers. Takes effect next game start; turning off stops collection immediately.');
  }
  $('h3','',body,'Accessibility');
  const readabilityToggle=(label,key,note)=>{
    const row=$('div','row',body); $('span','',row,label);
    const b=button(row,'','btn seg',()=>{
      readability=saveReadability(uiStorage(),{...readability,[key]:!readability[key]});
      applyReadability(document.body,readability); paint();
    });
    b.setAttribute('aria-label',label);
    const paint=()=>{b.textContent=readability[key]?'On':'Off';b.setAttribute('aria-pressed',String(readability[key]));};
    paint(); $('p','note',body,note);
  };
  readabilityToggle('Larger dialogue and subtitles','largeText','Increases dialogue, cinematic subtitles and radio text. Core HUD controls stay in their existing lanes.');
  readabilityToggle('Solid subtitle background','solidSubtitles','Adds an opaque dark panel behind radio and cinematic speech.');
  readabilityToggle('Reduce UI motion','reduceUiMotion','Shows dialogue text immediately and cuts decorative HUD animation and full-screen damage flashes. Directional alerts and gameplay timing remain.');
  const q = $('div', 'row', body); $('span', '', q, 'Quality');
  const grp = $('div', 'segs', q);
  const qs = GRAPHICS_LABELS.map((n, i) => button(grp, n, 'btn seg', () => { set('quality', i); paintQ(); }));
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
const slotName = o => o.title ? (o.prologue ? `Prologue: ${o.title}` : `Chapter ${o.chapter}: ${o.title}`) : 'Story complete';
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
  $('p', '', body, 'Original models, sound and music by Veyra Burning contributors; model assets are available under the project licence.');
  back.focus({ preventScroll: true });
}

function title({ canContinue, slots: list, onRestore, onNew, onPrologue, onContinue, onLoad, fleetTesting = false, wayfarerTitle, onChange: cb } = {}) {
  clear();
  if (cb) onChange = cb;
  document.body.dataset.mode = 'title'; show(hudEl, false);
  const s = open('title', { label: 'Veyra Burning' });
  const h = $('h1', '', s.el); $('span', '', h, 'Veyra'); $('span', '', h, 'Burning');
  $('p', 'tag', s.el, fleetTesting ? 'Fleet playtest · Cinder Dock · Separate test saves'
    : 'You run cargo through Veyra’s Dominion sky. Beneath the city’s noise, there’s a quiet people call the Hush.');
  const nav = $('nav', '', s.el);
  const go = fn => () => { remove(s); fn?.(); };
  if (canContinue) {
    const resume = button(nav, 'Continue', 'btn primary', go(onContinue));
    const note = $('p', 'resume-note', nav, 'Continue resumes at your last saved checkpoint, not your exact position.');
    note.id = 'continue-checkpoint-note'; resume.setAttribute('aria-describedby', note.id);
  }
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
  const beginStory = onPrologue || onNew;
  const startLabel = fleetTesting ? 'Start fleet playtest' : 'Begin story';
  button(nav, startLabel, canContinue ? 'btn' : 'btn primary', () => used() ? pick(startLabel, true, beginStory) : go(() => beginStory?.(1))());
  if (list && used()) button(nav, 'Load game', 'btn', () => pick('Load game', false, onLoad));
  if(wayfarerTitle)button(nav, 'Wayfarer’s Codex', 'btn', wayfarerTitle);
  button(nav, 'Controls', 'btn', controls);
  button(nav, 'Settings', 'btn', () => settings());
  button(nav, 'Cast and models', 'btn', models);
  button(nav, 'Credits', 'btn', credits);
  focusFirst(nav);
}

// The asset workbench over the title screen. It is a page of its own, so it never reads or writes a campaign save.
function models(category,onBack) {
  const s = sub('models', { label: 'Cast and models' });
  s.back = () => {if(remove(s))onBack?.();};
  const back = button(s.el, 'Back to the game', 'btn primary', () => s.back()); // before the frame, so Tab moves into it
  // Keep the real button responsive after a touch drag inside the iframe.
  back.style.touchAction='manipulation';
  back.addEventListener('pointerup', e=>{if(e.pointerType==='touch'&&performance.now()-s.t0>=180){e.preventDefault();e.stopPropagation();s.back();}});
  const view = $('iframe', '', s.el); view.title = 'Cast and models'; view.src = 'asset-showroom.html?scene=cast'+(typeof category==='string'?'&category='+encodeURIComponent(category):'');
  back.focus({ preventScroll: true });
}

function pause({ onResume, onMap, onMissions, onControls, onSettings, onAbandon, onQuit, onPhoto, onChar, onSkipPrologue, onRetryPrologue, onRetryOpeningFlight, onChange: cb } = {}) {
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
  if (onMissions) button(box, 'Missions', 'btn', () => onMissions(s));
  button(box, 'Controls', 'btn', onControls || controls);
  button(box, 'Settings', 'btn', () => onSettings ? onSettings() : settings());
  if (onAbandon) button(box, 'Abandon job', 'btn', () => { remove(s); onAbandon(); onResume?.(); });
  if (onRetryPrologue) button(box, 'Restart prologue checkpoint', 'btn', then(onRetryPrologue));
  if (onRetryOpeningFlight) button(box, 'Restart flight checkpoint', 'btn', then(onRetryOpeningFlight));
  if (onSkipPrologue) button(box, 'Skip to Halden Terrace', 'btn', then(onSkipPrologue));
  if (onQuit) {
    const quit = button(box, 'Quit to title', 'btn', then(onQuit));
    const note = $('p', 'resume-note', box, 'Continue resumes at your last saved checkpoint, not your exact position.');
    note.id = 'quit-checkpoint-note'; quit.setAttribute('aria-describedby', note.id);
  }
  focusFirst(box);
}

// User-paced subtitles and dispatch actions: one control path for touch, keys
// and gamepad, no waits or mandatory cinematic time.
function cinematic({ title, intro, script, onCue, onEnd, skipLabel, onDismiss, onPause, escSkip = false }) {
  const s = open('cinematic', { label: title });
  const top = $('div', 'film-head', s.el);
  $('strong', '', top, title); $('span', '', top, intro);
  const box = $('div', 'film-card', s.el), speech = $('div', 'film-speech', box);
  speech.setAttribute('aria-live', 'polite');
  const who = $('b', '', speech), line = $('p', '', speech);
  const controls = $('div', 'film-controls', box);
  let index = 0, ending = false;
  const done = reason => { ending = true; if (remove(s)) onEnd(reason); };
  const next = button(controls, '', 'btn primary', () => { if (++index === script.length) done('completed'); else paint(); });
  const skip = button(controls, skipLabel, 'btn small', () => done('skipped'));
  let paused = false;
  const pause = onPause && button(controls, 'Pause motion', 'btn small', () => {
    paused = !paused;
    pause.textContent = paused ? 'Resume motion' : 'Pause motion';
    onPause(paused);
  });
  if (escSkip) s.back = () => done('skipped');
  if (onDismiss) s.dispose = () => { if (!ending) onDismiss(); };
  s.advance = () => { if (![skip, pause].includes(document.activeElement)) { next.click(); return true; } return false; };
  function paint() {
    const page = script[index];
    who.textContent = page.who; line.textContent = page.line; next.textContent = page.action;
    onCue(page); next.focus({ preventScroll: true });
  }
  paint();
  return () => remove(s);
}

function dead({ text, onOk } = {}) {
  clear();
  const s = open('dead', { label: 'You went down' });
  $('h2', '', s.el, 'You went down');
  if (text) $('p', '', s.el, text);
  const b = button(s.el, 'Get back up', 'btn primary', () => { remove(s); onOk?.(); });
  b.focus({ preventScroll: true });
}

// ------------------------------------------------------------- map (the screen itself is mapui.js)
function map(o = {}) { return mapScreen(o, { $, button, sub, remove, fmtDist, BLIP, stack }); }
function wayfarer(o) { return wayfarerScreen(o, { $, button, sub, remove }); }
function missions(o) { return journalScreen(o, { $, button, sub, remove }); }
const missionCollapsed = id => H?.mt ? H.mt.isCollapsed(id) : !!missionPrefs.collapsed(id);

// The whole deck with its destination markers. Picking one marks it on both maps and in the world.
function deck({ name, frame, destinations, target, setTarget }) {
  const s = open('talk', { label: 'Deck plan' });
  s.back = () => remove(s);
  const box = $('div', 'plate panel wide deck-sheet', s.el), head = $('header', '', box);
  $('h2', '', head, 'Deck plan'); $('span', '', head, name);
  button(head, 'Close', 'btn small', () => s.back());
  const scroll = $('div', 'deck-scroll', box), cv = $('canvas', 'deck-canvas', scroll);
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Deck plan of ' + name + ', bow to the right');
  const note = $('p', 'say deck-note', box);
  note.setAttribute('aria-live', 'polite');
  const list = $('div', 'deck-list', box), buttons = [];
  function paint() {
    const view = frame(); if (!view) return;
    const fit = deckSheetSize(view.plan, scroll.clientWidth || 600, Math.round(Math.max(110, Math.min(230, innerHeight * .34))));
    const dpr = Math.min(devicePixelRatio || 1, 2), ctx = cv.getContext('2d');
    cv.width = Math.round(fit.width * dpr); cv.height = Math.round(fit.height * dpr);
    cv.style.width = fit.width + 'px'; cv.style.height = fit.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawDeckSheet(ctx, fit, view, T, alpha);
    note.textContent = view.target ? 'Marked: ' + view.target.label + ' · ' + fmtDist(Math.hypot(view.target.x - view.me.x, view.target.z - view.me.z)) + ' away.'
      : 'You are in: ' + (view.room || 'the ship') + '. Pick a place to mark it.';
    for (const [key, b] of buttons) b.setAttribute('aria-pressed', String(target() === key));
    return { view, fit };
  }
  for (const d of destinations()) buttons.push([d.key, button(list, d.label, 'btn small', () => { setTarget(target() === d.key ? null : d.key); paint(); })]);
  button(list, 'Clear marker', 'btn small', () => { setTarget(null); paint(); });
  const first = paint();
  if (first) scroll.scrollLeft = (first.fit.z1 - first.view.me.z) * first.fit.k - scroll.clientWidth / 2;
}

// ------------------------------------------------------------- touch
function buildTouch() {
  const t = $('div', '', document.body); t.id = 'touch';
  $('div', '', t).id = 'tl-look';
  const st = $('div', '', t); st.id = 'tl-stick'; $('i', '', st);
  // the throttle of whatever is being flown: stays where the thumb leaves it (read in input.js)
  const th = H.lever = $('div', '', t); th.id = 'tl-thr'; $('i', '', th); $('b', '', th); $('span', '', th, 'Speed'); H.leverN = $('small', '', th);
  const names = { fire: 'Fire', aim: 'Aim', jump: 'Jump', act: 'Use', boost: 'Boost', missile: 'Missile', target: 'Target', map: 'Map', menu: 'Menu', call: 'Ship', down: 'Down', roll: 'Roll', flip: 'Flip', vector: 'Vector', view: 'View' };
  const add = (act, n) => { const b = $('button', 'tb', t); b.type = 'button'; b.dataset.act = act; if (['call','target','down','roll','flip','vector','view','push','pull','cast','power','char','charge'].includes(act)) b.dataset.secondary = 'yes'; b.foot = $('span', 'on-foot', b, act === 'missile' ? 'Swap' : n); b.air = $('span', 'in-air', b, { jump: 'Up', act: 'Land' }[act] || n); return b; };
  H.flightControls = {};
  for (const [act, n] of Object.entries(names)) { const b = add(act, n); if (act === 'aim') H.aimLabel = b.foot; if (act === 'missile') H.flightControls.missile = b; if (act === 'act') H.flightControls.action = b; if (act === 'vector') H.flightControls.vector = b; }
  // Portrait direct selection uses the same held-action dispatcher as the keyboard.
  H.groundSlots=['Sidearm','Scattergun','Longbolt'].map((name,i)=>{
    const b=add('w'+(i+1),String(i+1));b.dataset.weaponSlot=String(i+1);
    b.setAttribute('aria-label',`Weapon slot ${i+1}: ${name}`);b.setAttribute('aria-pressed','false');return b;
  });
  H.bladeGesture=$('button','tb blade-gesture',t);H.bladeGesture.type='button';H.bladeGesture.id='tl-blade-gesture';
  H.bladeGesture.setAttribute('aria-label','Stillblade: swipe to strike, hold to block');
  $('span','',H.bladeGesture,'Swipe strike');$('small','',H.bladeGesture,'Hold block');show(H.bladeGesture,false);
  H.tpow = POWERS.map(p => { const e = add(p.act, p.name); show(e, false); return { e, sweep: $('i', 'cd', e) }; });
  H.hero = add('char', 'Hero'); show(H.hero, false);
  // Existing desktop/gamepad charge action, exposed through the same touch
  // input dispatcher. No alternate projectile, damage, or recharge state.
  H.pulse = add('charge', 'Pulse'); H.pulse.setAttribute('aria-label','Pulse charge'); show(H.pulse, false);
  { const e = add('cast', ''), box = e.foot; H.tcast = { e, name: $('span', '', box), cost: $('small', '', box), sweep: $('i', 'cd', e) }; show(e, false); }
  H.tnext = add('power', 'Next'); show(H.tnext, false);
  // Secondary controls stay discoverable without covering the viewport.
  const setMore=open=>{
    document.body.dataset.secondary = open ? 'open' : 'closed';fitToastLane();
    more.textContent=open?'Less':'More';more.setAttribute('aria-expanded',String(open));
  };
  const more = button(t,'More','tb touch-more',()=>{const open=document.body.dataset.secondary!=='open';if(open)closeFlightSystems();setMore(open);});
  document.addEventListener('flight-systems-open',()=>setMore(false));
  more.setAttribute('aria-label','More touch controls'); more.setAttribute('aria-expanded','false');
  const missionsBtn = button(t, 'Missions', 'tb touch-missions', () => { H.mt.toggleAll(); paintMissionsBtn(); });
  const paintMissionsBtn = () => { const on = missionPrefs.visible(); missionsBtn.setAttribute('aria-pressed', String(on)); missionsBtn.classList.toggle('dim', !on); missionsBtn.setAttribute('aria-label', on ? 'Hide mission tracking' : 'Show mission tracking'); };
  paintMissionsBtn(); missionPrefs.onChange(paintMissionsBtn); // the journal and the key can change it too
  add('deck', 'Deck'); // shown only aboard your own capital ship
  add('fleet', 'Fleet'); // shown while flying in the flagship's orbit
  document.body.dataset.secondary = 'closed';

}

function clear() { while (stack.length) remove(stack[stack.length - 1]); }

function init(opts) {
  if (opts?.onChange) onChange = opts.onChange;
  if (opts?.saves) io = opts.saves;
  if (inited) return; inited = true;
  hudEl = document.getElementById('hud'); root = document.getElementById('ui');
  H = buildHud();
  applyReadability(document.body,readability);
  const msg = $('div', 'msgs', document.body);
  radioEl = $('div', 'radio subtitle', msg); rWho = $('b', '', radioEl); rText = $('span', '', radioEl); radioEl.hidden = true;
  radioEl.setAttribute('aria-live', 'polite');
  bannerEl = $('div', 'banner subtitle', msg); bannerEl.setAttribute('aria-live','polite'); bTitle = $('strong', '', bannerEl); bSub = $('span', '', bannerEl); bannerEl.hidden = true;
  toastBox = $('div', 'toasts', msg); toastBox.setAttribute('aria-live', 'polite');
  promptEl = $('div', 'plate prompt', msg); promptEl.hidden = true;
  if (coarse.matches) { buildTouch(); document.body.classList.add('touch'); addEventListener('resize', fitToastLane); }
  fadeEl = $('div', 'fade', document.body);
}

export const ui = { init, hud, deck, choose, close: clear, isOpen: () => stack.length > 0, covered: () => stack.some(s => s.kind === 'models'), models, toast, bundle, radio, banner, missionNotice, prompt, damage, title, pause, settings, controls, credits, cinematic, dead, fade, map, missions, wayfarer, missionCollapsed };
