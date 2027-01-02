// The Convergence: saved record, chapter order and what each world will sign. Pure logic, no engine imports.
// Contract and stable identifiers: docs/CONVERGENCE.md. State is the optional table G.flags.convergence.
export const KINDS = Object.freeze(['cv_arrivals', 'cv_kharuun', 'cv_elyndra', 'cv_chandra', 'cv_habes', 'cv_margin', 'cv_table', 'cv_lane']);
export const PICKS = Object.freeze({
  witness: ['public', 'limited', 'hidden'], route: ['hearing', 'joint'],
  kharuun: ['families', 'cistern'], elyndra: ['open', 'sealed'], chandra: ['count', 'voices'], habes: ['crest', 'plain'],
  varrow: ['spared', 'driven'], rescue: ['berth', 'hold'],
  passage: ['standing', 'temporary'], custody: ['copies', 'local'], oversight: ['rotating', 'house'],
  // Added with Book I of the Long Lane. Optional: an older finished save lacks them, and nothing may require them
  lamp: ['relit', 'thanked'], sceld: ['thanked', 'refused'],
});
export const RESOLUTIONS = Object.freeze(['charter', 'tables', 'service', 'stewards', 'open']);
export const WORLDS = Object.freeze(['veyra', 'kharuun', 'elyndra', 'chandra', 'habes']);
const TABLES_APART = KINDS.slice(1, 5);
const TABLE_KEYS = ['passage', 'custody', 'oversight'];
const NEEDS = { cv_arrivals: [], cv_kharuun: ['cv_arrivals'], cv_elyndra: ['cv_kharuun'], cv_chandra: ['cv_kharuun'], cv_habes: ['cv_kharuun'], cv_margin: TABLES_APART, cv_table: ['cv_margin'], cv_lane: ['cv_table'] };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const fresh = () => ({ v: 1, heard: false, done: [], picks: {}, resolution: null });

// Damaged or unknown values are dropped one by one; a chapter counts only when the chapters before it do
export function cleanConvergence(raw) {
  if (!plain(raw) || raw.v !== 1) return null;
  const s = fresh(), listed = Array.isArray(raw.done) ? raw.done : [];
  s.heard = raw.heard === true;
  for (const k of KINDS) if (listed.includes(k) && NEEDS[k].every(n => s.done.includes(n))) s.done.push(k);
  for (const [k, values] of Object.entries(PICKS)) { const v = plain(raw.picks) && Object.hasOwn(raw.picks, k) ? raw.picks[k] : null; if (values.includes(v)) s.picks[k] = v; }
  if (raw.first === true) s.first = true;
  if (raw.reliefGift === true) s.reliefGift = true;
  if (raw.tableClosed === true && s.done.includes('cv_margin') && TABLE_KEYS.every(k => Object.hasOwn(s.picks,k))) s.tableClosed = true;
  // chapters set aside half way, each with the step to come back to
  if (plain(raw.aside)) for (const k of KINDS) if (!s.done.includes(k) && Object.hasOwn(raw.aside, k) && Number.isInteger(raw.aside[k]) && raw.aside[k] >= 0 && raw.aside[k] < 40) (s.aside ||= {})[k] = raw.aside[k];
  if (s.done.includes('cv_lane') && RESOLUTIONS.includes(raw.resolution)) s.resolution = raw.resolution;
  return s;
}
export const readConvergence = flags => cleanConvergence(flags?.convergence) || fresh();
// Structural chapter readiness is independent of whether a new offer is
// available in the current World Access mode. Never classify a saved active
// or set-aside chapter as spent merely because the owner changed preferences.
export const eligibleKinds = flags => { const { done } = readConvergence(flags); return KINDS.filter(k => !done.includes(k) && NEEDS[k].every(n => done.includes(n))); };
export const openKinds = (flags, story) => story >= 1 ? eligibleKinds(flags) : [];
// The legacy `first` and `heard` flags were written automatically at tutorial
// completion and by the unsolicited call. Neither proves a player chose this
// later campaign. Preserve them in Format-2, but require actual engagement.
export const hasProgress = (flags, running) => { const s = readConvergence(flags); return KINDS.includes(running) || !!(s.done.length || Object.keys(s.picks).length || Object.keys(s.aside || {}).length || s.reliefGift || s.tableClosed); };
export const guides = (flags, running) => { const s = readConvergence(flags); return !!s.first && !s.done.includes('cv_lane') && hasProgress(flags, running); };
export function convergenceStatus(flags, story) {
  const s = readConvergence(flags);
  if (s.done.includes('cv_lane')) return 'complete';
  return !(story >= 1) ? 'locked' : s.done.length || Object.keys(s.picks).length ? 'active' : 'available';
}
// Each writes one validated change into flags.convergence and says whether it did
const put = (flags, s) => { flags.convergence = s; return true; };
export const hear = flags => { const s = readConvergence(flags); return !s.heard && put(flags, { ...s, heard: true }); };
export const lead = flags => { const s = readConvergence(flags); return !s.first && !s.done.length && put(flags, { ...s, first: true }); };
export const setAside = (flags, kind, i) => { const s = readConvergence(flags); return openKinds(flags, 1).includes(kind) && put(flags, { ...s, aside: { ...s.aside, [kind]: i } }); };
export function recordReliefGift(flags) {
  const s = readConvergence(flags);
  return !s.reliefGift && !s.picks.rescue && put(flags, { ...s, reliefGift: true });
}
export function closeTable(flags) {
  const s = readConvergence(flags);
  return !s.tableClosed && openKinds(flags, 1).includes('cv_table') && TABLE_KEYS.every(k => Object.hasOwn(s.picks,k)) && put(flags, { ...s, tableClosed: true });
}
export function pick(flags, key, value) {
  const s = readConvergence(flags);
  if (s.tableClosed && TABLE_KEYS.includes(key)) return false;
  if (!Object.hasOwn(PICKS, key) || !PICKS[key].includes(value)) return false;
  return put(flags, { ...s, picks: { ...s.picks, [key]: value } });
}
export function finish(flags, kind, story = 1) { const s = readConvergence(flags); return openKinds(flags, story).includes(kind) && put(flags, cleanConvergence({ ...s, done: [...s.done, kind] })); }
export function resolve(flags, id) { const s = readConvergence(flags); return s.done.includes('cv_lane') && !s.resolution && eligible(s.picks).includes(id) && put(flags, { ...s, resolution: id }); }

