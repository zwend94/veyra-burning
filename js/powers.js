// The Hush: focus, push, pull, the long leap and the learned powers picked with next and thrown with cast. On foot only.
import { THREE, G, V3 } from './core.js';
import { lineClear, raycast, groundAt } from './world.js';
import { inp, hit } from './input.js';
import { flash, particle, sparks, shake } from './fx.js';
import { hostile, fling, breakGuard } from './combat.js';
import { eachPerson } from './crowd.js';
import { tryLift, throwHeld, dropHeld } from './loose.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { stat, rank, active, skill } from './rpg.js';
import { hushAvailable, memoryKit } from './prologue-state.js';
import { DISCIPLINES, prepareDiscipline, createDisciplineTimers, advanceDisciplineTimers, clearDisciplineTimers, strideFactor, descentFloor, unshieldedFactor } from './hush-disciplines.js';
import { emit } from './combat-events.js';

const RANGE = 14, CONE = Math.cos(Math.PI / 6), PUSH = { cost: 30, cd: 1.2, dmg: 20, slam: 35, speed: 15 }, PULL = { cost: 25, cd: 1.5 }, LEAP = { cost: 20, dist: 14, up: 6 };
const COL = 0x8fe8ff, a = V3(), b = V3(), c = V3();

export function addFocus(n) {
  const P = G.player; if (!hushAvailable(G) || P.focus >= P.focusMax) return;
  P.focus = Math.min(P.focusMax, P.focus + n); if (P.focus >= P.focusMax) audio.sfx('focus', { vol: .5 });
}
export function tickPowers(dt) {
  const P = G.player; P.pushCd = Math.max(0, P.pushCd - dt); P.pullCd = Math.max(0, P.pullCd - dt); P.castT = Math.max(0, (P.castT || 0) - dt);
  if (hushAvailable(G) && P.alive) addFocus(stat('focusRegen', 2) * dt);
  tickCast(dt);
}
function spend(n) {
  const P = G.player; n = stat('focusCost', n); if (P.focus >= n) { P.focus -= n; return true; }
  audio.sfx('empty', { vol: .4 }); ui.toast('Not enough focus', 'info'); return false;
}
// Hostile troops in the cone ahead of the camera, nearest first
function targets() {
  const P = G.player, fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw), out = [];
  for (const e of G.ents) {
    if (e.kind !== 'troop' || !e.alive || G.prologueActive && !e.prologue || !hostile(e, P)) continue;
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
  const P = G.player; if (P.pushCd > 0 || !spend(PUSH.cost)) return; emit('cast', { id: 'push' });
  P.pushCd = PUSH.cd; const list = targets(), [fx, fz] = cast(COL); audio.sfx('push'); shake.v = Math.min(1, shake.v + .2);
  if (G.holding) { throwHeld(); return; } // all of it goes into the thing in the air
  for (let i = 0; i < 40; i++) { const an = Math.atan2(fx, fz) + (Math.random() - .5) * Math.PI / 3, s = 18 + Math.random() * 16; particle(P.pos.x + fx, P.pos.y + (Math.random() - .5) * 1.2, P.pos.z + fz, Math.sin(an) * s, (Math.random() - .3) * 4, Math.cos(an) * s, COL, .35, .4, 0, 2); }
  if (!G.prologueActive) eachPerson(q => {
    const dx = q.x - P.pos.x, dz = q.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d <= RANGE && Math.abs(q.y + 1.1 - P.pos.y) <= 3 && dx * fx + dz * fz >= d * CONE && lineClear(a.copy(P.pos).setY(P.pos.y + .4), b.set(q.x, q.y + 1.1, q.z))) q.hit(PUSH.dmg * 1.6, P);
  });
  for (const { e, d, x, z } of list) {
    const k = 1 - .35 * d / RANGE, v = stat('pushForce', PUSH.speed) * k; flash(e.pos, 1.8, COL, .3, true); e.hit(PUSH.dmg, P);
    if (e.type === 'wisp') { if (e.alive) { if (raycast(e.pos, b.set(x, 0, z), 6) < 6) { sparks(e.pos, 14, COL, 9, .2, .4); e.hit(PUSH.slam, P); } e.fl.set(x * v, 3, z * v); e.stag = 1.1; } }
    else fling(e, x * v, 5, z * v, 1.1, 4, PUSH.slam);
    if (memoryKit(G) && G.flags.prologue === 'reliefPush' && e.alive) {
      const motion = e.type === 'wisp' ? e.fl : e.b.v, speed = Math.hypot(motion.x, motion.z);
      if (speed > .05) emit('memory-displacement', { id: 'push', e, x: motion.x / speed, z: motion.z / speed });
    }
  }
}
function pull() {
  const P = G.player; if (G.holding) { dropHeld(); P.pullCd = .3; return; }
  if (P.pullCd > 0) return;
  // a loose thing comes instead when no enemy is there to take, or it lies closer to the aim line
  const t = targets()[0], fx = -Math.sin(P.camYaw), fz = -Math.cos(P.camYaw), got = memoryKit(G) ? null : tryLift(t ? t.x * fx + t.z * fz : CONE, () => spend(PULL.cost));
  if (got) { P.pullCd = PULL.cd; cast(0xc9a8ff); audio.sfx('pull'); if (!G.flags.met_lift) { G.flags.met_lift = 1; ui.toast(inp.padOn || inp.touch ? 'Push throws it, pull again sets it down' : 'F throws it, R sets it down', 'info'); } }
  if (got !== null) return;
  // a pull with no one there still shows an answer during the opening lesson
  if (!t) { P.pullCd = .3; if (memoryKit(G)) { cast(0xc9a8ff); audio.sfx('pull'); } return; }
  if (!spend(PULL.cost)) return; emit('cast', { id: 'pull' });
  P.pullCd = PULL.cd; const { e, d, x, z } = t; cast(0xc9a8ff); audio.sfx('pull'); flash(e.pos, 2.4, COL, .35, true);
  for (let i = 0; i < 16; i++) { c.copy(e.pos).lerp(P.pos, i / 16); particle(c.x, c.y, c.z, -x * 9, 0, -z * 9, COL, .3, .3); }
  e.calm = 0; e.alert = e.angry = true; if (e.guard > 0) breakGuard(e);
  const go = Math.max(0, d - 1.8);
  if (e.type === 'wisp') { e.fl.set(-x * go * 2.6, (P.pos.y + .4 - e.pos.y) * 2.6, -z * go * 2.6); e.stag = stat('pushForce', 1.4); }
  else { const vy = 4 + Math.max(0, P.pos.y - e.pos.y) * 2, air = 2 * vy / 22; fling(e, -x * go / air, vy, -z * go / air, stat('pushForce', 1.3), 25, 0); }
  if (memoryKit(G) && G.flags.prologue === 'reliefPull' && e.alive) {
    const motion = e.type === 'wisp' ? e.fl : e.b.v, speed = Math.hypot(motion.x, motion.z);
    if (speed > .05) emit('memory-displacement', { id: 'pull', e, x: motion.x / speed, z: motion.z / speed });
  }
}
export function updatePowers() {
  const P = G.player; placeWard(); if (!hushAvailable(G) || G.safe) return;
  if (!G.prologueActive && !G.flags.met_hush) { G.flags.met_hush = 1; ui.toast(inp.padOn ? 'Y pushes, right stick click pulls. Tap jump twice to leap.' : inp.touch ? 'Open More for Push and Pull. Tap Jump twice to leap.' : 'F pushes, R pulls. Tap jump twice to leap.', 'info'); }
  if (hit('push')) push(); if (hit('pull')) pull();
  const list = castable(), next = hit('power'), go = hit('cast'); if (!list.length) return;
  if (!G.flags.met_cast) { G.flags.met_cast = 1; ui.toast(inp.padOn ? 'RB casts, D-pad right picks the power' : inp.touch ? 'Open More. Cast throws the chosen power, Next picks another' : 'T casts, Z picks the power', 'info'); }
  if (next && list.length > 1) { picked = list[(list.indexOf(picked) + 1) % list.length]; audio.sfx('ui'); ui.toast(skill(picked).name, 'info'); publish(list); }
  if (go) use(picked);
}
// ---------------------------------------------------------------- learned powers
const CAST = {
  sense: { cost: 15, cd: 8, fn: sense }, slow: { cost: 35, cd: 12, fn: slow }, sway: { cost: 35, cd: 8, fn: sway }, ward: { cost: 30, cd: 14, fn: ward },
  mend: { cost: 30, cd: 8, fn: mend }, pacify: { cost: 40, cd: 15, fn: pacify }, crush: { cost: 30, cd: 4, fn: crush }, arc: { cost: 35, cd: 5, fn: arc },
  ...Object.fromEntries(DISCIPLINES.map(d => [d.id, { cost: d.cost, cd: d.cd, sound: d.sound, fn: () => prepareAdditional(d.id) }])),
};
const SLOW = .3, WARD_TIME = 12, SENSE_TIME = 6, NEAR = 14, JUMP = 9;
// how hard a mind each rank of sway can turn; a drone has none
const MINDS = [['trooper', 'thug', 'rebel'], ['officer'], ['marksman', 'bulwark', 'baton']];
const cds = {}, held = new Set();   // held: troops swayed or pacified
let picked = 'sense', slowT = 0, wardT = 0, senseT = 0, zone = null, bubble = null, ping = 0;
G.slow = 1;
const disciplineTimers = createDisciplineTimers();
export function hushFootPace() { return disciplineTimers.quickstep > 0 ? strideFactor(disciplineTimers, rank('quickstep')) : 1; }
export function hushFallFloor() { return disciplineTimers.drift > 0 ? descentFloor(disciplineTimers, rank('drift')) : -48; }

