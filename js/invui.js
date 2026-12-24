// The Inventory tab of the character screen, and the quick medkit on the HUD (B, gamepad D-pad left on foot, a touch button).
import { G } from './core.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { inp } from './input.js';
import { applyStats } from './player.js';
import * as R from './rpg.js';

const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const button = (parent, text, cls, key, fn) => { const b = $('button', cls, parent, text); b.type = 'button'; b.dataset.k = key; b.onclick = fn; return b; };
const cap = s => s[0].toUpperCase() + s.slice(1);

const FILTERS = { all: 'All', gear: 'Gear', use: 'Consumables', valuable: 'Valuables', quest: 'Quest', hold: 'Hold' };
const SLOT = { blade: 'keystone', grip: 'grip', gun: 'gun mod', coat: 'coat', ship: 'ship module' };
const VENDOR = { odessa: 'Odessa', quill: 'Quill', moth: 'Moth', grist: 'Grist', sable: 'Sable', quartermaster: 'the quartermaster' };

const CSS = `
.char .inv-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.char .inv-top .msg { flex: 1; min-width: 160px; font: 600 15px var(--cond); color: var(--amber); }
.char .inv-top .msg.no { color: var(--ember); }
.char .card .n { font: 700 16px var(--cond); color: var(--cream); white-space: nowrap; }
.char .card .acts { display: flex; flex-wrap: wrap; gap: 6px; }
.char .card .acts .btn { min-width: 76px; min-height: 40px; }
.char .card.kq { border-left-color: var(--amber); border-left-style: double; }
.qk { display: flex; align-items: center; gap: 6px; font: 600 14px var(--cond); }
.qk b { font-size: 17px; color: var(--cream); }
.qk.none { opacity: .45; }
.qk kbd { margin-left: auto; padding: 0 5px; border: 1px solid rgba(255, 233, 207, .4); border-radius: 3px; font: 600 12px var(--cond); }
.tb.qkb { right: 70px; top: calc(206px + var(--safe-t)); width: 52px; height: 44px; border-radius: 8px; font-size: 12px; line-height: 1.05; }
@media (max-height: 560px) { body.touch .tb.qkb { top: calc(8px + var(--safe-t)); right: 292px; } }
`;
let styled = false;
const style = () => { if (!styled) { styled = true; $('style', '', document.head, CSS); } };

// every row the tab can show: gear pieces, pack stacks (one row per item), the hold
function rows() {
  const s = R.rpgState(), out = [];
  for (const it of s.inventory) out.push({ key: 'g' + it.uid, kind: 'gear', name: it.name, rarity: it.rarity, n: 1, it });
  const seen = new Set();
  for (const e of s.bag) if (!seen.has(e.id)) { seen.add(e.id); const d = R.def(e.id); out.push({ key: 'b' + e.id, kind: d.kind, name: d.name, rarity: d.rarity, n: R.itemCount(e.id), stacks: s.bag.filter(x => x.id === e.id).length, d }); }
  for (const [id, n] of Object.entries(G.cargo || {})) { const d = R.def(id); if (d && n > 0 && R.HELD.includes(d.kind)) out.push({ key: 'h' + id, kind: 'hold', name: d.name, rarity: d.rarity, n, d }); }
  return out;
}

