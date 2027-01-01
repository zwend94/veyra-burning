// The hangar: owned ships and their numbers, which one waits on the pad, paint, modules and the shipyard.
// Reached from a terminal beside the first pad of every district and station, or from Odessa and Cassius.
import { THREE, G, V3, Kit, mats, clamp } from './core.js';
import { zoneRoot, addProvider, groundAt, solid } from './world.js';
import { VEH, PAINT, buildShip, carSpec } from './ships.js';
import { P, makeVehicle, removeVehicle, myShip, setShip } from './player.js';
import { PALETTE, PATTERNS, SLOTS, MODS, STOCK, PAINT_PRICE, HULL_YARD, YARDS, RARITY, CLASS_NAME, hullClass, fitsHull, modRarity, fitOf, look, spec, rating, yardTypes, shipOffer, buyHull } from './fleet.js';
import { stat, vendorMul, holdSize, HOLD, unmet } from './rpg.js';
import { unlock } from './journal.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { orbitFor, surfaceFor, allPlanets } from './universe.js';
import { ownedShips, ownsShip, vehicleRoster } from './vehicle-state.js';
import { groundFor } from './ground.js';
import * as Cars from './garage.js';
import { padScreen } from './world-screens.js';
import { squadronPage } from './fleet-yard.js';
import { commissionedFighter, keepPilotFighter, tierLabel, vesselName } from './capital-command.js';
import { $, button, openSheet } from './sheet.js';
import { CAPITAL_HULLS } from './capital-catalog.js';
import { CAPITAL_BERTH, CAPITAL_AVAILABLE, capitalOffer, capitalYard, capitalDeploymentOffer, activeCapital, capitalStoredLocation, capitalOrbitName } from './capital-state.js';

const TIER_NAMES = ['', 'I · Patrol', 'II · Professional', 'III · Elite', 'IV · Prototype'];
const hex = n => '#' + n.toString(16).padStart(6, '0');
const TABS = { fleet: 'Fleet', paint: 'Paint', mods: 'Modules', yard: 'Shipyard', squadron: 'Squadron', garage: 'Garage' };
const ROWS = [['speed', 'Top speed', ' m/s'], ['boost', 'Boost', ' m/s'], ['boostTime', 'Boost endurance', ' s'], ['accel', 'Pickup', ''], ['turn', 'Turn', ''], ['hull', 'Hull', ''], ['shield', 'Shield', ''], ['dps', 'Guns', '/s'], ['range', 'Gun reach', ' m'], ['missiles', 'Missiles', ''], ['hold', 'Cargo hold', '']];
// What fittings can move beyond the headline bars: listed once a fitting changes them. A final 1 means lower is better.
const FINE = [['recharge', 'Boost refill', ' s', 1], ['roll', 'Roll wait', ' s', 1], ['shotHeat', 'Heat per shot', '%', 1], ['cooling', 'Gun cooling', '%'], ['regen', 'Shield refill', '%/s'], ['delay', 'Shield wait', ' s', 1],
  ['shieldHit', 'Damage to shield', '%', 1], ['hullHit', 'Damage to hull', '%', 1], ['ram', 'Collision damage', '%', 1], ['mend', 'Field repair', '/s'], ['patch', 'Repairs up to', '%'], ['sensor', 'Target reach', ' m'], ['lockRange', 'Lock reach', ' m'],
  ['lockTime', 'Lock time', ' s', 1], ['lockArc', 'Lock arc', '°'], ['warhead', 'Missile damage', '%'], ['reload', 'Missile reload', ' s', 1], ['spool', 'Skip spool', ' s', 1], ['exit', 'Skip exit speed', ' m/s'], ['surge', 'Shield on skip exit', '%'], ['vent', 'Skip vents heat', '']];