function nearbyDiscipline(radius, predicate) {
  const P = G.player, origin = a.copy(P.pos).setY(P.pos.y + .4);
  return G.ents.filter(e => e.kind === 'troop' && e.alive && predicate(e) &&
    e.pos.distanceTo(P.pos) <= radius && Math.abs(e.pos.y - P.pos.y) < 5 && lineClear(origin, e.pos));
}
function prepareAdditional(id) {
  const P = G.player;
  return prepareDiscipline(id, rank(id), {
    player: P, timers: disciplineTimers, shellCost: stat('focusCost', CAST.ward.cost),
    forward: targets, no,
    nearHostiles: r => nearbyDiscipline(r, e => hostile(e, P)),
    nearAllies: r => nearbyDiscipline(r, e => e.faction === 'kindling' && !e.swayed),
    interrupt(e, duration) {
      e.stag = Math.max(e.stag || 0, duration);
      e.cd = Math.max(e.cd || 0, duration);
      e.lockT = 0; e.wind = 0; e.follow = 0;
      if (e.beam) e.beam.visible = false;
      flash(e.pos, 1.6, 0x8ff0d0, .45, true);
    },
    makeRoom(e, force) {
      let dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z;
      const len = Math.hypot(dx, dz);
      if (len < .001) { dx = -Math.sin(P.camYaw); dz = -Math.cos(P.camYaw); }
      else { dx /= len; dz /= len; }
      // Unlike Push this has no hit, slam damage, guard break or civilian target.
      if (e.type === 'wisp') { e.fl.set(dx * 2 * force, .5, dz * 2 * force); e.stag = Math.max(e.stag || 0, .35); }
      else {
        const y = e.b.p.y; let footing = e.b.ground;
        for (let d = .5; footing && d <= 3; d += .5) footing = Math.abs(groundAt(e.pos.x + dx * d, y + .35, e.pos.z + dz * d) - y) < .65;
        if (footing) fling(e, dx * 2.5 * force, 1.4, dz * 2.5 * force, .35, 5, 0);
        else e.stag = Math.max(e.stag || 0, .35);
      }
      flash(e.pos, 1.3, 0xffb347, .3, true);
    },
    releaseShell() { P.ward = wardT = 0; },
    flashAt(e, col) { flash(e.pos, 1.4, col, .35, true); },
    feedback(col, radius, label) { burst(col, radius); ui.toast(label, 'info'); },
  });
}

