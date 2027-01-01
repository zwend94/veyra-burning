// The Long Lane: runs the books listed in saga-books.js as ordinary roaming jobs (docs/GALACTIC_SAGA.md).
// A book's words and steps are in its own module, fetched when somebody first needs them, so an unread book costs nothing at boot.
// A saved job has to come back at once and with the right number of steps, so each chapter is a list of stand-ins that wait for that module.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import * as R from './rpg.js';
import { note, unlock, CODEX } from './journal.js';
import { registerContact, nudge } from './relations.js';
import { registerSavedTable } from './saves.js';
import { members } from './factions.js';
import { createCampaignKit } from './campaign-kit.js';
import { BOOKS, BOOK, KINDS, locate, isSagaKind } from './saga-books.js';
import * as S from './saga-state.js';

registerSavedTable('saga', raw => S.cleanSaga(raw) || undefined);
for (const b of BOOKS) {
  CODEX['saga_' + b.id] = { id: 'saga_' + b.id, cat: 'history', title: b.codex[0], text: b.codex[1] };
  for (const [id, name, world] of b.people) registerContact(id, name, world);
}
const LOAD = {
  lanterns: () => import('./saga-lanterns.js'), rooms: () => import('./saga-rooms.js'), shift: () => import('./saga-shift.js'), fleet: () => import('./saga-fleet.js'), school: () => import('./saga-school.js'),
  lastlamps: () => import('./saga-lastlamps.js'), roads: () => import('./saga-roads.js'), seat: () => import('./saga-seat.js'), lull: () => import('./saga-lull.js'), company: () => import('./saga-company.js'),
  lamps: () => import('./saga-lamps.js'), clock: () => import('./saga-clock.js'), heirs: () => import('./saga-heirs.js'),
};
// Books whose module is written. The rest stay closed, whatever a save says, until theirs is added here
export const WRITTEN = ['rooms', 'lanterns', 'fleet', 'school', 'lull', 'company', 'shift', 'lastlamps', 'roads', 'seat', 'lamps', 'clock', 'heirs'];

