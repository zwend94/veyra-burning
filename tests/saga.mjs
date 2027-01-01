// The Long Lane without a browser: the contract in saga-books.js, the saved record, and every written book read from its first
// page to its last by several readers, who between them must give every answer the contract promises.
//   node tests/saga.mjs            everything        node tests/saga.mjs lanterns     one book, whether or not it is in WRITTEN yet
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { BOOKS, BOOK, KINDS, kindOf, locate, isSagaKind } = await imp('saga-books.js');
const S = await imp('saga-state.js'), { STANDS, SKY, stand, sky } = await imp('saga-places.js'), { G, V3 } = await imp('core.js');
const { LOOKS, makePerson } = await imp('people.js'), { VEH } = await imp('ships.js'), { WRITTEN } = await imp('saga.js'), saves = await imp('saves.js');
const only = process.argv[2], ok = t => console.log('ok saga: ' + t);
const cvDone = (picks = {}, resolution = 'open') => ({ v: 1, done: ['cv_arrivals', 'cv_kharuun', 'cv_elyndra', 'cv_chandra', 'cv_habes', 'cv_margin', 'cv_table', 'cv_lane'], picks, resolution });

// ---------------------------------------------------------------- the contract
{
  assert.equal(new Set(BOOKS.map(b => b.id)).size, BOOKS.length); assert.equal(new Set(KINDS).size, KINDS.length);
  const before = new Set(['cv']);
  for (const b of BOOKS) {
    assert(b.needs.length && b.needs.every(n => n === 'cv' || BOOK[n]), b.id + ' needs an earlier book');
    assert(b.chapters.length >= 3 && b.chapters.every(c => c.steps >= 3 && c.steps < 40 && c.reward > 0 && c.title && c.hint), b.id + ' chapters');
    assert.equal(Object.keys(b.picks).at(-1), 'ending', b.id + ' ends with its ending');
    for (const [k, v] of Object.entries(b.sum)) for (const x of Object.keys(v)) assert(b.picks[k]?.includes(x), `${b.id}: sum names ${k}.${x}`);
    for (const [id] of b.people) assert(id.startsWith('sg-'), id);
    before.add(b.id);
  }
  // every book can be reached from the Convergence, and nothing waits for itself
  const read = new Set(['cv']); for (let grew = true; grew;) { grew = false; for (const b of BOOKS) if (!read.has(b.id) && b.needs.every(n => read.has(n))) { read.add(b.id); grew = true; } }
  assert.equal(read.size, BOOKS.length + 1);
  ok(`${BOOKS.length} books, ${KINDS.length} chapters, ${BOOKS.reduce((n, b) => n + b.chapters.reduce((m, c) => m + c.steps, 0), 0)} steps, all within reach of the Convergence`);
}
// Repeated narrative cast mounting must clean owned cloth/figure resources without
// touching the templates used by subsequent actors. Count actual Three dispose events.
{
  const { releaseCampaignActor } = await imp('campaign-kit.js');
  const { Group } = await import('three');
  const root = new Group(), look = { ...LOOKS.marsh, coat: 0x5a6a6a, hero: true };
  const survivor = makePerson(look);
  root.add(survivor);
  const shared = survivor.userData.j.head.children[0].geometry;
  const material = survivor.userData.j.head.children[0].material;
  let sharedDisposals = 0, materialDisposals = 0, disposals = 0, releases = 0;
  shared.addEventListener('dispose', () => sharedDisposals++);
  material.addEventListener('dispose', () => materialDisposals++);
  for (let i = 0; i < 8; i++) {
    const g = makePerson(look); root.add(g);
    assert(g.userData.cloth, 'moving coat must own its clone');
    const cloth = g.userData.j.hips.children[0].geometry;
    assert.notEqual(cloth, survivor.userData.j.hips.children[0].geometry);
    assert.equal(g.userData.j.head.children[0].geometry, shared, 'head remains shared');
    cloth.addEventListener('dispose', () => disposals++);
    // Witness the figure lease contract; this native harness does not stream a GLB.
    assert(!g.userData.figure);
    g.userData.figure = { release() { releases++; } };
    releaseCampaignActor(g);
    releaseCampaignActor(g);
    assert.equal(root.children.length, 1);
    assert.equal(g.parent, null);
  }
  assert.equal(disposals, 8); assert.equal(releases, 8);
  assert.equal(sharedDisposals, 0); assert.equal(materialDisposals, 0);
  releaseCampaignActor(survivor);
  assert.equal(root.children.length, 0);
  ok('8 cast mounts/releases: cloth disposed and figure lease released once, shared geometry/material retained');
}
// Deferred dialogue actions must never restart a spent chapter or act on another save.
{
  const { createSaga } = await imp('saga.js');
  const save = Object.fromEntries(['flags', 'mode', 'prologueActive', 'player', 'heat', 'skip', 'crossing'].map(k => [k, G[k]]));
  let menu, active = null; const starts = [];
  const H = { choose: (who, title, line, opts) => { menu = opts; }, converse: (pages, done) => done?.(), later: f => () => f?.(),
    toast: () => {}, npcMark: id => ({ label: id }), makeJob: kind => ({ kind }), startJob: j => { starts.push(j); return true; }, uiOpen: () => false, running: () => active };
  try {
    const flags = { convergence: cvDone() }, first = kindOf('lanterns', 0), second = kindOf('lanterns', 1), third = kindOf('lanterns', 2);
    Object.assign(G, { flags, mode: 'foot', prologueActive: false, player: { alive: true }, heat: 0, skip: null, crossing: false });
    const saga = createSaga(H); await saga.load('lanterns');
    const service = () => saga.services('odessa', false).find(o => o.t === 'Lantern Section');
    service().f(); assert(menu.length > 1); const accept = menu[0].f;
    active = 'another-job'; accept(); assert.equal(starts.length, 0); active = null;
    G.prologueActive = true; accept(); assert.equal(starts.length, 0); G.prologueActive = false;
    accept(); assert.equal(starts[0].kind, first, 'ordinary eligible acceptance still starts the exact chapter');
    const previousService = service().f;
    G.flags = JSON.parse(JSON.stringify(flags)); menu = null; previousService(); assert.equal(menu, null, 'old service cannot open in another save');
    accept(); assert.equal(starts.length, 1, 'old dialogue cannot start in another save');
    G.flags = flags; assert(S.finish(flags, first)); assert(saga.spent(first));
    accept(); assert.equal(starts.length, 1, 'spent chapter callback cannot start a job eligible for reward');
    saga.chapterDone(first); saga.update(4, false); assert(menu?.length); const next = menu[0].f;
    next(); assert.equal(starts[1].kind, second, 'automatic continuation starts the next chapter');
    assert(S.finish(flags, second)); next(); assert.equal(starts.length, 2, 'automatic continuation rejects a spent chapter');
    saga.chapterDone(second); G.flags = JSON.parse(JSON.stringify(flags)); menu = null; saga.update(4, false);
    assert.equal(menu, null, 'pending automatic offer belongs to its original save');
    G.flags = flags; assert.equal(S.nextKind(flags, 'lanterns'), third);
    ok('deferred offers revalidate saga chapter, campaign record, prologue and active-job state; ordinary choices still advance');
  } finally { Object.assign(G, save); }
}

