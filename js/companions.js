// Field companions: friends who come along on foot, and Deke's finch on the player's wing. State is G.flags.crew:
// {who, wait, stance, met, seen, done}. Positions are never stored; a reload brings the companion back behind the player.
import { THREE, G, V3, clamp, damp, angDelta } from './core.js';
import { groundAt, lineClear, moveBody, solid } from './world.js';
import { hostile, route, walkable } from './combat.js';
import { audio } from './audio.js';
import { createPerformer } from './anim-player.js';
import { animatePerson } from './people.js';
import { bolt, sparks, flash } from './fx.js';
import { on, addDamageMod } from './combat-events.js';
import * as Rel from './relations.js';
import * as R from './rpg.js';
import { spots } from './factionlife.js';
import { CREW, BOWL_MEMORY, DEKE_WING_MEMORY } from './companion-lines.js';

export const IDS = Object.keys(CREW);
export const GAP = 25;          // seconds between lines
export const DOWN = 12;         // seconds on one knee
export const WALK_KEYS = 4, FIGHT_KEYS = 6, BOND_STEP = 3; // 30 points from company at most: never a confidant by walking
const POST = 25, LEAVE_POST = 35, FAR = 45, STUCK = 6;
Rel.registerContact('ilse', 'Keeper Ilse', 'Veyra'); // act1-campaign.js registers the same; whichever loads first
const Q = new THREE.Quaternion(), FWD = V3(0, 0, -1);
const STATS = { tamsin: { hp: 180, take: .5, keep: [3.8, 16, 10] }, deke: { hp: 300, take: .4, keep: [2.6, 7, 3] }, ilse: { hp: 220, take: .5, keep: [2.8, 12, 6] } };

// ---------------------------------------------------------------- state and gating (pure; tests/companions.mjs)
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export function read(flags = G.flags) {
  const c = plain(flags.crew) ? flags.crew : {}, who = IDS.includes(c.who) ? c.who : null;
  return { who, wait: c.wait === true, stance: c.stance === 'ahead' ? 'ahead' : 'close', met: plain(c.met) ? c.met : {}, seen: plain(c.seen) ? c.seen : {}, done: plain(c.done) ? c.done : {} };
}
// The bowl's two outcomes preserve the same support strength, range and cooldown.
export const bowlChoice = (flags = G.flags) => {
  const choice = read(flags).done.ilse;
  return choice === 'mended' || choice === 'cracked' ? choice : null;
};
export function bowlSupport(near, playerPos, companionPos, flags = G.flags) {
  const outcome = bowlChoice(flags), centre = outcome === 'cracked' ? companionPos : playerPos;
  const targets = near.filter(o => o.pos.distanceTo(playerPos) < 9)
    .sort((a, b) => a.pos.distanceTo(centre) - b.pos.distanceTo(centre))
    .slice(0, ['friend', 'confidant'].includes(Rel.stage('ilse', flags)) ? 2 : 1);
  return { targets, focus: outcome ? 28 : 15, cooldown: outcome ? 7 : 9 };
}
function write(flags = G.flags) { return (flags.crew = { ...(plain(flags.crew) ? flags.crew : {}), ...read(flags) }); }
export function metInActOne(flags = G.flags) {
  const a = flags.act1; return !!(read(flags).met.ilse || a?.route === 1 && (a.sanctuaryStep >= 1 || a.sanctuary));
}
// '' when they can be asked to come, otherwise the reason shown beside the greyed option
export function gate(id, g = G) {
  if (!CREW[id]) return 'Not someone who walks with you';
  const c = read(g.flags);
  if (id === 'tamsin' && !g.joined && !(g.story >= 1)) return 'She does not know you yet';
  if (id === 'deke' && !g.joined) return 'He flies with the Kindling, and you are not in it yet';
  if (id === 'ilse' && !metInActOne(g.flags)) return 'She has no reason to leave the hall yet';
  if (!Rel.atLeast(id, 'ally')) return 'They would need to count you an ally';
  if (c.who && c.who !== id) return `${CREW[c.who].name} is with you already`;
  return '';
}
// Time spent and fights survived, each counted once under its own key
export function bond(id, kind) {
  const n = kind === 'fight' ? FIGHT_KEYS : WALK_KEYS;
  for (let i = 1; i <= n; i++) if (!Rel.seen(id, `crew:${kind}${i}`)) return { stage: Rel.nudge(id, BOND_STEP, `crew:${kind}${i}`) };
  return null;
}
// Damage to a companion. They go down, never die; returns true on the hit that drops them
export function wound(m, dmg) {
  if (m.down > 0 || !(dmg > 0)) return false;
  m.hp = Math.max(0, m.hp - dmg * m.take); m.since = 0;
  if (m.hp > 0) return false;
  m.down = DOWN; return true;
}
export function recover(m) { m.down = 0; m.hp = Math.round(m.max * .6); }
// One voice, one line per GAP seconds. Lines that come in the gap are dropped, not queued
export function makeVoice(radio) {
  let wait = 0; const turn = {};
  return {
    tick(dt) { wait -= dt; },
    // answer: a reply to something the player just did to them, which may come inside the gap
    say(id, key, quiet, answer) {
      const pool = CREW[id]?.[key]; if (!pool || !answer && (quiet || wait > 0)) return null;
      const list = Array.isArray(pool) ? pool : [pool], i = (turn[id + key] = (turn[id + key] ?? -1) + 1) % list.length, line = list[i];
      wait = GAP; radio(CREW[id].name, Array.isArray(line) ? line[0] : line); return line;
    },
  };
}

