// What the player has done, read back out of saved state so people and places can mention it (docs/design/gameplay-depth).
// Logic only, no engine (tests/deeds.mjs). Nothing here is saved except choices that no other record holds, in the
// optional table G.flags.deeds: key -> 'value' or 'value@district'. A world adds its own deeds with registerDeeds.
import { G } from './core.js';
import * as Rel from './relations.js';

const sources = [];
// fn(flags) returns [{ id, world, place?, about?, rank?, title, counter?, street? }]
export function registerDeeds(fn) { if (typeof fn === 'function' && !sources.includes(fn)) sources.push(fn); }

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const KEY = /^[\w.\-]{1,48}$/;
export function record(key, value, place, flags = G.flags) {
  if (!KEY.test(String(key)) || !KEY.test(String(value)) || (place && !KEY.test(String(place)))) return false;
  if (!plain(flags.deeds)) flags.deeds = {};
  flags.deeds[key] = place ? `${value}@${place}` : String(value);
  // the latest choice is what people talk about; that each one was ever made is what parcels at home go by
  const ever = `got.${key}.${value}`; if (KEY.test(ever)) flags.deeds[ever] = '1';
  return true;
}
export function recorded(key, flags = G.flags) {
  const raw = plain(flags?.deeds) ? flags.deeds[key] : null;
  if (typeof raw !== 'string') return null;
  const [value, place = null] = raw.split('@');
  return KEY.test(value) ? { value, place } : null;
}

export function deeds(flags = G.flags) {
  if (!plain(flags)) return [];
  const out = [], ids = new Set();
  for (const source of sources) {
    let rows; try { rows = source(flags); } catch { continue; }   // one damaged record must not silence the rest
    for (const d of Array.isArray(rows) ? rows : []) {
      if (!d || typeof d.id !== 'string' || typeof d.world !== 'string' || !d.title || ids.has(d.id)) continue;
      ids.add(d.id); out.push(d);
    }
  }
  return out;
}

// Each line is said once a session, so the same deed can still be heard from someone else
const said = new Set();
export const forgetRemarks = () => said.clear();
// ctx: { world, place, speaker, voice: 'counter' | 'street' }. A deed is heard where it happened, or from
// whoever it concerns; one with no place is heard anywhere on its world. Returns the line or null.
export function remark({ world, place, speaker, voice = 'street' }, flags = G.flags) {
  const here = d => d.world === world && (!d.place || d.place === place || d.about?.includes(speaker));
  const score = d => (d.about?.includes(speaker) ? 4 : 0) + (d.place && d.place === place ? 2 : 0) + (d.rank || 0) / 10;
  const found = deeds(flags).filter(d => d[voice] && here(d) && !said.has(d[voice])).sort((a, b) => score(b) - score(a))[0];
  if (!found) return null;
  said.add(found[voice]);
  return found[voice];
}

// Friendship is read from the shared contact book, so it works for any world that registers its people
registerDeeds(flags => Rel.knownContacts(flags).filter(c => c.stage === 'friend' || c.stage === 'confidant').map(c => ({
  id: 'friend.' + c.id, world: c.world.toLowerCase(), rank: c.stage === 'confidant' ? 2 : 1,
  title: `${c.name} counts you a ${c.stage}.`,
  counter: `${c.name} says you can be trusted. I am prepared to take that on approval.`,
})));
