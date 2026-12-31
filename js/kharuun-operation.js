// A present-day dispatch built from the registered Kharuun orbit, terrain,
// capital berth, ship AI and infantry AI. No encounter state lives in a scene.
import { G, V3 } from './core.js';
import { CAPITAL_BERTH } from './capital-state.js';
import { height, KPOS, KR, SITES } from './khland.js';
import { militaryOperation, registerMilitaryOperation, startMilitaryOperation } from './military-operations.js';
import { advanceMilitaryOperation } from './military-strategy.js';
import { ui } from './ui.js';
import { addXp, stand } from './rpg.js';
import { note } from './journal.js';
import { createWaterlineArmor } from './waterline-armor.js';

export const DISPATCH = 'kharuun:waterline';
const SURFACE = 'kharuun', BLUE = 'kindling', RED = 'dominion';
const TITLE = 'Hold the Waterline';
const strength = { capital: 30, escort: 50, fighter: 300, infantry: 1000, armor: 100 };
const orbitPoint = V3(KPOS.x + 1860, KPOS.y + 240, KPOS.z + KR + 2320);
const groundAt = (x, z) => V3(x, height(x, z), z);
const groundPoint = groundAt(SITES.mast.x + 28, SITES.mast.z + 25);
const TURN_SECONDS = 30, REWARD = 720;
const TERMS = Object.freeze({
  public: {
    label: 'File the convoy manifest in public',
    detail: 'Post quantities and delivery times at the water counters. Keep crew names in the sealed service copy.',
    result: 'The free traders filed the convoy quantities and delivery times at the public water counters. Crew identities stay sealed.',
    faction: 'traders',
  },
  witnesses: {
    label: 'Put the ledger under local witness',
    detail: 'Two independent water stewards compare the copies and post a signed receipt.',
    result: 'Local water stewards received the convoy ledger. A joint receipt confirms delivery while the full record stays in witness custody.',
    faction: 'kindling',
  },
});
function awardSettlement(term) {
  G.credits += REWARD;
  addXp(120, TITLE);
  stand(term.faction, 3);
  note(term.result);
}

export function registerWaterlineOperation() {
  return militaryOperation(DISPATCH) ?? registerMilitaryOperation({
    id: DISPATCH, surface: SURFACE,
    settlements: Object.keys(TERMS),
    sides: [BLUE, RED].map(faction => ({ faction, forces: strength })),
    objectives: [
      { id: 'tender', theater: 'orbit', effect: 'carrier', owner: BLUE },
      { id: 'blockade-carrier', theater: 'orbit', effect: 'carrier', owner: RED },
      { id: 'picket', theater: 'orbit', effect: 'picket', owner: RED },
      { id: 'mast', theater: 'ground', effect: 'defense', owner: RED },
      { id: 'approach', theater: 'ground', effect: 'landing' },
    ],
  });
}

