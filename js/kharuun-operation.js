// A present-day dispatch built from the registered Kharuun orbit, terrain,
// capital berth, ship AI and infantry AI. No encounter state lives in a scene.
import { G, V3 } from './core.js';
import { activeCapital, CAPITAL_BERTH } from './capital-state.js';
import { height, KPOS, KR, SITES } from './khland.js';
import { holdsVictoryObjectives, militaryOperation, operationsAtCommander, registerMilitaryOperation, startMilitaryOperation, MILITARY_ORDERS } from './military-operations.js';
import { advanceMilitaryOperation } from './military-strategy.js';
import { ui } from './ui.js';
import { addXp, stand } from './rpg.js';
import { note } from './journal.js';
import { createWaterlineArmor } from './waterline-armor.js';
import { BLOCKADE_CARRIER, frigatePosition, mountWaterlineFrigate, blockadeChartPoint } from './waterline-frigate.js';

import { WATERLINE_OPERATION, WATERLINE_LINE, WATERLINE_FLEET_ACTION, waterlineFleetPending } from './waterline-fleet.js';

export const DISPATCH = WATERLINE_OPERATION;
const SURFACE = 'kharuun', BLUE = 'kindling', RED = 'dominion';
const TITLE = 'Hold the Waterline';
const COMMANDER = { npc: 'hadda', site: 'ashwater', name: 'Warden Hadda Roun' };
export const WATERLINE_COMMANDER = COMMANDER.name;
export const waterlineCommanderPosition = () => V3(SITES.warden.x, height(SITES.warden.x, SITES.warden.z), SITES.warden.z);
// Registered berth points share the immutable deck/collision origin. Project
// the mouth into the current orbital pose without mutating the berth.
function orbitalBerthMouth(berth) {
  const cap = berth?.cap, mouth = berth?.mouth;
  if (!mouth || !cap?.at || !cap.group?.quaternion) return mouth;
  return mouth.clone().sub(cap.pos).applyQuaternion(cap.group.quaternion).add(cap.at);
}
const PATHWAYS = ['pilot', 'flagship', 'ground'];
const strength = { capital: 30, escort: 50, fighter: 300, infantry: 1000, armor: 100 };
const orbitPoint = V3(KPOS.x + 1860, KPOS.y + 240, KPOS.z + KR + 2320);
export const waterlineAirPoint = V3(SITES.mast.x + 160, 340, SITES.mast.z + 190);
const groundAt = (x, z) => V3(x, height(x, z), z);
const groundPoint = groundAt(SITES.mast.x + 28, SITES.mast.z + 25);
const groundRadio = groundAt(groundPoint.x + 48, groundPoint.z - 11);
const RELIEF_GUNSHIP = 'mast-gunship';
const LOCAL_SLOTS = {
  picket: ['picket-leader', 'picket-one', 'picket-two', 'escort-one', 'escort-two', 'relief-cutter', 'inspection-cutter'],
  'air-lane': ['interceptor', 'gunship'],
  mast: ['trooper', 'officer', 'marksman', 'baton', 'relief-infantry', RELIEF_GUNSHIP],
};
const FRONT_OBJECTIVE = { orbit: 'picket', atmosphere: 'air-lane', ground: 'mast' };
const RELIEF_SCREEN = [
  { model: 'sentinel', name: 'Relief cutter Open Well', friendly: true, offset: [-780, 45, 510], slot: 'relief-cutter' },
  { model: 'sentinel', name: 'Inspection cutter Quota', friendly: false, offset: [920, 45, 360], slot: 'inspection-cutter' },
];
const LABELS = {
  engage: ['Engage nearby opposition', 'Use local targets of opportunity.'],
  priority: ['Prioritize the picket leader', 'The screen concentrates fire on the command fighter.'],
  escort: ['Escort the relief crew', 'The squad regroups around you when clear of enemies.'],
  defend: ['Defend the relief position', 'Cover the emplacement and engage enemies approaching it.'],
  regroup: ['Regroup on your position', 'Return to you using the same local ground routes as the escort.'],
  hold: ['Hold fire', 'The formation holds without opening fire.'],
};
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
const PARTIAL = {
  label: 'File the partial relief report',
  detail: 'Record the relief delivered and leave the unfinished territorial claim open.',
  result: 'The crews broke the Dominion line and returned with a partial delivery. Ashwater has the report and will keep an independent watch on the remaining territory.',
  faction: 'kindling', credits: 0, xp: 40, standing: 1,
};
const termFor = id => id === 'partial' ? PARTIAL : TERMS[id];
function awardSettlement(term) {
  G.credits += term.credits ?? REWARD;
  addXp(term.xp ?? 120, TITLE);
  stand(term.faction, term.standing ?? 3);
  note(term.result);
}

