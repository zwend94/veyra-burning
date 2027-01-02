// Ground enemies that ask something of the player beyond aim. combat.js keeps the bodies, the walking and the deaths;
// this holds what each does, what stops it, and when it first turns up. All state is on the entity (e.foe), so removing
// the entity removes the line with it. Hookman: a winch and a hook that drags the player or a friend in.
import { THREE, G, Kit, V3, angDelta } from './core.js';
import { moveBody, lineClear } from './world.js';
import { sparks } from './fx.js';
import { audio } from './audio.js';
import { guardStrike } from './melee.js';

// ---------------------------------------------------------------- who turns up, and when (pure; the spawn cases in tests/foes.cjs)
export const SPEC = {
  hookman: { side: 'pirate', level: 4 },
};
// the plain hands a newcomer may stand in for, so no fight ever grows
const SPARE = { pirate: ['thug', 'trooper', 'wisp'], dominion: ['trooper', 'officer'] };
export function due(type, level = 1, heat = 0) { const s = SPEC[type]; return level >= s.level || !!s.heat && heat >= s.heat; }
// The same group with one plain member swapped (two in a group of four or more). live: types already on the field
export function mix(looks, faction, { level = 1, heat = 0, live = [], rnd = Math.random } = {}) {
  const out = [...looks]; if (out.length < 2) return out;
  const pool = Object.keys(SPEC).filter(k => SPEC[k].side === faction && due(k, level, heat) && !out.includes(k) && !live.includes(k));
  for (let n = out.length >= 4 ? 2 : 1; n > 0 && pool.length; n--) {
    const slots = out.map((t, i) => (SPARE[faction].includes(t) ? i : -1)).filter(i => i >= 0); if (!slots.length) break;
    out[slots[Math.floor(rnd() * slots.length)]] = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
  }
  return out;
}

// ---------------------------------------------------------------- props
const RED = 0xff4a36, IRON = 0x34343e, DARK = 0x202027, RUST = 0x8a3a24, STEEL = 0x8d929c, NOCAST = { cast: false, receive: false };
const made = new Map();
// one template per prop: clones share its two meshes' geometry
function prop(name, paint) {
  let t = made.get(name);
  if (!t) { const k = new Kit(); paint(k); t = k.build(NOCAST); delete t.userData.lit; delete t.userData.glow; made.set(name, t); }
  return t.clone();
}
// torso space: +z is the way they face, the neck is near y .56
const winch = k => {
  k.cyl(0, .36, -.27, .2, .2, .62, IRON, { rz: Math.PI / 2 }); for (const s of [-1, 1]) { k.cyl(s * .36, .36, -.27, .34, .34, .07, RUST, { rz: Math.PI / 2 }); k.box(s * .41, .36, -.27, .03, .12, .12, RED, { glow: 2.4 }); }
  // the jib: a mast well above the head and an arm over the shoulder, so the shape reads across a street
  k.box(-.3, 1, -.3, .15, 1.45, .13, RED); k.box(-.3, 1.72, .04, .13, .13, .8, RED); k.box(-.3, 1.1, -.225, .05, 1, .02, RED, { glow: 1.7 }); k.box(-.3, 1.42, -.1, .07, .07, .66, IRON, { rx: -.78 });
  k.cyl(-.3, 1.62, .4, .13, .13, .1, STEEL, { rz: Math.PI / 2 }); k.box(-.3, 1.42, .41, .04, .34, .04, DARK); k.tor(-.3, 1.2, .41, .11, .035, STEEL, { arc: Math.PI * 1.4, rz: 2.2, rs: 6, seg: 16 });
  k.box(.32, .52, 0, .3, .2, .4, STEEL); k.box(-.3, 1.82, .04, .12, .08, .12, RED, { glow: 2.8 });
};
// hand space: hangs from the fist along +y
const gaff = k => {
  k.cyl(0, .16, 0, .028, .028, .5, DARK); k.tor(.17, .48, 0, .2, .05, STEEL, { arc: Math.PI * 1.35, rs: 6, seg: 18, rz: -.35 });
  k.box(0, .4, 0, .09, .07, .09, RED, { glow: 2 });
};
const lineG = new THREE.BoxGeometry(.045, .045, 1).translate(0, 0, .5);
const lineM = new THREE.MeshBasicMaterial({ color: new THREE.Color(RED).multiplyScalar(1.6), transparent: true, opacity: .9, depthWrite: false });

