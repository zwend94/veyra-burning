// The stillblade on foot: light chain, heavy cut, lunge, block and deflect.
import { G, V3, clamp, damp } from './core.js';
import { lineClear, groundAt } from './world.js';
import { inp, down, hit } from './input.js';
import { flash, sparks, shake } from './fx.js';
import { COL, hostile, fling, breakGuard } from './combat.js';
import { eachPerson } from './crowd.js';
import { protectedCrew } from './capital-crew.js';
import { addFocus } from './powers.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { stat, addXp, XP, currentBladeForm, currentBladeColor, bladeMasteryRank, practiceBlade, equippedItem } from './rpg.js';
import { swingSpec, bladeArcContains, bladeForm, bladeColor } from './stillblade-forms.js';
import { memoryKit } from './prologue-state.js';
import { setHeroBlade } from './people.js';
import { bump } from './journal.js';
import { emit, damageFactor } from './combat-events.js';

export const BLADE_SLOT = 3;
const HOLD = .35, CHAIN = .45, DEFLECT = .25, a = V3(), b = V3();
// dur seconds; trail: blade yaw from/to, elevation from/to (unused: people.js draws the arc from the blade itself), strike start/end (matches the swing poses in people.js)
const SWINGS = {
  0: { dur: .42, dmg: 32, reach: 2.6, arc: 55, trail: [1.9, -2, .35, -.25, .2, .5], pitch: 1 },
  1: { dur: .42, dmg: 32, reach: 2.6, arc: 55, trail: [-2, 1.9, -.2, .4, .2, .5], pitch: 1.1 },
  2: { dur: .52, dmg: 48, reach: 2.7, arc: 55, trail: [0, 0, 2.2, -.45, .24, .52], pitch: .85 },
  heavy: { dur: .72, dmg: 70, reach: 3.1, arc: 80, trail: [-2.3, 1.6, .9, -.5, .38, .62], pitch: .65 },
};
let swing = null, lunge = null, press = -1, want = null, wantT = 0, chain = 0, next = 0, blockAt = -9, blockEnd = -9, parried = -9, out = false, armedForm = null;

const foe = e => e.kind === 'troop' && e.alive && (!G.prologueActive || e.prologue) && hostile(e, G.player);
const activeForm = () => memoryKit(G) ? bladeForm() : currentBladeForm();
const activeColor = () => memoryKit(G) ? bladeColor() : currentBladeColor();
const front = () => G.player.camYaw + Math.PI;

function cancel() { const P = G.player; swing = lunge = want = null; press = -1; chain = next = 0; P.combo = 0; P.blocking = false; }
function ignite(dt, on) {
  const P = G.player;
  if (on && P.rig) setHeroBlade(P.rig, activeForm(), activeColor().color);
  const joints = P.rig?.userData.j;
  if (on !== out) { out = on; audio.sfx(on ? 'bladeOn' : 'bladeOff'); }
  P.bladeK = clamp((P.bladeK || 0) + (on ? dt : -dt) / .18, 0, 1);
  if (joints?.blade) { joints.blade.visible = P.bladeK > 0; joints.blade.userData.setOn?.(P.bladeK); }
  if (joints?.bladeOff) { joints.bladeOff.visible = P.bladeK > 0; joints.bladeOff.userData.setOn?.(P.bladeK); }
  audio.blade?.(on, swing ? 1 : 0);
}
// Called whenever the hero is not on foot with a live body
export function stowBlade(dt) { const P = G.player; hit('fire'); cancel(); armedForm = null; P.block = 0; if (out || P.bladeK > 0) ignite(dt, false); }

