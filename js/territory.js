// Districts that can be fought over after they are freed. A free district takes a standing arrangement, the
// Dominion now and then comes to take it back, and a defence that is failed or ignored costs one post
// (js/liberation.js holds the posts). State is G.flags.turf = { arr, since, lost, held, officer, threat, next }.
// The schedule runs on jobs finished and seconds played, never on the clock on the wall.
import { helperFor, thin } from './assist.js';
import { G, V3, Kit, rng } from './core.js';
import { roots } from './world.js';
import * as R from './rpg.js';
import { priceHooks } from './commerce.js';
import { spots } from './factionlife.js';
import { note } from './journal.js';
import { audio } from './audio.js';
import { isFree, losePost } from './liberation.js';
import { KEEPERS, ARRANGEMENTS, WARN, HELD, LOST, OFFICERS, TALK, KEEPER_SAYS } from './territory-lines.js';

export const HELD_TOWNS = Object.keys(KEEPERS);
export const GRACE_PLAY = 3600;     // seconds of play before a freed district can be attacked at all
const FIRST_GAP = 3, GAP = { watch: 6, market: 5, cell: 4 }, BASE_GAP = 6;
const NAMES = { halden: 'Halden Deck', glass: 'Glass Market', canopy: 'Canopy Gardens', sump: 'The Sump', anchorage: 'The Anchorage', foundry: 'The Foundry', pier: 'Cinder Pier', collegium: 'Orrery Collegium', keelside: 'Keelside', ward: 'The Quiet Ward' };
export const nameOf = town => G.places?.find(p => p.id === town)?.name || NAMES[town] || town;
const fill = (line, town) => line.replace('$', nameOf(town));

// two differently composed waves. A watch thins them, a market draws more, a cell draws heavier ones
export const WAVES = {
  none: [['trooper', 'trooper', 'baton', 'trooper'], ['officer', 'bulwark', 'marksman', 'wisp']],
  watch: [['trooper', 'trooper', 'baton'], ['officer', 'trooper', 'wisp']],
  market: [['trooper', 'baton', 'trooper', 'wisp'], ['officer', 'bulwark', 'marksman', 'baton']],
  cell: [['bulwark', 'baton', 'trooper'], ['officer', 'bulwark', 'marksman']],
};

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), int = v => Number.isSafeInteger(v) && v >= 0;
const pickMap = (o, ok) => Object.fromEntries(HELD_TOWNS.filter(t => plain(o) && Object.hasOwn(o, t) && ok(o[t])).map(t => [t, o[t]]));
// A damaged record reads as a fresh one, field by field
export function turf() {
  const v = plain(G.flags.turf) ? G.flags.turf : {}, th = v.threat;
  return {
    arr: pickMap(v.arr, a => Object.hasOwn(ARRANGEMENTS, a)), since: pickMap(v.since, int), lost: pickMap(v.lost, k => k === 0 || k === 1 || k === 2),
    held: pickMap(v.held, int), officer: pickMap(v.officer, o => Object.hasOwn(OFFICERS, o)),
    threat: plain(th) && HELD_TOWNS.includes(th.town) && int(th.at) ? { town: th.town, at: th.at } : null, next: int(v.next) ? v.next : null,
  };
}
// the stored record, repaired before anything is written into it
function write() {
  const clean = turf(); if (clean.next === null) delete clean.next; if (!clean.threat) delete clean.threat;
  const v = plain(G.flags.turf) ? G.flags.turf : (G.flags.turf = {});
  for (const k of ['threat', 'next']) delete v[k];
  return Object.assign(v, clean);
}
const jobsDone = () => G.journal?.stats?.jobs | 0;
const played = () => Math.floor(G.journal?.stats?.time || 0);
export const graceOf = (s, town) => (s.arr[town] === 'watch' ? 4 : 3) + (s.officer[town] === 'kindling' ? 1 : 0);
export const gapOf = (s, town) => (GAP[s.arr[town]] || BASE_GAP) + (s.officer[town] === 'go' ? 4 : 0);
export function wavesOf(s, town) {
  const [a, b] = WAVES[s.arr[town] || 'none'];
  return [a.slice(), s.officer[town] === 'orders' ? b.slice(0, -1) : b.slice()];
}

