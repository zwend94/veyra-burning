// The Inventory tab of the character screen, the ship's locker, and the quick-use slots (B, 5 and 6, gamepad D-pad left
// on foot, a touch button). Selling happens at a merchant (shop.js); storing and discarding go through commerce.js.
import { G } from './core.js';
import { tutorialExercises } from './tutorial-exercises.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { inp } from './input.js';
import { applyStats } from './player.js';
import { icon } from './icons.js';
import * as R from './rpg.js';
import * as C from './commerce.js';
import { resolveQuickSlots } from './inventory-quick-slots.js';
import { WEAPON_SLOT_BY_INDEX, groundWeaponProfile } from './ground-weapon-profiles.js';

const $ = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const button = (parent, text, cls, key, fn) => { const b = $('button', cls, parent, text); b.type = 'button'; b.dataset.k = key; b.onclick = fn; return b; };
const cap = s => s[0].toUpperCase() + s.slice(1);

const FILTERS = { all: 'All', worn: 'Equipped', gear: 'Gear', use: 'Consumables', part: 'Components', valuable: 'Valuables', quest: 'Quest', hold: 'Hold', locker: 'Ship locker' };
const SORTS = { kind: 'Kind', name: 'Name', rarity: 'Rarity', value: 'Value' };
export const SLOT = { blade: 'keystone', grip: 'grip', frame: 'blade form', gun: 'gun mod', visor: 'visor', coat: 'coat', boots: 'boots', charm: 'charm', rig: 'ship rig', ship: 'ship module',head:'helmet',neck:'neck',hands:'gauntlets',legs:'leggings',back:'backpack',mainhand:'main hand',offhand:'off hand',ring:'ring',relic:'relic',utility:'utility',primary:'primary weapon',sidearm:'sidearm',scattergun:'scattergun',longbolt:'longbolt' };
const LOW = new Set(['dmgTaken', 'heavyCharge', 'focusCost', 'gunSpread', 'pulseRecharge', 'dashCooldown', 'rollCooldown', 'skipCharge', 'lockTime', 'shipHeat']);
// The game uses this same canonical fitted ground profile for each selected
// weapon; tone/quality/tier are resolved by RPG, not inferred from rarity.
function compareGroundWeapon(box,it,own,now){
  const meta=R.weaponItemInfo(it);if(!meta)return;
  const index=WEAPON_SLOT_BY_INDEX.indexOf(meta.slot),profile=groundWeaponProfile(index,meta);if(!profile)return;
  const old=own?null:groundWeaponProfile(index,R.weaponItemInfo(now));
  const section=$('section','weapon-profile',box);$('small','',section,'Fitted game profile (before character bonuses)');
  if(!own)$('small','weapon-baseline',section,now?'Compared with '+now.name:old?'Compared with standard '+old.name:'No standard weapon in this optional slot');
  const stats=[['impact','Impact per projectile',profile.dmg,old?.dmg,v=>v.toFixed(1),false],
    ['cadence','Cooldown per trigger',profile.cd,old?.cd,v=>v.toFixed(2)+' s',true],
    ['heat','Heat per trigger',profile.heat,old?.heat,v=>(v*100).toFixed(1)+'%',true]];
  for(const [key,label,value,prior,format,lower] of stats){
    const line=$('p','',section,label+': '+format(value));line.dataset.weaponStat=key;
    if(Number.isFinite(prior)){const delta=value-prior;if(Math.abs(delta)>1e-6)$('span',(lower?delta<0:delta>0)?'up':'down',line,' · was '+format(prior));else $('span','',line,' · same as comparison');}
  }
  if(profile.n>1)$('p','',section,`Projectiles per trigger: ${profile.n}`);
}
// Lines for a piece of gear, against what is worn in its slot now
export function compare(box, it, effect, own, target) {
  const selectedBay = it.slot === 'ship' && ['ship1', 'ship2'].includes(target);
  const slot = it.slot === 'ship' ? (selectedBay ? target : 'ship1') : it.slot, now = own ? null : R.equippedItem(slot);
  if (selectedBay) $('small', '', box, `Bay ${slot === 'ship1' ? 1 : 2}: ${own ? 'equipped here' : now ? 'against your ' + now.name : 'empty'}`);
  else if (!own) $('small', '', box, now ? `Against your ${now.name}` : 'Nothing worn in that slot');
  compareGroundWeapon(box,it,own,now);
  for (const k of new Set([...Object.keys(it.fx), ...Object.keys(now?.fx || {})])) {
    const a = it.fx[k] || 0, was = now?.fx[k] || 0, d = a - was, line = $('p', '', box, a ? effect(k, a) : `Loses ${effect(k, was)}`);
    if (now && a && Math.abs(d) > 1e-6) { const good = LOW.has(k) ? d < 0 : d > 0; $('span', good ? 'up' : 'down', line, good ? '  better' : '  worse'); }
  }
}