function lungeAt(B, form) {
  const P = G.player, fx = Math.sin(front()), fz = Math.cos(front());   let best = null, bs = 1e9; const reach = stat('lungeRange', 6.6) * form.profile.lunge;
  for (const e of G.ents) {
    if (!foe(e) || Math.abs(e.pos.y - P.pos.y) > 1.6) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz); if (d > reach) continue;
    const cos = (dx * fx + dz * fz) / (d || 1); if (cos < .8 || !lineClear(P.pos, e.pos)) continue;
    const s = d + (1 - cos) * 20; if (s < bs) { bs = s; best = { dx: dx / (d || 1), dz: dz / (d || 1), d }; }
  }
  if (!best) return null;
  const go = Math.min(reach - 1.6, best.d - 1.6);
  // a longer lunge needs more samples to notice a gap
  if (go > .3 && B.ground && (go > 5 ? [.25, .5, .75, 1] : [.5, 1]).every(k => groundAt(B.p.x + best.dx * go * k, B.p.y + .5, B.p.z + best.dz * go * k) > B.p.y - .8)) lunge = { t: .14, x: best.dx * go / .14, z: best.dz * go / .14 };
  return Math.atan2(best.dx, best.dz);
}
function start(B, type) {
  const P = G.player, form = activeForm(), fresh = next <= 0 || !chain || chain >= form.profile.chain;
  const kind = type === 'heavy' ? 'heavy' : fresh ? 0 : chain;
  chain = kind === 'heavy' ? 0 : kind + 1; P.combo = chain;
  let yaw = front(); if (fresh || kind === 'heavy') yaw = lungeAt(B, form) ?? yaw;
  const base = SWINGS[kind] || SWINGS[1], S = swingSpec(base, form, kind === 'heavy', !G.prologueActive && equippedItem('frame') ? bladeMasteryRank(form) : 0);
  swing = { kind, S, t: 0, yaw, form, done: false, riposte: stat('riposte', 0) > 0 && G.time - parried < 1 }; if (swing.riposte) parried = -9;
  audio.sfx('swing', { pitch: swing.S.pitch });
}
function strike() {
  const P = G.player, { S, kind, yaw, form } = swing, fx = Math.sin(yaw), fz = Math.cos(yaw), col = activeColor().color; let n = 0;
  const candidates = Number.isFinite(form.profile.cap) ? G.ents.filter(foe) : [...G.ents];
  if (Number.isFinite(form.profile.cap)) candidates.sort((a, b) => a.pos.distanceToSquared(P.pos) - b.pos.distanceToSquared(P.pos));
  for (const e of candidates) {
    if (n >= form.profile.cap) break;
    if (!foe(e)) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz), dy = e.pos.y - P.pos.y;
    if (d > S.reach + e.r * .4 || dy < -1.8 || dy > 2.8 || (d > .8 && !bladeArcContains((dx * fx + dz * fz) / d, S.arc, form)) || !lineClear(P.pos, e.pos)) continue;
    a.set(dx / (d || 1), 0, dz / (d || 1)); b.copy(e.pos).addScaledVector(a, -.4); b.y += .2;
    // riposte answers a deflect; the finisher takes an enemy still reeling from something bigger than a cut
    const bonus = Math.max(swing.riposte ? stat('riposteDmg', 1.6) * form.profile.riposte : 1, stat('finisher', 0) > 0 && e.stag > .3 ? stat('finisherDmg', 2.2) : 1);
    if (kind === 'heavy' && e.guard > 0) breakGuard(e);
    const finisher = bonus > 1 && !swing.riposte && e.stag > .3, dealt = stat('bladeDmg', S.dmg) * (typeof kind === 'number' && kind > 0 ? stat('chainDmg', 1) : 1) * bonus * (G.prologueActive ? 1 : damageFactor('blade', e));
    const guard = e.guard; G.strikeBy = 'blade'; e.hit(dealt, P, a.clone()); G.strikeBy = null; if (!G.prologueActive) emit('bladeHit', { e, kind, dmg: dealt, riposte: swing.riposte, finisher }); n++; G.hitT = .12;
    if (guard > 0 && e.guard < guard) { sparks(b, 14, 0xfff0c0, 10, .16, .3); audio.sfx('clash'); continue; }
    sparks(b, 12, col, 9, .2, .35); flash(b, .8, col, .12); audio.sfx('hit', { vol: .6 }); addFocus(6);
    if (kind === 'heavy' && e.type !== 'wisp') fling(e, a.x * 6, 3, a.z * 6, .7, 6, 0);
  }
  let total = n; if (!G.prologueActive) eachPerson(q => {
    if (protectedCrew(q) || total >= form.profile.cap) return;
    const dx = q.x - P.pos.x, dz = q.z - P.pos.z, d = Math.hypot(dx, dz), dy = q.y + 1.1 - P.pos.y;
    if (d > S.reach || Math.abs(dy) > 1.8 || (d > .8 && !bladeArcContains((dx * fx + dz * fz) / d, S.arc, form)) || !lineClear(P.pos, b.set(q.x, q.y + 1.1, q.z))) return;
    q.hit(stat('bladeDmg', S.dmg), P); total++; G.hitT = .12; flash(b, .5, col, .1); audio.sfx('hit', { vol: .5 });
  });
  if (n) { shake.v = Math.min(1, shake.v + (kind === 'heavy' ? .4 : .07)); if (!G.prologueActive && practiceBlade(form)) ui.toast(form.name + ' mastery advanced', 'good'); }
}
// Call from the on-foot update before the body moves. armed: the blade is the chosen weapon.
export function updateMelee(dt, B, armed) {
  const P = G.player, pressed = hit('fire');
  if (armed || out || P.bladeK > 0) ignite(dt, armed);
  if (!armed) { cancel(); armedForm = null; P.block = 0; return; }
  const form = activeForm();
  if (armedForm !== null && armedForm !== form.id) { cancel(); blockAt = blockEnd = parried = -9; }
  armedForm = form.id; P.bladeChainCap = form.profile.chain;
  if (!G.flags.met_blade) { G.flags.met_blade = 1; ui.toast(inp.padOn ? 'Trigger to strike, hold for a heavy cut. Left trigger blocks.' : inp.touch ? 'Fire to strike, hold for a heavy cut. Aim blocks.' : 'Click to strike, hold for a heavy cut. Right mouse blocks.', 'info'); }
  const guard = down('aim') && !G.safe;
  if (guard) {
    // tapping the guard does not reopen the deflect window at once
    if (!P.blocking && G.time - blockEnd > .25) blockAt = G.time;
    swing = lunge = want = null; press = -1; chain = 0;
  } else if (P.blocking) blockEnd = G.time;
  P.blocking = guard; P.block = damp(P.block, guard ? 1 : 0, 18, dt); if (P.block < .01) P.block = 0;
  if (!guard && !G.safe) {
    if (pressed) press = 0;
    if (press >= 0) { press += dt; if (!down('fire')) { want = 'light'; wantT = .4; press = -1; } else if (press >= stat('heavyCharge', HOLD) * form.profile.charge) { want = 'heavy'; wantT = .4; press = -1; } }
    if (want && (!swing || swing.t > .75)) { start(B, want); want = null; } else if (want && (wantT -= dt) <= 0) want = null;
  }
  if (swing) {
    swing.t += dt / swing.S.dur;
    if (!swing.done && swing.t >= (swing.S.trail[4] + swing.S.trail[5]) / 2) { swing.done = true; strike(); }
    if (swing.t >= 1) { swing = null; next = CHAIN; }
  } else if ((next -= dt) <= 0) chain = 0;
  P.combo = chain;
  if (lunge) { B.v.x = lunge.x; B.v.z = lunge.z; if ((lunge.t -= dt) <= 0) { B.v.x = B.v.z = 0; lunge = null; } }
}
export const swinging = () => !!swing;
export const meleeYaw = () => swing ? swing.yaw : G.player.blocking ? front() : null;
export const swingPose = () => swing ? { kind: swing.kind === 3 ? 1 : swing.kind, t: Math.min(1, swing.t) } : null;

