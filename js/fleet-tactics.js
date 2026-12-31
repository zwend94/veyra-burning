// How capital ships move and fight together: the places of each formation, what every order means at the
// wheel, and the commander who gives those orders to a fleet that is not yours. A commander looks before
// it closes, brings its weight to one ship at a time, keeps something back, and leaves a lost fight.
import { V3 } from './core.js';
import { hostile } from './combat.js';

const _a = V3(), _b = V3();
const side = i => (i % 2 ? 1 : -1), rank = i => Math.floor(i / 2) + 1;
// Offsets from the flagship: x to starboard, z astern, in metres. i is the place among n ships.
const PLACES = {
  line: (i, n, s) => [side(i) * rank(i) * s, 0, 0],
  wedge: (i, n, s) => [side(i) * rank(i) * s * .85, 0, rank(i) * s * .8],
  screen: (i, n, s) => [side(i) * (rank(i) - .5) * s * .9, 0, -s * 1.9 - (i % 3) * 90],
  carrier: (i, n, s) => { const a = (i + .5) / n * Math.PI * 2; return [Math.sin(a) * s * 1.5, 0, -Math.cos(a) * s * 1.5]; },
  pickets: (i, n, s) => { const a = i / n * Math.PI * 2; return [Math.sin(a) * (s + 1500), 0, -Math.cos(a) * (s + 1500)]; },
  column: (i, n, s) => [0, 0, (i + 1) * s * 1.35],
};
export const formationPlace = (form, i, n, lead) => (PLACES[form] || PLACES.wedge)(i, Math.max(1, n), 380 + lead.r + (i % 3) * 20);
// Where that place is in the world now.
export function placeOf(form, i, n, lead, out) { const [x, y, z] = formationPlace(form, i, n, lead); return out.set(x, y + ((i % 3) - 1) * 40, z).applyQuaternion(lead.q).add(lead.at); }

const nearest = (from, list) => { let best = null, bd = Infinity; for (const o of list) { const d = o.at.distanceToSquared(from); if (d < bd) { bd = d; best = o; } } return best; };
export const strength = list => list.reduce((sum, v) => sum + (v.alive && !v.disabled && !v.struck ? v.rank ** 1.6 * (.35 + .65 * (v.hullShare ?? 1)) * (.4 + .6 * (v.guns ?? 1)) : 0), 0);
// The ship to break first: hurt, close and able to hurt you, in that order of worth.
export function priority(from, list) {
  let best = null, bs = -Infinity;
  for (const o of list) { const s = (1 - (o.hullShare ?? 1)) * 2.2 + (o.guns ?? 1) * .5 + o.rank * .16 + (o.role === 'carrier' ? .5 : 0) - o.at.distanceTo(from) / 3500; if (s > bs) { bs = s; best = o; } }
  return best;
}

// Turn an order into a place to steer for. ctx: { lead, foes, form, index, count, rally, ward, craft }
export function steerBy(v, order, ctx) {
  const { lead, foes } = ctx, target = v.target?.alive && !v.target.struck ? v.target : null, enemy = target || nearest(v.at, foes); v.match = null; v.want = 1; v.face = null; v.goal ||= V3();
  const follow = () => { placeOf(ctx.form, ctx.index, ctx.count, lead, v.goal); v.match = lead.speed; v.face = lead.heading; const off = v.at.distanceTo(v.goal); if (off > 700) v.want = v.rush ? Math.min(v.rush, 1 + off / 900 + lead.speed / v.max) : 1.15; };
  const keepOff = ctx.standoff || (v.rank >= 2 ? 1250 + v.r * .5 : 850);
  // Close to gun range, then lie across the enemy so that the broadside bears.
  const engage = t => {
    _a.copy(v.at).sub(t.at).setY(0); const d = _a.length() || 1; _a.divideScalar(d); v.swing ||= v.id.charCodeAt(v.id.length - 1) % 2 ? 1 : -1;
    _b.set(-_a.z * v.swing, 0, _a.x * v.swing); const want = keepOff + t.r * .4;
    if (d > want * 1.35) v.goal.copy(t.at).addScaledVector(_a, want * .95); else { v.goal.copy(t.at).addScaledVector(_a, want).addScaledVector(_b, 900); v.want = .7; }
    v.goal.y = t.at.y + (v.index % 3 - 1) * 45;
  };
  if (order === 'retreat') { v.goal.copy(v.at); if (enemy) v.goal.sub(enemy.at).setY(0).normalize().multiplyScalar(6000).add(v.at); else if (lead && lead !== v) return follow(); v.want = 1.15; return; }
  if (order === 'rally') { if (ctx.rally) { v.goal.copy(ctx.rally); return; } if (lead && lead !== v) follow(); return; }
  if (order === 'attack') { if (enemy) return engage(enemy); if (lead && lead !== v) follow(); return; }
  if (order === 'flank') {
    if (!enemy) { if (lead && lead !== v) follow(); return; }
    // Round to the stern first, wide of the guns; then fight from there.
    _a.set(0, 0, 1).applyQuaternion(enemy.q); _b.copy(v.at).sub(enemy.at).setY(0).normalize();
    if (_a.dot(_b) > .35) return engage(enemy);
    v.swing ||= v.id.charCodeAt(v.id.length - 1) % 2 ? 1 : -1;
    v.goal.copy(enemy.at).addScaledVector(_a, 1500 + enemy.r).add(_b.set(v.swing, 0, 0).applyQuaternion(enemy.q).multiplyScalar(2300)); v.want = 1.15; return;
  }
  if (order === 'patrol') { const at = ctx.rally || lead?.at || v.at, a = (ctx.time || 0) * .035 + ctx.index * 2.1; v.goal.set(at.x + Math.cos(a) * 2300, at.y, at.z + Math.sin(a) * 2300); v.want = .75; return; }
  if (order === 'intercept') { const c = ctx.craft?.[0]; if (c) { v.goal.copy(c.pos).setY(lead ? lead.at.y : v.at.y); v.want = 1.1; return; } if (lead && lead !== v) follow(); return; }
  const ward = order === 'protect' ? ctx.ward || lead : lead;
  if ((order === 'defend' || order === 'protect') && ward && ward !== v) {
    // Between the ship you are keeping and whatever is coming for it.
    const threat = nearest(ward.at, foes); if (!threat) return follow();
    _a.copy(threat.at).sub(ward.at).setY(0).normalize(); _b.set(-_a.z, 0, _a.x);
    v.goal.copy(ward.at).addScaledVector(_a, ward.r + v.r + 420).addScaledVector(_b, (ctx.index - (ctx.count - 1) / 2) * (v.r * 2 + 260)); v.match = ward.speed || 0; return;
  }
  if (order === 'reserve' && lead && lead !== v) { v.goal.set((ctx.index - (ctx.count - 1) / 2) * 520, 0, lead.r + 2100).applyQuaternion(lead.q).add(lead.at); v.match = lead.speed; v.face = lead.heading; return; }
  if (lead && lead !== v) return follow();
  v.goal.copy(v.at);
}