// Cold book loading must not replace a newer screen, replay an older chapter,
// or report an obsolete load error after switching save slots. Inject only the
// import promise; real book binding, offer and UI handoff remain unchanged.
{
  const { createSaga } = await imp('saga.js'), book = await imp('saga-lanterns.js');
  const saved = Object.fromEntries(['flags', 'mode', 'prologueActive', 'player', 'heat', 'skip', 'crossing'].map(k => [k, G[k]]));
  const first = kindOf('lanterns', 0), starts = [], messages = [], toasts = [];
  let screen = null;
  const H = { choose: (who, title, line, opts) => { messages.push(title); screen = { title, opts }; },
    converse: (pages, done) => done?.(), later: f => () => f?.(), toast: (...x) => toasts.push(x),
    npcMark: id => ({ label: id }), makeJob: kind => ({ kind }), startJob: j => { starts.push(j); return true; }, uiOpen: () => !!screen, running: () => null };
  const fresh = () => { Object.assign(G, { flags: { convergence: cvDone() }, mode: 'foot', prologueActive: false, player: { alive: true }, heat: 0, skip: null, crossing: false }); screen = { title: 'Odessa service menu' }; };
  const cold = () => {
    let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
    const saga = createSaga(H, () => promise);
    const service = () => saga.services('odessa', false).find(o => o.t === 'Lantern Section').f();
    return { saga, service, resolve: () => resolve(book), reject: () => reject(Error('fixture network failure')) };
  };
  try {
    fresh(); let q = cold(), pending = q.service();
    const unrelated = { title: 'Unrelated merchant conversation' }; screen = unrelated; q.resolve(); await pending;
    assert.equal(screen, unrelated); assert.equal(messages.length, 0); assert.equal(starts.length, 0);
    // Retrying now that the module is cached must still replace its own source
    // dialogue synchronously, which is open while the real click callback runs.
    screen = { title: 'Odessa service menu' }; q.service();
    assert.equal(screen.title, 'Lantern Section'); assert.equal(messages.length, 1);
    screen.opts[0].f(); assert.equal(starts[0].kind, first);
    fresh(); q = cold(); pending = q.service(); screen = null; q.resolve(); await pending;
    assert.equal(screen.title, 'Lantern Section', 'an unobstructed cold offer still loads and opens');
    assert.equal(messages.length, 2);
    fresh(); q = cold(); pending = q.service(); screen = null; assert(S.finish(G.flags, first)); q.resolve(); await pending;
    assert.equal(screen, null); assert.equal(starts.length, 1, 'a pending first-chapter offer does not silently start a different chapter');
    fresh(); q = cold(); pending = q.service(); const newest = q.service(); screen = null; q.resolve(); await Promise.all([pending, newest]);
    assert.equal(messages.length, 3, 'repeated pending requests share a load but show the latest offer only');
    fresh(); q = cold(); pending = q.service(); screen = null; G.flags = { convergence: cvDone() }; q.reject(); await pending;
    assert.equal(toasts.length, 0, 'a load error from the previous save is silent');
    fresh(); q = cold(); pending = q.service(); screen = unrelated; q.reject(); await pending;
    assert.equal(toasts.length, 0, 'a stale error does not interrupt newer dialogue');
    fresh(); q = cold(); pending = q.service(); screen = null; q.reject(); await pending;
    assert.equal(toasts.length, 1, 'a current load failure still reports the retry message');
    assert.match(toasts[0][0], /Try again/);
    fresh(); q = cold(); pending = q.service(); screen = null; G.flags = { convergence: cvDone() }; q.resolve(); await pending;
    assert.equal(screen, null, 'a resolved book from another save is silent');
    ok('cold saga imports respect newer screens, exact chapter, save ownership and latest request; cached handoffs and current error notification preserved');
  } finally { Object.assign(G, saved); }
}