// A baton swing landing on the player; d is its unit direction. 'deflect' (timed), 'block', or null if it gets through.
export function guardStrike(d) {
  const P = G.player; if (!P.blocking || !P.alive || G.safe || G.mode !== 'foot') return null;
  const form = activeForm(), col = activeColor().color, y = front(), h = Math.hypot(d.x, d.z) || 1; if (-(d.x * Math.sin(y) + d.z * Math.cos(y)) / h < form.profile.guardArc) return null;
  const timed = G.time - blockAt <= stat('deflectWindow', DEFLECT) * form.profile.deflect; a.copy(P.pos).addScaledVector(d, -.8); a.y += .2;
  if (timed) { parried = G.time; if (!G.prologueActive) { bump('deflects'); addXp(XP.deflect, 'deflect'); } addFocus(18); if (!G.prologueActive) emit('deflect', { own: null, melee: true }); flash(a, 1.2, col, .14); if (!G.prologueActive && practiceBlade(form)) ui.toast(form.name + ' mastery advanced', 'good'); }
  sparks(a, timed ? 16 : 8, col, timed ? 12 : 7, .2, .35); audio.sfx(timed ? 'deflect' : 'clash'); shake.v = Math.min(1, shake.v + .08);
  return timed ? 'deflect' : 'block';
}
// A shot about to reach the player: true if the blade stopped it. d is its unit direction of travel.
export function guardBolt(bt, d) {
  const P = G.player; if (!P.blocking || !P.alive || G.safe || G.mode !== 'foot') return false;
  const form = activeForm(), col = activeColor().color, y = front(), h = Math.hypot(d.x, d.z) || 1; if (-(d.x * Math.sin(y) + d.z * Math.cos(y)) / h < form.profile.guardArc) return false;
  if (G.time - blockAt <= stat('deflectWindow', DEFLECT) * form.profile.deflect) {
    parried = G.time; if (!G.prologueActive) { bump('deflects'); addXp(XP.deflect, 'deflect'); }
    const o = bt.own; if (!G.prologueActive) emit('deflect', { own: o, melee: false }); if (o?.alive && o.pos) a.copy(o.pos).sub(bt.p).normalize(); else a.copy(d).negate();
    bt.v.copy(a).multiplyScalar(Math.max(90, bt.v.length())); bt.own = P; bt.fac = 'player'; bt.col.set(COL.player).multiplyScalar(3.2); bt.dmg = Math.max(30, bt.dmg * 3) * (stat('deflectAim', 0) > 0 ? 1.5 : 1); bt.l = 1.6; bt.t = 0; bt.home = null;
    sparks(bt.p, 14, col, 12, .2, .35); flash(bt.p, 1.2, col, .14); audio.sfx('deflect'); addFocus(18); if (!G.prologueActive && practiceBlade(form)) ui.toast(form.name + ' mastery advanced', 'good');
    if(G.prologueActive&&G.flags.prologue==='reliefDeflectShot'&&o?.prologue)emit('memory-projectile-guard',{id:'deflect',owner:o,bolt:bt});
  } else { const o=bt.own; bt.on = false; sparks(bt.p, 7, col, 7, .16, .3); audio.sfx('clash', { vol: .7 }); shake.v = Math.min(1, shake.v + .05);
    if(G.prologueActive&&G.flags.prologue==='reliefBlockShot'&&o?.prologue)emit('memory-projectile-guard',{id:'block',owner:o,bolt:bt});
  }
  return true;
}
