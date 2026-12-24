// The Hush: focus, push, pull and the long leap. On foot only.
import { G, V3 } from './core.js';
import { lineClear, raycast } from './world.js';
import { inp, hit } from './input.js';
import { flash, particle, sparks, shake } from './fx.js';
import { hostile, fling, breakGuard } from './combat.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { stat } from './rpg.js';

const RANGE = 14, CONE = Math.cos(Math.PI / 6), PUSH = { cost: 30, cd: 1.2, dmg: 20, slam: 35, speed: 15 }, PULL = { cost: 25, cd: 1.5 }, LEAP = { cost: 20, dist: 14, up: 6 };
const COL = 0x8fe8ff, a = V3(), b = V3(), c = V3();

export function addFocus(n) {
  const P = G.player; if (!G.flags.hush || P.focus >= P.focusMax) return;
  P.focus = Math.min(P.focusMax, P.focus + n); if (P.focus >= P.focusMax) audio.sfx('focus', { vol: .5 });
}
export function tickPowers(dt) {
  const P = G.player; P.pushCd = Math.max(0, P.pushCd - dt); P.pullCd = Math.max(0, P.pullCd - dt); P.castT = Math.max(0, (P.castT || 0) - dt);
  if (G.flags.hush && P.alive) addFocus(stat('focusRegen', 2) * dt);
}
function spend(n) {
  const P = G.player; n = stat('focusCost', n); if (P.focus >= n) { P.focus -= n; return true; }
  audio.sfx('empty', { vol: .4 }); ui.toast('Not enough focus', 'info'); return false;
}
// Hostile troops in the cone ahead of the camera, nearest first
function targets() {
  const P = G.player, fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw), out = [];
  for (const e of G.ents) {
    if (e.kind !== 'troop' || !e.alive || !hostile(e, P)) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > RANGE || Math.abs(e.pos.y - P.pos.y) > 5 || (dx * fx + dz * fz) < d * CONE || !lineClear(a.copy(P.pos).setY(P.pos.y + .4), e.pos)) continue;
    out.push({ e, d, x: dx / (d || 1), z: dz / (d || 1) });
  }
  return out.sort((p, q) => p.d - q.d);
}
function cast(col) {
  const P = G.player; P.castT = .35; const fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw);
  flash(a.set(P.pos.x + fx * 1.6, P.pos.y + .3, P.pos.z + fz * 1.6), 3.5, col, .3, true); return [fx, fz];
}
function push() {
  const P = G.player; if (P.pushCd > 0 || !spend(PUSH.cost)) return;
  P.pushCd = PUSH.cd; const list = targets(), [fx, fz] = cast(COL); audio.sfx('push'); shake.v = Math.min(1, shake.v + .2);
  for (let i = 0; i < 40; i++) { const an = Math.atan2(fx, fz) + (Math.random() - .5) * Math.PI / 3, s = 18 + Math.random() * 16; particle(P.pos.x + fx, P.pos.y + (Math.random() - .5) * 1.2, P.pos.z + fz, Math.sin(an) * s, (Math.random() - .3) * 4, Math.cos(an) * s, COL, .35, .4, 0, 2); }
  for (const { e, d, x, z } of list) {
    const k = 1 - .35 * d / RANGE, v = stat('pushForce', PUSH.speed) * k; flash(e.pos, 1.8, COL, .3, true); e.hit(PUSH.dmg, P);
    if (e.type === 'wisp') { if (e.alive) { if (raycast(e.pos, b.set(x, 0, z), 6) < 6) { sparks(e.pos, 14, COL, 9, .2, .4); e.hit(PUSH.slam, P); } e.fl.set(x * v, 3, z * v); e.stag = 1.1; } }
    else fling(e, x * v, 5, z * v, 1.1, 4, PUSH.slam);
  }
}
function pull() {
  const P = G.player; if (P.pullCd > 0) return;
  const t = targets()[0]; if (!t) { P.pullCd = .3; return; }
  if (!spend(PULL.cost)) return;
  P.pullCd = PULL.cd; const { e, d, x, z } = t; cast(0xc9a8ff); audio.sfx('pull'); flash(e.pos, 2.4, COL, .35, true);
  for (let i = 0; i < 16; i++) { c.copy(e.pos).lerp(P.pos, i / 16); particle(c.x, c.y, c.z, -x * 9, 0, -z * 9, COL, .3, .3); }
  e.alert = e.angry = true; if (e.guard > 0) breakGuard(e);
  const go = Math.max(0, d - 1.8);
  if (e.type === 'wisp') { e.fl.set(-x * go * 2.6, (P.pos.y + .4 - e.pos.y) * 2.6, -z * go * 2.6); e.stag = stat('pushForce', 1.4); }
  else { const vy = 4 + Math.max(0, P.pos.y - e.pos.y) * 2, air = 2 * vy / 22; fling(e, -x * go / air, vy, -z * go / air, stat('pushForce', 1.3), 25, 0); }
}
export function updatePowers() {
  const P = G.player; if (!G.flags.hush || G.safe) return;
  if (!G.flags.met_hush) { G.flags.met_hush = 1; ui.toast(inp.padOn ? 'Y pushes, right stick click pulls. Tap jump twice to leap.' : inp.touch ? 'Tap jump twice to leap.' : 'F pushes, R pulls. Tap jump twice to leap.', 'info'); }
  if (hit('push')) push(); if (hit('pull')) pull();
}
// A second jump press soon after the first, in the air, throws one long leap. Returns after setting P.leap.
export function tryLeap(B, pressed, dx, dz, moving) {
  const P = G.player; if (B.ground) { P.leapUsed = false; P.leap = null; }
  if (!pressed) return;
  const quick = G.time - (P.tapT ?? -9) < .35; P.tapT = G.time;
  const cost = stat('focusCost', LEAP.cost);
  if (!G.flags.hush || !quick || B.ground || P.leapUsed || P.focus < cost) return;
  P.focus -= cost; P.leapUsed = true;
  if (!moving) { dx = -Math.sin(P.camYaw); dz = -Math.cos(P.camYaw); }
  const vy = Math.sqrt(44 * stat('leapHeight', LEAP.up)), v = LEAP.dist / (2 * vy / 22); B.v.y = vy; P.leap = { x: dx * v, z: dz * v };
  flash(a.copy(B.p).setY(B.p.y + .1), 2.6, COL, .35, true); sparks(a, 20, COL, 8, .2, .4); audio.sfx('push', { vol: .5, pitch: 1.5 });
}