export function registerWaterlineOperation() {
  return militaryOperation(DISPATCH) ?? registerMilitaryOperation({
    id: DISPATCH, surface: SURFACE,
    commander: COMMANDER, victoryObjectives: ['picket', 'mast', 'approach'],
    settlements: [...Object.keys(TERMS), 'partial'], pathways: PATHWAYS,
    sides: [BLUE, RED].map(faction => ({ faction, forces: strength })),
    objectives: [
      { id: 'tender', theater: 'orbit', effect: 'carrier', owner: BLUE },
      { id: BLOCKADE_CARRIER, theater: 'orbit', effect: 'carrier', owner: RED },
      { id: WATERLINE_LINE, theater: 'orbit', effect: 'fleet-line' },
      { id: 'picket', theater: 'orbit', effect: 'picket', owner: RED, slots: LOCAL_SLOTS['picket'] },
      { id: 'air-lane', theater: 'atmosphere', effect: 'air-cover', owner: RED, slots: LOCAL_SLOTS['air-lane'] },
      { id: 'mast', theater: 'ground', effect: 'defense', owner: RED, slots: LOCAL_SLOTS['mast'], support: [RELIEF_GUNSHIP] },
      { id: 'approach', theater: 'ground', effect: 'landing' },
    ],
  });
}