priceHooks.push(m => {
  const t = G.flags.turf?.arr?.[m.place];
  return t === 'market' && isFree(m.place) ? .93 : 1;
});

// spots() keeps clear of prompts and people; keep clear of landing pads too, where a ship would stand on it all
function yard(town, r, n) {
  const pads = G.api.place(town)?.pads || [], all = spots(town, r, n + 30), clear = all.filter(q => !pads.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 17));
  return (clear.length >= n ? clear : all).slice(0, n);
}

// ---------------------------------------------------------------- things to look at
const models = {};
function shape(id) {
  const k = new Kit(), D = 0x34343e, M = 0x565664, A = 0xffa53d;
  if (id === 'relay') { k.box(0, .35, 0, 1, .7, 1, D).box(0, 2.4, 0, .14, 3.6, .14, M); for (const y of [1.4, 2.4, 3.4]) k.box(0, y, 0, .8, .07, .07, M); k.cyl(.5, 2.9, .1, .65, .14, .28, 0xb9b4c4, { rz: -1.2 }).sph(0, 4.4, 0, .22, .22, .22, A, { glow: 3 }).box(0, .45, .52, .6, .22, .04, A, { glow: 1.8 }); }
  else if (id === 'shelter') { for (const x of [-.95, .95]) k.box(x, 1.3, -.7, .22, 2.6, .22, M); k.box(0, 2.7, -.7, 2.2, .22, .3, D).box(0, 1.2, -.82, 1.65, 2.4, .08, 0x1d1d24).box(0, 2.45, -.55, .6, .14, .1, A, { glow: 2.2 }); }
  else if (id === 'market') { for (const x of [-1.2, 1.2]) k.box(x, 1.2, 0, .12, 2.4, .12, M); k.box(0, 2.45, 0, 2.8, .14, 1.4, 0xb04a2c).box(0, 2.55, 0, .9, .14, 1.42, 0xe8d9b0).box(0, .8, 0, 2.4, .14, .9, D); for (const [x, c] of [[-.8, 0x6fbf6a], [-.1, A], [.6, 0x7fe0d0]]) k.box(x, 1.05, 0, .45, .32, .5, c); }
  else if (id === 'watch') { k.box(0, 1.5, 0, .12, 3, .12, M).box(0, 3.15, 0, .36, .4, .36, A, { glow: 2.6 }).box(0, 3.42, 0, .5, .1, .5, D).box(.55, 1.5, 0, .85, .55, .06, D).box(.55, 1.5, .04, .65, .08, .02, A, { glow: 1.2 }); }
  else { k.box(0, 1.6, 0, .1, 3.2, .1, M).box(.55, 2.6, 0, 1, 1.1, .05, 0x8a3a1c).box(.55, 2.6, 0, .4, .4, .09, A, { glow: 1.8 }).box(-.7, .35, 0, .9, .7, .6, 0x4a5a44); }
  return k;
}
function prop(id, pos) {
  const g = (models[id] ||= shape(id).build()).clone(); g.position.copy(pos); roots.city.add(g);
  return { g, remove: () => g.removeFromParent() };
}