const CSS = `
.char .inv-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.char .inv-top .msg { flex: 1; min-width: 160px; font: 600 15px var(--cond); color: var(--noir-job); }
.char .inv-top .msg.no { color: var(--noir-danger-text); }
.char .inv-top input { min-width: 0; width: 170px; min-height: 40px; padding: 0 10px; background: rgba(0, 0, 0, .35); border: 1px solid color-mix(in srgb, var(--noir-text) 35%, transparent); color: var(--noir-text); font: 600 16px var(--cond); }
.char .inv-top .btn { min-height: 40px; }
.char .cap { width: 90px; height: 6px; background: color-mix(in srgb, var(--noir-text) 18%, transparent); } .char .cap i { display: block; height: 100%; background: var(--noir-navigation); transform-origin: left; }
.char .card .n { font: 700 16px var(--cond); color: var(--noir-text); white-space: nowrap; }
.char .card .acts { display: flex; flex-wrap: wrap; gap: 6px; }
.char .card .acts .btn { min-width: 76px; min-height: 40px; }
.char .card.kq { border-left-color: var(--noir-job); border-left-style: double; }
.char .card .ico { width: 22px; height: 22px; flex: none; margin-right: 6px; vertical-align: -5px; }
.char .card .up { color: var(--noir-navigation); } .char .card .down { color: var(--noir-danger-text); }
.char .list.rows { grid-template-columns: 1fr; } .char .list.rows .card p, .char .list.rows .card small { display: none; }
.qk { display: flex; align-items: center; gap: 6px; font: 600 14px var(--cond); }
.qk b { font-size: 17px; color: var(--noir-text); }
.qk.none { opacity: .45; }
.qk kbd { margin-left: auto; padding: 0 5px; border: 1px solid color-mix(in srgb, var(--noir-text) 40%, transparent); border-radius: 3px; font: 600 12px var(--cond); }
.tb.qkb { right: 70px; top: calc(206px + var(--safe-t)); width: 52px; height: 44px; border-radius: 8px; font-size: 12px; line-height: 1.05; }
.tb.qkb.q2 { right: 128px; } .tb.qkb.q3 { right: 186px; }
@media (max-height: 560px) { body.touch .tb.qkb { top: calc(8px + var(--safe-t)); right: 292px; } body.touch .tb.qkb.q2 { right: 350px; } body.touch .tb.qkb.q3 { right: 408px; } }
`;
let styled = false;
const style = () => { if (!styled) { styled = true; $('style', '', document.head, CSS); } };

// every row the tab can show: gear pieces, pack stacks (one row per item), the hold
function rows() {
  const s = R.rpgState(), out = [];
  for (const it of s.inventory) out.push({ key: 'g' + it.uid, kind: 'gear', name: it.name, rarity: it.rarity, value: R.sellValue(it), n: 1, it, d: R.def(it.id), on: R.SLOTS.find(k => s.equipped[k] === it.uid) });
  const seen = new Set();
  for (const e of s.bag) if (!seen.has(e.id)) { seen.add(e.id); const d = R.def(e.id); out.push({ key: 'b' + e.id, kind: d.kind, name: d.name, rarity: d.rarity, value: d.value, n: R.itemCount(e.id), stacks: s.bag.filter(x => x.id === e.id).length, d }); }
  for (const [id, n] of Object.entries(G.cargo || {})) { const d = R.def(id); if (d && n > 0 && R.HELD.includes(d.kind)) out.push({ key: 'h' + id, kind: 'hold', name: d.name, rarity: d.rarity, value: d.value, n, d }); }
  return out;
}
const ORDER = Object.keys(R.KINDS), by = { name: (a, b) => a.name.localeCompare(b.name), rarity: (a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name), value: (a, b) => b.value - a.value || a.name.localeCompare(b.name), kind: (a, b) => ORDER.indexOf(a.d?.kind || a.kind) - ORDER.indexOf(b.d?.kind || b.kind) || b.rarity - a.rarity || a.name.localeCompare(b.name) };
// the locker is aboard the ship: at the helm, or on foot within reach of it
export function atShip() {
  if (G.mode !== 'foot') return true;
  const v = (G.vehicles || []).find(q => q.owned); return !!v && v.zone === G.zone && v.pos.distanceTo(G.player.pos) < 40;
}