export function createWaterlineOperation({
  state = G, choose = ui.choose, award = awardSettlement, armor = createWaterlineArmor(),
  mountFrigate = mountWaterlineFrigate, journalNote = note,
} = {}) {
  let force = [], briefing = null, capture = null, orders = null, flags = null, elapsed = 0;
  let projection = null, engaged = false, frigate = null, screen = null;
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
      ? partial(battle) ? 'The Dominion line is breaking up. Report the relief delivered so far to Hadda.'
        : 'The blockade has broken. The convoy can sail.'
      : battle.winner === RED ? 'The blockade holds. Pull back and keep your ship intact.'
        : 'Both lines have broken. The convoy is standing down.');
    if (events.length || battle.ended) state.api.save();
    return true;
  }
  function clearForce() {
    for(const row of force)row.releaseRender?.();
    if (force.length) state.api.removeEnts(force.filter(row => row.unit !== 'escort').map(row => row.actor));
    screen?.dispose();
    screen = null;
    force = [];
    projection = null;
    engaged = false;
  }
  function unload() {
    // A lazy zone can unmount between the killing blow and the next update. Never write an old projection into a replacement save.
    if (flags === state.flags && projection && active()) discardProjection(); else clearForce();
    armor.dispose();
    frigate?.dispose();
    frigate = null;
    briefing?.remove();
    capture?.remove();
    orders?.remove();
    briefing = capture = orders = null;
  }
  const groundReady = battle => battle.objectives.picket === BLUE || battle.pathway === 'ground' && battle.objectives.tender === BLUE;
  const victory = battle => holdsVictoryObjectives(def(), battle, BLUE);
  const partial = battle => battle?.ended && battle.winner === BLUE && !victory(battle);
  const canSettle = battle => battle && !battle.settlement &&
    (!battle.ended || battle.winner === BLUE) && (victory(battle) || partial(battle));
  const atBoard = handle => briefing === handle && ready() && allowed() &&
    state.mode === 'foot' && state.zone === def()?.orbit &&
    state.api.dockedAt() === CAPITAL_BERTH && state.player.pos.distanceTo(handle.pos) <= 2.2;

  function report(valid, battle, commander = false) {
    const origin = state.flags;
    const reduced = partial(battle);
    const terms = reduced ? [['partial', PARTIAL]] : Object.entries(TERMS);
    choose({ name: commander ? WATERLINE_COMMANDER : TITLE, sub: reduced ? 'Partial delivery' : 'Convoy receipt',
      text: reduced ? 'The Dominion line broke before the relief crews could occupy all the territory. The water stewards can record what reached them.'
        : 'The convoy has reached shelter. The delivery must be attested before the water stewards can release it.',
      opts: terms.map(([id, term]) => ({ t: term.label, note: term.detail, f: () => {
        if (state.flags !== origin || !valid() || battle !== record() || !canSettle(battle)) return;
        write({ ...battle, winner: BLUE, ended: true, settlement: id });
        award(term);
        state.api.save();
        state.api.radio(TITLE, term.result);
      } })).concat({ t: 'Review the receipt later' }),
    });
  }
  function enlist(pathway, commitFlagship = false) {
    if (record() || !def()) return false;
    const next = startMilitaryOperation(DISPATCH);
    if (commitFlagship) next.objectives[WATERLINE_LINE] = RED;
    write({ ...next, pathway });
    journalNote('Accepted Hold the Waterline. Warden Hadda Roun coordinates the relief passage from the Ashwater well.');
    state.api.save();
    return true;
  }

  function commanderOptions(mounted) {
    if (!allowed() || !operationsAtCommander(SURFACE, COMMANDER.npc).includes(def())) return [];
    const origin = state.flags;
    const valid = () => mounted() && state.flags === origin && ready() && state.zone === SURFACE &&
      state.mode === 'foot' && state.player.pos.distanceTo(waterlineCommanderPosition()) <= 4.2;
    return [{ t: record() ? 'Discuss Hold the Waterline' : 'Ask about the water convoy', f: () => {
      if (!valid()) return;
      const battle = record();
      if (canSettle(battle)) return report(valid, battle, true);
      if (battle?.settlement || battle?.ended) {
        const detail = battle.settlement ? termFor(battle.settlement).result : battle.winner === RED
          ? 'The Dominion still holds the blockade. We have withdrawn the relief crews. No household will be named in their account.'
          : 'The convoy has stood down. We will count what is left before we ask another crew to sail.';
        return choose({ name: WATERLINE_COMMANDER, sub: TITLE, text: detail });
      }
      if (battle) {
        const groundAvailable = battle.objectives.picket === BLUE && battle.objectives.mast !== BLUE;
        return choose({ name: WATERLINE_COMMANDER, sub: TITLE, text: objective().text, opts: [
          ...(groundAvailable && battle.pathway !== 'ground' ? [{ t: 'Join the relief crew on the ground', f: () => {
            const latest = record();
            if (!valid() || !active() || latest.objectives.picket !== BLUE || latest.objectives.mast === BLUE) return;
            write({ ...latest, pathway: 'ground' });
            state.api.save();
            state.api.radio(WATERLINE_COMMANDER, 'Take the east road from Ashwater and follow the Mast spur. The relief crew will meet you there.');
          } }] : []),
          { t: 'Withdraw the relief crews', f: () => confirmRetreat('ground', valid) },
          { t: 'I will return later' },
        ] });
      }
      const sign = pathway => () => {
        if (!valid() || (pathway === 'flagship' && !activeCapital(state)) || !enlist(pathway, pathway === 'flagship')) return;
        state.api.radio(WATERLINE_COMMANDER, objective().text);
      };
      choose({ name: WATERLINE_COMMANDER, sub: TITLE,
        text: [
          'We reopened this cistern. Now the Dominion wants to seize the convoy that keeps it filled. If they close the sky, the Mast and every household on this feed will be at their mercy.',
          'The relief crews can use the east road while the tender holds. You can escort the convoy in your own spacecraft. A captain with a flagship can bring their own fleet.',
        ],
        opts: [
          { t: 'Accept as an independent pilot', note: 'Use your current spacecraft from Ashwater’s landing pad.', f: sign('pilot') },
          ...(activeCapital(state) ? [{ t: 'Accept as flagship commander', note: 'Bring your flagship to Kharuun orbit.', f: sign('flagship') }] : []),
          { t: 'Accept with the ground relief crew', note: 'Use the east road while the tender keeps the route supplied.', f: sign('ground') },
          { t: 'Ask me again later' },
          { t: 'Decline the dispatch' },
        ],
      });
    } }];
  }

  function objective() {
    const battle = record();
    if ((!active() && !canSettle(battle)) || !battle) return null;
    let text;
    if (canSettle(battle)) text = partial(battle) ? 'Report the partial delivery to Warden Hadda Roun at the Ashwater well.'
      : battle.pathway === 'pilot' || battle.pathway === 'ground'
        ? 'Return to Warden Hadda Roun at the Ashwater well and attest the convoy receipt.'
        : 'File the convoy receipt aboard your capital ship or with Hadda at the Ashwater well.';
    else if (waterlineFleetPending(battle)) {
      const fleet = state.armada?.objective();
      text = state.zone !== def().orbit ? 'Bring your flagship to Kharuun orbit and read the Waterline dispatch on the bridge.'
        : fleet && !fleet.done ? fleet.text + '. Break the blockade with your flagship.'
          : 'Read the Waterline dispatch on your bridge and order your flagship to break the blockade.';
    } else if (battle.pathway === 'ground' && state.zone === SURFACE && groundReady(battle) && battle.objectives.mast !== BLUE)
      text = 'Follow the Mast spur from Ashwater. Clear the defenders and deliver the relief Titan.';
    else if (battle.objectives.picket !== BLUE) text = state.zone === SURFACE
      ? battle.pathway === 'flagship' ? 'Launch from Ashwater. Bring your flagship to Kharuun orbit and report to the bridge.'
        : 'Board your spacecraft at Ashwater, climb to orbit and clear the Waterline picket.'
      : 'Fly to the Waterline picket on the orbital chart and clear the interception force.';
    else if (state.zone === SURFACE)
      text = state.mode === 'fly' || state.mode === 'auto'
        ? 'Approach Condenser Mast. Clear the air corridor for reinforcements, then land on clear terrain.'
        : 'Clear Condenser Mast’s defenders, drive the relief Titan to the marked area and secure the approach.';
    else text = 'Descend to Kharuun, clear the air corridor and land near Condenser Mast.';
    return { id: DISPATCH, cls: 'side', title: TITLE, text, giver: def().commander.npc, giverName: def().commander.name, turnIn: canSettle(battle) };
  }
  function syncFormation(battle) {
    if (!projection) return;
    const front = projection === 'atmosphere' ? 'orbit' : projection;
    const order = battle.orders?.[front] ?? 'engage';
    screen?.holdFire(order === 'hold');
    const leader = force.find(row => row.actor.waterlineLeader && row.actor.alive)?.actor;
    for (const { actor, faction } of force) {
      if (faction !== BLUE || !actor.alive) continue;
      if (front === 'orbit') {
        actor.passive = order === 'hold';
        actor.target = order === 'priority' ? leader ?? null : null;
        if (actor.ai) {
          actor.ai.t = 0;
          if (actor.passive) actor.ai.tgt = null;
        }
      } else {
        actor.escort = order === 'escort' || order === 'regroup';
        actor.fieldOrder = order;
        actor.calm = order === 'hold' ? Infinity : 0;
        if (actor.ai && actor.choose) {
          actor.ai.t = 0;
          if (order === 'hold') actor.ai.tgt = null;
        }
      }
    }
  }
  function confirmRetreat(front, valid) {
    if (!active() || !valid()) return;
    const origin = state.flags, battle = record();
    choose({ name: TITLE, sub: 'Withdrawal', text: 'Call off the convoy and withdraw the relief crews. The Dominion will hold the Waterline.',
      opts: [
        { t: 'Order the withdrawal', f: () => {
          if (state.flags === origin && record() === battle && valid()) apply(front, [{ kind: 'retreat', faction: BLUE }]);
        } },
        { t: 'Keep the operation going' },
      ],
    });
  }
  function tacticalStatus(front, valid) {
    const battle = record(), flagsAtMenu = state.flags;
    const names = { kindling: 'Kindling', dominion: 'Dominion' };
    const forces = Object.entries(battle.strength).map(([faction, v]) =>
      `${names[faction]}: ${v.capital} capital ships, ${v.escort} escorts, ${v.fighter} fighters, ${v.infantry} infantry, ${v.armor} armor. Morale ${battle.morale[faction]}%.`);
    const ownership = def().objectives.map(point =>
      `${point.id.replaceAll('-', ' ')}: ${names[battle.objectives[point.id]] ?? 'unheld'}`).join(' · ');
    const current = battle.orders?.[front] ?? 'engage';
    const canRequest = front === 'ground' && supportAvailable(battle) && !battle.support?.mast;
    const airStatus = front === 'ground' ? battle.casualties?.mast?.includes(RELIEF_GUNSHIP) ? 'Relief gunship lost.'
      : !supportAvailable(battle) ? 'Air support waits for a friendly air corridor and a supplied tender.'
        : battle.support?.mast ? 'Relief gunship assigned.' : 'Relief gunship available.' : null;
    const support = { t: 'Request the relief gunship', note: 'Air corridor and tender required', f: () => {
      const latest = record();
      if (state.flags !== flagsAtMenu || !active() || !valid() || !supportAvailable(latest) || latest.support?.mast) return;
      write({ ...latest, support: { ...latest.support, mast: RELIEF_GUNSHIP } });
      state.api.save();
      state.api.radio(TITLE, 'Relief gunship called in. Use squad orders to hold fire if you need the approach clear.');
    } };
    const canCommit = front === 'orbit' && battle.pathway === 'flagship' && battle.objectives.picket !== BLUE &&
      battle.objectives[WATERLINE_LINE] == null && state.armada;
    const commit = { t: 'Commit the flagship against the blockade', f: () => {
      if (state.flags !== flagsAtMenu || !valid() || battle !== record()) return;
      write({ ...battle, objectives: { ...battle.objectives, [WATERLINE_LINE]: RED } });
      const start = state.armada.begin(WATERLINE_FLEET_ACTION);
      state.api.save();
      state.api.radio(TITLE, start.ok ? 'Take the helm. Plot Break the blockade and engage with your guns.' : start.why);
    } };
    choose({ name: TITLE, sub: front === 'orbit' ? 'Fleet orders' : 'Ground squad orders',
      text: [...forces, ownership, ...(airStatus ? [airStatus] : [])],
      opts: MILITARY_ORDERS[front].map(id => ({
        t: LABELS[id][0], note: LABELS[id][1],
        off: id === current,
        f: () => {
          if (state.flags !== flagsAtMenu || !active() || !valid()) return;
          const latest = record();
          write({ ...latest, orders: { ...latest.orders, [front]: id } });
          syncFormation(record());
          state.api.save();
          state.api.radio(TITLE, LABELS[id][0] + '.');
        },
      })).concat(canCommit ? [commit] : [], canRequest ? [support] : [], [
        { t: 'Withdraw the relief crews', f: () => confirmRetreat(front, valid) },
        { t: 'Close orders' },
      ]),
    });
  }
  const pilotOrders = () => ready() && active() && record().pathway === 'pilot' &&
    state.mode === 'fly' && state.zone === def()?.orbit && record().objectives.picket !== BLUE;
  function openPilotOrders() {
    if (!pilotOrders()) return false;
    tacticalStatus('orbit', pilotOrders);
    return true;
  }
  function syncGroundOrders() {
    if (!active() || theater() !== 'ground' || !groundReady(record()) || record().objectives.mast === BLUE) {
      orders?.remove();
      orders = null;
      return;
    }
    if (orders) return;
    const handle = state.api.interact({ zone: SURFACE, footOnly: true, pos: groundRadio, r: 3.8,
      label: 'Issue Waterline ground orders', f: () => {
        const valid = () => orders === handle && ready() && state.mode === 'foot' &&
          state.zone === SURFACE && state.player.pos.distanceTo(groundRadio) < 4.2;
        if (valid() && active()) tacticalStatus('ground', valid);
      },
    });
    orders = handle;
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
          if (!enlist('flagship')) return;
          state.api.radio(TITLE, 'A Dominion patrol wants to impound the free-water convoy. Break their orbital picket, then bring the Condenser Mast approach under protection.');
        } else if (canSettle(current)) {
          report(() => atBoard(handle), current);
        } else if (current.settlement) {
          state.api.radio(TITLE, termFor(current.settlement).result);
        } else if (current.ended) {
          state.api.radio(TITLE, current.winner === BLUE ? 'The convoy is clear.' : 'The convoy has stood down.');
        } else if (waterlineFleetPending(current)) {
          const armada = state.armada;
          if (armada?.action?.id === WATERLINE_FLEET_ACTION) {
            state.api.radio(TITLE, 'Your flagship is committed. Take the helm to direct the battle.');
            return;
          }
          const start = armada?.begin(WATERLINE_FLEET_ACTION);
          state.api.radio(TITLE, start?.ok ? 'Take the helm. Plot Break the blockade and engage with your guns.' : start?.why ?? 'The fleet watch is standing by.');
        } else {
          tacticalStatus('orbit', () => atBoard(handle));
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
  function add(actor, faction, unit, slot, compactGround = null) {
    if (!actor) return;
    actor.mission = true;
    if (faction === RED) actor.angry = true;
    const releaseRender=projection==='ground' && unit==='infantry' ? compactGround?.(actor.group) : null;
    force.push({ actor, faction, unit, slot, recorded: false, releaseRender });
  }
  const surviving = (battle, objective, slots, count) => slots
    .filter(slot => !battle.casualties?.[objective]?.includes(slot)).slice(0, count);
  function spawnAirGroup(battle, objective, faction, rows, at) {
    const slots = surviving(battle, objective, rows.map(row => row.slot), battle.strength[faction].fighter);
    for (const { slot, ship, ...options } of rows) if (slots.includes(slot)) {
      const [actor] = state.api.spawnShips(ship, faction, 1, at, options);
      if (actor && options.name && faction === RED) actor.waterlineLeader = true;
      add(actor, faction, 'fighter', slot);
    }
  }
  function syncScreen(battle) {
    if (!screen && battle.pathway === 'pilot' && state.armada) {
      const nearby = RELIEF_SCREEN.filter(ship => surviving(battle, 'picket', [ship.slot],
        battle.strength[ship.friendly ? BLUE : RED].escort).length);
      if (nearby.length) {
        screen = state.armada.projectScreen(DISPATCH, orbitPoint, nearby);
        for (const { vessel, slot } of screen?.roster || []) add(vessel, vessel.faction === 'player' ? BLUE : RED, 'escort', slot);
      }
    }
  }
  function spawnOrbit(battle) {
    spawnAirGroup(battle, 'picket', RED, [
      { slot: 'picket-leader', ship: 'halberd', spread: 0, skill: .4, name: 'Waterline picket leader' },
      ...['picket-one', 'picket-two'].slice(0, battle.objectives.mast === BLUE ? 1 : 2).map(slot => ({ slot, ship: 'lancet', spread: 85, skill: .35 })),
    ], orbitPoint);
    spawnAirGroup(battle, 'picket', BLUE, ['escort-one', 'escort-two']
      .map(slot => ({ slot, ship: 'finch', spread: 75, skill: .36 })), orbitPoint.clone().add(V3(-240, 50, 140)));
  }
  function spawnAtmosphere(battle) {
    spawnAirGroup(battle, 'air-lane', RED, [{ slot: 'interceptor', ship: 'lancet', spread: 0, skill: .3,
      name: 'Waterline descent interceptor' }], waterlineAirPoint);
    spawnAirGroup(battle, 'air-lane', BLUE, [{ slot: 'gunship', ship: 'mule', spread: 0, skill: .33,
      name: 'Waterline relief gunship' }], waterlineAirPoint.clone().add(V3(-132, -35, 105)));
  }
  function spawnGround(battle, compactGround) {
    const positions = [[-9, 12], [8, 13], [9, -8], [-7, -11]].map(([x, z]) => groundAt(groundPoint.x + x, groundPoint.z + z));
    const hostiles = surviving(battle, 'mast', LOCAL_SLOTS.mast.slice(0, 4), battle.strength[RED].infantry);
    for (const slot of hostiles) {
      const [actor] = state.api.spawnTroops(slot, RED, [positions[LOCAL_SLOTS.mast.indexOf(slot)]], { alert: true });
      add(actor, RED, 'infantry', slot, compactGround);
    }
    if (surviving(battle, 'mast', ['relief-infantry'], battle.strength[BLUE].infantry).length) {
      const [actor] = state.api.spawnTroops('rebel', BLUE, [groundAt(groundPoint.x + 28, groundPoint.z + 10)]);
      add(actor, BLUE, 'infantry', 'relief-infantry', compactGround);
    }
  }
  const supportAvailable = battle => battle.objectives.picket === BLUE && battle.objectives['air-lane'] === BLUE &&
    battle.objectives.tender === BLUE && battle.strength[BLUE].fighter > 0 &&
    !battle.casualties?.mast?.includes(RELIEF_GUNSHIP);
  function syncAirSupport(battle) {
    const row = force.find(row => row.slot === RELIEF_GUNSHIP);
    const needed = projection === 'ground' && battle.support?.mast === RELIEF_GUNSHIP && supportAvailable(battle) &&
      force.some(row => row.faction === RED && row.actor.alive);
    if (row) {
      if (!needed && row.actor.alive) {
        state.api.removeEnts([row.actor]);
        force = force.filter(other => other !== row);
      }
      return;
    }
    if (!needed) return;
    const point = groundPoint.clone().add(V3(160, 185, -105));
    const [actor] = state.api.spawnShips('mule', BLUE, 1, point, {
      spread: 0, name: 'Ashwater relief gunship', skill: .36,
    });
    if (!actor) return;
    actor.choose = () => record()?.orders?.ground === 'hold' ? null : force.find(row =>
      row.faction === RED && row.actor.alive && row.actor.pos.distanceToSquared(groundPoint) < 150 ** 2)?.actor ?? null;
    add(actor, BLUE, 'fighter', RELIEF_GUNSHIP);
  }
  const lost = row => !row.actor.alive || row.unit === 'escort' && row.actor.struck;
  const losses = () => force.filter(row => !row.recorded && lost(row) && !row.actor.removed);
  const lossEvent = ({ faction, unit, slot }) => ({
    kind: 'loss', faction, unit, count: 1, slot, objective: FRONT_OBJECTIVE[projection],
  });
  function patrolCapture(battle) {
    const objective = FRONT_OBJECTIVE[projection];
    if (!engaged || (objective !== 'picket' && objective !== 'air-lane') ||
        battle.objectives[objective] === BLUE ||
        force.some(row => row.unit === 'fighter' && row.faction === RED && (row.actor.alive || row.actor.removed))) return null;
    return { kind: 'capture', faction: BLUE, objective };
  }
  function discardProjection() {
    const dead = losses();
    const events = dead.map(lossEvent);
    // Landing or unloading may run before the next combat tick. Save the
    // cleared patrol with its final real casualty before discarding its actors.
    if (dead.some(row => row.unit === 'fighter' && row.faction === RED)) {
      const capture = patrolCapture(record());
      if (capture) events.push(capture);
    }
    if (events.length) apply(projection, events);
    clearForce();
  }
  function syncCapture(battle) {
    const groundCleared = !battle.ended && theater() === 'ground' && groundReady(battle) &&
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
          state.api.radio(TITLE, 'The approach is open for relief crews. ' + (objective()?.text || 'Consult Warden Hadda Roun for the result.'));
          handle.remove();
          capture = null;
        }
      },
    });
    capture = handle;
  }
  function syncFrigate() {
    const battle = record(), p = state.player.pos;
    const eligible = state.zone === def()?.orbit && active() && !waterlineFleetPending(battle) && battle.objectives[BLOCKADE_CARRIER] === RED;
    if (frigate && (!eligible || p.distanceToSquared(frigatePosition) > 3100 ** 2)) {
      frigate.dispose();
      frigate = null;
    }
    if (!eligible || frigate || state.mode !== 'fly' || p.distanceToSquared(frigatePosition) > 2300 ** 2) return;
    const ownerFlags = state.flags;
    frigate = mountFrigate({
      health: battle.stations?.[BLOCKADE_CARRIER],
      change({ destroyed, part, health }) {
        if (ownerFlags !== state.flags || !active() || state.zone !== def().orbit ||
            record().objectives[BLOCKADE_CARRIER] !== RED) return;
        const latest = record();
        write({ ...latest, stations: { ...latest.stations, [BLOCKADE_CARRIER]: health } });
        if (destroyed) apply('orbit', [{ kind: 'carrier-loss', faction: RED, objective: BLOCKADE_CARRIER }]);
        else if (health[part] === 0) state.api.save();
      },
    });
  }
  function syncSlot() {
    if (flags !== state.flags) { unload(); elapsed = 0; flags = state.flags; }
  }
  function tickFlagship(dt) {
    syncSlot();
    if (!ready() || !waterlineFleetPending(record()) || state.armada?.action?.phase !== 'fight') return;
    elapsed += dt;
    if (elapsed >= TURN_SECONDS && apply('orbit', [])) elapsed = 0;
  }
  function update(dt, compactGround) {
    syncSlot();
    // Combat retains animated fallen figures for its normal recovery window.
    // Once a rig has actually detached, release only the projection-owned
    // batch; the combat actor/casualty record remains available to this code.
    for(const row of force)if(row.releaseRender&&!row.actor.group.parent){row.releaseRender();row.releaseRender=null;}
    if (!def() || !ready()) return;
    syncBriefing();
    syncGroundOrders();
    syncFrigate();
    const front = theater();
    if (!active()) { clearForce(); armor.update(groundPoint, false); capture?.remove(); capture = null; return; }
    if (projection && projection !== front) discardProjection();
    const p = state.player.pos;
    const anchor = projection === 'orbit' ? orbitPoint : projection === 'atmosphere' ? waterlineAirPoint : groundPoint;
    const outer = projection === 'orbit' ? 3000 : projection === 'atmosphere' ? 860 : 165;
    if (projection && p.distanceToSquared(anchor) > outer ** 2) discardProjection();
    if (state.safe || !active()) return;
    const battle = record();
    const orbital = front === 'orbit' && !waterlineFleetPending(battle) && battle.objectives.picket !== BLUE && state.mode === 'fly' && p.distanceToSquared(orbitPoint) < 1900 ** 2;
    const surface = front === 'ground' && groundReady(battle) && battle.objectives.mast !== BLUE && p.distanceToSquared(groundPoint) < 110 ** 2;
    const air = front === 'atmosphere' && state.mode === 'fly' && battle.objectives.picket === BLUE &&
      battle.objectives['air-lane'] !== BLUE && battle.objectives.mast !== BLUE &&
      p.y - height(p.x, p.z) > 130 && p.distanceToSquared(waterlineAirPoint) < 600 ** 2;
    if (!engaged && (orbital || surface || air)) {
      projection = front;
      engaged = true;
      if (orbital) spawnOrbit(battle);
      else if (air) spawnAtmosphere(battle);
      else spawnGround(battle, compactGround);
      syncFormation(battle);
    }
    // A same-orbit fleet reset (e.g. a replacement save or a berth change) may dispose the screen first.
    // Preserve pending casualties before rebuilding only its surviving ships.
    if (screen && !screen.active) {
      const dead = losses().filter(row => row.unit === 'escort');
      if (dead.length) apply(projection, dead.map(lossEvent));
      force = force.filter(row => row.unit !== 'escort');
      screen = null;
    }
    if (projection === 'orbit' && engaged && active() && record().objectives.picket !== BLUE) {
      syncScreen(record());
      screen?.holdFire(record().orders?.orbit === 'hold');
    }
    if (active()) syncAirSupport(record());
    const events = losses().map(lossEvent);
    const patrol = projection === 'orbit' ? 'picket' : projection === 'atmosphere' ? 'air-lane' : null;
    const captured = patrolCapture(battle);
    if (captured) events.push(captured);
    elapsed += dt;
    if (events.length || elapsed >= TURN_SECONDS) {
      if (apply(projection ?? (front === 'atmosphere' || front === 'orbit' && state.armada?.action?.phase === 'fight' ? front : null), events)) {
        if (elapsed >= TURN_SECONDS) elapsed = 0;
        for (const row of force) if (lost(row)) row.recorded = true;
        if (patrol === 'picket' && screen && record().objectives.picket === BLUE) {
          screen.dispose();
          screen = null;
          force = force.filter(row => row.unit !== 'escort');
        }
      }
    }
    syncCapture(record());
  }
  function marker(front) {
    if (!active() && !canSettle(record())) return null;
    if (canSettle(record())) {
      if (front === SURFACE) return { pos: waterlineCommanderPosition(), zone: SURFACE, label: WATERLINE_COMMANDER, kind: 'job' };
      const berth = state.api.place?.(CAPITAL_BERTH);
      if (front !== def().orbit) return null;
      if (record().pathway !== 'pilot' && record().pathway !== 'ground' && berth?.zone === front)
        return { pos: orbitalBerthMouth(berth), zone: front, label: 'Rejoin your capital ship', kind: 'job' };
      const tender = state.api.place?.('dry-measure');
      return tender?.zone === front ? { pos: tender.mouth, zone: front, label: 'Dry Measure recovery berth', kind: 'job' } : null;
    }
    if (front === SURFACE && projection === 'ground' && engaged &&
        !force.some(row => row.faction === RED && row.actor.alive) && !armor.positioned()) {
      const target = armor.marker();
      if (target) return { ...target, zone: SURFACE, kind: 'job' };
    }
    if (front === SURFACE && record().pathway === 'ground' && groundReady(record()) && record().objectives.mast !== BLUE)
      return { pos: groundPoint, zone: SURFACE, label: 'Condenser Mast approach', kind: 'job' };
    if (front === SURFACE && record().objectives.picket !== BLUE) {
      const pad = state.api.place?.('ashwater')?.pads?.[0];
      if (pad) return { pos: pad, zone: front, label: 'Ashwater launch pad', kind: 'job' };
    }
    if (waterlineFleetPending(record()) && front === def().orbit) {
      const berth = state.api.place?.(CAPITAL_BERTH);
      const armada = state.armada;
      const course = armada?.action?.id === WATERLINE_FLEET_ACTION && armada.actionLocation(WATERLINE_FLEET_ACTION);
      const pos = course || orbitalBerthMouth(berth);
      return pos ? { pos, zone: front, label: course ? 'Break the blockade' : 'Flagship Waterline briefing', kind: 'job' } : null;
    }
    const point = record().objectives.picket === BLUE ? groundPoint : orbitPoint;
    const zone = point === groundPoint ? SURFACE : def().orbit;
    return zone === front ? { pos: point, zone, label: point === groundPoint ? 'Condenser Mast approach' : 'Waterline picket', kind: 'job' } : null;
  }
  const capitalContact = () => active() && !waterlineFleetPending(record()) && record().objectives[BLOCKADE_CARRIER] === RED
    ? blockadeChartPoint() : null;
  const airContact = () => {
    if (!active() || record().objectives.picket !== BLUE || record().objectives['air-lane'] === BLUE ||
        record().objectives.mast === BLUE) return null;
    const p = waterlineAirPoint.clone();
    return { id: 'waterline-air-lane', name: 'Waterline air corridor', x: p.x, y: p.y, z: p.z, p,
      layer: 'surface', kind: 'place', noTaxi: true, blurb: 'Clear the interceptor to open an air route for ground reinforcements.' };
  };
  return { update, tickFlagship, unload, marker, objective, commanderOptions, pilotOrders, openPilotOrders, capitalContact, airContact };
}

export const waterline = createWaterlineOperation();