// ---------------------------------------------------------------- the live instance
let live = null;
export function updateCompanions(dt) { live?.(dt); }

export function createCompanions(H) {
  const { step, converse, choose, toast, later, worth, makeJob, offerJob } = H;
  let ent = null, ship = null, handle = null, mark = null, markPip = null, markT = 0, flags = null, waitAt = null;
  let armed = false, fight = 0, fightFor = 0, fightGap = 0, walked = 0, still = 0, think = 0, stuck = 0, path = null, pathT = 0, lean = null, retry = 0, quiet = false, reply = null, hurtAt = 0;
  const last = V3(), pos = V3(), _a = V3(), _b = V3();
  const voice = makeVoice((who, text) => G.api.radio?.(who, text));
  const c = () => read();
  const say = (key, id = c().who) => (id ? voice.say(id, key, quiet || H.uiOpen?.()) : null);
  const answer = (key, id = c().who) => (id ? voice.say(id, key, false, true) : null);
  const friend = id => Rel.atLeast(id, 'friend');
  const save = () => G.api.save?.();
  const rank = (id, kind) => { const b = bond(id, kind); if (b?.stage) toast(`${CREW[id].name}: ${Rel.STAGE_NAME[b.stage].toLowerCase()}`, 'good'); };

  // ------------------------------------------------ the standing twin
  function twin(who) {
    for (const id of IDS) {
      const n = G.npcs?.[id]; if (!n) continue;
      if (id === who) { if (!n.hidden) { n.hidden = true; n.crewHid = true; n.group.visible = false; } }
      else if (n.crewHid) { n.hidden = false; n.crewHid = false; }
    }
  }

  // ------------------------------------------------ places to stand
  const facing = () => G.player.camYaw + Math.PI;
  const offFacing = (x, z) => Math.abs(angDelta(facing(), Math.atan2(x - G.player.pos.x, z - G.player.pos.z)));
  const clearOf = (x, y, z) => Math.abs(groundAt(x, y + .7, z) - y) < .5 && !solid(x, y + 1, z, .5, .8).length;
  // Behind the player, on the same floor, reachable without a wall or a drop between: never in their face
  function spot() {
    const P = G.player, f = P.body.p;
    const nodes = (G.troopNodes?.(P.pos, 3, 18) || []).filter(n => Math.abs(n[1] - f.y) < 1.5 && offFacing(n[0], n[2]) > 1.4 && clearOf(n[0], n[1], n[2]) && lineClear(P.pos, _a.set(n[0], n[1] + 1.1, n[2])))
      .sort((a, b) => Math.hypot(a[0] - f.x, a[2] - f.z) - Math.hypot(b[0] - f.x, b[2] - f.z));
    if (nodes.length) return V3(nodes[0][0], nodes[0][1], nodes[0][2]);
    for (const d of [4, 3, 2.4, 6]) for (const turn of [Math.PI, 2.5, -2.5, 1.8, -1.8]) {
      const a = facing() + turn, x = f.x + Math.sin(a) * d, z = f.z + Math.cos(a) * d;
      if (clearOf(x, f.y, z) && walkable(f, x, z)) return V3(x, f.y, z);
    }
    return null;
  }

  // ------------------------------------------------ the body
  function spawn(id, at) {
    const [e] = G.api.spawnTroops(id, 'kindling', [at], { escort: true, alert: false }) || []; if (!e) return null;
    const s = STATS[id];
    e.group.userData.perform = createPerformer('watch', id.charCodeAt(0));
    Object.assign(e, { name: CREW[id].name, hull: s.hp, hullMax: s.hp, escort: false, cd: 1, angry: false, alert: false });
    e.crew = { id, hold: true, down: 0, hp: s.hp, max: s.hp, take: s.take, since: 9, draw: id === 'deke' ? (friend(id) ? .4 : .55) : 1, talk: 0, tick: walk };
    e.hit = (dmg, own) => {
      const m = e.crew; if (own === G.player || m.hold || G.safe) return;
      if (wound(m, dmg)) { m.hold = true; answer('down', id); }
      e.hull = Math.max(1, m.hp);
    };
    if (id === 'ilse') { const gun = e.group.userData.j?.gun; if (gun) gun.visible = false; } // she does not carry one
    pos.copy(e.pos); last.copy(e.b.p); stuck = 0; path = null;
    handle = { get zone() { return ent && offered() ? G.zone : ''; }, pos, r: 2.8, get label() { return ent?.crew.down > 0 ? `Help ${CREW[id].name} up` : `Talk to ${CREW[id].name}`; }, f: interact, remove() { const i = G.handles.indexOf(handle); if (i >= 0) G.handles.splice(i, 1); } };
    G.handles.push(handle);
    return e;
  }
  // Only when looked at and nothing else is in reach: a friend must not cover a counter, a door or a lift
  function offered() {
    const P = G.player; if (G.mode !== 'foot' || G.safe) return false;
    if (ent.crew.down > 0) return true;
    const dx = pos.x - P.pos.x, dz = pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > 3 || (dx * -Math.sin(P.camYaw) + dz * -Math.cos(P.camYaw)) < d * .8) return false;
    for (const h of G.handles) if (h !== handle && h.zone === G.zone && h.pos.distanceTo(P.pos) < (h.r || 3)) return false;
    for (const k in G.npcs) { const n = G.npcs[k]; if (n.zone === G.zone && !n.hidden && n.pos.distanceTo(P.pos) < 3.6) return false; }
    return true;
  }
  function despawn() {
    if (ent) { G.api.removeEnts([ent]); ent = null; }
    if (ship) { G.api.removeEnts([ship]); ship = null; }
    handle?.remove(); handle = null; unmark();
  }

  // ------------------------------------------------ fighting
  const foe = o => o.kind === 'troop' && o.alive && !o.crew && !(o.calm > 0) && o.faction !== 'kindling' && o.faction !== 'civil' && o.type !== 'duelist' && o.alert && hostile(o, G.player);
  function nearest(from, range, see) {
    let best = null, bd = range;
    for (const o of G.ents) if (foe(o)) { const d = o.pos.distanceTo(from); if (d < bd && (!see || lineClear(from, o.pos))) { bd = d; best = o; } }
    return best;
  }
  // Nobody who is no part of the fight may stand in the way of the shot
  function clearShot(from, to) {
    _b.copy(to).sub(from); const L = _b.length() || 1; _b.divideScalar(L);
    for (const o of G.ents) { if (!o.alive || o.kind !== 'troop' || o.crew || o.faction === 'kindling' || hostile(o, G.player)) continue; _a.copy(o.pos).sub(from); const t = clamp(_a.dot(_b), 0, L); if (_a.addScaledVector(_b, -t).lengthSq() < 1.2) return false; }
    return true;
  }
  function shoot(e, t, dmg, pellets, spread) {
    _a.copy(e.pos).setY(e.b.p.y + 1.4);
    for (let i = 0; i < pellets; i++) {
      const d = V3().copy(t.pos).sub(_a), L = d.length(); d.divideScalar(L || 1);
      if (spread) d.add(V3((Math.random() - .5) * spread, (Math.random() - .5) * spread, (Math.random() - .5) * spread)).normalize();
      bolt(_a, d, 75, { dmg, own: e, fac: 'kindling', col: 0xffa53d, w: .07, len: 1.1, life: L / 75 + .08 });
    }
    audio.sfx('blaster', { vol: .3, pitch: pellets > 1 ? .55 : 1.2 });
  }
  function unmark() { markPip?.removeFromParent(); mark = null; }
  function call(e) {
    const t = nearest(G.player.pos, 40, true); if (!t || t === mark) return;
    markPip ||= new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa53d).multiplyScalar(2), depthTest: false }));
    mark = t; markPip.position.set(0, t.type === 'wisp' ? .9 : 2.3, 0); t.group.add(markPip); say('mark');
  }
  addDamageMod((how, e) => (e === mark && ent?.crew.id === 'tamsin' && !(ent.crew.down > 0) ? (G.flags.arc?.names?.end ? 1.5 : friend('tamsin') ? 1.4 : 1.25) : 1));
  // Ilse never fires: breath back to the player, and whoever is pressing closest is made to stop
  function steady(e) {
    const P = G.player, { targets: near, focus, cooldown } = bowlSupport(G.ents.filter(foe), P.pos, e.pos);
    for (const o of near) { o.stag = Math.max(o.stag || 0, 1.3); o.wind = 0; o.lockT = 0; flash(o.pos, 1.4, 0x6fb8b0, .3, true); }
    P.focus = Math.min(P.focusMax, P.focus + focus);
    flash(P.pos, 1.2, 0x6fb8b0, .35, true); if (near.length) say('mark');
    return cooldown;
  }

  // ------------------------------------------------ on foot, every step (from updateCombat)
  function walk(e, dt) {
    const m = e.crew, b = e.b, P = G.player, st = c(); let want = 0, aim = 0, pitch = 0, tx = b.p.x, tz = b.p.z;
    m.since += dt; e.cd -= dt; m.talk = Math.max(0, m.talk - dt); e.stag = Math.max(0, (e.stag || 0) - dt);
    if (G.safe || !P.alive) { b.v.x = b.v.z = 0; }
    else if (m.down > 0) { m.hold = true; if ((m.down -= dt) <= 0) rise(); }
    else {
      m.hold = !(fight > 0);
      const [close, far, near] = STATS[m.id].keep, t = m.hold ? null : (e.tgt?.alive && foe(e.tgt) ? e.tgt : (e.tgt = nearest(e.pos, 45)));
      const pd = Math.hypot(P.pos.x - b.p.x, P.pos.z - b.p.z);
      if (m.since > 6 && m.hp < m.max) e.hull = m.hp = Math.min(m.max, m.hp + m.max * .1 * dt);
      if (t && !st.wait && pd < 22 && m.id !== 'ilse') {
        const d = Math.hypot(t.pos.x - b.p.x, t.pos.z - b.p.z), seen = lineClear(e.pos, t.pos);
        if (!seen || d > far) { tx = t.pos.x; tz = t.pos.z; want = 5; }
        else if (d < near) { tx = b.p.x * 2 - t.pos.x; tz = b.p.z * 2 - t.pos.z; want = 3.5; }
      } else if (!st.wait) {
        const ahead = st.stance === 'ahead', a = facing() + (ahead ? .25 : 2.7), r = ahead ? 5 : close;
        tx = P.pos.x + Math.sin(a) * r; tz = P.pos.z + Math.cos(a) * r;
        if (!walkable(P.body.p, tx, tz)) { tx = P.pos.x; tz = P.pos.z; }
        const d = Math.hypot(tx - b.p.x, tz - b.p.z);
        if (d > (m.moving ? .6 : 1.6) && !(tx === P.pos.x && pd < close)) want = pd > 8 ? 11 : pd > 5 ? 7.5 : Math.max(2.2, Math.min(5, d * 2));
      }
      m.moving = want > 0;
      if (t) {
        const dx = t.pos.x - b.p.x, dz = t.pos.z - b.p.z, d = Math.hypot(dx, dz);
        e.yaw += angDelta(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); aim = 1; pitch = Math.atan2(t.pos.y - e.pos.y, d);
        if (e.cd <= 0 && !e.stag) {
          if (m.id === 'ilse') e.cd = steady(e);
          else if (lineClear(e.pos, t.pos) && clearShot(e.pos, t.pos)) {
            if (m.id === 'deke') { if (d < 11) { e.cd = 1.5; shoot(e, t, 4, friend('deke') ? 7 : 5, .09); } }
            else if (d < 30) { e.cd = 1.1; shoot(e, t, 9, 1, .015); call(e); }
          }
        }
      }
    }
    let dx = tx - b.p.x, dz = tz - b.p.z;
    if (want) {
      if (!walkable(b.p, tx, tz)) { if ((pathT -= dt) <= 0) { pathT = .8; path = route(b.p, _a.set(tx, b.p.y, tz)); } const w = path?.[0]; if (w) { dx = w[0] - b.p.x; dz = w[2] - b.p.z; if (Math.hypot(dx, dz) < 1.1) path.shift(); } }
      const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      if (groundAt(b.p.x + dx * .7, b.p.y + .6, b.p.z + dz * .7) < b.p.y - 1.5) want = 0; // no floor that way
      if (want && !aim) e.yaw += angDelta(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 9);
    } else if (!aim && !(m.down > 0) && Math.hypot(P.pos.x - b.p.x, P.pos.z - b.p.z) < 5) e.yaw += angDelta(e.yaw, Math.atan2(P.pos.x - b.p.x, P.pos.z - b.p.z)) * Math.min(1, dt * 3);
    b.v.x = damp(b.v.x, want ? dx * want : 0, 9, dt); b.v.z = damp(b.v.z, want ? dz * want : 0, 9, dt);
    if (b.wall && b.ground && want) b.v.y = 5;
    b.v.y -= 22 * dt; moveBody(b, dt);
    e.pos.set(b.p.x, b.p.y + 1.1, b.p.z); pos.copy(e.pos); e.group.position.copy(b.p); e.group.rotation.y = e.yaw;
    animatePerson(e.group, { speed: Math.hypot(b.v.x, b.v.z), aim, pitch, air: !b.ground, talk: m.talk > 0, lookYaw: m.talk > 0 ? angDelta(e.yaw, Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z)) : 0, dead: m.down > 0 ? .36 : 0 }, dt);
  }
  function rise() { const m = ent.crew; recover(m); ent.hull = m.hp; answer('up'); }

  // ------------------------------------------------ Deke's finch
  function fly(e, dt) {
    const v = G.veh, m = e.crew; if (!v) return;
    m.since += dt; e.cd -= dt; if (m.down > 0 && (m.down -= dt) <= 0) { recover(m); e.hull = e.hullMax; }
    let t = null, bd = 800;
    m.hold = G.safe || m.down > 0; // hostile() reads it: nobody is anyone's target while it is set
    if (!m.hold) { for (const o of G.ents) if (o.kind === 'ship' && o.alive && o !== e && (o.ai?.tgt === G.player || o.ai?.tgt === e || o.sinceHit < 4) && hostile(e, o)) { const d = o.pos.distanceTo(e.pos); if (d < bd) { bd = d; t = o; } } m.hold = !t; }
    _a.set(16, 3, 10).applyQuaternion(v.q).add(v.pos);
    if (e.pos.distanceTo(_a) > 600) e.pos.copy(_a);
    e.vel.copy(v.vel).addScaledVector(_b.copy(_a).sub(e.pos), 1.6); e.pos.addScaledVector(e.vel, dt);
    if (t) {
      _b.copy(t.pos).sub(e.pos).normalize(); e.q.slerp(Q.setFromUnitVectors(FWD, _b), Math.min(1, dt * 3));
      if (e.cd <= 0) { e.cd = .45; bolt(_a.copy(e.pos).addScaledVector(_b, e.r + 2), _b, 800, { dmg: 5, own: e, fac: 'kindling', col: 0xffa53d, w: .35, len: 11, life: 1.2 }); }
    } else e.q.slerp(v.q, Math.min(1, dt * 4));
    e.group.position.copy(e.pos); e.group.quaternion.copy(e.q);
  }
  function launch() {
    const v = G.veh; if (!v) return;
    const at = V3(16, 3, 10).applyQuaternion(v.q).add(v.pos), [s] = G.api.spawnShips('finch', 'kindling', 1, at, { spread: 0, name: 'Deke' }) || []; if (!s) return;
    s.crew = { id: 'deke', hold: true, down: 0, hp: s.hull, max: s.hull, take: .3, since: 9, tick: fly };
    s.hit = (dmg, own) => { const m = s.crew; if (own !== G.player && !m.hold && wound(m, dmg)) m.hold = true; };
    s.q.copy(v.q); ship = s; say('wing', 'deke');
  }

  // ------------------------------------------------ talking to them in the field
  function interact() {
    const m = ent?.crew; if (!m) return;
    if (m.down > 0) return rise();
    const id = m.id, st = c(); m.talk = 3;
    choose(CREW[id].name, CREW[id].verb, greeting(id) || 'What do you need?', [
      st.wait ? { t: 'With me', f: later(() => { write().wait = false; waitAt = null; answer('come'); save(); }) } : { t: 'Wait here', f: later(() => { write().wait = true; waitAt = Object.assign(ent.b.p.clone(), { zone: G.zone }); answer('wait'); save(); }) },
      st.stance === 'close' ? { t: 'Go ahead', note: 'They lead', f: later(() => { write().stance = 'ahead'; save(); }) } : { t: 'Stay close', note: 'They follow', f: later(() => { write().stance = 'close'; save(); }) },
      ...errand(id), ...bowlMemory(id), ...wingMemory(id),
      { t: 'Head home', note: 'They go back to their post', f: later(() => dismiss('leave')) },
      { t: 'Leave', f: later() },
    ]);
  }
  function dismiss(key) {
    const id = c().who; if (!id) return;
    answer(key, id); Object.assign(write(), { who: null, wait: false }); waitAt = null; despawn(); twin(null); save();
  }
  function invite(id) {
    if (gate(id)) return;
    Object.assign(write(), { who: id, wait: false }); armed = false; waitAt = null; despawn();
    const n = G.npcs?.[id];
    if (n && G.mode === 'foot' && n.zone === G.zone && n.pos.distanceTo(G.player.pos) < 8) { twin(id); ent = spawn(id, n.pos); }
    answer('join', id); toast(`${CREW[id].name} is with you`, 'good'); save();
  }

  // Both ordinary post and field dialogue can acknowledge earned trust.
  // Preserve campaign greetings, reject an old callback after slot/stage
  // replacement, and never write relationship or reward state for revisiting.
  function wingMemory(id) {
    if (id !== 'deke' || !G.joined || G.prologueActive) return [];
    const flags = G.flags, tier = Rel.stage(id, flags), who = read(flags).who;
    if (!DEKE_WING_MEMORY[tier]) return [];
    return [{ t: 'How is the wing?', note: 'A quiet word with Deke', f: later(() => {
      if (G.flags !== flags || !G.joined || G.prologueActive || Rel.stage(id, flags) !== tier || read(flags).who !== who) return;
      converse(DEKE_WING_MEMORY[tier]);
    }) }];
  }

  // ------------------------------------------------ her errand: "The Second Bowl"
  const bowlMemory = id => {
    const outcome = id === 'ilse' && bowlChoice();
    return outcome ? [{ t: 'How is the bowl?', note: outcome === 'mended' ? 'She watches the ground around you' : 'She watches the ground around herself',
      f: later(() => {
        if (bowlChoice() !== outcome) return;
        converse(BOWL_MEMORY[outcome]);
      }) }] : [];
  };
  // The same open dialogue can outlive an accepted choice or a replaced save.
  const finishBowl = (s, flags, outcome) => {
    if (G.flags !== flags || s.done || H.running() !== 'crew_bowl') return;
    const prior = bowlChoice(flags);
    if (prior && prior !== outcome) return;
    if (!prior) write(flags).done.ilse = outcome;
    s.done = true;
  };
  const errand = (id, busy = !!H.running()) => (id === 'ilse' && friend('ilse') && metInActOne() && !bowlChoice()
    ? [{ t: 'The second bowl', note: 'Something of hers', off: busy, f: later(() => { if (!H.running() && friend('ilse') && metInActOne() && !bowlChoice()) offerJob('Keeper Ilse', 'The second bowl', 'My mother sold one of the hall bowls the winter the roof failed. I have heard it is for sale again. I do not want to go alone.', makeJob('crew_bowl')); }) }] : []);
  const find = (text, at, label, prompt, pages) => step(text, {
    cp: true, marker: () => ({ zone: 'city', pos: at, label }),
    start: (s, b) => { const h = b.interact({ zone: 'city', pos: at, label: prompt, r: 3, f: () => converse(pages, () => { h.remove(); s.done = true; }) }); },
  });
  const jobs = {
    crew_bowl(r) {
      const stall = spots('sump', r, 1)[0], shelf = spots('collegium', r, 1)[0];
      return { title: 'The Second Bowl', reward: worth(140, 900), desc: 'A sounding bowl left the Tacet House in a hard winter. Find it, read what her mother wrote, and help Ilse decide what to do with it.', steps: () => [
        find('Find the cracked bowl at a Sump stall', stall, 'Bowl seller', 'Ask about the Tacet bowl', [
          ['Stall keeper', 'Cracked clean down one side. A woman sold it for roof slate, and came back twice to look at it.', 'I will take it.'],
          ['Stall keeper', 'Her name is in the lending book up at the Collegium. She wrote in it every week. Mostly weather.', 'Thank you.']]),
        find('Read her mother\'s sweeping book at the Orrery Collegium', shelf, 'Sweeping book', 'Read the sweeping book', [
          ['Sweeping book', '"Rain. Swept the east stair. Sold the second bowl. Ilse asked what it sounded like. I said I could not say."', 'Turn the page.'],
          ['Sweeping book', '"Dry. Swept. She has stopped asking. I find I wish she would not."', 'Close the book.']]),
        step('Bring the bowl to Keeper Ilse at the Tacet House', {
          cp: true, talk: 'ilse', marker: () => H.npcMark('ilse', 'Keeper Ilse'),
          onTalk: s => {
            const flags = G.flags, prior = bowlChoice(flags);
            // A save taken between selection and mission settlement keeps the decision.
            if (prior) return converse(BOWL_MEMORY[prior], () => finishBowl(s, flags, prior));
            converse([['Keeper Ilse', 'That is hers. Ours. It can be mended, and then it will ring a note it never had. Or it stays as she last heard it.', 'What do you want?'],
            ['Keeper Ilse', 'I am asking what you would do. I will not pretend the choice is only mine.', 'Then this.']], () => choose('Keeper Ilse', 'The second bowl', 'Mend it, or leave it cracked?', [
            { t: 'Mend it', note: 'Let it sound like now · support prioritises you', f: later(() => finishBowl(s, flags, 'mended')) },
            { t: 'Leave it cracked', note: 'Keep what her mother kept · support prioritises Ilse', f: later(() => finishBowl(s, flags, 'cracked')) },
            { t: 'Not yet', f: later() }])); },
        }),
      ], win: () => { const outcome = bowlChoice(); if (!outcome || Rel.seen('ilse', 'crew:bowl')) return; if (Rel.nudge('ilse', 8, 'crew:bowl')) toast(`Keeper Ilse: ${Rel.STAGE_NAME[Rel.stage('ilse')].toLowerCase()}`, 'good'); G.api.radio('Keeper Ilse', CREW.ilse[outcome]); save(); } };
    },
  };
  const deeds = { crew_bowl: [3] };

  // ------------------------------------------------ hooks for missions.js
  function services(id, busy) {
    if (!CREW[id] || G.prologueActive || c().who === id) return [];
    const why = gate(id);
    return [{ t: 'Walk with me', note: why || 'Comes along on foot', off: !!why, f: later(() => invite(id)) }, ...errand(id, busy), ...bowlMemory(id), ...wingMemory(id)];
  }
  function greeting(id) { const d = id === 'ilse' && bowlChoice(); return d ? CREW.ilse[d] : undefined; }

  // ------------------------------------------------ what the player does
  const fighting = () => ent || ship;
  on('deflect', () => { if (fighting()) say('deflect'); });
  on('hurt', () => { if (fighting() && G.player.hp < G.player.maxHp * .4 && G.time - hurtAt > 60) { hurtAt = G.time; say('hurt'); } });
  on('kill', ({ e }) => { if (fighting() && e?.unprovoked) say('unprovoked'); if (e === mark) unmark(); });

  // ------------------------------------------------ management, every live step in every zone
  function update(dt) {
    if (flags !== G.flags) { flags = G.flags; despawn(); waitAt = null; armed = false; lean = null; walked = still = fight = fightFor = 0; reply = null; }
    if (G.prologueActive) return;
    const st = c(), P = G.player;
    if (!st.who) { if (ent || ship) despawn(); twin(null); return; }
    voice.tick(dt); twin(st.who);
    if (!P.alive) { despawn(); fight = 0; return; }
    if (G.safe) return;
    if (ent?.removed) { ent = null; handle?.remove(); handle = null; mark = null; }
    if (ship?.removed || ship && !ship.alive) ship = null;
    const id = st.who, n = G.npcs?.[id];
    if (ent && ent.crew.id !== id || ship && id !== 'deke') despawn();
    // near their own post they step back to it, so that whoever wants to talk to them there can
    if (n && G.mode === 'foot' && n.zone === G.zone) { const d = n.pos.distanceTo(P.pos); if (d > LEAVE_POST) armed = true; else if (armed && d < POST) return dismiss('post'); } else armed = true;
    if (G.mode !== 'foot') {
      if (ent) despawn();
      const wing = id === 'deke' && !st.wait && G.mode === 'fly' && (G.zone === 'space' || G.zone === 'city') && !G.crossing && !G.skip;
      if (wing && !ship) launch(); else if (!wing && ship) despawn();
    } else {
      if (ship) despawn();
      if (ent && ent.zone !== G.zone) despawn();
      if (st.wait && waitAt && ent && ent.pos.distanceTo(P.pos) > 70) despawn(); // out of sight: they stay, and are there when you come back
      if (st.wait && !waitAt && !ent) write().wait = false; // a reload keeps no positions
      if (!ent && !G.crossing && (retry -= dt) <= 0) {
        retry = .6;
        const at = c().wait && waitAt ? (waitAt.zone === G.zone && waitAt.distanceTo(P.body.p) < FAR ? waitAt : null) : spot();
        if (at) ent = spawn(id, at);
      }
    }
    if (!ent || (think += dt) < .25) return;
    const span = think; think = 0;
    if (!c().wait) keepUp(span);
    attend(span, id);
  }
  // left far behind, wedged or fallen: come in again from out of view
  function keepUp(dt) {
    const e = ent, P = G.player, d = e.pos.distanceTo(P.pos);
    if (d < 7 || e.pos.distanceTo(last) > .5 || e.crew.down > 0 || fight > 0) { last.copy(e.pos); stuck = 0; } else stuck += dt;
    if (d <= FAR && e.b.p.y >= P.body.p.y - 20 && stuck <= STUCK) return;
    const at = spot(); if (!at) return;
    e.b.p.copy(at); e.b.v.set(0, 0, 0); e.pos.set(at.x, at.y + 1.1, at.z); pos.copy(e.pos); e.group.position.copy(at); e.home.copy(at); last.copy(e.pos); stuck = 0; path = null;
  }
  function attend(dt, id) {
    const P = G.player, e = ent; if (!e) return;
    const pressing = G.ents.some(o => foe(o) && o.pos.distanceTo(P.pos) < 40);
    fight = pressing ? 4 : Math.max(0, fight - dt);
    if (fight > 0) { fightFor += dt; still = 0; reply = null; if (mark && (!mark.alive || !foe(mark))) unmark(); }
    else { unmark(); if (fightFor > 6 && G.time - fightGap > 60) { fightGap = G.time; rank(id, 'fight'); } fightFor = 0; }
    if (!c().wait && (walked += dt) > 300) { walked = 0; rank(id, 'walk'); }
    still = Math.hypot(P.vel.x, P.vel.z) < .5 && !fight ? still + dt : 0;
    if (reply) { if ((reply.t -= dt) <= 0) { if (!quiet && !H.uiOpen?.()) G.api.radio('You', reply.line); reply = null; } return; }
    const align = R.rpgState().align; if (lean !== null && align !== lean) say(align > lean ? 'mercy' : 'cruel'); lean = align;
    if (fight > 0 || e.crew.down > 0) return;
    const place = G.api.placeAt?.(P.pos)?.id, key = `${id}:${place}`;
    if (place && CREW[id]['d:' + place] && !c().seen[key]) { if (say('d:' + place)) { write().seen[key] = 1; e.crew.talk = 3; } return; }
    if (still > 8) { const l = say('idle'); if (l) { still = -40; e.crew.talk = 3; reply = { t: 4, line: l[1] }; } return; }
    if (G.api.rain?.() > .3) say('rain'); else { const t = G.api.timeOfDay?.(); if (t > .36 && t < .66) say('night'); }
  }
  live = update;
  return { jobs, deeds, services, greet: greeting, update: (dt, busy) => { quiet = !!busy; }, get entity() { return ent; }, get wing() { return ship; } };
}
