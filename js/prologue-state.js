// The optional format-2 flag is a checkpoint, not a chapter number or a world save.
export const PROLOGUE_TITLE = 'The Uncounted Run';
export const STAGES = Object.freeze(['briefing', 'flight', 'battle', 'chart', 'landing', 'walk', 'survey', 'defend', 'confront', 'duel', 'listen', 'debrief']);
const NEXT = Object.freeze({ briefing: ['launch', 'flight'], flight: ['gates', 'battle'], battle: ['raiders', 'chart'], chart: ['arrival', 'landing'], landing: ['landed', 'walk'], walk: ['atRelay', 'survey'], survey: ['readTally', 'defend'], defend: ['drones', 'confront'], confront: ['challenge', 'duel'], duel: ['overpowered', 'listen'], listen: ['transmit', 'debrief'], debrief: ['close', 'done'] });
// Optional historical exercises still own resumable checkpoints, without
// renumbering the original twelve scenes or touching ordinary campaign state.
export const SHIPBOARD_STAGES = Object.freeze(['bridgeOrders','bridgeManifest','bridgeLift','bridgeDispatch']);
export const SHIPBOARD_PRACTICE_STAGES = Object.freeze(['bridgeInventory','bridgeJournal','bridgeChart']);
export const NAVIGATION_STAGE = 'bridgeNavigation';
export const FLIGHT_PRACTICE_STAGES = Object.freeze(['flightPracticeView','flightPracticeManeuver','flightPracticeGates','flightPracticeSecondary']);
// A historical issue ledger, not an equipable pack or campaign inventory.
// Definitions are existing catalogue IDs; quantities never enter G or a save.
export const SHIPBOARD_FIELD_KIT = Object.freeze([
  {id:'work_coat',n:1}, {id:'work_boots',n:1}, {id:'medkit',n:2}, {id:'repair_kit',n:1},
].map(Object.freeze));
const PRACTICE_NEXT = Object.freeze({bridgeInventory:'bridgeJournal',bridgeJournal:'bridgeChart',bridgeChart:'bridgeLift'});
const PRACTICE_RECEIPT = Object.freeze({bridgeInventory:'inventory-filter',bridgeJournal:'journal-show-map',bridgeChart:'deck-lift-marker'});
export const isShipboardPractice = stage => SHIPBOARD_PRACTICE_STAGES.includes(stage);
export const isShipboardStage = stage => SHIPBOARD_STAGES.includes(stage) || stage === NAVIGATION_STAGE || isShipboardPractice(stage);
export const nextShipboardStage = stage => stage === NAVIGATION_STAGE ? 'bridgeLift' : isShipboardPractice(stage) ? PRACTICE_NEXT[stage] : SHIPBOARD_STAGES.includes(stage) ? SHIPBOARD_STAGES[SHIPBOARD_STAGES.indexOf(stage)+1] || 'flight' : null;
export const validShipboardReceipt = (stage,receipt) => isShipboardPractice(stage) && PRACTICE_RECEIPT[stage] === receipt;
export const RELIEF_STAGES = Object.freeze(['reliefCollect', 'reliefDeliver']);
export const FOOTWORK_STAGES = Object.freeze(['reliefDodge','reliefGuard']);
export const HUSH_STAGES = Object.freeze(['reliefPull','reliefPush']);
export const TRANSPORT_STAGE = 'reliefRover';
export const PROJECTILE_GUARD_STAGES = Object.freeze(['reliefBlockShot','reliefDeflectShot']);
export const validCheckpoint = value => STAGES.includes(value) || RELIEF_STAGES.includes(value) || FOOTWORK_STAGES.includes(value) || HUSH_STAGES.includes(value) || value === TRANSPORT_STAGE || PROJECTILE_GUARD_STAGES.includes(value) || FLIGHT_PRACTICE_STAGES.includes(value) || isShipboardStage(value);
// Scene code is required only when the saved stage places the player on Kharuun.
// The orbital chart and both films do not build its surface.
export const prologueRequiredZone = stage => ['landing', 'walk', 'survey', ...RELIEF_STAGES, ...FOOTWORK_STAGES, ...HUSH_STAGES, TRANSPORT_STAGE, ...PROJECTILE_GUARD_STAGES, 'defend', 'confront', 'duel', 'listen'].includes(stage) ? 'kharuun' : null;

