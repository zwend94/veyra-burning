// Original stillblade forms are fictional flat, resonant ribbons, not rods.
// Shared game profiles: the default intentionally preserves the legacy blade.
// Animation family: a variant reuses an existing hilt and pose set.
import { BLADE_ARCHETYPES, BLADE_EXPANSION, BLADE_COMPONENTS } from './stillblade-expansion.js';
export { BLADE_ARCHETYPES, BLADE_COMPONENTS };
const POSE = { listener: 'counterpoise', wardline: 'bolster', tally: 'cant', convergence: 'cant', vigil: 'duet' };
const form = (id, name, item, desc, rarity, value, level, shape, p) => Object.freeze({
  id, pose: POSE[id] || id, name, item, desc, rarity, value, level, shape: Object.freeze(shape),
  profile: Object.freeze({ lightTime: 1, lightDmg: 1, heavyTime: 1, heavyDmg: 1, reach: 1, arc: 1,
    charge: 1, lunge: 1, deflect: 1, guardArc: .5, riposte: 1, chain: 3, cap: Infinity, rear: 0, ...p }),
});
export const BLADE_FORMS = Object.freeze([
  form('standard', 'Common Ribbon', 'Frame, Common Ribbon', 'The usual balanced ribbon. A form that asks no special favour.', 0, 100, 1,
    { type: 'standard', len: 1.1 }, {}),
  form('duet', 'Split Refrain', 'Frame, Split Refrain', 'Two short ribbons trade the lead. Quick sequences, less reach and a shorter deflect window.', 1, 420, 4,
    { type: 'dual', len: .78, width: .82 }, { lightTime: .8, lightDmg: .85, heavyTime: .88, heavyDmg: .9, reach: .82, arc: 1.16, charge: .88, lunge: .76, deflect: .8, guardArc: .46, chain: 4 }),
  form('counterpoise', 'Counterpoise Staff', 'Frame, Counterpoise', 'A counter-ribbon answers from the other end. Sweeps both sides; cumbersome in a straight pursuit.', 2, 760, 6,
    { type: 'staff', len: .89, width: .9, rearLen: .72 }, { lightTime: 1.12, lightDmg: .93, heavyTime: 1.13, heavyDmg: 1.05, reach: .98, arc: 1.12, charge: 1.12, lunge: .66, deflect: .95, guardArc: .4, rear: 62 }),
  form('bolster', 'Bracket Guard', 'Frame, Bracket Guard', 'Offset luminous brackets reinforce the guarded stance. More forgiving deflection, shorter reach and a slower draw.', 2, 910, 7,
    { type: 'bracket', len: .94, width: 1.08 }, { lightTime: 1.12, lightDmg: .94, heavyTime: 1.2, heavyDmg: 1.06, reach: .91, arc: 1.03, charge: 1.25, lunge: .82, deflect: 1.34, guardArc: .28 }),
  form('cant', 'Canting Reed', 'Frame, Canting Reed', 'Curved instrument grip, extremely deliberate single-target work. Strong answer to a timed guard, poor crowd coverage.', 2, 950, 7,
    { type: 'cant', len: 1.18, width: .69, curve: .065 }, { lightTime: .92, lightDmg: .91, heavyTime: .96, heavyDmg: .94, reach: 1.13, arc: .56, charge: .98, lunge: 1.1, deflect: 1.15, guardArc: .62, riposte: 1.35, cap: 1 }),
  form('ballast', 'Ballast Slab', 'Frame, Ballast Slab', 'A broad, weighty luminous sheet. Stronger heavy sweep, distinctly slower recovery and tight guard timing.', 3, 1600, 10,
    { type: 'slab', len: 1.28, width: 1.65, curve: -.025 }, { lightTime: 1.35, lightDmg: 1.18, heavyTime: 1.27, heavyDmg: 1.32, reach: 1.18, arc: 1.18, charge: 1.38, lunge: .67, deflect: .73, guardArc: .55, chain: 2 }),
  form('ember', 'Hearth Ember', 'Frame, Hearth Ember', 'A dockhand\u2019s short ribbon, wrapped in warm cord. Slightly quicker and steadier than the common frame, with a little less reach.', 0, 160, 1,
    { type: 'standard', len: .98, width: 1.06, skin: { m: 0xa8835c, wrap: 0x5a3a28 } }, { lightTime: .94, lightDmg: .97, heavyTime: .97, reach: .96, deflect: 1.06 }),
  form('tally', 'Tallyman\u2019s Edge', 'Frame, Tallyman\u2019s Edge', 'A clerk\u2019s canted ribbon with a ledger-brass grip. Precise answers to a timed guard, a narrower sweep.', 1, 520, 5,
    { type: 'cant', len: 1.05, width: .8, curve: .04, skin: { m: 0xc2a45a, wrap: 0x3a3430 } }, { lightTime: .95, reach: 1.05, arc: .72, deflect: 1.08, guardArc: .56, riposte: 1.18, cap: 2 }),
  form('listener', 'Listener\u2019s Mast', 'Frame, Listener\u2019s Mast', 'A long counter-ribbon staff in pale ceramic. Sweeps both sides and punishes a rushed flank; slow to turn.', 3, 2100, 12,
    { type: 'staff', len: .95, width: .95, rearLen: .8, skin: { m: 0xc9d4d2, wrap: 0x42524f } }, { lightTime: 1.08, lightDmg: .97, heavyTime: 1.1, heavyDmg: 1.14, reach: 1.02, arc: 1.2, charge: 1.1, lunge: .6, deflect: 1.05, guardArc: .42, rear: 70 }),
  form('wardline', 'Wardline Brackets', 'Frame, Wardline Brackets', 'Heavy seawall brackets brace a broad guard. The most forgiving deflection of any frame; slow and short.', 3, 2300, 11,
    { type: 'bracket', len: 1, width: 1.2, skin: { m: 0x6f7c86, wrap: 0x2a3036 } }, { lightTime: 1.1, heavyTime: 1.15, heavyDmg: 1.1, reach: .95, charge: 1.2, lunge: .85, deflect: 1.5, guardArc: .24 }),
  form('convergence', 'Convergence Reed', 'Frame, Convergence Reed', 'A long canted reed tuned across every ring of the Convergence. Fast, far-reaching and merciless to a late guard.', 4, 6200, 16,
    { type: 'cant', len: 1.32, width: .8, curve: .07, skin: { m: 0xe6dcc0, wrap: 0x30283a } }, { lightTime: .85, lightDmg: 1.08, heavyTime: .95, heavyDmg: 1.2, reach: 1.22, arc: .7, charge: .95, lunge: 1.2, deflect: 1.2, guardArc: .6, riposte: 1.6, cap: 2 }),
  form('vigil', 'Vigil Refrain', 'Frame, Vigil Refrain', 'Twin ribbons in an unbroken refrain. The longest combo of any frame and the lowest cost per cut.', 4, 6800, 18,
    { type: 'dual', len: .92, width: .95, skin: { m: 0xd7cfe0, wrap: 0x2f2a3c } }, { lightTime: .72, lightDmg: .96, heavyTime: .85, heavyDmg: 1.05, reach: .9, arc: 1.2, charge: .85, lunge: .85, deflect: .95, guardArc: .46, chain: 5 }),
]);
// Legacy frames remain a stable exported list for old fixtures and authored IDs.
// All actual inventory/recipe/UI consumers that opt into the workshop use this union.
export const WORKSHOP_BLADE_FORMS = Object.freeze(BLADE_EXPANSION.map(f => Object.freeze({...form(f.id,f.name,f.item,f.desc,f.rarity,f.value,f.level,f.shape,f.profile),pose:f.pose,tier:f.tier,archetype:f.archetype,archetypeName:f.archetypeName,quality:f.quality,bonus:f.bonus})));
export const ALL_BLADE_FORMS = Object.freeze([...BLADE_FORMS, ...WORKSHOP_BLADE_FORMS]);
export const FORM_BY_ID = Object.freeze(Object.fromEntries(ALL_BLADE_FORMS.map(f => [f.id, f])));
export const FRAME_ID = f => 'blade_frame_' + f.id;
export const FORM_BY_FRAME = Object.freeze(Object.fromEntries(ALL_BLADE_FORMS.map(f => [FRAME_ID(f), f])));
export const bladeForm = frameId => FORM_BY_FRAME[frameId] || FORM_BY_ID.standard;