const ROLE = ['Primary', 'Secondary', 'Accent'];
const yard = () => yardTypes(VEH);
const shipPrice = k => Math.ceil(VEH[k].price * vendorMul('cassius')), modPrice = id => Math.ceil(MODS[id].price * vendorMul('odessa')), paintPrice = () => Math.ceil(PAINT_PRICE * vendorMul('odessa'));
// rating() includes the hull/fitting's stock hold; the live inventory adds
// the player's equipment and skill modifier. Keep hypothetical ship comparisons
// consistent with that same live adjustment, without changing the active hold.
const numbers = (k, c) => {
  const r = rating(spec(VEH[k], c), G.upgrades, stat);
  return { ...r, hold: r.hold + (holdSize() - HOLD) };
};
const flightAccess = d => d.space
  ? 'Surface and orbital pilot controls • no walkable cabin or passenger service.'
  : 'City-atmosphere pilot controls only • no orbital travel or passenger service.';
const cityStock = d => `Stock: top ${d.max} m/s, boost ${d.boost} m/s • hull ${d.hull}, shield ${d.shield} • boost tank ${d.boostTime ?? 6.5} s`;
const groundStock = d => `Stock: top ${d.max} m/s, boost ${d.boost} m/s • hull ${d.hull ?? 60}, shield 0 • boost tank ${d.boostTime} s`;
const owns = k => ownsShip(G, k);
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
  if (o) keepPilotFighter(G, G.ship, o.hull / o.hullMax);
  G.ship = k; const c = fitOf(G, k); if (!c.colors && !c.pattern) G.paint = c.preset;
  const pl = here(), p = pl?.pads?.[0];
  if (p) { if (o) removeVehicle(o); makeVehicle(k, pl.zone, V3(p.x, p.y + VEH[k].rest, p.z), pl.cap ? Math.PI : -Math.PI / 2, true); } else setShip(k);
  const n = myShip(), assignment = commissionedFighter(G, k);
  if (n) n.hull *= assignment?.fighter.hp ?? c.wear ?? 1;
  if (!assignment) delete c.wear;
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
const where = {};
function terminals() {
  const boxes = new Map();
  for (const pl of G.places) {
    const p = pl.pads?.[0], s = pl.spots?.spawn; if (!p || pl.noHangar || pl.cap?.faction === 'dominion') continue;
    const dx = s ? s.x - p.x : 0, dz = s ? s.z - p.z : 1, L = Math.hypot(dx, dz) || 1, was = G.zone; G.zone = pl.zone;
    const terrain = surfaceFor(pl.zone)?.terrain;
    let spot = null;
    for (const d of [clamp(L * .6, 9, 12), 13, 9, L - 3]) {
      if (d < 8) continue; const x = p.x + dx / L * d, z = p.z + dz / L * d;
      const ground = Math.max(groundAt(x, p.y + 2, z), terrain?.(x, z) ?? -Infinity);
      if (Math.abs(ground - p.y) < .3 && !solid(x, p.y + 1, z, .8, .8).some(k => !k.foot)) { spot = { x, z }; break; }
    }
    G.zone = was;
    const k = new Kit(), yaw = Math.atan2(dx, dz), zn = pl.zone;
    if (spot) {
      const { x, z } = spot, y = p.y, o = { ry: yaw, flat: true };
      k.box(x, y + .09, z, 1.0, .18, .7, 0x2e303a, o); k.box(x, y + .7, z, .32, 1.1, .3, 0x7d8590, o);
      // Retain the original terminal, collision and packed surface; its front glass gets an informational overlay only.
      k.box(x + Math.sin(yaw) * .1, y + 1.3, z + Math.cos(yaw) * .1, .92, .56, .1, 0x24262e, o);
      k.box(x + Math.sin(yaw) * .16, y + 1.3, z + Math.cos(yaw) * .16, .78, .42, .02, 0xffa53d, { ry: yaw, glow: 2 });
      k.box(x, y + 1.7, z, .5, .06, .06, 0x2f8f8a, { ry: yaw, glow: 3 });
      padScreen(pl, V3(x + Math.sin(yaw) * .18, y + 1.3, z + Math.cos(yaw) * .18), yaw);
      // the back people walk up behind: a riveted plate, four cooling slats and the conduit to the pad
      { const sn = Math.sin(yaw), cs = Math.cos(yaw), at = (u, h, q, w, hh, d, c, e = {}) => k.box(x + sn * q + cs * u, y + h, z + cs * q - sn * u, w, hh, d, c, { ...o, ...e }); at(0, 1.3, .04, .84, .48, .03, 0x59636e); for (let i = 0; i < 4; i++) at(-.16, 1.16 + i * .09, .02, .42, .035, .03, 0x15171c); at(.26, 1.3, .02, .18, .3, .03, 0xc9973f); at(.26, 1.3, 0, .1, .04, .03, 0x15171c); at(0, .62, -.19, .09, 1, .07, 0x3a4450); }
      if (!boxes.has(zn)) boxes.set(zn, []);
      boxes.get(zn).push({ x0: x - .5, x1: x + .5, y0: y, y1: y + 1.6, z0: z - .5, z1: z + .5 });
      const lit = new THREE.Mesh(k.litGeo(), mats.lit), glow = new THREE.Mesh(k.glowGeo(), mats.glow); lit.receiveShadow = true; pl.group?.userData.far?.push(lit, glow);
      if (pl.cap?.fore) for (const m of [lit, glow]) { m.position.copy(pl.cap.pos).negate(); pl.cap.fore.add(m); } else zoneRoot(zn).add(lit, glow);   // a station's kiosk goes where its hull goes
    }
    const pos = spot ? V3(spot.x, p.y + .5, spot.z) : s ? V3(s.x, s.y + .5, s.z) : V3(p.x, p.y + .5, p.z);
    // only on foot: flying past a pad should still offer a landing
    where[pl.id] = pos;
    G.handles.push({ get zone() { return G.mode === 'foot' ? zn : ''; }, pos, r: 2.6, label: 'Open the hangar', f: () => openHangar(), remove() { } });
  }
  for (const [zn, B] of boxes) addProvider(zn, (x, z, r, out) => { for (const b of B) if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r) out.push(b); });
}
export function initHangar() {
  G.api.hangar = tab => setTimeout(() => openHangar(tab), 40);   // after the dialogue that asked has closed
  G.api.terminalAt = id => where[id] || null;
  G.api.presetPaint = n => { const c = fitOf(G, G.ship); c.preset = n; c.colors = null; c.pattern = 0; };
  terminals();
}