export function createSaga(H, loadBook = id => LOAD[id]()) {
  const { choose, converse, later, toast, npcMark, makeJob, startJob, uiOpen, running } = H;
  const ctx = book => ({ flags: G.flags, book, member: members() });
  const loaded = {}, waiting = {};
  // One kit for each book, so that its lines and its answers are read against its own record
  function bind(id, make) {
    const kit = createCampaignKit(H, { fits: when => S.fits(when, ctx(id)), firm: () => true, chosen: key => S.bookState(G.flags, id).picks[key],
      settle: (key, value) => { if (!S.pick(G.flags, id, key, value)) return false; for (const [who, n] of loaded[id].bonds?.[key]?.[value] || []) nudge(who, n, `saga-${id}-${key}`); return true; } });
    return make({ ...kit, G, V3, picked: key => S.bookState(G.flags, id).picks[key], fits: when => S.fits(when, ctx(id)), said: list => S.said(list, ctx(id)), leaning: () => S.leaning(G.flags), lean: n => R.lean(n, n > 0 ? 'mercy' : 'cruelty') });
  }
  const fetchBook = id => (waiting[id] ||= loadBook(id).then(m => (loaded[id] = bind(id, m.default))).catch(e => { waiting[id] = null; throw e; }));

  // Stand-ins: the real steps are made once, when the module is here, and everything asked of the stand-in is asked of them
  function chapterSteps(kind) {
    const { book, n, chapter } = locate(kind); let list = null, retry = 0;
    const get = i => { if (!list && loaded[book.id]) list = loaded[book.id].chapters[n](); return list?.[i]; };
    return Array.from({ length: chapter.steps }, (_, i) => {
      let begun = null; const now = () => begun || get(i);
      return { saga: true, failed: null, get cp() { return get(i)?.cp ?? true; }, get text() { return now()?.text ?? 'Finding the page'; }, get talk() { return now()?.talk; }, get hot() { return now()?.hot; }, get fight() { return now()?.fight; }, get real() { return begun; },
        sub: () => (now() ? now().sub?.() || '' : ''), marker: () => now()?.marker?.(), onTalk: () => now()?.onTalk?.(),
        start() { this.failed = null; begun = get(i) || null; if (begun) begun.start(); else fetchBook(book.id).catch(() => {}); },
        tick(dt) {
          if (!begun) { if (get(i)) { begun = get(i); begun.start(); } else if ((retry += dt) > 5) { retry = 0; fetchBook(book.id).catch(() => {}); } return false; }
          const ok = begun.tick(dt); this.failed = begun.failed; return ok;
        },
        end() { begun?.end(); begun = null; } };
    });
  }
  const jobs = Object.fromEntries(KINDS.map(kind => { const { book, n, chapter } = locate(kind), last = n === book.chapters.length - 1; return [kind, () => ({
    title: chapter.title, desc: chapter.hint, reward: chapter.reward, xp: last ? 400 : 200, roams: true, steps: () => chapterSteps(kind),
    win() {
      if (!S.finish(G.flags, kind)) return;
      const b = loaded[book.id], line = b?.log?.[n] && S.said(b.log[n], ctx(book.id)); if (line) note(line);
      unlock('saga_' + book.id);
      if (last) { const end = b?.endings?.[S.bookState(G.flags, book.id).picks.ending]; ui.banner(book.title, end || 'The record is closed', 'narrative'); if (end) note(`${book.title}: ${end}.`); }
    },
  })]; }));

  // ---------------------------------------------------------------- offers
  const written = id => WRITTEN.includes(id);
  const open = () => (G.prologueActive ? [] : S.openBooks(G.flags).filter(b => written(b.id)));
  // Offers outlive asynchronously loaded books and dialogue screens. Recheck the
  // exact campaign record and chapter at acceptance, not just when it opens.
  const canBegin = (kind, flags) => flags === G.flags && !G.prologueActive && !running() && isSagaKind(kind) && written(locate(kind).book.id) && S.isNext(flags, kind);
  const begin = (kind, flags) => {
    if (!canBegin(kind, flags)) return false;
    const { book } = locate(kind); return startJob(Object.assign(makeJob(kind), { from: S.bookState(flags, book.id).aside }));
  };
  // The giver tells it once, before the first chapter; after that they only hold the place
  let offerRequest = 0;
  const offer = (b, flags) => {
    if (flags !== G.flags || G.prologueActive || running()) return;
    const kind = S.nextKind(flags, b.id); if (!canBegin(kind, flags)) return;
    const request = ++offerRequest;
    const current = () => request === offerRequest && canBegin(kind, flags);
    const show = m => {
      if (!current()) return;
      const s = S.bookState(flags, b.id);
      if (s.done || s.aside || !m.offer) return begin(kind, flags);
      const [who, line, reply] = m.offer[m.offer.length - 1];
      const ask = () => { if (current()) choose(who, b.title, line, [{ t: reply, note: `${b.chapters.length} chapters`, f: later(() => { if (current()) begin(kind, flags); }) }, { t: 'Another time', f: later() }]); };
      const before = m.offer.slice(0, -1).filter(p => S.fits(p[3], ctx(b.id)));
      if (before.length) converse(before.map(p => p.slice(0, 3)), ask); else ask();
    };
    // A cached book hands off inside the existing dialogue's click callback.
    // A cold import settles later, when that dialogue has closed; never replace
    // a different screen or notify a different save about a stale request.
    if (loaded[b.id]) return show(loaded[b.id]);
    const deferredCurrent = () => current() && !uiOpen();
    return fetchBook(b.id).then(m => { if (deferredCurrent()) show(m); }, () => { if (deferredCurrent()) toast('That record could not be fetched. Try again in a moment.', 'bad'); });
  };
  let calm = 0, turn = null; // the book whose next chapter is about to offer itself
  const giver = b => npcMark(b.giver).label;
  return {
    jobs, deeds: Object.fromEntries(KINDS.map(k => [k, [1, ['traders', 3]]])), isSagaKind,
    spent: kind => isSagaKind(kind) && (!written(locate(kind).book.id) || !S.isNext(G.flags, kind)),
    offers: () => open().map(b => ({ b, kind: S.nextKind(G.flags, b.id) })).filter(o => o.kind !== running()).map(({ b, kind }) => { const { chapter } = locate(kind); return { kind, title: chapter.title, act: chapter.act, hint: chapter.hint, giver: b.giver }; }),
    finished: () => BOOKS.flatMap(b => b.chapters.slice(0, S.bookState(G.flags, b.id).done).map((c, n) => ({ kind: `sg_${b.id}${n + 1}`, title: c.title, act: c.act }))),
    // Dropped at the job board, a chapter keeps its place; says who is holding it
    setAside(kind, i) { if (!isSagaKind(kind) || !S.setAside(G.flags, kind, i)) return ''; turn = null; return giver(locate(kind).book); },
    services(id, busy) {
      const flags = G.flags;
      return open().filter(b => b.giver === id).map(b => { const s = S.bookState(G.flags, b.id), c = b.chapters[Math.min(s.done, b.chapters.length - 1)];
        return { t: s.done || s.aside ? `${b.title}: ${c.title}` : b.title, note: busy ? 'After your current job' : b.record ? 'From Corrin’s shelf' : 'The Long Lane', off: busy, f: later(() => offer(b, flags)) }; });
    },
    // Lines a finished book leaves with people in the city; the latest book has the word. A book not here yet is fetched for the next time
    greet(id) {
      for (const b of BOOKS.filter(b => written(b.id) && S.finished(G.flags, b.id)).reverse()) {
        if (!loaded[b.id]) { fetchBook(b.id).catch(() => {}); continue; }
        const line = loaded[b.id].greets?.[id], t = line && S.said(line, ctx(b.id)); if (t) return t;
      }
    },
    chapterDone(kind) { const w = locate(kind); if (w && S.isOpen(G.flags, w.book.id)) turn = { book: w.book.id, flags: G.flags }; },
    // One call when a book opens, and after a chapter one question about going on, on whatever world the player is
    update(dt, quiet) {
      if (quiet || running() || uiOpen() || G.prologueActive || !G.player?.alive || G.heat > 0 || (G.mode !== 'foot' && G.mode !== 'fly') || G.skip || G.crossing) { calm = 0; return; }
      if (turn && turn.flags !== G.flags) { calm = 0; turn = null; }
      const b = turn && BOOK[turn.book];
      if (b) {
        if ((calm += dt) < 4) return; calm = 0; const flags = turn.flags; turn = null; const kind = S.nextKind(flags, b.id); if (!canBegin(kind, flags)) return;
        document.exitPointerLock?.(); const c = locate(kind).chapter;
        return choose(b.title, c.act, c.hint, [{ t: c.title, note: 'Go on', f: later(() => begin(kind, flags)) }, { t: `Later. ${giver(b)} keeps the place`, f: later() }]);
      }
      const all = S.readSaga(G.flags), fresh = open().find(b => !all.heard.includes(b.id) && !S.bookState(G.flags, b.id).done);
      if (!fresh) { calm = 0; return; }
      if ((calm += dt) < 14) return;
      calm = 0; S.hear(G.flags, fresh.id); ui.banner(fresh.title, `${giver(fresh)} has word for you`, 'narrative'); G.api.radio(...fresh.call); G.api.save();
    },
    // Book modules already here, for tests and for people who will be greeted
    load: fetchBook,
  };
}