export function inventory(body, redraw, view, { effect, historicalKit }) {
  style();
  // Historical issue ledger: same filters, search and cards, but neither reads
  // the live campaign pack nor creates a locker/transaction/equipment action.
  const historical=Array.isArray(historicalKit);
  const issue=historical?historicalKit.flatMap(({id,n})=>{const d=R.def(id);return d&&['gear','use'].includes(d.kind)&&Number.isInteger(n)&&n>0?[{key:id,kind:d.kind,name:d.name,rarity:d.rarity,value:0,n,d}]:[];}):null;
  const capital=historical?null:C.capitalLocker(), filters=historical?{all:FILTERS.all,gear:FILTERS.gear,use:FILTERS.use}:capital?{...FILTERS,capital:capital.tier[0].toUpperCase()+capital.tier.slice(1)+' locker'}:FILTERS;
  if((historical&&!Object.hasOwn(filters,view.filter))||(view.filter==='capital'&&!capital))view.filter='all';
  const s = historical?null:R.rpgState(), filter = view.filter || 'all', sort = view.sort || 'kind';
  const done = (msg, good = true) => { view.msg = msg; view.bad = !good; view.armed = null; audio.sfx(good ? 'pickup' : 'deny'); redraw(); };
  const moved = (r, msg, action) => { if (r.ok) { if(action)tutorialExercises.observe(G.flags,action,r); applyStats(); G.api.save?.(); } done(r.ok ? msg : r.why, r.ok); };
  // a drop needs a second press on the same button
  const arm = (key, f) => { if (view.armed === key) { view.armed = null; f(); } else { view.armed = key; redraw(); } };
  const refOf = r => (r.kind === 'gear' ? { gear: r.it.uid } : r.kind === 'hold' ? { cargo: r.d.id } : { item: r.d.id });

  const top = $('div', 'inv-top', body);
  if(historical){
    $('h3', '', top, 'Relief flight issue').style.margin='0';
    $('span', '', top, 'Historical issue record · review only');
  }else{
    $('h3', '', top, `Pack ${R.packUsed()}/${R.CAP}`).style.margin = '0';
    $('i', '', $('div', 'cap', top)).style.transform = `scaleX(${Math.min(1, R.packUsed() / R.CAP)})`;
    $('span', '', top, `${G.credits} cr`);
  }
  const find = $('input', '', top); find.type = 'search'; find.placeholder = 'Search'; find.value = view.q || ''; find.dataset.k = 'inv-search'; find.setAttribute('aria-label', 'Search the pack');
  if(!historical)button(top, `Sort: ${SORTS[sort]}`, 'btn small', 'inv-sort', () => { const k = Object.keys(SORTS); view.sort = k[(k.indexOf(sort) + 1) % k.length]; if (view.sort === 'kind') R.sortPack(); done(`Sorted by ${SORTS[view.sort].toLowerCase()}`); });
  button(top, view.rows ? 'Grid' : 'List', 'btn small', 'inv-view', () => { view.rows = !view.rows; redraw(); });
  const msg = $('span', `msg${view.bad ? ' no' : ''}`, top, view.msg || '');
  msg.setAttribute('aria-live', 'polite');
  const tabs = $('div', 'tabs', body);
  for (const [k, name] of Object.entries(filters)) button(tabs, name, 'btn seg', 'inv-f-' + k, () => { view.filter = k; view.armed = null; view.msg = ''; redraw(); }).setAttribute('aria-pressed', filter === k);

  const cards = [], search = () => { const q = find.value.trim().toLowerCase(); view.q = find.value; for (const [card, text] of cards) card.hidden = !!q && !text.includes(q); };
  find.oninput = search;
  const make = (grid, r, cls = '') => {
    const card = $('div', `card r${r.rarity}${cls}`, grid), head = $('b', '', card), title = $('span', '', head);
    title.appendChild(icon(r.d)); title.appendChild(document.createTextNode(r.name)); if (r.n > 1) $('span', 'n', head, `x${r.n}`);
    cards.push([card, `${r.name} ${r.d?.desc || ''} ${R.KINDS[r.d?.kind] || ''} ${R.RARITY[r.rarity]} ${r.d?.sub || ''}`.toLowerCase()]);
    return card;
  };
  const acts = card => card.querySelector('.acts') || $('div', 'acts', card);
  if (filter === 'locker') return locker(body, { make, acts, search, done, moved, view });
  if (filter === 'capital') return locker(body, { make, acts, search, done, moved, view },capital);

  const list = (historical?issue:rows()).filter(r => filter === 'all' || (filter === 'worn' ? r.on : r.kind === filter)).sort(by[sort]);
  if (!list.length) return $('p', 'note', body, filter === 'hold' ? 'The hold is empty. Materials and trade goods ride in your ship.' : filter === 'worn' ? 'Nothing equipped.' : 'Nothing of that kind. Fights, jobs and merchants all hand things over.');
  const grid = $('div', `list${view.rows ? ' rows' : ''}`, body);
  for (const r of list) {
    const card = make(grid, r, r.kind === 'quest' ? ' kq' : '');
    if(historical){
      $('small','',card,r.kind==='gear'?`Issued gear · ${SLOT[r.d.slot]||r.d.slot}`:'Evacuation consumable');
      $('p','',card,r.d.desc);
      card.tabIndex=0;
      continue; // never register mutators, compare with live gear, or quote sale values
    }
    if (r.kind === 'gear') {
      const it = r.it, on = r.on, why = R.unmet(R.ITEMS[it.id]?.req);
      $('small', '', card, `${cap(R.RARITY[it.rarity])} ${SLOT[it.slot] || it.slot}${on ? ', equipped' : ''}. Worth about ${R.sellValue(it)} cr`);
      const weapon=R.ITEMS[it.id]?.weapon;if(weapon)$('small','',card,`Tier ${weapon.tier} · ${cap(weapon.variant)} ${weapon.family}`);
      if (it.slot === 'ship') {
        if (on) $('small', '', card, `Fitted in bay ${on === 'ship1' ? 1 : 2}. Moving it leaves that bay empty.`);
        for (const bay of ['ship1', 'ship2']) compare(card, it, effect, on === bay, bay);
      } else compare(card, it, effect, !!on);
      if (R.ITEMS[it.id]?.signature) $('small', '', card, 'Signature: ' + R.ITEMS[it.id].signature);
      if (it.desc) $('small', '', card, it.desc);
      if (why && (!on || it.slot === 'ship')) $('small', 'why', card, why);
      const a = acts(card);
      if (on) button(a, 'Unequip', 'btn small', 'inv-off-' + it.uid, () => { R.unequip(on); applyStats(); G.api.save?.(); done(`Took off ${it.name}`); });
      const wear = (k, text, key) => button(a, text, 'btn small', key, () => {
        const blocked = R.unmet(R.ITEMS[it.id]?.req);
        if (blocked) return moved({ ok: false, why: blocked }, '');
        const fitted = R.equip(it.uid, k);
        moved({ ok: !!fitted, why: 'Equipment unavailable' }, `Equipped ${it.name}${k ? ' · Bay '+(k==='ship1'?1:2) : ''}`,'equip');
      }).setAttribute('aria-disabled', !!why);
      if (it.slot === 'ship') { for (const [i, k] of ['ship1', 'ship2'].entries()) if (on !== k) wear(k, `Fit bay ${i + 1}`, `inv-fit-${it.uid}-${k}`); }
      else if (!on) wear(undefined, 'Equip', 'inv-on-' + it.uid);
      const dk = 'inv-drop-' + r.key;
      button(a, view.armed === dk ? 'Drop: sure?' : 'Drop', 'btn small', dk, () => { if (on) return done('Take it off first', false); arm(dk, () => moved(C.discard({ gear: it.uid }, 1), `Dropped ${it.name}`)); }).setAttribute('aria-disabled', !!on);
      continue;
    }
    const d = r.d, slot = s.quick.indexOf(d.id);
    $('small', '', card, `${cap(R.RARITY[d.rarity])} ${(R.KINDS[d.kind] || '').toLowerCase()}${r.stacks > 1 ? `, ${r.stacks} slots` : ''}${r.kind === 'quest' ? ', takes no slot' : ''}${slot >= 0 ? `. Quick slot ${slot + 1}` : ''}`);
    $('p', '', card, d.desc);
    if (r.kind === 'quest') { $('small', '', card, 'Protected: kept until it is handed over.'); card.tabIndex = 0; continue; }
    if (r.kind === 'hold') $('small', '', card, `In the ship's hold (${R.holdSize() - R.cargoRoom()}/${R.holdSize()}). Traders and benches deal in these.`);
    else $('small', '', card, `Stacks to ${d.stack}. Worth about ${d.value} cr`);
    const a = acts(card);
    if (d.use) {
      button(a, 'Use', 'btn small primary', 'inv-use-' + d.id, () => { const u = R.useItem(d.id); if (u.ok) { tutorialExercises.observe(G.flags,'consumable',u);applyStats(); G.api.save?.(); } done(u.ok ? `${d.name}: ${u.msg}` : u.why, u.ok); });
      $('small', 'qlabel', a, 'Quick slot').style.cssText = 'align-self:center';
      for (let i = 0; i < 3; i++) button(a, `${i + 1}`, 'btn small', `inv-q-${d.id}-${i}`, () => { s.quick = s.quick.map((q, k) => (k === i ? (q === d.id ? '' : d.id) : q === d.id ? '' : q)); if(s.quick[i]===d.id)tutorialExercises.observe(G.flags,'quick-slot',{ok:true}); G.api.save?.(); done(s.quick[i] ? `${d.name} on quick slot ${i + 1}` : `Quick slot ${i + 1} cleared`); }).setAttribute('aria-pressed', slot === i);
    }
    if (r.n > 1 && r.kind !== 'hold') button(a, 'Split', 'btn small', 'inv-split-' + d.id, () => moved(C.split(d.id), `Split ${d.name}`));
    const dk = 'inv-drop-' + r.key;
    button(a, view.armed === dk ? 'Drop one: sure?' : 'Drop one', 'btn small', dk, () => arm(dk, () => moved(C.discard(refOf(r), 1), `Dropped one: ${d.name}`)));
  }
  search();
}