const castable = () => !G.prologueActive && G.flags.hush ? Object.keys(CAST).filter(active) : [];
// what the HUD shows
function publish(list) {
  const P = G.player; G.canCast = list.length > 0;
  if (!list.length) { P.sel = null; return; }
  if (!list.includes(picked)) picked = list[0];
  const c = CAST[picked], o = P.sel || (P.sel = {}); o.id = picked; o.name = skill(picked).name; o.cost = stat('focusCost', c.cost); o.cd = cds[picked] || 0; o.max = c.cd; o.n = list.length;
}
function use(id) {
  const c = CAST[id]; if ((cds[id] || 0) > 0) return audio.sfx('empty', { vol: .25 });
  // each power looks for something to act on first, so nothing is charged for a miss
  const run = c.fn(); if (!run || !spend(c.cost)) return;
  cds[id] = c.cd; audio.sfx(c.sound || id); G.strikeBy = 'hush'; run(); G.strikeBy = null; emit('cast', { id }); publish(castable());
}
const burst = (col, r) => { const P = G.player; P.castT = .35; flash(a.copy(P.pos), r, col, .45, true); sparks(a, 18, col, 7, .2, .5); };
const no = why => { ui.toast(why, 'info'); return null; };

function slow() { return () => { slowT = stat('slowTime', 2); G.slow = SLOW; burst(0xbfe6f2, 9); }; }
function ward() {
  return () => { const P = G.player; P.ward = P.wardMax = stat('wardHp', 40); wardT = WARD_TIME; burst(COL, 2.4); };
}
// Takes what the shell can of a hit and returns what gets through
export function soak(dmg) {
  const P = G.player; if (!(P.ward > 0)) return disciplineTimers.shelter > 0 ? dmg * unshieldedFactor(disciplineTimers, rank('shelter')) : dmg;
  const took = Math.min(P.ward, dmg); P.ward -= took; flash(a.copy(P.pos), 1.5, COL, .16);
  if (P.ward <= .001) { P.ward = wardT = 0; sparks(P.pos, 26, COL, 10, .2, .5); audio.sfx('wardBreak'); } else audio.sfx('shield', { vol: .7 });
  return dmg - took;
}
function placeWard() {
  const P = G.player, on = P.ward > 0 && P.alive && G.mode === 'foot'; if (bubble) bubble.visible = on; if (!on) return;
  if (!bubble) { bubble = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 2), glow(COL, .16, { wireframe: true })); G.sceneAdd(bubble); }
  bubble.position.copy(P.body.p).y += .95; bubble.rotation.y = G.time * .6; bubble.material.opacity = .08 + .22 * P.ward / P.wardMax;
}
const glow = (col, opacity, o) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o });

