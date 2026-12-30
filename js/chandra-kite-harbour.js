// Kite Harbour: the solar-sail yard above Chandra. A third civic dock with a
// sail loft, a chandlery, a survey of the sailing grounds and a regatta: three
// skippers, three courses, and a rival kite that really flies the course.
import { G, V3, Kit, THREE } from './core.js';
import { ui } from './ui.js';
import { CENTER, ORBIT, ZONE } from './chandra-data.js';
import { registerMerchant } from './merchants.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { grant } from './commerce.js';
import { addXp } from './rpg.js';
import { note, bump, CODEX, unlock } from './journal.js';
import { registerContact, nudge, stage } from './relations.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { zoneRoot } from './world.js';
import { dayKey } from './contracts.js';
import { cleanSeven } from './chandra-seven-data.js';

const at = (x, y, z) => [CENTER[0] + x, CENTER[1] + y, CENTER[2] + z], flat = { flat: true };
export const KITE = { id: 'chandra-kite-harbour', name: 'Kite Harbour', pos: V3(...at(1900, 1420, 8700)), desc: { blurb: 'The sailmakers\u2019 yard. Boats with no engines, moored to a station that has opinions about engines.' } };
const P = KITE.pos, FLOOR = P.y - 49, STORE = 'kite-harbour-loft';
export const KITE_SPOT = { store: V3(P.x + 8, FLOOR, P.z - 59), master: V3(P.x + 2, FLOOR, P.z - 78), board: V3(P.x - 9.6, FLOOR, P.z - 78) };
registerContact('chandra-ondine', 'Ondine Farrow', 'Chandra');
registerMerchant({ id: STORE, who: STORE, name: 'The Sail Loft', spec: 'orbital', place: KITE.id, zone: ORBIT, world: ZONE, spot: KITE_SPOT.store.toArray(), faction: 'traders', mul: .98, purse: 1600, buys: ['utility', 'material', 'component'], stock: [['weave_fibre', 10], ['repair_kit', 5], ['boost_charge', 5], ['shield_cell', 3], ['circuit', 4]], services: ['repair', 'craft'] });
CODEX['kite-harbour'] = { id: 'kite-harbour', cat: 'places', map: ['chandra-orbit', 'chandra-kite-harbour'], title: 'Kite Harbour', text: 'Sevenbridge weaves the sails and sends them up by the tram-load. Nobody has needed a light-sail in two centuries. There is a four-year waiting list.' };
// Three courses, each out from the harbour mouth and home again.
const C = (...l) => l.map(p => V3(...at(...p)));
export const COURSES = [
  { rival: 'Pell, aged eleven', time: 78, pay: 260, tint: 0xdcc081, say: 'Pell is eleven and sails like someone who has never been told about consequences.', gates: C([1900, 1500, 9500], [2500, 1650, 10100], [3200, 1500, 9900], [3400, 1250, 9200], [2900, 1200, 8500], [2300, 1420, 8150]) },
  { rival: 'Old Tarn', time: 88, pay: 420, tint: 0x9dbfae, say: 'Tarn has won this eleven times and apologised every time.', gates: C([1900, 1500, 9500], [1300, 1750, 10100], [450, 1900, 10000], [-100, 1550, 9450], [200, 1150, 8750], [850, 1050, 8250], [1450, 1350, 8000], [1750, 1650, 8250]) },
  { rival: 'Ondine Farrow', time: 96, pay: 680, tint: 0xc87a50, say: 'And then there is me.', gates: C([1900, 1500, 9500], [2300, 1950, 10200], [1700, 2300, 10800], [900, 1950, 10700], [500, 1450, 10100], [900, 1000, 9500], [1700, 850, 9250], [2600, 1000, 9100], [3000, 1450, 8650], [2350, 1650, 8250]) },
];
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (n, m) => (Number.isInteger(n) && n >= 0 && n <= m ? n : 0);
export const cleanKite = raw => { const a = plain(raw) ? raw : {}, best = Array.isArray(a.best) ? a.best : []; return { won: int(a.won, 3), day: int(a.day, 1e6), n: int(a.n, 99), best: COURSES.map((_, i) => (Number.isFinite(best[i]) && best[i] > 0 && best[i] < 3600 ? best[i] : 0)) }; };
export const kitePay = (i, won, first, n) => Math.round(won ? COURSES[i].pay * (first ? 1 : n < 2 ? .5 : .15) : 45);
const paths = COURSES.map(c => new THREE.CatmullRomCurve3(c.gates));