// ---------------------------------------------------------------- the record
{
  const f = { convergence: cvDone() }, first = kindOf('lanterns', 0);
  assert.deepEqual(S.openBooks({}).map(b => b.id), []); assert.deepEqual(S.openBooks(f).map(b => b.id), ['lanterns', 'rooms', 'shift']);
  assert(!S.finish(f, kindOf('lanterns', 1)) && !S.finish(f, kindOf('lull', 0)) && S.finish(f, first) && !S.finish(f, first));
  assert(S.pick(f, 'lanterns', 'perr', 'open') && !S.pick(f, 'lanterns', 'perr', 'kept') && !S.pick(f, 'lanterns', 'perr', 'nonsense') && !S.pick(f, 'lanterns', 'nobody', 'open'));
  assert(S.setAside(f, kindOf('lanterns', 1), 3) && S.bookState(f, 'lanterns').aside === 3 && !S.setAside(f, first, 2));
  for (let n = 1; n < 4; n++) assert(S.finish(f, kindOf('lanterns', n)));
  assert(!S.finish(f, kindOf('lanterns', 4)), 'no last chapter without an ending'); assert(S.pick(f, 'lanterns', 'ending', 'hold') && S.finish(f, kindOf('lanterns', 4)));
  assert(S.finished(f, 'lanterns') && S.openBooks(f).some(b => b.id === 'fleet')); assert.equal(S.nextKind(f, 'lanterns'), null);
  const kept = JSON.parse(JSON.stringify(f.saga)); assert.deepEqual(S.cleanSaga(kept), f.saga, 'a clean record is left alone');
  assert.equal(S.cleanSaga(null), null); assert.equal(S.cleanSaga({ v: 2 }), null);
  const bad = S.cleanSaga({ v: 1, books: { lanterns: { done: 99, picks: { perr: 'gone', roster: 'rested' }, aside: 400 }, school: 7, nowhere: { done: 1 } }, heard: ['lanterns', 'nowhere'] });
  assert.deepEqual(bad, { v: 1, books: { lanterns: { done: 4, picks: { roster: 'rested' } } }, heard: ['lanterns'] }, 'damage is dropped piece by piece, and no ending means not finished');
  const up = saves.upgrade({ v: 2, story: 1, flags: { convergence: cvDone(), saga: { ...kept, books: { ...kept.books, school: 'x' } } } }, VEH); assert.deepEqual(up.flags.saga, f.saga, 'Format 2 keeps the record');
  assert(!('saga' in saves.upgrade({ v: 2, story: 1, flags: {} }, VEH).flags), 'an older save gains nothing');
  assert.equal(S.leaning({}), 'even');
  ok('opening order, answers written once, chapters set aside, damage dropped, Format 2 kept');
}