// Distinct not purely cosmetic: damage/recovery/reach profiles, rear sweep,
// guarded latitude, combo length and single-target selection are all consumed.
export function swingSpec(base, f, heavy = false, mastery = 0) {
  if (f.id === 'standard' && !mastery) return base;
  const p = f.profile, dmg = heavy ? p.heavyDmg : p.lightDmg, dur = heavy ? p.heavyTime : p.lightTime;
  return { ...base, dur: base.dur * dur * (1 - .015 * mastery), dmg: base.dmg * dmg * (1 + .02 * mastery),
    reach: base.reach * p.reach, arc: Math.min(125, base.arc * p.arc), pitch: base.pitch / Math.sqrt(dur) };
}
export function bladeArcContains(dot, arc, form) {
  // Dot is relative to fictional in-game facing, normalized for the target.
  return dot >= Math.cos(arc * Math.PI / 180) ||
    (form.profile.rear > 0 && dot <= -Math.cos(form.profile.rear * Math.PI / 180));
}
export const MASTERY_LIMIT = 180;
export const masteryRank = n => Math.min(3, [20, 70, MASTERY_LIMIT].filter(v => Number.isFinite(n) && n >= v).length);
export const masteryProgress = n => Math.min(MASTERY_LIMIT, Math.max(0, Number.isFinite(n) ? Math.floor(n) : 0));
export function stepMastery(n, amount = 1) {
  return Math.min(MASTERY_LIMIT, masteryProgress(n) + Math.max(0, Math.min(1, amount | 0)));
}

