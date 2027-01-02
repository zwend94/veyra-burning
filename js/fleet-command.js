import { ORDNANCE, ORDNANCE_KEYS, LOCK_CONE, LOCK_TIME } from './flagship-ordnance.js';
// The player's fleet in one orbit, and everyone it can meet there: the flagship under your feet, the escorts
// that sail with her, the squadron that guards the orbit and any action being fought. This is the only
// place that joins the ledger (capital-command.js) to the ships in the sky (capital-battle.js,
// capital-wings.js) and to the minds that move them (fleet-tactics.js).
import { G, V3, clamp } from './core.js';
import { deck } from './capital-frame.js';
import { createCapitalBattle } from './capital-battle.js';
import { createWings } from './capital-wings.js';
import { createCommander, steerBy, priority, strength } from './fleet-tactics.js';
import { defenceFor, fleetAction, fleetActions } from './fleet-theatres.js';
import { keepLinkedFleet, linkedFleetAction, resolveFleetAction, squadronHolds } from './fleet-war.js';
import { removeEnts, spawnShips, hostile } from './combat.js';
import { CAPITAL_HULLS } from './capital-catalog.js';
import { activeCapital, CAPITAL_AVAILABLE } from './capital-state.js';
import * as C from './capital-command.js';
import { briefing, pilotPage, resumeWitness, keepWitness, completeWitness, lastDebrief } from './squadron.js';

// The Crown's hulls handle and mount like catalogue ships of their weight.
const LIKE = { coronet: ['imperium', 3], trellis: ['pathfinder', 2], vesper: ['wayfarer', 1] };
const SEEN = 6500, CONTACT = 5200, QUIET = 9, REACH = 1500, CUTTER = 'Boarding cutter';
const _a = V3(), _lockForward = V3(), NONE = Object.freeze([]);
export const hullLimit = (quality = G.quality) => (quality === 0 ? 7 : quality === 1 ? 11 : 16);

