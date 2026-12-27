// What one person thinks of the player: a value, a stage, and a record of what has already counted.
// Not a morality score. Logic only, so it runs under Node (tests/relations.mjs). State is G.flags.rel.
import { G, clamp } from './core.js';

// these three can be befriended or lost; anybody else only remembers what was done to them directly
export const TRACKED = ['tamsin', 'deke', 'moth'];
export const PEOPLE = [...TRACKED, 'sprat', 'vane'];
const contacts = new Map(PEOPLE.map(id => [id, { name: id[0].toUpperCase() + id.slice(1), world: 'Veyra' }]));
// Planet content registers labels beside its existing relationship events; no new save data.
export function registerContact(id, name, world) {
  if (!id || typeof name !== 'string' || !name || typeof world !== 'string' || !world || contacts.has(id)) return false;
  if (!PEOPLE.includes(id)) PEOPLE.push(id);
  contacts.set(id, { name, world });
  return true;
}
export const ESTRANGED = -20;
const STAGES = [[55, 'confidant'], [30, 'friend'], [10, 'ally']];
export const STAGE_NAME = { confidant: 'Confidant', friend: 'Friend', ally: 'Ally', stranger: 'Acquaintance', estranged: 'Estranged' };

const read = (id,flags=G.flags) => flags.rel?.[id];
export const value = (id,flags=G.flags) => (Number.isFinite(read(id,flags)?.v) ? clamp(read(id,flags).v, -100, 100) : 0);
export const stageOf = v => (v <= ESTRANGED ? 'estranged' : STAGES.find(s => v >= s[0])?.[1] || 'stranger');
export const stage = (id,flags=G.flags) => stageOf(value(id,flags));
export const seen = (id, key,flags=G.flags) => !!read(id,flags)?.seen?.[key];
// Only earned contacts appear. A repaired relationship can have a zero score but a real history.
export function knownContacts(flags=G.flags) {
  return [...contacts].flatMap(([id, contact]) => {
    const v = value(id,flags), events = read(id,flags)?.seen;
    if (!v && !(events && typeof events === 'object' && !Array.isArray(events) && Object.values(events).some(n => n === 1))) return [];
    return [{ id, ...contact, value: v, stage: stageOf(v) }];
  });
}
export const atLeast = (id, name) => value(id) >= STAGES.find(s => s[1] === name)[0];

// one event counts once, however often it is reported; returns the stage it moved the person to, or null
export function nudge(id, n, key, flags=G.flags) {
  if (!PEOPLE.includes(id) || !Number.isFinite(n) || !key || seen(id, key,flags)) return null;
  const was = stage(id,flags), old = value(id,flags), all = (flags.rel ||= {});
  all[id] = { ...all[id], v: clamp(old + n, -100, 100), seen: { ...all[id]?.seen, [key]: 1 } };
  return stage(id,flags) === was ? null : stage(id,flags);
}
