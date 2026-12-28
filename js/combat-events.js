// What the hero just did in a fight, told once to whoever listens, and the factors listeners put on the hero's own damage.
// No imports and no state of its own beyond the listener lists. Nothing is told during the prologue: the emitters check.
//   bladeHit {e, kind: 0|1|2|3|'heavy', dmg, riposte, finisher}   gunHit {e, weapon, dmg}   deflect {own, melee}
//   kill {e, by: 'blade'|'gun'|'hush'|'other'}   cast {id}   dash {}   overheat {weapon}   hurt {dmg, own}
const subs = new Map(), mods = [];
export const on = (type, fn) => { if (!subs.has(type)) subs.set(type, new Set()); subs.get(type).add(fn); return () => subs.get(type).delete(fn); };
export const emit = (type, p = {}) => { const s = subs.get(type); if (s) for (const fn of s) fn(p); };
// fn(how, e) returns a factor for one hit; how is 'blade' or 'gun'. The product stays between a fifth and four times.
export const addDamageMod = fn => { mods.push(fn); };
export const damageFactor = (how, e) => { let f = 1; for (const fn of mods) { const n = fn(how, e); if (Number.isFinite(n) && n > 0) f *= n; } return Math.max(.2, Math.min(4, f)); };
