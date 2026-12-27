// The map screen (M). One canvas, north up, showing the real shape of where the player is: district decks, buildings, walk
// routes, pads, lifts and doors by layer; the streamed city's towers; Kharuun's ground; the orbit's bodies and lanes. Pan by drag,
// pinch or wheel to zoom, keys and gamepad too; a strip that says where you are; and a destinations panel, a side list on wide
// screens and a bottom sheet on phones, whose details show only for what is selected. Data comes from mapdata.js; drawing
// happens only when something changes, never every frame. ui.map() opens it.
// Conventions tests rely on (tests/map.cjs, shop.cjs, deeps.cjs, footings.cjs, kharuun.cjs, pilot.js): `.map .places li` rows with
// one <b> name, an <em> distance and their buttons; `.map .filters button` with aria-pressed; `.chart` with data-marks.
import { clamp } from './core.js';
import * as M from './mapdata.js';

const KMAX = { city: 6, kharuun: 5, space: .9 }, NEAR = { city: 300, kharuun: 650, space: 7000 };
const COL = { bg: { city: '#140a0e', space: '#0b0912', kharuun: '#20140c' }, deck: 'rgba(120,132,136,.26)', deckHi: 'rgba(170,184,186,.36)', edge: 'rgba(255,233,207,.55)',
  block: ['rgba(98,62,58,.85)', 'rgba(124,78,70,.92)', 'rgba(150,98,84,.96)'], path: 'rgba(255,233,207,.22)', tower: 'rgba(44,32,38,.6)', towerHi: 'rgba(60,44,52,.82)',
  ember: '#ff7a3c', cream: '#ffe9cf', teal: '#5fd0c8', ink: '#160a0e', route: '#ffb347', enemy: '#b78aff' };
const MODES = { foot: 'On foot', fly: 'Flying', drive: 'Driving', auto: 'Autopilot', title: 'On foot' };

