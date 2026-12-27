// Original stillblade forms are fictional flat, resonant ribbons, not rods.
// Shared game profiles: the default intentionally preserves the legacy blade.
const form = (id, name, item, desc, rarity, value, level, shape, p) => Object.freeze({
  id, name, item, desc, rarity, value, level, shape: Object.freeze(shape),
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
]);
export const FORM_BY_ID = Object.freeze(Object.fromEntries(BLADE_FORMS.map(f => [f.id, f])));
export const FRAME_ID = f => 'blade_frame_' + f.id;
export const FORM_BY_FRAME = Object.freeze(Object.fromEntries(BLADE_FORMS.map(f => [FRAME_ID(f), f])));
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

// The Art Bible's amber/teal ribbon palette; neighboring material tones, never
// color-coded morality. The violet Silencer visual remains reserved for NPCs.
export const BLADE_COLORS = Object.freeze([
  Object.freeze({ id: 'amber', name: 'Foundry amber', color: 0xffb347, level: 1 }),
  Object.freeze({ id: 'teal', name: 'Pale Listener teal', color: 0x8fe8df, level: 1, hush: true }),
  Object.freeze({ id: 'copper', name: 'Copper glint', color: 0xf5ae79, level: 5 }),
  Object.freeze({ id: 'opal', name: 'Cool opal', color: 0xbdebe8, level: 8 }),
  Object.freeze({ id: 'gold', name: 'Milled brass', color: 0xffd184, level: 12 }),
]);
export const bladeColor = index => BLADE_COLORS[Number.isInteger(index) ? index : 0] || BLADE_COLORS[0];
