// Optional Format-2 record. Revised Act I uses the existing eight chapter
// indices and nests new stages under their original step IDs. Older saves
// without this record continue their original route without inferred progress.
export const ACT1_TITLES = Object.freeze([
  'Awakening', 'The First Blade', 'The Mentor', 'The Dominion Hunter',
  'The Lost Sanctuary', 'Forbidden Knowledge', 'The Apprentice', 'Lord Malek',
]);
export const freshAct1 = () => ({ route: 1 });
const CHECKPOINTS = { awakeningStep: 2, bladeStep: 1, bladeTrialStep: 2, bladeToneStep: 1, mentorStep: 1, hunterStep: 1, sanctuaryStep: 4, forbiddenStep: 1, apprenticeStep: 1, malekStep: 1, aftermathStep: 1 };
const FLAGS = ['awake', 'firstPush', 'bladeCut', 'bladeGuard', 'commonFrame', 'hunter', 'sanctuaryPush', 'sanctuaryPull', 'apprentice', 'malekEncounter', 'aftermath'];
const CHOICES = {
  mentor: ['listen','act'], bladeTone: ['amber','teal','keep'], evidence: ['sealed','witnesses','erased'],
  sanctuary: ['custody','shared'], malek: ['refuse','question','delay'],
};
export function cleanAct1(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.route !== 1) return null;
  const out = freshAct1();
  for (const [key,max] of Object.entries(CHECKPOINTS)) if (Number.isInteger(value[key])) out[key] = Math.min(max,Math.max(0,value[key]));
  for (const key of FLAGS) if (value[key] === true || value[key] === 1) out[key] = 1;
  for (const [key,options] of Object.entries(CHOICES)) if (options.includes(value[key])) out[key] = value[key];
  return out;
}
export const revisedAct1 = flags => flags?.act1?.route === 1;
export function act1Label(chapter, legacy, flags) {
  return revisedAct1(flags) && ACT1_TITLES[chapter] ? ACT1_TITLES[chapter] + ' · ' + legacy : legacy;
}
export function act1NeedsBlade(flags) { return revisedAct1(flags) && (!flags.blade || !(flags.hushQ >= 1)); }
