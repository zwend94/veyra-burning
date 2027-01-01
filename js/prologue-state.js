// The optional format-2 flag is a checkpoint, not a chapter number or a world save.
export const PROLOGUE_TITLE = 'The Uncounted Run';
export const STAGES = Object.freeze(['briefing', 'flight', 'battle', 'chart', 'landing', 'walk', 'survey', 'defend', 'confront', 'duel', 'listen', 'debrief']);
const NEXT = Object.freeze({ briefing: ['launch', 'flight'], flight: ['gates', 'battle'], battle: ['raiders', 'chart'], chart: ['arrival', 'landing'], landing: ['landed', 'walk'], walk: ['atRelay', 'survey'], survey: ['readTally', 'defend'], defend: ['drones', 'confront'], confront: ['challenge', 'duel'], duel: ['overpowered', 'listen'], listen: ['transmit', 'debrief'], debrief: ['close', 'done'] });
// Optional historical exercises still own resumable checkpoints, without
// renumbering the original twelve scenes or touching ordinary campaign state.
export const SHIPBOARD_STAGES = Object.freeze(['bridgeOrders','bridgeManifest','bridgeLift','bridgeDispatch']);
export const isShipboardStage = stage => SHIPBOARD_STAGES.includes(stage);
export const nextShipboardStage = stage => isShipboardStage(stage) ? SHIPBOARD_STAGES[SHIPBOARD_STAGES.indexOf(stage)+1] || 'flight' : null;
export const RELIEF_STAGES = Object.freeze(['reliefCollect', 'reliefDeliver']);
export const validCheckpoint = value => STAGES.includes(value) || RELIEF_STAGES.includes(value) || isShipboardStage(value);
// Scene code is required only when the saved stage places the player on Kharuun.
// The orbital chart and both films do not build its surface.
export const prologueRequiredZone = stage => ['landing', 'walk', 'survey', ...RELIEF_STAGES, 'defend', 'confront', 'duel', 'listen'].includes(stage) ? 'kharuun' : null;

// This is borrowed, checkpoint-derived memory equipment, never an inventory
// grant or a permanent Hush/blade flag. Real touchdown owns the walk stage.
export const memoryGroundStage = stage => ['walk','survey',...RELIEF_STAGES,'defend','confront','duel'].includes(stage);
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
  if (isShipboardStage(stage) && event === 'shipboardComplete') return nextShipboardStage(stage);
  if (stage === 'survey' && event === 'aid') return 'reliefCollect';
  if (stage === 'reliefCollect' && event === 'collectAid') return 'reliefDeliver';
  if (stage === 'reliefDeliver' && event === 'deliverAid') return 'defend';
  return Object.hasOwn(NEXT, stage) && NEXT[stage][0] === event ? NEXT[stage][1] : stage;
}
// A target disappearing during reload, travel or cleanup is not a victory.
export const defeated = targets => targets.length > 0 && targets.every(e => !e.alive && !e.removed && e.hull <= 0);