// Data-driven blade colors. `color` is the saturated glow; the core is always
// rendered bright white. Reference hex values are visual starting points, not
// canon. Colors are independent of frame and tier. `src` says how one is earned:
// start, bench (a craft recipe at `at` with `cost`), tone (Tollo's lesson),
// mastery (reward) or reserved (Silencer-associated violet: no ordinary source;
// a future lore-appropriate grant uses grantBladeColor, and an owned one stays valid).
export const OPENING = Object.freeze({ player: 0x39ff14, malek: 0xff2020 });
export const BLADE_COLORS = Object.freeze([
  ['amber', 'Foundry amber', 0xffb347, 'tone', {}],
  ['cyan', 'Listener cyan', 0x22e8ff, 'tone', {}],
  ['emerald', 'Emerald', OPENING.player, 'start', {}],
  ['crimson', 'Crimson', OPENING.malek, 'bench', { at: 'quill', cost: 600, level: 5 }],
  ['azure', 'Azure', 0x2f8cff, 'bench', { at: 'odessa', cost: 450, level: 3 }],
  ['violet', 'Violet', 0xb44cff, 'reserved', {}],
  ['silver', 'Silver', 0xdfe6ff, 'bench', { at: 'quill', cost: 700, level: 7 }],
  ['viridian', 'Viridian', 0x00b894, 'mastery', {}],
].map(([id, name, color, src, o], i) => Object.freeze({ id, name, color, src, i, level: 1, ...o })));
// Blade hues are cosmetic catalog rows for the shared workshop (js/workshop.js).
export const COLOR_BY_ID = Object.freeze(Object.fromEntries(BLADE_COLORS.map(c => [c.id, c])));
export const DEFAULT_COLOR = 'emerald';
export const bladeColor = id => COLOR_BY_ID[typeof id === 'string' ? id : DEFAULT_COLOR] || COLOR_BY_ID[DEFAULT_COLOR];
// Saves from before the id palette stored an index: amber, teal, copper, opal, gold.
export const LEGACY_COLOR_IDS = Object.freeze(['amber', 'cyan', 'amber', 'silver', 'amber']);
export const TIER_NAMES = Object.freeze(['Common', 'Uncommon', 'Rare', 'Exceptional', 'Legendary']);
export const tierName = r => TIER_NAMES[r] || TIER_NAMES[0];
export const tierRoman = r => ['I', 'II', 'III', 'IV', 'V'][r] || 'I';
