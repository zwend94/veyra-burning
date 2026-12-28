// Build signatures: what named equipment and specialisations do in a fight beyond their numbers.
// Nothing here is saved but the count and the first-use marks (rpg.js signatureState). All timers run on a clock of
// their own, which stands still while a menu is open, the prologue plays or the hero is not on foot and alive.
import { G, clamp } from './core.js';
import { on, addDamageMod } from './combat-events.js';
import { techniques, equippedItem, extraBonus, stat, signatureState } from './rpg.js';
import { hostile, breakGuard } from './combat.js';
import { lineClear } from './world.js';
import { flash, sparks } from './fx.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const BEATS = 5, LAPSE = 3.5, RING = 6, SWITCH = 3, VIOLET = 0xd9c4ff, GOLD = 0xffd27a, HOT = 0xff8a3d;
const marks = new Map(), dashed = new Set(); // ringing enemy -> clock it stops; enemies this dash already passed through
let clock = 0, zone = null, state = null, scan = 0, paint = 0;
let beats = 0, beatAt = 0, beatStamp = -1;
let hitAt = -9, overAt = -9;
let exFrom = '', exAt = -9, stacks = 0;
let lens = null, lensN = 0, lensAt = -9;
let refund = 0, dashUntil = 0, ward = 0, wardUntil = 0, last = null, peak = 0;
let chip = null, shown = '';

const live = () => !G.prologueActive && !G.safe && G.mode === 'foot' && !!G.player?.alive;
const tier = id => techniques().find(t => t.id === id)?.tier || 0;
const has = (slot, id) => equippedItem(slot)?.id === id;
function first(id, text) { const seen = signatureState().seen; if (seen[id]) return; seen[id] = 1; ui.toast(text, 'info'); }

// hostile troops within r of a point, with nothing solid between
function foes(at, r) {
  const P = G.player;
  return G.ents.filter(e => e.kind === 'troop' && e.alive && hostile(e, P) && Math.abs(e.pos.y - at.y) < 2.5 && Math.hypot(e.pos.x - at.x, e.pos.z - at.z) <= r && lineClear(at, e.pos));
}
function hurtAll(list, dmg, by) {
  const was = G.strikeBy; G.strikeBy = by;
  for (const e of list) if (e.alive) { sparks(e.pos, 10, VIOLET, 9, .18, .35); e.hit(dmg, G.player); }
  G.strikeBy = was;
}
function stagger(e, secs) { if (e.duel) secs = Math.min(secs, .6); e.stag = Math.max(e.stag || 0, secs); e.wind = e.follow = 0; sparks(e.pos, 12, GOLD, 8, .16, .35); }

// ---------------------------------------------------------------- Exchange
function exchange(from) {
  const t = tier('exchange'); if (!t) return;
  stacks = exFrom && clock - exAt <= SWITCH ? (from !== exFrom ? Math.min(3, stacks + 1) : clock - exAt < .08 ? stacks : 0) : 0;
  exFrom = from; exAt = clock;
  if (stacks) first('exchange', 'Exchange: change weapons and each change hits harder.');
}
// the blow about to land counts as the change it is
const switching = how => { const t = tier('exchange'); return t && exFrom && exFrom !== how && clock - exAt <= SWITCH ? 1 + (t > 1 ? .14 : .1) * Math.min(3, stacks + 1) : 1; };

// ---------------------------------------------------------------- damage
addDamageMod(how => {
  if (!live()) return 1;
  const P = G.player;
  if (how === 'blade') return (1 + beats * (tier('cadence') > 1 ? .05 : .04)) * switching('blade');
  if (P.weapon > 2) return 1; // a bolt the blade sent back is no shot of the gun's
  const t = tier('redline');
  return (t ? 1 + (P.hot ? 1 : clamp(P.energy, 0, 1)) * (t > 1 ? .5 : .4) : 1) * switching('gun');
});