// ---------------------------------------------------------------- screen
const SCALE = (() => { const m = {}; for (const k of ['kestrel', ...yard()]) { const r = numbers(k, null); for (const [key] of ROWS) m[key] = Math.max(m[key] || 0, r[key] * 1.6); } return m; });

export function openHangar(tab = 'fleet') {
  if (G.mode !== 'foot') return;
  const pv = { r: null }, sh = openSheet({ title: 'Hangar', tabs: TABS, tab: TABS[tab] ? tab : 'fleet', show: t => show(t), onClose: () => { pv.r?.dispose(); G.hangarSeen = (G.hangarSeen || 0) + 1; G.api.save(); } }); if (!sh) return;
  fitOf(G, G.ship); const scale = SCALE(), pl = here(), { box, sub, find } = sh;
  const view = { get tab() { return sh.tab; }, sel: tab === 'yard' ? (yard().find(k => !owns(k) && shipOffer(G, VEH, k, pl, shipPrice).listed) || G.ship) : G.ship, draft: null };
  const main = $('div', 'main', box), side = $('div', 'side', main), body = $('div', 'body', main);
  const canvas = $('canvas', 'view', side); canvas.setAttribute('aria-hidden', 'true'); const stats = $('div', '', side);
  pv.r = preview(canvas); if (!pv.r) canvas.remove();
  const cfg = () => owns(view.sel) ? fitOf(G, view.sel) : null;
  // the paint being tried: a copy of the fitting until applied
  const draft = () => { const c = cfg(); if (!c) return null; if (!view.draft || view.draft.k !== view.sel) view.draft = { k: view.sel, preset: c.preset, pattern: c.pattern, colors: c.colors && [...c.colors] }; return view.draft; };
  const same = (d, c) => d.preset === c.preset && d.pattern === c.pattern && JSON.stringify(d.colors) === JSON.stringify(c.colors);

  function side_() {
    const k = view.sel, c = cfg(), d = view.tab === 'paint' ? draft() : null;
    pv.r?.show(k, d ? look({ ...d, mods: c.mods }) : c ? look(view.try || c) : { paint: 0 });
    stats.textContent = ''; const r = numbers(k, view.try || c), base = view.try ? numbers(k, c) : null;
    $('h3', '', stats, `${VEH[k].name}${k === G.ship ? ' (on the pad)' : owns(k) ? '' : ' (for sale)'}`);
    $('p', 'note', stats, VEH[k].desc);
    $('p', 'note', stats, flightAccess(VEH[k]));
    $('p', 'note', stats, 'Flight speeds are nominal; altitude and orbit change the actual speed. Cargo includes your current RPG hold bonuses.');
    for (const [key, name, unit] of ROWS) {
      const row = $('div', 'bar', stats); $('span', '', row, name);
      $('i', 'fill', $('span', 'trk', row)).style.transform = `scaleX(${clamp(r[key] / (scale[key] || 1), 0, 1)})`;
      const val = $('span', 'val', row, `${r[key]}${unit}`); row.title = name;
      if (base && base[key] !== r[key]) val.className = 'val ' + (r[key] > base[key] ? 'up' : 'down');
    }
    const plain = numbers(k, null);
    for (const [key, name, unit, low] of FINE) {
      if (r[key] === plain[key] && !(base && base[key] !== r[key])) continue;
      const tone = base && base[key] !== r[key] ? ((r[key] > base[key]) !== !!low ? ' up' : ' down') : '';
      $('p', 'note' + tone, stats, `${name}: ${r[key]}${unit}`);
    }
    if (c) $('p', 'note', stats, `Fitted: ${Object.keys(SLOTS).map(s => MODS[c.mods[s]].name).join(', ')}`);
  }
  // what fitting module id would change, as text
  const delta = (k, id) => {
    const c = fitOf(G, k), now = numbers(k, c), then = numbers(k, { ...c, mods: { ...c.mods, [MODS[id].slot]: id } });
    return [...ROWS, ...FINE].filter(([key]) => then[key] !== now[key]).map(([key, name]) => `${name} ${now[key]} to ${then[key]}`).join(', ');
  };

  const onDeck = (ref, f) => ref === activeCapital(G) && pl?.id === CAPITAL_BERTH && (!f.out || f.pilot) && f.craft !== G.ship;
  function fleet() {
    $('h3', '', body, 'Your ships');
    const list = $('div', 'list', body);
    for (const k of ownedShips(G)) {
      if (!VEH[k]) continue; const r = numbers(k, fitOf(G, k)), card = $('div', 'card' + (k === view.sel ? ' on' : ''), list);
      const assignment = commissionedFighter(G, k);
      const b = $('b', '', card); $('span', '', b, VEH[k].name); $('span', '', b, k === G.ship ? 'On the pad' : assignment ? vesselName(G, assignment.ref) : 'Unassigned');
      $('small', '', card, `${r.speed} m/s, hull ${r.hull}, shield ${r.shield}, hold ${r.hold}`);
      const acts = $('div', 'sw', card);
      button(acts, 'Look', 'btn small', 'look-' + k, () => { view.sel = k; draw(); });
      const go = button(acts, k === G.ship ? 'Active' : 'Fly this one', 'btn small', 'fly-' + k, () => { if (go.disabled) return; activate(k); view.sel = k; draw(); });
      go.disabled = k === G.ship || (!VEH[k].space && orbitFor(G.zone)) || !!(assignment && !onDeck(assignment.ref, assignment.fighter));
      if (assignment && go.disabled && k !== G.ship) go.title = 'Assigned to a hangar. Visit its flight deck or decommission it in Squadron.';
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
    const kind = hullClass(view.sel), pick = $('div', 'sw', body);
    for (const [slot, title] of [['', 'All'], ...Object.entries(SLOTS)]) button(pick, title, 'btn seg', 'slot-' + (slot || 'all'), () => { view.slot = slot; draw(); }).setAttribute('aria-pressed', (view.slot || '') === slot);
    for (const [slot, title] of Object.entries(SLOTS)) {
      if (view.slot && view.slot !== slot) continue;
      $('h3', '', body, title); const list = $('div', 'list', body);
      for (const id of Object.keys(MODS).filter(id => MODS[id].slot === slot)) {
        const m = MODS[id], on = c.mods[slot] === id, have = !m.price || G.mods.includes(id), price = modPrice(id), card = $('div', 'card' + (on ? ' on' : ''), list);
        const b = $('b', '', card); $('span', '', b, m.name); $('span', '', b, on ? 'Fitted' : have ? 'Owned' : m.earned ? 'Dispatch reward' : `${price} cr`);
        const fits = fitsHull(m, view.sel), lock = have ? null : unmet(m.req);
        if (m.price) $('small', '', card, RARITY[modRarity(m)] + (m.maker ? ' · ' + YARDS[m.maker] : '') + (m.fits ? ' · ' + m.fits.map(c => CLASS_NAME[c]).join(', ') + ' only' : ''));
        $('p', '', card, m.desc); const dl = !on && delta(view.sel, id); if (dl) $('small', 'delta', card, dl);
        const act = button(card, on ? 'Fitted' : have ? 'Fit' : 'Buy and fit', 'btn small', 'mod-' + id, () => {
          if (act.disabled) return; if (!have) { if (!spend(price)) return; G.mods.push(id); } else audio.sfx('ui');
          c.mods[slot] = id; if (view.sel === G.ship) refit(); G.api.save(); draw();
        });
        act.disabled = on || !fits || (!have && (!!m.earned || !!lock || G.credits < price));
        if (!fits) $('small', '', card, `Does not mount on ${CLASS_NAME[kind]}.`); else if (lock) $('small', '', card, lock);
        if (!have && m.earned) $('small', '', card, m.earned);
        act.onfocus = act.onpointerenter = () => { view.try = { ...c, mods: { ...c.mods, [slot]: id } }; side_(); }; act.onblur = act.onpointerleave = () => { view.try = null; side_(); };
      }
    }
  }
  function shipyard() {
    $('h3', '', body, 'Shipyard'); $('p', 'note', body, 'New hulls come with stock fittings and a factory scheme. Ships bought here wait in storage until you fly them.');
    const list = $('div', 'list', body);
    for (const k of yard()) {
      const offer = shipOffer(G, VEH, k, pl, shipPrice); if (!offer.listed) continue;
      const own = offer.own, price = offer.price, card = $('div', 'card' + (k === view.sel ? ' on' : ''), list), r = numbers(k, null);
      const b = $('b', '', card); $('span', '', b, VEH[k].name); $('span', '', b, own ? 'Owned' : Number.isFinite(price) ? `${price} cr` : 'Price unavailable');
      if (HULL_YARD[k]) $('small', '', card, `Built by ${YARDS[HULL_YARD[k]]} • mounts ${CLASS_NAME[hullClass(k)].replace(/s$/, '')} fittings`);
      if(VEH[k].tier)$('small','',card,'Tier '+TIER_NAMES[VEH[k].tier]+' · '+VEH[k].kind);
      $('p', '', card, VEH[k].desc); $('small', '', card, flightAccess(VEH[k])); if (!offer.ok && !own) $('small', '', card, offer.why); $('small', '', card, `${r.speed} m/s, hull ${r.hull}, shield ${r.shield}, missiles ${r.missiles}, hold ${r.hold}`);
      const acts = $('div', 'sw', card);
      button(acts, 'Look', 'btn small', 'look-' + k, () => { view.sel = k; draw(); });
      const buy = button(acts, own ? 'Owned' : 'Buy', 'btn small', 'buy-' + k, () => {
        if (buy.disabled) return;
        const result = buyHull(G, VEH, k, pl, shipPrice);
        if (!result.ok) { audio.sfx('deny'); draw(); return; }
        audio.sfx('buy'); unlock(k); view.sel = k; G.api.save(); ui.toast(`${VEH[k].name} bought. Fly it from the Fleet page.`, 'good'); draw();
      });
      buy.disabled = !offer.ok;
    }
    if (capitalYard(pl) && !G.prologueActive) {
      $('h3','',body,'Capital vessels');
      $('p','note',body,'The capital vessel remains in your private orbital berth. Find it on the chart; approach and dock normally in your current spacecraft.');
      for (const id of CAPITAL_AVAILABLE) {
        const d=CAPITAL_HULLS[id], offer=capitalOffer(G,id,pl), card=$('div','card',body), title=$('b','',card);
        $('span','',title,d.name+' • '+tierLabel(d.tier));$('span','',title,offer.owned?'Owned':offer.price.toLocaleString()+' cr');
        $('p','',card,d.role);$('small','',card,d.deck+' • private orbital berth');
        $('small','',card,'Flown from her own bridge. Modules, fighters, escorts and repairs are on the Squadron page.');
        if(!offer.ok&&!offer.owned)$('small','',card,offer.why);
        if(offer.owned){const status=capitalDeploymentOffer(G,id,pl);$('small','',card,id===activeCapital(G)?'Deployed':('Stored in '+capitalOrbitName(capitalStoredLocation(G,id))));if(status.ok)button(card,'Deploy stored hull','btn small','deploy-capital-'+id,()=>{if(G.api.deployCapital?.(id,pl)){audio.sfx('dock');G.api.save();ui.toast(d.name+' is deployed.','good');}else{audio.sfx('deny');ui.toast('The private orbital berth is not available.','info');}draw();});else if(id!==activeCapital(G))$('small','note',card,status.why);}
        const b=button(card,offer.owned?'Owned':`Purchase ${tierLabel(d.tier).toLowerCase()}`,'btn small','buy-capital-'+id,()=>{
          if(b.disabled)return;
          const result=G.api.buyCapital?.(id,pl);
          if(!result?.ok){audio.sfx('deny');ui.toast(result?.why||'Capital berth unavailable.','info');draw();return;}
          audio.sfx('buy');G.api.save();ui.toast(d.name+' purchased. Its berth is on your orbital chart.','good');draw();
        });
        b.disabled=!offer.ok;
      }
    }
  }
  // The live squadron is written down before anything changes and read again afterwards.
  function squadron() {
    G.armada?.keep();
    squadronPage(body, view, pl, (r, refresh) => {
      if (r) {
        audio.sfx(r.ok ? 'buy' : 'deny');
        if (r.ok) {
          if (refresh === 'wings') G.armada?.syncWings();
          else if (refresh !== 'flagship') G.armada?.reread();
          G.api.save();
        } else if (r.why) ui.toast(r.why, 'info');
      }
      draw();
    }, { can: onDeck, activate: k => { activate(k); view.sel = k; },
      // Release the real hangar sheet and its control freeze before changing a native berth.
      board: ref => { sh.close(); return G.api.boardStrategicCapital?.(ref, pl); } });
  }
  function garage() {
    const g = Cars.garage(), v = Cars.waiting(), done = (ok, words) => { audio.sfx(ok ? 'buy' : 'deny'); if (ok) { G.api.save(); if (words) ui.toast(words, 'good'); } draw(); };
    $('h3', '', body, `Garage: ${g.cars.length} of ${g.bays} bays`);
    $('p', 'note', body, 'Hijack a car, set it down near any hangar, and give it new plates. A kept car is yours: call it from here, or with the call key when your ship is already beside you.');
    if (v) {
      const name = Cars.carName({ m: v.car.model }), card = $('div', 'card on', body), b = $('b', '', card); $('span', '', b, `${name} outside`); $('span', '', b, 'Stolen');
      const why = Cars.full() ? 'No bay free.' : G.heat >= 1 ? 'Not while a patrol is looking for it.' : ''; $('small', '', card, why || 'New plates, new papers, a new and blameless past.');
      button(card, `Keep it (${Cars.PLATES} cr)`, 'btn small', 'keep', () => done(Cars.keepCar(v), `The ${name.toLowerCase()} is yours`)).disabled = !!why || G.credits < Cars.PLATES;
    }
    if(here()?.id==='zenith'){
      $('h3','',body,'Horizon Motor Gallery • new vehicles');$('p','note',body,'Purchased vehicles are delivered to your shared city garage. They cannot be called into orbital vacuum.');
      for(let model=0;model<Cars.MODELS;model++){
        const price=Cars.carBuyPrice(model),card=$('div','card',body);
        $('b','',card,Cars.carName({m:model})+' • '+price+' cr');const d=carSpec(model);if(d.tier)$('small','',card,'Tier '+TIER_NAMES[d.tier]+' · '+d.kind+' · '+d.desc);
        $('small','',card,cityStock(d));
        $('small','',card,'City only • shared garage, recall and repaint • no passenger transport.');
        button(card,'Purchase for city garage','btn small','buy-car-'+model,()=>done(Cars.buyCar(model,0x792ce8),'Vehicle delivered to city garage')).disabled=Cars.full()||G.credits<price||G.heat>=1;
      }
    }
    if (!g.cars.length) $('p', 'note', body, 'Nothing kept yet.');
    g.cars.forEach((car, i) => {
      const o = Cars.outside(car), card = $('div', 'card', body), b = $('b', '', card), near = o && o.pos.distanceTo(P.pos) < 45; $('span', '', b, Cars.carName(car)); $('span', '', b, o ? near ? 'Outside' : 'Left in the city' : 'In its bay');
      $('small', '', card, cityStock(carSpec(car.m)));
      const acts = $('div', 'sw', card);
      button(acts, 'Bring it here', 'btn small', 'car-' + i, () => { sh.close(); setTimeout(() => { if (!Cars.callCar(car)) audio.sfx('deny'); }, 60); }).disabled = near || G.zone !== 'city';
      button(acts, `Sell (${Cars.salePrice(car)} cr)`, 'btn small', 'sell-' + i, () => done(Cars.sellCar(car), 'Sold. Nobody asked where it came from.'));
      const sw = $('div', 'sw', card); $('small', '', card, `Respray ${Cars.RESPRAY} cr`);
      for (const [name, n] of PALETTE) { const c = button(sw, null, 'btn chip', `r${i}-${n}`, () => done(Cars.respray(car, n))); c.style.background = hex(n); c.title = name; c.setAttribute('aria-label', name); c.setAttribute('aria-pressed', car.c === n); c.disabled = G.credits < Cars.RESPRAY; }
    });
    // The same ownership view includes surface-bound vehicles, but they do
    // not consume aircar bays or use the ship/aircar call and sale buttons.
    const ground = vehicleRoster(G).filter(v => v.kind === 'ground');
    if (ground.length) {
      $('h3', '', body, 'Owned ground vehicles');
      for (const v of ground) {
        const surface = [...allPlanets()].find(p => p.id === v.planet);
        const def = groundFor(surface?.zone || v.planet, v.type)?.spec, name = def?.name || v.type;
        const card = $('div', 'card', body), b = $('b', '', card);
        $('span', '', b, name); $('span', '', b, surface?.name || v.planet);
        $('small', '', card, v.park ? 'Last parked location saved on this world.' : 'Available at its local recovery bay.');
        if (def) $('small', '', card, groundStock(def));
        $('small', '', card, 'Surface transport only • recover on its home world.');
      }
    }
    if (g.bays < Cars.BAYS[1]) button($('div', 'sw', body), `Rent another bay (${Cars.bayPrice()} cr)`, 'btn', 'bay', () => done(Cars.addBay())).disabled = G.credits < Cars.bayPrice();
  }
  const draw = () => sh.redraw(body, () => {
    sub.textContent = `${pl ? pl.name + '. ' : ''}${G.credits} cr`;
    view.try = null;
    ({ fleet, paint, mods, yard: shipyard, squadron, garage })[view.tab]();
    side_();
  });
  const show = t => { if (t !== 'yard' && !owns(view.sel)) view.sel = G.ship; body.scrollTop = 0; draw(); };
  sh.start();
}