// A light-sail boat: four thin triangular sheets on a long spar. Reused for the moored fleet and the rival.
export function kite(K, x, y, z, s, c, ry = 0) { const co = Math.cos(ry), si = Math.sin(ry), put = (a, h, b) => [x + (a * co + b * si) * s, y + h * s, z + (-a * si + b * co) * s]; K.cyl(...put(0, 0, 0), .5 * s, .9 * s, 40 * s, 0xe6dfc7, { rx: Math.PI / 2, ...(ry ? { rx: 0, rz: Math.PI / 2 } : {}), seg: 6, flat: true }); for (const e of [-1, 1]) { K.taper(...put(e * 11, 9, 2), 20 * s, 18 * s, .3 * s, .06, 1, c, { ry, rz: e * .5, flat: true }); K.taper(...put(e * 9, -8, -4), 15 * s, 14 * s, .3 * s, .06, 1, 0xefe6d2, { ry, rz: Math.PI - e * .5, flat: true }); } K.box(...put(0, 0, -15), 3.4 * s, 3 * s, 8 * s, 0x44617f, { ry, flat: true }); K.box(...put(0, .6, -19.2), 2.4 * s, 1 * s, .4 * s, 0xffe2b8, { ry, glow: 1.6 }); }
export function dressKiteHarbour(K, add, boxes) {
  const IV = 0xe6dfc7, CE = 0x9dbfae, PE = 0xc87a50, BR = 0xad8051, IN = 0x44617f, GL = 0xffd9a0, tint = [PE, CE, 0xdcc081, 0xc99a94, IN];
  add(0, 58, -56, 70, 18, 116, IV); K.box(0, 67.8, -56, 74, 1.6, 120, BR, flat); add(0, 74, -70, 46, 14, 60, CE); K.box(0, 81.6, -70, 50, 1.4, 64, BR, flat);
  for (let k = -5; k <= 5; k++) K.box(k * 5.8, 58, 2.3, 3, 7, .5, GL, { glow: 1.3 }); for (const s of [-1, 1]) for (let k = 0; k < 8; k++) K.box(s * 35.3, 58, -106 + k * 14, .5, 7, 4, GL, { glow: 1.2 });
  // Three masts with full racing sails, the tallest amidships.
  for (const [x, z, h, w, c] of [[0, -70, 190, 92, PE], [-52, -34, 120, 58, CE], [52, -34, 120, 58, 0xdcc081]]) { K.cyl(x, 66 + h / 2, z, .9, 2.4, h, IV, { seg: 8, flat: true }); for (const s of [-1, 1]) { K.taper(x + s * w * .27, 82 + h * .42, z, w * .5, h * .74, .5, .04, 1, c, { rz: s * .06, flat: true }); for (let i = 0; i < 5; i++) K.box(x + s * w * .27 * (1 - i * .16), 80 + h * (.1 + i * .14), z + .6, w * .46 * (1 - i * .18), .5, .5, BR, flat); } K.box(x, 66 + h, z, 3, 3, 3, GL, { glow: 2 }); boxes.push({ x0: x - 4, x1: x + 4, y0: 66, y1: 66 + h, z0: z - 4, z1: z + 4 }); }
  // Two mooring arms with boats swinging on them.
  for (const s of [-1, 1]) { add(s * 96, 20, -40, 60, 3, 8, IV); add(s * 128, 20, -40, 5, 4, 170, IN); for (let i = 0; i < 4; i++) { const z = -108 + i * 46; K.box(s * 128, 24, z, 7, 2, 7, BR, flat); K.box(s * 128, 26, z, 1.4, 2, 1.4, GL, { glow: 1.8 }); kite(K, s * 156, 16 + (i % 2) * 12, z, .92, tint[(i + (s > 0 ? 2 : 0)) % 5]); } }
  // The loft, in the public aft deck: hanging cloth, a cutting table, a trophy wall.
  const y = -49, wood = 0x9b7850, dark = 0x5a4336, box = (x, h, z, w, t, d, c, solid, o = flat) => { K.box(x, y + h + t / 2, z, w, t, d, c, o); if (solid) boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h + t, z0: z - d / 2, z1: z + d / 2 }); };
  box(0, .02, -80, 28, .05, 24, wood); for (let i = -6; i <= 6; i++) box(i * 2.1, .06, -80, .06, .03, 24, dark);
  box(10, 0, -82, 5.6, .84, 9, dark, true); box(10, .84, -82, 6, .1, 9.4, wood); box(10, .95, -83, 4.6, .03, 5, PE); box(10.8, .98, -80.6, 3, .03, 3.4, CE); for (let i = 0; i < 4; i++) K.cyl(8 + i * 1.2, y + 1.12, -78.4, .16, .16, .9, tint[i], { rx: Math.PI / 2, seg: 8, flat: true });
  for (let i = 0; i < 6; i++) { const x = -11 + i * 4.4; K.cyl(x, y + 9.4, -80, .1, .1, 22, BR, { rx: Math.PI / 2, seg: 5, flat: true }); for (let j = 0; j < 3; j++) K.taper(x, y + 7.6 + (j % 2) * .5, -88 + j * 8, .08, 3.4, 5.4, 1, .25, tint[(i + j * 2) % 5], { rz: Math.PI, flat: true }); }
  box(-14, 0, -80, .7, 3.4, 13, dark, true); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) K.cyl(-13.5, y + .6 + r * .8, -85.6 + i * 1.6, .22, .1, .5, r % 2 ? BR : 0xe3e6e2, { seg: 8, flat: true });
  box(-9.8, 0, -80.6, 3.4, 1, 1.4, IN, true); box(-9.8, 1, -80.6, 3.2, .06, 1.2, 0xefe6d2, false, { glow: .6 }); for (const x of [-6, 0, 6]) { K.cyl(x, y + 6.6, -76, .03, .03, 2, dark, { seg: 4, flat: true }); K.cyl(x, y + 5.3, -76, .5, .42, .9, GL, { seg: 8, glow: 1.9 }); }
}

