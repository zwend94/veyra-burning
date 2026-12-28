// Silencers: Dominion adept-hunters with a violet stillblade. One joins the ground hunt at wanted level 5 and never enters a mission.
// They turn frontal shots and cuts aside, dash in, strike in short chains and then step back, which is the moment to answer.
// A heavy cut opens their guard, a timed deflect staggers them, the Hush moves them half as far, and running and hiding still works.
// combat.js calls these from the troop code: arm at spawn, parry on a hit, walk and tick while it hunts, pose after the walk.
import { G, clamp, rand, angDelta } from './core.js';
import { lineClear, groundAt } from './world.js';
import { LOOKS } from './people.js';
import { bolt, flash, sparks, particle } from './fx.js';
import { BLADE_SLOT, guardStrike, swingPose } from './melee.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const VIOLET = 0xa56bff, REACH = 2.7, WIND = .42, FOLLOW = .3, DASH = [3.4, 9], DASHT = .22;
export const HP = 320, LOOK = { ...LOOKS.officer, hero: false, grunt: false, coat: 0x1b1922, coat2: 0x4b3a68, trousers: 0x16151b, sash: 0x7a4fd0, scarf: 0x2a2436, hat: 'hood', hatColor: 0x1b1922, hair: 0x14131a, armor: 1, height: 1.9, build: .98, gun: false, blade: VIOLET };
// Sparring partners of the Collegium's fencing society use the same school of fighting. Lower ranks hit softer, guard less and rest longer.
export const RANKS = [
  { name: 'Pell, first year', hp: 90, dmg: .35, guard: .35, rest: 1.9, col: 0x7fd6d0, look: 'tobin', pay: 120 },
  { name: 'Mistress Arden', hp: 150, dmg: .5, guard: .5, rest: 1.5, col: 0x9ad06a, look: 'wenna', pay: 220 },
  { name: 'The Twins\' Brother', hp: 210, dmg: .7, guard: .62, rest: 1.25, col: 0xff8a3a, look: 'rebel', pay: 380 },
  { name: 'Provost Ilk', hp: 280, dmg: .85, guard: .7, rest: 1.05, col: 0xf2f0e0, look: 'oriel', pay: 600 },
  { name: 'A visitor, unnamed', hp: 340, dmg: 1, guard: .78, rest: .9, col: VIOLET, look: 'silencer', pay: 1000 },
];
export const partner = n => { const k = RANKS[n | 0]; return k.look === 'silencer' ? LOOK : { ...(LOOKS[k.look] || LOOKS.rebel), gun: false, blade: k.col }; };
const TAUNT = ['You are very loud, little listener.', 'Hold still. It is quicker.', 'They told me you were taller.', 'I can hear you thinking about the exit.'];
const LEAVE = ['One quiet voice fewer. Send another.', 'Signal lost. Hold the perimeter.'];
let next = 0;

// Called by heatTick: is it time for one to come?
export const due = () => G.heat > 4 && G.time > next && !G.freeHere && !G.api.busy?.() && !G.ents.some(e => e.type === 'silencer' && e.alive);
export function arrive(e) { next = G.time + 75; e.heatSpawn = true; audio.sfx('bladeOn', { pitch: .7 }); ui.radio('Silencer', TAUNT[Math.floor(Math.random() * TAUNT.length)]); ui.toast('A Silencer has joined the hunt', 'bad'); }
export function fell(e) {
  // the hunt loses its nerve for a while
  next = G.time + 120; flash(e.pos, 3, VIOLET, .4, true); audio.sfx('bladeOff', { pitch: .7 }); ui.radio('Dominion control', LEAVE[Math.floor(Math.random() * LEAVE.length)]); G.heat = Math.min(G.heat, 2.4);
}
export function arm(e, rank) { const k = RANKS[rank], col = k ? k.col : VIOLET; const b = e.group.userData.j.blade; e.duel = { wind: 0, follow: 0, left: 0, dash: 0, rest: 1, open: 0, n: 0, col, dmg: k ? k.dmg : 1, guard: k ? k.guard : .8, slow: k ? k.rest : 1 }; if (b) { b.visible = true; b.userData.setOn?.(1); } }