// sense: shapes drawn over everything, so walls do not hide them
const shapes = []; let bodyG, seenM, hidM;
function shape(i) {
  if (!bodyG) { bodyG = new THREE.CapsuleGeometry(.34, 1.1, 3, 8); seenM = glow(0xff5a7a, .55, { depthTest: false }); hidM = glow(0xffd36b, .7, { depthTest: false }); }
  let m = shapes[i]; if (!m) { m = shapes[i] = new THREE.Mesh(bodyG, seenM); m.renderOrder = 20; m.frustumCulled = false; G.sceneAdd(m); }
  return m;
}
function showSensed() {
  let n = 0;
  if (senseT > 0) {
    const P = G.player, R = stat('senseRange', 30), pulse = 1 + .06 * Math.sin(G.time * 9);
    for (const e of G.ents) {
      if (e.kind !== 'troop' || !e.alive || e.faction === 'kindling' || e.faction === 'civil' || e.pos.distanceTo(P.pos) > R) continue;
      const m = shape(n++); m.material = seenM; m.visible = true; m.position.copy(e.pos); if (e.type !== 'wisp') m.position.y -= .2; m.scale.set(pulse, e.type === 'wisp' ? .45 : 1, pulse);
    }
    // the second rank also finds things: whatever can be picked up, opened or listened to
    if (rank('sense') > 1) for (const h of G.handles || []) { if (h.zone !== G.zone || h.pos.distanceTo(P.pos) > R) continue; const m = shape(n++); m.material = hidM; m.visible = true; m.position.copy(h.pos).y += .6; m.scale.set(.7 * pulse, .35 * pulse, .7 * pulse); }
  }
  for (let i = n; i < shapes.length; i++) shapes[i].visible = false;
  return n;
}
function sense() { return () => { senseT = SENSE_TIME; burst(0xc9a8ff, 6); showSensed(); }; }