export function mapScreen(o, kit) {
  const { $, button, sub, remove, fmtDist, BLIP, stack } = kit;
  if (stack.some(s => s.kind === 'map')) return;
  const { zone, places = [], player, markers = [], travelLabel, filter = {}, onFilter, onWaypoint, onWaypointAt, onTravel, onClose, here = {}, geo = {}, route } = o;
  const s = sub('map', { label: 'Map' }), kind = M.mapKind(zone), space = kind === 'space', city = kind === 'city';
  const LAY = M.mapLayers(zone), multi = LAY.length > 1;
  const me = player ? { x: player.x, y: player.y ?? 0, z: player.z, layer: player.layer || M.layerOf(zone, player.y ?? 0) } : null;

  // ---------------------------------------------------------- header: title, where you are, filters, close
  const head = $('header', '', s.el), top = $('div', 'top', head);
  $('h2', '', top, o.title || (space ? 'Space above Veyra' : city ? 'Veyra' : 'Kharuun'));
  const done = () => { if (remove(s)) onClose?.(); };
  s.back = () => { if (sel) { pick(null); return; } done(); };
  button(top, 'Close', 'btn small', done);
  const where = $('p', 'here', head);
  $('span', 'you', where, 'You are here'); $('strong', '', where, here.name || (space ? 'Veyra orbit' : 'Open air'));
  $('span', '', where, [here.indoors && `inside ${here.indoors}`, here.planet, multi && M.layerName(zone, me?.layer), here.alt, here.mode || MODES[here.modeId]].filter(Boolean).join(' · '));
  const FILTERS = [['places', 'Places'], ['objectives', 'Objectives'], ['enemies', 'Enemies'], ['shops', 'Shops']], fl = { places: true, objectives: true, enemies: true, shops: false, ...filter };
  const fbox = $('div', 'filters', head), fbtn = {};
  for (const [k, label] of FILTERS) fbtn[k] = button(fbox, label, 'btn seg', () => { fl[k] = !fl[k]; onFilter?.({ ...fl }); apply(); });
  const groups = ['All', ...new Set(places.filter(p => p.kind === 'shop').map(p => p.group))], tbtn = {};
  let type = 'All';
  const tbox = $('div', 'filters types', head);
  for (const g of groups) tbtn[g] = button(tbox, g, 'btn seg', () => { type = g; apply(); });

  // ---------------------------------------------------------- the stage: canvas, layer bar, zoom controls, panel
  const stage = $('div', 'stage', s.el), cv = $('canvas', 'chart', stage);
  cv.setAttribute('aria-label', 'Map of the area. Drag to pan, pinch or wheel to zoom.'); cv.setAttribute('tabindex', '0');
  let layer = me?.layer || LAY[0].id; // 'all' or a layer id; opens on the player's own
  const lbar = $('div', 'layers', stage), lbtn = {};
  if (multi) {
    lbar.setAttribute('role', 'group'); lbar.setAttribute('aria-label', 'Levels');
    for (const l of [{ id: 'all', name: 'All levels' }, ...LAY]) { const b = lbtn[l.id] = button(lbar, l.name, 'btn seg lv', () => { layer = l.id; apply(); }); if (l.id === me?.layer) { b.classList.add('me'); b.title = 'You are on this level'; } }
  } else lbar.hidden = true;
  const zbar = $('div', 'zoom', stage);
  const zIn = button(zbar, '+', 'btn small', () => zoomBy(1.6)), zOut = button(zbar, '\u2212', 'btn small', () => zoomBy(1 / 1.6));
  zIn.setAttribute('aria-label', 'Zoom in'); zOut.setAttribute('aria-label', 'Zoom out');
  const recBtn = button(zbar, 'Center on me', 'btn small primary', recenter); recBtn.title = 'Show where you are (C)';
  button(zbar, 'Fit all', 'btn small', fitAll);
  const panel = $('div', 'panel-list', stage);
  const handle = button(panel, '', 'btn grip', () => { sheet = sheet === 'open' ? 'shut' : sheet === 'peek' ? 'open' : 'peek'; layout(); });
  const card = $('div', 'pick', panel); card.hidden = true;
  const list = $('ul', 'places', panel);
  let sheet = 'peek';

  // ---------------------------------------------------------- rows: name, distance, level, actions; details live in the card
  const rows = new Map();
  const rel = q => me && q.y != null ? M.relation(zone, me, { layer: q.layer || M.layerOf(zone, q.y), y: q.y }) : 'same';
  const relText = q => { const r = rel(q), L = multi && q.layer && q.layer !== me?.layer ? ` (${M.layerName(zone, q.layer)})` : '', dy = me && q.y != null ? Math.abs(Math.round(q.y - me.y)) : 0; return r === 'same' ? 'Your level' : `${r === 'above' ? 'Above' : 'Below'} you${dy >= 20 ? `, ${fmtDist(dy)}` : ''}${L}`; };
  const ordered = [...places].sort((a, b) => (a.kind === 'shop') - (b.kind === 'shop') || (a.dist ?? 0) - (b.dist ?? 0));
  for (const p of ordered) {
    const li = $('li', '', list); rows.set(p, li); li.dataset.kind = p.kind; if (p.layer) li.dataset.layer = p.layer;
    const h = $('div', 'ph', li); $('b', '', h, p.name); $('em', '', h, fmtDist(p.dist));
    const r = rel(p); $('span', 'lvl ' + r, li, relText(p));
    const a = $('div', 'acts', li);
    button(a, 'Set waypoint', 'btn small', () => { done(); onWaypoint?.(p.id); });
    if (travelLabel && p.travel !== false) button(a, travelLabel, 'btn small primary', () => { done(); onTravel?.(p.id); });
    li.addEventListener('focusin', e => {
      // Showing the card resizes the list. Keep pointer targets in place
      // between press and release, while still previewing keyboard focus.
      if (sel !== p && e.target.matches(':focus-visible')) pick(p, true);
    });
    li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && sel !== p) { hover = p; draw(); } });
    li.addEventListener('click', e => { if (!e.target.closest('button')) pick(p, true); });
  }
  list.addEventListener('pointerleave', () => { hover = null; draw(); });

  const shownPlace = p => p.kind === 'shop' ? fl.shops && (type === 'All' || p.group === type) : p.kind === 'enemy' ? fl.enemies : fl.places;
  const shownMarker = m => m.active || fl.objectives;
  let sel = null, hover = null, pts = [], legs = [];
  const onLayer = q => layer === 'all' || !multi || (q.layer || M.layerOf(zone, q.y ?? 0)) === layer;

  // ---------------------------------------------------------- the selected thing's card: what it is, where, how to get there
  function pick(q, fromList) {
    sel = q; legs = [];
    for (const [p, li] of rows) li.classList.toggle('sel', p === q);
    card.textContent = ''; card.hidden = !q;
    if (q) {
      const t = $('div', 'ph', card); $('strong', '', t, q.name || q.label); if (q.dist != null) $('em', '', t, fmtDist(q.dist));
      $('span', 'lvl ' + rel(q), card, [q.what, relText(q)].filter(Boolean).join(' \u00b7 '));
      if (q.blurb) $('p', '', card, q.blurb);
      const plan = route?.(q); legs = plan?.legs || [];
      if (plan?.steps?.length) { const ol = $('ol', 'route', card); for (const st of plan.steps) $('li', '', ol, st); }
      const a = $('div', 'acts', card);
      if (rows.has(q)) { button(a, 'Set waypoint', 'btn small', () => { done(); onWaypoint?.(q.id); }); if (travelLabel && q.travel !== false) button(a, travelLabel, 'btn small primary', () => { done(); onTravel?.(q.id); }); }
      else if (onWaypointAt && q.x != null) button(a, 'Set waypoint', 'btn small', () => { done(); onWaypointAt({ x: q.x, y: q.y ?? 0, z: q.z, label: q.name || q.label }); });
      button(a, 'Clear', 'btn small', () => pick(null));
      if (!fromList) rows.get(q)?.scrollIntoView?.({ block: 'nearest' });
      if (sheet === 'shut') sheet = 'peek';
      if (multi && layer !== 'all' && !onLayer(q) && !fromList) layer = q.layer || layer;
      layout(false); reveal(q);
    } else layout(false);
    draw();
  }

  function apply() {
    for (const [p, li] of rows) li.hidden = !shownPlace(p);
    if (sel && rows.has(sel) && !shownPlace(sel)) pick(null);
    for (const [k] of FILTERS) fbtn[k].setAttribute('aria-pressed', fl[k]);
    for (const id in lbtn) lbtn[id].setAttribute('aria-pressed', id === layer);
    if (fl.shops) list.prepend(...[...rows].filter(([p]) => p.kind === 'shop').map(([, li]) => li)); else for (const [p, li] of rows) if (p.kind === 'shop') list.append(li);
    tbox.hidden = !fl.shops || groups.length < 2; for (const g of groups) tbtn[g].setAttribute('aria-pressed', g === type);
    const n = [...rows.keys()].filter(shownPlace).length; handle.textContent = `${sheet === 'open' ? 'Fewer' : 'Destinations'} (${n})`; handle.setAttribute('aria-expanded', sheet !== 'shut');
    draw();
  }

  // ---------------------------------------------------------- view: framing, panning, zoom
  const narrow = () => innerWidth <= 760;
  function inset() {
    const w = cv.clientWidth, h = cv.clientHeight, i = { t: 0, r: 0, b: 0, l: 0 };
    if (!panel.hidden) { if (narrow()) i.b = Math.min(h * .7, panel.offsetHeight || 0); else if (sheet !== 'shut') i.r = Math.min(w * .5, (panel.offsetWidth || 0) + 12); }
    if (!lbar.hidden) { const bw = lbar.offsetWidth || 0, bh = lbar.offsetHeight || 0; if (bw > bh) i.t = bh + 8; else i.l = bw + 8; }
    return i;
  }
  const all = [...places.filter(p => p.x != null), ...markers.filter(m => m.x != null), ...(geo.areas || []), ...(me ? [me] : [])];
  let content = geo.bounds || M.grow(M.boundsOf(all), space ? 2500 : !space && !city ? 150 : 260);
  if (!space && !city && geo.ground) content = geo.ground.bounds;
  let view = { cx: me?.x ?? 0, cz: me?.z ?? 0, k: 1 };
  const kLim = () => { const w = cv.clientWidth || 1, h = cv.clientHeight || 1; return [M.fit(content, w, h, inset(), 10).k * .85, KMAX[kind] || 6]; };
  const settle = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const [a, b] = kLim(); view = M.clampView(view, content, w, h, inset(), a, b); };
  function frame() { // on opening: the player in the middle of the open part, close enough to read the place around them
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || !me) return fitAll(true);
    const foot = (here.modeId || 'foot') === 'foot', near = foot ? NEAR[kind] : NEAR[kind] * (city ? 5 : 2.5), area = (geo.areas || []).find(a => a.id === player.place);
    const i = inset(); view = area && city && foot ? M.fit(M.grow(area.geo.bounds, 30), w, h, i, 16) : M.fit([me.x - near, me.z - near, me.x + near, me.z + near], w, h, i, 16);
    if (!(area && city && foot)) { view.cx = me.x; view.cz = me.z; }
    const [px, py] = M.toScreen(view, w, h, i, me.x, me.z), m = 60, dx = Math.min(0, px - i.l - m) + Math.max(0, px - (w - i.r - m)), dy = Math.min(0, py - i.t - m) + Math.max(0, py - (h - i.b - m));
    view.cx += dx / view.k; view.cz += dy / view.k; settle();
  }
  function recenter() { const w = cv.clientWidth, h = cv.clientHeight; if (!me) return; const [, kb] = kLim(); const near = M.fit([me.x - NEAR[kind], me.z - NEAR[kind], me.x + NEAR[kind], me.z + NEAR[kind]], w, h, inset(), 20).k; view = { cx: me.x, cz: me.z, k: Math.min(kb, Math.max(view.k, near * .5)) }; settle(); draw(); }
  function fitAll(quiet) { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const vis = [...places.filter(p => shownPlace(p) && onLayer(p)), ...markers.filter(m => shownMarker(m) && m.x != null), ...(me ? [me] : [])]; view = M.fit(vis.length > 1 ? M.boundsOf(vis) : content, w, h, inset(), 36); settle(); if (!quiet) draw(); }
  function zoomBy(f, px, py) { const w = cv.clientWidth, h = cv.clientHeight; if (px == null) [px, py] = M.mid(w, h, inset()); view = M.zoomAt(view, w, h, inset(), px, py, f); settle(); draw(); }
  function panBy(dx, dy) { view = { ...view, cx: view.cx - dx / view.k, cz: view.cz - dy / view.k }; settle(); draw(); }
  function reveal(q) { // bring a selected thing into the open part of the map, beside the player when both fit
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || q.x == null) return; const i = inset(), [x, y] = M.toScreen(view, w, h, i, q.x, q.z);
    if (x > i.l + 30 && x < w - i.r - 30 && y > i.t + 30 && y < h - i.b - 30) return;
    const both = me ? M.fit(M.grow(M.boundsOf([me, q]), 60), w, h, i, 52) : null; view = both && both.k >= kLim()[0] * 1.2 ? both : { ...view, cx: q.x, cz: q.z }; settle();
  }
  function layout(redraw = true) {
    panel.dataset.sheet = sheet; s.el.style.setProperty?.('--sheet', (narrow() ? panel.offsetHeight || 0 : 0) + 'px'); s.el.style.setProperty?.('--side', (!narrow() && sheet !== 'shut' ? (panel.offsetWidth || 0) + 20 : 10) + 'px');
    handle.textContent = `${sheet === 'open' ? 'Fewer' : 'Destinations'} (${[...rows.keys()].filter(shownPlace).length})`; handle.setAttribute('aria-expanded', sheet !== 'shut');
    if (redraw) { settle(); draw(); }
  }

  // ---------------------------------------------------------- input: drag, pinch, wheel, tap, keys, gamepad
  const ptr = new Map(); let drag = null;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { moved: 0, pinch: ptr.size > 1 }; });
  cv.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const r = cv.getBoundingClientRect();
    if (ptr.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; drag.moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; if (drag.moved > 6) panBy(dx, dy); return; }
    const [a, b] = [...ptr.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y), m0 = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    p.x = e.clientX; p.y = e.clientY; const d1 = Math.hypot(a.x - b.x, a.y - b.y), m1 = [(a.x + b.x) / 2, (a.y + b.y) / 2]; drag.moved += 99; drag.pinch = true;
    const w = cv.clientWidth, h = cv.clientHeight; view = M.zoomAt(view, w, h, inset(), m1[0] - r.left, m1[1] - r.top, d0 > 0 ? d1 / d0 : 1); view.cx -= (m1[0] - m0[0]) / view.k; view.cz -= (m1[1] - m0[1]) / view.k; settle(); draw();
  });
  const up = e => { const was = ptr.has(e.pointerId); ptr.delete(e.pointerId); if (!was || ptr.size) return; if (drag && drag.moved <= 6 && !drag.pinch) tap(e); drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); drag = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomBy(Math.exp(-clamp(e.deltaY, -240, 240) * .0018), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  function tap(e) {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const hit = pts.map(([x, y, q, rr]) => [Math.hypot(x - mx, y - my) - (rr || 0), q]).sort((a, b) => a[0] - b[0])[0];
    if (hit && hit[0] < 26) pick(hit[1]); else if (sel) pick(null);
  }
  cv.onclick = null;
  s.key = e => {
    if (e.code === 'KeyM') return done(), true;
    if (e.code === 'KeyC') return recenter(), true;
    if (/^(Equal|NumpadAdd)$/.test(e.code)) return zoomBy(1.6), true;
    if (/^(Minus|NumpadSubtract)$/.test(e.code)) return zoomBy(1 / 1.6), true;
    if (e.code === 'KeyL' && multi) { const ids = ['all', ...LAY.map(l => l.id)]; layer = ids[(ids.indexOf(layer) + 1) % ids.length]; apply(); return true; }
    if (document.activeElement === cv && /^Arrow/.test(e.code)) { const d = 80; panBy(e.code === 'ArrowLeft' ? d : e.code === 'ArrowRight' ? -d : 0, e.code === 'ArrowUp' ? d : e.code === 'ArrowDown' ? -d : 0); return true; }
    return false;
  };
  let padT = 0, padWas = {};
  s.pad = p => { // right stick pans, triggers or bumpers zoom, Y centres on you, X changes level; the left stick and pad keep moving focus
    const now = performance.now(), dt = Math.min(.05, (now - (padT || now)) / 1000); padT = now;
    const ax = p.axes || [], rx = Math.abs(ax[2]) > .18 ? ax[2] : 0, ry = Math.abs(ax[3]) > .18 ? ax[3] : 0, bv = i => p.buttons[i]?.value ?? (p.buttons[i]?.pressed ? 1 : 0);
    if (rx || ry) panBy(-rx * 700 * dt, -ry * 700 * dt);
    const z = (bv(7) + bv(5)) - (bv(6) + bv(4)); if (Math.abs(z) > .1) zoomBy(Math.exp(z * 2.2 * dt));
    const now2 = { y: !!p.buttons[3]?.pressed, x: !!p.buttons[2]?.pressed };
    if (now2.y && !padWas.y) recenter(); if (now2.x && !padWas.x && multi) { const ids = ['all', ...LAY.map(l => l.id)]; layer = ids[(ids.indexOf(layer) + 1) % ids.length]; apply(); } padWas = now2;
  };

  // ---------------------------------------------------------- drawing
  let ground = null, groundRows = -1;
  function groundCanvas() { // Kharuun's shaded ground in its own small canvas, filled in a few rows per draw until whole
    const g = geo.ground; if (!g) return null; const whole = g.fill ? g.fill(14) : true;
    if (!ground) { ground = document.createElement('canvas'); ground.width = g.nx; ground.height = g.nz; }
    if (groundRows !== g.rows) { const x = ground.getContext('2d'), im = x?.createImageData?.(g.nx, g.nz); if (im) { im.data.set(g.rgba); x.putImageData(im, 0, 0); } groundRows = g.rows; }
    if (!whole) setTimeout(() => s.el.isConnected && draw(), 16);
    return ground;
  }
  let again = 0;
  function draw() {
    const vis = places.filter(shownPlace), vm = markers.filter(shownMarker), shops = vis.filter(p => p.kind === 'shop').length;
    cv.dataset.marks = `${vis.length - shops} places, ${vm.length} objectives${shops ? `, ${shops} shops` : ''}`;
    cv.dataset.layer = layer; cv.dataset.zoom = view.k.toFixed(3);
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const x = cv.getContext('2d'); if (!x) return; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const I = inset(), k = view.k, X = v => M.toScreen(view, w, h, I, v, 0)[0], Y = v => M.toScreen(view, w, h, I, 0, v)[1];
    const [wx0, wz0] = M.toWorld(view, w, h, I, 0, 0), [wx1, wz1] = M.toWorld(view, w, h, I, w, h);
    const rect = (b, f, st) => { const a = X(b[0]), c = Y(b[1]), ww = (b[2] - b[0]) * k, hh = (b[3] - b[1]) * k; if (a > w || c > h || a + ww < 0 || c + hh < 0) return; if (f) { x.fillStyle = f; x.fillRect(a, c, Math.max(1, ww), Math.max(1, hh)); } if (st) { x.strokeStyle = st; x.strokeRect(a, c, ww, hh); } };
    pts = [];
    // ground
    x.fillStyle = COL.bg[kind] || COL.bg.city; x.fillRect(0, 0, w, h);
    if (!space && !city && groundCanvas()) { const g = geo.ground; x.imageSmoothingEnabled = true; x.globalAlpha = .9; x.drawImage(ground, X(g.x0), Y(g.z0), g.nx * g.step * k, g.nz * g.step * k); x.globalAlpha = 1; }
    if (space) { x.fillStyle = 'rgba(255,233,207,.28)'; for (let i = 0; i < 180; i++) x.fillRect((i * 137.508 * 7) % w, (i * 71.31 * 13) % h, i % 9 ? 1 : 2, i % 9 ? 1 : 2); }
    if (city) grid(x, w, h, k, X, Y);
    if (city && geo.towers && k > .035) { // the streamed city: footprints only, darker where a tower stands above the level shown
      const t = geo.towers(wx0, wz0, wx1, wz1), ref = layer === 'all' ? -Infinity : (LAY.find(l => l.id === layer)?.lo ?? -900);
      for (const b of t.rects) if ((b[2] - b[0]) * k >= 1.2) rect(b, b[4] > ref ? COL.towerHi : COL.tower);
      if (t.pending && again < 40) { again++; setTimeout(() => s.el.isConnected && draw(), 30); } else if (!t.pending) again = 0;
    }
    if (space) spaceScene(x, k, X, Y);
    if (!space && !city && geo.roads) { x.strokeStyle = 'rgba(232,196,140,.7)'; x.lineWidth = Math.max(1.2, 5 * k); x.setLineDash([]); for (const r of geo.roads) { x.beginPath(); r.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.stroke(); } }
    if (!space && !city && geo.mesas) for (const m of geo.mesas) { x.beginPath(); x.arc(X(m.x), Y(m.z), Math.max(2, m.r * k), 0, 7); x.fillStyle = 'rgba(110,62,40,.75)'; x.fill(); x.strokeStyle = 'rgba(255,233,207,.25)'; x.lineWidth = 1; x.stroke(); }
    // places: ghosts of other levels, then the level shown in full
    const areas = geo.areas || [];
    x.lineWidth = 1;
    for (const a of areas) if (!onLayer(a)) { x.setLineDash([4, 4]); rect(a.geo.bounds, 'rgba(95,208,200,.04)', 'rgba(95,208,200,.22)'); x.setLineDash([]); }
    for (const a of areas) if (onLayer(a)) placeShape(x, a, k, X, Y, rect);
    if (city) for (const r of geo.roads || []) if (onLayer(r)||r.layers?.includes(layer)) { x.save(); x.strokeStyle = r.pedestrian?'#c8b888':'#6eaaa1'; x.lineWidth = 3; x.beginPath(); r.points.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b))); x.stroke(); x.restore(); }
    // lifts, stairs and doors between levels
    const liftLabels = []; if (city && k > .06) for (const c of geo.conns || []) if (c.kind !== 'walk') conn(x, c, k, X, Y, liftLabels);
    if (city && k > .7) for (const d of geo.doors || []) if (onLayer(d)) { const px = X(d.x), py = Y(d.z); door(x, px, py); pts.push([px, py, { ...d, name: d.label, what: 'Entrance' }, 4]); }
    // the selected destination's walking route
    if (legs.length) { x.save(); x.strokeStyle = COL.route; x.lineWidth = 3; x.setLineDash([7, 5]); x.lineCap = 'round'; for (const l of legs) { x.beginPath(); l.pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.stroke(); } x.restore(); }
    // enemies: faction facilities and posts
    if (fl.enemies) for (const e of geo.enemies || []) { const px = X(e.x), py = Y(e.z), g = onLayer(e) ? 1 : .4; x.globalAlpha = g; x.fillStyle = COL.enemy; x.fillRect(px - 5, py - 5, 10, 10); x.strokeStyle = COL.ink; x.lineWidth = 2; x.strokeRect(px - 5, py - 5, 10, 10); x.globalAlpha = 1; pts.push([px, py, { ...e, name: e.label, what: 'Hostile' }, 4]); }
    // labels gather here and are placed last, most important first
    const labels = [], lab = (px, py, text, pri, r, col) => { x.font = font(pri); labels.push({ x: px, y: py, w: x.measureText(text).width + 14, h: pri >= 60 ? 20 : 17, r, pri, text, col }); };
    for (const [px, py, t, col] of liftLabels) lab(px, py, t, 22, 10, col);
    // shops: dots, named when close or chosen
    for (const p of vis) if (p.kind === 'shop') { const px = X(p.x), py = Y(p.z), on = p === sel || p === hover, g = onLayer(p) ? 1 : .45; x.globalAlpha = g; x.fillStyle = on ? COL.ember : '#ffb347'; x.beginPath(); x.arc(px, py, on ? 6 : 4, 0, 7); x.fill(); x.strokeStyle = COL.ink; x.lineWidth = 1.5; x.stroke(); x.globalAlpha = 1; pts.push([px, py, p, 3]); if (on || k > 1.6) lab(px, py, p.name, on ? 85 : 18, 9); }
    // places: a badge each; another level's are faded, with an arrow saying up or down
    for (const p of [...vis.filter(p => p.kind !== 'shop'), ...areas.filter(a => !a.row && fl.places)]) {
      const px = X(p.x), py = Y(p.z), on = p === sel || p === hover || (p.id && p.id === sel?.id), same = onLayer(p), nr = space ? 9 : clamp(60 * k, 8, 16);
      if (px < -60 || py < -60 || px > w + 60 || py > h + 60) continue;
      x.globalAlpha = same ? 1 : .5;
      if (space) spaceBadge(x, p, px, py, on); else { cut(x, px, py, nr + 4); x.fillStyle = on ? 'rgba(255,122,60,.35)' : 'rgba(95,208,200,.18)'; x.fill(); cut(x, px, py, nr); x.fillStyle = on ? '#1f5a60' : (p.row === false ? '#1c1620' : '#2a141b'); x.fill(); x.strokeStyle = on ? COL.cream : 'rgba(95,208,200,.85)'; x.lineWidth = on ? 2 : 1.5; x.stroke(); }
      if (!same || rel(p) !== 'same') arrow(x, px + nr + 3, py - nr - 1, rel(p));
      x.globalAlpha = 1; pts.push([px, py, p, nr]);
      lab(px, py, p.name, on ? 90 : same ? 60 : 32, nr + 5, on ? COL.ember : same ? COL.cream : 'rgba(255,233,207,.6)');
    }
    // objectives
    for (const m of vm) {
      if (m.x == null) continue; const px = X(m.x), py = Y(m.z), col = BLIP[m.kind] || '#ffd36b', same = onLayer(m); x.globalAlpha = same ? 1 : .55;
      x.globalAlpha *= m.active ? .3 : .16; x.fillStyle = col; x.beginPath(); x.arc(px, py, 13, 0, 7); x.fill(); x.globalAlpha = same ? 1 : .55;
      x.fillStyle = col; x.beginPath(); x.moveTo(px, py - 8); x.lineTo(px + 7, py); x.lineTo(px, py + 8); x.lineTo(px - 7, py); x.closePath(); x.fill(); x.strokeStyle = COL.ink; x.lineWidth = 2; x.stroke();
      const r = me && m.y != null ? M.relation(zone, me, { layer: m.layer || M.layerOf(zone, m.y), y: m.y }) : 'same'; if (r !== 'same') arrow(x, px + 10, py - 9, r);
      x.globalAlpha = 1; pts.push([px, py, { ...m, name: m.label, what: m.active ? 'Objective' : 'Job' }, 18]); if (m.label) lab(px, py, m.label, m.active ? 80 : 50, 12, col);
    }
    if (geo.way) { const q = geo.way, px = X(q.x), py = Y(q.z); x.globalAlpha = onLayer(q) ? 1 : .55; x.strokeStyle = COL.cream; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py - 10); x.lineTo(px + 9, py); x.lineTo(px, py + 10); x.lineTo(px - 9, py); x.closePath(); x.stroke(); x.globalAlpha = 1; pts.push([px, py, { ...q, name: q.label, what: 'Your waypoint' }, 9]); lab(px, py, `Waypoint: ${q.label}`, 70, 13, COL.cream); }
    if (sel && rows.has(sel) && sel.kind !== 'shop' && !space) { x.save(); x.shadowColor = COL.ember; x.shadowBlur = 12; x.strokeStyle = COL.ember; x.lineWidth = 2; cut(x, X(sel.x), Y(sel.z), clamp(60 * k, 8, 16) + 7); x.stroke(); x.restore(); }
    // you: always on top, with a label nothing covers
    const taken = [];
    if (me) {
      const px = X(me.x), py = Y(me.z), mine = onLayer(me), inView = px > I.l + 8 && px < w - I.r - 8 && py > I.t + 8 && py < h - I.b - 8;
      if (inView) {
        x.save(); x.translate(px, py); x.globalAlpha = .22; x.fillStyle = COL.ember; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); x.globalAlpha = 1;
        x.rotate(-(player.heading || 0));
        const cone = x.createRadialGradient ? x.createRadialGradient(0, 0, 4, 0, 0, 46) : null; if (cone) { cone.addColorStop(0, 'rgba(255,233,207,.42)'); cone.addColorStop(1, 'rgba(255,233,207,0)'); x.fillStyle = cone; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 46, -Math.PI / 2 - .5, -Math.PI / 2 + .5); x.closePath(); x.fill(); }
        x.beginPath(); x.moveTo(0, -14); x.lineTo(10, 10); x.lineTo(0, 5); x.lineTo(-10, 10); x.closePath();
        x.lineWidth = 4; x.strokeStyle = COL.ink; x.stroke(); x.fillStyle = mine ? COL.cream : 'rgba(255,233,207,.25)'; x.fill(); x.lineWidth = 2; x.strokeStyle = COL.ember; x.stroke(); x.restore();
        const text = mine ? 'You are here' : `You, ${M.layerName(zone, me.layer)}`; x.font = font(100); const tw = x.measureText(text).width + 16, bx = clamp(px - tw / 2, I.l + 2, w - I.r - tw - 2), by = py - 44 < I.t + 2 ? py + 24 : py - 44;
        cv.dataset.you = `${Math.round(px)},${Math.round(py)}`;
        pill(x, bx, by, tw, 22, COL.ember, COL.ink, text); taken.push([bx, by, bx + tw, by + 22], [px - 14, py - 14, px + 14, py + 14]); pts.push([px, py, { ...me, name: 'You', what: here.name || '' }, 10]);
      } else { // off the map: an arrow at the edge pointing back to you
        cv.dataset.you = 'off';
        const [cx, cy] = M.mid(w, h, I), a = Math.atan2(py - cy, px - cx), ex = clamp(cx + Math.cos(a) * w, I.l + 22, w - I.r - 22), ey = clamp(cy + Math.sin(a) * h, I.t + 22, h - I.b - 22);
        x.save(); x.translate(ex, ey); x.rotate(a); x.beginPath(); x.moveTo(12, 0); x.lineTo(-8, -9); x.lineTo(-4, 0); x.lineTo(-8, 9); x.closePath(); x.fillStyle = COL.ember; x.fill(); x.strokeStyle = COL.ink; x.lineWidth = 2; x.stroke(); x.restore();
        x.font = font(100); const tw = x.measureText('You').width + 12; pill(x, clamp(ex - tw / 2, I.l + 2, w - I.r - tw - 2), ey + (ey > h / 2 ? -34 : 14), tw, 20, COL.ember, COL.ink, 'You'); taken.push([ex - 20, ey - 34, ex + 20, ey + 34]);
      }
    }
    // compass and scale, inside the open part
    compass(x, w - I.r - 28, I.t + 28);
    scale(x, I.l + 16, h - I.b - 18, k, w - I.l - I.r);
    taken.push([w - I.r - 48, I.t + 6, w - I.r - 6, I.t + 50]);
    x.textBaseline = 'middle'; x.textAlign = 'center';
    for (const L of M.placeLabels(labels, w, h, taken)) { const [a, b, c, d] = L.box; x.font = font(L.pri); x.beginPath(); rr(x, a, b, c - a, d - b, (d - b) / 2); x.fillStyle = 'rgba(12,5,8,.84)'; x.fill(); x.strokeStyle = L.pri >= 85 ? 'rgba(255,122,60,.7)' : 'rgba(255,233,207,.16)'; x.lineWidth = 1; x.stroke(); x.fillStyle = L.col || COL.cream; x.fillText(L.text, (a + c) / 2, (b + d) / 2 + 1); }
  }

  function placeShape(x, a, k, X, Y, rect) {
    const g = a.geo; if (!g) return;
    x.setLineDash([]); x.lineWidth = 1;
    if (k < .05) { rect(g.bounds, 'rgba(95,208,200,.10)', 'rgba(95,208,200,.45)'); return; }
    for (const d of g.decks) rect(d, d[4] > -.6 ? COL.deckHi : COL.deck);
    if (k > .12) for (const b of g.blocks) { if ((b[2] - b[0]) * k < .8 && (b[3] - b[1]) * k < .8) continue; rect(b, COL.block[b[4] > 14 ? 2 : b[4] > 4 ? 1 : 0]); }
    rect(g.bounds, null, 'rgba(95,208,200,.5)');
    if (k > .1) for (const [px, pz] of g.pads) { const sx = X(px), sy = Y(pz), r = Math.max(4, 9 * k); x.beginPath(); x.arc(sx, sy, r, 0, 7); x.strokeStyle = 'rgba(255,211,107,.85)'; x.lineWidth = 1.5; x.stroke(); if (r > 6) { x.font = '700 10px "Saira Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,211,107,.9)'; x.fillText('PAD', sx, sy + 1); } pts.push([sx, sy, { x: px, z: pz, y: a.y, layer: a.layer, name: `Landing pad, ${a.name}`, what: 'Pad' }, r]); }
  }
  function conn(x, c, k, X, Y, liftLabels) {
    const ends = [c.a, c.b], col = c.color != null ? '#' + c.color.toString(16).padStart(6, '0') : COL.cream;
    const lay = e => M.layerOf(zone, (e.place && (geo.areas || []).find(a => a.id === e.place)?.y) ?? e.y), vis = ends.map(e => layer === 'all' || lay(e) === layer);
    if (!vis[0] && !vis[1]) return;
    ends.forEach((e, i) => {
      if (!vis[i]) return; const o = ends[1 - i], dir = o.y > e.y + 2 ? 'above' : o.y < e.y - 2 ? 'below' : 'same', px = X(e.x), py = Y(e.z), r = k > .5 ? 8 : 6;
      x.beginPath(); rr(x, px - r, py - r, r * 2, r * 2, 3); x.fillStyle = COL.ink; x.fill(); x.strokeStyle = col; x.lineWidth = 2; x.stroke(); arrow(x, px, py, dir, col, r * .9);
      pts.push([px, py, { x: e.x, y: e.y, z: e.z, layer: lay(e), name: e.label || (c.kind === 'stair' ? 'Stair' : 'Lift'), what: c.kind === 'stair' ? 'Stair' : 'Lift' }, r]);
      if (k > 1.3 && e.label) liftLabels.push([px, py, e.label, col]);
    });
  }
  function spaceScene(x, k, X, Y) {
    const sp = geo.space || {};
    for (const b of sp.bodies || []) { const px = X(b.x), py = Y(b.z), r = Math.max(10, b.r * k); const g = x.createRadialGradient ? x.createRadialGradient(px, py, r * .2, px, py, r) : null; if (g) { g.addColorStop(0, b.color || 'rgba(255,160,102,.35)'); g.addColorStop(1, 'rgba(255,160,102,0)'); x.fillStyle = g; } else x.fillStyle = 'rgba(255,160,102,.2)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,233,207,.25)'; x.lineWidth = 1; x.stroke(); }
    if (sp.belt) { x.strokeStyle = 'rgba(168,152,138,.35)'; x.lineWidth = Math.max(2, sp.belt.w * k); x.beginPath(); x.arc(X(sp.belt.x), Y(sp.belt.z), sp.belt.r * k, 0, 7); x.stroke(); }
    x.lineWidth = 1.2; x.setLineDash([6, 6]);
    x.strokeStyle = 'rgba(95,208,200,.45)'; for (const l of sp.lanes || []) { x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.stroke(); }
    if (fl.enemies) { x.strokeStyle = 'rgba(183,138,255,.5)'; for (const l of sp.patrols || []) { x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath(); x.stroke(); } }
    x.setLineDash([]);
    if (sp.spindle) { const px = X(sp.spindle.x), py = Y(sp.spindle.z); x.strokeStyle = COL.cream; x.lineWidth = 2; x.beginPath(); x.arc(px, py, 6, 0, 7); x.stroke(); x.beginPath(); x.moveTo(px, py - 11); x.lineTo(px, py + 11); x.stroke(); pts.push([px, py, { x: sp.spindle.x, z: sp.spindle.z, y: sp.spindle.y, name: 'The Spindle', what: 'Space elevator', blurb: 'The space elevator. Lifters climb it from the upper air.' }, 6]); }
  }
  function spaceBadge(x, p, px, py, on) { x.fillStyle = on ? COL.ember : BLIP[p.kind] || COL.teal; x.beginPath(); if (p.kind === 'enemy' || p.ship) { x.moveTo(px - 11, py); x.lineTo(px - 4, py - 6); x.lineTo(px + 11, py); x.lineTo(px - 4, py + 6); } else { x.moveTo(px, py - 8); x.lineTo(px + 8, py); x.lineTo(px, py + 8); x.lineTo(px - 8, py); } x.closePath(); x.fill(); x.strokeStyle = COL.ink; x.lineWidth = 2; x.stroke(); }

  addEventListener('resize', onResize); function onResize() { layout(); }
  s.dispose = () => removeEventListener('resize', onResize);
  apply(); layout(false); frame(); draw(); document.fonts?.ready.then(() => s.el.isConnected && draw());
  cv.focus?.({ preventScroll: true });
}

