// Entities, projectiles, fighter AI, capital turrets, ground troops, Dominion heat response.
import { THREE, G, V3, clamp, damp, rand, pick, angDelta } from './core.js';
import { roots, zoneRoot, solid, raycast, lineClear, moveBody, groundAt } from './world.js';
import { orbitFor } from './universe.js';
import { VEH, buildShip } from './ships.js';
import { spec, look as shipLook } from './fleet.js';
import { makePerson, animatePerson, LOOKS, disposeHeroBlade } from './people.js';
import { bolts, bolt, clearBolts, explode, sparks, flash, particle, smoke, debris } from './fx.js';
import { traffic, env } from './city.js';
import { caps, killCap, reviveCap } from './space.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { RADIO } from './lines.js';
import { guardBolt, guardStrike, BLADE_SLOT } from './melee.js';
import * as Hunter from './silencer.js';
import * as Foes from './foes.js';
import { ACT1_DUELISTS } from './act1-canon.js';
import { addXp, XP, lootKill, rollCorpseLoot, lean, stand, rpgState } from './rpg.js';
import { attachCorpse, retainCorpse, hasCorpse, syncCorpse, clearCorpseBodies, updateCorpseBodies } from './corpse-loot.js';
import { corpseKey } from './corpse-loot-state.js';
import { bump, unlock } from './journal.js';
import { personOnRay, eachPerson, others } from './crowd.js';
import { emit, damageFactor } from './combat-events.js';

const F = V3(0, 0, -1), _a = V3(), _b = V3(), _c = V3(), _d = V3(), _e = V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = V3(0, 1, 0);
export const COL = { dominion: 0xa56bff, kindling: 0xffa53d, pirate: 0xff4a36, civil: 0x7fe0d0, player: 0x7dffd8, crown: 0xf2cf7a, guild: 0x8fd0ff, wardens: 0x86e0b4 };
// Standing fleets with no quarrel: they fight raiders, and you only if you fire on them.
export const NAVIES = new Set(['crown', 'guild', 'wardens']);

// The historical opening shares scenery with the present-day campaign,
// not targets, damage or factions. In normal play this admits every entity.
const inEncounter = e => !G.prologueActive || e === G.player || e?.prologue === true;
// Authored onboarding actors only: never alter normal campaign archetype stats.
const tutorialEase = e => G.prologueActive && e.prologue === true && e.tutorialEase === true;
export function hostile(a, b) {
  if (!inEncounter(a) || !inEncounter(b)) return false;
  // A field companion (companions.js) holds fire until the player is in a fight, then takes only the player's enemies
  const m = a.crew ? a : b.crew ? b : null; if (m) { const o = m === a ? b : a; return !m.crew.hold && o.faction !== 'kindling' && o.faction !== 'civil' && o.type !== 'duelist' && hostile(o, G.player); }
  const x = a.faction, y = b.faction; if (x === y || x === 'civil' || y === 'civil') return false;
  if (x === 'player' || y === 'player') { const o = x === 'player' ? b : a, f = o.faction; if (f === 'kindling') return false; if (f === 'pirate') return true; if (NAVIES.has(f)) return !!o.angry; return !!o.angry || G.heat > 0 || (G.zone === 'space' && G.joined); }
  return true;
}
export const pose = e => e.kind === 'troop' ? _e.copy(e.pos) : e.pos;
let uid = 1;
// ------------------------------------------------------------ ships
export function spawnShips(type, faction, n, at, o = {}) {
  const out = [], d = o.loadout ? spec(VEH[type], o.loadout) : VEH[type], lv = 1 + (o.level || 0) * .25;
  for (let i = 0; i < n; i++) {
    const s = o.spread ?? 120, g = buildShip(type, o.loadout ? shipLook(o.loadout) : undefined), e = { id: uid++, kind: 'ship', type, fitted: o.loadout ? d : null, faction, name: o.name || d.name, pos: V3(at.x + rand(-s, s), at.y + rand(-s, s) * .4, at.z + rand(-s, s)), q: new THREE.Quaternion(), vel: V3(), r: Math.max(d.r, 5), hull: d.hull * lv, hullMax: d.hull * lv, shield: d.shield * lv, shieldMax: d.shield * lv, alive: true, group: g, zone: G.zone, ai: { t: 0, st: 'seek', tgt: null, fire: rand(0, 1.5), home: V3().copy(at), brk: 0 }, target: o.target || null, dest: o.dest || null, passive: !!o.passive, skill: o.skill ?? .5, sinceHit: 9 };
    _a.copy(o.face || G.player.pos).sub(e.pos).normalize(); e.q.setFromUnitVectors(F, _a.lengthSq() > .1 ? _a : F); e.group.position.copy(e.pos); e.group.quaternion.copy(e.q);
    e.hit = (dmg, own, dir, ordnance) => hitShip(e, dmg, own, ordnance); roots[G.zone].add(g); G.ents.push(e); out.push(e);
  }
  return out;
}
// Dominion who had no quarrel with the hero when first struck; killing them is cruelty, not self-defence
const provoke = e => { if (e.faction === 'dominion' && !e.mission && !hostile(e, G.player)) e.unprovoked = true; };
const say = (t, k = 'info') => { if (t) ui.toast(t, k); };
function harm(n, traders) { say(lean(-n, 'harm')); if (traders) say(stand('traders', -traders), 'bad'); }
// Killing moves standing a little; kills alone stop short of the bottom of the scale
function blood(e) {
  if (e.sponsor) { if (rpgState().standing[e.sponsor] > -60) say(stand(e.sponsor, -.6), 'bad'); return; }
  if (e.faction === 'dominion') { if (rpgState().standing.dominion > -60) say(stand('dominion', e.kind === 'troop' ? -.3 : e.kind === 'sub' ? -1 : -.6), 'bad'); if (e.unprovoked) say(lean(-4, 'unprovoked')); }
  else if (e.type === 'thug' || e.type === 'hookman') say(stand('syndicate', -.6), 'bad');
  else if (e.type === 'scrapper') say(stand('traders', .5), 'good');
}
// Hurting someone who was no threat (crowd.js). A patrol that sees it reacts at once; a bystander calls it in a little later.
let report = null;
G.civHurt = (q, down) => {
  harm(down ? 6 : 2, down ? 3 : 1); if (G.zone !== 'city') return; const n = down ? 1.2 : .6;
  if (seenByDominion(V3(q.x, q.y + 1.2, q.z))) { report = G.witness = null; addHeat(n); } else { const w = others(q, 28); if (w) { report = { t: report?.t ?? 7, n: Math.max(n, report?.n || 0) }; if (!G.witness && w.wait !== undefined) { G.witness = { q: w, done() { report = G.witness = null; } }; ui.toast(`${w.name} saw that, and is going to call it in`, 'bad'); } } }
};
// The clock stops while the hero is talking to the witness (missions.crowdTalk); a witness who falls cannot report
function reportTick(dt) { const w = G.witness; if (w && (w.q.down || w.q.in || G.zone !== 'city')) { if (w.q.down) report = null; G.witness = null; } if (w && w.q.talk > 0 && G.safe) return; if (report && (report.t -= dt) <= 0) { const n = report.n; report = G.witness = null; if (G.zone === 'city' && G.player.alive) { ui.toast('A witness reported you', 'bad'); addHeat(n); } } }
function hitShip(e, dmg, own, ordnance) {
  if (!e.alive || !inEncounter(e) || !inEncounter(own)) return;
  e.sinceHit = 0;
  if (own === G.player) {
    provoke(e);
    if (e.faction === 'civil' && !e.struck) { e.struck = true; harm(4, 2); }
  }
  if (ordnance === 'torpedo') dmg *= .25;
  if (e.shield > 0) {
    const factor = ordnance === 'ion' ? 2.6 : 1;
    const hit = Math.min(dmg * factor, e.shield);
    e.shield -= hit;
    dmg -= hit / factor;
    sparks(e.pos, 4, 0x7fd8ff, 12, .8, .3);
  } else sparks(e.pos, 7, 0xffb060, 18, .7, .5);
  if (ordnance === 'ion') {
    e.ai.fire = Math.max(e.ai.fire || 0, 2.4);
    dmg *= .15;
  }
  e.hull -= dmg;
  if (own === G.player) { if (e.faction === 'dominion') { e.angry = true; if (G.zone === 'city') addHeat(.35); } else if (e.faction === 'civil') { addHeat(.5); e.scared = 6; } if (hostile(e, G.player)) e.ai.tgt = G.player; }
  if (e.hull <= 0) { e.alive = false; explode(e.pos, clamp(e.r / 6, 1, 5)); killed(e, own); }
}
function killed(e, own) {
  const mate = !!own?.crew; if (own !== G.player && !mate || G.prologueActive) return; G.kills = (G.kills || 0) + 1; emit('kill', { e, by: mate ? 'crew' : G.strikeBy || 'other' }); // a friend's kill pays the player but never raises heat
  const pay = { lancet: 45, halberd: 140, scrapper: 60, trooper: 15, officer: 40, thug: 20, bulwark: 45, marksman: 45, wisp: 20, baton: 35, hookman: 40, silencer: 400 }[e.type] || (e.kind === 'sub' ? 60 : 0); const physical=e.kind==='troop'&&e.type!=='wisp'&&!e.act1Role&&!e.crew&&!orbitFor(G.zone)&&!['kindling','player'].includes(e.faction);
  // Civilian combat actors can genuinely die, but the existing civilian
  // no-reward policy is intentional. They leave an inspectable empty body.
  const body=physical?attachCorpse(e,()=>e.faction==='civil'?[]:rollCorpseLoot(e),e.faction==='civil'?null:e.corpseKey):null;
  const spoil = physical || e.faction === 'civil' || e.faction === 'kindling' ? '' : lootKill(e);
  if (pay && e.faction !== 'civil') { G.credits += pay; ui.toast(`${e.name} destroyed  +${pay} cr${spoil ? `  (${spoil})` : ''}`, 'good'); } else say(spoil, 'good');
  if (e.faction === 'civil') harm(10, 6); else blood(e);
  if (e.faction === 'dominion') { G.rep = (G.rep || 0) + 1; if (G.zone === 'city' && !mate) addHeat(e.kind === 'troop' ? .4 : 1); }
  if (e.faction === 'civil') { addHeat(1.5); ui.toast('Civilian casualty', 'bad'); }
  else if (e.faction !== 'kindling') {
    const [xp, key] = e.kind === 'ship' ? ['ship', 'shipKills'] : e.kind === 'sub' ? ['subsystem', 'subsystems'] : [HINT[e.type] ? 'specialist' : 'trooper', 'footKills'];
    addXp(XP[xp], xp); bump(key); if (e.type === 'silencer') { addXp(XP.silencer, 'silencer'); bump('silencers'); unlock('silencer'); Hunter.fell(e); } if (pay) bump('earned', pay); if (e.kind === 'ship') unlock(e.type); if (e.faction === 'dominion') unlock('dominion');
  }
  if (e.kind === 'ship' && Math.random() < .3 && G.zone === 'space') ui.radio(pick(['Finch two', 'Deke', 'Finch four']), pick(G.joined ? RADIO.kill : RADIO.traffic));
  if(body?.key)G.api?.save?.();
}
// removed marks a target taken away while still standing (a zone change, a death, a despawn), so it is not read as beaten
const releaseAct1Rig=e=>{if(!e.act1Role||e.act1Released)return;e.act1Released=true;disposeHeroBlade(e.group);if(e.group?.userData.cloth)e.group.userData.j.hips.children[0]?.geometry?.dispose();};
export function removeEnts(list) { for (const e of list) { const body=!e.alive&&retainCorpse(e); releaseAct1Rig(e); if (e.alive) e.removed = true; e.alive = false; if(!body)e.group?.removeFromParent(); const i = G.ents.indexOf(e); if (i >= 0) G.ents.splice(i, 1); } }
export function clearZone() { report = null; clearCorpseBodies(); removeEnts(G.ents.filter(e => e.kind !== 'sub' || true)); clearBolts(); }