// What gets through its guard. dir is the way the hit travels, own who sent it.
export function parry(e, dmg, own, dir) {
  const q = e.duel; if (!dir || !(dmg > 0)) return dmg;
  const front = dir.x * Math.sin(e.yaw) + dir.z * Math.cos(e.yaw) < -.3; if (!front || q.wind > 0 || q.follow > 0 || q.open > 0 || e.stag > .3 || e.thrown > 0) return dmg;
  const cut = own === G.player && G.player.weapon === BLADE_SLOT;
  if (cut && swingPose()?.kind === 'heavy') { q.open = 1.3; e.stag = 1.2; q.left = 0; sparks(e.pos, 22, q.col, 11, .2, .4); audio.sfx('clash', { pitch: .7 }); return dmg * .6; }
  if (Math.random() > q.guard - (cut ? .1 : 0)) return dmg;
  e.block = .3; sparks(e.pos, 12, q.col, 10, .18, .3); audio.sfx(cut ? 'clash' : 'deflect', { vol: .7, pitch: .8 });
  if (!cut && own === G.player && Math.random() < .3) { const p = G.player.pos.clone().sub(e.pos).normalize(); bolt(e.pos.clone().addScaledVector(p, .9), p, 85, { dmg: 9, own: e, fac: e.faction, col: q.col, w: .07, len: 1.2, life: 1.2 }); }
  return 0;
}
// Speed and heading over the walk code. to is the flat direction to the target and is changed in place; returns the speed.
export function walk(e, to, d) {
  const q = e.duel;
  if (e.stag > .3 || q.wind > 0) return 0;
  if (q.dash > 0) return 24;
  if (q.follow > 0) return 1.5;
  if (!e.see) return 5.8;
  if (q.rest > 0) { const s = e.side * .8, x = to.x, z = to.z, k = d < 4.5 ? -1 : d > 7 ? 1 : 0; to.set(x * k + z * s, 0, z * k - x * s); return 3; } // circles out of reach between attacks
  return d < 1.7 ? 0 : 6;
}
export function tick(e, t, dt) {
  const q = e.duel, P = G.player, dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz), level = Math.abs(t.pos.y - e.pos.y) < 1.8;
  for (const k of ['follow', 'open']) q[k] = Math.max(0, q[k] - dt); e.block = Math.max(0, (e.block || 0) - dt);
  if (e.stag > .3 || (t === P && G.safe)) { q.wind = q.dash = 0; return; }
  if (q.dash > 0) {
    q.dash -= dt; particle(e.pos.x, e.pos.y, e.pos.z, 0, 0, 0, q.col, .5, .25);
    if (d < 2 || q.dash <= 0) { q.dash = 0; e.b.v.x *= .2; e.b.v.z *= .2; q.wind = .2; q.kind = 0; }
    return;
  }
  if (q.wind > 0) {
    if ((q.wind -= dt) > 0) return;
    q.wind = 0; q.follow = FOLLOW; q.left--; audio.sfx('swing', { pitch: .75 });
    if (d < REACH && level && Math.abs(angDelta(e.yaw, Math.atan2(dx, dz))) < 1 && lineClear(e.pos, t.pos)) {
      const a = t.pos.clone().set(dx / (d || 1), 0, dz / (d || 1)), heavy = q.kind === 'heavy', stop = t === P && guardStrike(a);
      if (stop === 'deflect') { e.stag = 1.5; q.left = 0; q.open = 1.5; q.rest = 1; }
      else if (stop) { if (heavy) t.hit(8 * q.dmg, e, a); }                      // a plain block lets a little of the heavy cut through
      else { sparks(t.pos, 12, q.col, 9, .16, .3); t.hit((heavy ? 26 : 15) * q.dmg, e, a); }
    }
    if (q.left <= 0) q.rest = rand(1.1, 1.9) * q.slow;
    return;
  }
  if (q.follow > 0) return;
  if (q.rest > 0) { q.rest -= dt; if (q.rest <= 0) q.left = 1 + Math.floor(Math.random() * 3); return; }
  if (!e.see || !level) return;
  if (d < REACH - .5) { q.kind = q.left === 1 && Math.random() < .5 ? 'heavy' : q.n++ % 2; q.wind = q.kind === 'heavy' ? WIND * 1.5 : q.follow ? WIND * .7 : WIND; if (q.kind === 'heavy') { flash(e.pos, 1.4, q.col, .25); audio.sfx('bladeOn', { pitch: 1.3, vol: .5 }); } }
  else if (d > DASH[0] && d < DASH[1] && G.time > (q.again || 0) && floor(e, dx / d, dz / d, d)) { q.dash = DASHT; q.again = G.time + rand(3, 5); flash(e.pos, 1.6, q.col, .2); audio.sfx('push', { vol: .4, pitch: 1.3 }); }
}
// No dashing over an edge or through a wall
const floor = (e, x, z, d) => lineClear(e.pos, e.pos.clone().set(e.pos.x + x * d, e.pos.y, e.pos.z + z * d)) && [.35, .7, 1].every(k => Math.abs(groundAt(e.b.p.x + x * d * k, e.b.p.y + .6, e.b.p.z + z * d * k) - e.b.p.y) < .6);
// Extra animation state for animatePerson
export function pose(e) {
  const q = e.duel, kind = q.kind ?? 0, total = kind === 'heavy' ? WIND * 1.5 : WIND;
  return { blade: 1, block: e.block > 0 ? 1 : 0, swing: q.wind > 0 ? { kind, t: clamp((1 - q.wind / total) * .38, 0, .38) } : q.follow > 0 ? { kind, t: .4 + .6 * (1 - q.follow / FOLLOW) } : null, stagger: e.stag > .3 ? 1 : 0 };
}