// What each delegate wants: two of the three and that world signs. Every want is spoken aloud at the table.
export const WANTS = Object.freeze({
  veyra: { passage: 'temporary', oversight: 'rotating', witness: 'public' },
  kharuun: { passage: 'standing', custody: 'local', kharuun: 'families' },
  elyndra: { passage: 'temporary', custody: 'copies', elyndra: 'sealed' },
  chandra: { custody: 'copies', oversight: 'rotating', chandra: 'voices' },
  habes: { passage: 'standing', oversight: 'house', habes: 'crest' },
});
export const signs = (world, picks) => Object.entries(WANTS[world]).filter(([k, v]) => picks[k] === v).length >= 2;
export const signatories = picks => WORLDS.filter(w => signs(w, picks));
// Resolutions the terms can carry. Two are always there, so no earlier choice can lock the ending
export function eligible(picks) {
  const n = signatories(picks);
  return RESOLUTIONS.filter(r => r === 'open' || r === 'tables' || (r === 'charter' && n.length >= 3 && picks.oversight === 'rotating') || (r === 'service' && picks.passage === 'temporary') || (r === 'stewards' && picks.oversight === 'house' && n.includes('habes')));
}
// Fleet strength at the last crossing. Refusals and earlier choices change who comes, never whether it can be won
export function escorts(picks) {
  const n = signatories(picks);
  return [['finch', 'Halden pilot'], ...(n.includes('kharuun') ? [['mule', 'Ashwater tug']] : []), ...(n.includes('elyndra') ? [['heron', 'Survey cutter']] : []),
    ...(n.includes('chandra') ? [['finch', 'Civic pilot']] : []), ...(n.includes('habes') || picks.habes === 'crest' ? [['heron', 'Tessivar launch']] : []), ...(picks.varrow === 'spared' ? [['stiletto', 'Landar Gargorian']] : [])];
}
// Raiders at the Lantern Drift: a published position draws one more, and a spared rival takes one off your hands
export const salvors = picks => 3 + (picks.elyndra === 'open' ? 1 : 0) - (picks.varrow === 'spared' ? 1 : 0);

const LEADS = [
  { world: 'Veyra', who: 'Brannik', line: 'There is a table at the back of the Broken Compass and somebody at it who counts landings for a living. She asked for you.', reply: 'What does she want with a pilot?' },
  { world: 'Kharuun', who: 'Warden Hadda Roun', line: 'The well is still short, and now I know who to ask about it. Come when you like. Bring a hat.', reply: 'I will bring a hat.' },
  { world: 'Elyndra', who: 'Keeper Sere Iral', line: 'Crownwater keeps an open charter for outside observers. You have shown you can look at a thing without owning it.', reply: 'I can look without owning.' },
  { world: 'Chandra', who: 'the Liaison Court', line: 'Votive Capital has a hearing without a witness. Visitors may attend. Visitors may even speak.', reply: 'I may have something to say.' },
  { world: 'Habes', who: 'Archivist Sena Rell', line: 'The register at Glassmere has a petition in it that two houses have agreed not to notice. I would like it noticed.', reply: 'Then I will notice it.' },
];
export const leads = flags => (readConvergence(flags).resolution ? LEADS.map(l => ({ ...l })) : []);

// Whether a line belongs in this playthrough. `when` names only things the save already records: any of the picks above, `done` (a finished
// chapter), `signs` (a world that will sign), `ending`, `member` (a faction joined), `hush` (its first lesson learned), and `not` for the reverse
const has = (v, list) => [].concat(v).some(x => list.includes(x));
export const fits = (when, c) => !when || Object.entries(when).every(([k, v]) => (k === 'not' ? !fits(v, c) : k === 'done' ? has(v, c.done) : k === 'signs' ? has(v, signatories(c.picks)) : k === 'ending' ? has(v, [c.resolution])
  : k === 'member' ? has(v, c.member || []) : k === 'hush' ? !!c.hush === v : has(v, [c.picks[k]])));
// The first of several [text, when] that belongs; plain text always does
export const said = (list, c) => (typeof list === 'string' ? list : list?.find(l => fits(l[1], c))?.[0]);