export function createWaterlineOperation({
  state = G, choose = ui.choose, award = awardSettlement, armor = createWaterlineArmor(),
} = {}) {
  let force = [], briefing = null, capture = null, flags = null, elapsed = 0;
  let projection = null, engaged = false;
  const def = () => militaryOperation(DISPATCH);
  const record = () => state.flags?.militaryOperations?.[DISPATCH];
  const active = () => !!record() && !record().ended;
  const ready = () => state.player?.alive && state.mode !== 'title' &&
    !state.prologueActive && !state.crossing && !state.skip && !state.frozen;
  const allowed = () => state.flags.kharuun?.step >= 5;

  function write(battle) {
    state.flags.militaryOperations = { ...state.flags.militaryOperations, [DISPATCH]: battle };
  }
  function apply(theater, events) {
    const battle = advanceMilitaryOperation(DISPATCH, record(), { activeTheater: theater, events });
    if (!battle) return false;
    write(battle);
    if (battle.ended) state.api.radio(TITLE, battle.winner === BLUE
      ? 'The blockade has broken. The convoy can sail.'
      : battle.winner === RED ? 'The blockade holds. Pull back and keep your ship intact.'
        : 'Both lines have broken. The convoy is standing down.');
    if (events.length || battle.ended) state.api.save();
    return true;
  }
  function clearForce() {
    if (force.length) state.api.removeEnts(force.map(row => row.actor));
    force = [];
    projection = null;
    engaged = false;
  }
  function unload() {
    clearForce();
    armor.dispose();
    briefing?.remove();
    capture?.remove();
    briefing = capture = null;
  }
  const canSettle = battle => battle && !battle.settlement &&
    (!battle.ended || battle.winner === BLUE) &&
    ['picket', 'mast', 'approach'].every(id => battle.objectives[id] === BLUE);
  const atBoard = handle => briefing === handle && ready() && allowed() &&
    state.mode === 'foot' && state.zone === def()?.orbit &&
    state.api.dockedAt() === CAPITAL_BERTH && state.player.pos.distanceTo(handle.pos) <= 2.2;

  function report(handle, battle) {
    const origin = state.flags;
    choose({ name: TITLE, sub: 'Convoy receipt',
      text: 'The convoy has reached shelter. The delivery must be attested before the water stewards can release it.',
      opts: Object.entries(TERMS).map(([id, term]) => ({ t: term.label, note: term.detail, f: () => {
        if (state.flags !== origin || !atBoard(handle) || battle !== record() || !canSettle(battle)) return;
        write({ ...battle, winner: BLUE, ended: true, settlement: id });
        award(term);
        state.api.save();
        state.api.radio(TITLE, term.result);
      } })).concat({ t: 'Review the receipt later' }),
    });
  }
  function syncBriefing() {
    const point = state.api.place?.(CAPITAL_BERTH)?.spots?.briefCapitalHelm;
    if (state.zone !== def()?.orbit || !allowed() || !point) {
      briefing?.remove();
      briefing = null;
      return;
    }
    // Offset from the helm itself so the two interaction prompts are reachable.
    const position = point.clone().add(V3(3.6, 0, 0));
    const label = canSettle(record()) ? 'File the Waterline convoy receipt' : 'Read the Waterline dispatch';
    if (briefing) {
      briefing.pos.copy(position);
      briefing.label = label;
      return;
    }
    const handle = state.api.interact({ zone: state.zone, footOnly: true, pos: position, r: 1.75,
      label, f: () => {
        if (!atBoard(handle)) return;
        const current = record();
        if (!current) {
          write(startMilitaryOperation(DISPATCH));
          state.api.save();
          state.api.radio(TITLE, 'A Dominion patrol wants to impound the free-water convoy. Break their orbital picket, then bring the Condenser Mast approach under protection.');
        } else if (canSettle(current)) {
          report(handle, current);
        } else if (current.settlement) {
          state.api.radio(TITLE, TERMS[current.settlement].result);
        } else if (current.ended) {
          state.api.radio(TITLE, current.winner === BLUE ? 'The convoy is clear.' : 'The convoy has stood down.');
        } else {
          state.api.radio(TITLE, current.objectives.picket === BLUE ? 'The picket is clear. Set down by Condenser Mast and secure the approach.' : 'Launch from the hangar and clear the orbital picket marked on your chart.');
        }
      },
    });
    briefing = handle;
  }
  function theater() {
    if (state.zone === def()?.orbit) return 'orbit';
    if (state.zone !== SURFACE) return null;
    return state.mode === 'fly' || state.mode === 'auto' ? 'atmosphere' : 'ground';
  }
  const add = (actors, faction, unit) => {
    for (const actor of actors) {
      actor.mission = true;
      if (faction === RED) actor.angry = true;
      force.push({ actor, faction, unit, recorded: false });
    }
  };
  function spawnOrbit(battle) {
    add(state.api.spawnShips('lancet', RED, Math.min(3, battle.strength[RED].fighter), orbitPoint, { spread: 85, skill: .35 }), RED, 'fighter');
    add(state.api.spawnShips('finch', BLUE, Math.min(2, battle.strength[BLUE].fighter), orbitPoint.clone().add(V3(-240, 50, 140)), { spread: 75, skill: .36 }), BLUE, 'fighter');
  }
  function spawnGround(battle) {
    const positions = [[-9, 12], [8, 13], [9, -8], [-7, -11]].map(([x, z]) => groundAt(groundPoint.x + x, groundPoint.z + z));
    add(state.api.spawnTroops(['trooper', 'officer', 'marksman', 'baton'], RED,
      positions.slice(0, Math.min(4, battle.strength[RED].infantry)), { alert: true }), RED, 'infantry');
    add(state.api.spawnTroops('rebel', BLUE,
      [groundAt(groundPoint.x + 28, groundPoint.z + 10)].slice(0, battle.strength[BLUE].infantry)), BLUE, 'infantry');
  }
  function syncCapture(battle) {
    const groundCleared = theater() === 'ground' && battle.objectives.picket === BLUE &&
      battle.objectives.mast !== BLUE && engaged && !force.some(row => row.faction === RED && row.actor.alive);
    armor.update(groundPoint, groundCleared);
    const canTake = groundCleared && armor.positioned();
    if (!canTake) {
      capture?.remove();
      capture = null;
      return;
    }
    if (capture) return;
    const handle = state.api.interact({ zone: SURFACE, footOnly: true, pos: groundPoint, r: 3.8,
      label: 'Secure Condenser Mast approach', f: () => {
        if (capture !== handle || !active() || !ready() || !armor.positioned() || state.mode !== 'foot' ||
            state.player.pos.distanceTo(groundPoint) > 4.2) return;
        if (apply('ground', ['mast', 'approach'].map(objective => ({ kind: 'capture', faction: BLUE, objective })))) {
          state.api.radio(TITLE, 'The approach is open for relief crews. Return to your capital ship and attest the convoy receipt.');
          handle.remove();
          capture = null;
        }
      },
    });
    capture = handle;
  }
  function update(dt) {
    if (flags !== state.flags) { unload(); elapsed = 0; flags = state.flags; }
    if (!def() || !ready()) return;
    syncBriefing();
    const front = theater();
    if (!active()) { clearForce(); armor.update(groundPoint, false); capture?.remove(); capture = null; return; }
    const battle = record();
    if (projection && projection !== front) clearForce();
    const p = state.player.pos;
    const anchor = projection === 'orbit' ? orbitPoint : groundPoint;
    const outer = projection === 'orbit' ? 3000 : 165;
    if (projection && p.distanceToSquared(anchor) > outer ** 2) clearForce();
    if (state.safe) return;
    const orbital = front === 'orbit' && battle.objectives.picket !== BLUE && state.mode === 'fly' && p.distanceToSquared(orbitPoint) < 1900 ** 2;
    const surface = front === 'ground' && battle.objectives.picket === BLUE && battle.objectives.mast !== BLUE && p.distanceToSquared(groundPoint) < 110 ** 2;
    if (!engaged && (orbital || surface)) {
      projection = front;
      engaged = true;
      if (orbital) spawnOrbit(battle); else spawnGround(battle);
    }
    const events = force.filter(row => !row.recorded && !row.actor.alive && !row.actor.removed)
      .map(({ faction, unit }) => ({ kind: 'loss', faction, unit, count: 1 }));
    if (projection === 'orbit' && engaged && battle.objectives.picket !== BLUE &&
        !force.some(row => row.faction === RED && row.actor.alive)) {
      events.push({ kind: 'capture', faction: BLUE, objective: 'picket' });
    }
    elapsed += dt;
    if (events.length || elapsed >= TURN_SECONDS) {
      if (apply(projection ?? (front === 'atmosphere' ? front : null), events)) {
        if (elapsed >= TURN_SECONDS) elapsed = 0;
        for (const row of force) if (!row.actor.alive) row.recorded = true;
      }
    }
    syncCapture(record());
  }
  function marker(front) {
    if (!active() && !canSettle(record())) return null;
    if (record().objectives.approach === BLUE) {
      const berth = state.api.place?.(CAPITAL_BERTH);
      return front === def().orbit && berth?.zone === front
        ? { pos: berth.mouth, zone: front, label: 'Rejoin your capital ship', kind: 'job' } : null;
    }
    if (front === SURFACE && projection === 'ground' && engaged &&
        !force.some(row => row.faction === RED && row.actor.alive) && !armor.positioned()) {
      const target = armor.marker();
      if (target) return { ...target, zone: SURFACE, kind: 'job' };
    }
    const point = record().objectives.picket === BLUE ? groundPoint : orbitPoint;
    const zone = point === groundPoint ? SURFACE : def().orbit;
    return zone === front ? { pos: point, zone, label: point === groundPoint ? 'Condenser Mast approach' : 'Waterline picket', kind: 'job' } : null;
  }
  return { update, unload, marker };
}

export const waterline = createWaterlineOperation();
