// The Convergence: the later campaign, eight chapters across five worlds (docs/CONVERGENCE.md).
// Chapters are ordinary roaming jobs. What anybody says is in convergence-script.js, the record in convergence-state.js.
import * as THREE from 'three';
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import * as R from './rpg.js';
import { grant } from './commerce.js';
import { note, unlock, CODEX } from './journal.js';
import { zoneRoot, addProvider } from './world.js';
import { surfaceFor } from './universe.js';
import { zenithPoint } from './zenith.js';
import { SITES } from './khland.js';
import * as C from './convergence-state.js';
import {CONVERGENCE_OFFER_ACCESS_KEY,worldAccessDecision} from './access.js';
import * as T from './convergence-script.js';
import { nudge, registerContact } from './relations.js';
import { members } from './factions.js';
import { createCampaignKit, keep, slab, wood, page } from './campaign-kit.js';

for (const r of T.CODEX_ROWS) CODEX[r.id] = r;
const REWARD = { cv_arrivals: 350, cv_kharuun: 500, cv_elyndra: 500, cv_chandra: 450, cv_habes: 550, cv_margin: 700, cv_table: 500, cv_lane: 1200 };
const GIFT = { cv_arrivals: ['repair_kit', 1], cv_kharuun: ['medkit', 1], cv_habes: ['repair_kit', 2], cv_margin: ['shield_cell', 2], cv_lane: ['repair_kit', 2] };
const WORLD = { cv_kharuun: 'Kharuun', cv_elyndra: 'Elyndra', cv_chandra: 'Chandra', cv_habes: 'Habes' };
// The people of this campaign, kept with every other contact. Each remembers one decision, once; nobody is lost for good over it
for (const [id, name, world] of [['cv-ines', 'Wedge Antlers', 'Veyra'], ['cv-brume', 'Captain Kierten Lore', 'New Hope'], ['cv-jorren', 'Jayna Blolo', 'Kharuun'], ['cv-hadda', 'Warden Hadda Roun', 'Kharuun'], ['cv-tove', 'Observer Andorstra Thumb', 'Elyndra'], ['cv-maren', 'Clerk Maulgus Dark', 'Chandra'], ['cv-aster', 'Hal Horne', 'Habes'], ['cv-varrow', 'Landar Gargorian', 'Habes'], ['sg-corrin', 'Corrin Rael', 'The lamp lane'], ['sg-iva', 'Iva Rael', 'The lamp lane'], ['sg-sceld', 'Marshal Oriane Sceld', 'Sceld’s fleet']]) registerContact(id, name, world);
const BONDS = {
  witness: { public: [['cv-ines', 30]], limited: [['cv-ines', 15]], hidden: [['cv-ines', 5]] },
  kharuun: { families: [['cv-jorren', 30], ['cv-hadda', 12]], cistern: [['cv-hadda', 30], ['cv-jorren', -10]] },
  elyndra: { sealed: [['cv-tove', 30], ['cv-brume', 10]], open: [['cv-tove', 15], ['cv-brume', -5]] },
  chandra: { voices: [['cv-maren', 30]], count: [['cv-maren', 12]] }, habes: { crest: [['cv-aster', 30]], plain: [['cv-aster', 15], ['cv-brume', 10]] },
  varrow: { spared: [['cv-varrow', 30]], driven: [['cv-varrow', -15]] }, rescue: { berth: [['cv-brume', 30]], hold: [['cv-brume', 30]] },
  lamp: { relit: [['sg-corrin', 15], ['sg-iva', 15]], thanked: [['sg-corrin', 30]] }, sceld: { thanked: [['sg-sceld', 30]], refused: [['sg-sceld', 10], ['cv-brume', 10]] },
};
const settle = (key, value) => { if (!C.pick(G.flags, key, value)) return false; for (const [id, n] of BONDS[key]?.[value] || []) nudge(id, n, 'convergence-' + key); return true; };
const letters = () => Object.entries(T.LETTERS).map(([k, l]) => l[picks()[k]]).filter(Boolean);
const picks = () => C.readConvergence(G.flags).picks;
// The table shares its shapes and materials for the whole session
const roundTable = () => { const g = new THREE.Group(), top = new THREE.Mesh(keep('top', () => new THREE.CylinderGeometry(2.7, 2.6, .14, 28)), wood()), foot = new THREE.Mesh(keep('foot', () => new THREE.CylinderGeometry(.7, 1.3, .86, 14)), wood());
  top.position.y = .93; foot.position.y = .43; g.add(top, foot); for (let i = 0; i < 5; i++) { const s = slab(.42, .015, .3, page(), 1.01), a = -.2 + i * .885; s.position.x = Math.cos(a) * 2; s.position.z = Math.sin(a) * 2; g.add(s); } return g; };