// ---------------------------------------------------------------- ringing
function mark(e) {
  if (!e?.alive || e.kind !== 'troop') return;
  if (!marks.has(e) && marks.size >= 8) return;
  marks.set(e, clock + RING); sparks(e.pos, 8, VIOLET, 4, .14, .5);
}
function detonate(e) {
  if (!marks.delete(e)) return;
  const big = tier('afterring') > 1, P = G.player;
  flash(e.pos, big ? 4 : 3, VIOLET, .3, true); audio.sfx('clash', { pitch: 1.5 });
  hurtAll(foes(e.pos, big ? 4.5 : 3.5), big ? 45 : 30, 'hush');
  if (G.flags.hush) P.focus = Math.max(P.focus, Math.min(stat('focusMax', 60), P.focus + (big ? 12 : 8)));
}

// ---------------------------------------------------------------- Red Line
function vent() {
  const t = tier('redline'), P = G.player; overAt = hitAt = -9;
  for (const e of foes(P.pos, 5)) stagger(e, 1.5);
  // the gun unlocks once heat is under .3: a master has half that way to fall
  if (t > 1 && P.energy > .3) P.energy = .3 + (P.energy - .3) / 2;
  flash(P.pos, 6, HOT, .35, true); sparks(P.pos, 26, HOT, 12, .2, .5); audio.sfx('wardBreak');
  first('redline', 'Red Line: the gun vents and staggers whoever is close.');
}

// ---------------------------------------------------------------- what the hero did
on('bladeHit', ({ e, kind, finisher }) => {
  if (!live()) return;
  detonate(e); exchange('blade');
  const t = tier('cadence');
  if (t && beatStamp !== clock) { // one beat a swing, however many it reaches
    beatStamp = clock; beatAt = clock;
    if (kind === 'heavy' && beats >= BEATS) {
      beats = 0; const P = G.player, r = t > 1 ? 7 : 5;
      flash(P.pos, r, GOLD, .4, true); sparks(P.pos, 34, GOLD, r * 2.6, .2, .4); audio.sfx('wardBreak', { pitch: 1.4 });
      hurtAll(foes(P.pos, r), stat('bladeDmg', 30) * (t > 1 ? 2 : 1.5), 'blade');
    } else if (beats < BEATS && ++beats === BEATS) first('cadence', 'Cadence: five beats. Land a heavy cut.');
  }
  if (kind === 'heavy') refund = 0;
  if (finisher && has('grip', 'rebate_grip')) refund = clock + 5;
});
on('gunHit', ({ e, weapon }) => {
  if (!live()) return;
  if (weapon > 2) { if (marks.has(e)) detonate(e); else if (has('blade', 'tolling_key')) mark(e); return; }
  hitAt = clock; detonate(e); exchange('gun');
  if (has('gun', 'auger_lens')) {
    if (lens !== e || clock - lensAt > 3) { lens = e; lensN = 1; lensAt = clock; }
    else if (clock - lensAt > .08) { lensN++; lensAt = clock; } // a spread of pellets is one shot
    if (lensN >= 3) { lensN = 0; if (e.alive && e.guard > 0) { breakGuard(e); audio.sfx('clash'); } }
  }
  if (clock - overAt <= .4) vent();
});
on('overheat', () => { if (!live() || !tier('redline')) return; if (clock - hitAt <= 1) vent(); else overAt = clock; });
on('cast', ({ id }) => {
  if (id === 'ward') ward = 0; // the Hush's own shell replaces the token's
  if (!live()) return;
  exchange('hush');
  const t = tier('afterring'); if (!t) return;
  const P = G.player, fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw);
  let n = 0;
  for (const e of foes(P.pos, t > 1 ? 16 : 12)) {
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d <= 5 || (dx * fx + dz * fz) / d > .4) { mark(e); n++; }
  }
  if (n) first('afterring', 'Afterring: strike or shoot someone ringing.');
});
on('dash', () => { if (live() && has('coat', 'turnstile_coat')) { dashUntil = clock + .35; dashed.clear(); } });
on('kill', ({ e, by }) => {
  if (by === 'crew') return; // a companion's kill is not the hero's
  const P = G.player;
  if (!live() || e?.kind !== 'troop' || !has('charm', 'margin_token') || !(P.hp < P.maxHp * .3) || P.ward > 0) return;
  P.ward = P.wardMax = ward = 25; wardUntil = clock + 5;
});
on('hurt', () => { if (beats) beats--; });
extraBonus.push(key => (key === 'heavyCharge' && refund > clock && has('grip', 'rebate_grip') ? -.8 : 0));

