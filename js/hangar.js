// The hangar: owned ships and their numbers, which one waits on the pad, paint, modules and the shipyard.
// Reached from a terminal beside the first pad of every district and station, or from Odessa and Cassius.
import { THREE, G, V3, Kit, mats, clamp } from './core.js';
import { roots, addProvider, groundAt, solid } from './world.js';
import { VEH, PAINT, buildShip } from './ships.js';
import { P, makeVehicle, removeVehicle, myShip, setShip } from './player.js';
import { PALETTE, PATTERNS, SLOTS, MODS, STOCK, PAINT_PRICE, fitOf, look, spec, rating } from './fleet.js';
import { stat, vendorMul } from './rpg.js';
import { unlock } from './journal.js';
import { lock, releaseAll, clearEdges } from './input.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const button = (parent, text, cls, key, fn) => { const b = $('button', cls, parent, text); b.type = 'button'; b.dataset.k = key; b.onclick = fn; return b; };
const hex = n => '#' + n.toString(16).padStart(6, '0');
const TABS = { fleet: 'Fleet', paint: 'Paint', mods: 'Modules', yard: 'Shipyard' };
const ROWS = [['speed', 'Top speed', ' m/s'], ['boost', 'Boost', ' m/s'], ['accel', 'Pickup', ''], ['turn', 'Turn', ''], ['hull', 'Hull', ''], ['shield', 'Shield', ''], ['dps', 'Guns', '/s'], ['range', 'Gun reach', ' m'], ['missiles', 'Missiles', ''], ['hold', 'Cargo hold', '']];
const ROLE = ['Primary', 'Secondary', 'Accent'];
const yard = () => Object.keys(VEH).filter(k => VEH[k].price > 0 && VEH[k].space);
const shipPrice = k => Math.ceil(VEH[k].price * vendorMul('cassius')), modPrice = id => Math.ceil(MODS[id].price * vendorMul('odessa')), paintPrice = () => Math.ceil(PAINT_PRICE * vendorMul('odessa'));
const numbers = (k, c) => rating(spec(VEH[k], c), G.upgrades, stat);
const owns = k => G.owned.includes(k);
const spend = n => { if (G.credits < n) { audio.sfx('deny'); return false; } G.credits -= n; audio.sfx('buy'); return true; };
const here = () => G.api.place?.(G.api.dockedAt?.());

// ---------------------------------------------------------------- the parked ship
// Rebuild the active ship where it stands, keeping its damage and spent missiles
function refit() {
  const o = myShip(); if (!o) return; const frac = o.hull / o.hullMax, mis = o.missiles;
  setShip(G.ship); const n = myShip(); if (n && n !== o) { n.hull = n.hullMax * frac; n.missiles = Math.min(n.missiles, mis); }
}
// Put ship k on this place's first pad, the way a spawn does, and store the one it replaces
function activate(k) {
  const o = myShip(), was = fitOf(G, G.ship); if (o && o.hull < o.hullMax) was.wear = Math.max(.05, o.hull / o.hullMax); else delete was.wear;
  G.ship = k; const c = fitOf(G, k); if (!c.colors && !c.pattern) G.paint = c.preset;
  const pl = here(), p = pl?.pads?.[0];
  if (p) { if (o) removeVehicle(o); makeVehicle(k, pl.zone, V3(p.x, p.y + VEH[k].rest, p.z), pl.cap ? Math.PI : -Math.PI / 2, true); } else setShip(k);
  const n = myShip(); if (n && c.wear) n.hull = n.hullMax * c.wear; delete c.wear;
  unlock(k); audio.sfx('dock'); ui.toast(`${VEH[k].name} is on the pad`, 'good'); G.api.save();
}

