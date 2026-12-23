// Entities, projectiles, fighter AI, capital turrets, ground troops, Dominion heat response.
import { THREE, G, V3, clamp, damp, rand, pick, angDelta } from './core.js';
import { roots, solid, raycast, lineClear, moveBody, groundAt } from './world.js';
import { VEH, buildShip } from './ships.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { bolts, bolt, clearBolts, explode, sparks, flash, particle } from './fx.js';
import { traffic, env } from './city.js';
import { caps, killCap, reviveCap } from './space.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { RADIO } from './lines.js';

const F = V3(0, 0, -1), _a = V3(), _b = V3(), _c = V3(), _d = V3(), _e = V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = V3(0, 1, 0);
export const COL = { dominion: 0xa56bff, kindling: 0xffa53d, pirate: 0xff4a36, civil: 0x7fe0d0, player: 0x7dffd8 };

export function hostile(a, b) {
  const x = a.faction, y = b.faction; if (x === y || x === 'civil' || y === 'civil') return false;
  if (x === 'player' || y === 'player') { const o = x === 'player' ? b : a, f = o.faction; if (f === 'kindling') return false; if (f === 'pirate') return true; return !!o.angry || G.heat > 0 || (G.zone === 'space' && G.joined); }
  return true;
}
export const pose = e => e.kind === 'troop' ? _e.copy(e.pos) : e.pos;
let uid = 1;
// ------------------------------------------------------------ ships
export function spawnShips(type, faction, n, at, o = {}) {
  const out = [], d = VEH[type], lv = 1 + (o.level || 0) * .25;
  for (let i = 0; i < n; i++) {
    const s = o.spread ?? 120, g = buildShip(type), e = { id: uid++, kind: 'ship', type, faction, name: o.name || d.name, pos: V3(at.x + rand(-s, s), at.y + rand(-s, s) * .4, at.z + rand(-s, s)), q: new THREE.Quaternion(), vel: V3(), r: Math.max(d.r, 5), hull: d.hull * lv, hullMax: d.hull * lv, shield: d.shield * lv, shieldMax: d.shield * lv, alive: true, group: g, zone: G.zone, ai: { t: 0, st: 'seek', tgt: null, fire: rand(0, 1.5), home: V3().copy(at), brk: 0 }, target: o.target || null, dest: o.dest || null, passive: !!o.passive, skill: o.skill ?? .5, sinceHit: 9 };
    _a.copy(o.face || G.player.pos).sub(e.pos).normalize(); e.q.setFromUnitVectors(F, _a.lengthSq() > .1 ? _a : F); e.group.position.copy(e.pos); e.group.quaternion.copy(e.q);
    e.hit = (dmg, own) => hitShip(e, dmg, own); roots[G.zone].add(g); G.ents.push(e); out.push(e);
  }
  return out;
}
function hitShip(e, dmg, own) {
  if (!e.alive) return; e.sinceHit = 0; if (e.shield > 0) { e.shield -= dmg; if (e.shield < 0) { e.hull += e.shield; e.shield = 0; } sparks(e.pos, 4, 0x7fd8ff, 12, .8, .3); } else { e.hull -= dmg; sparks(e.pos, 7, 0xffb060, 18, .7, .5); }
  if (own === G.player) { if (e.faction === 'dominion') { e.angry = true; if (G.zone === 'city') addHeat(.35); } else if (e.faction === 'civil') { addHeat(.5); e.scared = 6; } if (hostile(e, G.player)) e.ai.tgt = G.player; }
  if (e.hull <= 0) { e.alive = false; explode(e.pos, clamp(e.r / 6, 1, 5)); killed(e, own); }
}
function killed(e, own) {
  if (own !== G.player) return; G.kills = (G.kills || 0) + 1;
  const pay = { lancet: 45, halberd: 140, scrapper: 60, trooper: 15, officer: 40, thug: 20 }[e.type] || (e.kind === 'sub' ? 60 : 0); if (pay && e.faction !== 'civil') { G.credits += pay; ui.toast(`${e.name} destroyed  +${pay} cr`, 'good'); }
  if (e.faction === 'dominion') { G.rep = (G.rep || 0) + 1; if (G.zone === 'city') addHeat(e.kind === 'troop' ? .4 : 1); }
  if (e.faction === 'civil') { addHeat(1.5); ui.toast('Civilian casualty', 'bad'); }
  if (e.kind === 'ship' && Math.random() < .3 && G.zone === 'space') ui.radio(pick(['Finch two', 'Deke', 'Finch four']), pick(G.joined ? RADIO.kill : RADIO.traffic));
}
export function removeEnts(list) { for (const e of list) { e.alive = false; e.group?.removeFromParent(); const i = G.ents.indexOf(e); if (i >= 0) G.ents.splice(i, 1); } }
export function clearZone() { removeEnts(G.ents.filter(e => e.kind !== 'sub' || true)); clearBolts(); }