export function createConvergence(H) {
  const { step, kill, choose, toast, later, npcMark, makeJob, startJob, uiOpen, running, off } = H;
  const save = () => G.api.save();
  // What this playthrough has settled, for lines that depend on it
  const known = () => { const s = C.readConvergence(G.flags); return { picks: s.picks, done: s.done, resolution: s.resolution, hush: !!G.flags.hush, member: members() }; };
  // Early aid decisions are firm: they save before their aftermath, and a resumed checkpoint finishes that response
  const { speak, way, route, reachZone, ground, gather, person, doc, decide, talkCity, flyTo, ask, still, tough, steer, fork, flying } =
    createCampaignKit(H, { fits: when => C.fits(when, known()), settle, chosen: key => picks()[key], firm: key => ['witness', 'route', 'kharuun', 'lamp', 'sceld'].includes(key) });

  // ================================================================ Act I
  const desk = (dx, dz) => () => off(npcMark('odessa').pos, dx, 0, dz);
  const inesAt = desk(9, 5);
  const ines = run => person('Wedge Antlers', inesAt, 'tamsin', 0x39576a, run);
  const TENDER = V3(1200, 420, 1600);
  const arrivals = () => [
    gather('Ask Wedge Antlers, at the desk by Odessa’s workshop, who saw the ship land', 'city', [ines(next => speak(T.ARRIVALS.ines, next))]),
    gather('Read the three posted records to see where Wedge’s entry went', 'city', T.ARRIVALS.copies.map(([label, pages], i) => doc(label, desk(...[[-4, 4], [0, 6], [6, 0]][i]), pages)), { extra: [{ at: inesAt, look: 'tamsin', coat: 0x39576a }] }),
    gather('Ask Wedge who wrote the landing, and who carried it away', 'city', [ines(next => speak(T.ARRIVALS.confess, () => decide('witness', T.ARRIVALS.witness, next)))]),
    kill('Fly to the tender emergency beacon in Veyra orbit. Drive off the salvors before they take it', { cp: true, hot: true, zone: 'space', range: 900, at: () => TENDER, label: 'Drifting tender', marker: () => way('space', TENDER, 'Drifting tender'),
      spawn: b => { still(b, 'shuttle', TENDER, 'New Hope’s tender'); G.api.radio(...T.ARRIVALS.salvors); return b.ships('scrapper', 'pirate', 2, off(TENDER, 160, 40, -140), { spread: 70, skill: .2, name: 'Salvor' }); } }),
    flyTo('Fly close to the tender and play its recorder for news of the passengers', 'space', () => TENDER, { label: 'New Hope’s tender', r: 160, hold: 2, scene: b => still(b, 'shuttle', TENDER, 'New Hope’s tender'), pages: () => { G.api.radio(...T.ARRIVALS.away); return T.ARRIVALS.tender; } }),
    talkCity('odessa', 'Return to Odessa with Kip’s recording and choose who can reopen the voyage', next => decide('route', T.ARRIVALS.route, next)),
    fork(() => (picks().route === 'hearing' ? talkCity('anwe', 'File the missing ship inquiry with Registrar Anwe at the Concord', next => speak(T.ARRIVALS.hearing, next)) : talkCity('quellan', 'Bring the disputed voyage records to Envoy Quellan at the Legation', next => speak(T.ARRIVALS.joint, next)))),
  ];
  // ================================================================ Act II, five tables apart
  const WELL = ground('kharuun', SITES.warden.x, SITES.warden.z), POD = ground('kharuun', 440, -232);
  const hadda = run => ({ label: 'Warden Hadda Roun', use: 'Talk to Warden Hadda Roun', at: WELL, run });
  const kharuun = () => [
    reachZone('Travel to Kharuun and follow the New Hope’s route', 'kharuun'),
    gather('Ask Warden Roun why Ashwater refused the New Hope', 'kharuun', [hadda(next => speak(T.KHARUUN.hadda, next))]),
    kill('Stop pickers stripping the pod the New Hope dropped, east of town', { cp: true, hot: true, zone: 'kharuun', range: 75, at: POD, label: 'Fallen pod', marker: () => way('kharuun', POD(), 'Fallen pod'),
      spawn: b => { G.api.radio(...T.KHARUUN.picker); const p = POD(); return b.troops('thug', 'pirate', [off(p, 7, 0, -5), off(p, -6, 0, -8), off(p, 2, 0, -12)]); } }),
    gather('Read who the New Hope meant the pod for', 'kharuun', [doc('Drop pod', POD, T.KHARUUN.pod)]),
    gather('Talk to Jayna Blolo and the displaced families at the well wall', 'kharuun', [person('Jayna Blolo', ground('kharuun', -20, 14), 'rebel', 0x7a6248, next => speak(T.KHARUUN.jorren, next))], { extra: [{ at: ground('kharuun', -24, 18), look: 'wenna', coat: 0x6a5a48 }, { at: ground('kharuun', -14, 8), look: 'pim', coat: 0x8a6a4a, name: 'Jayna’s girl', pages: T.KHARUUN.girl }] }),
    gather('Return to Warden Roun to decide who receives the water filters', 'kharuun', [hadda(next => speak(T.KHARUUN.weigh, () => decide('kharuun', T.KHARUUN.choice, () => speak(T.KHARUUN.after, next))))]),
  ];

  const toveAt = ground('elyndra', 14, 2), BUOY = V3(430, 70, 330);
  const MARKS = [[120, 100, 90], [230, 85, 40], [330, 75, 90], [390, 65, 190], [420, 60, 270], [430, 70, 330]];
  const tove = run => person('Observer Andorstra Thumb', toveAt, 'ilse', 0x4b8d86, run);
  const elyndra = () => [
    reachZone('Cross to Elyndra to recover the ship’s flight record', 'elyndra'),
    gather('Find the tower observer at Crownwater', 'elyndra', [tove(next => speak(T.ELYNDRA.tove, next))], { extra: [{ at: ground('elyndra', 19, 7), look: 'mirel', coat: 0x3f6f73, name: 'Iva Rael', pages: T.ELYNDRA.keeper }] }),
    step('Fly the tide marks to the buoy for Thumb: it heard what she did not see', { cp: true, start: () => G.api.radio(...T.ELYNDRA.iva), sub: s => route('elyndra') || `${s.d?.r?.next || 0} of ${MARKS.length}`,
      marker: s => { const m = MARKS[Math.min(MARKS.length - 1, s.d?.r?.next || 0)]; return way('elyndra', V3(...m), 'Tide mark'); },
      tick: (s, b) => {
        if (G.zone !== 'elyndra') { if (s.d.r) { b.clear(); s.d.r = null; } return false; }
        s.d.r ||= b.rings(MARKS.map(m => V3(...m)));
        return s.d.r.done;
      } }),
    flyTo('Hold by the buoy while it passes its tape', 'elyndra', () => BUOY, { label: 'Tide buoy', r: 190, hold: 1.5, pages: () => [...T.ELYNDRA.buoy, ['The tape', G.flags.hush ? T.ELYNDRA.hushYes : T.ELYNDRA.hushNo, 'Stop the tape.'], T.ELYNDRA.still] }),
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
    const s = step('A pilot paid to turn people back is shadowing you. Meet him', { cp: true, marker: () => way('habes-orbit', s.d?.e?.alive ? s.d.e.pos : DUEL(), 'Landar Gargorian'),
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
    reachZone('Return to Habes orbit: the ship hides in the Lantern Drift, past lights nobody owns', 'habes-orbit'),
    ...LAMPS.map((p, i) => flyTo(['Follow whatever that light is, slowly: trace the missing ship', 'There is another one: follow the next lamp', 'And another: approach the last lamp'][i], 'habes-orbit', () => HO(...p), { label: 'A lamp', r: 170, hold: 1, pages: () => [['A lamp', T.MARGIN.lamps[i], i < 2 ? 'Go on.' : 'Lamps on. Slowly.']] })),
    flyTo('Come alongside with your lamps on, so they know you are no salvor', 'habes-orbit', HIDE, { label: 'New Hope', r: 260, hold: 1.5, scene: b => theShip(b, HIDE()), pages: () => next => speak(T.MARGIN.corrin, () => decide('lamp', T.MARGIN.lamp, () => speak(T.MARGIN.brume, next))) }),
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
    gather('Hear Comptroller Solo, and an uninvited Marshal, to reopen the voyage', 'space', [person('Comptroller Solo', hall(0, 6), 'hale', 0x3d4046, next => speak(T.TABLE.sceld, () => decide('sceld', T.TABLE.sceldChoice, () => speak([...T.TABLE.sohl, ...T.TABLE.sohlYes], next))))], { extra: [...seated, ...visitors, { at: hall(4, 6), look: 'anwe', coat: 0x2f4560 }], set: setTable }),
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
      speak([...T.LANE.before, T.LANE.mine], () => choose(who, 'This is the ending of the campaign', text, [
        ...C.RESOLUTIONS.map(id => ({ t: T.LANE.endings[id][0], note: can.includes(id) ? T.LANE.endings[id][1] : 'The terms signed at Zenith will not carry it', off: !can.includes(id),
          f: later(() => speak([[T.LANE.endings[id][0], T.LANE.endings[id][2], 'So that is what it is.'], ...T.LANE.close[id], ...T.LANE.last, ...letters(), ...T.LANE.lanes], () => { named = id; next(); })) })),
        { t: 'Let me think', f: later() }]));
    })]),
  ];

  // ---------------------------------------------------------------- the eight jobs
  const STEPS = { cv_arrivals: arrivals, cv_kharuun: kharuun, cv_elyndra: elyndra, cv_chandra: chandra, cv_habes: habes, cv_margin: margin, cv_table: table, cv_lane: lane };
  const jobs = Object.fromEntries(C.KINDS.map(kind => [kind, () => ({
    title: T.TITLE[kind][0], desc: T.TITLE[kind][2], reward: REWARD[kind], xp: kind === 'cv_lane' ? 400 : 180, roams: true, steps: STEPS[kind],
    win() {
      if (!C.finish(G.flags, kind)) return;
      note(T.LOG[kind]); const late = { cv_margin: 'lamp', cv_table: 'sceld' }[kind], told = late && T.PICK_LOG[late][picks()[late]]; if (told) note(told);
      unlock('cv_settling'); if (kind === 'cv_margin') unlock('cv_margin');
      if (GIFT[kind]) { const r = grant({ items: [GIFT[kind]] }, kind); if (r.ok && r.got.length) toast(`Received: ${r.got.join(', ')}`, 'good'); }
      if (kind === 'cv_lane') { C.resolve(G.flags, named); note(`The Convergence: ${T.LANE.endings[named][0]}.`); ui.banner('The Convergence', T.LANE.endings[named][0], 'narrative'); }
    },
  })]));

  // ---------------------------------------------------------------- offers
  // Optional offer policy applies to NEW starts only. Existing checkpoint
  // validity and structural chapter dependencies are handled by eligibleKinds.
  // A recorded set-aside is recovery, not a new start; developer settings must
  // never strand that chapter or alter the player's decisions.
  const offerAccess = (kind, eligible=C.eligibleKinds(G.flags), record=C.readConvergence(G.flags)) =>
    worldAccessDecision(G.worldAccess,CONVERGENCE_OFFER_ACCESS_KEY,{
      technical: !G.prologueActive && eligible.includes(kind),
      technicalWhy:G.prologueActive?'Finish the historical tutorial first.':'This chapter is not structurally available.',
      progression:G.story>=1,
      progressionWhy:'Complete the opening journey before starting a new Convergence chapter in Campaign Progression.',
      continuation:Object.hasOwn(record.aside||{},kind),
    });
  const open = () => { const eligible=C.eligibleKinds(G.flags),record=C.readConvergence(G.flags);return eligible.filter(kind=>offerAccess(kind,eligible,record).ok); };
  const guideActive = () => C.guides(G.flags,running()) && (C.KINDS.includes(running()) || open().length>0);
  const begin = kind => {
    const access=offerAccess(kind);
    if (!access.ok) { toast(access.why,'info'); return false; }
    const started = startJob(Object.assign(makeJob(kind), { from: C.readConvergence(G.flags).aside?.[kind] }));
    // Only an accepted ordinary offer starts guidance; save after the marker
    // so an accepted chapter's exact checkpoint survives Continue.
    if (started && C.lead(G.flags)) save();
    return started;
  };
  const where = k => (WORLD[k] ? `${WORLD[k]}. ${T.TITLE[k][2]}` : T.TITLE[k][2]);
  const nextStop = () => { const l = open(); if (!l.length) return; choose('The Convergence', T.TITLE[l[0]][1].split(':')[0], l.length > 1 ? `${l.length > 2 ? 'Three' : 'Two'} worlds left to investigate before the rescue. Choose any order; local campaigns remain open.` : T.TITLE[l[0]][2], [
    ...l.map(k => ({ t: T.TITLE[k][0], note: where(k), f: later(() => begin(k)) })), { t: 'Later. Odessa keeps the file', f: later() }]); };
  const showLeads = () => speak(C.leads(G.flags).map(l => [l.who, l.line, l.reply]));
  let calm = 0, asked = '';
  // Between chapters, continue guidance for a player who actually chose it.
  const waiting = () => {
    if (!H.free() || !guideActive() || G.prologueActive || C.KINDS.includes(running())) return null;
    const l = open(); if (!l.length) return null;
    const n = C.readConvergence(G.flags).done.length;
    return { title: 'The Convergence', text: !n ? 'Talk to Odessa at her Halden workshop' : l.length > 1 ? 'Choose the next world with Odessa' : `Ask Odessa about “${T.TITLE[l[0]][0]}”`, sub: running() ? 'After your current job' : route('city') || (n ? undefined : 'Or see Brannik at the Broken Compass, or go anywhere you like'), marker: () => way('city', npcMark('odessa').pos, 'Odessa') };
  };
  return {
    // Chapters Odessa would offer now, and those finished: read-only, for the journal and the map
    offers: () => (G.prologueActive ? [] : open().filter(k => k !== running()).map(k => ({ kind: k, title: T.TITLE[k][0], act: T.TITLE[k][1], hint: T.TITLE[k][2] }))),
    finished: () => C.readConvergence(G.flags).done.filter(k => T.TITLE[k]).map(k => ({ kind: k, title: T.TITLE[k][0], act: T.TITLE[k][1] })),
    guides: guideActive, unheard: () => guideActive() && !C.readConvergence(G.flags).heard,
    // Dropped at the job board, a chapter keeps its place
    setAside(kind, i) { asked = C.readConvergence(G.flags).done.length; return C.setAside(G.flags, kind, i); },
    lead: () => C.lead(G.flags), waiting, spent: kind => C.KINDS.includes(kind) && !C.eligibleKinds(G.flags).includes(kind),
    jobs, deeds: Object.fromEntries(C.KINDS.map(k => [k, [1, ['traders', 3]]])),
    services(id, busy) {
      if (id !== 'odessa' || G.prologueActive) return [];
      if (C.readConvergence(G.flags).resolution) return [{ t: 'Who is asking for me now?', note: 'The Convergence: five leads', f: later(showLeads) }];
      const l = open();
      if (!l.length) {
        const eligible=C.eligibleKinds(G.flags);
        return eligible.length?[{t:'The Convergence',note:offerAccess(eligible[0]).why,off:true}]:[];
      }
      return [l[0] === 'cv_arrivals' ? { t: 'Ask about the opposite of a delivery', note: busy ? 'After your current job' : 'The Convergence, Act I', off: busy, f: later(() => {
        // Recheck even before the dialogue; its completion will also call begin.
        const access=offerAccess('cv_arrivals');
        if(!access.ok){toast(access.why,'info');return false;}
        return C.readConvergence(G.flags).aside?.cv_arrivals!=null?begin('cv_arrivals'):speak(T.OFFER,()=>begin('cv_arrivals'));
      }) } : { t: 'The New Hope', note: busy ? 'After your current job' : 'The Convergence', off: busy, f: later(nextStop) }];
    },
    greet: id => (C.readConvergence(G.flags).resolution ? C.said(T.AFTER[id], known()) : undefined),
    // Odessa's one call, and after each chapter one question about where to go next, on whatever world the player is
    update(dt, quiet) {
      const s = C.readConvergence(G.flags), n = s.done.length;
      if (quiet || running() || uiOpen() || G.prologueActive || !G.player?.alive || !open().length || !C.hasProgress(G.flags, running())) { calm = 0; return; }
      if ((calm += dt) < (n ? 4 : 9)) return;
      calm = 0;
      if (!n) { if (!s.heard && G.zone === 'city' && G.mode === 'foot') { C.hear(G.flags); ui.banner('The Convergence', 'Odessa has a harder one', 'narrative'); G.api.radio(...T.CALL); save(); } return; }
      if (asked === n || G.heat > 0 || (G.mode !== 'foot' && G.mode !== 'fly') || G.skip || G.crossing) return;
      asked = n; document.exitPointerLock?.(); nextStop();
    },
  };
}
