// What the captain sees of a fight: a strip under the helm readout with the ship's own state, the marked
// target and the guns, and labels over the ships outside in every view. Flying a fighter you get the
// labels and one line about the flagship. It shows and presses; every decision is in fleet-command.js.
import { G, V3 } from './core.js';
import { hostile } from './combat.js';
import { helmDistance as km } from './capital-helm-ui.js';
import { COMMAND_TIERS, tierLabel } from './capital-command.js';

const RANK = Object.values(COMMAND_TIERS).map(t => t.label), YOU = { faction: 'player', kind: 'ship' }, SIDES = ['Bow', 'Stern', 'Port', 'Stbd'], MOST = 16;
const bore = V3();
// Bore lies beyond the bow, rather than inside a long dreadnought's hull.
export const helmBorePoint = (flag, out = V3()) =>
  out.set(0, 0, -Math.max(700, (flag.shape?.half.z || 0) + 120)).applyQuaternion(flag.q).add(flag.at);

function marker(el, point) {
  el.hidden = !point;
  if (!point) return;
  el.classList.toggle('offscreen', !point.on);
  el.style.transform = `translate(${Math.round(point.x)}px, ${Math.round(point.y)}px)`;
  if (!point.on) el.style.setProperty('--edge-angle', `${point.angle || 0}rad`);
}

export const className = v => RANK[v.rank - 1] || tierLabel('corvette');