// At most two fighters press an attack on the player at once
function turnToShoot(e, max = 2, hold = 1.2) { let n = 0; for (const o of G.ents) if (o !== e && o.shotAt > G.time - hold) n++; if (n >= max) return false; e.shotAt = G.time; return true; }
function shipAI(e, dt) {
  const d = VEH[e.type], ai = e.ai; ai.t -= dt; ai.fire -= dt; ai.brk -= dt; e.sinceHit += dt; if (e.sinceHit > 6 && e.shield < e.shieldMax) e.shield = Math.min(e.shieldMax, e.shield + e.shieldMax * .06 * dt);
  if (e.scared) e.scared = Math.max(0, e.scared - dt);
  if (ai.t <= 0) {
    ai.t = rand(.6, 1.3); let best = null, bd = G.zone === 'space' ? 5200 : 2400;
    if (!e.passive && d.guns?.length) {
      if (e.target?.alive && hostile(e, e.target) && Math.random() < .75) best = e.target;
      else { for (const o of G.ents) { if (!o.alive || o === e || !hostile(e, o) || (o.kind === 'sub' && (o.cap.shielded || o.inv)) || o.kind === 'troop') continue; const q = o.pos.distanceTo(e.pos) * (o.kind === 'sub' ? 1.6 : 1); if (q < bd) { bd = q; best = o; } } if (G.player.alive && hostile(e, G.player) && !(G.hidden && G.heat > 0 && e.faction === 'dominion')) { const crowd = G.ents.reduce((n, o) => n + (o.ai?.tgt === G.player ? 1 : 0), 0), q = G.player.pos.distanceTo(e.pos) * (crowd > 3 ? 1.8 : .9); if (q < bd) best = G.player; } }
    }
    ai.tgt = best;
  }
  const max = d.max * (G.zone === 'space' ? 1.35 : 1); let want = max * .55, dir = _a;
  const t = ai.tgt;
  if (ai.brk > 0) { dir.copy(ai.away); want = max * (t === G.player ? .85 : 1.15); }
  else if (t && t.alive) {
    _b.copy(t.pos).sub(e.pos); const L = _b.length(), tt = L / 800; dir.copy(_b).addScaledVector(t.vel || _c.set(0, 0, 0), tt * .9).normalize(); want = L > 700 ? max * 1.1 : Math.max(max * .5, Math.min(max, (t.vel?.length() || 0) + 25));
    const clear = t.kind === 'sub' ? 260 : 130 + e.r;
    if (L < clear) { ai.brk = t === G.player ? rand(3, 5) : rand(1.1, 2.4); ai.away = V3(rand(-1, 1), rand(-.5, .9), rand(-1, 1)).addScaledVector(_b.normalize(), -.6).normalize(); }
    _c.copy(F).applyQuaternion(e.q); const dot = _c.dot(dir);
    if (dot > .985 && L < 1000 && ai.fire <= 0 && !(t === G.player && (G.safe || !turnToShoot(e)))) {
      ai.burst = (ai.burst || 0) + 1; ai.fire = ai.burst % 4 === 0 ? (t === G.player ? rand(1.6, 3) : rand(1, 2)) : .14; const gs = d.guns, gp = gs[ai.burst % gs.length];
      _d.set(...gp).applyQuaternion(e.q).add(e.pos); const sp = t === G.player ? .036 - e.skill * .016 : .02; _c.copy(dir).add(_e.set(rand(-sp, sp), rand(-sp, sp), rand(-sp, sp))).normalize();
      bolt(_d, _c, 800, { dmg: e.type === 'halberd' ? 11 : 6, own: e, fac: e.faction, col: COL[e.faction], w: .35, len: 11, life: 1.5 }); const dd = _d.distanceTo(G.cam.position); if (dd < 700) audio.sfx(e.faction === 'dominion' ? 'domlaser' : 'laser', { vol: .35 * (1 - dd / 700) });
    }
  } else { // cruise or orbit home
    const h = e.dest || ai.home; _b.copy(h).sub(e.pos); const L = _b.length();
    if (e.dest) { dir.copy(_b).normalize(); want = L < 500 ? L * .12 : max * .6; if (L < 60) { e.arrived = true; want = 0; } } else { dir.set(-_b.z, (h.y - e.pos.y) * .8, _b.x).normalize().addScaledVector(_b.normalize(), clamp((L - 300) / 300, -1, 1)).normalize(); }
  }
  // look-ahead avoidance
  if (((ai.k = (ai.k || 0) + 1) + e.id) % 3 === 0) {
    _c.copy(F).applyQuaternion(e.q); const look = Math.max(60, e.vel.length() * 1.5), hd = raycast(e.pos, _c, look); ai.block = hd < look ? 1 - hd / look + .35 : Math.max(0, (ai.block || 0) - .2);
  }
  if (ai.block > 0) { dir.y += ai.block * 2.4; dir.normalize(); want *= 1 - Math.min(.6, ai.block * .5); }
  if (G.zone === 'city' && e.pos.y < -300) dir.y += .3;
  _m.lookAt(_c.set(0, 0, 0), dir, UP); _q.setFromRotationMatrix(_m); const ang = e.q.angleTo(_q), step = d.turn * .58 * dt; e.q.slerp(_q, ang > .0001 ? Math.min(1, step / ang) : 1);
  _c.copy(F).applyQuaternion(e.q); e.vel.lerp(_c.multiplyScalar(want), 1 - Math.exp(-1.6 * dt)); e.pos.addScaledVector(e.vel, dt);
  // bank into turns
  _c.set(1, 0, 0).applyQuaternion(e.q); const bank = clamp(-_c.dot(dir) * 1.6, -1.1, 1.1); ai.bank = damp(ai.bank || 0, bank, 3, dt);
  e.group.position.copy(e.pos); e.group.quaternion.copy(e.q).multiply(_q2.setFromAxisAngle(_c.set(0, 0, 1), ai.bank));
  if (e.hull < e.hullMax * .4 && Math.random() < dt * 24) particle(e.pos.x, e.pos.y, e.pos.z, rand(-3, 3), rand(-1, 5), rand(-3, 3), 0xff6a2a, 3, 1);
}
// ------------------------------------------------------------ capital subsystems
export function armCaps() {
  for (const id in caps) {
    const c = caps[id]; if (!c.alive || c.dying) continue; c.subs = [];
    for (const s of c.defs) {
      if (c.type === 'relay' && G.flags[id + 'dead'] && G.story > 4) continue;
      const e = { id: uid++, kind: 'sub', type: s.kind, sub: s, cap: c, capId: id, faction: c.faction, name: `${c.name}: ${s.name}`, pos: V3(...s.p).add(c.pos), vel: V3(), r: s.r, hull: s.hull, hullMax: s.hull, shield: 0, shieldMax: 0, alive: true, zone: 'space', cd: rand(0, 3), out: V3(...s.p).setZ(0).normalize() };
      e.inv = s.kind === 'core' && c.type === 'dreadnought' ? !G.flags.coreOpen : s.kind === 'gen' ? !G.flags.gensOpen : false;
      const mk = new THREE.Mesh(gemG, new THREE.MeshBasicMaterial({ color: s.kind === 'core' ? 0xd49bff : s.kind === 'gen' ? 0x9b6bff : COL[c.faction] })); mk.material.color.multiplyScalar(2); mk.scale.setScalar(s.r * (s.kind === 'turret' ? .22 : .5)); mk.position.copy(e.pos); roots.space.add(mk); e.group = mk;
      e.hit = (dmg, own) => {
        if (!e.alive) return; if (e.inv) { flash(e.pos, e.r * 1.5, 0x8a5cff, .25); if (own === G.player && Math.random() < .1) ui.toast(s.kind === 'core' ? 'The reactor is still shielded' : 'Shield harmonics unknown. No effect.', 'info'); return; }
        if (own !== G.player && s.kind !== 'turret') dmg *= .25;
        e.hull -= dmg; sparks(own === G.player ? e.pos : e.pos, 5, 0xffc080, 26, 1.6, .5); if (own === G.player) e.angry = c.angry = true;
        if (e.hull <= 0) { e.alive = false; explode(e.pos, s.kind === 'core' ? 9 : 3.5, true); killed(e, own); if (s.kind === 'dish') G.flags[id + 'dead'] = true; if (id === 'meridian' && s.kind === 'gen' && !c.subs.some(q => q.type === 'gen' && q.alive)) G.flags.gensDead = true; if (s.kind === 'core' && c.type !== 'dreadnought') { killCap(c); if (own === G.player && c.faction === 'dominion') { G.credits += 900; ui.banner(`${c.name} destroyed`, '+900 credits'); } } }
      };
      G.ents.push(e); c.subs.push(e);
    }
  }
}
const gemG = new THREE.OctahedronGeometry(1, 1);
function subAI(e, dt) {
  e.group.rotation.y += dt * 1.5; if (e.type !== 'turret') return;
  e.cd -= dt; if (e.cd > 0) return; e.cd = rand(1.1, 2.4);
  let best = null, bd = 1700; for (const o of G.ents) if (o.alive && o.kind === 'ship' && hostile(e, o)) { const q = o.pos.distanceTo(e.pos); if (q < bd) { bd = q; best = o; } }
  const p = G.player; if (p.alive && G.mode === 'fly' && (hostile(e, p) || e.cap.angry) && !G.safe) { const q = p.pos.distanceTo(e.pos); if (q < bd * 1.1) { best = p; bd = q; } }
  if (!best) return; const sp = 620; _a.copy(best.pos).addScaledVector(best.vel, bd / sp * rand(.75, 1.1)).sub(e.pos).normalize(); if (_a.dot(e.out) < -.45) return;
  _b.copy(e.pos).addScaledVector(_a, e.r * 1.3); for (let i = 0; i < 2; i++) { _c.copy(_a).add(_d.set(rand(-.018, .018), rand(-.018, .018), rand(-.018, .018))).normalize(); bolt(_b, _c, sp, { dmg: best === p ? 6 : 10, own: e, fac: e.faction, col: COL[e.faction], w: 1, len: 20, life: 3 }); }
  if (bd < 900) audio.sfx('domlaser', { vol: .3 * (1 - bd / 900), pitch: .6 });
}
// ------------------------------------------------------------ ground troops
export function spawnTroops(look, faction, at, o = {}) {
  return at.map(p => {
    const g = makePerson({ ...(LOOKS[look] || LOOKS.trooper), gun: true }), hp = look === 'officer' ? 110 : look === 'thug' ? 45 : 65;
    const e = { id: uid++, kind: 'troop', type: look, faction, name: { trooper: 'Dominion trooper', officer: 'Dominion officer', thug: 'Thug', rebel: 'Kindling fighter' }[look] || 'Fighter', pos: V3(p.x, p.y + 1.1, p.z), b: { p: V3(p.x, p.y, p.z), v: V3(), w: .36, h: 1.8, ground: true }, vel: null, r: .75, hull: hp, hullMax: hp, shield: 0, shieldMax: 0, alive: true, group: g, zone: G.zone, yaw: rand(0, 6), alert: !!o.alert, cd: rand(.5, 2), st: 0, side: Math.random() < .5 ? 1 : -1, home: V3(p.x, p.y, p.z), dead: 0, pers: true };
    e.vel = e.b.v; e.hit = (dmg, own) => { if (!e.alive) return; e.hull -= dmg; e.alert = true; e.stag = .18; if (own === G.player) e.angry = true; for (const q of G.ents) if (q.kind === 'troop' && q.faction === e.faction && q.pos.distanceTo(e.pos) < 28) { q.alert = true; if (own === G.player) q.angry = true; } if (e.hull <= 0) { e.alive = false; e.dead = .01; killed(e, own); } };
    g.position.copy(e.b.p); roots[G.zone].add(g); G.ents.push(e); return e;
  });
}
// Breadth-first route over the place's walk graph
function route(from, to) {
  const pl = G.api.placeAt(from); if (!pl?.nodes.length) return null; const near = (p, vis) => { let k = -1, bd = 1e9; pl.nodes.forEach((n, i) => { if (!pl.links[i].length) return; const d = Math.hypot(n[0] - p.x, n[2] - p.z); if (d < bd && (!vis || d > 45 || lineClear(_b.set(p.x, n[1] + 1, p.z), _c.set(n[0], n[1] + 1, n[2])))) { bd = d; k = i; } }); return k; };
  let a = near(from, true); if (a < 0) a = near(from); const z = near(to), prev = new Map([[z, -1]]), q = [z]; for (let i = 0; i < q.length && !prev.has(a); i++) for (const n of pl.links[q[i]]) if (!prev.has(n)) { prev.set(n, q[i]); q.push(n); }
  if (!prev.has(a)) return null; const out = []; for (let k = a; k >= 0; k = prev.get(k)) out.push(pl.nodes[k]);
  while (out.length > 1 && lineClear(_b.set(from.x, from.y + 1, from.z), _c.set(out[1][0], out[1][1] + 1, out[1][2]))) out.shift();
  return out;
}
function troopAI(e, dt) {
  const b = e.b; let speed = 0, aim = 0, pitch = 0; e.cd -= dt; e.stag = Math.max(0, (e.stag || 0) - dt);
  let t = null, bd = 60; const p = G.player;
  if (p.alive && G.mode === 'foot' && hostile(e, p)) { const q = p.pos.distanceTo(e.pos); if (q < (e.alert ? 220 : 22)) { t = p; bd = q; } }
  for (const o of G.ents) if (o.kind === 'troop' && o.alive && hostile(e, o)) { const q = o.pos.distanceTo(e.pos); if (q < bd) { bd = q; t = o; } }
  if (t) {
    _a.copy(t.pos).sub(e.pos); const yaw = Math.atan2(_a.x, _a.z); e.see = ((e.k = (e.k || 0) + 1) + e.id) % 8 === 0 ? lineClear(_b.copy(e.pos).setY(e.pos.y + .4), t.pos) : e.see;
    if (!e.alert) { if (e.see) { e.alert = true; audio.sfx('radio', { vol: .5 }); } }
    e.yaw += angDelta(e.yaw, yaw) * Math.min(1, dt * 7);
    if (e.alert) {
      e.st -= dt; if (e.st <= 0) { e.st = rand(.8, 2.2); e.mv = Math.random() < .3 ? 0 : 1; if (b.wall || Math.random() < .4) e.side *= -1; }
      let py = yaw;      // out of sight: walk the street graph towards the target
      if (!e.see) { e.pt = (e.pt || 0) - dt; if (e.pt <= 0) { e.pt = 3; e.path = route(e.b.p, t === p && G.hidden && G.heat > 0 ? G.hunt : t.pos); } const w = e.path?.[0]; if (w) { py = Math.atan2(w[0] - b.p.x, w[2] - b.p.z); if (Math.hypot(w[0] - b.p.x, w[2] - b.p.z) < 1.6) e.path.shift(); } } else e.path = null;
      const want = e.see ? (bd > 17 ? 1 : bd < 7 ? -1 : 0) : 1, sx = Math.sin(py), sz = Math.cos(py), sd = (e.see ? .8 : b.wall ? 1.2 : 0) * e.side * (e.mv ? 1 : .15); speed = !e.see ? 5.2 : want || e.mv ? 3.6 : 0;
      _b.set(sx * want + sz * sd, 0, sz * want - sx * sd); if (_b.lengthSq() > .01) _b.normalize(); b.v.x = damp(b.v.x, _b.x * speed, 7, dt); b.v.z = damp(b.v.z, _b.z * speed, 7, dt); if (b.wall && b.ground && !e.see && Math.random() < dt * 2) b.v.y = 5;
      // keep off ledges
      if (b.ground && groundAt(b.p.x + b.v.x * .4, b.p.y + .3, b.p.z + b.v.z * .4) < b.p.y - 3) { b.v.x *= -.6; b.v.z *= -.6; e.side *= -1; }
      if (e.see) { aim = 1; pitch = Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); if (e.cd <= 0 && !e.stag && !(t === p && (G.safe || (e.n || 0) % 3 === 0 && !turnToShoot(e, 2, 1)))) { e.n = (e.n || 0) + 1; e.cd = e.n % 3 === 0 ? rand(1, 2.2) : .17; const s = (e.type === 'officer' ? .03 : .055) * (t === p && Math.hypot(p.vel.x, p.vel.z) > 3 ? 1.6 : 1); _a.normalize().add(_b.set(rand(-s, s), rand(-s, s), rand(-s, s))).normalize(); _c.copy(e.pos).setY(e.b.p.y + 1.4).addScaledVector(_a, .8); bolt(_c, _a, 75, { dmg: t === p ? 5 : 14, own: e, fac: e.faction, col: COL[e.faction], w: .07, len: 1.1, life: 1.4 }); audio.sfx('blaster', { vol: .45 * Math.max(.1, 1 - bd / 70), pitch: .75 }); } }
    }
  } else { b.v.x = damp(b.v.x, 0, 6, dt); b.v.z = damp(b.v.z, 0, 6, dt); if (e.cd < -3) { e.cd = rand(0, 3); e.wy = e.yaw + rand(-1.2, 1.2); } if (e.wy) e.yaw += angDelta(e.yaw, e.wy) * dt * 2; }
  b.v.y -= 22 * dt; moveBody(b, dt); if (b.p.y < e.home.y - 60) { e.hull = 0; e.alive = false; e.dead = 2; }
  e.pos.set(b.p.x, b.p.y + 1.1, b.p.z); e.group.position.copy(b.p); e.group.rotation.y = e.yaw; animatePerson(e.group, { speed: Math.hypot(b.v.x, b.v.z), aim, pitch, air: !b.ground, dead: 0 }, dt);
}
// ------------------------------------------------------------ heat
// Patrols hunt by sight. Break line of sight and they search where they last saw you, then give up.
let calm = 0, wave = 0, look = 0; const HIDE = 2.5; G.hunt = V3(); G.hidden = false;
export function addHeat(n) { if (G.zone !== 'city') return; const o = Math.ceil(G.heat); G.heat = clamp(G.heat + n, 0, 5); if (n > 0) { calm = 0; G.hidden = false; G.hunt.copy(G.player.pos); } if (Math.ceil(G.heat) > o) { audio.sfx('heat'); if (o === 0) ui.toast('The Dominion is looking for you', 'bad'); } }
export function clearHeat() { G.heat = 0; G.hidden = false; calm = 0; removeEnts(G.ents.filter(e => e.heatSpawn)); for (const e of G.ents) e.angry = false; }
const sees = (e, p, air) => { const d = e.pos.distanceTo(p.pos); return d < (air ? 110 : 8) || d < (air ? 950 : 48) * (1 - .35 * (env.rain || 0)) && lineClear(e.pos, p.pos); };
function heatTick(dt) {
  if (G.zone !== 'city' || G.heat <= 0) return; const p = G.player, air = G.mode === 'fly', dom = e => e.alive && e.faction === 'dominion' && e.kind === (air ? 'ship' : 'troop');
  if ((look -= dt) <= 0) { look = .25; if (G.ents.some(e => dom(e) && sees(e, p, air))) { if (G.hidden) ui.radio('Dominion control', 'Target sighted. Close in.'); calm = 0; G.hunt.copy(p.pos); } }
  calm += dt; const was = G.hidden; G.hidden = calm > HIDE; if (G.hidden && !was) for (const e of G.ents) if (e.kind === 'ship' && e.faction === 'dominion') { if (e.ai.tgt === p) e.ai.tgt = null; if (e.heatSpawn) e.ai.home.copy(G.hunt); }
  if (calm > 4) { G.heat = Math.max(0, G.heat - dt * .24); if (G.heat <= 0) { ui.toast('You lost them', 'good'); clearHeat(); return; } }
  wave -= dt; if (wave > 0 || G.hidden) return; wave = rand(10, 16); const h = Math.ceil(G.heat), n = G.ents.filter(e => dom(e) && e.pos.distanceTo(p.pos) < (air ? 1300 : 70)).length;
  if (air) { if (n < Math.min(h, 4)) { _a.copy(p.vel).setY(0); if (_a.lengthSq() < 9) _a.set(rand(-1, 1), 0, rand(-1, 1)); _a.normalize().multiplyScalar(-850).add(p.pos); _a.y = Math.max(p.pos.y + 120, 200); for (const e of spawnShips(h > 3 && Math.random() < .5 ? 'halberd' : 'lancet', 'dominion', Math.min(2, h - n), _a, { spread: 80, skill: .2 + h * .1 })) e.heatSpawn = true; ui.radio('Dominion control', pick(RADIO.dominion)); } }
  else if (n < Math.min(h + 1, 4) && G.troopNodes) { const ns = G.troopNodes(p.pos, 26, 60); if (ns.length) for (const e of spawnTroops(h > 3 ? 'officer' : 'trooper', 'dominion', Array.from({ length: Math.min(3, Math.min(h + 1, 4) - n) }, () => { const q = pick(ns); return { x: q[0] + rand(-1.5, 1.5), y: q[1], z: q[2] + rand(-1.5, 1.5) }; }), { alert: true })) e.heatSpawn = true; }
}
// ------------------------------------------------------------ bolts
function segHit(a, d, L, c, r) { _e.subVectors(c, a); const t = clamp(_e.dot(d), 0, L); return _e.addScaledVector(d, -t).lengthSq() < r * r ? t : -1; }
function boom(b) {
  explode(b.p, b.w > .3 ? 1.6 : .5); for (const e of [...G.ents]) if (e.alive && e.pos.distanceTo(b.p) < b.boom + e.r && (b.own !== G.player ? e.faction !== b.fac : e.faction !== 'kindling')) e.hit(b.dmg * (1 - .6 * clamp(e.pos.distanceTo(b.p) / (b.boom + e.r), 0, 1)), b.own); b.on = false;
}
export function updateBolts(dt) {
  const p = G.player;
  for (const b of bolts) {
    if (!b.on) continue; b.l -= dt; b.t += dt; if (b.l <= 0) { if (b.boom) boom(b); else b.on = false; continue; }
    if (b.home) { if (!b.home.alive) b.home = null; else { const s = b.v.length(); _a.copy(b.home.pos).addScaledVector(b.home.vel, .15).sub(b.p).normalize(); _b.copy(b.v).normalize().lerp(_a, Math.min(1, b.turn * dt)).normalize(); b.v.copy(_b).multiplyScalar(s + 160 * dt); } }
    if (b.grav) b.v.y -= b.grav * dt;
    if (b.trail) particle(b.p.x, b.p.y, b.p.z, rand(-2, 2), rand(-2, 2), rand(-2, 2), b.trail, b.w * 7, .7);
    const L = b.v.length() * dt; _d.copy(b.v).normalize(); let hitE = null, ht = L + 1;
    for (const e of G.ents) { if (!e.alive || e === b.own || (e.faction === b.fac && b.own !== p) || (b.own === p && e.faction === 'kindling')) continue; if (b.own !== p && e.faction === 'civil' && Math.random() > .02) continue; const t = segHit(b.p, _d, L, e.pos, e.r * (b.own === p ? 1.25 : 1) + b.w); if (t >= 0 && t < ht) { ht = t; hitE = e; } }
    if (b.own !== p && p.alive && b.fac !== 'kindling') { const t = segHit(b.p, _d, L, p.pos, p.r); if (t >= 0 && t < ht) { ht = t; hitE = p; } }
    const w = raycast(b.p, _d, L); if (w < ht && w <= L && b.t > .02) { b.p.addScaledVector(_d, Math.max(0, w - .1)); if (b.boom) boom(b); else { sparks(b.p, 5, b.col, b.w * 40 + 3, b.w * 1.6 + .05, .3, 6); b.on = false; } continue; }
    if (hitE) { b.p.addScaledVector(_d, ht); if (b.boom) boom(b); else { hitE.hit(b.dmg, b.own, _d); b.on = false; if (b.own === p) { G.hitT = .12; audio.sfx('hit', { vol: .5 }); } sparks(b.p, 4, b.col, b.w * 40 + 3, b.w * 2 + .05, .3); } continue; }
    if (b.own === p && G.zone === 'city' && G.mode === 'fly') for (const c of traffic) if (c.dead <= 0 && Math.abs(c.p.x - b.p.x) < 30 && segHit(b.p, _d, L, c.p, 4.5) >= 0) { c.dead = 14; explode(c.p, .9); b.on = false; addHeat(.8); break; }
    b.p.addScaledVector(b.v, dt);
  }
}
export function updateCombat(dt) {
  for (let i = G.ents.length - 1; i >= 0; i--) {
    const e = G.ents[i];
    if (!e.alive) { if (e.kind === 'troop') { e.dead += dt; if (e.dead < 7) { animatePerson(e.group, { speed: 0, dead: Math.min(1, e.dead * 1.6) }, dt); continue; } } e.group?.removeFromParent(); G.ents.splice(i, 1); continue; }
    if (e.kind === 'ship') { shipAI(e, dt); if (!e.keep && e.pos.distanceTo(G.player.pos) > (G.zone === 'space' ? 14000 : 4200) && !e.mission) removeEnts([e]); } else if (e.kind === 'sub') subAI(e, dt); else troopAI(e, dt);
  }
  updateBolts(dt); heatTick(dt); G.hitT = Math.max(0, (G.hitT || 0) - dt);
}
export { reviveCap };