// Pack on one side, the ship's locker on the other; each line moves one or the whole stack
function locker(body, { make, acts, search, moved, view }, capital=null) {
  const type=capital?'capital':'locker', prefix=capital?'cl':'lk';
  const access=()=>capital?C.capitalLocker()?.id===capital.id:atShip();
  const here=access(),box=capital?capital.box:C.locker(),used=box.gear.length+box.bag.length;
  if (capital) $('p','note',body,`Private ${capital.tier} storage. Items stay with this hull; trade goods go in your small ship hold or a ship's warehouse deck.`);
  else if (!here) $('p', 'note', body, 'The locker is aboard your ship. Stand near it to move things.');
  const side = (title, entries, to, from, verb, pre) => {
    $('h3', '', body, title);
    if (!entries.length) return $('p', 'note', body, 'Nothing here.');
    const grid = $('div', `list${view.rows ? ' rows' : ''}`, body);
    for (const r of entries) {
      const card = make(grid, r), a = acts(card), ref = r.it ? { gear: r.it.uid } : { item: r.d.id };
      $('small', '', card, `${cap(R.RARITY[r.rarity])} ${(R.KINDS[r.d?.kind] || 'Gear').toLowerCase()}`);
      const go = (n, text, key) => button(a, text, 'btn small', key, () => moved(access() ? C.transfer(from, to, ref, n) : { ok: false, why: capital?'Board this ship to move its items':'Stand near your ship to move things' }, `${verb === 'Stow' ? 'Stowed' : 'Took'} ${r.name}`,verb==='Stow'?'stow':'retrieve')).setAttribute('aria-disabled', !here);
      go(1, r.n > 1 ? `${verb} one` : verb, `${pre}-${r.key}`); if (r.n > 1) go(r.n, `${verb} all`, `${pre}all-${r.key}`);
    }
  };
  const stored = [...box.gear.map(it => ({ key: 'g' + it.uid, name: it.name, rarity: it.rarity, n: 1, it, d: R.def(it.id) })), ...box.bag.map(e => { const d = R.def(e.id); return { key: 'b' + e.id, name: d.name, rarity: d.rarity, n: e.n, d }; })];
  const title=capital?capital.name+' locker':'In the locker',capacity=capital?capital.capacity:C.lockerCap();
  side(`${title} ${used}/${capacity}`, stored, 'pack', type, 'Take', prefix+'-take');
  side(`In the pack ${R.packUsed()}/${R.CAP}`, rows().filter(r => r.kind !== 'hold' && r.kind !== 'quest' && !r.on), type, 'pack', 'Stow', prefix+'-stow');
  search();
}