// ---------------------------------------------------------------- preview
// A small second renderer for the ship being looked at, made when the screen opens and dropped when it closes
function preview(canvas) {
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
  r.toneMapping = THREE.ACESFilmicToneMapping; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.6, .5, 500), sun = new THREE.DirectionalLight(0xfff0dc, 2.6), rim = new THREE.DirectionalLight(0x8fd8ff, 1.2);
  sun.position.set(5, 9, 6); rim.position.set(-7, 2, -6); scene.add(new THREE.HemisphereLight(0xffeedd, 0x2a2026, 1.5), sun, rim);
  let ship = null, key = '', raf = 0, yaw = .7, t0 = 0, W = 0, H = 0;
  const loop = t => {
    raf = requestAnimationFrame(loop); const dt = t0 ? Math.min(.05, (t - t0) / 1000) : 0; t0 = t; if (!canvas.isConnected) return;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    if (ship) { yaw += dt * .35; ship.rotation.y = yaw; } r.render(scene, cam);
  };
  raf = requestAnimationFrame(loop);
  return {
    show(type, lk) {
      const k = type + JSON.stringify(lk); if (k === key) return; key = k; if (ship) scene.remove(ship);
      ship = buildShip(type, lk); ship.rotation.y = yaw; scene.add(ship); const R = VEH[type].r;
      cam.position.set(0, R * .95, R * 2.9); cam.lookAt(0, -R * .05, 0);
    },
    dispose() { cancelAnimationFrame(raf); if (ship) scene.remove(ship); r.dispose(); r.forceContextLoss(); },
  };
}

// ---------------------------------------------------------------- terminals
// A kiosk beside each place's first pad, a short way toward where people arrive. One lit and one glow mesh per place, hidden with the district's far detail.
function terminals() {
  const boxes = { city: [], space: [] };
  for (const pl of G.places) {
    const p = pl.pads?.[0], s = pl.spots?.spawn; if (!p || pl.cap?.faction === 'dominion') continue;
    const dx = s ? s.x - p.x : 0, dz = s ? s.z - p.z : 1, L = Math.hypot(dx, dz) || 1, was = G.zone; G.zone = pl.zone;
    let spot = null;
    for (const d of [clamp(L * .6, 9, 12), 13, 9, L - 3]) {
      if (d < 8) continue; const x = p.x + dx / L * d, z = p.z + dz / L * d;
      if (Math.abs(groundAt(x, p.y + 2, z) - p.y) < .3 && !solid(x, p.y + 1, z, .8, .8).some(k => !k.foot)) { spot = { x, z }; break; }
    }
    G.zone = was;
    const k = new Kit(), yaw = Math.atan2(dx, dz), zn = pl.zone;
    if (spot) {
      const { x, z } = spot, y = p.y, o = { ry: yaw, flat: true };
      k.box(x, y + .09, z, 1.0, .18, .7, 0x2e303a, o); k.box(x, y + .7, z, .32, 1.1, .3, 0x7d8590, o);
      k.box(x + Math.sin(yaw) * .1, y + 1.3, z + Math.cos(yaw) * .1, .92, .56, .1, 0x24262e, o);
      k.box(x + Math.sin(yaw) * .16, y + 1.3, z + Math.cos(yaw) * .16, .78, .42, .02, 0xffa53d, { ry: yaw, glow: 2 });
      k.box(x, y + 1.7, z, .5, .06, .06, 0x2f8f8a, { ry: yaw, glow: 3 });
      boxes[zn].push({ x0: x - .5, x1: x + .5, y0: y, y1: y + 1.6, z0: z - .5, z1: z + .5 });
      const lit = new THREE.Mesh(k.litGeo(), mats.lit), glow = new THREE.Mesh(k.glowGeo(), mats.glow); lit.receiveShadow = true; pl.group?.userData.far?.push(lit, glow);
      if (pl.cap?.fore) for (const m of [lit, glow]) { m.position.copy(pl.cap.pos).negate(); pl.cap.fore.add(m); } else roots[zn].add(lit, glow);   // a station's kiosk goes where its hull goes
    }
    const pos = spot ? V3(spot.x, p.y + .5, spot.z) : s ? V3(s.x, s.y + .5, s.z) : V3(p.x, p.y + .5, p.z);
    // only on foot: flying past a pad should still offer a landing
    G.handles.push({ get zone() { return G.mode === 'foot' ? zn : ''; }, pos, r: 2.6, label: 'Open the hangar', f: () => openHangar(), remove() { } });
  }
  for (const zn of ['city', 'space']) { const B = boxes[zn]; if (B.length) addProvider(zn, (x, z, r, out) => { for (const b of B) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b); }); }
}
export function initHangar() {
  G.api.hangar = tab => setTimeout(() => openHangar(tab), 40);   // after the dialogue that asked has closed
  G.api.presetPaint = n => { const c = fitOf(G, G.ship); c.preset = n; c.colors = null; c.pattern = 0; };
  terminals();
}