// This is borrowed, checkpoint-derived memory equipment, never an inventory
// grant or a permanent Hush/blade flag. Real touchdown owns the walk stage.
export const memoryGroundStage = stage => ['walk','survey',...RELIEF_STAGES,...FOOTWORK_STAGES,...HUSH_STAGES,TRANSPORT_STAGE,...PROJECTILE_GUARD_STAGES,'defend','confront','duel'].includes(stage);
export const memoryKit = g => g.prologueActive === true && g.zone === 'kharuun' &&
  g.mode === 'foot' && memoryGroundStage(g.flags?.prologue);
export const hushAvailable = g => g.prologueActive ? memoryKit(g) : !!g.flags?.hush;
export const bladeAvailable = g => g.prologueActive ? memoryKit(g) : !!g.flags?.blade;

// A malformed or stale optional field must never hijack a real campaign save.
export function prologueCheckpoint(s) {
  return s?.v === 2 && s.story === 0 && (s.step ?? 0) === 0 &&
    (s.last == null || s.last === 'halden') && (s.lastZone == null || s.lastZone === 'city') &&
    !s.joined && !s.flags?.won && !s.job && validCheckpoint(s.flags?.prologue)
    ? s.flags.prologue : null;
}
export function advancePrologue(stage, event) {
  if (stage === 'briefing' && event === 'shipboard') return SHIPBOARD_STAGES[0];
  if (stage === 'bridgeManifest' && event === 'navigationMarker') return NAVIGATION_STAGE;
  if (stage === NAVIGATION_STAGE && event === 'navigationConfirmed') return 'bridgeLift';
  if (stage === 'bridgeManifest' && event === 'shipboardPractice') return SHIPBOARD_PRACTICE_STAGES[0];
  if (stage === 'bridgeDispatch' && event === 'practiceLaunch') return FLIGHT_PRACTICE_STAGES[0];
  if (stage === 'flightPracticeView' && event === 'viewsWitnessed') return 'flightPracticeManeuver';
  if (stage === 'flightPracticeManeuver' && event === 'maneuversWitnessed') return 'flightPracticeGates';
  if (stage === 'flightPracticeGates' && event === 'gates') return 'flightPracticeSecondary';
  if (stage === 'flightPracticeSecondary' && event === 'lockedSecondary') return 'battle';
  if (FLIGHT_PRACTICE_STAGES.includes(stage) && event === 'leaveFlightPractice') return stage === 'flightPracticeSecondary' ? 'battle' : 'flight';
  if (isShipboardStage(stage) && stage !== NAVIGATION_STAGE && !isShipboardPractice(stage) && event === 'shipboardComplete') return nextShipboardStage(stage);
  if (validShipboardReceipt(stage,event)) return nextShipboardStage(stage);
  if (stage === 'survey' && event === 'aid') return 'reliefCollect';
  if (stage === 'survey' && event === 'practiceFootwork') return FOOTWORK_STAGES[0];
  if (stage === 'survey' && event === 'practiceHush') return HUSH_STAGES[0];
  if (stage === 'survey' && event === 'practiceRover') return TRANSPORT_STAGE;
  if (stage === 'survey' && event === 'practiceProjectileGuard') return PROJECTILE_GUARD_STAGES[0];
  if (stage === 'reliefBlockShot' && event === 'shotBlocked') return 'reliefDeflectShot';
  if (stage === 'reliefDeflectShot' && event === 'shotDeflected') return 'defend';
  if (PROJECTILE_GUARD_STAGES.includes(stage) && event === 'leaveProjectilePractice') return 'defend';
  if (stage === TRANSPORT_STAGE && ['roverDelivered','roverUnavailable'].includes(event)) return 'defend';
  if (stage === 'reliefPull' && event === 'enemyPulled') return 'reliefPush';
  if (stage === 'reliefPush' && event === 'enemyPushed') return 'defend';
  if (stage === 'reliefDodge' && event === 'movedDuringDodge') return 'reliefGuard';
  if (stage === 'reliefGuard' && event === 'heldBladeGuard') return 'defend';
  if (stage === 'reliefCollect' && event === 'collectAid') return 'reliefDeliver';
  if (stage === 'reliefDeliver' && event === 'deliverAid') return 'defend';
  return Object.hasOwn(NEXT, stage) && NEXT[stage][0] === event ? NEXT[stage][1] : stage;
}
// A target disappearing during reload, travel or cleanup is not a victory.
export const defeated = targets => targets.length > 0 && targets.every(e => !e.alive && !e.removed && e.hull <= 0);