// ------------------------------------------------------------ drawing helpers
const font = pri => pri >= 85 ? '700 14px "Saira Condensed","Arial Narrow",sans-serif' : pri >= 50 ? '600 14px "Saira Condensed","Arial Narrow",sans-serif' : '600 12px "Saira Condensed","Arial Narrow",sans-serif';
function rr(x, a, b, w, h, r) { if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); }
function cut(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); }
function pill(x, a, b, w, h, bg, fg, text) { x.beginPath(); rr(x, a, b, w, h, h / 2); x.fillStyle = bg; x.fill(); x.strokeStyle = 'rgba(22,10,14,.9)'; x.lineWidth = 1.5; x.stroke(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, a + w / 2, b + h / 2 + 1); }
// a small triangle: up for above you, down for below
function arrow(x, px, py, dir, col = '#ffe9cf', r = 5) { if (dir === 'same') { x.fillStyle = col; x.fillRect(px - r * .5, py - 1, r, 2); return; } const s = dir === 'above' ? -1 : 1; x.beginPath(); x.moveTo(px - r * .8, py - s * r * .45); x.lineTo(px + r * .8, py - s * r * .45); x.lineTo(px, py + s * r * .6); x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = '#160a0e'; x.lineWidth = 1; x.stroke(); }
function door(x, px, py) { x.fillStyle = '#160a0e'; x.fillRect(px - 4, py - 5, 8, 10); x.strokeStyle = '#ffd36b'; x.lineWidth = 1.5; x.strokeRect(px - 4, py - 5, 8, 10); x.fillStyle = '#ffd36b'; x.fillRect(px + 1, py - .5, 1.5, 1.5); }
function grid(x, w, h, k, X, Y) {
  let step = 80; while (step * k < 36) step *= 2; const gap = step * k; x.lineWidth = 1;
  for (const [vert, from, span] of [[true, X(0), w], [false, Y(0), h]]) for (let v = ((from % gap) + gap) % gap, i = 0; v < span; v += gap, i++) { x.strokeStyle = 'rgba(95,208,200,.05)'; x.beginPath(); if (vert) { x.moveTo(v, 0); x.lineTo(v, h); } else { x.moveTo(0, v); x.lineTo(w, v); } x.stroke(); }
}
function compass(x, cx, cy) {
  x.beginPath(); x.arc(cx, cy, 18, 0, 7); x.fillStyle = 'rgba(12,5,8,.8)'; x.fill(); x.strokeStyle = 'rgba(255,233,207,.35)'; x.lineWidth = 1; x.stroke();
  x.fillStyle = '#ff7a3c'; x.beginPath(); x.moveTo(cx, cy - 15); x.lineTo(cx + 4, cy - 4); x.lineTo(cx - 4, cy - 4); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,233,207,.4)'; x.beginPath(); x.moveTo(cx, cy + 15); x.lineTo(cx + 4, cy + 4); x.lineTo(cx - 4, cy + 4); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,233,207,.95)'; x.font = '700 11px "Saira Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', cx, cy + 1);
}
function scale(x, sx, gy, k, room) {
  const SC = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000], mx = Math.min(140, room * .3); let len = SC[0]; for (const s of SC) if (s * k <= mx) len = s;
  const sw = len * k; x.fillStyle = 'rgba(12,5,8,.7)'; x.fillRect(sx - 6, gy - 12, sw + 58, 22);
  x.strokeStyle = 'rgba(255,233,207,.75)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx, gy); x.lineTo(sx + sw, gy); x.moveTo(sx, gy - 4); x.lineTo(sx, gy + 4); x.moveTo(sx + sw, gy - 4); x.lineTo(sx + sw, gy + 4); x.stroke();
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = '600 12px "Saira Condensed",sans-serif'; x.fillStyle = 'rgba(255,233,207,.8)'; x.fillText(len >= 1000 ? len / 1000 + ' km' : len + ' m', sx + sw + 8, gy + 1);
}
