// The Convergence: the first major campaign, eight chapters across five worlds (docs/CONVERGENCE.md).
// Chapters are ordinary roaming jobs. What anybody says is in convergence-script.js, the record in convergence-state.js.
import * as THREE from 'three';
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import * as R from './rpg.js';
import { grant } from './commerce.js';
import { note, unlock, CODEX } from './journal.js';
import { groundAt, zoneRoot, addProvider } from './world.js';
import { surfaceFor, orbitFor, destinationsFrom } from './universe.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { zenithPoint } from './zenith.js';
import { SITES } from './khland.js';
import * as C from './convergence-state.js';
import * as T from './convergence-script.js';
import { nudge, registerContact } from './relations.js';
import { members } from './factions.js';

for (const r of T.CODEX_ROWS) CODEX[r.id] = r;
const REWARD = { cv_arrivals: 350, cv_kharuun: 500, cv_elyndra: 500, cv_chandra: 450, cv_habes: 550, cv_margin: 700, cv_table: 500, cv_lane: 1200 };
const GIFT = { cv_arrivals: ['repair_kit', 1], cv_kharuun: ['medkit', 1], cv_habes: ['repair_kit', 2], cv_margin: ['shield_cell', 2], cv_lane: ['repair_kit', 2] };
const WORLD = { cv_kharuun: 'Kharuun', cv_elyndra: 'Elyndra', cv_chandra: 'Chandra', cv_habes: 'Habes' };
// The people of this campaign, kept with every other contact. Each remembers one decision, once; nobody is lost for good over it
for (const [id, name, world] of [['cv-ines', 'Wedge Antlers', 'Veyra'], ['cv-brume', 'Captain Kierten Lore', 'New Hope'], ['cv-jorren', 'Jayna Blolo', 'Kharuun'], ['cv-hadda', 'Warden Hadda Roun', 'Kharuun'], ['cv-tove', 'Observer Andorstra Thumb', 'Elyndra'], ['cv-maren', 'Clerk Maulgus Dark', 'Chandra'], ['cv-aster', 'Hal Horne', 'Habes'], ['cv-varrow', 'Landar Gargorian', 'Habes']]) registerContact(id, name, world);
const BONDS = {
  witness: { public: [['cv-ines', 30]], limited: [['cv-ines', 15]], hidden: [['cv-ines', 5]] },
  kharuun: { families: [['cv-jorren', 30], ['cv-hadda', 12]], cistern: [['cv-hadda', 30], ['cv-jorren', -10]] },
  elyndra: { sealed: [['cv-tove', 30], ['cv-brume', 10]], open: [['cv-tove', 15], ['cv-brume', -5]] },
  chandra: { voices: [['cv-maren', 30]], count: [['cv-maren', 12]] }, habes: { crest: [['cv-aster', 30]], plain: [['cv-aster', 15], ['cv-brume', 10]] },
  varrow: { spared: [['cv-varrow', 30]], driven: [['cv-varrow', -15]] }, rescue: { berth: [['cv-brume', 30]], hold: [['cv-brume', 30]] },
};
const settle = (key, value) => { if (!C.pick(G.flags, key, value)) return false; for (const [id, n] of BONDS[key]?.[value] || []) nudge(id, n, 'convergence-' + key); return true; };
const letters = () => Object.entries(T.LETTERS).map(([k, l]) => l[picks()[k]]).filter(Boolean);
const picks = () => C.readConvergence(G.flags).picks;
// Notices and the table share their shapes and materials for the whole session; nothing here is made twice
const kept = {}, keep = (k, make) => (kept[k] ||= make());
const slab = (w, h, d, mat, y, tilt = 0) => { const m = new THREE.Mesh(keep(`g${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mat); m.position.y = y; m.rotation.x = tilt; return m; };
const wood = () => keep('wood', () => new THREE.MeshStandardMaterial({ color: 0x4a3a30, roughness: .75, metalness: .1 }));
const page = () => keep('page', () => new THREE.MeshStandardMaterial({ color: 0xe8dcc0, emissive: 0x6a4a20, emissiveIntensity: .35, roughness: .8 }));
// a reading stand, waist high, with one sheet on it
const stand = () => { const g = new THREE.Group(); g.add(slab(.1, 1.02, .1, wood(), .51), slab(.5, .06, .4, wood(), .03), slab(.72, .05, .52, wood(), 1.06, .5), slab(.58, .02, .42, page(), 1.095, .5)); return g; };
const roundTable = () => { const g = new THREE.Group(), top = new THREE.Mesh(keep('top', () => new THREE.CylinderGeometry(2.7, 2.6, .14, 28)), wood()), foot = new THREE.Mesh(keep('foot', () => new THREE.CylinderGeometry(.7, 1.3, .86, 14)), wood());
  top.position.y = .93; foot.position.y = .43; g.add(top, foot); for (let i = 0; i < 5; i++) { const s = slab(.42, .015, .3, page(), 1.01), a = -.2 + i * .885; s.position.x = Math.cos(a) * 2; s.position.z = Math.sin(a) * 2; g.add(s); } return g; };

export function createConvergence(H) {
  const { step, kill, converse, choose, toast, later, npcMark, makeJob, startJob, uiOpen, running, off } = H;
  const flying = () => G.mode === 'fly' && !G.skip && !!G.veh;
  const save = () => G.api.save();
  // What this playthrough has settled, for lines that depend on it
  const known = () => { const s = C.readConvergence(G.flags); return { picks: s.picks, done: s.done, resolution: s.resolution, hush: !!G.flags.hush, member: members() }; };
  // Pages of [speaker, line, reply, when]. A reply is one button, or several [words, their answer, what closes it], each answered in its own way
  function speak(pages, done, i = 0, list = pages.filter(p => C.fits(p[3], known()))) {
    if (i >= list.length) return done?.();
    const [who, line, reply] = list[i], on = () => speak(pages, done, i + 1, list);
    if (!Array.isArray(reply)) return converse([[who, line, reply]], on);
    choose(who, '', line, reply.map(([t, answer, close]) => ({ t, f: later(() => (answer ? converse([[who, answer, close || 'Go on.']], on) : on())) })), document.body.classList.contains('touch')); // on a phone, side by side
  }

  // ---------------------------------------------------------------- finding the way between worlds
  const planetOf = zone => surfaceFor(zone) || destinationsFrom(zone)[0];
  // The marker for a spot in any zone, seen from the zone the player is in now. main.js already points home to Veyra
  const way = (zone, pos, label) => {
    const p = planetOf(zone), here = G.zone;
    if (here === zone || zone === 'city' || zone === 'space' || !orbitFor(here)) return { zone, pos, label };
    return { zone: here, pos: V3().copy(p.celestial.position), label: here === p.orbit ? p.name : `${p.name}: open the chart` };
  };
  const route = zone => {
    const p = planetOf(zone), here = G.zone;
    if (here === zone) return '';
    if (!orbitFor(here)) return 'Take your ship up to orbit';
    if (here === p.orbit) return `Fly at ${p.name} to descend`;
    return `In orbit, open the chart, pick ${p.name} and skip`;
  };
  const reachZone = (text, zone) => step(text, { cp: true, marker: () => way(zone, V3().copy(planetOf(zone).celestial.position), planetOf(zone).name), sub: () => route(zone), tick: () => G.zone === zone });
  const land = (zone, x, z) => { const h = surfaceFor(zone)?.terrain?.(x, z) ?? 0; return V3(x, G.zone === zone ? Math.max(h, groundAt(x, h + 3, z)) : h, z); };
  const ground = (zone, x, z) => () => land(zone, x, z);

  // ---------------------------------------------------------------- people and papers, there only while the player is in their zone
  function actor(b, zone, pos, look, coat) {
    const g = makePerson({ ...LOOKS[look], coat }); g.position.copy(pos); zoneRoot(zone).add(g);
    b.mount({ remove() { g.removeFromParent(); } });
    return g;
  }
  const faceHero = (g, dt) => { const p = G.player.pos; if (p.distanceTo(g.position) > 60) return; g.rotation.y = Math.atan2(p.x - g.position.x, p.z - g.position.z); animatePerson(g, {}, dt); };
  const paperAt = (b, zone, pos, face = 0) => { const m = stand(); m.position.copy(pos); m.rotation.y = face; zoneRoot(zone).add(m); b.mount({ remove() { m.removeFromParent(); } }); };
  // One or more things to use in one zone, in any order. use(i, next) calls next once it has been dealt with.
  // `extra` people only stand there. Leaving the zone puts everything away; coming back sets it out again
  function gather(text, zone, items, o = {}) {
    const left = s => items.findIndex((_, i) => !s.d?.got?.[i]);
    return step(text, {
      cp: true, marker: s => { const i = Math.max(0, left(s)); return way(zone, items[i].at(), items[i].label); },
      sub: s => route(zone) || (items.length > 1 ? `${Object.keys(s.d?.got || {}).length} of ${items.length}` : ''),
      start: s => { s.d.got = {}; },
      tick: (s, b, dt) => {
        const d = s.d;
        if (G.zone !== zone) { if (d.on) { b.clear(); d.on = null; } return false; }
        if (!d.on) {
          d.on = [];
          items.forEach((it, i) => {
            const pos = it.at();
            if (it.look) d.on.push(actor(b, zone, pos, it.look, it.coat)); else if (it.paper) paperAt(b, zone, pos, it.face);
            if (d.got[i]) return;
            const h = b.interact({ zone, pos, r: 3.6, first: true, label: it.use, footOnly: true, f: () => {
              if (uiOpen() || G.mode !== 'foot') return;
              document.exitPointerLock?.();
              it.run(() => { d.got[i] = true; h.remove(); audio.sfx('pickup'); if (left(s) < 0) s.done = true; });
            } });
          });
          o.set?.(b);
          for (const e of o.extra || []) {
            const at = e.at(); d.on.push(actor(b, zone, at, e.look, e.coat));
            // somebody with something to say, whom nobody has to talk to
            if (e.pages) b.interact({ zone, pos: at, r: 3.2, label: `Talk to ${e.name}`, footOnly: true, f: () => { if (uiOpen() || G.mode !== 'foot') return; document.exitPointerLock?.(); speak(e.pages); } });
          }
        }
        for (const g of d.on) faceHero(g, dt);
        return false;
      }, ...o.step,
    });
  }
  const person = (name, at, look, coat, run) => ({ label: name, use: `Talk to ${name}`, at, look, coat, run });
  const doc = (label, at, pages) => ({ label, use: `Read: ${label}`, at, paper: true, run: next => speak(pages, next) });
  // A scripted choice [speaker, question, [[value, words, note, pages]]]: writes the pick, then plays its answer
  const decide = (key, [who, text, list], next) => {
    // Early aid decisions save before showing their aftermath. A resumed checkpoint
    // must finish that response, not change the choice after its relationship event.
    const fixed = key === 'witness' || key === 'route' || key === 'kharuun', flags = G.flags;
    const recorded = () => fixed && list.find(([value]) => picks()[key] === value);
    let finished = false;
    const after = pages => speak(pages || [], fixed ? () => {
      if (finished || flags !== G.flags) return;
      finished = true; next?.();
    } : next);
    const prior = recorded();
    if (prior) return after(prior[3]);
    return choose(who, 'Your answer stays with this campaign', text, [
      ...list.map(([value, t, n, pages]) => ({ t, note: n, f: later(() => {
        if (fixed && (flags !== G.flags || recorded())) return;
        if (!settle(key, value)) return;
        save(); after(pages);
      }) })),
      { t: 'Not yet', f: later() }]);
  };
  const talkCity = (id, text, run) => step(text, { cp: true, talk: id, marker: () => npcMark(id), onTalk: s => run(() => { s.done = true; }) });

  // ---------------------------------------------------------------- in the air
  // Fly to a spot, stay near it a moment, then something is said
  const flyTo = (text, zone, at, o) => step(text, {
    cp: true, marker: () => way(zone, at(), o.label), sub: s => route(zone) || (s.d?.hold > 0 ? `${Math.min(100, Math.round(s.d.hold / o.hold * 100))}%` : `Within ${o.r} m`),
    tick: (s, b, dt) => {
      if (G.zone !== zone) { if (s.d.on) { b.clear(); s.d.on = null; } s.d.hold = 0; return false; }
      if (!s.d.on) { s.d.on = true; o.scene?.(b); }
      if (s.d.said || !flying() || uiOpen()) { if (uiOpen()) s.d.idle = 0; else if (s.d.said && (s.d.idle = (s.d.idle || 0) + dt) > 1.5) { s.d.said = false; s.d.hold = 0; } return false; }
      const near = G.player.pos.distanceTo(at()) < o.r;
      s.d.hold = near ? (s.d.hold || 0) + dt : 0;
      if (s.d.hold < o.hold) return false;
      if (!o.pages) return true;
      s.d.said = true; document.exitPointerLock?.(); speak(o.pages(), () => { s.done = true; });
      return false;
    } });
  // A dialogue closed half way is asked again, so an ordinary Escape never strands a chapter
  const ask = (text, f, marker) => step(text, { cp: true, marker, tick: (s, b, dt) => {
    if (uiOpen()) { s.d.w = 0; return false; }
    if ((s.d.w = (s.d.w || 0) + dt) > 1.2) { s.d.w = -3; document.exitPointerLock?.(); f(() => { s.done = true; }); }
    return false;
  } });
  const still = (b, type, at, name, o = {}) => { const [e] = b.ships(type, 'civil', 1, at, { spread: 0, name, passive: true, dest: V3().copy(at), ...o }); return e; };
  const tough = (e, hull, shield) => { e.hull = e.hullMax = hull; e.shield = e.shieldMax = shield; };
  // the ship ai takes its speed from how far off the destination looks
  const steer = (e, goal, speed) => { const v = V3().copy(goal).sub(e.pos), d = v.length(); (e.dest ||= V3()).copy(e.pos).addScaledVector(v.normalize(), Math.min(d, speed / .12)); return d; };

  // ================================================================ Act I
  const desk = (dx, dz) => () => off(npcMark('odessa').pos, dx, 0, dz);
  const inesAt = desk(9, 5);
  const ines = run => person('Wedge Antlers', inesAt, 'tamsin', 0x39576a, run);
  const TENDER = V3(1200, 420, 1600);
  const arrivals = () => [
    gather('Ask Wedge Antlers at the arrivals desk beside Odessa’s workshop', 'city', [ines(next => speak(T.ARRIVALS.ines, next))]),
    gather('Read the three posted records to trace the missing relief ship', 'city', T.ARRIVALS.copies.map(([label, pages], i) => doc(label, desk(...[[-4, 4], [0, 6], [6, 0]][i]), pages)), { extra: [{ at: inesAt, look: 'tamsin', coat: 0x39576a }] }),
    gather('Return to Wedge and ask where the missing passengers went', 'city', [ines(next => speak(T.ARRIVALS.confess, () => decide('witness', T.ARRIVALS.witness, next)))]),
    kill('Drive the salvors off the New Hope’s drifting tender', { cp: true, hot: true, zone: 'space', range: 900, at: () => TENDER, label: 'Drifting tender', marker: () => way('space', TENDER, 'Drifting tender'),
      spawn: b => { still(b, 'shuttle', TENDER, 'New Hope’s tender'); G.api.radio(...T.ARRIVALS.salvors); return b.ships('scrapper', 'pirate', 2, off(TENDER, 160, 40, -140), { spread: 70, skill: .2, name: 'Salvor' }); } }),
    flyTo('Fly close to the tender and play its recorder for news of the passengers', 'space', () => TENDER, { label: 'New Hope’s tender', r: 160, hold: 2, scene: b => still(b, 'shuttle', TENDER, 'New Hope’s tender'), pages: () => { G.api.radio(...T.ARRIVALS.away); return T.ARRIVALS.tender; } }),
    talkCity('odessa', 'Return to Odessa with Kip’s recording and choose who can reopen the voyage', next => decide('route', T.ARRIVALS.route, next)),
    fork(() => (picks().route === 'hearing' ? talkCity('anwe', 'File the missing ship inquiry with Registrar Anwe at the Concord', next => speak(T.ARRIVALS.hearing, next)) : talkCity('quellan', 'Bring the disputed voyage records to Envoy Quellan at the Legation', next => speak(T.ARRIVALS.joint, next)))),
  ];
  // One step whose content is picked when it starts, so the number of steps, which a save counts, never changes
  function fork(make) {
    let c = null; const now = () => (c ||= make());
    return { cp: true, get text() { return now().text; }, get talk() { return now().talk; }, get hot() { return now().hot; }, failed: null,
      sub: () => now().sub?.() || '', marker: () => now().marker?.(), onTalk: () => now().onTalk?.(),
      start() { this.failed = null; c = make(); c.start(); }, tick(dt) { const ok = now().tick(dt); this.failed = c.failed; return ok; }, end() { c?.end(); } };
  }

  // ================================================================ Act II, five tables apart
  const WELL = ground('kharuun', SITES.warden.x, SITES.warden.z), POD = ground('kharuun', 440, -232);
  const hadda = run => ({ label: 'Warden Hadda Roun', use: 'Talk to Warden Hadda Roun', at: WELL, run });
  const kharuun = () => [
    reachZone('Travel to Kharuun and follow the New Hope’s route', 'kharuun'),
    gather('Ask Warden Roun why Ashwater refused the New Hope', 'kharuun', [hadda(next => speak(T.KHARUUN.hadda, next))]),
    kill('See who is picking at the fallen pod, by the wreck east of town', { cp: true, hot: true, zone: 'kharuun', range: 75, at: POD, label: 'Fallen pod', marker: () => way('kharuun', POD(), 'Fallen pod'),
      spawn: b => { G.api.radio(...T.KHARUUN.picker); const p = POD(); return b.troops('thug', 'pirate', [off(p, 7, 0, -5), off(p, -6, 0, -8), off(p, 2, 0, -12)]); } }),
    gather('Read the relief pod’s note', 'kharuun', [doc('Drop pod', POD, T.KHARUUN.pod)]),
    gather('Talk to Jayna Blolo and the displaced families at the well wall', 'kharuun', [person('Jayna Blolo', ground('kharuun', -20, 14), 'rebel', 0x7a6248, next => speak(T.KHARUUN.jorren, next))], { extra: [{ at: ground('kharuun', -24, 18), look: 'wenna', coat: 0x6a5a48 }, { at: ground('kharuun', -14, 8), look: 'pim', coat: 0x8a6a4a, name: 'Jayna’s girl', pages: T.KHARUUN.girl }] }),
    gather('Return to Warden Roun to decide who receives the water filters', 'kharuun', [hadda(next => speak(T.KHARUUN.weigh, () => decide('kharuun', T.KHARUUN.choice, () => speak(T.KHARUUN.after, next))))]),
  ];

  const toveAt = ground('elyndra', 14, 2), BUOY = V3(430, 70, 330);
  const MARKS = [[120, 100, 90], [230, 85, 40], [330, 75, 90], [390, 65, 190], [420, 60, 270], [430, 70, 330]];
  const tove = run => person('Observer Andorstra Thumb', toveAt, 'ilse', 0x4b8d86, run);
  const elyndra = () => [
    reachZone('Cross to Elyndra to recover the ship’s flight record', 'elyndra'),
    gather('Find the tower observer at Crownwater', 'elyndra', [tove(next => speak(T.ELYNDRA.tove, next))]),
    step('Fly the tide marks out to the buoy, in order', { cp: true, sub: s => route('elyndra') || `${s.d?.r?.next || 0} of ${MARKS.length}`,
      marker: s => { const m = MARKS[Math.min(MARKS.length - 1, s.d?.r?.next || 0)]; return way('elyndra', V3(...m), 'Tide mark'); },
      tick: (s, b) => {
        if (G.zone !== 'elyndra') { if (s.d.r) { b.clear(); s.d.r = null; } return false; }
        s.d.r ||= b.rings(MARKS.map(m => V3(...m)));
        return s.d.r.done;
      } }),
    flyTo('Hold by the buoy while it passes its tape', 'elyndra', () => BUOY, { label: 'Tide buoy', r: 190, hold: 1.5, pages: () => [...T.ELYNDRA.buoy, ['The tape', G.flags.hush ? T.ELYNDRA.hushYes : T.ELYNDRA.hushNo, 'Take it back to the tower.']] }),
    gather('Bring the tape to Observer Thumb', 'elyndra', [tove(next => speak(T.ELYNDRA.weigh, () => decide('elyndra', T.ELYNDRA.choice, () => speak(T.ELYNDRA.after, next))))]),
  ];

  const maren = (at, run) => person('Clerk Maulgus Dark', at, 'anwe', 0x7a5a8c, run), voicesAt = [[-46, -6], [16, 8], [52, -6]];
  const chandra = () => [
    reachZone('Cross to Chandra to correct the false ward count', 'chandra'),
    gather('Meet the ward clerk by the arrivals stair', 'chandra', [maren(ground('chandra', 6, 106), next => speak(T.CHANDRA.maren, next))]),
    gather('Ask the three people who live on that vote', 'chandra', T.CHANDRA.voices.map(([name, look, coat, pages], i) => person(name, ground('chandra', ...voicesAt[i]), look, coat, next => speak(pages, next)))),
    gather('Answer Clerk Dark at the steps of the Assembly', 'chandra', [maren(ground('chandra', 8, -46), next => speak(T.CHANDRA.weigh, () => decide('chandra', T.CHANDRA.choice, () => speak(T.CHANDRA.after, next))))]),
  ];

  const HO = (x, y, z) => { const c = surfaceFor('habes').center; return V3(c.x + x, c.y + y, c.z + z); };
  const DUEL = () => HO(-1800, 300, 5400);
  const duel = () => {
    const s = step('Something is shadowing you in Habes orbit. Meet it', { cp: true, marker: () => way('habes-orbit', s.d?.e?.alive ? s.d.e.pos : DUEL(), 'Landar Gargorian'),
      sub: () => route('habes-orbit') || (s.d?.e?.alive && !s.d.yield ? 'Break his guard. He will know when he is beaten' : ''),
      tick: (_, b) => {
        const d = s.d, e = d.e;
        if (G.zone !== 'habes-orbit') { if (e) { b.clear(); s.d = {}; } return false; }
        if (d.out) return true;
        if (!e) {
          if (!flying() || G.player.pos.distanceTo(DUEL()) > 1000) return false;
          [d.e] = b.ships('stiletto', 'pirate', 1, off(DUEL(), 0, 80, -260), { spread: 10, skill: .35, name: 'Landar Gargorian' });
          if (d.e) { tough(d.e, 230, 90); G.api.radio(...T.HABES.hail); }
          return false;
        }
        if (e.removed) { b.clear(); s.d = {}; return false; }
        if (!e.alive) { settle('varrow', 'driven'); G.api.radio(...T.HABES.dead); return (d.out = true); }
        if (!d.yield && e.hull < e.hullMax * .4) { d.yield = true; e.faction = 'civil'; e.passive = true; e.target = null; e.dest = V3().copy(e.pos); G.api.radio(...T.HABES.low); d.wait = G.time + 1.5; }
        if (d.yield && !uiOpen() && G.time > d.wait) {
          d.wait = G.time + 3; document.exitPointerLock?.();
          speak(T.HABES.yield, () => decide('varrow', T.HABES.spare, () => { R.lean(picks().varrow === 'spared' ? 4 : -4, picks().varrow === 'spared' ? 'mercy' : 'cruelty'); d.out = true; }));
        }
        return false;
      } });
    s.fight = true; return s;
  };
  const asterAt = ground('habes', 16, 88), aster = run => person('Dock-steward Hal Horne', asterAt, 'cassius', 0x2f5d6b, run);
  const habes = () => [
    reachZone('Cross to Habes to trace the House’s claim', 'habes-orbit'),
    duel(),
    reachZone('Descend to Glassmere', 'habes'),
    gather('Present yourself to the dock-steward', 'habes', [aster(next => speak(T.HABES.aster, next))]),
    gather('Read the reception book and the painter’s bill', 'habes', T.HABES.papers.map(([label, pages], i) => doc(label, ground('habes', ...[[-14, 60], [40, 64]][i]), pages))),
    gather('Give Hal Horne your answer', 'habes', [aster(next => speak(T.HABES.weigh, () => decide('habes', T.HABES.choice, () => speak(T.HABES.after, next))))]),
  ];

  // ================================================================ Act III
  const LAMPS = [[-2300, 200, 6900], [-3000, 0, 6300], [-3700, -200, 6700]], HIDE = () => HO(-4400, -300, 6300);
  const theShip = (b, at, o) => { const e = still(b, 'freighter', at, 'New Hope', o); if (e) { e.group.scale.setScalar(1.7); tough(e, 1500, 300); } return e; };
  const margin = () => [
    reachZone('Go back to Habes orbit and follow the lights into the Lantern Drift', 'habes-orbit'),
    ...LAMPS.map((p, i) => flyTo(['Follow whatever that light is, slowly: trace the missing ship', 'There is another one: follow the next lamp', 'And another: approach the last lamp'][i], 'habes-orbit', () => HO(...p), { label: 'A lamp', r: 170, hold: 1, pages: () => [['A lamp', T.MARGIN.lamps[i], i < 2 ? 'Go on.' : 'Lamps on. Slowly.']] })),
    flyTo('Come alongside, with your lamps on', 'habes-orbit', HIDE, { label: 'New Hope', r: 260, hold: 1.5, scene: b => theShip(b, HIDE()), pages: () => T.MARGIN.brume }),
    kill('Keep the salvors off the New Hope', { cp: true, hot: true, zone: 'habes-orbit', range: 1200, at: HIDE, label: 'New Hope', marker: () => way('habes-orbit', HIDE(), 'New Hope'),
      spawn: b => {
        const at = HIDE(), k = picks(); theShip(b, at); G.api.radio(...T.MARGIN.salvor);
        if (k.varrow === 'spared') { b.ships('stiletto', 'kindling', 1, off(at, -260, 80, 120), { spread: 20, name: 'Landar Gargorian' }); setTimeout(() => G.api.radio(...T.MARGIN.varrow), 5000); }
        if (k.habes === 'crest') { still(b, 'heron', off(at, 140, 30, 160), 'Tessivar launch'); setTimeout(() => G.api.radio(...T.MARGIN.house), 9000); }
        return [...b.ships('scrapper', 'pirate', C.salvors(k), off(at, 420, 90, -380), { spread: 130, skill: .3, name: 'Salvor' }), ...b.ships('halberd', 'pirate', 1, off(at, 760, 160, -700), { spread: 20, skill: .25, name: 'Salvor gunship' })];
      } }),
    ask('Answer Captain Lore', next => {
      const flags = G.flags, [who, text, list] = T.MARGIN.choice;
      const recorded = () => list.find(([v]) => picks().rescue === v);
      const current = () => flags === G.flags;
      let finished = false;
      const response = pages => speak(pages, () => {
        if (!current() || finished) return;
        finished = true; next();
      });
      const menu = () => {
        if (!current() || finished) return;
        const prior = recorded();
        if (prior) return response(prior[3]);
        const spare = R.itemCount('medkit') > 0 && !C.readConvergence(flags).reliefGift;
        choose(who, 'Your answer stays with this campaign', text, [
          ...list.map(([v, t, n, pages]) => ({ t, note: n, f: later(() => {
            if (!current() || recorded() || !settle('rescue', v)) return;
            save(); response(pages);
          }) })),
          ...(spare ? [{ t: T.MARGIN.medkit, note: `You have ${R.itemCount('medkit')}`, f: later(() => {
            if (!current() || recorded() || C.readConvergence(flags).reliefGift || !R.takeItem('medkit')) return;
            C.recordReliefGift(flags); R.lean(3, 'mercy'); save();
            speak([T.MARGIN.gift], menu);
          }) }] : []),
          { t: 'Give me a moment', f: later() }]);
      };
      const prior = recorded();
      if (prior) response(prior[3]); else speak(T.MARGIN.after, menu);
    }, () => way('habes-orbit', HIDE(), 'New Hope')),
  ];

  // ================================================================ Act IV
  const hall = (x, z) => () => { const p = zenithPoint('arrival'); return V3(p.x + x, p.y, p.z + z); };
  const SEATS = { veyra: hall(-8, 14), kharuun: hall(-5, 20), elyndra: hall(0, 24), chandra: hall(5, 20), habes: hall(8, 14) }, HEAD = hall(0, 10);
  const seated = Object.entries(T.TABLE.seats).map(([w, [, look, coat]]) => ({ at: SEATS[w], look, coat }));
  // Two orders with an opinion and no vote. They stand apart from the table, and from each other
  const visitors = T.TABLE.visitors.map(([name, look, coat, x, z, pages]) => ({ name, at: hall(x, z), look, coat, pages }));
  // The table is solid while it is set out
  const setTable = b => {
    const c = hall(0, 16.5)(), g = roundTable(), box = { x0: c.x - 2.3, x1: c.x + 2.3, y0: c.y, y1: c.y + 1, z0: c.z - 2.3, z1: c.z + 2.3 };
    g.position.copy(c); zoneRoot('space').add(g);
    const off = addProvider('space', (x, z, r, out) => { if (box.x1 > x - r && box.x0 < x + r && box.z1 > z - r && box.z0 < z + r) out.push(box); });
    b.mount({ remove() { g.removeFromParent(); off(); } });
  };
  // Terms remain negotiable until the player explicitly closes the sitting.
  // A committed verdict survives the save that precedes its acknowledgment.
  let sittingGeneration = 0;
  const sitting = next => {
    const flags = G.flags, generation = ++sittingGeneration;
    let finished = false, turn = 0;
    const current = () => flags === G.flags && generation === sittingGeneration && !finished;
    const recorded = () => C.readConvergence(flags).tableClosed;
    const reviewing = id => current() && !recorded() && id === turn;
    const acknowledgment = () => {
      if (!current() || !recorded()) return;
      const yes = C.signatories(picks()), names = list => list.map(w => w[0].toUpperCase() + w.slice(1)).join(', ') || 'none';
      speak([['Zenith steward', `The sitting is closed. ${yes.length} of five signed: ${names(yes)}. Declined: ${names(C.WORLDS.filter(w => !yes.includes(w)))}. The New Hope still needs her ticket reopened. Comptroller Solo is waiting near the table in the arrival hall.`, 'Speak to Comptroller Solo.']], () => {
        if (!current()) return;
        finished = true; next();
      });
    };
    const clauses = (i = 0) => {
      if (!current() || recorded()) return;
      if (i >= T.TABLE.clauses.length) return verdict();
      const id = ++turn, [key, title, text, list] = T.TABLE.clauses[i];
      choose('The table', title, text, [...list.map(([v, t, n, pages]) => ({ t, note: n, f: later(() => {
        if (!reviewing(id) || !C.pick(flags, key, v)) return;
        const answer = ++turn; speak(pages, () => { if (reviewing(answer)) clauses(i + 1); });
      }) })), { t: 'Adjourn', f: later(() => { if (reviewing(id)) turn++; }) }]);
    };
    const verdict = () => {
      const id = ++turn, k = picks(), yes = C.signatories(k);
      speak([...C.WORLDS.map(w => [T.TABLE.seats[w][0], C.said((yes.includes(w) ? T.TABLE.yes : T.TABLE.no)[w], known()), yes.includes(w) ? 'Signed.' : 'Then it is written down.'])], () => {
        if (!reviewing(id)) return;
        choose('The table', `${yes.length} of 5 will sign`,
          `Only the worlds that sign are bound by these terms. ${yes.length ? 'Refusals are recorded without punishment.' : 'Nobody will sign, and that is an allowed outcome.'} You can reopen the clauses now; closing the sitting records the final decision.`, [
            { t: 'Close the sitting on these terms', f: later(() => { if (!reviewing(id) || !C.closeTable(flags)) return; turn++; save(); acknowledgment(); }) },
            { t: 'Reopen the three clauses', f: later(() => { if (reviewing(id)) clauses(); }) },
            { t: 'Let them talk a while', f: later(() => { if (reviewing(id)) turn++; }) }]);
      });
    };
    if (recorded()) acknowledgment(); else speak(T.TABLE.open, () => clauses());
  };
  const table = () => [
    step('Dock at the Zenith Exchange and walk into the arrival hall', { cp: true, marker: () => way('space', HEAD(), 'Zenith Exchange'), sub: () => route('space'),
      tick: () => G.zone === 'space' && G.mode === 'foot' && G.player.pos.distanceTo(HEAD()) < 40 }),
    gather('Hear all five delegates’ terms for safe passage', 'space', C.WORLDS.map(w => { const [name, look, coat, pages] = T.TABLE.seats[w]; return person(name, SEATS[w], look, coat, next => speak(pages, next)); }), { extra: visitors, set: setTable }),
    gather('Put the three clauses to the table: passage, records and oversight', 'space', [{ label: 'The head of the table', use: 'Open the sitting', at: HEAD, paper: true, run: sitting }], { extra: [...seated, ...visitors], set: setTable }),
    gather('Hear Comptroller Solo and reopen the closed voyage', 'space', [person('Comptroller Solo', hall(0, 6), 'hale', 0x3d4046, next => speak([...T.TABLE.sohl, ...T.TABLE.sohlYes], next))], { extra: [...seated, ...visitors], set: setTable }),
  ];

  // ================================================================ Act V
  const FROM = V3(1900, 520, 3300), GOAL = V3(700, 160, 1500);
  const crossing = () => {
    const s = step('Join the New Hope at the edge of Halden approach', { cp: true, hot: true, marker: () => way('space', s.d?.m?.alive ? s.d.m.pos : FROM, 'New Hope'),
      sub: () => { const m = s.d?.m; return route('space') || (m ? `Hull ${Math.max(0, Math.round(m.hull / m.hullMax * 100))}% · ${Math.round(m.pos.distanceTo(GOAL))} m to go` : ''); },
      tick: (_, b, dt) => {
        const d = s.d, reset = () => { b.clear(); s.d = { rest: 6 }; s.text = 'Join the New Hope at the edge of Halden approach'; return false; };
        if ((d.rest = (d.rest || 0) - dt) > 0) return false;
        if (G.zone !== 'space') return d.m ? reset() : false;
        if (!d.m) {
          if (!flying() || G.player.pos.distanceTo(FROM) > 900) return false;
          const k = picks();
          d.m = theShip(b, FROM, { face: GOAL }); if (!d.m) return false;
          d.m.faction = 'kindling'; if (k.rescue === 'berth') { d.m.hull *= .9; }
          d.crew = C.escorts(k).map(([type, name], i) => { const [e] = b.ships(type, 'kindling', 1, off(FROM, (i % 2 ? 1 : -1) * (130 + 40 * i), 40, 60 * i - 80), { spread: 8, name, skill: .3 }); return e; });
          d.foes = []; d.wave = 0; d.t = 0; d.call = 0; d.full = d.m.pos.distanceTo(GOAL);
          G.api.radio(...T.LANE.muster); s.text = 'Hold the lane while she comes in';
          return false;
        }
        if (d.m.removed) return reset();
        if (!d.m.alive) { G.api.radio(...T.LANE.lost); return reset(); }
        d.t += dt;
        // the roll of who came, one voice at a time
        if (d.call < d.crew.length && d.t > 5 + d.call * 4) { const e = d.crew[d.call++], line = e && C.said(T.LANE.roll[e.name], known()); if (line) G.api.radio(e.name, line); }
        const leftTo = steer(d.m, GOAL, 26), gone = 1 - leftTo / d.full;
        const raid = (n, extra, line) => {
          d.wave++; G.api.radio(...line); const low = G.quality === 0, at = off(d.m.pos, d.wave % 2 ? 520 : -480, 110, -420);
          d.foes.push(...b.ships('scrapper', 'pirate', low ? n - 1 : n, at, { spread: 130, skill: .3, name: 'Salvor', face: d.m.pos }));
          if (extra) d.foes.push(...b.ships('halberd', 'pirate', 1, off(at, 0, 60, -60), { spread: 20, skill: .25, name: 'Salvor gunship', face: d.m.pos }));
          for (let i = 0; i < d.foes.length; i += 2) d.foes[i].target = d.m;
        };
        if (d.wave === 0 && gone > .12) raid(4, false, T.LANE.wave1);
        else if (d.wave === 1 && gone > .5) raid(4, true, T.LANE.wave2);
        if (!d.hurt && d.m.hull < d.m.hullMax * .5) { d.hurt = true; G.api.radio(...T.LANE.hurt); }
        if (leftTo < 130 && d.wave > 1 && d.foes.every(e => !e.alive)) { G.api.radio(...T.LANE.won); return true; }
        if (leftTo < 130) s.text = 'She is at the door. Clear the last of them';
        return false;
      } });
    s.fight = true; return s;
  };
  let named = null;
  const lane = () => [
    crossing(),
    gather('Land at Halden and meet the ship', 'city', [person('Kip Vaylen', desk(4, 4), 'jinx', 0xc4702d, next => speak(T.LANE.wick, next))], { extra: [{ at: desk(-4, 4), look: 'mirel', coat: 0x5a6a72, name: 'Sela Annick', pages: T.LANE.annick }, { at: desk(6, 6), look: 'marsh', coat: 0x6a5a48 }, { at: inesAt, look: 'tamsin', coat: 0x39576a }] }),
    gather('Name what the five worlds have agreed and record the outcome', 'city', [ines(next => {
      const can = C.eligible(picks()), [who, text] = T.LANE.ask;
      speak(T.LANE.before, () => choose(who, 'This is the ending of the campaign', text, [
        ...C.RESOLUTIONS.map(id => ({ t: T.LANE.endings[id][0], note: can.includes(id) ? T.LANE.endings[id][1] : 'The terms signed at Zenith will not carry it', off: !can.includes(id),
          f: later(() => speak([[T.LANE.endings[id][0], T.LANE.endings[id][2], 'So that is what it is.'], ...T.LANE.close[id], ...T.LANE.last, ...letters()], () => { named = id; next(); })) })),
        { t: 'Let me think', f: later() }]));
    })]),
  ];

  // ---------------------------------------------------------------- the eight jobs
  const STEPS = { cv_arrivals: arrivals, cv_kharuun: kharuun, cv_elyndra: elyndra, cv_chandra: chandra, cv_habes: habes, cv_margin: margin, cv_table: table, cv_lane: lane };
  const jobs = Object.fromEntries(C.KINDS.map(kind => [kind, () => ({
    title: T.TITLE[kind][0], desc: T.TITLE[kind][2], reward: REWARD[kind], xp: kind === 'cv_lane' ? 400 : 180, roams: true, steps: STEPS[kind],
    win() {
      if (!C.finish(G.flags, kind)) return;
      note(T.LOG[kind]); unlock('cv_settling'); if (kind === 'cv_margin') unlock('cv_margin');
      if (GIFT[kind]) { const r = grant({ items: [GIFT[kind]] }, kind); if (r.ok && r.got.length) toast(`Received: ${r.got.join(', ')}`, 'good'); }
      if (kind === 'cv_lane') { C.resolve(G.flags, named); note(`The Convergence: ${T.LANE.endings[named][0]}.`); ui.banner('The Convergence', T.LANE.endings[named][0], 'narrative'); }
    },
  })]));

  // ---------------------------------------------------------------- offers
  const open = () => C.openKinds(G.flags, G.story), begin = kind => startJob(Object.assign(makeJob(kind), { from: C.readConvergence(G.flags).aside?.[kind] }));
  const where = k => (WORLD[k] ? `${WORLD[k]}. ${T.TITLE[k][2]}` : T.TITLE[k][2]);
  const nextStop = () => { const l = open(); if (!l.length) return; choose('The Convergence', T.TITLE[l[0]][1].split(':')[0], l.length > 1 ? `${l.length > 2 ? 'Three' : 'Two'} worlds left to investigate before the rescue. Choose any order; local campaigns remain open.` : T.TITLE[l[0]][2], [
    ...l.map(k => ({ t: T.TITLE[k][0], note: where(k), f: later(() => begin(k)) })), { t: 'Later. Odessa keeps the file', f: later() }]); };
  const showLeads = () => speak(C.leads(G.flags).map(l => [l.who, l.line, l.reply]));
  let calm = 0, asked = '';
  // Between chapters the campaign still says where it is waiting, for a player it came first for
  const waiting = () => {
    if (!H.free() || !C.guides(G.flags) || G.prologueActive || C.KINDS.includes(running())) return null;
    const l = open(); if (!l.length) return null;
    const n = C.readConvergence(G.flags).done.length;
    return { title: 'The Convergence', text: !n ? 'Talk to Odessa at her Halden workshop' : l.length > 1 ? 'Choose the next world with Odessa' : `Ask Odessa about “${T.TITLE[l[0]][0]}”`, sub: running() ? 'After your current job' : route('city') || (n ? undefined : 'Or see Brannik at the Broken Compass, or go anywhere you like'), marker: () => way('city', npcMark('odessa').pos, 'Odessa') };
  };
  return {
    // Chapters Odessa would offer now, and those finished: read-only, for the journal and the map
    offers: () => (G.prologueActive ? [] : open().filter(k => k !== running()).map(k => ({ kind: k, title: T.TITLE[k][0], act: T.TITLE[k][1], hint: T.TITLE[k][2] }))),
    finished: () => C.readConvergence(G.flags).done.filter(k => T.TITLE[k]).map(k => ({ kind: k, title: T.TITLE[k][0], act: T.TITLE[k][1] })),
    guides: () => C.guides(G.flags), unheard: () => C.guides(G.flags) && !C.readConvergence(G.flags).heard,
    // Dropped at the job board, a chapter keeps its place
    setAside(kind, i) { asked = C.readConvergence(G.flags).done.length; return C.setAside(G.flags, kind, i); },
    lead: () => C.lead(G.flags), waiting, spent: kind => C.KINDS.includes(kind) && !open().includes(kind),
    jobs, deeds: Object.fromEntries(C.KINDS.map(k => [k, [1, ['traders', 3]]])),
    services(id, busy) {
      if (id !== 'odessa') return [];
      if (C.readConvergence(G.flags).resolution) return [{ t: 'Who is asking for me now?', note: 'The Convergence: five leads', f: later(showLeads) }];
      const l = open(); if (!l.length) return [];
      return [l[0] === 'cv_arrivals' ? { t: 'Ask about the opposite of a delivery', note: busy ? 'After your current job' : 'The Convergence, Act I', off: busy, f: later(() => (C.readConvergence(G.flags).aside?.cv_arrivals ? begin('cv_arrivals') : speak(T.OFFER, () => begin('cv_arrivals')))) } : { t: 'The New Hope', note: busy ? 'After your current job' : 'The Convergence', off: busy, f: later(nextStop) }];
    },
    greet: id => (C.readConvergence(G.flags).resolution ? C.said(T.AFTER[id], known()) : undefined),
    // Odessa's one call, and after each chapter one question about where to go next, on whatever world the player is
    update(dt, quiet) {
      const s = C.readConvergence(G.flags), n = s.done.length;
      if (quiet || running() || uiOpen() || G.prologueActive || !G.player?.alive || !open().length) { calm = 0; return; }
      if ((calm += dt) < (n ? 4 : 9)) return;
      calm = 0;
      if (!n) { if (!s.heard && G.zone === 'city' && G.mode === 'foot') { C.hear(G.flags); ui.banner('The Convergence', 'Odessa has a harder one', 'narrative'); G.api.radio(...T.CALL); save(); } return; }
      if (asked === n || G.heat > 0 || (G.mode !== 'foot' && G.mode !== 'fly') || G.skip || G.crossing) return;
      asked = n; document.exitPointerLock?.(); nextStop();
    },
  };
}