// ---------------------------------------------------------------- the module
export function createTerritory(H) {
  const { step, kill, landAt, converse, choose, toast, later, worth, makeJob, startJob, uiOpen, running } = H;
  const defending = () => !!running()?.startsWith('turf_');
  // Only a still-live registered warning can restore a saved defence. This
  // rejects an already-resolved or invalid legacy job without touching other
  // kinds, and allows a legitimate checkpoint retry while the threat remains.
  const spent = kind => typeof kind === 'string' && kind.startsWith('turf_') &&
    (G.flags.won || turf().threat?.town !== kind.slice(5) || !isFree(kind.slice(5)));
  const radio = (who, line) => G.api.radio(who, line);

  function lose(town) {
    const w = write(); if (w.threat?.town !== town) return;
    delete w.threat; w.next = jobsDone() + gapOf(w, town);
    const k = (jobsDone() + HELD_TOWNS.indexOf(town)) % 3;
    if (losePost(town, k)) { w.lost[town] = k; delete w.since[town]; note(`${nameOf(town)}: the Dominion took a post back`); }
    radio('Tamsin', fill(LOST, town)); G.api.save();
  }
  function held(town) {
    const w = write(); if (w.threat?.town !== town) return;
    delete w.threat; w.held[town] = (w.held[town] | 0) + 1; w.next = jobsDone() + 1 + gapOf(w, town);
    note(`${nameOf(town)} held against the Dominion`); G.api.clearHeat?.(); radio('Tamsin', fill(HELD, town)); G.api.save();
  }
  function judge(town, way) {
    const w = write(); w.officer[town] = way;
    if (way === 'go') { R.lean(4, 'mercy'); R.stand('dominion', 2); }
    else if (way === 'kindling') { R.stand('kindling', 4); R.stand('dominion', -3); }
    else { G.credits += 120; toast('Orders sheet sold on. +120 cr', 'good'); }
    note(`${nameOf(town)}: captured officer, ${OFFICERS[way].t.toLowerCase()}`);
  }

  // ---- the defence
  const near = (list, p, r) => list.some(e => e.alive && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < r && Math.abs(e.b.p.y - p.y) < 3);
  const stand = (e, p) => { e.b.p.copy(p); e.b.v.set(0, 0, 0); e.pos.set(p.x, p.y + 1.1, p.z); e.group.position.copy(p); };
  function around(anchor, n, r, lo, hi) {
    const ns = (G.troopNodes?.(anchor, lo, hi) || []).filter(q => Math.abs(q[1] - anchor.y) < 4);
    return Array.from({ length: n }, (_, i) => {
      if (ns.length) { const q = ns.splice(Math.floor(r() * ns.length), 1)[0]; return { x: q[0], y: q[1], z: q[2] }; }
      const a = i / n * 6.283 + .7; return { x: anchor.x + Math.cos(a) * lo, y: anchor.y, z: anchor.z + Math.sin(a) * lo };
    });
  }

  function defence(town, r) {
    const relay = r() < .5, seed = Math.floor(r() * 1e6), s0 = turf(), arr = s0.arr[town], waves = wavesOf(s0, town);
    let at = null, carry = null, decision = null;
    // chosen when first wanted, so the district's walk graph is there
    // the shelter is a short walk from the start: near enough to be followed, far enough to be worth guarding
    const place = () => {
      if (at) return at;
      const [a, ...rest] = yard(town, rng(seed), 40), off = q => Math.abs(Math.hypot(q.x - a.x, q.z - a.z) - 24) + Math.abs(q.y - a.y) * 6;
      return (at = { a, b: rest.sort((p, q) => off(p) - off(q))[0] || a });
    };
    const goal = () => (relay ? place().a : place().b);   // where the officer is held afterwards

    const wave = i => {
      const where = () => (relay ? place().a : i ? place().b : place().a);
      const text = relay ? (i ? 'Second wave. Keep the relay operator standing' : 'Keep the relay standing and break the first wave')
        : i ? 'Hold the shelter door until they give up' : 'Walk the resident to the shelter. They follow you';
      const k = kill(text, {
        cp: true, hot: true, zone: 'city', range: 90, label: relay ? 'Relay' : i ? 'Shelter door' : 'Resident', at: where,
        spawn: (b, s) => {
          const p = place(), rr = rng(seed + 31 + i), mid = relay ? p.a : i ? p.b : V3((p.a.x + p.b.x) / 2, (p.a.y + p.b.y) / 2, (p.a.z + p.b.z) / 2);
          b.clear(); s.d.ward = null; s.d.taken = 0; s.d.home = false;   // leaving the zone keeps the last attempt's things
          if (relay) {
            b.mount(prop('relay', p.a));
            const [op] = b.troops('rebel', 'kindling', [{ x: p.a.x + 1.1, y: p.a.y, z: p.a.z + .4 }], { alert: false });
            if (op) { op.name = 'Relay operator'; op.hullMax = 650; op.hull = i && carry ? Math.min(650, carry + 150) : 650; op.home.set(p.a.x + 1.1, p.a.y, p.a.z + .4); s.d.ward = op; }
          } else {
            b.mount(prop('shelter', p.b));
            const from = i ? p.b : p.a, [q] = b.troops('rebel', 'civil', [{ x: from.x, y: from.y, z: from.z }], { alert: false });
            if (q) { q.name = 'Resident'; q.escort = !i; const gun = q.group.userData?.j?.gun; if (gun) gun.visible = false; if (i) q.home.copy(p.b); s.d.ward = q; }
          }
          if (arr === 'cell') b.troops('rebel', 'kindling', around(mid, 2, rr, 3, 9), { alert: false, escort: true });
          radio(i ? 'Dominion control' : 'Tamsin', i ? 'Second section, go. Bring the heavy.' : relay ? 'That relay is how the street hears. Do not let them have the woman running it.' : 'One of ours is caught out in the open. Get them under a roof.');
          // a friend who knows this district thins the first section, and says so
          const helper = i ? null : helperFor('defence', { place: town }), looks = helper?.effect === 'thin' ? thin(waves[i]) : waves[i];
          if (looks !== waves[i]) toast(`${helper.name}: ${helper.line}`, 'good');   // not the radio: that is carrying the briefing
          return b.troops(looks, 'dominion', around(mid, looks.length, rr, 14, 30));
        },
      });
      const inner = k.tick;
      k.tick = dt => {
        const done = inner(dt), foes = k.d.foes, w = k.d.ward; if (!foes || !w) return false;
        if (w.removed) return false;
        let why = null;
        if (!w.alive) why = relay ? 'The relay went quiet. The street is theirs for now.' : 'The resident did not make it.';
        else if (relay || i) stand(w, w.home);
        if (!why && !relay) {
          // somebody who stays at their elbow takes them, or the door
          k.d.taken = Math.max(0, k.d.taken + (near(foes, i ? place().b : w.b.p, i ? 7 : 5) ? dt : -dt * .5));
          if (k.d.taken > 9) why = i ? 'They got through the shelter door.' : 'They took the resident.';
        }
        if (why) { k.failed = why; lose(town); return false; }
        if (relay) carry = w.hull;
        else if (!i) {
          k.d.home = Math.hypot(w.b.p.x - place().b.x, w.b.p.z - place().b.z) < 7;
          if (k.d.home) w.escort = false;
        }
        return done && (relay || i === 1 || k.d.home);
      };
      k.sub = () => {
        const w = k.d?.ward, foes = k.d?.foes; if (!foes || !w) return '';
        const left = `${foes.filter(e => e.alive).length} left`;
        if (relay) return `${left}. Relay ${Math.max(0, Math.round(w.hull / w.hullMax * 100))}%`;
        return `${left}.${k.d.taken > 0 ? ` ${i ? 'Door' : 'Resident'} in danger` : !i ? (k.d.home ? ' Resident is safe' : ' Resident following') : ''}`;
      };
      const marker = k.marker;
      k.marker = () => (!relay && !i && k.d?.foes ? { zone: 'city', pos: place().b, label: 'Shelter' } : marker());
      return k;
    };

    const captive = step('Decide what happens to the captured officer', {
      cp: true, marker: () => ({ zone: 'city', pos: goal(), label: 'Captured officer' }),
      start: (s, b) => {
        decision = null; // retry/resume returns to the uncommitted choice
        s.d.spawn = () => { const [e] = b.troops('officer', 'civil', [{ x: goal().x + 1, y: goal().y, z: goal().z }], { alert: false }); if (e) { e.name = 'Captured officer'; const gun = e.group.userData?.j?.gun; if (gun) gun.visible = false; } s.d.e = e; };
        const ask = () => choose('Captured officer', 'Theirs, until you say otherwise', `${nameOf(town)} is still standing. The officer waits, badly.`, [
          ...Object.entries(OFFICERS).map(([way, o]) => ({ t: o.t, note: o.note, f: later(() => { if (s.done) return; decision = way; s.done = true; converse([['Captured officer', o.said, 'Move along.']]); }) })),
          { t: 'Not yet', f: later() }]);
        b.interact({ zone: 'city', pos: goal(), r: 3.4, label: 'Speak to the captured officer', footOnly: true, f: ask });
      },
      tick: s => { if (G.zone === 'city' && G.api.playerPos().distanceTo(goal()) < 90 && (!s.d.e || s.d.e.removed)) s.d.spawn(); return false; },
    });

    return {
      title: `Hold ${nameOf(town)}`, reward: worth(260, 1500) + (arr === 'market' ? 150 : 0), xp: 200,
      desc: `The Dominion is moving on ${nameOf(town)}. Two sections, by the look of it.`,
      steps: () => [landAt(town, `Get to ${nameOf(town)} on foot`, { cp: true }), wave(0), wave(1), captive],
      win: () => { if (turf().threat?.town !== town) return; if (decision) judge(town, decision); held(town); },
    };
  }
  const jobs = Object.fromEntries(HELD_TOWNS.map(t => ['turf_' + t, r => defence(t, r)]));
  const deeds = Object.fromEntries(HELD_TOWNS.map(t => ['turf_' + t, [0, ['kindling', 3]]]));

  // ---- talking about it
  function begin(town) { if (!spent('turf_' + town)) startJob(makeJob('turf_' + town)); }
  function arrange(who, town) {
    choose(who, `${nameOf(town)}, from now on`, 'It is ours. Somebody has to decide what that means here. Once, and then we live with it.', [
      ...Object.entries(ARRANGEMENTS).map(([id, a]) => ({ t: a.t, note: a.note, f: later(() => {
        const w = write(); if (w.arr[town] || !isFree(town)) return;
        w.arr[town] = id; if (id === 'cell') R.stand('dominion', -3); audio.sfx('win'); note(`${nameOf(town)}: ${a.t.toLowerCase()}`); G.api.save();
        converse([[who, a.set, 'Good luck to it.']]);
      }) })),
      { t: 'Not yet', f: later() }]);
  }
  const unarranged = () => { const s = turf(); return HELD_TOWNS.filter(t => isFree(t) && !s.arr[t]); };
  const keeperTown = id => HELD_TOWNS.find(t => KEEPERS[t] === id);
  function services(id, busy) {
    if (G.flags.won && !unarranged().length) return [];
    const s = turf(), local = keeperTown(id), out = [];
    if (id !== 'tamsin' && !local) return out;
    const who = id === 'tamsin' ? 'Tamsin' : G.npcs?.[id]?.name || nameOf(local);
    if (s.threat && (id === 'tamsin' || s.threat.town === local)) out.push({ t: `Defend ${nameOf(s.threat.town)}`, note: 'The Dominion is moving on it', off: busy, f: later(() => begin(s.threat.town)) });
    const open = unarranged();
    if (local && open.includes(local)) out.push({ t: `How should ${nameOf(local)} hold?`, note: 'Chosen once', f: later(() => arrange(who, local)) });
    if (id === 'tamsin' && open.length) out.push({ t: 'Arrange a free district', note: 'Chosen once for each', f: later(() => choose(who, 'Free districts', 'Which street are we talking about?', [...open.map(t => ({ t: nameOf(t), f: later(() => arrange(who, t)) })), { t: 'Not now', f: later() }])) });
    return out;
  }
  const mood = (s, town) => (s.threat?.town === town ? 'threat' : s.lost[town] !== undefined ? 'lost' : null);
  function greet(id) {
    const s = turf(), local = keeperTown(id);
    if (id === 'tamsin') return s.threat ? `${nameOf(s.threat.town)} needs somebody. I am looking at you.` : undefined;
    if (!local) return undefined;
    const m = mood(s, local) || (isFree(local) && (s.arr[local] || (s.held[local] ? 'held' : null)));
    return m ? KEEPER_SAYS[m] : undefined;
  }
  function talk(place) {
    if (!HELD_TOWNS.includes(place)) return [];
    const s = turf(), m = mood(s, place); if (m) return TALK[m];
    if (!isFree(place)) return [];
    return [...(s.held[place] ? TALK.held : []), ...(TALK[s.arr[place]] || [])];
  }

  // ---- what stands in the street, and the way into a defence
  let tick = 0, shown = null, call = null;
  const clear = () => { if (shown) { shown.prop.remove(); const l = shown.folk.filter(e => !e.removed); if (l.length) G.api.removeEnts(l); shown = null; } };
  const hush = () => { if (call) { call.h.remove(); call = null; } };
  function street(s) {
    const here = G.zone === 'city' && G.player?.alive !== false && !G.prologueActive && !defending() ? G.api.dockedAt?.() || shown?.town : null;
    const town = here && s.arr[here] && isFree(here) && G.api.near?.(here, 260) !== false ? here : null;
    if (shown && (shown.town !== town || shown.id !== s.arr[town] || shown.flags !== G.flags || shown.folk.some(e => e.removed))) clear();
    if (town && !shown && !G.safe && !uiOpen()) {
      const id = s.arr[town], [a] = yard(town, rng(9100 + HELD_TOWNS.indexOf(town)), 1);
      const n = { watch: 2, cell: 1, market: 0 }[id], faction = id === 'cell' ? 'kindling' : 'civil';
      const folk = n ? G.api.spawnTroops('rebel', faction, Array.from({ length: n }, (_, i) => ({ x: a.x + 1.3 + i * 1.1, y: a.y, z: a.z + .8 - i })), { alert: false }) || [] : [];
      for (const e of folk) { e.name = id === 'watch' ? 'Neighbourhood watch' : 'Kindling cell'; const gun = id === 'watch' && e.group.userData?.j?.gun; if (gun) gun.visible = false; }
      shown = { town, id, flags: G.flags, folk, prop: prop(id, a) };
    }
    const t = s.threat, on = t && !defending() && G.zone === 'city' && G.api.dockedAt?.() === t.town;
    if (call && (!on || call.town !== t.town || call.flags !== G.flags)) hush();
    if (on && !call) {
      const [a] = yard(t.town, rng(9300), 1);
      call = { town: t.town, flags: G.flags, h: G.api.interact({ zone: 'city', pos: a, r: 3.4, label: `Stand with ${nameOf(t.town)}`, footOnly: true, f: () => begin(t.town) }) };
      toast(`The Dominion is massing on ${nameOf(t.town)}. Stand with them when ready`, 'bad');
    }
  }
  function schedule() {
    const s = turf(), now = played(), jobsNow = jobsDone(); let changed = false;
    for (const t of HELD_TOWNS) {
      const free = isFree(t);
      if (free === (s.since[t] !== undefined)) continue;
      const w = write(); if (free) w.since[t] = now; else delete w.since[t]; changed = true;
    }
    if (changed) G.api.save();
    if (s.threat) {
      if (G.flags.won || !isFree(s.threat.town)) { delete write().threat; G.api.save(); }
      else if (jobsNow - s.threat.at >= graceOf(s, s.threat.town)) lose(s.threat.town);
      return;
    }
    if (G.flags.won) return;
    const cur = turf(), ready = HELD_TOWNS.filter(t => cur.since[t] !== undefined && now - cur.since[t] >= GRACE_PLAY);
    if (!ready.length) return;
    if (cur.next === null) { write().next = jobsNow + FIRST_GAP; G.api.save(); return; }
    if (jobsNow < cur.next) return;
    const town = ready[jobsNow % ready.length];
    write().threat = { town, at: jobsNow }; radio('Tamsin', fill(WARN[cur.arr[town] || 'none'], town)); G.api.save();
  }
  function update(dt, quiet) {
    if ((tick += dt) < 1) return; tick = 0;
    if (G.prologueActive || !G.joined) { clear(); hush(); return; }
    street(turf());
    if (!quiet && !G.safe && G.player?.alive !== false) schedule();
  }
  return { jobs, deeds, services, greet, talk, update, spent };
}