// A small gem over the head of a troop that is turned or calmed
let gemG, gemSway, gemCalm;
function mark(e) {
  if (!gemG) { gemG = new THREE.OctahedronGeometry(.16); gemSway = glow(0xffb347, .95); gemCalm = glow(0x8ff0d0, .95); }
  const m = e.gem || (e.gem = new THREE.Mesh(gemG, gemSway)); m.material = e.swayed ? gemSway : gemCalm; m.position.set(0, e.type === 'wisp' ? .8 : 2.25, 0); e.group.add(m); held.add(e);
}
function unsway(e) {
  const s = e.swayed; if (!s) return; e.swayed = null; e.faction = s.faction; e.angry = s.angry; e.alert = true; e.path = null; e.cd = Math.max(e.cd, 1);
  if (e.alive) flash(e.pos, 1.6, 0xa56bff, .3, true);
}
function release(e) { unsway(e); e.calm = 0; e.gem?.removeFromParent(); held.delete(e); }
function sway() {
  const minds = MINDS.slice(0, rank('sway')).flat(), list = targets(), t = list.find(t => minds.includes(t.e.type));
  if (!t) return no(list.length ? 'That mind will not turn' : 'No one to sway');
  return () => {
    const e = t.e, P = G.player; cast(0xffb347);
    e.swayed = { t: stat('swayTime', 6), faction: e.faction, angry: e.angry }; e.faction = 'kindling'; e.angry = false; e.alert = true; e.calm = 0; e.path = null; e.lockT = 0; e.cd = Math.max(e.cd, .5);
    flash(e.pos, 2.2, 0xffb347, .4, true); for (let i = 0; i < 14; i++) { c.copy(P.pos).lerp(e.pos, i / 14); particle(c.x, c.y + Math.sin(i / 14 * 3.14) * .6, c.z, 0, .8, 0, 0xffb347, .25, .5); }
    mark(e);
  };
}
function mend() {
  const P = G.player, hurt = G.ents.filter(e => e.kind === 'troop' && e.alive && !e.swayed && e.faction === 'kindling' && e.hull < e.hullMax && e.pos.distanceTo(P.pos) < NEAR);
  if (P.hp >= P.maxHp && !hurt.length) return no('Nothing to mend');
  return () => {
    const n = stat('mendHeal', 25); P.hp = Math.min(P.maxHp, P.hp + n); burst(0x8ff0a8, 2.6);
    for (const e of hurt) { e.hull = Math.min(e.hullMax, e.hull + n); flash(e.pos, 1.6, 0x8ff0a8, .35, true); }
  };
}
function pacify() {
  const P = G.player, list = G.ents.filter(e => e.kind === 'troop' && e.alive && hostile(e, P) && Math.abs(e.pos.y - P.pos.y) < 6 && e.pos.distanceTo(P.pos) < NEAR);
  if (!list.length) return no('No one near enough to hear');
  return () => {
    burst(0x8ff0d0, NEAR);
    for (const e of list) { e.calm = stat('pacifyTime', 5) * (e.duel ? .3 : 1); e.lockT = 0; e.path = null; if (e.beam) e.beam.visible = false; mark(e); flash(e.pos, 1.4, 0x8ff0d0, .35, true); }
  };
}
function crush() {
  const t = targets()[0]; if (!t) return no('Nothing to crush');
  return () => {
    const e = t.e; cast(0xff5a3a); flash(e.pos, 2.6, 0xff5a3a, .3, true); flash(e.pos, 1.2, 0xc9a8ff, .2);
    for (let i = 0; i < 30; i++) { const an = Math.random() * 6.283, h = Math.random() * 2 - 1; particle(e.pos.x + Math.cos(an) * 1.6, e.pos.y + h, e.pos.z + Math.sin(an) * 1.6, -Math.cos(an) * 9, -h * 3, -Math.sin(an) * 9, 0xff5a3a, .3, .18); }
    if (e.guard > 0) breakGuard(e); e.hit(stat('crushDmg', 40) * (e.duel ? .6 : 1), G.player); if (e.alive) e.stag = Math.max(e.stag, e.duel ? .4 : .9); shake.v = Math.min(1, shake.v + .3);
  };
}
function bolt(from, to) {
  for (let i = 0; i <= 12; i++) { c.copy(from).lerp(to, i / 12); const j = i && i < 12 ? .35 : 0; particle(c.x + (Math.random() - .5) * j, c.y + (Math.random() - .5) * j, c.z + (Math.random() - .5) * j, 0, 0, 0, 0xc9a8ff, .32, .28); }
}
function arc() {
  const first = targets()[0]?.e; if (!first) return no('Nothing to strike');
  return () => {
    const P = G.player, seen = new Set(), chain = []; let e = first;
    for (let n = 1 + stat('arcTargets', 2); e && n > 0; n--) {
      seen.add(e); chain.push(e); let next = null, bd = JUMP;
      for (const o of G.ents) { if (o.kind !== 'troop' || !o.alive || seen.has(o) || !hostile(o, P)) continue; const d = o.pos.distanceTo(e.pos); if (d < bd && lineClear(e.pos, o.pos)) { bd = d; next = o; } }
      e = next;
    }
    cast(0xc9a8ff); let from = P.pos;
    for (const t of chain) { bolt(from, t.pos); flash(t.pos, 1.3, 0xc9a8ff, .2); sparks(t.pos, 9, 0xc9a8ff, 8, .18, .3); from = t.pos; t.hit(stat('arcDmg', 30), P); }
    shake.v = Math.min(1, shake.v + .2);
  };
}