// ---------------------------------------------------------------- screen
const CSS = `
.hangar { display: flex; align-items: center; justify-content: center; padding: 10px; background: rgba(10, 8, 14, .78); }
.hangar .sheet { width: min(1100px, 100%); height: 100%; max-height: 760px; padding: 14px 18px; gap: 10px; }
.hangar .head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex: none; }
.hangar .head h2 { font-size: 28px; color: var(--amber); }
.hangar .head span { color: var(--dim); font: 600 16px var(--cond); }
.hangar .head .btn { margin-left: auto; }
.hangar .tabs { display: flex; gap: 6px; flex-wrap: wrap; flex: none; }
.hangar .main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(260px, 2fr) 3fr; gap: 14px; }
.hangar .side, .hangar .body { min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 8px; padding: 3px; }
.hangar .view { width: 100%; aspect-ratio: 16 / 10; flex: none; background: radial-gradient(ellipse at 50% 70%, rgba(95, 208, 200, .16), rgba(0, 0, 0, .25) 70%); display: block; }
.hangar h3 { font: 700 21px var(--cond); color: var(--ember); border-bottom: 1px solid rgba(255, 233, 207, .25); margin-bottom: 4px; }
.hangar .bar { grid-template-columns: 92px 1fr 74px; }
.hangar .bar .up { color: var(--teal); } .hangar .bar .down { color: var(--ember); }
.hangar .card { padding: 9px 11px; background: rgba(74, 24, 32, .45); border-left: 3px solid rgba(255, 233, 207, .25); display: flex; flex-direction: column; gap: 4px; }
.hangar .card.on { border-left-color: var(--amber); }
.hangar .card b { display: flex; justify-content: space-between; gap: 8px; font-size: 18px; }
.hangar .card p, .hangar .card small { font-size: 13px; } .hangar .card small { color: var(--dim); } .hangar .card .delta { color: var(--teal); }
.hangar .card .btn { align-self: flex-start; min-width: 96px; }
.hangar .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
.hangar .sw { display: flex; flex-wrap: wrap; gap: 5px; }
.hangar .chip { width: 40px; height: 40px; min-height: 40px; padding: 0; clip-path: none; box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .35); }
.hangar .chip[aria-pressed="true"] { box-shadow: inset 0 0 0 3px var(--cream), 0 0 0 2px var(--ember); }
.hangar .scheme { display: flex; gap: 0; padding: 6px; min-height: 44px; } .hangar .scheme i { width: 18px; height: 28px; display: block; }
.hangar .scheme[aria-pressed="true"] { outline: 3px solid var(--cream); outline-offset: -3px; }
.hangar .note { color: var(--dim); font-size: 14px; }
@media (max-width: 760px) { .hangar .main { grid-template-columns: 1fr; overflow-y: auto; } .hangar .side, .hangar .body { overflow: visible; } .hangar .view { aspect-ratio: 16 / 8; } }
@media (max-height: 460px) { .hangar { padding: 4px; } .hangar .sheet { padding: 8px 12px; gap: 6px; } .hangar .head h2 { font-size: 22px; } .hangar .view { aspect-ratio: 16 / 7; } }
`;
let screen = null, styled = false;
const SCALE = (() => { const m = {}; for (const k of ['kestrel', ...yard()]) { const r = numbers(k, null); for (const [key] of ROWS) m[key] = Math.max(m[key] || 0, r[key] * 1.6); } return m; });