// ---------------------------------------------------------------- the hookman
export const HOOK = { wind: .95, reach: 18, near: 4, speed: 30, pull: 9, hold: 1.3, snap: 12, dmg: 8 };
const _a = V3(), _b = V3(), _c = V3();
const bodyOf = t => (t === G.player ? G.player.body : t.b);
const held = t => !t || !t.alive || t.crew?.down > 0 || t === G.player && (G.safe || G.mode !== 'foot');
// stretch a line from the jib to a point in the world
function aimLine(e, to) {
  const f = e.foe, s = e.group.userData.j.hips.parent.scale.y; _c.set(e.b.p.x, e.b.p.y + 2.2 * s, e.b.p.z); _b.copy(to).sub(_c); const L = _b.length() || 1; _b.divideScalar(L);
  f.line.visible = true; f.line.position.set(0, 2.2 * s, 0); f.line.rotation.set(-Math.asin(_b.y), Math.atan2(_b.x, _b.z) - e.yaw, 0, 'YXZ'); f.line.scale.z = L;
}
// the hook goes back to the fist and the line comes in
function drop(e, cd, stag = 0) {
  const f = e.foe; if (f.st !== 'idle' || cd > e.cd) e.cd = cd;
  f.st = 'idle'; f.t = f.soak = 0; f.who = null; f.line.visible = false;
  if (f.hook.parent !== f.fore) { f.fore.add(f.hook); f.hook.position.set(0, -.305, .012); f.hook.rotation.set(Math.PI / 2, 0, 0); }
  if (stag) e.stag = Math.max(e.stag || 0, stag);
}
const hookman = {
  make(e) {
    const j = e.group.userData.j, line = new THREE.Mesh(lineG, lineM), hook = prop('gaff', gaff); line.visible = false; e.group.add(line); j.torso.add(prop('winch', winch));
    e.foe = { st: 'idle', t: 0, soak: 0, who: null, line, hook, fore: j.foreR, at: V3(), spin: 0 };
    drop(e, e.cd);
  },
  // keeps the throwing distance; no hook up close, so he gives ground
  walk(e, out, d, sx, sz) {
    if (e.foe.st !== 'idle' || e.wind > 0) return 0;
    const want = d > 13 ? 1 : d < 9 ? -1 : 0; out.set(sx * want + sz * .5 * e.side, 0, sz * want - sx * .5 * e.side); return d < HOOK.near ? 2.4 : 3.6;
  },
  tick(e, t, dt) {
    const f = e.foe, dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz), p = G.player;
    if (e.stag > .3 || t === p && G.safe) { if (f.st !== 'idle') drop(e, 2); e.wind = 0; return 0; }
    if (f.st === 'idle') {
      if (e.wind > 0) { if ((e.wind -= dt) <= 0) shove(e, t, dx, dz, d); return 0; }
      if (!e.see || Math.abs(t.pos.y - e.pos.y) > 3) return 0;
      if (d < 2) { if (e.cd <= 0) { e.wind = .6; audio.sfx('swing', { pitch: .6 }); } return 0; }
      if (e.cd > 0 || d < HOOK.near + 1 || d > HOOK.reach || G.ents.some(o => o !== e && o.foe?.who === t && o.alive)) return 0;
      f.st = 'spin'; f.t = HOOK.wind; f.who = t; f.soak = 0; f.spin = 0; e.group.add(f.hook); aimLine(e, t.pos); return 1;
    }
    const q = f.who; if (held(q)) { drop(e, 2); return 0; }
    if (f.st === 'spin') { // the hook whirls overhead and a thin line finds its mark
      if (d < HOOK.near - .5) { drop(e, 1.6, .9); return 0; } // walked in on
      f.t -= dt; f.spin += dt * (9 + 14 * (1 - f.t / HOOK.wind)); f.hook.position.set(Math.sin(f.spin) * .5, 2.55, Math.cos(f.spin) * .5); f.hook.rotation.set(Math.PI / 2, f.spin, 0, 'YXZ'); aimLine(e, q.pos);
      if ((f.beat = (f.beat || 0) - dt) <= 0) { f.beat = .24; audio.sfx('swing', { vol: .5, pitch: 1.5 - f.t * .7 }); }
      if (f.t <= 0) { f.st = 'fly'; f.at.set(e.pos.x, e.pos.y + 1, e.pos.z); f.to = (f.to || V3()).copy(q.pos); audio.sfx('pull', { pitch: 1.3 }); }
      return 1;
    }
    if (q === p && p.dodge > 0) { drop(e, 3); return 0; } // a dash slips it
    if (f.st === 'fly') {
      _a.copy(f.to).sub(f.at); const L = _a.length(), step = HOOK.speed * dt;
      if (L > step) { f.at.addScaledVector(_a, step / L); place(e, f.at); aimLine(e, f.at); return 1; }
      f.at.copy(f.to); if (q.pos.distanceTo(f.to) > 1.5 || !lineClear(e.pos, q.pos)) { sparks(f.to, 8, STEEL, 6, .14, .3); drop(e, 3.2); return 0; } // stepped aside
      _a.set(dx / (d || 1), 0, dz / (d || 1)); const stopped = q === p && guardStrike(_a);
      if (stopped) { sparks(q.pos, 12, 0xfff0c0, 9, .16, .35); drop(e, 3.5, stopped === 'deflect' ? 1.6 : 0); return 0; }
      f.st = 'reel'; f.t = HOOK.hold; q.hit(HOOK.dmg, e, _a); audio.sfx('clash', { pitch: .6 }); return 1;
    }
    const b = bodyOf(q); f.t -= dt;
    if (f.t <= 0 || d < 3.2 || !b) { drop(e, 4.5 + (e.id % 3) * .6); e.cd = Math.max(e.cd, 4.5); return 0; }
    drag(b, -dx / (d || 1), -dz / (d || 1), dt); q.pos.set(b.p.x, b.p.y + 1.1, b.p.z); if (q !== p) q.group?.position.copy(b.p);
    place(e, q.pos); aimLine(e, q.pos); return 1;
  },
  // a hard enough knock while he works, or any cut, spoils it
  hurt(e, dmg) {
    const f = e.foe; if (f.st === 'idle') { if (G.strikeBy === 'blade') e.wind = 0; return dmg; }
    f.soak += dmg; if (G.strikeBy === 'blade' || f.soak >= HOOK.snap) { drop(e, 3, 1); sparks(e.pos, 10, 0xfff0c0, 8, .14, .3); }
    return dmg;
  },
  stop(e) { if (e.foe.st !== 'idle') drop(e, 2.5); },
  // armR up and circling while it spins, out straight while the line is out
  pose(e) {
    const j = e.group.userData.j, f = e.foe;
    if (f.st === 'spin') { j.armR.rotation.x = -2.85; j.armR.rotation.z = -.3 + Math.sin(f.spin) * .25; j.foreR.rotation.x = -.35 + Math.cos(f.spin) * .25; }
    else if (f.st !== 'idle') { j.armR.rotation.x = -1.45; j.armR.rotation.z = 0; j.foreR.rotation.x = -.15; j.torso.rotation.x -= .18; }
    else if (e.wind > 0) { j.armR.rotation.x = -2.2; j.foreR.rotation.x = -.8; }
  },
};
function shove(e, t, dx, dz, d) {
  e.wind = 0; e.cd = 1.6; if (d >= 2.4 || Math.abs(angDelta(e.yaw, Math.atan2(dx, dz))) > 1.2) return;
  _a.set(dx / (d || 1), 0, dz / (d || 1)); const stopped = t === G.player && guardStrike(_a);
  if (stopped === 'deflect') e.stag = 1.5; else if (!stopped) t.hit(8, e, _a);
}
// put the hook (in the hookman's own space) at a point in the world
function place(e, at) {
  const dx = at.x - e.b.p.x, dz = at.z - e.b.p.z, c = Math.cos(e.yaw), s = Math.sin(e.yaw);
  e.foe.hook.position.set(dx * c - dz * s, at.y - e.b.p.y, dx * s + dz * c); e.foe.hook.rotation.set(Math.PI / 2, Math.atan2(dx, dz) - e.yaw, 0, 'YXZ');
}
// pull a body along the floor; the walker's own speed is left as it was
function drag(b, x, z, dt) {
  const vx = b.v.x, vy = b.v.y, vz = b.v.z; b.v.set(x * HOOK.pull, -2, z * HOOK.pull); moveBody(b, dt); b.v.set(vx, vy, vz);
}

// ---------------------------------------------------------------- hooks for combat.js
const KINDS = { hookman };
export const equip = e => KINDS[e.type]?.make(e);
export const walk = (e, out, d, sx, sz) => KINDS[e.type].walk(e, out, d, sx, sz);
export const tick = (e, t, dt) => KINDS[e.type].tick(e, t, dt);
export const pose = e => KINDS[e.type].pose(e);
export const stop = e => KINDS[e.type].stop(e);
export const hurt = (e, dmg, own) => KINDS[e.type].hurt(e, dmg, own);