// At most two fighters press an attack on the player at once
function turnToShoot(e, max = 2, hold = 1.2) { let n = 0; for (const o of G.ents) if (o !== e && o.shotAt > G.time - hold) n++; if (n >= max) return false; e.shotAt = G.time; return true; }
function shipAI(e, dt) {
  const d = e.fitted || VEH[e.type], ai = e.ai, easy = tutorialEase(e); ai.t -= dt; ai.fire -= dt; ai.brk -= dt; e.sinceHit += dt; if (e.sinceHit > 6 && e.shield < e.shieldMax) e.shield = Math.min(e.shieldMax, e.shield + e.shieldMax * .06 * dt);
  if (e.scared) e.scared = Math.max(0, e.scared - dt);
  if (ai.t <= 0) {
    ai.t = rand(.6, 1.3); let best = null, bd = G.zone === 'space' ? 2600 : 2400;
    if (e.choose) best = e.choose(e);   // a wing under orders (capital-wings.js)
    else if (!e.passive && d.guns?.length) {
      if (e.target?.alive && hostile(e, e.target) && Math.random() < .75) best = e.target;
      else { for (const o of G.ents) { if (!o.alive || o === e || !hostile(e, o) || (o.kind === 'sub' && (o.cap.shielded || o.inv)) || o.kind === 'troop') continue; const q = o.pos.distanceTo(e.pos) * (o.kind === 'sub' ? 1.6 : 1); if (q < bd) { bd = q; best = o; } } if (G.player.alive && !G.sheltered && hostile(e, G.player) && !(G.hidden && G.heat > 0 && e.faction === 'dominion')) { const crowd = G.ents.reduce((n, o) => n + (o.ai?.tgt === G.player ? 1 : 0), 0), q = G.player.pos.distanceTo(e.pos) * (crowd > 3 ? 1.8 : .9); if (q < bd) best = G.player; } }
    }
    ai.tgt = best;
  }
  const max = d.max * (G.zone === 'space' ? 1.35 : 1) * (easy ? .4 : 1); let want = max * .55, dir = _a;
  const t = ai.tgt;
  if (ai.brk > 0) { dir.copy(ai.away); want = max * (t === G.player ? .85 : 1.15); }
  else if (t && t.alive) {
    _b.copy(t.pos).sub(e.pos); const L = _b.length(), tt = L / 800; dir.copy(_b).addScaledVector(t.vel || _c.set(0, 0, 0), tt * .9).normalize(); want = L > 700 ? max * 1.1 : Math.max(max * .5, Math.min(max, (t.vel?.length() || 0) + 25));
    const clear = t.kind === 'sub' ? 260 : 130 + e.r;
    if (L < clear) { ai.brk = t === G.player ? rand(3, 5) : rand(1.1, 2.4); ai.away = V3(rand(-1, 1), rand(-.5, .9), rand(-1, 1)).addScaledVector(_b.normalize(), -.6).normalize(); }
    _c.copy(F).applyQuaternion(e.q); const dot = _c.dot(dir);
    if (dot > .985 && L < 1000 && ai.fire <= 0 && !(t === G.player && (G.safe || !turnToShoot(e)))) {
      ai.burst = (ai.burst || 0) + 1; ai.fire = easy ? rand(3, 4.5) : ai.burst % 4 === 0 ? (t === G.player ? rand(1.6, 3) : rand(1, 2)) : .14; const gs = d.guns, gp = gs[ai.burst % gs.length];
      _d.set(...gp).applyQuaternion(e.q).add(e.pos); const sp = (t === G.player ? .036 - e.skill * .016 : .02) * (easy ? 5 : 1); _c.copy(dir).add(_e.set(rand(-sp, sp), rand(-sp, sp), rand(-sp, sp))).normalize();
      bolt(_d, _c, 800, { dmg: easy ? 1 : e.fitted ? 6 * e.fitted.gun.dmg * e.fitted.power : e.type === 'halberd' ? 11 : 6, own: e, fac: e.faction, col: COL[e.faction], w: .35, len: 11, life: 1.5 }); const dd = _d.distanceTo(G.cam.position); if (dd < 700) audio.sfx(e.faction === 'dominion' ? 'domlaser' : 'laser', { vol: .35 * (1 - dd / 700) });
    }
  } else { // cruise or orbit home
    const h = e.dest || ai.home; _b.copy(h).sub(e.pos); const L = _b.length();
    if (e.dest) { dir.copy(_b).normalize(); want = e.homing ? max * 1.2 : L < 500 ? L * .12 : max * .6; if (L < 60) { e.arrived = true; want = 0; } } else { dir.set(-_b.z, (h.y - e.pos.y) * .8, _b.x).normalize().addScaledVector(_b.normalize(), clamp((L - 300) / 300, -1, 1)).normalize(); }
  }
  // look-ahead avoidance
  if (((ai.k = (ai.k || 0) + 1) + e.id) % 3 === 0) {
    _c.copy(F).applyQuaternion(e.q); const look = Math.max(60, e.vel.length() * 1.5), hd = raycast(e.pos, _c, look); ai.block = hd < look ? 1 - hd / look + .35 : Math.max(0, (ai.block || 0) - .2);
  }
  if (ai.block > 0) { dir.y += ai.block * 2.4; dir.normalize(); want *= 1 - Math.min(.6, ai.block * .5); }
  if (G.zone === 'city' && e.pos.y < -300) dir.y += .3;
  _m.lookAt(_c.set(0, 0, 0), dir, UP); _q.setFromRotationMatrix(_m); const ang = e.q.angleTo(_q), step = d.turn * .58 * dt * (easy ? .42 : 1); e.q.slerp(_q, ang > .0001 ? Math.min(1, step / ang) : 1);
  _c.copy(F).applyQuaternion(e.q); e.vel.lerp(_c.multiplyScalar(want), 1 - Math.exp(-1.6 * dt)); e.pos.addScaledVector(e.vel, dt);
  // bank into turns
  _c.set(1, 0, 0).applyQuaternion(e.q); const bank = clamp(-_c.dot(dir) * 1.6, -1.1, 1.1); ai.bank = damp(ai.bank || 0, bank, 3, dt);
  e.group.position.copy(e.pos); e.group.quaternion.copy(e.q).multiply(_q2.setFromAxisAngle(_c.set(0, 0, 1), ai.bank));
  if (e.hull < e.hullMax * .4 && Math.random() < dt * 24) particle(e.pos.x, e.pos.y, e.pos.z, rand(-3, 3), rand(-1, 5), rand(-3, 3), 0xff6a2a, 3, 1);
}
// ------------------------------------------------------------ capital subsystems
export function armCaps() {
  // A spawn can rebuild the orbital defences without changing zones.
  removeEnts(G.ents.filter(e => e.kind === 'sub'));
  if (G.prologueActive) return;
  for (const id in caps) {
    const c = caps[id]; if (!c.alive || c.dying) continue; c.subs = [];
    for (const s of c.defs) {
      if (c.type === 'relay' && G.flags[id + 'dead'] && G.story > 4) continue;
      const e = { id: uid++, kind: 'sub', type: s.kind, sub: s, cap: c, capId: id, faction: c.faction, name: `${c.name}: ${s.name}`, pos: V3(...s.p).add(c.pos), vel: V3(), r: s.r, hull: s.hull, hullMax: s.hull, shield: 0, shieldMax: 0, alive: true, zone: 'space', cd: rand(0, 3), out: V3(...s.p).setZ(0).normalize() };
      // The one-time earned Meridian victory survives a reload/zone return.
      // Retain logical defeated records for old chapter-7 step-0 saves; do
      // not recreate live targets, render markers or duplicate their rewards.
      if (id === 'meridian' && s.kind === 'gen' && G.flags.gensDead) { e.alive = false; e.hull = 0; c.subs.push(e); continue; }
      e.inv = s.kind === 'core' && c.type === 'dreadnought' ? !G.flags.coreOpen : s.kind === 'gen' ? !G.flags.gensOpen : false;
      const mk = new THREE.Mesh(gemG, new THREE.MeshBasicMaterial({ color: s.kind === 'core' ? 0xd49bff : s.kind === 'gen' ? 0x9b6bff : COL[c.faction] })); mk.material.color.multiplyScalar(2); mk.scale.setScalar(s.r * (s.kind === 'turret' ? .22 : .5)); mk.position.copy(e.pos); roots.space.add(mk); e.group = mk;
      e.hit = (dmg, own, _dir, ordnance) => {
        if (!e.alive || G.prologueActive) return; if (e.inv) { flash(e.pos, e.r * 1.5, 0x8a5cff, .25); if (own === G.player && Math.random() < .1) ui.toast(s.kind === 'core' ? 'The reactor is still shielded' : 'Shield harmonics unknown. No effect.', 'info'); return; }
        if (own !== G.player && own?.vessel?.faction !== 'player' && s.kind !== 'turret') dmg *= .25;
        if (ordnance === 'ion') {
          if (s.kind === 'turret') e.cd = Math.max(e.cd, 2.4);
          dmg *= s.kind === 'gen' ? 2.6 : .19;
        }
        e.hull -= dmg; sparks(own === G.player ? e.pos : e.pos, 5, 0xffc080, 26, 1.6, .5); if (own === G.player) e.angry = c.angry = true;
        if (e.hull <= 0) { e.alive = false; explode(e.pos, s.kind === 'core' ? 9 : 3.5, true); killed(e, own); if (s.kind === 'dish') G.flags[id + 'dead'] = true; if (id === 'meridian' && s.kind === 'gen' && !c.subs.some(q => q.type === 'gen' && q.alive)) G.flags.gensDead = true; if (s.kind === 'core' && c.type !== 'dreadnought') { killCap(c); if (own === G.player && c.faction === 'dominion') { G.credits += 900; ui.banner(`${c.name} destroyed`, '+900 credits'); } } }
      };
      G.ents.push(e); c.subs.push(e);
    }
  }
}
const gemG = new THREE.OctahedronGeometry(1, 1);
// Battle hulls borrow the native subsystem targets and turret fire without
// registering civilian dock services or touching the Meridian campaign flags.
export function mountCapitalBattleStations({ id, cap, zone, faction, stations, saved, hostileToPlayer = false, onChange = () => {}, rules = null }) {
  const parts = new Map();
  // rules: a caller with its own shields and gunnery (capital-battle.js): absorb(e, damage, attacker, dir), think(e, dt).
  const kinds = ['turret', 'shield', 'engine', 'core', ...(rules ? ['battery', 'flak', 'sensor', 'hangar'] : [])];
  if (!Array.isArray(stations) || stations.length < 1 || stations.length > (rules ? 24 : 12) ||
      stations.filter(part => part?.kind === 'core').length !== 1 ||
      new Set(stations.map(part => part?.id)).size !== stations.length ||
      stations.some(part => typeof part?.id !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(part.id) ||
        !kinds.includes(part.kind) || !Array.isArray(part.pos) || part.pos.length !== 3 ||
        !part.pos.every(Number.isFinite) || !Number.isFinite(part.hull) || part.hull <= 0 ||
        !Number.isFinite(part.radius) || part.radius <= 0)) throw new Error('Invalid battle stations for ' + id);
  if (!cap?.group || !orbitFor(zone) || G.zone !== zone || G.prologueActive) return null;
  const root = zoneRoot(zone), centre = V3();
  let disposed = false, primary = null, holdFire = false;
  const health = () => Object.fromEntries([...parts].map(([partId, e]) => [partId, e.hull]));
  const coreId = stations.find(part => part.kind === 'core').id;
  const restored = Number.isFinite(saved?.[coreId]) && saved[coreId] <= 0;
  const shielded = () => !rules && [...parts.values()].some(e => e.type === 'shield' && e.alive);
  const sync = () => {
    if (disposed) return;
    cap.group.updateWorldMatrix(true, false);
    cap.group.getWorldPosition(centre);
    for (const e of parts.values()) {
      e.pos.copy(e.local);
      cap.group.localToWorld(e.pos);
      e.group.position.copy(e.pos);
      e.out.copy(e.pos).sub(centre).normalize();
    }
  };
  for (const part of stations) {
    const hull = restored ? 0 : Number.isFinite(saved?.[part.id]) ? clamp(saved[part.id], 0, part.hull) : part.hull;
    const material = new THREE.MeshBasicMaterial({ color: COL[faction] ?? COL.civil });
    const group = new THREE.Mesh(gemG, material);
    group.scale.setScalar(part.radius * (part.kind === 'turret' ? .22 : .4));
    const e = { id: uid++, kind: 'sub', type: part.kind, cap, capId: id, faction, zone,
      name: cap.name + ': ' + part.name, pos: V3(), local: V3(...part.pos), vel: V3(), out: V3(),
      hull, hullMax: part.hull, angry: hostileToPlayer === true, shield: 0, shieldMax: 0, r: part.radius, alive: hull > 0, cd: 0, group,
      battle: { target: () => primary, held: () => holdFire, think: rules?.think },
    };
    e.hit = (damage, attacker, dir, ordnance) => {
      if (disposed || !e.alive || G.zone !== zone || G.prologueActive || !Number.isFinite(damage) || damage <= 0) return;
      if (e.type === 'core' && shielded()) { flash(e.pos, e.r, 0x88a7ff, .18); return; }
      if (rules) { damage = rules.absorb(e, damage, attacker, dir, ordnance); if (!(damage > 0) || !e.alive) return; }
      e.hull = Math.max(0, e.hull - damage);
      if (e.hull === 0) {
        e.alive = group.visible = false;
        explode(e.pos, e.type === 'core' ? 4 : 1.2, true);
        killed(e, attacker);
        if (e.type === 'core') for (const station of parts.values()) {
          station.hull = 0;
          station.alive = station.group.visible = false;
        }
      }
      parts.get(coreId).inv = shielded();
      onChange({ id, part: part.id, destroyed: !parts.get(coreId).alive, health: health() });
    };
    if (rules && !rules.mark) group.visible = false;
    if (e.alive) { root.add(group); G.ents.push(e); }
    parts.set(part.id, e);
  }
  parts.get(coreId).inv = shielded();
  const entries = [...parts.values()];
  sync();
  return {
    sync, health, shielded, get: partId => parts.get(partId), list: () => entries,
    engines: () => [...parts.values()].filter(e => e.type === 'engine' && e.alive).length,
    prioritize(target) {
      if (disposed || (target !== null && (!target?.alive || target.zone !== zone || !G.ents.includes(target) ||
          !hostile({ faction }, target)))) return false;
      primary = target;
      return true;
    },
    hold(value) { holdFire = value === true; },
    dispose() {
      if (disposed) return;
      disposed = true;
      removeEnts([...parts.values()]);
      for (const e of parts.values()) e.group.material.dispose();
    },
  };
}
function subAI(e, dt) {
  if (e.battle && (e.zone !== G.zone || G.safe || e.battle.held())) return;
  e.group.rotation.y += dt * 1.5; if (e.battle?.think) return e.battle.think(e, dt); if (e.type !== 'turret') return;
  e.cd -= dt; if (e.cd > 0) return; e.cd = rand(1.1, 2.4);
  let best = null, bd = 1700; for (const o of G.ents) if (o.alive && (o.kind === 'ship' || ((e.battle || o.vessel) && o.battle && !o.inv)) && hostile(e, o)) { const q = o.pos.distanceTo(e.pos); if (q < bd) { bd = q; best = o; } }
  const p = G.player; if (p.alive && G.mode === 'fly' && (hostile(e, p) || e.cap.angry) && !G.safe) { const q = p.pos.distanceTo(e.pos); if (q < bd * 1.1) { best = p; bd = q; } }
  if (e.battle) {
    const primary = e.battle.target();
    if (primary?.alive && !primary.inv && hostile(e, primary) && primary.pos.distanceTo(e.pos) < 1700) {
      best = primary;
      bd = primary.pos.distanceTo(e.pos);
    }
  }
  if (!best) return; const sp = 620; _a.copy(best.pos).addScaledVector(best.vel, bd / sp * rand(.75, 1.1)).sub(e.pos).normalize(); if (_a.dot(e.out) < -.45) return;
  _b.copy(e.pos).addScaledVector(_a, e.r * 1.3); for (let i = 0; i < 2; i++) { _c.copy(_a).add(_d.set(rand(-.018, .018), rand(-.018, .018), rand(-.018, .018))).normalize(); bolt(_b, _c, sp, { dmg: best === p ? 6 : 10, own: e, fac: e.faction, col: COL[e.faction], w: 1, len: 20, life: 3 }); }
  if (bd < 900) audio.sfx('domlaser', { vol: .3 * (1 - bd / 900), pitch: .6 });
}
// ------------------------------------------------------------ ground troops
// Specialists. Bulwark: a front shield, so flank it or use a charge. Marksman: a sight line, then one heavy shot. Wisp: a hovering gun drone. Baton: no gun, runs in and strikes after a wind-up.
const KIT = { bulwark: { ...LOOKS.trooper, height: 1.98, build: 1.2 }, marksman: { ...LOOKS.trooper, height: 1.82, build: .9 }, baton: { ...LOOKS.trooper, height: 1.92, build: 1.12, gun: false } };
const HINT = { silencer: 'Silencer: block just as the blade falls, or cut heavy to open the guard. Or run', bulwark: 'Shield trooper: get behind them, use a charge, or break the shield', marksman: 'Marksman: when the red line finds you, dash or break the line of sight', wisp: 'Gun drone: weak, but it flies over cover', baton: 'Baton guard: when the baton goes up, dash, or block just as it falls', hookman: 'Hookman: when the hook spins, block as it lands, shoot him, or walk in' };
const plateG = new THREE.BoxGeometry(1.05, 1.5, .05), beamG = new THREE.BoxGeometry(.03, .03, 1).translate(0, 0, .5), glowM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
// A stubby shock rod: dark grip, a short violet-white core caged by three rings, two contact prongs. Runs along +y.
const rodM = new THREE.MeshStandardMaterial({ color: 0x2c2c35, roughness: .5, metalness: .6 }), arcM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd9c4ff).multiplyScalar(2.2) });
const rodG = [[new THREE.CylinderGeometry(.028, .032, .16, 8), rodM, 0, 0], [new THREE.CylinderGeometry(.022, .022, .34, 8), arcM, 0, .25], ...[.13, .25, .37].map(y => [new THREE.TorusGeometry(.04, .009, 4, 10).rotateX(Math.PI / 2), rodM, 0, y]), ...[-1, 1].map(s => [new THREE.BoxGeometry(.012, .07, .012), arcM, s * .022, .455])];
function arm(g) {
  const rod = new THREE.Group(); for (const [geo, m, x, y] of rodG) { const q = new THREE.Mesh(geo, m); q.position.set(x, y, 0); rod.add(q); }
  rod.position.set(0, -.305, .012); rod.rotation.x = Math.PI / 2; g.userData.j.foreR.add(rod); if (g.userData.holstered) g.userData.holstered.visible = false;
}
function buildWisp(col) {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x34343e, roughness: .5, metalness: .6 }), add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
  add(new THREE.IcosahedronGeometry(.36, 1), dark, 0, 0, 0); add(new THREE.TorusGeometry(.6, .06, 6, 20).rotateX(Math.PI / 2), dark, 0, 0, 0); add(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.4) }), 0, 0, .3);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(.08, .08, .55), dark, s * .22, -.2, .25); add(new THREE.CylinderGeometry(.12, .16, .1, 8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }), s * .6, -.06, 0); } return g;
}
export function spawnTroops(looks, faction, at, o = {}) {
  // Street gangs that ask for it (o.mix) may trade a plain hand for a newer kind (foes.js); the group never grows
  if (o.mix) looks = Foes.mix(at.map((p, i) => (Array.isArray(looks) ? looks[i % looks.length] : looks)), faction, { level: rpgState().level, live: G.ents.filter(e => e.alive && e.foe).map(e => e.type) });
  return at.map((p, i) => {
    const named = ACT1_DUELISTS[o.act1Role];
    const look = Array.isArray(looks) ? looks[i % looks.length] : looks, wisp = look === 'wisp', g = wisp ? buildWisp(COL[faction]) : makePerson(look === 'silencer' ? Hunter.LOOK : look === 'duelist' ? (named?.look || Hunter.partner(o.rank)) : { ...(KIT[look] || LOOKS[look] || LOOKS.trooper), gun: look !== 'baton' }), hp = { officer: 110, thug: 45, bulwark: 80, marksman: 50, wisp: 30, baton: 90, hookman: 85, silencer: Hunter.HP, duelist: named?.hp || Hunter.RANKS[o.rank | 0].hp }[look] || 65;
    const e = { id: uid++, kind: 'troop', type: look, faction, name: { trooper: 'Dominion trooper', officer: 'Dominion officer', thug: 'Thug', rebel: 'Kindling fighter', bulwark: 'Shield trooper', marksman: 'Marksman', wisp: 'Gun drone', baton: 'Baton guard', hookman: 'Hookman', silencer: 'Silencer' }[look] || 'Fighter', pos: V3(p.x, p.y + 1.1, p.z), b: { p: V3(p.x, p.y, p.z), v: V3(), w: .36, h: 1.8, ground: true }, vel: null, r: .75, hull: hp, hullMax: hp, shield: 0, shieldMax: 0, alive: true, group: g, zone: G.zone, yaw: rand(0, 6), alert: !!o.alert, cd: rand(.5, 2), st: 0, side: Math.random() < .5 ? 1 : -1, home: V3(p.x, p.y, p.z), dead: 0, pers: true };
    if (look === 'bulwark') { e.guard = 90; e.plate = new THREE.Mesh(plateG, glowM(COL[faction], .5)); e.plate.position.set(0, 1.05, .62); g.add(e.plate); }
    if (look === 'marksman') { e.beam = new THREE.Mesh(beamG, glowM(0xff2a1a, .8)); e.beam.position.set(0, 1.45, 0); e.beam.visible = false; g.add(e.beam); }
    if (o.escort && faction === 'kindling') { e.escort = true; e.name = look === 'rebel' ? 'Kindling escort' : look[0].toUpperCase() + look.slice(1); }
    if (look === 'baton') arm(g); if (look === 'silencer' || look === 'duelist') { Hunter.arm(e, look === 'duelist' ? o.rank : undefined); if (o.name) e.name = o.name; if (look==='duelist' && named) { Object.assign(e.duel, {col:named.col,dmg:named.dmg,guard:named.guard,slow:named.slow}); e.name=named.name; e.act1Role=o.act1Role; } }
    if(o.corpseKey)e.corpseKey=corpseKey('person',o.corpseKey,i);
    Foes.equip(e);
    if (wisp) { e.pos.y += 1.6; e.fl = V3(); e.ang = rand(0, 6); }
    e.vel = e.b.v; e.hit = (dmg, own, dir) => { if (!e.alive || !inEncounter(e) || !inEncounter(own)) return; e.calm = 0; if (own === G.player) { provoke(e); for (const q of G.ents) if (q !== e && q.kind === 'troop' && q.faction === e.faction && q.pos.distanceTo(e.pos) < 28) provoke(q); }
      if (e.guard > 0 && dir && dir.x * Math.sin(e.yaw) + dir.z * Math.cos(e.yaw) < -.35) { e.guard -= dmg; e.plate.material.opacity = 1; dmg = 0; if (e.guard <= 0) breakGuard(e); }
      if (e.duel) dmg = Hunter.parry(e, dmg, own, dir);
      // The authored apprentice must live to demonstrate the second stance.
      // This only limits the first phase at its explicit halfway checkpoint.
      if(named?.second && e.act1Phase!==2) dmg=Math.min(dmg,Math.max(0,e.hull-e.hullMax*.5));
      if (e.foe || e.ward) dmg = Foes.hurt(e, dmg, own);
      e.hull -= dmg; e.alert = true; if (dmg) e.stag = Math.max(e.stag || 0, .18); if (e.beam && dmg) e.lockT = 0; if (e.hull <= 0) { if (e.beam) e.beam.visible = false; if (e.plate) e.plate.visible = false; if (e.foe) Foes.stop(e); } if (own === G.player) e.angry = true; for (const q of G.ents) if (q.kind === 'troop' && q.faction === e.faction && q.pos.distanceTo(e.pos) < 28) { q.alert = true; if (own === G.player) q.angry = true; } if (e.hull <= 0) { e.alive = false; e.dead = wisp ? 7 : .01; if (wisp) { explode(e.pos, .22); } if (e.swayed) e.faction = e.swayed.faction; killed(e, own); } };
    g.position.copy(e.b.p); roots[G.zone].add(g); G.ents.push(e); return e;
  });
}
export function breakGuard(e) { e.guard = 0; e.plate.visible = false; e.stag = 1.4; debris(e.pos, 6, 7, .16, 1); sparks(e.pos, 18, COL[e.faction], 9, .2, .5); }
// Thrown by the blade or the Hush: physics takes over for T seconds. slam is the damage for meeting a wall.
export function fling(e, vx, vy, vz, T, grip, slam) { if (e.duel) { vx *= .45; vz *= .45; vy *= .5; T *= .45; slam = 0; } e.b.v.set(vx, vy, vz); e.b.ground = false; e.thrown = T; e.grip = grip; e.slam = slam; e.stag = Math.max(e.stag || 0, T); }
function slide(e, dt) {
  const b = e.b, sp = Math.hypot(b.v.x, b.v.z); b.v.y = Math.max(-48, b.v.y - 22 * dt); moveBody(b, dt);
  if (b.wall && e.slam && sp > 6) { const d = e.slam; e.slam = 0; sparks(e.pos, 14, 0xfff0c0, 9, .2, .4); audio.sfx('land', { vol: .7 }); e.hit(d, G.player); }
  if (b.ground) { const k = Math.exp(-e.grip * dt); b.v.x *= k; b.v.z *= k; }
  e.pos.set(b.p.x, b.p.y + 1.1, b.p.z); e.group.position.copy(b.p);
}
function thrownAI(e, dt) {
  e.thrown -= dt; e.lockT = 0; e.wind = e.follow = 0; e.flank = null; e.path = null; if (e.beam) e.beam.visible = false;
  if (e.foe) Foes.stop(e);
  slide(e, dt); if (!e.b.ground) { e.thrown = Math.max(e.thrown, .2); e.stag = Math.max(e.stag, .2); }
  if (e.alive && e.b.p.y < e.home.y - 60) e.hit(e.hull, G.player);
  animatePerson(e.group, { speed: 0, stagger: 1, air: !e.b.ground, dead: 0 }, dt);
}
// Breadth-first route over the place's walk graph
export function route(from, to) {
  const pl = G.api.placeAt(from); if (!pl?.nodes.length) return null; const near = (p, vis) => { let k = -1, bd = 1e9; pl.nodes.forEach((n, i) => { if (!pl.links[i].length) return; const d = Math.hypot(n[0] - p.x, n[2] - p.z); if (d < bd && (!vis || d > 45 || lineClear(_b.set(p.x, n[1] + 1, p.z), _c.set(n[0], n[1] + 1, n[2])))) { bd = d; k = i; } }); return k; };
  let a = near(from, true); if (a < 0) a = near(from); const z = near(to), prev = new Map([[z, -1]]), q = [z]; for (let i = 0; i < q.length && !prev.has(a); i++) for (const n of pl.links[q[i]]) if (!prev.has(n)) { prev.set(n, q[i]); q.push(n); }
  if (!prev.has(a)) return null; const out = []; for (let k = a; k >= 0; k = prev.get(k)) out.push(pl.nodes[k]);
  while (out.length > 1 && lineClear(_b.set(from.x, from.y + 1, from.z), _c.set(out[1][0], out[1][1] + 1, out[1][2]))) out.shift();
  return out;
}
// Flanking: with three or more troops on the hero, one (two from five) swings wide to shoot from the side.
const FLANKERS = new Set(['trooper', 'officer']), BACKS = new Set(['trooper', 'officer', 'marksman']);
// Level ground all the way: nothing to walk into and no drop
export function walkable(from, x, z) {
  const d = Math.hypot(x - from.x, z - from.z), n = Math.ceil(d / 1.2) || 1;
  for (let i = 1; i <= n; i++) if (Math.abs(groundAt(from.x + (x - from.x) * i / n, from.y + .6, from.z + (z - from.z) * i / n) - from.y) > .6) return false;
  return lineClear(_b.set(from.x, from.y + .9, from.z), _c.set(x, from.y + .9, z));
}
// How far round from the way the hero is looking, in radians
const offFacing = (x, z) => { const p = G.player; return Math.abs(angDelta(p.camYaw + Math.PI, Math.atan2(x - p.pos.x, z - p.pos.z))); };
const sighted = (x, y, z) => lineClear(_b.set(x, y + 1.3, z), G.player.pos);
function flankSpot(e) {
  const p = G.player, y = e.b.p.y, facing = p.camYaw + Math.PI, list = []; if (Math.abs(p.pos.y - 1.1 - y) > 2.5) return null;
  for (let i = 0; i < 10; i++) { const a = facing + (i % 2 ? 1 : -1) * rand(1.15, 1.8), d = rand(11, 17); list.push([p.pos.x + Math.sin(a) * d, y, p.pos.z + Math.cos(a) * d]); }
  for (const n of G.api.placeAt(e.b.p)?.nodes || []) { const d = Math.hypot(n[0] - p.pos.x, n[2] - p.pos.z), a = offFacing(n[0], n[2]); if (d > 10 && d < 18 && a > 1.05 && a < 1.92 && Math.abs(n[1] - y) < .6) list.push(n); }
  list.sort((u, v) => Math.hypot(u[0] - e.pos.x, u[2] - e.pos.z) - Math.hypot(v[0] - e.pos.x, v[2] - e.pos.z));
  for (const q of list) {
    if (Math.abs(groundAt(q[0], y + .6, q[2]) - y) > .6 || !sighted(q[0], y, q[2])) continue;
    if (walkable(e.b.p, q[0], q[2])) return { x: q[0], z: q[2], path: null };
    const path = route(e.b.p, V3(...q)); if (path && walkable(e.b.p, path[0][0], path[0][2])) return { x: q[0], z: q[2], path: [...path, q] };
  }
  return null;
}
function flankTick(e) {
  const p = G.player, f = e.flank;
  if (f) { // drop it when it has gone on long enough, or the hero has turned or moved so it is no flank at all
    if (G.time > f.until) e.flank = null; else if (G.time > f.check) { f.check = G.time + .5; const a = offFacing(f.x, f.z), d = Math.hypot(f.x - p.pos.x, f.z - p.pos.z); if (a < .8 || a > 2.2 || d < 8 || d > 21) e.flank = null; }
    if (!e.flank) e.fwait = G.time + rand(2, 4);
    return;
  }
  if (!e.see || G.hidden || G.safe || G.time < (e.fwait || 0)) return;
  let group = 0, out = 0; for (const o of G.ents) if (o.kind === 'troop' && o.alive && o.alert && !(o.calm > 0) && hostile(o, p) && o.pos.distanceTo(p.pos) < 45) { group++; if (o.flank) out++; }
  if (group < 3 || out >= (group < 5 ? 1 : 2)) return;
  const q = flankSpot(e); if (q) e.flank = { ...q, until: G.time + rand(7, 10), check: G.time + .5 }; else e.fwait = G.time + rand(1, 2);
}
// Baton guard: run in, raise the rod for half a second, strike. Distance is flat, with a height limit.
function batonTick(e, t, dt) {
  const p = G.player, dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz), level = Math.abs(t.pos.y - e.pos.y) < 1.6;
  e.follow = Math.max(0, (e.follow || 0) - dt);
  if (e.stag > .3 || t === p && G.safe) { e.wind = 0; return; }
  if (e.wind > 0) {
    if ((e.wind -= dt) > 0) return;
    e.wind = 0; e.follow = .25; e.cd = rand(.8, 1.3); audio.sfx('swing', { pitch: .8 });
    if (d >= 2.4 || !level || Math.abs(angDelta(e.yaw, Math.atan2(dx, dz))) > 1.2 || !lineClear(e.pos, t.pos)) return;
    _a.set(dx / (d || 1), 0, dz / (d || 1)); const stopped = t === p && guardStrike(_a);
    if (stopped === 'deflect') { e.stag = 1.5; e.follow = 0; e.cd = 1.8; }
    else if (!stopped) { _b.copy(t.pos).addScaledVector(_a, -.3); sparks(_b, 10, 0xd9c4ff, 8, .14, .3); t.hit(14, e, _a); }
  } else if (e.see && level && d < 2 && e.cd <= 0) { e.wind = .5; audio.sfx('bladeOn', { pitch: 1.6 }); }
}
// Laid over the walk: the rod arm goes up and back, then chops through
function batonPose(e) {
  const j = e.group.userData.j, up = e.wind > 0 ? Math.min(1, (.5 - e.wind) / .2) : 0, down = e.follow > 0 ? e.follow / .25 : 0;
  if (up) { j.armR.rotation.x = -2.7 * up; j.armR.rotation.z = -.35 * up; j.foreR.rotation.x = -.9; j.torso.rotation.y -= .35 * up; }
  else if (down) { j.armR.rotation.x = -.8; j.foreR.rotation.x = -.25; j.torso.rotation.y += .3 * down; }
}
const meet = e => { if (HINT[e.type] && !G.flags['met_' + e.type]) { G.flags['met_' + e.type] = 1; ui.toast(HINT[e.type], 'info'); } };
function wispAI(e, dt) {
  const easy = tutorialEase(e);
  e.cd -= dt; e.stag = Math.max(0, (e.stag || 0) - dt); const p = G.player; let t = null, bd = 60;
  if (p.alive && G.mode === 'foot' && hostile(e, p)) { const q = p.pos.distanceTo(e.pos); if (q < (easy ? 32 : e.alert ? 120 : 24)) { t = p; bd = q; } }
  for (const o of G.ents) if (o.kind === 'troop' && o.alive && hostile(e, o)) { const q = o.pos.distanceTo(e.pos) * (o.crew?.draw || 1); if (q < bd) { bd = q; t = o; } }
  if (e.calm > 0) t = null;
  e.ang += dt * .7 * e.side * (easy ? .3 : 1); if (t) _a.set(t.pos.x + Math.cos(e.ang) * 8, t.pos.y + 2.4 + Math.sin(G.time * 1.3 + e.id) * .6, t.pos.z + Math.sin(e.ang) * 8); else _a.set(e.home.x, e.home.y + 2.7, e.home.z);
  _a.sub(e.pos); const L = _a.length(); _a.multiplyScalar(Math.min(easy ? 2 : 7, L * 1.6) / Math.max(.01, L)); e.fl.lerp(_a, 1 - Math.exp(-2.4 * dt));
  const sp = e.fl.length(); if (sp > .05) { _b.copy(e.fl).divideScalar(sp); if (raycast(e.pos, _b, sp * dt + .7) < sp * dt + .7) { e.fl.multiplyScalar(-.5); if ((e.flip || 0) < G.time) { e.side *= -1; e.flip = G.time + 1; } } else e.pos.addScaledVector(e.fl, dt); }
  if (t) {
    _a.copy(t.pos).sub(e.pos).normalize(); e.yaw += angDelta(e.yaw, Math.atan2(_a.x, _a.z)) * Math.min(1, dt * 6); e.see = ((e.k = (e.k || 0) + 1) + e.id) % 8 === 0 ? lineClear(e.pos, t.pos) : e.see; if (e.see) { e.alert = true; if (t === p) meet(e); }
    if (e.see && e.cd <= 0 && !e.stag && bd < 30 && !(t === p && (G.safe || !turnToShoot(e, 2, 1)))) { e.n = (e.n || 0) + 1; e.cd = easy ? rand(3.5, 5) : e.n % 2 ? .2 : rand(1.4, 2.4); _b.copy(e.pos).addScaledVector(_a, .7); const s = easy ? .22 : .05; _a.add(_c.set(rand(-s, s), rand(-s, s), rand(-s, s))).normalize(); bolt(_b, _a, 60, { dmg: easy ? 1 : t === p ? 4 : 9, own: e, fac: e.faction, col: COL[e.faction], w: .06, len: .8, life: 1.2 }); audio.sfx('blaster', { vol: .3 * Math.max(.1, 1 - bd / 50), pitch: 1.4 }); }
  }
  e.b.p.copy(e.pos); e.group.position.copy(e.pos); e.group.rotation.set(clamp(e.fl.length() * .03, 0, .3), e.yaw, 0);
}
function troopAI(e, dt) {
  const b = e.b, easy = tutorialEase(e); let speed = 0, aim = 0, pitch = 0; e.cd -= dt; e.stag = Math.max(0, (e.stag || 0) - dt);
  if (e.thrown > 0) return thrownAI(e, dt);
  let t = null, bd = 60; const p = G.player;
  if (p.alive && G.mode === 'foot' && hostile(e, p)) { const q = p.pos.distanceTo(e.pos); if (q < (easy ? 30 : e.alert ? 220 : 22)) { t = p; bd = q; } }
  for (const o of G.ents) if (o.kind === 'troop' && o.alive && hostile(e, o)) { const q = o.pos.distanceTo(e.pos) * (o.crew?.draw || 1); if (q < bd) { bd = q; t = o; } }
  if (e.calm > 0 || e.fieldOrder === 'hold' || e.fieldOrder === 'regroup' ||
      e.fieldOrder === 'defend' && t && t.pos.distanceToSquared(e.home) > 36 ** 2) { t = null; if (e.beam) { e.beam.visible = false; e.lockT = 0; } }
  if (t) {
    _a.copy(t.pos).sub(e.pos); const yaw = Math.atan2(_a.x, _a.z); e.see = ((e.k = (e.k || 0) + 1) + e.id) % 8 === 0 ? lineClear(_b.copy(e.pos).setY(e.pos.y + .4), t.pos) : e.see;
    if (e.see && t === p) meet(e); if (e.plate) e.plate.material.opacity = damp(e.plate.material.opacity, .5, 5, dt);
    if (!e.alert) { if (e.see) { e.alert = true; audio.sfx('radio', { vol: .5 }); } }
    e.yaw += angDelta(e.yaw, yaw) * Math.min(1, dt * 7);
    if (e.alert) {
      const hero = t === p, baton = e.type === 'baton', duel = !!e.duel;
      if (hero && FLANKERS.has(e.type)) flankTick(e); else e.flank = null;
      e.st -= dt; if (e.st <= 0) { e.st = rand(.8, 2.2); e.mv = Math.random() < .3 ? 0 : 1; if (b.wall || Math.random() < .4) e.side *= -1; }
      const f = e.flank; let py = yaw;      // out of sight: walk the street graph towards the target
      if (!e.see && !f) { e.pt = (e.pt || 0) - dt; if (e.pt <= 0) { e.pt = 3; e.path = route(e.b.p, t === p && G.hidden && G.heat > 0 ? G.hunt : t.pos); } const w = e.path?.[0]; if (w) { py = Math.atan2(w[0] - b.p.x, w[2] - b.p.z); if (Math.hypot(w[0] - b.p.x, w[2] - b.p.z) < 1.6) e.path.shift(); } } else if (!f) e.path = null;
      const [far, close] = e.beam ? [44, 20] : e.guard > 0 ? [8, 3] : [17, 7]; let want = e.see ? (bd > far ? 1 : bd < close ? -1 : 0) : 1, sx = Math.sin(py), sz = Math.cos(py); let sd = (e.see ? .8 : b.wall ? 1.2 : 0) * e.side * (e.mv ? 1 : .15); speed = e.lockT > 0 ? 0 : !e.see ? 5.2 : want || e.mv ? (e.guard > 0 ? 2.5 : 3.6) : 0;
      _b.set(sx * want + sz * sd, 0, sz * want - sx * sd);
      if (duel) { _b.set(sx, 0, sz); speed = Hunter.walk(e, _b, bd); } else if (baton) { // straight in while it can see; halt to swing
        const held = e.wind > 0 || e.follow > 0 || e.stag > .3 || e.see && bd < 1.6;
        speed = held ? 0 : 5.2; if (e.see) _b.set(sx, 0, sz);
      } else if (e.foe && e.see) { speed = Foes.walk(e, _b, bd, sx, sz);
      } else if (f) { // to the chosen side, then hold it
        const w = f.path?.[0], gx = w ? w[0] : f.x, gz = w ? w[2] : f.z, far = Math.hypot(gx - b.p.x, gz - b.p.z);
        if (w && far < 1) f.path.shift(); speed = !w && far < .8 || e.lockT > 0 ? 0 : 4.4; _b.set(gx - b.p.x, 0, gz - b.p.z); if (b.wall) f.until = 0;
      }
      // a drawn blade sends the gunners back, if there is floor behind them
      if (hero && e.see && bd < 9.5 && p.weapon === BLADE_SLOT && BACKS.has(e.type)) { const k = 2 / (bd || 1); if (walkable(b.p, b.p.x - _a.x * k, b.p.z - _a.z * k)) { _b.set(-_a.x, 0, -_a.z); speed = 3.8; } }
      if (e.fieldOrder === 'defend' && e.pos.distanceToSquared(e.home) > 10 ** 2) {
        _b.set(e.home.x - b.p.x, 0, e.home.z - b.p.z); speed = 3;
      }
      if (easy) speed *= .36;
      if (_b.lengthSq() > .01) _b.normalize(); const grip = duel && e.duel.dash > 0 ? 40 : 7; b.v.x = damp(b.v.x, _b.x * speed, grip, dt); b.v.z = damp(b.v.z, _b.z * speed, grip, dt); if (b.wall && b.ground && !e.see && Math.random() < dt * 2) b.v.y = 5;
      // keep off ledges
      if (b.ground && groundAt(b.p.x + b.v.x * .4, b.p.y + .3, b.p.z + b.v.z * .4) < b.p.y - 3) { b.v.x *= -.6; b.v.z *= -.6; e.side *= -1; }
      if (duel) Hunter.tick(e, t, dt); else if (e.foe) { if (Foes.tick(e, t, dt)) pitch = Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); } else if (baton) batonTick(e, t, dt); else if (e.beam) { // take aim in plain view, hold still for the last moment, then fire where the line points
        e.beam.visible = false; if (!e.see || e.stag || t === p && G.safe) e.lockT = 0;
        else { aim = 1; pitch = Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); if (e.cd <= 0) { e.lockT = (e.lockT || 0) + dt; if (e.lockT < 1.15 || !e.shot) e.shot = (e.shot || V3()).copy(t.pos); _d.copy(e.shot).sub(_c.set(b.p.x, b.p.y + 1.45, b.p.z)); const L = _d.length(); _d.divideScalar(L); e.beam.visible = e.lockT < 1.15 || G.time * 20 % 2 < 1; e.beam.rotation.set(-Math.asin(_d.y), Math.atan2(_d.x, _d.z) - e.yaw, 0, 'YXZ'); e.beam.scale.set(1, 1, L);
          if (e.lockT > 1.5) { e.lockT = 0; e.cd = rand(2.2, 3.6); _c.addScaledVector(_d, .9); bolt(_c, _d, 190, { dmg: t === p ? 22 : 40, own: e, fac: e.faction, col: 0xff4a36, w: .1, len: 3, life: 1 }); smoke(_c.x, _c.y, _c.z, 0, .5, 0, 0x8a8480, .6, .7, .4); audio.sfx('laser', { vol: .5, pitch: .7 }); } } }
      } else if (e.see) { aim = 1; pitch = Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); if (e.cd <= 0 && !e.stag && !(t === p && (G.safe || (e.n || 0) % 3 === 0 && !turnToShoot(e, 2, 1)))) { e.n = (e.n || 0) + 1; e.cd = easy ? rand(3.5, 5) : e.n % 3 === 0 ? rand(1, 2.2) : .17; const s = (e.type === 'officer' ? .03 : .055) * (t === p && Math.hypot(p.vel.x, p.vel.z) > 3 ? 1.6 : 1) * (easy ? 4 : 1); _a.normalize().add(_b.set(rand(-s, s), rand(-s, s), rand(-s, s))).normalize(); _c.copy(e.pos).setY(e.b.p.y + 1.4).addScaledVector(_a, .8); bolt(_c, _a, 75, { dmg: easy ? 1 : t === p ? 5 : 14, own: e, fac: e.faction, col: COL[e.faction], w: .07, len: 1.1, life: 1.4 }); audio.sfx('blaster', { vol: .45 * Math.max(.1, 1 - bd / 70), pitch: .75 }); } }
    }
  } else { e.flank = null; e.wind = 0; b.v.x = damp(b.v.x, 0, 6, dt); b.v.z = damp(b.v.z, 0, 6, dt); if (e.cd < -3) { e.cd = rand(0, 3); e.wy = e.yaw + rand(-1.2, 1.2); } if (e.foe) Foes.stop(e); if (e.wy) e.yaw += angDelta(e.yaw, e.wy) * dt * 2; }
  if (!t && e.escort && p.alive && G.mode === 'foot' && Math.abs(p.pos.y - b.p.y) < 3 && p.pos.distanceTo(e.pos) < (e.fieldOrder === 'regroup' ? 90 : 52)) {
    const d = Math.hypot(p.pos.x - b.p.x, p.pos.z - b.p.z);
    if (d > 4) {
      e.followTime = (e.followTime || 0) - dt;
      if (e.followTime <= 0) { e.followTime = .8; e.followPath = route(b.p, p.pos); }
      const next = e.followPath?.[0], x = next?.[0] ?? p.pos.x, z = next?.[2] ?? p.pos.z;
      const dx = x - b.p.x, dz = z - b.p.z, l = Math.hypot(dx, dz);
      if (next && l < 1.1) e.followPath.shift();
      if (l > .01 && walkable(b.p, b.p.x + dx / l * .7, b.p.z + dz / l * .7)) {
        b.v.x = damp(b.v.x, dx / l * 5.2, 8, dt); b.v.z = damp(b.v.z, dz / l * 5.2, 8, dt);
        e.yaw += angDelta(e.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7);
      }
    }
  }
  b.v.y -= 22 * dt; moveBody(b, dt); if (b.p.y < e.home.y - 60) { e.hull = 0; e.alive = false; e.dead = 2; }
  e.pos.set(b.p.x, b.p.y + 1.1, b.p.z); e.group.position.copy(b.p); e.group.rotation.y = e.yaw; animatePerson(e.group, { speed: Math.hypot(b.v.x, b.v.z), aim, pitch, air: !b.ground, dead: 0, ...(e.duel && Hunter.pose(e)) }, dt); if (e.type === 'baton') batonPose(e); if (e.foe) Foes.pose(e);
}
// ------------------------------------------------------------ heat
// Patrols hunt by sight. Break line of sight and they search where they last saw you, then give up.
let calm = 0, wave = 0, look = 0; const HIDE = 2.5; G.hunt = V3(); G.hidden = false;
export function addHeat(n) { if (G.zone !== 'city') return; const o = Math.ceil(G.heat); G.heat = clamp(G.heat + n, 0, 5); if (n > 0) { calm = 0; G.hidden = false; G.hunt.copy(G.player.pos); } if (Math.ceil(G.heat) > o) { audio.sfx('heat'); if (o === 0) ui.toast('The Dominion is looking for you', 'bad'); } }
export function clearHeat() { G.heat = 0; G.hidden = false; calm = 0; removeEnts(G.ents.filter(e => e.heatSpawn)); for (const e of G.ents) e.angry = !!e.missionAngry; }
// Pick up a saved wanted level: patrols are already searching around the hero, who has a head start before the first new one
export function resumeHeat(n) { G.heat = n; G.hidden = true; calm = HIDE; wave = 10; G.hunt.copy(G.player.pos); }
const sees = (e, p, air) => { const d = e.pos.distanceTo(p.pos); return d < (air ? 110 : 8) || d < (air ? (G.cover > G.time ? 330 : 950) : 48) * (1 - .35 * (env.rain || 0)) && lineClear(e.pos, p.pos); };
// Is any Dominion patrol or trooper in a position to see what happens at p?
export const seenByDominion = p => G.ents.some(e => e.alive && e.faction === 'dominion' && (e.kind === 'troop' || e.kind === 'ship') && !(e.calm > 0) && e.pos.distanceTo(p) < (e.kind === 'ship' ? 700 : 70) * (1 - .35 * (env.rain || 0)) && lineClear(e.pos, p));
function heatTick(dt) {
  if (G.zone !== 'city' || G.heat <= 0) return; const p = G.player, air = G.mode === 'fly', dom = e => e.alive && e.faction === 'dominion' && e.kind === (air ? 'ship' : 'troop');
  if ((look -= dt) <= 0) { look = .25; if (G.ents.some(e => dom(e) && sees(e, p, air))) { if (G.hidden) ui.radio('Dominion control', 'Target sighted. Close in.'); calm = 0; G.hunt.copy(p.pos); } }
  calm += dt; const was = G.hidden; G.hidden = calm > HIDE; if (G.hidden && !was) for (const e of G.ents) if (e.kind === 'ship' && e.faction === 'dominion') { if (e.ai.tgt === p) e.ai.tgt = null; if (e.heatSpawn) e.ai.home.copy(G.hunt); }
  if (calm > 4) { G.heat = Math.max(0, G.heat - dt * (G.freeHere ? .5 : .24)); if (G.heat <= 0) { ui.toast('You lost them', 'good'); clearHeat(); return; } }
  wave -= dt; if (wave > 0 || G.hidden) return; wave = rand(10, 16) * (G.mastCut ? 1.8 : 1); if (!air && G.freeHere) return; const h = Math.ceil(G.heat), n = G.ents.filter(e => dom(e) && e.pos.distanceTo(p.pos) < (air ? 1300 : 70)).length;
  if (air) { if (n < Math.min(h, 4)) { _a.copy(p.vel).setY(0); if (_a.lengthSq() < 9) _a.set(rand(-1, 1), 0, rand(-1, 1)); _a.normalize().multiplyScalar(-850).add(p.pos); _a.y = Math.max(p.pos.y + 120, 200); for (const e of spawnShips(h > 3 && Math.random() < .5 ? 'halberd' : 'lancet', 'dominion', Math.min(2, h - n), _a, { spread: 80, skill: .2 + h * .1 })) e.heatSpawn = true; ui.radio('Dominion control', pick(RADIO.dominion)); } }
  else if (Hunter.due() && G.troopNodes) { const ns = G.troopNodes(p.pos, 24, 50); if (ns.length) { const q = pick(ns); Hunter.arrive(spawnTroops('silencer', 'dominion', [{ x: q[0], y: q[1], z: q[2] }], { alert: true })[0]); } }
  else if (n < Math.min(h + 1, 4) && G.troopNodes) { const ns = G.troopNodes(p.pos, 26, 60); if (ns.length) for (const e of spawnTroops([0, 1, 2].map(() => pick(h > 3 ? ['officer', 'bulwark', 'wisp', 'marksman', 'baton'] : h > 1 ? ['trooper', 'trooper', 'wisp', 'bulwark', 'baton'] : ['trooper'])), 'dominion', Array.from({ length: Math.min(3, Math.min(h + 1, 4) - n) }, () => { const q = pick(ns); return { x: q[0] + rand(-1.5, 1.5), y: q[1], z: q[2] + rand(-1.5, 1.5) }; }), { alert: true })) e.heatSpawn = true; }
}
// ------------------------------------------------------------ bolts
function segHit(a, d, L, c, r) { _e.subVectors(c, a); const t = clamp(_e.dot(d), 0, L); return _e.addScaledVector(d, -t).lengthSq() < r * r ? t : -1; }
const gap = (e, p) => (e.near ? e.near(p) : e.pos.distanceTo(p));   // a long hull is as near as its nearest plate
function boom(b) {
  explode(b.p, b.w > .3 ? 1.6 : .5); for (const e of [...G.ents]) if (e.alive && inEncounter(e) && inEncounter(b.own) && gap(e, b.p) < b.boom + e.r && (b.own !== G.player ? e.faction !== b.fac : e.faction !== 'kindling' && e.faction !== 'player')) e.hit(b.dmg * (1 - .6 * clamp(gap(e, b.p) / (b.boom + e.r), 0, 1)), b.own);
  if (b.own === G.player && !G.prologueActive) eachPerson(q => { const d = Math.hypot(q.x - b.p.x, q.y + 1 - b.p.y, q.z - b.p.z); if (d < b.boom) q.hit(b.dmg * (1 - .6 * d / b.boom), b.own); }); b.on = false;
}
export function updateBolts(real) {
  const p = G.player;
  for (const b of bolts) {
    if (!b.on) continue; if (!inEncounter(b.own)) { b.on = false; continue; } const dt = b.own === p ? real : real * G.slow; b.l -= dt; b.t += dt; if (b.l <= 0) { if (b.boom) boom(b); else b.on = false; continue; }
    if (b.home) { if (!b.home.alive || !inEncounter(b.home)) b.home = null; else { const s = b.v.length(); _a.copy(b.home.pos).addScaledVector(b.home.vel, .15).sub(b.p).normalize(); _b.copy(b.v).normalize().lerp(_a, Math.min(1, b.turn * dt)).normalize(); b.v.copy(_b).multiplyScalar(s + 160 * dt); } }
    if (b.grav) b.v.y -= b.grav * dt;
    if (b.trail) particle(b.p.x, b.p.y, b.p.z, rand(-2, 2), rand(-2, 2), rand(-2, 2), b.trail, b.w * 7, .7);
    const L = b.v.length() * dt; _d.copy(b.v).normalize(); let hitE = null, ht = L + 1;
    for (const e of G.ents) { if (!e.alive || !inEncounter(e) || e === b.own || (e.faction === b.fac && b.own !== p) || (b.own === p && (e.faction === 'kindling' || e.faction === 'player'))) continue; if (b.own !== p && e.faction === 'civil' && Math.random() > .02) continue; const t = e.hits ? e.hits(b.p, _d, L, b.w) : segHit(b.p, _d, L, e.pos, e.r * (b.own === p ? 1.25 : 1) + b.w); if (t >= 0 && t < ht) { ht = t; hitE = e; } }
    if (b.own !== p && p.alive && !G.sheltered && b.fac !== 'kindling' && b.fac !== 'player') { const t = segHit(b.p, _d, L, p.pos, p.r); if (t >= 0 && t < ht) { ht = t; hitE = p; } }
    // A mounted gun may sit inside the ship's coarse walkable collision.
    // Its own hull is already excluded from the entity hit test above.
    const launcher = b.own?.vessel?.berth;
    const w = raycast(b.p, _d, L, launcher?.pl.boxes);
    // only the hero's shots (and what the blade sends back) find people who are no part of the fight
    if (b.own === p && !G.prologueActive) { const m = personOnRay(b.p, _d, Math.min(L, w, ht), b.w); if (m) { hitE = m.q; ht = m.t; } }
    if (w < ht && w <= L && b.t > .02) { b.p.addScaledVector(_d, Math.max(0, w - .1)); if (b.boom) boom(b); else { sparks(b.p, 9, b.col, b.w * 40 + 4, b.w * 1.6 + .05, .4, 6); flash(b.p, b.w * 4 + .12, b.col, .1); smoke(b.p.x, b.p.y, b.p.z, rand(-.4, .4), .7, rand(-.4, .4), 0x6a6460, b.w * 7 + .4, .9, .4); b.on = false; } continue; }
    if (hitE) { b.p.addScaledVector(_d, ht); if (b.boom) boom(b); else if (!(hitE === p && guardBolt(b, _d))) { const hero = b.own === p && !G.prologueActive && G.mode === 'foot' && hitE.kind === 'troop', dealt = hero ? b.dmg * damageFactor('gun', hitE) : b.dmg; if (hero) G.strikeBy = 'gun'; hitE.hit(dealt, b.own, _d, b.ordnance); G.strikeBy = null; if (hero) emit('gunHit', { e: hitE, weapon: p.weapon, dmg: dealt }); b.on = false; if (b.ordnance) {
        flash(b.p, b.w * (b.ordnance === 'torpedo' ? 12 : 5), b.col, .18);
        audio.sfx('hit', { vol: .35, pitch: b.ordnance === 'torpedo' ? .55 : 1.35 });
      } if (b.own === p) { G.hitT = .12; audio.sfx('hit', { vol: .5 }); } sparks(b.p, 4, b.col, b.w * 40 + 3, b.w * 2 + .05, .3); } continue; }
    if (b.own === p && G.zone === 'city' && G.mode === 'fly') for (const c of traffic) if (c.dead <= 0 && Math.abs(c.p.x - b.p.x) < 30 && segHit(b.p, _d, L, c.p, 4.5) >= 0) { c.dead = 14; explode(c.p, .9); b.on = false; addHeat(.8); say(lean(-3, 'harm')); break; }
    b.p.addScaledVector(b.v, dt);
  }
}
export function updateCombat(real) {
  // the Long Second slows everything that is not the hero
  const dt = real * G.slow;
  for (let i = G.ents.length - 1; i >= 0; i--) {
    const e = G.ents[i];
    if (!inEncounter(e)) continue;
    if (!e.alive) {
      if (e.kind === 'troop') { e.dead += dt; if (e.dead < 7) { if (e.thrown > 0) { e.thrown -= dt; slide(e, dt); } animatePerson(e.group, { speed: 0, dead: Math.min(1, e.dead * 1.6) }, dt); if(hasCorpse(e))syncCorpse(e); continue; } }
      const body=retainCorpse(e);releaseAct1Rig(e);if(!body)e.group?.removeFromParent();G.ents.splice(i,1);continue;
    }
    if (e.crew) { e.crew.tick(e, dt); continue; }
    if (e.kind === 'ship') { shipAI(e, dt); if (!e.keep && e.pos.distanceTo(G.player.pos) > (G.zone === 'space' ? 7000 : 4200) && !e.mission) removeEnts([e]); } else if (e.kind === 'sub') subAI(e, dt); else if (e.kind === 'beast') e.update(e, dt); else if (e.type === 'wisp') wispAI(e, dt); else troopAI(e, dt);
  }
  updateCorpseBodies(dt); updateBolts(real); heatTick(real); reportTick(real); G.hitT = Math.max(0, (G.hitT || 0) - real);
}
export { reviveCap };