// ---------------------------------------------------------------- reading a book
const BAN = /hyperspace|lightsab|\bdroids?\b|the force\b|\bjedi\b|\bsith\b|stormtroop|\bjacen\b|\bthrawn\b|\bskywalker\b|\bpadawan\b|\bmidichlor|death star|\bblasters? bolt|the hush (?:is|was|means)\b|\bthe Burning\b/i;
const pageLike = v => Array.isArray(v) && v.length >= 2 && v.length <= 4 && typeof v[0] === 'string' && typeof v[1] === 'string';
// A kit that reads instead of playing. It answers as `taste` says and writes down everything it was shown
function reader(id, flags, taste, seen) {
  const ctx = { flags, book: id, member: [] }, fits = w => { if (w) lintWhen(id, w); return S.fits(w, ctx); }, say = l => { if (l) line(id, l[0], l[1], seen); };
  const lines = pages => { assert(Array.isArray(pages), `${id}: pages must be a list`); let any = 0; for (const p of pages) { assert(pageLike(p), `${id}: not a page ${JSON.stringify(p)?.slice(0, 120)}`); line(id, p[0], p[1], seen); reply(p[2]); if (fits(p[3])) any++; } return any; };
  const reply = r => { if (r == null) return; if (typeof r === 'string') return words(id, r, seen); for (const [t, a, c] of r) { words(id, t, seen); if (a) words(id, a, seen); if (c) words(id, c, seen); } assert(r.length > 1, `${id}: a list of replies needs more than one`); };
  const speak = (pages, done) => { lines(pages); done?.(); };
  const does = run => (typeof run === 'function' ? run : next => speak(run || [], next));
  const decide = (key, [who, text, list], next) => {
    line(id, who, text, seen); assert(BOOK[id].picks[key], `${id}: unknown decision ${key}`); assert(list.length > 1, `${id}.${key} needs a real choice`);
    for (const [v, t, n, pages, when] of list) { assert(BOOK[id].picks[key].includes(v), `${id}.${key}: unknown answer ${v}`); words(id, t, seen); if (n) words(id, n, seen); if (pages) lines(pages); (seen.offered[key] ||= new Set()).add(v); }
    const open = list.filter(o => fits(o[4])); assert(open.length > 0, `${id}.${key}: nothing can be answered`);
    const had = S.bookState(flags, id).picks[key], v = had || taste(key, open.map(o => o[0]));
    if (!had) assert(S.pick(flags, id, key, v), `${id}.${key} was not recorded`); seen.picked[key] = v; seen.order.push(key); next?.();
  };
  const weigh = (pages, key, choice, after) => next => speak(pages, () => decide(key, choice, () => speak(after || [], next)));
  const spotted = (zone, f) => { const p = f(); assert(p && [p.x, p.y, p.z].every(Number.isFinite), `${id}: no such place in ${zone}`); return p; };
  const at = (zone, place, i = 0, dx = 0, dz = 0) => () => { const [x, y, z] = stand(zone, place, i); assert(Math.hypot(dx, dz) < 6, `${id}: ${place} is only surveyed to 6 m`); return V3(x + dx, y, z + dz); };
  const skyAt = (zone, i = 0, dx = 0, dy = 0, dz = 0) => () => { const [x, y, z] = sky(zone, i); return V3(x + dx, y + dy, z + dz); };
  const base = (verb, text, zone, run, o = {}) => { words(id, text, seen); assert(text.length < 100, `${id}: objective too long: ${text}`); if (zone) assert(STANDS[zone] || SKY[zone] || zone === 'space', `${id}: unknown zone ${zone}`); seen.verbs.add(verb); if (zone) seen.zones.add(zone); for (const k of ['radio', 'radioWon', 'radioLost', 'radioLow', 'radioSeen']) if (o[k]) { assert(o[k].length === 2, `${id}: ${k} is [who, line]`); say(o[k]); } return { cp: true, text, verb, zone, run }; };
  const troops = list => { for (const [look, n = 1] of list || []) assert(['wisp', 'silencer', 'duelist', 'bulwark', 'marksman', 'baton', 'hookman'].includes(look) || LOOKS[look], `${id}: no such fighter ${look}`), assert(n > 0 && n < 7, `${id}: ${n} of ${look}`); assert((list || []).reduce((n, l) => n + (l[1] || 1), 0) <= 8, `${id}: too many on foot at once`); };
  const ships = list => { for (const [type, n = 1] of list || []) assert(VEH[type], `${id}: no such ship ${type}`), assert(n > 0 && n < 6, `${id}: ${n} of ${type}`); };
  const ground = (z, o) => { assert(STANDS[z], `${id}: ${z} is not ground`); assert(o.at && o.label, `${id}: needs at and label`); spotted(z, o.at); }, air = z => assert(SKY[z], `${id}: ${z} is not open sky`);
  const cast = l => { for (const p of l || []) { assert(LOOKS[p.look], `${id}: no such look ${p.look}`); spotted('', p.at); words(id, p.name || 'x', seen); if (p.pages) lines(p.pages); } };
  return {
    G, V3, step: () => { throw Error(`${id}: use the kit's own verbs`); }, speak, say, decide, weigh, at, sky: skyAt, ground: (z, x, y) => () => V3(x, 0, y), off: (p, x, y, z) => V3(p.x + x, p.y + y, p.z + z), picked: k => S.bookState(flags, id).picks[k], fits, said: l => S.said(l, ctx), leaning: () => S.leaning(flags), lean: () => {}, npcMark: () => ({ pos: V3(), label: '' }), flying: () => true,
    person: (name, at, look, coat, run) => { assert(LOOKS[look], `${id}: no such look ${look}`); assert(run, `${id}: ${name} has nothing to say`); return { label: name, name, at, look, coat, run: does(run), talk: true }; },
    doc: (label, at, pages) => ({ label, at, paper: true, run: next => speak(pages, next) }), thing: (verb, label, at, run) => { words(id, verb, seen); return { label, at, paper: true, run: does(run) }; },
    reachZone: (text, zone) => base('travel', text, zone, done => done()),
    gather: (text, zone, items, o = {}) => { assert(items.length, `${id}: nobody to meet`); const pts = [...items, ...(o.extra || [])].map(i => spotted(zone, i.at)); for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) assert(pts[i].distanceTo(pts[j]) > 1.2, `${id}: two people on one spot: ${text}`); cast(o.extra); return base('meet', text, zone, done => { let n = 0; for (const it of items) it.run(() => n++); assert.equal(n, items.length, `${id}: "${text}" never ends`); done(); }, o); },
    talkCity: (npc, text, run) => base('npc', text, 'city', done => does(run)(done)), ask: (text, run) => base('ask', text, null, done => does(run)(done)),
    flyTo: (text, zone, at, o) => { air(zone); spotted(zone, at); assert(o.label && o.r >= 60 && o.hold > 0, `${id}: flyTo needs label, r and hold`); return base('fly', text, zone, done => (o.pages ? does(typeof o.pages === 'function' && !o.pages.length ? o.pages() : o.pages)(done) : done()), o); },
    fight: (text, o) => { ground(o.zone, o); troops(o.foes); troops(o.allies); return base('fight', text, o.zone, d => d(), o); },
    dogfight: (text, o) => { air(o.zone); spotted(o.zone, o.at); ships(o.foes); ships(o.allies); if (o.guard) assert(VEH[o.guard.type] && o.guard.name, `${id}: guard`); return base('dogfight', text, o.zone, d => d(), o); },
    course: (text, zone, marks, o = {}) => { air(zone); assert(marks.length > 2, `${id}: a course needs three marks`); marks.forEach(m => spotted(zone, m)); return base('course', text, zone, d => d(), o); },
    escort: (text, o) => { air(o.zone); spotted(o.zone, o.from); spotted(o.zone, o.to); const d0 = o.from().distanceTo(o.to()); assert(d0 > 700 && d0 / (o.speed || 26) < 130, `${id}: an escort of ${Math.round(d0)} m at ${o.speed || 26} m/s is too short or too long`); assert(VEH[o.ship.type] && o.ship.name, `${id}: ship`); ships(o.allies); for (const [p, list, r] of o.waves || []) { assert(p > 0 && p < .9); ships(list); say(r); } for (const r of Object.values(o.radio || {})) say(r); return base('escort', text, o.zone, d => d(), { ...o, radio: null }); },
    hold: (text, o) => { ground(o.zone, o); assert(o.secs >= 15 && o.secs <= 120, `${id}: hold ${o.secs}`); troops(o.allies); for (const [t, list, r] of o.waves || []) { assert(t < o.secs); troops(list); say(r); } return base('hold', text, o.zone, d => d(), o); },
    duel: (text, o) => { if (o.foe.ship) { air(o.zone); assert(VEH[o.foe.ship]); } else ground(o.zone, { label: 'x', ...o }); assert(o.foe.name && o.pages, `${id}: a duel has a name and something to say`); return base('duel', text, o.zone, done => does(o.pages)(done), o); },
    dash: (text, o) => { spotted(o.zone, o.from); spotted(o.zone, o.to); const d = o.from().distanceTo(o.to()); assert(o.label && d > 25 && d / o.secs < (o.foot ? 6.5 : 130), `${id}: ${Math.round(d)} m in ${o.secs} s`); return base('dash', text, o.zone, x => x(), o); },
    quiet: (text, o) => { if (o.foot) ground(o.zone, o); else { air(o.zone); spotted(o.zone, o.at); } assert(o.secs >= 3 && o.secs <= 30 && o.label); return base('quiet', text, o.zone, done => (o.pages ? does(o.pages)(done) : done()), o); },
    tail: (text, o) => { air(o.zone); assert(o.name && o.path.length > 1); o.path.forEach(p => spotted(o.zone, p)); return base('tail', text, o.zone, d => d(), o); },
    fork: make => { const s = make(); return { ...s, fork: true }; },
  };
}
const words = (id, t, seen) => { assert.equal(typeof t, 'string', `${id}: not words ${JSON.stringify(t)}`); assert(t.trim(), `${id}: empty words`); assert(!BAN.test(t), `${id}: ${t}`); assert(!/undefined|\[object|TODO|—|–/.test(t), `${id}: ${t}`); seen.words.add(t); };
const line = (id, who, t, seen) => { assert(who.length < 40, `${id}: ${who}`); words(id, t, seen); assert(t.length <= 420, `${id}: a line of ${t.length} characters: ${t.slice(0, 80)}`); seen.lines++; };
const KNOWN = new Set(['done', 'lean', 'hush', 'away', 'member', 'not']);
const CV = (await imp('convergence-state.js'));
const lintWhen = (id, w) => { for (const [k, v] of Object.entries(w)) { if (k === 'not') { lintWhen(id, v); continue; } if (k === 'done') { for (const x of [].concat(v)) assert(x === 'cv' || BOOK[x], `${id}: done ${x}`); continue; } if (KNOWN.has(k)) continue; const [b, key] = k.includes('.') ? k.split('.') : [id, k], legal = b === 'cv' ? (key === 'ending' ? CV.RESOLUTIONS : CV.PICKS[key]) : BOOK[b]?.picks[key]; for (const x of [].concat(v)) assert(legal?.includes(x), `${id}: a condition nobody can meet: ${k} = ${x}`); } };
// which books may already be read when this one is
const earlier = id => { const out = new Set(), add = i => { for (const n of BOOK[i]?.needs || []) if (!out.has(n)) { out.add(n); add(n); } }; add(id); return out; };

async function readBook(id) {
  const b = BOOK[id], mod = (await imp(`saga-${id}.js`)).default, all = { offered: {}, picked: {}, verbs: new Set(), zones: new Set(), words: new Set(), lines: 0 }, answers = {};
  const width = Math.max(...Object.values(b.picks).map(v => v.length));
  // a record can be opened late, when Corrin is missing (after lull) or gone for good (after lamps): those readings come last
  const lost = b.record ? ['lull', 'lamps'].map(l => [...earlier(l), l].filter(x => x !== 'cv' && x !== id)) : [];
  for (let pass = 0; pass < width * (2 + 2 * lost.length); pass++) {
    const read = [...new Set([...earlier(id), ...(lost[Math.floor(pass / width / 2) - 1] || [])])].filter(x => x !== 'cv');
    const flags = { convergence: cvDone(Object.fromEntries(Object.entries(CV.PICKS).map(([k, v]) => [k, v[pass % v.length]])), CV.RESOLUTIONS[pass % 5]) };
    // earlier books read, each answered in turn
    flags.saga = { v: 1, heard: [], books: Object.fromEntries(read.map((x, i) => [x, { done: BOOK[x].chapters.length, picks: Object.fromEntries(Object.entries(BOOK[x].picks).map(([k, v]) => [k, v[(pass + (pass >= width ? i : 0)) % v.length]])) }])) };
    const seen = { ...all, order: [], picked: {} }, before = all.lines;
    const book = mod(reader(id, flags, (key, open) => { const v = b.picks[key][pass % b.picks[key].length]; return open.includes(v) ? v : open[0]; }, seen));
    assert.equal(book.chapters.length, b.chapters.length, `${id}: ${book.chapters.length} chapters written, ${b.chapters.length} promised`);
    if (book.offer) for (const p of book.offer) { assert(pageLike(p)); line(id, p[0], p[1], seen); }
    b.chapters.forEach((c, n) => {
      const steps = book.chapters[n](); assert.equal(steps.length, c.steps, `${id} chapter ${n + 1}: ${steps.length} steps written, ${c.steps} promised`);
      const again = book.chapters[n](); assert.deepEqual(again.map(s => s.fork ? '' : s.text), steps.map(s => s.fork ? '' : s.text), `${id} chapter ${n + 1} is not the same twice`);
      for (const s of steps) { let done = 0; s.run(() => done++); assert.equal(done, 1, `${id}: "${s.text}" ended ${done} times`); }
      const log = book.log?.[n]; assert(log, `${id} chapter ${n + 1} leaves nothing in the log`); const t = S.said(log, { flags, book: id, member: [] }); assert(t, `${id}: no log line fits chapter ${n + 1}`); words(id, t, seen);
      assert(S.finish(flags, kindOf(id, n)), `${id} chapter ${n + 1} does not finish`);
    });
    assert(S.finished(flags, id)); assert.deepEqual(new Set(seen.order), new Set(Object.keys(b.picks)), `${id}: decisions asked ${[...new Set(seen.order)]}`);
    for (const v of b.picks.ending) assert(book.endings?.[v], `${id}: no name for the ending ${v}`);
    for (const [k, list] of Object.entries(book.greets || {})) { const t = S.said(list, { flags, book: id, member: [] }); if (t) words(id, t, seen); }
    for (const [k, vs] of Object.entries(book.bonds || {})) for (const [v, l] of Object.entries(vs)) { assert(b.picks[k]?.includes(v), `${id}: bond ${k}.${v}`); for (const [who, n] of l) assert(who.startsWith('sg-') || who.startsWith('cv-'), who), assert(Math.abs(n) <= 40); }
    for (const [k, v] of Object.entries(seen.picked)) (answers[k] ||= new Set()).add(v); all.lines = seen.lines - 0;
  }
  for (const [k, vs] of Object.entries(b.picks)) assert.deepEqual([...answers[k] || []].sort(), [...vs].sort(), `${id}.${k}: not every answer can be given`);
  assert(all.verbs.size >= (b.record ? 4 : 6), `${id}: only ${[...all.verbs]}`); assert(all.zones.size >= (b.record ? 2 : 3), `${id}: only in ${[...all.zones]}`);
  ok(`${id}: ${b.chapters.length} chapters read ${width * (2 + 2 * lost.length)} times, ${all.words.size} different lines, every answer given, ${all.verbs.size} kinds of step in ${all.zones.size} zones`);
}
if (!only || only === 'lull') {
  const { WATERLINE_OPERATION } = await imp('waterline-fleet.js');
  const { default: mod, musterRelief } = await imp('saga-lull.js');
  const records = [
    [null, undefined],
    [{ ended: false, winner: null }, undefined],
    [{ ended: true, winner: 'dominion' }, undefined],
    [{ ended: true, winner: 'kindling', settlement: 'partial' }, undefined, /partial convoy report/],
    [{ ended: true, winner: 'kindling', settlement: 'public' }, 'Waterline Relief One', /public receipt/],
    [{ ended: true, winner: 'kindling', settlement: 'witnesses' }, 'Waterline Witness Flight', /witnessed Waterline receipt/],
  ];
  for (const [record, ship, briefing] of records) {
    const flags = Object.freeze({ militaryOperations: Object.freeze({ [WATERLINE_OPERATION]: Object.freeze(record) }) });
    const before = JSON.stringify(flags), relief = musterRelief(flags);
    assert.equal(relief?.ship, ship);
    if (briefing) assert.match(relief.briefing, briefing); else assert.equal(relief, undefined);
    let pages, finished = 0;
    const book = mod({ G: { flags }, at() {}, sky() {}, speak: (rows, next) => { pages = rows; next(); },
      person: (name, _at, _look, _coat, run) => ({ name, run }), gather: (_text, _zone, items) => items,
      doc() {}, weigh() {}, hold() {}, quiet() {}, ask() {}, fork() {},
      escort: (_, o) => o });
    const muster = book.chapters[3]()[1].find(item => item?.name === 'Imka Rool');
    muster.run(() => finished++);
    assert.equal(finished, 1, 'muster conversation completes exactly once');
    assert.equal(pages.filter(row => row[1] === relief?.briefing).length, briefing ? 1 : 0);
    const escort = book.chapters[4]()[1];
    assert.deepEqual(escort.allies, ship ? [['stiletto', 1, ship]] : []);
    assert.equal(escort.radio.start[0], ship || 'Sim');
    assert.equal(JSON.stringify(flags), before, 'reading and narrating the receipt never mutates the Waterline record');
  }
  // Exercise the real Format-2 operation normalizer as well as the pure read.
  const { registerOrbit, registerPlanet, orbitFor, surfaceFor } = await imp('universe.js');
  if (!orbitFor('kharuun-orbit')) registerOrbit({ zone:'kharuun-orbit' });
  if (!surfaceFor('kharuun')) registerPlanet({ zone:'kharuun', orbit:'kharuun-orbit' });
  const { registerWaterlineOperation } = await imp('kharuun-operation.js');
  const { startMilitaryOperation } = await imp('military-operations.js');
  registerWaterlineOperation();
  for (const settlement of ['public','witnesses','partial',null]) {
    const base = startMilitaryOperation(WATERLINE_OPERATION);
    const record = settlement ? { ...base, ended:true, winner:'kindling', settlement } : null;
    if (record) for (const objective of settlement === 'partial' ? ['picket'] : ['picket','mast','approach']) record.objectives[objective] = 'kindling';
    const flags = record ? { militaryOperations:{ [WATERLINE_OPERATION]:record } } : {};
    const restored = saves.upgrade({ v:2, story:1, flags:JSON.parse(JSON.stringify(flags)) }, VEH).flags;
    assert.deepEqual(musterRelief(restored), musterRelief(flags), 'save upgrade preserves the read-only relief consequence');
  }
  ok('saved Waterline receipts supply one relief fighter; incomplete, lost and partial operations keep the standard escort');
}
if (!only || only === 'lanterns') {
  const mod = (await imp('saga-lanterns.js')).default;
  const { offer } = mod({});
  const terms = offer.slice(0, -1).filter(p => p[3]);
  for (const resolution of [...CV.RESOLUTIONS, null]) {
    const ctx = { flags: { convergence: cvDone({}, resolution) }, book: 'lanterns' };
    assert.equal(S.nextKind(ctx.flags, ctx.book), 'sg_lanterns1');
    assert.equal(terms.filter(p => S.fits(p[3], ctx)).length, resolution ? 1 : 0);
  }
  ok('Lantern briefing acknowledges each passage resolution and opens on older saves without one');
}
for (const id of only ? [only] : WRITTEN) await readBook(id);
if (!only) for (const id of WRITTEN) for (const n of BOOK[id].needs) assert(n === 'cv' || WRITTEN.includes(n), `${id} is open but ${n}, which it needs, is not written`);
assert(isSagaKind('sg_lull1') && !isSagaKind('sg_nowhere1') && locate('sg_lull2').n === 1);
if (!only) { // the register leaves nothing out: every existing mission has a disposition, every catalogue campaign a place
  const { readFile } = await import('node:fs/promises'), json = async f => JSON.parse(await readFile(new URL(`../docs/data/${f}.json`, import.meta.url)));
  const reg = await json('saga-register'), old = await json('mission-conversion'), cat = await json('galactic-campaign-catalogue');
  for (const m of old.missions) assert(['retain', 'rewrite', 'reskin', 'relocate', 'consolidate', 'side-quest', 'replace', 'retire'].includes(reg.existing[m.sourceGroup]?.disposition), `${m.existingContentId} has no disposition`);
  const roles = new Set(['primary-campaign', 'supporting-chapter', 'companion-or-faction', 'planetary-side-quest', 'repeatable-activity']);
  for (const m of old.missions) assert(roles.has(reg.missionRoles[m.existingContentId] ?? reg.existing[m.sourceGroup].role), `${m.existingContentId} has no role`);
  for (const id of Object.keys(reg.missionRoles)) assert(old.missions.some(m => m.existingContentId === id), `${id} is not in the mission ledger`);
  const ids = new Set(cat.campaigns.map(c => c.id)); for (const [c, b] of Object.entries(reg.adapted)) assert(ids.has(c) && BOOK[b], `${c} -> ${b}`);
  assert.deepEqual([...new Set(Object.values(reg.adapted))].sort(), BOOKS.map(b => b.id).sort(), 'every book adapts a roadmap campaign');
  const catalogue = new Map(cat.campaigns.map(c => [c.id, c]));
  function anchor(c, seen = new Set()) {
    assert(c && !seen.has(c.id), 'Catalogue consolidation must lead to a registered parent');
    if (reg.adapted[c.id]) return reg.adapted[c.id];
    const parent = c.creativeReview?.consolidatedInto;
    if (!parent) return reg.branches[c.saga];
    seen.add(c.id);
    return anchor(catalogue.get(parent), seen);
  }
  for (const c of cat.campaigns) assert(BOOK[anchor(c)], `${c.id} has no place`);
  assert.equal(anchor(catalogue.get('the-room-we-borrowed')), 'lastlamps');
  assert.equal(anchor(catalogue.get('the-letter-in-reserve')), 'company');
  assert.equal(anchor(catalogue.get('the-last-lease-clerk')), 'heirs');
  const suite = await readFile(new URL('./suite.cjs', import.meta.url), 'utf8'), jobs = /for \(const id of (\[.*?\])\) LIST\.push\(\[`saga-/.exec(suite)[1].match(/\w+/g);
  assert.deepEqual(jobs.sort(), [...WRITTEN].sort(), 'every book a player can open has its browser jobs in tests/suite.cjs');
  for (const b of BOOKS) assert(!BAN.test(JSON.stringify(b)), `${b.id}: its hint or codex names something the canon keeps unsaid`); // codex names nothing forbidden
  ok(`register: ${old.missions.length} existing missions disposed, ${cat.campaigns.length} catalogue campaigns placed, ${Object.keys(reg.adapted).length} of them adapted`);
}