function endSelf() { clearDisciplineTimers(disciplineTimers); dropHeld(); const P = G.player; slowT = wardT = senseT = 0; P.ward = 0; G.slow = 1; if (bubble) bubble.visible = false; showSensed(); }
// Death, a mission rewinding, another zone, a load
export function resetPowers() {
  const P = G.player; endSelf(); for (const e of [...held]) release(e); for (const k in cds) cds[k] = 0; P.pushCd = P.pullCd = P.castT = 0; publish(castable());
}
G.resetPowers = resetPowers;
function tickCast(dt) {
  const P = G.player, foot = G.mode === 'foot';
  if (zone !== G.zone) { zone = G.zone; resetPowers(); }
  advanceDisciplineTimers(disciplineTimers, dt, id => foot && !G.prologueActive && P.alive && !!G.flags.hush && !G.safe && active(id));
  // a press made where powers do not work must not fire later
  if (!foot || !P.alive) { hit('cast'); hit('power'); if (slowT > 0 || wardT > 0 || senseT > 0) endSelf(); }
  if (!P.alive) { for (const e of [...held]) release(e); for (const k in cds) cds[k] = 0; }
  for (const k in cds) cds[k] = Math.max(0, cds[k] - dt);
  if (slowT > 0 && (slowT -= dt) <= 0) G.slow = 1;
  if (wardT > 0 && (wardT -= dt) <= 0) P.ward = 0;
  if (senseT > 0) { senseT -= dt; showSensed(); }
  for (const e of held) {
    if (!e.alive) { release(e); continue; }
    if (e.swayed && (e.swayed.t -= dt) <= 0) unsway(e);
    if (e.calm > 0) e.calm = Math.max(0, e.calm - dt);
    if (!e.swayed && !(e.calm > 0)) release(e); else { e.gem.rotation.y += dt * 3; }
  }
  if (slowT > 0 && (ping -= dt) <= 0) { ping = .09; const an = Math.random() * 6.283, r = 2 + Math.random() * 7; particle(P.pos.x + Math.cos(an) * r, P.pos.y + Math.random() * 2 - .6, P.pos.z + Math.sin(an) * r, 0, .25, 0, 0xbfe6f2, .12, .8); }
  publish(castable());
}
// A second jump press soon after the first, in the air, throws one long leap. Returns after setting P.leap.
export function tryLeap(B, pressed, dx, dz, moving) {
  const P = G.player; if (B.ground) { P.leapUsed = false; P.leap = null; }
  if (!pressed) return;
  const quick = G.time - (P.tapT ?? -9) < .35; P.tapT = G.time;
  const cost = stat('focusCost', LEAP.cost);
  if (G.prologueActive || !G.flags.hush || !quick || B.ground || P.leapUsed || P.focus < cost) return;
  P.focus -= cost; P.leapUsed = true;
  if (!moving) { dx = -Math.sin(P.camYaw); dz = -Math.cos(P.camYaw); }
  const vy = Math.sqrt(44 * stat('leapHeight', LEAP.up)), v = LEAP.dist / (2 * vy / 22); B.v.y = vy; P.leap = { x: dx * v, z: dz * v };
  flash(a.copy(B.p).setY(B.p.y + .1), 2.6, COL, .35, true); sparks(a, 20, COL, 8, .2, .4); audio.sfx('push', { vol: .5, pitch: 1.5 });
}