export function createKiteHarbour() {
  let handles = [], master = null, run = null, mounted = false, rival = null;
  const state = () => (G.flags.chandraKite = cleanKite(G.flags.chandraKite));
  const survey = createOrbitalOperations({ zone: ORBIT, dock: KITE.id, desk: KITE.name, counter: p => V3(p.pos.x - 6, p.y, p.pos.z - 59), peaceful: true,
    contract: { id: 'loose-spinnaker', title: 'A Loose Sail', name: 'Runaway sail', p: at(3900, 2100, 10600) },
    sites: [
      { id: 'kite-windrose', name: 'The Windrose', p: at(-900, 2300, 11200), verb: 'Read the Windrose', xp: 45, discovery: 'A brass flower that opens and closes with the solar wind. Sailors set their watches by it and are always late.' },
      { id: 'kite-becalmed', name: 'The Becalmed', p: at(4700, 700, 8900), verb: 'Hail the Becalmed', xp: 50, discovery: 'A sixty-year-old kite with a crew of two, who ran out of wind on their wedding trip, liked it, and stayed.' },
      { id: 'kite-weave-spill', name: 'Weave Spill', p: at(300, 400, 11400), verb: 'Gather the drifting weave', xp: 45, material: 'silk', units: 2, discovery: 'Sailcloth from a burst crate, folded by nothing but the light into something very like birds.' },
    ],
    reward: { credits: 500, xp: 95, faction: 'traders', standing: 3 }, briefing: 'A racing sail has slipped its boat and is now, technically, winning. Go out, come alongside gently, and bring me its tag before somebody gives it a prize.' });
  const here = p => G.zone === ORBIT && G.mode === 'foot' && G.api.dockedAt() === KITE.id && G.player?.alive && !G.prologueActive && G.player.pos.distanceTo(p) < 4.3;
  const dropRival = () => { rival?.removeFromParent(); rival?.traverse(o => o.geometry?.dispose()); rival = null; };
  const stop = why => { if (!run) return; run.ring.remove(); run = null; dropRival(); if (why) ui.toast(why, 'info'); };
  function start(i) {
    if (run) return; const c = COURSES[i]; run = { i, t: 0, live: false, ring: G.api.ringSet(c.gates.map(p => p.clone())) };
    const K = new Kit(); kite(K, 0, 0, 0, .9, c.tint); rival = K.build({ compact: true, cast: false }); rival.position.copy(c.gates[0]).add(V3(60, 20, 0)); zoneRoot(ORBIT).add(rival); ui.banner(`The Regatta: ${c.rival}`, 'Launch. The race starts when you cross the first gate');
  }
  function ondine() {
    const s = state(), city = cleanSeven(G.flags.sevenbridge), i = Math.min(s.won, 2); unlock('kite-harbour');
    ui.choose({ name: 'Ondine Farrow', sub: 'Harbour master \u00b7 ' + stage('chandra-ondine'), text: (city.step === 2 ? { close: 'They shut the kilns, then. I can see the city at night for the first time. It is smaller than I thought. I mean that kindly. ', hours: 'The smoke stops at dusk now. We watch it stop. Someone rings a bell. ', keep: 'Filter towers! They catch the light. We use them as a turning mark. ' }[city.motion] : 'On a still day you can see Sevenbridge from here, under a brown thumbprint. ') + (s.won < 3 ? `You have an engine, which is cheating, so you will be racing people who are better than you. ${COURSES[i].say}` : 'You have beaten all three of us. I have had the engine rule looked at. Sadly, you are inside it.'),
      opts: run ? [{ t: 'Withdraw from the race', f: () => stop('Withdrawn. The gates go dark') }, { t: 'Leave' }] : [...COURSES.slice(0, s.won + 1).map((c, k) => ({ t: `Race ${c.rival}${s.best[k] ? ` (your best ${s.best[k].toFixed(1)} s)` : ''}`, f: () => { if (here(KITE_SPOT.master)) start(k); } })), { t: 'Leave' }] });
  }
  function finish(won) {
    const s = state(), { i, t } = run, n = s.day === dayKey() ? s.n : 0, first = won && s.won === i, pay = kitePay(i, won, first, n), c = COURSES[i]; stop(); grant({ credits: pay }); addXp(first ? 110 : n < 2 ? 40 : 10, 'The Regatta'); if (won && !n) bump('jobs'); if (first) nudge('chandra-ondine', 10, 'win-' + i);
    s.best[i] = s.best[i] ? Math.min(s.best[i], t) : t; G.flags.chandraKite = { won: first ? i + 1 : s.won, day: dayKey(), n: Math.min(99, n + 1), best: s.best }; if (first) note(`Beat ${c.rival} round the Kite Harbour course in ${t.toFixed(1)} seconds.`); G.api.save(); ui.banner(won ? `Regatta: you beat ${c.rival}` : `Regatta: ${c.rival} got there first`, `${t.toFixed(1)} s against ${c.time} \u00b7 +${pay} credits`);
  }
  const board = () => { const s = state(); ui.choose({ name: 'The regatta board', sub: KITE.name, text: [...COURSES.map((c, i) => `${c.rival}: ${c.time} seconds.${s.won > i ? ' Beaten, by you.' : ''}`), 'At the bottom, in brass: "Most Improved, eleven years running: the wind."'].join('\n'), opts: [{ t: 'Leave' }] }); };
  const raceMarker = () => run ? { pos: run.ring.pts[Math.min(run.ring.next, run.ring.pts.length - 1)], zone: ORBIT, kind: 'job', title: 'The Regatta', label: `Gate ${run.ring.next + 1} of ${run.ring.pts.length}${run.live ? ` \u00b7 ${run.t.toFixed(0)} s, ${COURSES[run.i].rival} ${COURSES[run.i].time}` : ''}` } : null;
  const q = V3(), r = V3();
  return {
    survey,
    load() { if (mounted) return; mounted = true; survey.load(); master = makePerson({ ...LOOKS.odessa, coat: 0xc87a50, coat2: 0xe6dfc7, scarf: 0x44617f }); master.position.copy(KITE_SPOT.master); zoneRoot(ORBIT).add(master);
      for (const [p, label, f] of [[KITE_SPOT.store, 'Browse the Sail Loft', () => G.api.shop(STORE)], [KITE_SPOT.master, 'Talk to Ondine Farrow', ondine], [KITE_SPOT.board, 'Read the regatta board', board]]) handles.push(G.api.interact({ zone: ORBIT, footOnly: true, pos: p, r: 3.2, label, f: () => { if (here(p)) f(); } })); },
    unload() { if (!mounted) return; mounted = false; stop(); survey.unload(); handles.forEach(h => h.remove()); handles = []; if (master?.userData.cloth) master.userData.j.hips.children[0].geometry.dispose(); master?.removeFromParent(); master = null; },
    refresh() { survey.refresh(); stop(); },
    update(dt) { if (!mounted) return; survey.update(); if (master) { master.visible = G.player?.pos.distanceTo(master.position) < 120; if (master.visible && dt > 0) animatePerson(master, {}, dt); }
      if (!run) return; if (G.zone !== ORBIT || !G.player?.alive || G.skip) return stop('The gates go dark'); if (run.ring.next > 0) run.live = true; if (!run.live) return; run.t += dt; const c = COURSES[run.i], k = Math.min(1, run.t / c.time);
      if (rival) { paths[run.i].getPointAt(k, q); paths[run.i].getPointAt(Math.min(1, k + .01), r); rival.position.copy(q).add(V3(0, 34, 0)); if (k < .99) rival.lookAt(q.multiplyScalar(2).sub(r).add(V3(0, 34, 0))); rival.rotation.z += Math.sin(run.t * 1.3) * .16; }
      if (run.ring.done) finish(run.t <= c.time); else if (run.t > c.time * 2.5) stop('The harbour lamps are lit. The race is over'); },
    raceMarker, marker: () => raceMarker() ?? survey.marker(),
    chart: () => survey.chart(),
  };
}