// ---------------------------------------------------------------- the chip
function show(text) {
  if (typeof document === 'undefined' || text === shown && (!chip || chip.isConnected)) return;
  if (!chip?.isConnected) {
    const hud = document.getElementById('hud'); if (!hud) return;
    chip = document.createElement('div'); chip.className = 'sigchip'; chip.setAttribute('aria-hidden', 'true'); hud.appendChild(chip);
  }
  shown = text; chip.textContent = text; chip.hidden = !text;
}
function line() {
  const P = G.player, out = [];
  if (beats) out.push(`Cadence ${'◆'.repeat(beats)}${'◇'.repeat(BEATS - beats)}${beats === BEATS ? ' heavy cut' : ''}`);
  if (P.weapon < 3 && (P.hot || P.energy > .2) && tier('redline')) out.push(P.hot ? 'Red Line vented' : `Red Line ${Math.round(P.energy * 100)}%`);
  if (marks.size) out.push(`${tier('afterring') ? 'Afterring' : 'Tolling'}: ${marks.size} ringing`);
  if (stacks && clock - exAt <= SWITCH) out.push(`Exchange ×${stacks}`);
  if (refund > clock) out.push('Rebate: heavy ready');
  if (last) out.push(`Last one: ${Math.round(last.pos.distanceTo(P.pos))} m`);
  return out.join('\n');
}

export function updateSignatures(dt) {
  const P = G.player;
  if (G.zone !== zone || G.rpg !== state || !P?.alive) { resetSignatures(); zone = G.zone; state = G.rpg; }
  if (!live()) return show('');
  clock += dt;
  // Red Line: a held trigger sheds little heat, or no gun would ever come near the limit. Only a shot can overheat.
  if (P.weapon < 3 && !P.hot && P.shootT > .85 && P.energy < .999 && tier('redline')) P.energy = Math.min(.999, P.energy + dt * stat('heatCool', .42) * .8);
  if (beats && clock - beatAt > LAPSE) beats = 0;
  if (ward && clock >= wardUntil) { if (P.wardMax === ward) P.ward = 0; ward = 0; }
  if (clock < dashUntil) for (let i = 0; i < G.ents.length; i++) {
    const e = G.ents[i];
    if (e.kind !== 'troop' || !e.alive || dashed.has(e) || Math.abs(e.pos.y - P.pos.y) > 2 || Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) > 1.4 || !hostile(e, P)) continue;
    dashed.add(e); stagger(e, 1.2);
  }
  if ((scan -= dt) <= 0) {
    scan = .35;
    for (const [e, until] of marks) { if (!e.alive || until <= clock) marks.delete(e); else sparks(e.pos, 3, VIOLET, 2.5, .16, .45); }
    if (beats && !tier('cadence')) beats = 0;
    last = null;
    if (has('visor', 'tally_visor')) {
      let n = 0, one = null;
      for (const e of G.ents) if (e.kind === 'troop' && e.alive && e.alert && hostile(e, P) && e.pos.distanceTo(P.pos) < 45) { n++; one = e; }
      if (n > peak) peak = n;
      if (!n) peak = 0; else if (n === 1 && peak > 1) { last = one; sparks(one.pos, 6, GOLD, 3, .2, .7); flash(one.pos, .9, GOLD, .3); }
    } else peak = 0;
  }
  if ((paint -= dt) <= 0) { paint = .1; show(line()); }
}
export function resetSignatures() {
  const P = G.player; if (ward && P && P.wardMax === ward) P.ward = 0;
  marks.clear(); dashed.clear(); beats = stacks = refund = dashUntil = ward = peak = lensN = 0;
  beatStamp = hitAt = overAt = exAt = lensAt = -9; exFrom = ''; lens = last = null; scan = paint = 0;
  show('');
}