export function openHangar(tab = 'fleet') {
  if (screen || ui.isOpen() || !P.alive || G.mode !== 'foot') return;
  if (!styled) { styled = true; $('style', '', document.head, CSS); }
  G.frozen = true; audio.pause(true); releaseAll(); document.exitPointerLock?.();
  fitOf(G, G.ship); const scale = SCALE(), t0 = performance.now(), pl = here();
  const view = { tab: TABS[tab] ? tab : 'fleet', sel: tab === 'yard' ? (yard().find(k => !owns(k)) || G.ship) : G.ship, draft: null };
  const el = screen = $('div', 'screen hangar', document.getElementById('ui'));
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Hangar');
  const box = $('div', 'plate sheet', el), head = $('div', 'head', box);
  $('h2', '', head, 'Hangar'); const sub = $('span', '', head);
  const pv = { r: null };
  const close = () => {
    if (screen !== el) return; screen = null; removeEventListener('keydown', onKey, true); pv.r?.dispose(); el.remove();
    if (!ui.isOpen()) document.body.classList.remove('modal');
    G.frozen = false; audio.pause(false); G.api.save(); lock(); clearEdges();
  };
  button(head, 'Close', 'btn small primary', 'close', close);
  const tabs = $('div', 'tabs', box), main = $('div', 'main', box), side = $('div', 'side', main), body = $('div', 'body', main);
  const canvas = $('canvas', 'view', side); canvas.setAttribute('aria-hidden', 'true'); const stats = $('div', '', side);
  pv.r = preview(canvas); if (!pv.r) canvas.remove();
  const find = k => [...box.querySelectorAll('[data-k]')].find(e => e.dataset.k === k);
  const cfg = () => owns(view.sel) ? fitOf(G, view.sel) : null;
  // the paint being tried: a copy of the fitting until applied
  const draft = () => { const c = cfg(); if (!c) return null; if (!view.draft || view.draft.k !== view.sel) view.draft = { k: view.sel, preset: c.preset, pattern: c.pattern, colors: c.colors && [...c.colors] }; return view.draft; };
  const same = (d, c) => d.preset === c.preset && d.pattern === c.pattern && JSON.stringify(d.colors) === JSON.stringify(c.colors);

  function side_() {
    const k = view.sel, c = cfg(), d = view.tab === 'paint' ? draft() : null;
    pv.r?.show(k, d ? look(d) : c ? look(c) : { paint: 0 });
    stats.textContent = ''; const r = numbers(k, view.try || c), base = view.try ? numbers(k, c) : null;
    $('h3', '', stats, `${VEH[k].name}${k === G.ship ? ' (on the pad)' : owns(k) ? '' : ' (for sale)'}`);
    $('p', 'note', stats, VEH[k].desc);
    for (const [key, name, unit] of ROWS) {
      const row = $('div', 'bar', stats); $('span', '', row, name);
      $('i', 'fill', $('span', 'trk', row)).style.transform = `scaleX(${clamp(r[key] / (scale[key] || 1), 0, 1)})`;
      const val = $('span', 'val', row, `${r[key]}${unit}`); row.title = name;
      if (base && base[key] !== r[key]) val.className = 'val ' + (r[key] > base[key] ? 'up' : 'down');
    }
    if (c) $('p', 'note', stats, `Fitted: ${Object.keys(SLOTS).map(s => MODS[c.mods[s]].name).join(', ')}`);
  }
  // what fitting module id would change, as text
  const delta = (k, id) => {
    const c = fitOf(G, k), now = numbers(k, c), then = numbers(k, { ...c, mods: { ...c.mods, [MODS[id].slot]: id } });
    return ROWS.filter(([key]) => then[key] !== now[key]).map(([key, name]) => `${name} ${now[key]} to ${then[key]}`).join(', ');
  };

  function fleet() {
    $('h3', '', body, 'Your ships');
    const list = $('div', 'list', body);
    for (const k of G.owned) {
      if (!VEH[k]) continue; const r = numbers(k, fitOf(G, k)), card = $('div', 'card' + (k === view.sel ? ' on' : ''), list);
      const b = $('b', '', card); $('span', '', b, VEH[k].name); $('span', '', b, k === G.ship ? 'On the pad' : 'Stored');
      $('small', '', card, `${r.speed} m/s, hull ${r.hull}, shield ${r.shield}, hold ${r.hold}`);
      const acts = $('div', 'sw', card);
      button(acts, 'Look', 'btn small', 'look-' + k, () => { view.sel = k; draw(); });
      const go = button(acts, k === G.ship ? 'Active' : 'Fly this one', 'btn small', 'fly-' + k, () => { if (go.disabled) return; activate(k); view.sel = k; draw(); });
      go.disabled = k === G.ship || (!VEH[k].space && G.zone === 'space');
    }
    $('p', 'note', body, pl ? `Ships you are not flying stay in storage and can be brought to ${pl.name} from any hangar.` : 'Ships you are not flying stay in storage. Switching needs a landing pad: use a hangar terminal.');
  }
  function paint() {
    const c = cfg(); if (!c) { $('p', 'note', body, 'Buy this ship before painting it.'); return; }
    const d = draft(), price = paintPrice(), cur = d.colors || PAINT[d.preset].slice(0, 3);
    $('h3', '', body, `Paint the ${VEH[view.sel].name}`);
    $('p', 'note', body, 'Try schemes on the model, then apply. The yard charges once per repaint.');
    $('span', '', body, 'Factory schemes');
    const sch = $('div', 'sw', body);
    PAINT.forEach((p, i) => { const b = button(sch, null, 'btn scheme', 'scheme-' + i, () => { d.preset = i; d.colors = null; draw(); }); b.setAttribute('aria-label', `Scheme ${i + 1}`); b.setAttribute('aria-pressed', !d.colors && d.preset === i); for (const n of p.slice(0, 3)) $('i', '', b).style.background = hex(n); });
    ROLE.forEach((role, j) => {
      $('span', '', body, role); const sw = $('div', 'sw', body);
      for (const [name, n] of PALETTE) { const b = button(sw, null, 'btn chip', `c${j}-${n}`, () => { d.colors = [...cur]; d.colors[j] = n; draw(); }); b.style.background = hex(n); b.title = name; b.setAttribute('aria-label', `${role}: ${name}`); b.setAttribute('aria-pressed', cur[j] === n); }
    });
    $('span', '', body, 'Pattern'); const pt = $('div', 'sw', body);
    PATTERNS.forEach(([name], i) => button(pt, name, 'btn seg', 'pat-' + i, () => { d.pattern = i; draw(); }).setAttribute('aria-pressed', d.pattern === i));
    const acts = $('div', 'sw', body), changed = !same(d, c);
    const ok = button(acts, changed ? `Apply (${price} cr)` : 'Applied', 'btn primary', 'apply', () => {
      if (ok.disabled || !spend(price)) return; c.preset = d.preset; c.pattern = d.pattern; c.colors = d.colors && [...d.colors]; if (view.sel === G.ship) { if (!c.colors && !c.pattern) G.paint = c.preset; refit(); } G.api.save(); ui.toast('Fresh paint', 'good'); draw();
    });
    ok.disabled = !changed || G.credits < price;
    button(acts, 'Undo', 'btn', 'undo', () => { view.draft = null; draw(); }).disabled = !changed;
  }
  function mods() {
    const c = cfg(); if (!c) { $('p', 'note', body, 'Buy this ship before fitting it.'); return; }
    $('p', 'note', body, `Fitting the ${VEH[view.sel].name}. A module bought once fits any of your ships. Workshop tiers from Odessa still apply on top.`);
    for (const [slot, title] of Object.entries(SLOTS)) {
      $('h3', '', body, title); const list = $('div', 'list', body);
      for (const id of Object.keys(MODS).filter(id => MODS[id].slot === slot)) {
        const m = MODS[id], on = c.mods[slot] === id, have = !m.price || G.mods.includes(id), price = modPrice(id), card = $('div', 'card' + (on ? ' on' : ''), list);
        const b = $('b', '', card); $('span', '', b, m.name); $('span', '', b, on ? 'Fitted' : have ? 'Owned' : `${price} cr`);
        $('p', '', card, m.desc); const dl = !on && delta(view.sel, id); if (dl) $('small', 'delta', card, dl);
        const act = button(card, on ? 'Fitted' : have ? 'Fit' : 'Buy and fit', 'btn small', 'mod-' + id, () => {
          if (act.disabled) return; if (!have) { if (!spend(price)) return; G.mods.push(id); } else audio.sfx('ui');
          c.mods[slot] = id; if (view.sel === G.ship) refit(); G.api.save(); draw();
        });
        act.disabled = on || (!have && G.credits < price);
        act.onfocus = act.onpointerenter = () => { view.try = { ...c, mods: { ...c.mods, [slot]: id } }; side_(); }; act.onblur = act.onpointerleave = () => { view.try = null; side_(); };
      }
    }
  }
  function shipyard() {
    $('h3', '', body, 'Shipyard'); $('p', 'note', body, 'New hulls come with stock fittings and a factory scheme. Ships bought here wait in storage until you fly them.');
    const list = $('div', 'list', body);
    for (const k of yard()) {
      const own = owns(k), price = shipPrice(k), card = $('div', 'card' + (k === view.sel ? ' on' : ''), list), r = numbers(k, null);
      const b = $('b', '', card); $('span', '', b, VEH[k].name); $('span', '', b, own ? 'Owned' : `${price} cr`);
      $('p', '', card, VEH[k].desc); $('small', '', card, `${r.speed} m/s, hull ${r.hull}, shield ${r.shield}, missiles ${r.missiles}, hold ${r.hold}`);
      const acts = $('div', 'sw', card);
      button(acts, 'Look', 'btn small', 'look-' + k, () => { view.sel = k; draw(); });
      const buy = button(acts, own ? 'Owned' : 'Buy', 'btn small', 'buy-' + k, () => {
        if (buy.disabled || !spend(price)) return; G.owned.push(k); fitOf(G, k); unlock(k); view.sel = k; G.api.save(); ui.toast(`${VEH[k].name} bought. Fly it from the Fleet page.`, 'good'); draw();
      });
      buy.disabled = own || G.credits < price;
    }
  }
  const draw = () => {
    const key = document.activeElement?.dataset?.k, top = body.scrollTop;
    sub.textContent = `${pl ? pl.name + '. ' : ''}${G.credits} cr`;
    for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.k === 'tab-' + view.tab);
    body.textContent = ''; view.try = null;
    ({ fleet, paint, mods, yard: shipyard })[view.tab]();
    side_(); body.scrollTop = top;
    if (key) (find(key) || find('tab-' + view.tab))?.focus({ preventScroll: true });
  };
  const show = t => { view.tab = t; if (t !== 'yard' && !owns(view.sel)) view.sel = G.ship; body.scrollTop = 0; draw(); };
  for (const [k, name] of Object.entries(TABS)) button(tabs, name, 'btn seg', 'tab-' + k, () => show(k));
  const turn = d => { const k = Object.keys(TABS), t = k[(k.indexOf(view.tab) + d + k.length) % k.length]; show(t); find('tab-' + t).focus(); };

  const focusables = () => [...box.querySelectorAll('button:not([disabled])')].filter(e => e.offsetParent !== null);
  const move = d => { const l = focusables(), i = l.indexOf(document.activeElement); l[i < 0 ? 0 : (i + d + l.length) % l.length]?.focus(); };
  const press = () => { const a = document.activeElement; if (a && box.contains(a)) a.click(); else move(1); };
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (!/^(Tab|Arrow|Space|Enter|NumpadEnter|Escape|KeyQ$|KeyE$)/.test(e.code)) return;
    e.preventDefault();
    if (e.repeat && !/^(Tab|Arrow)/.test(e.code)) return;
    if (e.code === 'Escape') close();
    else if (e.code === 'KeyQ') turn(-1); else if (e.code === 'KeyE') turn(1);
    else if (e.code === 'Tab') move(e.shiftKey ? -1 : 1);
    else if (e.code === 'ArrowDown' || e.code === 'ArrowRight') move(1);
    else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') move(-1);
    else press();
  }
  addEventListener('keydown', onKey, true);
  // a touch that opened the screen must not also press something on it
  el.addEventListener('click', e => { if (performance.now() - t0 < 180) { e.stopPropagation(); e.preventDefault(); } else if (e.target.closest('button')) audio.sfx('ui'); }, true);
  // gamepad: buttons act on release, so none is still held when play resumes
  let was = null; const held = new Set();
  const pad = () => {
    if (screen !== el) return; requestAnimationFrame(pad);
    const p = [...(navigator.getGamepads?.() || [])].find(g => g); if (!p) return;
    const b = i => !!p.buttons[i]?.pressed, ax = p.axes;
    const now = { prev: b(12) || b(14) || ax[1] < -.6 || ax[0] < -.6, next: b(13) || b(15) || ax[1] > .6 || ax[0] > .6, a: b(0), b: b(1), lb: b(4), rb: b(5) };
    const old = was || now; was = now;
    for (const k in now) {
      if (now[k] && !old[k]) { held.add(k); if (k === 'prev') move(-1); else if (k === 'next') move(1); }
      else if (!now[k] && held.delete(k)) { if (k === 'a') press(); else if (k === 'b') return close(); else if (k === 'lb') turn(-1); else if (k === 'rb') turn(1); }
    }
  };
  requestAnimationFrame(pad);
  document.body.classList.add('modal');
  draw(); find('tab-' + view.tab).focus({ preventScroll: true });
}
