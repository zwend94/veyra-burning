// Fighter wings. Every craft in a hangar is one row in its ship's ledger: it is launched, fights, is
// damaged, comes home or is lost as itself, and is never two things at once. Only so many fly together;
// the rest wait on the catapult and go up as others land or fall. Enemy carriers fly by the same rules.
import { G, V3, rand, clamp } from './core.js';
import { spawnShips, hostile, removeEnts, COL } from './combat.js';
import { bolt } from './fx.js';
import { audio } from './audio.js';
import { VEH } from './ships.js';
import { FIGHTER_ROLES, FIGHTER_ORDERS } from './capital-command.js';

// What each side flies for a role; whoever is not listed flies the catalogue's own craft.
const TYPES = { dominion: { interceptor: 'lancet', superiority: 'lancet', bomber: 'halberd', recon: 'lancet', escort: 'lancet' }, pirate: { interceptor: 'scrapper', superiority: 'scrapper', bomber: 'halberd', recon: 'scrapper', escort: 'scrapper' } };
const GAP = 1.3, HOME = 45, CATCH = 420, _a = V3(), _b = V3();
export const wingLimit = (quality = G.quality) => (quality === 0 ? 5 : quality === 1 ? 8 : 12);

export function createWings({ battle, onLost = () => {}, onHome = () => {}, onLaunch = () => {} }) {
  const up = new Map();   // craft in the air: entity -> { v, rec }
  const mouthOf = (v, out) => { const m = v.berth ? v.berth.cap.dock.mouth : v.lease?.mouth; out.set(...(m || [v.shape.mid.x, v.shape.mid.y - v.shape.half.y - 14, v.shape.z(.7)])); if (m) out.y += 13; return v.group.localToWorld(out); };
  const flying = v => { let n = 0; for (const x of up.values()) if (x.v === v) n++; return n; };
  const sideUp = f => { let n = 0; for (const x of up.values()) if (x.v.faction === f) n++; return n; };
  const readyToFly = r => !r.up && !r.out && !r.lost && (!r.craft || r.craft !== G.ship) && (r.rest || 0) <= G.time;
  const ready = v => v.wing.filter(readyToFly);
  const canFly = v => v.alive && !v.disabled && !v.struck && (v.hangar ?? 1) > 0;

  function launch(v, id = null) {
    const rec = v.wing.find(row => readyToFly(row) && (id === null || row.id === id));
    if (!rec || !canFly(v) || sideUp(v.faction) >= (v.faction === 'player' ? wingLimit() : Math.ceil(wingLimit() * .8))) return null;
    const role = FIGHTER_ROLES[rec.k], type = rec.craft || TYPES[v.faction]?.[rec.k] || role.type, at = mouthOf(v, V3()), out = v.lease?.mouth || v.berth ? 1 : -1;
    _a.set(0, 0, 1).applyQuaternion(v.q); if (out < 0) _a.set(0, -.4, -1).applyQuaternion(v.q);
    const [e] = spawnShips(type, v.faction, 1, at.addScaledVector(_a, 24), { name: rec.craft ? VEH[type].name : role.name, loadout: rec.craft ? G.fleet?.[type] : null, skill: role.skill, spread: 0, face: at.clone().addScaledVector(_a, 100) });
    if (!e) return null;
    e.keep = true; e.craftRole = role; e.home = v; e.rec = rec; e.angry = !!v.angry;
    e.vel.copy(v.vel).addScaledVector(_a, 55); e.hull = Math.max(1, e.hullMax * (rec.hp ?? 1)); e.choose = choose; e.torp = rand(2, 6);
    rec.up = true; rec.out = true; up.set(e, { v, rec }); onLaunch(v, rec, e);
    if (at.distanceTo(G.cam.position) < 900) audio.sfx('skip', { vol: .25, pitch: 1.5 });
    return e;
  }
  function recall(v, id) {
    for (const [e, flight] of up) if (flight.v === v && flight.rec.id === id) {
      e.homing = true;
      return true;
    }
    return false;
  }
  // Orders. `up` keeps the wing in the air; recall and retreat bring it home and keep it there.
  function order(v, key) { if (!FIGHTER_ORDERS[key]) return false; v.wingOrder = key; v.sortie = key !== 'recall' && key !== 'retreat'; return true; }

  const nearest = (from, list, range, test) => { let best = null, bd = range; for (const o of list) if (o.alive && test(o)) { const d = o.pos.distanceTo(from); if (d < bd) { bd = d; best = o; } } return best; };
  function choose(e) {
    const v = e.home, key = v.wingOrder || 'defend', role = e.rec.k;
    if (key === 'recall' || key === 'retreat' || !v.alive && !battle.vessels.length) return null;
    const foe = o => hostile(e, o), guard = key === 'escort' && v.lead?.alive ? v.lead : v;
    const hunt = (at, r) => {
      let best = nearest(at, battle.craft, r, foe); const p = G.player;
      if (p?.alive && G.mode === 'fly' && !G.safe && foe(p)) { const d = p.pos.distanceTo(at), held = [...up.keys()].filter(o => o.ai.tgt === p).length; if (d < (best ? Math.min(r, best.pos.distanceTo(at)) : r) && held < 3) best = p; }
      return best;
    };
    const strike = () => {
      const t = v.target?.alive && v.target.stations && !v.target.struck ? v.target : battle.foes(v).sort((a, b) => a.at.distanceToSquared(e.pos) - b.at.distanceToSquared(e.pos))[0];
      return t ? battle.systemOf(v, t, e.pos) : null;
    };
    if (role === 'recon' || role === 'freighter') return null;
    if (key === 'attack') return role === 'interceptor' ? hunt(e.pos, 1500) || strike() : role === 'bomber' ? strike() : (Math.random() < .3 && hunt(e.pos, 700)) || strike();
    if (key === 'intercept') return hunt(e.pos, 6000) || null;
    if (role === 'bomber' && v.target) return strike();
    return hunt(key === 'patrol' ? e.pos : guard.at, key === 'patrol' ? 2600 : key === 'screen' ? 2400 : 1500 + guard.r);
  }
  // Where a craft with nothing to shoot at keeps itself.
  function station(e, out) {
    const v = e.home, key = v.wingOrder, lead = key === 'escort' && v.lead?.alive ? v.lead : v, n = e.rec.id % 6;
    if (e.rec.k === 'recon' && v.target?.alive) return out.copy(v.target.at).add(_b.set(Math.cos(n) * 1500, 420, Math.sin(n) * 1500));
    const ahead = key === 'screen' ? lead.r + 900 : key === 'patrol' ? lead.r + 1300 : 0;
    if (key === 'patrol') return out.set(Math.cos(G.time * .05 + n) * ahead, 90, Math.sin(G.time * .05 + n) * ahead).add(lead.at);
    return out.set((n - 2.5) * 130, 80 + (n % 3) * 50, -ahead).applyQuaternion(lead.q).add(lead.at);
  }
  function home(e, lost) {
    const x = up.get(e); if (!x) return; up.delete(e);
    x.rec.up = false; x.rec.out = false;
    if (lost) { x.rec.lost = true; x.v.wing = x.v.wing.filter(r => r !== x.rec); onLost(x.v, x.rec, e); return; }
    x.rec.hp = clamp(e.hull / e.hullMax, .05, 1); x.rec.rest = G.time + 8; onHome(x.v, x.rec);
  }
  function torpedo(e, t, dt) {
    if ((e.torp -= dt) > 0 || t.kind !== 'sub') return;
    const d = t.pos.distanceTo(e.pos); if (d > 1350 || d < 260) return;
    _a.copy(t.pos).sub(e.pos).normalize(); _b.set(0, 0, -1).applyQuaternion(e.q); if (_a.dot(_b) < .8) return;
    e.torp = rand(8, 12);
    bolt(e.pos, _b, 190 + e.vel.length(), { dmg: 42, own: e, fac: e.faction, col: 0xffe0a8, w: .9, len: 5, life: 8, home: t, turn: 2.2, boom: 24, trail: COL[e.faction] });
  }
  function update(dt) {
    for (const [e, { v }] of [...up]) {
      if (!e.alive) { home(e, !e.removed); continue; }
      e.ai.home = station(e, e.ai.home?.isVector3 && e.ai.home !== e.pos ? e.ai.home : V3());
      const key = v.wingOrder || 'defend', hurt = e.hull < e.hullMax * .3 && e.faction === 'player' && e.shield <= 0, back = key === 'recall' || key === 'retreat' || hurt || e.homing;
      if (back && v.alive && (v.hangar ?? 1) > 0) {
        e.homing = true; e.passive = true; e.ai.tgt = null; e.ai.brk = 0; e.pos.addScaledVector(v.vel, dt * .8);
        mouthOf(v, _a); e.dest = (e.dest || V3()).copy(_a); const d = e.pos.distanceTo(_a);
        if (d < CATCH) { e.pos.lerp(_a, 1 - Math.exp(-1.9 * dt)); e.pos.addScaledVector(v.vel, dt * .2); }
        if (d < HOME) { home(e, false); removeEnts([e]); continue; }
      } else if (e.dest) { e.dest = null; e.homing = e.passive = false; }
      const t = e.ai.tgt;
      if (t?.alive && e.rec.k === 'bomber') torpedo(e, t, dt);
      // Nobody flies through a hull: break away along whichever side is nearest.
      if (!e.homing) for (const o of battle.vessels) { const near = o.r + 140; if (o.gone || e.pos.distanceToSquared(o.at) > near * near) continue;
        const c = battle.core(o), gap = c?.near ? c.near(e.pos) : 999; if (gap < 90 && !(e.ai.brk > 0)) { e.ai.brk = rand(1.4, 2.6); e.ai.away = V3().copy(e.pos).sub(o.at).setY(Math.abs(e.pos.y - o.at.y) + 60).normalize().addScaledVector(_b.set(0, 0, -1).applyQuaternion(e.q), .8).normalize(); }
        battle.pushOut(e.pos, e.r); }
    }
    const scouts = new Set(); for (const [e, x] of up) if (e.rec.k === 'recon' && !e.homing) scouts.add(x.v.faction);
    for (const v of battle.vessels) {
      v.scouted = scouts.has(v.faction);
      if (!v.sortie || !battle.hot || !v.wing.length) continue;
      v.cat = (v.cat ?? rand(0, GAP)) - dt; if (v.cat > 0) continue; v.cat = GAP;
      if (sideUp(v.faction) < (v.faction === 'player' ? wingLimit() : Math.ceil(wingLimit() * .8))) launch(v);
    }
  }
  // Everyone back aboard at once: the fight is over or the sky is being put away.
  function stow() { for (const e of [...up.keys()]) { home(e, false); removeEnts([e]); } for (const v of battle.vessels) v.sortie = false; }
  return { launch, recall, order, update, stow, flying, ready, mouthOf, up, get count() { return up.size; }, tally: v => ({ up: flying(v), ready: v.wing.length - flying(v), all: v.wing.length }) };
}