export function createFleetCommand({ facility, helm, state = G, say = () => {}, hail = () => {}, save = () => {}, reward = () => {}, onTow = () => {}, obstacles = () => ({}), pickets = () => [], calm = () => true }) {
  const battle = createCapitalBattle({ onEvent: event }), wings = createWings({ battle, onLost: wingLost, onHome: wingHome, onLaunch: (v, rec) => { if (v.ref == null) return; if (action && !action.result && current()) action.flew.add(rec.id); C.fighterOut(state, v.ref, rec.id, true); } });
  battle.obstacles = obstacles;
  let berth = null, ledger = null, flag = null, own = [], queue = [], beat = 0, quiet = 0, mark = null, focus = 'any', form = 'line', rally = null, order = 'hold', chosen = false, warned = false;
  let secondaryKey = ORDNANCE_KEYS[0], craftMark = null, lockedTarget = null, lockTime = 0;
  let guard = null, action = null, party = null, zone = null, tow = 0;
  const screens = new Map();
  let book = null;   // the save these ships belong to: after another one is loaded, nothing of the old fight is written
  const current = () => state.flags === book;

  // ---------------------------------------------------------------- your ships
  const orbit = () => berth && state.zone === berth.pl.zone;
  const mine = () => own.filter(v => v.alive);
  const vesselOf = ref => own.find(v => v.ref === ref) || null;
  const recs = kit => (kit?.wing || []).map(f => ({ id: f.id, k: f.k, craft: f.craft, hp: f.hp ?? 1, out: f.pilot === true }));
  const settle = ref => { for (const f of C.vesselKit(C.capitalCommand(state), ref)?.wing || []) if (f.out && !f.pilot) C.fighterOut(state, ref, f.id, false); };
  // The player died or was put back on a deck in this same orbit, and every small thing in the sky is swept up. The fight
  // is not over: ships keep their wounds and man their guns again on the next frame, fighters start from their decks.
  function sweep() {
    if (party) endParty(); const flying = battle.vessels.filter(v => v.sortie), airborne = [...wings.up.values()].map(x => x.rec);
    wings.stow(); // recovery tears down projections, not a voluntary landing or a fresh cooldown
    for (const rec of airborne) rec.rest = G.time;
    for (const v of flying) { v.sortie = true; v.cat = 0; } battle.setHot(false);
  }
  function strike() {   // put the whole sky away
    if (flag && action && action.phase === 'fight' && !action.result && !action.def.operation && current()) finish(false, 'You left the action.');
    keep(); wings.stow(); for (const screen of screens.values()) screen.dispose(); if (party) endParty(); for (const g of [guard, action]) if (g) g.mind = null; guard = action = null; battle.clear(); own = []; flag = null; queue = []; mark = craftMark = lockedTarget = null; lockTime = 0; berth = null;
  }
  function muster() {
    for (const cap of pickets()) battle.fort(cap);
    berth = facility.berth; book = state.flags; ledger = book?.capitalFleet; zone = state.zone; warned = false; tow = 0; order = 'hold';
    if (!berth) return;
    const c = C.capitalCommand(state), ref = activeCapital(state); form = c.form || 'line'; focus = c.focus || 'any'; settle(ref);
    const kit = C.vesselKit(c, ref);
    flag = battle.add({ berth, hull: ref, name: CAPITAL_HULLS[ref].name, faction: 'player', ref, kit, id: 'flagship' });
    flag.wing = recs(kit); flag.wingOrder = 'defend'; flag.order = 'hold'; own = [flag];
    refit();
  }
  // Escorts join one at a time, so that no single frame pays for a whole fleet.
  function refit() {
    if (!flag) return;
    const fleet = C.sailingEscorts(state);
    queue = fleet.filter(escort => !vesselOf(escort.id));
    for (const v of own.slice(1)) {
      const escort = fleet.find(e => e.id === v.ref);
      if (escort) v.commander = escort.commander;
      else { stowWing(v); battle.remove(v); own = own.filter(o => o !== v); }
    }
  }
  function join() {
    if (!queue.length || !flag) return;
    if (battle.vessels.length >= hullLimit() || (action && battle.vessels.length + action.line.length + action.late.length >= hullLimit() + 4)) return;
    const e = queue.shift();   // she waits beyond the orbit for a place
    settle(e.id); const i = own.length - 1, v = battle.add({ model: e.hull, paint: e.prize ? 'civil' : 'own', name: C.vesselName(state, e.id), faction: 'player', ref: e.id, kit: e, id: 'escort-' + e.id, pos: V3(0, 0, 0), heading: flag.heading, order: e.order || 'escort' });
    v.commander = e.commander; v.index = i; v.wing = recs(e); v.wingOrder = 'defend'; v.goal = V3();
    own.push(v); steerBy(v, 'escort', context(v)); v.at.copy(v.goal); v.heading = flag.heading;
  }
  function stowWing(v) { for (const [e, x] of [...wings.up]) if (x.v === v) { x.rec.hp = clamp(e.hull / e.hullMax, .05, 1); wingHome(v, x.rec); wings.up.delete(e); removeEnts([e]); } }
  // Another ship was bought, sold, repaired or refitted: read the ledger again. The caller keeps the live state first.
  function reread() { if (!flag) return; helm.refit?.(); const live = battle.hot; if (live) return; const at = new Map(own.slice(1).map(v => [v.ref, [v.at.clone(), v.heading]])); for (const v of [...own]) { stowWing(v); battle.remove(v); } own = []; const held = berth; muster(); berth = held; while (queue.length && battle.vessels.length < hullLimit()) { const count = own.length; join(); if (own.length === count) break; const v = own.at(-1), was = at.get(v.ref); if (was) { v.at.copy(was[0]); v.heading = was[1]; } } }
  function syncWings() {
    const command = C.capitalCommand(state);
    for (const v of own) {
      const prior = new Map(v.wing.map(row => [row.id, row]));
      v.wing = recs(C.vesselKit(command, v.ref)).map(row => {
        const old = prior.get(row.id);
        if (old?.up) return old;
        return { ...row, rest: old?.rest };
      });
    }
  }
  function keep() {
    if (!current()) return;
    const command = C.capitalCommand(state);
    for (const v of own) if (v.alive && (v.stations || v.saved)) {
      const s = battle.shares(v), old = C.vesselKit(command, v.ref)?.dmg || {};
      if (JSON.stringify(s) !== JSON.stringify(old)) C.keepDamage(state, v.ref, s);
    }
    for (const [e, flight] of wings.up) {
      if (e.alive && flight.v.ref != null && flight.rec.craft) C.fighterOut(state, flight.v.ref, flight.rec.id, true, e.hull / e.hullMax);
    }
    syncLinked();
  }
  function syncLinked(event, lossSlot) {
    const a = action;
    if (!a?.checkpoint || !current()) return false;
    if (!a.result) state.flags.squadron = keepWitness(state.flags.squadron, a.id, a);
    for (const v of a.foes) {
      a.checkpoint.units[v.missionSlot] = v.alive && !v.taken && !v.struck ? {
        damage: battle.shares(v), shields: v.faces.map(hp => Math.round(hp / v.faceMax * 1000) / 1000),
      } : { out: true };
    }
    return keepLinkedFleet(state, a.def, { ...a.checkpoint, clock: a.clock, units: { ...a.checkpoint.units } }, event, lossSlot);
  }
  function linkedLoss(v, faction) {
    if (!action?.checkpoint) return false;
    const unit = v.rank > 2 ? 'capital' : 'escort';
    const remaining = linkedFleetAction(state, action.def)?.strength[faction]?.[unit];
    syncLinked(remaining > 0 ? { kind: 'loss', faction, unit, count: 1 } : undefined, v.missionSlot);
    return true;
  }
  function wingHome(v, rec) { if (v.ref != null && current()) C.fighterOut(state, v.ref, rec.id, false, rec.hp); }
  function wingLost(v, rec, persist = true) {
    if (v.ref == null || !current() ||
        !C.vesselKit(C.capitalCommand(state), v.ref)?.wing?.some(row => row.id === rec.id)) return;
    const back = C.loseFighter(state, v.ref, rec.id), link = action?.def.operation;
    if (action && !action.result) action.lost.add(rec.id);
    else if (state.flags.squadron) delete state.flags.squadron[rec.id];
    if (action?.phase === 'fight' && link && linkedFleetAction(state, action.def)?.strength[link.ours]?.fighter > 0)
      syncLinked({ kind: 'loss', faction: link.ours, unit: 'fighter', count: 1 });
    say(`${C.FIGHTER_ROLES[rec.k].name} lost.${back ? ` The rescue wing brought the pilot home (${back} cr).` : ''}`, 'bad');
    if (persist) save();
  }
  function divertWing(v) {
    const decks = own.filter(c => c !== v && c.alive && !c.disabled && c.hangar > 0);
    for (const [craft, flight] of [...wings.up]) {
      if (flight.v !== v) continue;
      const row = flight.rec;
      C.fighterOut(state, v.ref, row.id, false, craft.hull / craft.hullMax);
      const receiver = decks.find(c => C.moveFighter(state, v.ref, c.ref, row.id).ok);
      if (receiver) {
        C.fighterOut(state, receiver.ref, row.id, true);
        flight.v = craft.home = receiver;
        receiver.wing.push(row);
        craft.homing = true;
      } else {
        wings.up.delete(craft);
        removeEnts([craft]);
        wingLost(v, row, false);
      }
    }
  }

  // ---------------------------------------------------------------- what the ships report
  function event(kind, v, x) {
    const ours = v.faction === 'player';
    if (kind === 'provocation') { provoke(v); return; }
    if (kind === 'face') { if (v === flag) say(`${['Forward', 'Aft', 'Port', 'Starboard'][x]} shield is down.`, 'bad'); return; }
    if (kind === 'disabled') { say(ours ? `${v.name} is dead in space.` : `${v.name} is disabled.${v.screen ? '' : ' She can be boarded.'}`, ours ? 'bad' : 'good'); v.idleT = 0; return; }
    if (kind !== 'destroyed') return;
    if (v.screen) { say(v.name + ' is destroyed.', ours ? 'bad' : 'good'); return; }
    if (v.missionSlot && linkedLoss(v, v.faction)) { say(v.name + ' is destroyed.', 'good'); save(); return; }
    if (v === flag) { if (action?.ships.includes(v)) linkedLoss(v, action.def.operation?.ours); say(`${v.name} is breaking up. Tugs are closing on her.`, 'bad'); tow = 4.5; C.towFlagship(state, v.ref); save(); return; }
    if (ours) {
      // Airborne pilots look for another working hangar before the wreck is entered in the ledger.
      divertWing(v);
      if (action?.ships.includes(v)) linkedLoss(v, action.def.operation?.ours);
      C.loseEscort(state, v.ref); own = own.filter(o => o !== v); refit(); say(`${v.name} is lost.`, 'bad'); save(); return;
    }
    if (hostile(v, { faction: 'player', kind: 'ship' }) || v.angry) { if (guard?.ships.includes(v)) C.tollOrbit(state, zone, 1); reward({ kind: 'sunk', rank: v.rank, faction: v.faction }); say(`${v.name} is destroyed.`, 'good'); }
  }

  // ---------------------------------------------------------------- orders
  const context = v => {
    const lead = vesselOf(v.commander);
    const ordered = own.filter(o => o !== flag && o.commander === v.commander);
    return { lead: lead?.alive ? lead : flag, foes: battle.foes(v), form, index: ordered.indexOf(v),
      count: ordered.length, rally: v.order === 'rally' ? rally : null, ward: action?.wards.find(w => w.alive),
      time: G.time, craft: battle.craft.filter(e => hostile(v, e)) };
  };
  function setOrder(key, ref = null) {
    if (ref == null) { for (const v of own.slice(1)) { v.order = key; C.orderEscort(state, v.ref, key); } return true; }
    const v = vesselOf(ref); if (!v) return false;
    if (v === flag) { order = v.order = key; chosen = true; } else { v.order = key; C.orderEscort(state, ref, key); }
    return true;
  }
  function launchFighter(ship, id) {
    const vessel = current() && orbit() ? vesselOf(ship) : null;
    return Boolean(vessel && wings.launch(vessel, id));
  }
  const recallFighter = (ship, id) => Boolean(vesselOf(ship) && wings.recall(vesselOf(ship), id));
  const setForm = key => C.setFleet(state, 'form', key) && !!(form = key);
  const setFocus = key => C.setFleet(state, 'focus', key) && !!(focus = key);
  const setWing = (key, ref = null) => { let n = 0; for (const v of own) if (v.alive && v.wing.length && (ref == null || v.ref === ref)) n += wings.order(v, key) ? 1 : 0; return n; };
  // Every ship in reach that is not yours, nearest first.
  const contacts = () => battle.vessels.concat(battle.forts).filter(v => v.alive && !v.struck && v.faction !== 'player' && v.role !== 'friend').sort((a, b) => a.at.distanceToSquared(eye()) - b.at.distanceToSquared(eye()));
  const eye = () => (state.mode === 'fly' && G.player ? G.player.pos : flag ? flag.at : G.player.pos);
  const enemies = () => contacts().filter(v => v.angry || !v.fort && hostile(v, { faction: 'player', kind: 'ship' }));
  function setMark(v) {
    if (v && (!v.alive || v.faction === 'player')) return false;
    mark = v || null; craftMark = null; if (v) quiet = QUIET; return true;
  }
  // Marking a ship is not an act of war; ordering fire on her is.
  function provoke(v) {
    if (!v || v.angry) return; if (v.fort) { v.angry = v.cap.angry = true; for (const e of v.stations.list()) e.angry = true; }
    for (const o of battle.vessels) if (o.faction === v.faction) { o.angry = true; for (const e of o.stations?.list() || []) e.angry = true; }
    for (const [e, x] of wings.up) if (x.v.faction === v.faction) e.angry = true;
  }
  function engage() { if (!mark?.alive) return false; provoke(mark); quiet = QUIET; return true; }
  function cycle(step = 1) {
    const hostileHulls = enemies();
    const fighters = helm.active && flag ? battle.craft.filter(e => e.alive && hostile(flag, e) && e.pos.distanceToSquared(flag.at) < 4000 ** 2) : NONE;
    const list = [...hostileHulls, ...fighters];
    if (!list.length) list.push(...contacts());
    if (!list.length) return null;
    const next = list[(list.indexOf(craftMark || mark) + step + list.length) % list.length];
    if (next.kind === 'ship') craftMark = next;
    else setMark(next);
    return next;
  }
  function fire(mount) {
    if (!flag?.alive || flag.disabled || !battle.hot || !flag.parts.some(part => part.kind === mount)) return false;
    if (!mark?.alive && !craftMark?.alive && mount === 'battery') cycle();
    if (mark?.alive && !craftMark?.alive) { engage(); flag.target = mark; }
    if (mount === 'battery') {
      if (!mark?.alive) return false;
      flag.volley = 1.2;
    } else {
      flag.manualCraft = craftMark?.alive ? craftMark : null;
      flag.primaryVolley = .65;
    }
    return true;
  }
  const broadside = () => fire('battery');
  const primary = () => fire('turret');
  function selectedTarget() {
    if (craftMark?.alive) return craftMark;
    if (!mark?.alive) return null;
    return battle.systemOf(flag, mark, flag.at);
  }
  function updateLock(dt) {
    const target = helm.active && flag?.alive && !flag.disabled ? selectedTarget() : null;
    const w = ORDNANCE[secondaryKey];
    const cone = secondaryKey === 'torpedo' ? .43 : LOCK_CONE;
    if (target !== lockedTarget) { lockedTarget = target; lockTime = 0; }
    if (!target) return;
    const direction = _a.copy(target.pos).sub(flag.at);
    const sensor = flag.eyes || .65;
    const inRange = direction.lengthSq() < (w.range * flag.profile.reach * sensor) ** 2;
    const bearing = _lockForward.set(0, 0, -1).applyQuaternion(flag.q).dot(direction.normalize()) >= cone;
    lockTime = inRange && bearing ? Math.min(LOCK_TIME, lockTime + dt) : 0;
  }
  function cycleSecondary() {
    secondaryKey = ORDNANCE_KEYS[(ORDNANCE_KEYS.indexOf(secondaryKey) + 1) % ORDNANCE_KEYS.length];
    lockTime = 0;
  }
  function secondary(shoot = false) {
    if (!flag?.alive || flag.disabled || !battle.hot || !helm.active) return { why: 'Weapons unavailable' };
    const w = ORDNANCE[secondaryKey];
    if (C.capitalSupply(state).now < w.stores) return { why: 'Fleet stores depleted' };
    const target = lockTime >= LOCK_TIME && lockedTarget?.alive ? lockedTarget : null;
    const result = battle.secondary(flag, secondaryKey, target, shoot);
    if (shoot && !result.why) {
      if (target && mark?.alive && !craftMark?.alive) engage();
      C.spendSupply(state, w.stores);
      save();
    }
    return result;
  }
  function fireSecondary() {
    const result = secondary(true);
    if (result.why) say(result.why, 'info');
    return !result.why;
  }

  // ---------------------------------------------------------------- the squadron that guards this orbit
  const spot = at => { const [x, z] = facility.anchor(state.zone).filter((_, i) => i !== 1); return V3(x + at[0], flag ? flag.at.y : facility.anchor(state.zone)[1], z + at[1]); };
  function raise([model, name], faction, paint, pos, heading, extra = {}) {
    const [hull, rank] = LIKE[model] || [model]; const v = battle.add({ model, hull, rank, name, faction, paint: LIKE[model] ? 'own' : paint, pos, heading, ...extra });
    // Their carriers fly by the same cradles yours do.
    const n = Math.ceil(v.profile.fighters * (faction === 'player' ? 1 : .6)); v.wing = Array.from({ length: n }, (_, i) => ({ id: 1000 + i, k: ['superiority', 'bomber', 'interceptor', 'superiority', 'bomber', 'escort'][i % 6], hp: 1 })); v.wingOrder = 'defend'; v.goal = v.at.clone();
    return v;
  }
  // A local operation can show other captains in the same battle controller
  // without creating an owned flagship or a second strategic encounter.
  function projectScreen(id, anchor, ships) {
    if (screens.has(id)) return screens.get(id);
    if (zone !== state.zone || action || !current() || battle.vessels.length - (guard?.ships.filter(v => !v.gone).length ?? 0) + ships.length > hullLimit()) return null;
    if (guard) { for (const v of guard.ships) battle.remove(v); guard = null; }
    const roster = ships.map(({ model, name, friendly, offset, slot }, index) => {
      const pos = anchor.clone().add(_a.set(...offset));
      const v = raise([model, name], friendly ? 'player' : 'dominion', friendly ? 'own' : 'dominion', pos, friendly ? Math.PI : 0,
        { angry: !friendly, pace: .66, role: friendly ? 'friend' : 'picket' });
      v.wing = [];  // the operation already projects its own fighter screen
      v.screen = id;
      v.index = index;
      return { vessel: v, slot };
    });
    let fire = true;
    const screen = {
      roster,
      get active() { return screens.get(id) === screen; },
      holdFire(value) { fire = !value; },
      update() {
        for (const { vessel } of roster) {
          if (!vessel.alive || vessel.struck) continue;
          if (vessel.faction === 'player') vessel.hold = !fire;
          const target = priority(vessel.at, battle.foes(vessel).filter(v => v.screen === id && v.at.distanceToSquared(anchor) < 2500 ** 2));
          vessel.target = target;
          steerBy(vessel, target ? 'attack' : 'rally', { lead: vessel, foes: target ? [target] : NONE, rally: anchor, time: G.time });
        }
      },
      dispose() {
        if (screens.get(id) !== screen) return;
        screens.delete(id);
        for (const { vessel } of roster) if (!vessel.gone) battle.remove(vessel);
        if (mark?.gone) mark = null;
      },
    };
    screens.set(id, screen);
    return screen;
  }
  function watch(dt) {
    const def = defenceFor(state.zone); if (!def || !orbitView()) { if (guard) { for (const v of guard.ships) if (!v.gone) battle.remove(v); guard = null; } return; }
    const home = spot(def.at), near = eye().distanceTo(home);
    if (!guard) {
      if (action || near > SEEN || battle.vessels.length + 3 > hullLimit()) return;
      const n = Math.max(0, def.patrol.length - (C.warRecord(state).toll[state.zone] || 0)); if (!n || !squadronHolds(state, state.zone, def.owner)) return;
      guard = { def, home, ships: [], left: def.patrol.slice(0, n), alert: 0, called: false }; return;
    }
    if (guard.left.length) { const i = guard.ships.length; guard.ships.push(raise(guard.left.shift(), def.owner, def.paint, home.clone().add(_a.set(i * 520 - 400, 0, i * 380)), i * .4, { angry: false, order: 'patrol' })); return; }
    if (near > SEEN * 1.7 && !battle.hot || action) { for (const v of guard.ships) if (!v.gone) battle.remove(v); guard = null; return; }
    const ships = guard.ships.filter(v => v.alive && !v.gone), lead = ships[0]; if (!lead) return;
    const angry = ships.some(v => v.angry || battle.hot && hostile(v, { faction: 'player', kind: 'ship' }));
    // A capital ship inside their sensors is hailed; one that belongs to a rebel, or fires, is fought.
    if (flag?.alive && !warned && flag.at.distanceTo(lead.at) < def.eyes) { warned = true; if (def.hail) hail(lead.name, def.hail); }
    if (angry || battle.foes(lead).length) {
      guard.mind ||= createCommander({ battle, wings, faction: def.owner, style: def.style, anchor: home, onPhase: p => p === 'withdraw' && say(`${def.name} is falling back.`, 'info') });
      guard.mind.update(dt, G.time);
      // While one of them can still talk to the orbit, help comes; blind the squadron first and it does not.
      if (!guard.called && (guard.alert += dt) > 25 && ships.some(v => v.eyes && !v.disabled)) { guard.called = true; guard.left = def.answer.slice(0, Math.max(0, hullLimit() - battle.vessels.length)); if (guard.left.length) say(`${def.name} is calling for help.`, 'bad'); }
      return;
    }
    ships.forEach((v, i) => { v.target = null; steerBy(v, i ? 'escort' : 'patrol', { lead, foes: NONE, form: 'wedge', index: i ? i - 1 : 0, count: ships.length - 1, rally: home, time: G.time * .5 }); });
  }
  const orbitView = () => state.mode !== 'title' && !state.prologueActive;

  // ---------------------------------------------------------------- actions
  const available = () => fleetActions(state.zone, def => linkedFleetAction(state, def));
  const offers = () => available().map(def => ({ def, won: C.warRecord(state).won[def.id] || 0, why: blocked(def) }));
  function blocked(def) {
    if (!orbit() || !flag) return 'Your flagship is not in this orbit.';
    if (def.operation && !linkedFleetAction(state, def)) return 'The campaign has no orders for this line.';
    if (action || screens.size) return 'An action is already under way.';
    if (!calm()) return 'Not in the middle of other trouble.';
    if (!flag.alive || flag.power === 0 || flag.hullShare < .2) return 'The flagship needs a yard first.';
    return '';
  }
  const pay = def => Math.round(def.pay * [1, 1.6, 2.6, 4, 6][flag.rank - 1] * [1, .7, .5][Math.min(2, C.warRecord(state).won[def.id] || 0)]);
  function begin(id) {
    const def = fleetAction(id); if (!def || def.zone !== state.zone) return { ok: false, why: 'Not in this orbit.' };
    const why = blocked(def); if (why) return { ok: false, why };
    if (guard) { for (const v of guard.ships) if (!v.gone) battle.remove(v); guard = null; }
    const at = spot(def.at), stored = linkedFleetAction(state, def)?.fleet?.[def.operation?.objective];
    const rank = stored?.rank ?? flag.rank, checkpoint = def.operation ? { rank, units: { ...stored?.units } } : null;
    const witness = resumeWitness(state.flags.squadron, id, !!stored, [...wings.up.values()].filter(x => x.v.ref != null).map(x => x.rec.id));
    const roster = (rows, prefix) => rows.map((row, index) => [row, checkpoint ? prefix + '-' + (index + 1) : null])
      .filter(([, id]) => !checkpoint?.units[id]?.out);
    chosen = false;
    // A fight that is meant to catch you starts where you are.
    if (def.goal === 'leave') at.copy(flag.at).add(_a.set(3300, 0, 2600));
    action = { def, id, at, mark: def.mark ? (def.goal === 'leave' ? flag.at.clone().add(_a.set(def.mark[0], 0, def.mark[1])) : spot(def.mark)) : null, pay: pay(def), clock: stored?.clock ?? 0, phase: 'sail', foes: [], wards: [], allies: [], line: [...(def.wards || NONE).map(s => ['ward', s]), ...(def.allies || NONE).map(s => ['ally', s]), ...roster(def.foes[rank - 1], 'line').map(([row, id]) => ['foe', row, id])], late: roster(def.reserve?.[rank - 1] || NONE, 'reserve'), checkpoint, over: 0, result: null, start: mine().length, ships: [...own], ...witness, resumed: !!stored };
    reserveActionSlots(); action.ships = [...own]; action.start = mine().length;
    if (checkpoint && !stored) { syncLinked(); save(); }
    say(def.title + '. ' + (def.goal === 'leave' ? 'Get your ships to the mark.' : 'They are ' + (flag.at.distanceTo(at) / 1000).toFixed(1) + ' km off.'), 'info');
    return { ok: true, why: '' };
  }
  // The authored encounter keeps its initial participants; excess owned escorts wait in the existing reserve queue.
  function reserveActionSlots() {
    const a = action; if (!a?.line.length) return; let moved = 0;
    while (own.length > 1 && battle.vessels.length + a.line.length > hullLimit() + 4) {
      if (!moved) keep(); const v = own.pop(); stowWing(v); battle.remove(v); moved++;
    }
    if (moved) { refit(); say(`${moved} escort${moved === 1 ? '' : 's'} waiting in reserve.`, 'info'); }
  }
  const friend = () => defenceFor(state.zone)?.owner || 'guild';
  function place(kind, row, slot) {
    const a = action, d = a.def, stop = d.goal === 'stop', out = _a.copy(a.at).sub(flag.at).setY(0).normalize().clone(), across = V3(-out.z, 0, out.x);
    if (kind === 'ward') {
      const i = a.wards.length, side = stop ? d.foe : friend() === 'dominion' ? 'guild' : friend();
      const v = raise(row, side, stop ? 'dominion' : 'civil', a.at.clone().addScaledVector(across, (i - 1) * 420), Math.atan2(-(a.mark?.x - a.at.x || 0), -(a.mark?.z - a.at.z || 1)), { role: 'ward', tough: stop ? 1 + flag.rank * .25 : .9 + flag.rank * .8, pace: .62 });
      v.wing = []; v.role = 'ward'; v.hold = !stop || flag.rank === 1; a.wards.push(v); return;
    }
    if (kind === 'ally') { const i = a.allies.length, v = raise(row, friend(), 'civil', a.at.clone().addScaledVector(out, -500).addScaledVector(across, (i - 1) * 640), 0, {}); v.role = 'friend'; a.allies.push(v); return; }
    const i = a.foes.length, gap = d.goal === 'protect' || d.goal === 'hold' ? 3300 : stop ? -500 : 900, pos = a.at.clone().addScaledVector(out, gap + (i % 2) * 320).addScaledVector(across, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 620);
    const v = raise(row, d.foe, d.foe === 'pirate' ? 'pirate' : 'dominion', pos, Math.atan2(out.x, out.z), { drill: 1.4, tough: row[1] === d.prize ? 1.7 : 1, ...linkedHull(slot) }); setSlot(v, slot); if (v.rank === 4 && i) v.role = 'carrier'; if (row[1] === d.prize) v.prize = true; a.foes.push(v);
  }
  const linkedHull = slot => slot ? { damage: action.checkpoint.units[slot]?.damage, angry: true } : {};
  function setSlot(v, slot) {
    if (!slot) return;
    v.missionSlot = slot;
    const shields = action.checkpoint.units[slot]?.shields;
    if (shields) v.faces = shields.map(hp => hp * v.faceMax);
  }
  const fit = v => v.alive && !v.disabled && !v.struck;
  const away = v => v.order === 'retreat' && v.at.distanceTo(flag?.at || eye()) > 6200;
  // Read the same authoritative owned kits, not a second roster or live entity list.
  function roster(page = 0, active = false) {
    const command = C.capitalCommand(state), live = new Set(own.map(v => v.ref));
    const kits = active ? own.filter(v => v.ref != null && v.alive).map(v => ({ship:v.name,wing:v.wing}))
      : [...Object.entries(command.hulls || {}).map(([ref,k])=>({ship:k.name || CAPITAL_HULLS[ref]?.name || ref,wing:k.wing,stored:!live.has(ref)})),
          ...(command.escorts || []).map(k=>({ship:k.name || (CAPITAL_HULLS[k.hull]?.name || 'Escort')+' '+k.id,wing:k.wing,stored:!live.has(k.id)}))];
    const result = pilotPage(kits,page);
    return {...result,rows:result.rows.map(f=>({...f,role:C.FIGHTER_ROLES[f.k].name,up:!!(f.up||f.out)}))};
  }
  function brief(def) {
    if (!flag) return [def.brief];
    const pilots=roster(0,true);
    return briefing(def,{flag:flag.name,rank:flag.rank,escorts:own.slice(1).filter(v=>v.alive).map(v=>v.name),
      records:state.flags.squadron || {},pilots:pilots.rows,pilotTotal:pilots.total});
  }
  function debriefed(a, won) {
    state.flags.squadron=completeWitness(state.flags.squadron,a.id,a,won,{
      why:a.why,seconds:a.clock,sunk:a.foes.filter(v=>!v.alive||v.taken||v.struck).length,foes:a.foes.length,
      shipsLost:a.ships.filter(v=>!v.alive).length,wards:a.wards.length,wardsHome:a.wards.filter(v=>v.alive).length,
      pay:won?a.pay:0,resumed:a.resumed
    });
    say('Debriefing ready in Fleet command.', 'info');
  }
  function debrief() {
    if (!current()) return null;
    const saved=lastDebrief(state.flags.squadron), def=saved && fleetAction(saved.id);
    return def ? {def,report:saved.report} : null;
  }
  function finish(won, why) {
    const a = action, d0 = a?.def; if (!a || a.result) return; a.result = won ? 'won' : 'lost'; a.over = 7; a.why = why || '';
    debriefed(a,won);
    say(won ? a.def.won : why || a.def.lost, won ? 'good' : 'bad');
    if (d0.operation) {
      const { objective, ours } = d0.operation;
      syncLinked(won ? { kind: 'capture', faction: ours, objective } : { kind: 'retreat', faction: ours });
      for (const v of a.foes) wings.order(v, 'recall');
      C.spendSupply(state, 6 + flag.rank * 2); keep(); save();
      return;
    }
    const kinds = l => l.reduce((n, v) => { n[v.rank > 2 ? 'capital' : 'escort']++; return n; }, { capital: 0, escort: 0 });
    resolveFleetAction(state, zone, { won, sunk: kinds(a.foes.filter(v => !v.alive || v.taken)), lost: kinds([...a.ships, ...a.wards, ...a.allies].filter(v => !v.alive && v.faction !== d0.foe)) });
    if (won) { C.countWin(state, a.id); if (a.def.foe !== 'pirate') C.tollOrbit(state, zone, 2); }
    else for (const v of a.foes) wings.order(v, 'recall');
    reward({ kind: won ? 'won' : 'lost', def: a.def, pay: won ? a.pay : 0 }); C.spendSupply(state, 6 + flag.rank * 2); keep(); save();
  }
  function fight(dt) {
    const a = action, d = a.def; if (!flag) { action = null; return; }
    if (a.over) { if ((a.over -= dt) <= 0) clearAction(); return; }
    if (a.checkpoint && !linkedFleetAction(state, d)) { clearAction(); return; }
    if (a.line.length) { reserveActionSlots(); if (battle.vessels.length < hullLimit() + 4) place(...a.line.shift()); return; }
    if (a.phase === 'sail') {
      const close = Math.min(...mine().map(v => v.at.distanceTo(a.at)), state.mode === 'fly' ? eye().distanceTo(a.at) : 1e9);
      if (d.goal !== 'leave' && close > 4600) return;
      a.phase = 'fight'; if (!helm.active) helm.setCourse(null);   // the watch stops following the chart and fights
      if (d.goal === 'leave') { rally = a.mark.clone(); setOrder('rally'); order = flag.order = 'rally'; }
    }
    a.clock += dt; quiet = QUIET;
    a.mind ||= createCommander({ battle, wings, faction: d.foe, style: d.style, onPhase: p => (p === 'commit' ? say('They are bringing everything in.', 'bad') : p === 'withdraw' && say('They are breaking off.', 'good')) });
    a.mind.update(dt, G.time);
    if (a.allies.length) (a.friends ||= createCommander({ battle, wings, faction: a.allies[0].faction, style: { caution: 0, guile: .2, reserve: 0 } })).update(dt, G.time);
    for (const w of a.wards) if (w.alive) { w.order = 'sail'; if (d.goal === 'hold') { w.goal.copy(w.at); w.want = .2; } else { w.goal.copy(a.mark).add(_a.set(0, 0, (a.wards.indexOf(w) - 1) * 380)); w.want = 1; } }
    // Late arrivals come in where the fight is weakest for them: behind your line.
    if (a.late.length && a.clock > 45 && battle.vessels.length < hullLimit() + 4) { const [row, slot] = a.late.shift(), v = raise(row, d.foe, d.foe === 'pirate' ? 'pirate' : 'dominion', flag.at.clone().add(_a.set(1, 0, .4).applyQuaternion(flag.q).setY(0).normalize().multiplyScalar(3400)), flag.heading, linkedHull(slot)); setSlot(v, slot); a.foes.push(v); say(`${v.name} is coming in on your flank.`, 'bad'); }
    judge(a, d);
  }
  function judge(a, d) {
    const left = a.foes.filter(v => fit(v) && !away(v)).length, wards = a.wards, alive = wards.filter(v => v.alive).length;
    const home = v => a.mark && Math.hypot(v.at.x - a.mark.x, v.at.z - a.mark.z) < 950; for (const w of wards) if (w.alive && home(w)) w.home = true; const safe = wards.filter(w => w.home && w.alive).length;
    if (!mine().some(fit) && d.goal !== 'hold') return finish(false, 'You have no ship left that can fight.');
    if (d.goal === 'break') { if (!left && !a.late.length) finish(true); }
    else if (d.goal === 'protect') { if (!alive || alive * 2 < wards.length) finish(false); else if (safe === alive || (!left && !a.late.length)) finish(true); }
    else if (d.goal === 'stop') { const through = wards.filter(w => w.home).length, can = wards.filter(w => fit(w) && !w.home).length; if (through * 2 > wards.length) finish(false); else if (!can) finish(true); }
    else if (d.goal === 'hold') { if (!alive) finish(false); else if (a.clock > d.clock || (!left && !a.late.length)) finish(true); }
    else if (d.goal === 'seize') { const p = a.foes.find(v => v.prize); if (!p) return; if (p.taken) finish(true); else if (!p.alive) finish(false); else if (away(p)) finish(false, 'She got away.'); }
    else if (d.goal === 'leave') { if (home(flag)) finish(true); else if (!flag.alive) finish(false); }
  }
  function clearAction() { const a = action; action = null; if (!a) return; for (const v of [...a.foes, ...a.wards, ...a.allies]) if (!v.gone) { for (const [e, r] of [...wings.up]) if (r.v === v) { wings.up.delete(e); removeEnts([e]); } battle.remove(v); } if (mark?.gone) mark = null; order = 'hold'; rally = null; if (flag) flag.order = 'hold'; setWing('recall'); }
  function abandon() { if (action && !action.result) finish(false, 'You broke off the action.'); }
  // One line for the helm and the flight HUD.
  function objective() {
    const a = action; if (!a) return null; const d = a.def, left = a.foes.filter(v => fit(v) && !away(v)).length;
    if (a.result) return { title: d.title, text: a.result === 'won' ? d.won : a.why || d.lost, pos: null, done: true };
    if (a.phase === 'sail') return { title: d.title, text: 'Close with them', pos: a.at };
    const wards = a.wards.filter(v => v.alive), prize = a.foes.find(v => v.prize), clock = Math.max(0, Math.ceil((d.clock || 0) - a.clock));
    const text = { break: `${left} still fighting`, protect: `${wards.length} of ${a.wards.length} afloat, ${a.wards.filter(w => w.home).length} home`, stop: `${a.wards.filter(w => fit(w) && !w.home).length} store ships running`, hold: `Hold for ${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, '0')}`, seize: prize?.disabled ? 'Board her' : 'Break her drives and guns', leave: 'Reach the mark' }[d.goal];
    const pos = d.goal === 'leave' || d.goal === 'protect' ? (d.goal === 'leave' ? a.mark : wards[0]?.at) : d.goal === 'seize' ? prize?.at : d.goal === 'hold' ? wards[0]?.at : null;
    return { title: d.title, text, pos };
  }

  // ---------------------------------------------------------------- boarding, prizes and wrecks
  const near = (at, reach) => mine().some(v => v.at.distanceTo(at) < reach + v.r) || (state.mode === 'fly' && eye().distanceTo(at) < 700);
  const boardable = () => contacts().concat(battle.vessels.filter(v => v.struck && v.alive && !v.taken)).find(v => !v.fort && !v.screen && (v.disabled || v.struck) && v.role !== 'ward' && !v.taken && near(v.at, REACH)) || null;
  function board(target = boardable()) {
    if (!target || target.screen || party || !flag?.alive) return { ok: false, why: party ? 'Your boarding party is already out.' : 'No disabled ship is close enough.' };
    const from = wings.mouthOf(flag, V3()), men = flag.profile.boarders, n = men > 6 ? 2 : 1;
    const cutters = spawnShips('heron', 'player', n, from, { name: CUTTER, spread: 14, passive: true, dest: target.at.clone(), face: target.at });
    for (const e of cutters) { e.keep = true; e.passive = true; e.vel.copy(flag.vel); }
    if (!cutters.length) return { ok: false, why: 'No cutter is ready.' };
    party = { target, cutters, men: cutters.map(() => men / cutters.length), aboard: 0, foes: Math.round((target.struck ? 1 : 2) + target.rank * (target.struck ? .6 : 1.4)), beat: 2 };
    say(`Boarding party away: ${men} hands for ${target.name}.`, 'info'); return { ok: true, why: '' };
  }
  function endParty() { removeEnts(party.cutters.filter(e => e.alive)); party = null; }
  function assault(dt) {
    const p = party, t = p.target;
    if (!t.alive || t.gone) { say(p.aboard ? 'The boarding party went down with her.' : 'Nothing left to board.', 'bad'); return endParty(); }
    p.cutters.forEach((e, i) => { if (!e.alive || e.landed) { if (!e.alive && !e.landed && p.men[i]) { p.men[i] = 0; say('A cutter is lost.', 'bad'); } return; } e.dest.copy(t.at); if ((battle.core(t)?.near?.(e.pos) ?? e.pos.distanceTo(t.at) - t.r) < 90) { e.landed = true; p.aboard += p.men[i]; removeEnts([e]); say('Boarders are aboard her.', 'info'); } });
    if (!p.aboard) { if (p.cutters.every(e => !e.alive)) { say('The boarding party never reached her.', 'bad'); endParty(); } return; }
    if ((p.beat -= dt) > 0) return; p.beat = 1.6;
    p.foes -= p.aboard * .16 + Math.random() * .5; p.aboard -= p.foes > 0 ? p.foes * .13 : 0;
    if (p.foes <= 0) { take(t); endParty(); } else if (p.aboard < 1) { say(`The boarding party was thrown off ${t.name}.`, 'bad'); endParty(); }
  }
  function take(v) {
    v.taken = v.struck = true; v.goal = null; v.target = null; quiet = QUIET;
    if (v.missionSlot && linkedLoss(v, v.faction)) { say(v.name + ' has surrendered to the convoy escort.', 'good'); save(); return; }
    const model = CAPITAL_AVAILABLE.includes(v.model) && C.rankOf(v.model) <= 4 ? v.model : null, dmg = battle.shares(v), rescued = v.prize;
    const id = model && !rescued ? C.addEscort(state, model, { name: v.name, prize: true, idle: true, dmg }) : 0;
    if (id) say(`${v.name} is your prize. A yard can put her in order, and then she can sail with you.`, 'good');
    else { const worth = Math.round((CAPITAL_HULLS[v.model]?.price || 160000 * v.rank) * .02); reward({ kind: rescued ? 'rescue' : 'prize', pay: worth }); say(rescued ? `${v.name} is taken. Her crew has her again.` : `${v.name} is taken and sold where she lies: ${worth.toLocaleString()} cr.`, 'good'); }
    if (guard?.ships.includes(v)) C.tollOrbit(state, zone, 1);
    save();
  }
  const wreck = () => battle.wrecks.find(w => !w.done && near(w.at, 1100)) || null;
  function salvage() { const w = wreck(); if (!w) return { ok: false, why: 'No wreck is close enough.' }; w.done = true; w.left = Math.min(w.left, 8); reward({ kind: 'salvage', rank: w.rank, name: w.name }); return { ok: true, why: '' }; }

  // ---------------------------------------------------------------- the clock
  function update(dt, paused = false) {
    if (facility.berth !== berth || state.zone !== zone || !current() || (berth && state.flags?.capitalFleet !== ledger && activeCapital(state) !== flag?.ref)) { strike(); muster(); zone = state.zone; }
    if (!(dt > 0) || paused) return;
    if (tow > 0 && (tow -= dt) <= 0) return beaten();
    if ((beat -= dt) <= 0) { beat = .5; if (queue.length && (!action || !action.line.length) && orbitView()) join(); }
    if (!battle.vessels.length && !defenceFor(state.zone)) return;
    if (!action && flag) {
      const pending = available().find(def => def.operation && linkedFleetAction(state, def).fleet?.[def.operation.objective]);
      if (pending) begin(pending.id);
    }
    if (screens.size) for (const screen of screens.values()) screen.update();
    else watch(dt);
    if (action) fight(dt); if (party) assault(dt);
    // Guns are manned while anyone hostile is in reach, or you have marked somebody.
    let contact = screens.size > 0 || !!action && action.phase === 'fight' || (mark?.alive && mark.angry);
    if (!contact) { const flying = state.mode === 'fly' && G.player?.alive; for (const v of battle.vessels) { if (v.faction === 'player' || !v.alive) continue; const foe = hostile(v, { faction: 'player', kind: 'ship' }); if ((foe && mine().some(o => o.at.distanceTo(v.at) < CONTACT)) || (flying && eye().distanceTo(v.at) < 2600)) { contact = true; break; } } }
    quiet = contact ? QUIET : quiet - dt; const was = battle.hot; battle.setHot(quiet > 0);
    for (const f of battle.forts) if (f.angry && !f.alive) { f.angry = false; if (mark === f) mark = null; battle.wrecks.push({ at: f.at.clone(), rank: f.rank, name: f.name, faction: f.faction, left: 150 }); C.tollOrbit(state, zone, 1); reward({ kind: 'sunk', rank: f.rank, faction: f.faction }); say(`${f.name} is destroyed.`, 'good'); }
    if (was && !battle.hot) { setWing('recall'); keep(); for (const v of own) v.target = null; }
    if (flag?.alive) {
      // Nobody stands idle in a fight: unless told otherwise the watch closes with whatever you marked.
      if (action?.phase === 'fight' && order === 'hold' && !chosen && !helm.active) order = 'attack';
      flag.manned = helm.active; const foes = battle.hot ? enemies().filter(v => battle.foes(flag).includes(v)) : NONE;
      if (mark && (!mark.alive || mark.struck || mark.gone)) mark = null;
      if (!mark && foes.length && battle.hot) mark = priority(flag.at, foes);
      own.forEach(v => {
        if (!v.alive) return; v.lead = flag; v.rush = battle.hot ? 0 : 7; v.focus = focus !== 'any' ? focus : null; const t = mark && (battle.foes(v).includes(mark) || (mark.disabled && focus === 'core')) ? mark : null; v.target = v.order === 'attack' || v === flag || v.order === 'flank' ? t : v.target?.alive && battle.foes(v).includes(v.target) ? v.target : priority(v.at, battle.foes(v)) || t;
        if (v === flag) { flag.order = order; if (order !== 'hold') steerBy(flag, order, { lead: flag, foes, form, index: 0, count: 1, rally, ward: action?.wards.find(w => w.alive), time: G.time, craft: NONE }); return; }
        // A reserve waits until the flagship is in trouble or the line is thin.
        const ord = v.order === 'reserve' && battle.hot && (flag.hullShare < .55 || mine().length < action?.start) ? 'attack' : v.order; steerBy(v, ord, context(v));
      });
    }
    battle.marked = mark; battle.update(dt); wings.update(dt); updateLock(dt);
    for (const v of battle.vessels) if (v.disabled && v.alive && v.faction !== 'player' && !v.struck && (v.idleT = (v.idleT || 0) + dt) > 20 && v.role !== 'ward') {
      v.struck = true; say(`${v.name} has struck her colours.`, 'good');
      if (v.missionSlot && linkedLoss(v, v.faction)) save();
    }
  }
  function beaten() { tow = 0; keep(); if (action && !action.result) finish(false, 'Your flagship is out of the fight.'); C.towFlagship(state); const aboard = deck.aboard; strike(); onTow(aboard); }
  // Where her orders take the flagship while nobody has the wheel.
  function pilot() {
    if (!flag?.alive || order === 'hold' || !flag.goal || (order === 'attack' && !battle.foes(flag).length)) return null;
    return { dx: flag.goal.x - flag.at.x, dy: flag.goal.y - flag.at.y, dz: flag.goal.z - flag.at.z, want: flag.want, face: flag.face ?? undefined };
  }
  const report = () => ({ hot: battle.hot, flag, mark, craftMark, focus, ordnance: ORDNANCE[secondaryKey], secondary: secondary().why,
    locked: lockTime / LOCK_TIME, form, order, own: own.map(v => v), queue: queue.length, side: flag ? battle.broadside(flag) : null, primary: flag ? battle.primary(flag, craftMark) : null, wings: own.reduce((n, v) => { const t = wings.tally(v); n.up += t.up; n.all += t.all; return n; }, { up: 0, all: 0 }), objective: objective(), board: boardable(), wreck: wreck(), party, strength: [strength(mine()), strength(enemies())] });
  return { sweep, battle, wings, update, keep, report, launchFighter, recallFighter, syncWings, setOrder, setForm, setFocus, setWing, setMark, cycle, broadside, primary, fireSecondary, cycleSecondary, engage, provoke, contacts, enemies, offers, begin, abandon, objective, brief, roster, projectScreen, actionLocation: id => { const d = fleetAction(id); return d?.zone === state.zone ? spot(d.at) : null; }, board, boardable, salvage, wreck, reread, refit, pilot, strike, mine,
    rally(p) { rally = p ? p.clone() : null; }, power: () => (flag ? (flag.alive ? flag.power : 0) : 1), pushOut: (p, r) => battle.pushOut(p, r),
    get flag() { return flag; }, get debrief() { return debrief(); }, get own() { return own; }, get mark() { return mark; }, get action() { return action; }, get guard() { return guard; }, get party() { return party; }, get order() { return order; }, get hot() { return battle.hot; } };
}