export function inventory(body, redraw, view, { effect }) {
  style();
  const s = R.rpgState(), m = view.vendor ? R.vendorMul(view.vendor) : 1, filter = view.filter || 'all';
  const done = (msg, good = true) => { view.msg = msg; view.bad = !good; view.armed = null; audio.sfx(good ? 'pickup' : 'deny'); redraw(); };
  const gearChanged = msg => { applyStats(); done(msg); };
  // a drop needs a second press on the same button
  const arm = (key, f) => { if (view.armed === key) { view.armed = null; f(); } else { view.armed = key; redraw(); } };

  const top = $('div', 'inv-top', body);
  $('h3', '', top, `Pack ${R.packUsed()}/${R.CAP}`).style.margin = '0';
  button(top, 'Sort', 'btn small', 'inv-sort', () => { R.sortPack(); done('Sorted and stacked'); });
  const msg = $('span', `msg${view.bad ? ' no' : ''}`, top, view.msg || (view.vendor ? `Selling to ${VENDOR[view.vendor] || cap(view.vendor)}` : ''));
  msg.setAttribute('aria-live', 'polite');
  const tabs = $('div', 'tabs', body);
  for (const [k, name] of Object.entries(FILTERS)) button(tabs, name, 'btn seg', 'inv-f-' + k, () => { view.filter = k; view.armed = null; view.msg = ''; redraw(); }).setAttribute('aria-pressed', filter === k);

  const list = rows().filter(r => filter === 'all' || r.kind === filter);
  if (!list.length) return $('p', 'note', body, filter === 'hold' ? 'The hold is empty. Materials and trade goods ride in your ship.' : 'Nothing of that kind. Fights, jobs and vendors all hand things over.');
  const grid = $('div', 'list', body);
  for (const r of list) {
    const card = $('div', `card r${r.rarity}${r.kind === 'quest' ? ' kq' : ''}`, grid), head = $('b', '', card);
    $('span', '', head, r.name); if (r.n > 1) $('span', 'n', head, `x${r.n}`);
    const acts = () => card.querySelector('.acts') || $('div', 'acts', card);
    if (r.kind === 'gear') {
      const it = r.it, on = R.SLOTS.find(k => s.equipped[k] === it.uid), price = R.sellPrice(it, m);
      $('small', '', card, `${cap(R.RARITY[it.rarity])} ${SLOT[it.slot] || it.slot}${on ? ', equipped' : ''}`);
      for (const [k, v] of Object.entries(it.fx)) $('p', '', card, effect(k, v));
      if (it.desc) $('small', '', card, it.desc);
      $('small', '', card, view.vendor ? `Sells for ${price} cr` : `Worth about ${R.sellValue(it)} cr`);
      const a = acts();
      if (on) button(a, 'Unequip', 'btn small', 'inv-off-' + it.uid, () => { R.unequip(on); gearChanged(`Took off ${it.name}`); });
      if (it.slot === 'ship') { for (const [i, k] of ['ship1', 'ship2'].entries()) if (on !== k) button(a, `Fit bay ${i + 1}`, 'btn small', `inv-fit-${it.uid}-${k}`, () => { R.equip(it.uid, k); gearChanged(`Fitted ${it.name}`); }); }
      else if (!on) button(a, 'Equip', 'btn small', 'inv-on-' + it.uid, () => { R.equip(it.uid); gearChanged(`Equipped ${it.name}`); });
      if (view.vendor) button(a, 'Sell', 'btn small', 'inv-sell-' + r.key, () => { if (on) return done('Take it off first', false); const v = R.sell(it.uid, m); audio.sfx('buy'); gearChanged(`Sold ${it.name} for ${v} cr`); }).setAttribute('aria-disabled', !!on);
      const dk = 'inv-drop-' + r.key;
      button(a, view.armed === dk ? 'Drop: sure?' : 'Drop', 'btn small', dk, () => { if (on) return done('Take it off first', false); arm(dk, () => { R.remove(it.uid); gearChanged(`Dropped ${it.name}`); }); }).setAttribute('aria-disabled', !!on);
      continue;
    }
    const d = r.d;
    $('small', '', card, `${cap(R.RARITY[d.rarity])} ${(r.kind === 'hold' ? R.KINDS[d.kind] : R.KINDS[r.kind]).toLowerCase()}${r.stacks > 1 ? `, ${r.stacks} slots` : ''}${r.kind === 'quest' ? ', takes no slot' : ''}`);
    $('p', '', card, d.desc);
    if (r.kind === 'quest') { $('small', '', card, 'Kept until it is handed over.'); card.tabIndex = 0; continue; }
    if (r.kind === 'hold') $('small', '', card, `In the ship's hold (${R.holdSize() - R.cargoRoom()}/${R.holdSize()}). Traders and benches deal in these.`);
    else $('small', '', card, view.vendor ? `Sells for ${R.itemSellPrice(d.id, m)} cr each` : `Stacks to ${d.stack}. Worth about ${d.value} cr`);
    const a = acts();
    if (d.use) button(a, 'Use', 'btn small primary', 'inv-use-' + d.id, () => { const u = R.useItem(d.id); done(u.ok ? `${d.name}: ${u.msg}` : u.why, u.ok); });
    if (view.vendor && r.kind !== 'hold') button(a, 'Sell', 'btn small', 'inv-sell-' + r.key, () => { const v = R.sellItem(d.id, m); audio.sfx('buy'); done(`Sold ${d.name} for ${v} cr`); });
    const dk = 'inv-drop-' + r.key;
    button(a, view.armed === dk ? 'Drop one: sure?' : 'Drop one', 'btn small', dk, () => arm(dk, () => {
      if (r.kind === 'hold') { if (!(G.cargo[d.id] -= 1)) delete G.cargo[d.id]; } else R.dropItem(d.id, 1);
      done(`Dropped one: ${d.name}`);
    }));
  }
}

// ---------------------------------------------------------------- quick use
let hud = null, tb = null, tapped = false, shown = '';
const pickQuick = () => (G.mode === 'foot' ? (R.itemCount('medkit') || !R.itemCount('stim') ? 'medkit' : 'stim') : 'repair_kit');
// Once a frame from main.js while playing; pressed is hit('quick')
export function quickTick(pressed) {
  style();
  if (!hud) { const bl = document.querySelector('#hud .bl'); if (bl) { hud = $('div', 'qk', bl); hud.l = $('span', '', hud); hud.n = $('b', '', hud); hud.k = $('kbd', '', hud); } }
  if (!tb && inp.touch) { const t = document.getElementById('touch'); if (t) { tb = $('button', 'tb qkb', t); tb.type = 'button'; tb.addEventListener('touchstart', e => { e.preventDefault(); tapped = true; }, { passive: false }); } }
  const id = pickQuick(), d = R.def(id), n = R.itemCount(id), foot = G.mode === 'foot', fly = G.mode === 'fly';
  if ((pressed || tapped) && (foot || fly) && G.player?.alive && !ui.isOpen()) {
    const r = n ? R.useItem(id) : { ok: false, why: `No ${d.name.toLowerCase()}s left` };
    audio.sfx(r.ok ? 'pickup' : 'deny'); ui.toast(r.ok ? `${d.name}: ${r.msg}` : r.why, r.ok ? 'good' : 'info');
  }
  tapped = false;
  const left = R.itemCount(id), on = foot || (fly && left > 0), key = inp.touch ? '' : inp.padOn && foot ? 'D-pad left' : 'B';
  const now = `${on}|${id}|${left}|${key}`; if (now === shown) return; shown = now;
  if (hud) { hud.hidden = !on; hud.classList.toggle('none', !left); hud.l.textContent = foot ? 'Medkits' : 'Patch kits'; if (id === 'stim') hud.l.textContent = 'Stims'; hud.n.textContent = left; hud.k.textContent = key; hud.k.hidden = !key; }
  if (tb) { tb.hidden = !on || !left; tb.textContent = `${id === 'repair_kit' ? 'Patch' : id === 'stim' ? 'Stim' : 'Medkit'} ${left}`; }
}