// ---------------------------------------------------------------- a fleet with a mind of its own
// style: caution 0..1 (how early it gives up), guile 0..1 (how much it hides and flanks), reserve 0..1.
export function createCommander({ battle, wings, faction, style = {}, anchor = null, onPhase = () => {}, rand = Math.random }) {
  const { caution = .5, guile = .5, reserve = .3, prey = false } = style;
  let phase = 'probe', clock = 0, beat = 0, first = 0, focusOn = null, held = 0;
  const mine = () => battle.vessels.filter(v => v.faction === faction && v.alive && !v.struck && v.role !== 'ward');
  const set = next => { if (next === phase) return; phase = next; clock = 0; onPhase(next); };
  function assign() {
    const all = mine(), fit = all.filter(v => !v.disabled).sort((a, b) => b.rank - a.rank || (a.id < b.id ? -1 : 1)); if (!fit.length) return;
    const lead = fit[0], enemies = battle.foes(lead), now = strength(fit); first ||= now;
    const odds = now / Math.max(.1, strength(enemies)), gap = enemies.length ? Math.min(...enemies.map(o => o.at.distanceTo(lead.at))) : Infinity;
    if (phase !== 'withdraw' && enemies.length && (now < first * (.18 + caution * .3) && odds < .8)) set('withdraw');
    else if (phase === 'probe' && enemies.length && (gap < 2600 + guile * 500 || clock > 22 || lead.sinceHit < 5)) set('press');
    else if (phase === 'press' && enemies.length && (enemies.some(o => o.hullShare < .55 || o.power < 1) || now < first * .75 || clock > 45)) set('commit');
    else if (!enemies.length && phase !== 'withdraw') set('probe');
    // One ship at a time takes the whole weight of the fleet.
    if (!focusOn?.alive || focusOn.struck || !enemies.includes(focusOn) || clock % 18 < 1.6) focusOn = (prey && rand() < .7 && priority(lead.at, enemies.filter(o => o.role === 'ward'))) || priority(lead.at, enemies);
    const rest = fit.slice(1); held = phase === 'commit' || phase === 'withdraw' ? 0 : Math.floor(rest.length * reserve);
    const runners = guile > .35 ? rest.filter(v => v.rank <= 2).slice(0, Math.max(0, Math.ceil((rest.length - held) * guile * .6))) : [];
    lead.order = phase === 'withdraw' ? 'retreat' : phase === 'probe' && anchor ? 'rally' : 'attack';
    rest.forEach((v, i) => {
      v.order = phase === 'withdraw' ? 'retreat' : i >= rest.length - held && !runners.includes(v) ? 'reserve' : phase === 'probe' ? (v.rank === 1 ? 'patrol' : 'escort') : runners.includes(v) ? 'flank' : v.role === 'carrier' ? 'reserve' : 'attack';
    });
    for (const v of fit) {
      v.lead = lead; v.target = phase === 'probe' ? null : focusOn;
      // Blind it, stop it, then break it.
      v.focus = !focusOn ? null : focusOn.emitters > 0 && rand() < .5 ? 'shields' : focusOn.power > 0 && (phase === 'commit' || guile > .6) ? 'engines' : focusOn.guns > 0 ? 'guns' : 'core';
      if (v.wing.length) wings?.order(v, phase === 'withdraw' ? 'recall' : phase === 'probe' ? 'screen' : v.role === 'carrier' || phase === 'commit' ? 'attack' : 'defend');
    }
  }
  function update(dt, time) {
    clock += dt; if ((beat -= dt) <= 0) { beat = 1.5; assign(); }
    const fit = mine().filter(v => !v.disabled), lead = fit.find(v => v.lead === v) || fit[0]; if (!lead) return;
    const rest = fit.filter(v => v !== lead), foes = battle.foes(lead), craft = battle.craft.filter(e => hostile({ faction, angry: true }, e)).sort((a, b) => a.pos.distanceToSquared(lead.at) - b.pos.distanceToSquared(lead.at));
    fit.forEach((v, i) => { v.index = i; steerBy(v, v.order, { lead, foes, form: guile > .6 ? 'wedge' : 'line', index: Math.max(0, rest.indexOf(v)), count: rest.length, rally: v === lead && phase === 'probe' ? anchor : null, time, craft }); });
  }
  return { update, get phase() { return phase; }, get target() { return focusOn; }, get held() { return held; }, get spent() { return first ? 1 - strength(mine()) / first : 0; }, mine, withdraw: () => set('withdraw') };
}