// ---------------------------------------------------------------- quick use
let hud = null, tb = [], tapped = -1, shown = '';
// Slot 1 falls back to the best unassigned remedy; explicit slots win.
const slots = () => resolveQuickSlots(G.mode, R.rpgState().quick, R.itemCount);
function fire(id) {
  const d = id && R.def(id); if (!d) return;
  const r = R.itemCount(id) ? R.useItem(id) : { ok: false, why: `No ${d.name.toLowerCase()} left` };
  if (r.ok) { tutorialExercises.observe(G.flags,'quick-use',r);applyStats(); }
  audio.sfx(r.ok ? 'pickup' : 'deny'); ui.toast(r.ok ? `${d.name}: ${r.msg}` : r.why, r.ok ? 'good' : 'info');
}
// Once a frame from main.js while playing; pressed holds hit('quick'), hit('quick2'), hit('quick3')
export function quickTick(...pressed) {
  style();
  if (!hud) { const bl = document.querySelector('#hud .bl'); if (bl) { hud = $('div', 'qk', bl); hud.l = $('span', '', hud); hud.n = $('b', '', hud); hud.k = $('kbd', '', hud); } }
  if (!tb.length && inp.touch) { const t = document.getElementById('touch'); if (t) { tb = [0, 1, 2].map(i => { const b = $('button', `tb qkb q${i + 1}`, t); b.type = 'button'; b.addEventListener('touchstart', e => { e.preventDefault(); tapped = i; }, { passive: false }); return b; }); shown = ''; } }
  const foot = G.mode === 'foot', fly = G.mode === 'fly';
  const before = slots();
  if ((foot || fly) && G.player?.alive && !ui.isOpen()) for (let i = 0; i < 3; i++) if (pressed[i] || tapped === i) fire(before[i]);
  tapped = -1;
  const effective = slots(), id = effective[0], left = id ? R.itemCount(id) : 0, on = !!id && (foot || (fly && left > 0)), key = inp.touch ? '' : inp.padOn && foot ? 'D-pad left' : 'B';
  const rest = effective.slice(1).map(q => q ? `${q}:${R.itemCount(q)}` : '');
  const now = `${on}|${id}|${left}|${key}|${rest}`; if (now === shown) return; shown = now;
  const label = q => R.def(q).name.split(' ').pop();
  if (hud) { hud.hidden = !on; hud.classList.toggle('none', !left); hud.l.textContent = id === 'medkit' ? 'Medkits' : id === 'stim' ? 'Stims' : id === 'repair_kit' ? 'Patch kits' : id ? R.def(id).name : ''; hud.n.textContent = left; hud.k.textContent = key; hud.k.hidden = !key; }
  tb.forEach((b, i) => { const q = effective[i], n = q ? R.itemCount(q) : 0; b.hidden = !(foot || fly) || !n; if (q) b.textContent = `${q === 'repair_kit' ? 'Patch' : q === 'medkit' ? 'Medkit' : q === 'stim' ? 'Stim' : label(q)} ${n}`; });
}