export function createFleetPanel({ fleet, helm, project, touch = () => false, fieldOrders = () => false, onMenu = () => {} }) {
  let root = null, el = null, tags = [], line = null, beat = 0, covers = [], marked = null;
  const make = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; parent.appendChild(e); return e; };
  const set = (e, text) => { if (e._t !== text) e.textContent = e._t = text; };
  const bar = (e, share) => { const w = Math.round(Math.max(0, Math.min(1, share)) * 100); if (e._w !== w) { e._w = w; e.style.width = w + '%'; e.parentNode.classList.toggle('low', w < 30); } };
  const gauge = (parent, label) => { const g = make('div', 'fleet-bar', parent); make('span', '', g, label); return make('i', '', make('b', '', g)); };
  function build() {
    root = make('section', 'plate fleet-panel', document.body); root.setAttribute('aria-label', 'Battle');
    const goal = make('p', 'fleet-goal', root), ship = make('div', 'fleet-ship', root), sides = SIDES.map(s => gauge(ship, s)), hull = gauge(ship, 'Hull');
    const state = make('p', 'fleet-state', root), foe = make('div', 'fleet-foe', root), name = make('p', 'fleet-name', foe), shield = gauge(foe, 'Shield'), body = gauge(foe, 'Hull'), keys = make('div', 'helm-keys', root);
    const button = (label, key, f) => { const b = make('button', 'btn small', keys); b.type = 'button'; if (!touch()) make('kbd', '', b, key); const t = make('span', '', b, label); b.addEventListener('click', e => { e.preventDefault(); b.blur(); f(); }); b.label = t; return b; };
    const primary = button('Primary', 'Click', () => fleet.primary());
    const secondary = button('Fire secondary', 'Right click', fleet.fireSecondary);
    const select = button('Missiles', 'Q', fleet.cycleSecondary);
    const fire = button('Broadside', '2', () => fleet.broadside()), mark = button('Target', 'R', () => fleet.cycle()), wings = button('Fighters', 'G', scramble), menu = button('Fleet', '9', onMenu), take = button('Board', 'B', prize);
    const lock = make('small', 'fleet-lock', foe);
    const reticle = make('div', 'helm-reticle', document.body);
    reticle.setAttribute('aria-hidden', 'true'); reticle.hidden = true;
    make('i', 'horizontal', reticle); make('i', 'vertical', reticle); make('i', 'edge-arrow', reticle);
    const target = make('div', 'helm-target', document.body);
    target.setAttribute('aria-hidden', 'true'); target.hidden = true;
    make('i', 'edge-arrow', target);
    el = { goal, ship, sides, hull, state, foe, name, shield, body, lock, reticle, target, primary, secondary, select, fire, mark, wings, menu, take };
    const layer = make('div', 'fleet-tags', document.body); layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < MOST; i++) { const t = make('div', 'fleet-tag', layer); t.name = make('span', '', t); t.info = make('small', '', t); t.hidden = true; tags.push(t); }
    line = make('p', 'fleet-line', document.body); line.hidden = true;
  }
  function scramble() { const r = fleet.report(); if (r.wings.all) fleet.setWing(r.wings.up ? 'recall' : 'attack'); }
  function prize() { if (fleet.boardable()) fleet.board(); else if (fleet.wreck()) fleet.salvage(); }
  // The same controls on keys while somebody is at the wheel.
  function keys(hit) {
    if (hit('fire')) fleet.primary();
    if (hit('w1')) fleet.primary();
    if (hit('w2')) fleet.broadside();
    if (hit('target')) fleet.cycle();
    if (hit('cycleOrdnance')) fleet.cycleSecondary();
    if (hit('secondaryFire')) fleet.fireSecondary();
    if (hit('charge')) scramble();
    if (hit('quick')) prize();
  }
  function weapon(button, name, status, hot) {
    button.hidden = !status?.fitted;
    button.disabled = !hot;
    const ready = status?.bearing && status.range && status.ready >= 1;
    set(button.label, !status?.bearing ? name + ': turn to bear' : !status.range ? name + ': out of range'
      : ready ? name + ': ready' : name + ': ' + Math.round(status.ready * 100) + '%');
    button.classList.toggle('on', Boolean(ready));
  }
  function label(steering, show) {
    let n = 0; const from = steering && fleet.flag ? fleet.flag.at : G.cam.position;
    if (steering && beat <= 0) covers = [...document.querySelectorAll('.helm-panel, .fleet-panel')].filter(e => !e.hidden).map(e => e.getBoundingClientRect()); else if (!steering) covers = [];
    if (show) for (const v of fleet.battle.vessels.concat(fleet.battle.forts.filter(f => f.angry || f === fleet.mark))) {
      if (n >= MOST || v === fleet.flag && steering || !v.alive) continue;
      const q = project(v.at.clone().setY(v.at.y + v.shape.half.y + 14)), t = tags[n]; if (!q.on) continue; n++;
      // Ships close together on the screen have their names stacked.
      for (let i = 0; i < n - 1; i++) if (Math.abs(tags[i].x - q.x) < 104 && Math.abs(tags[i].y - q.y) < 34) { q.y = tags[i].y - 36; i = -1; }
      if (covers.some(r => q.x > r.left - 50 && q.x < r.right + 50 && q.y > r.top && q.y - 34 < r.bottom)) { n--; continue; }   // not through the panels
      t.x = q.x; t.y = q.y;
      const foe = v.angry || hostile(v, YOU), kind = v === fleet.mark ? 'mark' : v.faction === 'player' ? 'ally' : foe ? 'enemy' : 'other';
      if (t._k !== kind) { t._k = kind; t.className = 'fleet-tag ' + kind; }
      set(t.name, v.name); set(t.info, `${className(v)} · ${km(v.at.distanceTo(from))}${v.hullShare < .995 ? ` · ${Math.round(v.hullShare * 100)}%` : ''}${v.struck ? ' · struck' : v.disabled ? ' · disabled' : ''}`);
      t.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y)}px) translate(-50%,-100%)`; t.hidden = false;
    }
    for (; n < MOST; n++) tags[n].hidden = true;
  }
  function paint(on) {
    const steering = on && helm.active, flying = on && G.mode === 'fly', flag = fleet.flag;
    document.body.classList.toggle('has-fleet', !!(on && (flying && fieldOrders() || flag && (flying || helm.active || document.body.classList.contains('aboard')))));
    if (!root) { if (!steering && !flying) return; build(); }
    label(steering, steering || (flying && fleet.battle.vessels.length > 0));
    const show = steering && !!flag; if (root.hidden === show) root.hidden = !show;
    // The same world-space bore and selected system are projected in every
    // camera. A clamped edge arrow indicates aim outside this camera instead
    // of masquerading as a hit at screen centre. None of this drives firing.
    const aim = show ? project(helmBorePoint(flag, bore)) : null;
    marker(el.reticle, aim);
    marker(el.target, show && marked?.alive ? project(marked.pos) : null);
    if ((beat -= G.dt || .016) > 0 && show) return; beat = .1;
    const r = show || flying ? fleet.report() : null, o = r?.objective;
    const brief = flying && flag && (r.hot || o); line.hidden = !brief;
    if (brief) set(line, `${flag.name}: hull ${Math.round((flag.hullShare ?? 1) * 100)}%${flag.power < 1 ? ', drives hit' : ''} · fighters ${r.wings.up}/${r.wings.all}`);
    if (!show) { marked = null; return; }
    set(el.goal, o ? `${o.title}: ${o.text}` : r.hot ? 'Hostile ships in range.' : 'No enemy in range.');
    el.sides.forEach((s, i) => bar(s, flag.faces[i] / flag.faceMax)); bar(el.hull, flag.hullShare ?? 1);
    set(el.state, [flag.power < 1 && `Drives ${Math.round(flag.power * 100)}%`, flag.guns < 1 && `Guns ${Math.round(flag.guns * 100)}%`, !flag.emitters && 'Shields cannot recharge', !flag.eyes && 'Sensors out', !flag.hangar && 'Hangar shut', r.own.length > 1 && `Escorts ${r.own.length - 1}${r.queue ? ` (+${r.queue} in reserve)` : ''}`].filter(Boolean).join(' · '));
    const t = r.craftMark?.alive ? r.craftMark : r.mark;
    // Use the actual system chosen by the same combat routine as lock acquisition.
    marked = r.craftMark?.alive ? r.craftMark : r.mark?.alive ? fleet.battle.systemOf(flag, r.mark, flag.at) : null;
    marker(el.target, marked?.alive ? project(marked.pos) : null);
    el.foe.hidden = !t;
    if (t) {
      const craft = t.kind === 'ship';
      set(el.name, `${t.name} · ${craft ? 'Fighter' : className(t)} · ${km((craft ? t.pos : t.at).distanceTo(flag.at))}`);
      bar(el.shield, craft ? t.shield / (t.shieldMax || 1) : t.faces[fleet.battle.faceOf(t, flag.at)] / t.faceMax);
      bar(el.body, craft ? t.hull / t.hullMax : t.hullShare ?? 1);
      set(el.lock, r.locked >= 1 ? 'Target locked' : r.locked > 0 ? `Acquiring ${Math.floor(r.locked * 100)}%` : 'Target marked');
    }
    el.target.classList.toggle('locked', Boolean(marked && r.locked >= 1));
    weapon(el.primary, 'Primary', r.primary, r.hot);
    weapon(el.fire, 'Broadside', r.side, r.hot);
    set(el.select.label, r.ordnance.name);
    el.select.setAttribute('aria-label', 'Cycle secondary: ' + r.ordnance.name);
    set(el.secondary.label, r.secondary || 'Fire secondary');
    el.secondary.setAttribute('aria-label', 'Fire secondary: ' + r.ordnance.name + (r.secondary ? '. ' + r.secondary : ''));
    el.secondary.disabled = Boolean(r.secondary);
    el.wings.hidden = !r.wings.all; set(el.wings.label, r.wings.up ? `Recall ${r.wings.up}` : `Launch ${r.wings.all}`);
    el.take.hidden = !(r.board && !r.party) && !r.wreck; set(el.take.label, r.board && !r.party ? 'Board ' + r.board.name : 'Salvage wreck');
  }
  return { paint, keys };
}
