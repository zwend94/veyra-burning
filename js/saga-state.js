// The Long Lane: saved record and what it says about a playthrough. Pure logic, no engine imports.
// State is the optional table G.flags.saga = { v: 1, books: { id: { done, picks, aside? } }, heard: [ids] }; a save without it is an unread saga.
import { BOOKS, BOOK, locate, kindOf } from './saga-books.js';
import { readConvergence } from './convergence-state.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const blank = () => ({ done: 0, picks: {} });
const complete = (b, s) => s.done >= b.chapters.length && !!s.picks.ending;
// Damaged or unknown values are dropped one by one, and a book cannot be finished without its ending
export function cleanSaga(raw) {
  if (!plain(raw) || raw.v !== 1) return null;
  const out = { v: 1, books: {}, heard: [] };
  for (const b of BOOKS) {
    const r = plain(raw.books) && Object.hasOwn(raw.books, b.id) ? raw.books[b.id] : null; if (!plain(r)) continue;
    const s = blank(), last = b.chapters.length;
    for (const [k, values] of Object.entries(b.picks)) if (plain(r.picks) && Object.hasOwn(r.picks, k) && values.includes(r.picks[k])) s.picks[k] = r.picks[k];
    if (Number.isInteger(r.done) && r.done > 0) s.done = Math.min(r.done, s.picks.ending ? last : last - 1);
    if (Number.isInteger(r.aside) && r.aside > 0 && s.done < last && r.aside < b.chapters[s.done].steps) s.aside = r.aside; // the step to come back to in the next chapter
    out.books[b.id] = s;
  }
  if (Array.isArray(raw.heard)) out.heard = BOOKS.map(b => b.id).filter(id => raw.heard.includes(id));
  return out;
}
export const readSaga = flags => cleanSaga(flags?.saga) || { v: 1, books: {}, heard: [] };
export const bookState = (flags, id) => readSaga(flags).books[id] || blank();
export const finished = (flags, id) => (id === 'cv' ? readConvergence(flags).done.includes('cv_lane') : complete(BOOK[id], bookState(flags, id)));
export const isOpen = (flags, id) => !finished(flags, id) && BOOK[id].needs.every(n => finished(flags, n));
export const openBooks = flags => BOOKS.filter(b => isOpen(flags, b.id));
// The next chapter of a book, or null when it is closed or read to its end
export const nextKind = (flags, id) => (isOpen(flags, id) ? kindOf(id, Math.min(bookState(flags, id).done, BOOK[id].chapters.length - 1)) : null);
export const isNext = (flags, kind) => { const w = locate(kind); return !!w && nextKind(flags, w.book.id) === kind; };

const put = (flags, id, s) => { const all = readSaga(flags); flags.saga = { ...all, books: { ...all.books, [id]: s } }; return true; };
export const hear = (flags, id) => { const all = readSaga(flags); return !all.heard.includes(id) && !!(flags.saga = { ...all, heard: [...all.heard, id] }); };
// An answer is written once: what somebody was told cannot be untold
export function pick(flags, id, key, value) {
  const b = BOOK[id], s = bookState(flags, id);
  if (!b || !Object.hasOwn(b.picks, key) || !b.picks[key].includes(value) || Object.hasOwn(s.picks, key)) return false;
  return put(flags, id, { ...s, picks: { ...s.picks, [key]: value } });
}
export function finish(flags, kind) {
  const w = locate(kind); if (!w || !isNext(flags, kind)) return false;
  const s = bookState(flags, w.book.id); if (w.n === w.book.chapters.length - 1 && !s.picks.ending) return false;
  return put(flags, w.book.id, { done: w.n + 1, picks: s.picks });
}
export const setAside = (flags, kind, i) => { const w = locate(kind); if (!w || !isNext(flags, kind)) return false; const s = bookState(flags, w.book.id); return put(flags, w.book.id, { done: s.done, picks: s.picks, ...(i > 0 ? { aside: i } : {}) }); };

// How far the pilot has come round to Corrin Rael's way of counting: read from the answers, never stored
export function measure(flags) {
  let n = 0; const all = readSaga(flags).books;
  for (const b of BOOKS) for (const [k, values] of Object.entries(b.sum)) n += values[all[b.id]?.picks[k]] || 0;
  return n;
}
export const leaning = flags => { const n = measure(flags); return n > 1 ? 'counts' : n < -1 ? 'asks' : 'even'; };

// Corrin Rael is missing from the end of book V until the end of book VI, and gone after book VII. Whoever would meet him then meets Iva
export const corrinAway = flags => finished(flags, 'lamps') || (finished(flags, 'lull') && !finished(flags, 'company'));

// Whether a line belongs in this playthrough. `when` may name:
//   key: value or [values]      a decision of the book being read; 'other.key' reads another book, 'cv.key' the Convergence, 'cv.ending' its resolution
//   done: id or [ids]           any of these books finished ('cv' for the Convergence)
//   lean: 'counts'|'even'|'asks'   hush: true|false   away: true|false (Corrin is not there)   member: faction   not: { ... } for the reverse
const has = (v, x) => [].concat(v).includes(x);
export function fits(when, c) {
  return !when || Object.entries(when).every(([k, v]) => {
    if (k === 'not') return !fits(v, c);
    if (k === 'done') return [].concat(v).some(id => finished(c.flags, id));
    if (k === 'lean') return has(v, leaning(c.flags));
    if (k === 'hush') return !!c.flags.hush === v;
    if (k === 'away') return corrinAway(c.flags) === v;
    if (k === 'member') return (c.member || []).some(m => has(v, m));
    const [id, key] = k.includes('.') ? k.split('.') : [c.book, k];
    if (id === 'cv') { const s = readConvergence(c.flags); return has(v, key === 'ending' ? s.resolution : s.picks[key]); }
    return has(v, bookState(c.flags, id).picks[key]);
  });
}
// The first of several [text, when] that belongs; plain text always does
export const said = (list, c) => (typeof list === 'string' ? list : list?.find(l => fits(l[1], c))?.[0]);
