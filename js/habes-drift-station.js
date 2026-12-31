// Threadneedle Light: the drift pilots' own station above Habes. A third dock
// with a mess, a chart room and a supply counter, a survey of the Lantern
// Drift, and a timed flight along the old pilots' thread. Civil space only.
import { G, V3, Kit } from './core.js';
import { ui } from './ui.js';
import { HORBIT, HPOS } from './habes-data.js';
import { registerMerchant } from './merchants.js';
import { createOrbitalOperations } from './orbital-activities.js';
import { grant } from './commerce.js';
import { addXp } from './rpg.js';
import { note, bump, CODEX, unlock } from './journal.js';
import { registerContact, nudge, stage } from './relations.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { zoneRoot } from './world.js';
import { dayKey } from './contracts.js';
import { cleanIsle } from './corrowmere-data.js';

const at = (x, y, z) => [HPOS[0] + x, HPOS[1] + y, HPOS[2] + z], flat = { flat: true };
export const DRIFT = { id: 'threadneedle-light', name: 'Threadneedle Light', type: 'tender', pos: V3(...at(-4600, 1200, 11200)), r: 240, desc: { blurb: 'Arrival supply and survey counters. The aft mess keeps the oldest charts of the Lantern Drift and the Pilots’ Thread flight course.' } };
const P = DRIFT.pos, FLOOR = P.y - 49, STORE = 'threadneedle-stores', DAY_PAY = [['Gold', 62, 420], ['Silver', 85, 280], ['Bronze', 120, 170]];
export const SPOT = { store: V3(P.x - 18, FLOOR, P.z + 18), dispatch: V3(P.x + 15, FLOOR, P.z + 18), keeper: V3(P.x + 3, FLOOR, P.z - 78), chart: V3(P.x - 9, FLOOR, P.z - 78) };
registerContact('habes-brae', 'Brae Corrow', 'Habes');
registerMerchant({ id: STORE, who: STORE, name: 'Threadneedle Stores', spec: 'orbital', place: DRIFT.id, zone: HORBIT, world: 'habes', spot: SPOT.store.toArray(), faction: 'traders', mul: 1.02, purse: 1700, buys: ['utility', 'material', 'component', 'salvage'], stock: [['repair_kit', 5], ['shield_cell', 3], ['boost_charge', 6], ['circuit', 5], ['compass_pie', 4]], services: ['repair', 'craft'] });
CODEX['threadneedle-light'] = { id: 'threadneedle-light', cat: 'places', title: 'Threadneedle Light', text: 'When the closed register was struck, the pilots lost their seat, their fees and their harbour. Nobody remembered to take the lamp. It has never been out.' };
// The thread: nine gates from the lamp into the edge of the Drift and back.
export const THREAD = [[-4600, 1290, 11900], [-5150, 1420, 12650], [-5900, 1300, 12900], [-6500, 1050, 12350], [-6350, 860, 11500], [-5750, 980, 10900], [-5250, 1240, 10350], [-4700, 1430, 10500], [-4350, 1330, 11000]].map(p => V3(...at(...p)));
export const threadPay = (t, n) => { const q = DAY_PAY.find(q => t <= q[1]); return { tier: q?.[0] || 'Home', credits: Math.round((q ? q[2] : 80) * (n < 2 ? 1 : .35)) }; };
export const cleanThread = raw => { const a = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, int = (n, m) => (Number.isInteger(n) && n >= 0 && n <= m ? n : 0); return { day: int(a.day, 1e6), n: int(a.n, 99), best: Number.isFinite(a.best) && a.best > 0 && a.best < 3600 ? a.best : 0 }; };

// The hull work: a needle of old lamps through a great open ring. `add` draws a block and keeps it solid.
export function dressDriftStation(K, add, boxes) {
  const IRON = 0x3b444b, LIME = 0xd9d3c2, SLATE = 0x4a5766, BR = 0xb98f49, LAMP = 0xffd58a, BLUE = 0x2f5670;
  add(0, 60, -60, 74, 22, 120, LIME); K.box(0, 71.8, -60, 78, 1.6, 124, SLATE, flat); add(0, 82, -66, 40, 20, 60, LIME); K.box(0, 92.8, -66, 44, 1.6, 64, SLATE, flat);
  for (let k = -5; k <= 5; k++) { K.box(k * 6.2, 60, .4, 3.4, 8, .5, LAMP, { glow: 1.3 }); if (Math.abs(k) < 4) K.box(k * 5, 82, -35.6, 3, 7, .5, LAMP, { glow: 1.3 }); }
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { K.box(s * 37.3, 60, -112 + k * 14, .5, 8, 4, LAMP, { glow: 1.2 }); K.box(s * 37.6, 60, -105 + k * 14, 1.4, 20, 2, SLATE, flat); }
  K.cyl(0, 150, -66, 5, 12, 116, LIME, { seg: 14, flat: true }); for (let i = 0; i < 5; i++) K.cyl(0, 108 + i * 22, -66, 12.6 - i * 1.4, 12.6 - i * 1.4, 2.2, i % 2 ? BR : SLATE, { seg: 14, flat: true });
  K.cyl(0, 216, -66, 9, 9, 18, LAMP, { seg: 12, glow: 2.2 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.box(Math.cos(a) * 9.6, 216, -66 + Math.sin(a) * 9.6, .9, 19, .9, IRON, flat); } K.cyl(0, 230, -66, .6, 12, 10, BLUE, { seg: 14, flat: true }); K.cyl(0, 246, -66, .3, .9, 24, BR, { seg: 6, flat: true });
  K.tor(0, 150, -66, 64, 2.6, SLATE, { seg: 44, rs: 6, flat: true }); K.tor(0, 150, -66, 60.6, .7, LAMP, { seg: 44, rs: 4, glow: 1.6 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; K.box(Math.cos(a) * 36, 150 + Math.sin(a) * 36, -66, 52, 1.2, 1.2, IRON, { rz: a, flat: true }); K.sph(Math.cos(a) * 64, 150 + Math.sin(a) * 64, -66, 7, 7, 7, BR, flat); }
  boxes.push({ x0: -13, x1: 13, y0: 92, y1: 240, z0: -79, z1: -53 });
  // Skiff cradles on either flank, each with a drift skiff lashed down for the night.
  for (const s of [-1, 1]) { add(s * 78, -6, -46, 14, 6, 130, SLATE); K.box(s * 70, -6, -46, 8, 2, 100, IRON, flat); for (let i = 0; i < 3; i++) { const z = -92 + i * 44; K.wedge(s * 78, 2.6, z, 10, 6, 26, .14, .6, i % 2 ? LIME : BLUE, flat); K.box(s * 78, 7, z + 6, 5, 3.4, 8, 0x9fd0d4, { glow: 1.05 }); for (const e of [-1, 1]) K.box(s * 78 + e * 7, 2, z + 8, 6, .8, 9, BR, flat); } }
  // The mess and chart room, in the public aft deck.
  const y = -49, wood = 0x7d6246, dark = 0x4b3a2c, box = (x, h, z, w, t, d, c, solid) => { K.box(x, y + h + t / 2, z, w, t, d, c, flat); if (solid) boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h + t, z0: z - d / 2, z1: z + d / 2 }); };
  box(0, .02, -80, 26, .05, 24, 0x2f4250); box(0, .05, -80, 24, .04, 22, 0x54697a);
  for (const x of [9]) { box(x, .74, -84, 5.4, .12, 1.7, wood); box(x, 0, -84, 4.6, .74, 1.1, dark, true); for (const e of [-1, 1]) box(x, .4, -84 + e * 1.6, 5, .12, .6, wood, true); for (let i = 0; i < 5; i++) K.cyl(x - 2 + i, y + .95, -84 + (i % 2 ? .4 : -.3), .1, .12, .2, [BR, 0xa8493a, LIME][i % 3], { seg: 8, flat: true }); }
  box(-10, 0, -81.5, 5, .95, 3.2, dark, true); K.box(-10, y + 1.02, -81.5, 4.7, .08, 2.9, 0xe6dcc4, flat); for (let i = 0; i < 9; i++) K.sph(-11.9 + (i * 1.37) % 3.8, y + 1.12, -82.6 + (i * .83) % 2.2, .12, .12, .12, LAMP, { glow: 1.8 }); K.sph(-10, y + 2.7, -81.5, 1.9, 1.9, 1.9, 0x7fa6b8, { glow: .8 }); K.cyl(-10, y + 3.9, -81.5, .04, .04, 1.4, BR, { seg: 5, flat: true });
  for (const x of [-6, 0, 6]) { K.cyl(x, y + 6.4, -80, .03, .03, 2, IRON, { seg: 4, flat: true }); K.box(x, y + 5, -80, .7, .9, .7, LAMP, { glow: 2 }); K.box(x, y + 5.6, -80, 1, .16, 1, IRON, flat); }
  for (const x of [-14.5, 14.5]) { box(x, 0, -80, .7, 3, 12, dark, true); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) K.box(x - Math.sign(x) * .4, y + .5 + r * .72, -85 + i * 1.25, .16, .5, .9, [0xe6dcc4, BLUE, 0xa8493a, BR][(i * 3 + r) % 4], flat); }
}

export function createDriftStation() {
  let handles = [], keeper = null, run = null, mounted = false;
  const state = () => (G.flags.habesThread = cleanThread(G.flags.habesThread));
  const survey = createOrbitalOperations({ zone: HORBIT, dock: DRIFT.id, desk: DRIFT.name, counter: () => SPOT.dispatch, peaceful: true,
    contract: { id: 'lantern-buoy', title: 'A Lamp Adrift', name: 'Drifting lamp buoy', p: at(-7300, 900, 9900) },
    sites: [
      { id: 'drift-glass-seam', name: 'Lumen Seam', p: at(-6900, 1700, 13200), verb: 'Collect the lumen seam', xp: 45, material: 'lumen', units: 2, discovery: 'Lumen glass, blown thin by the Drift. The pilots leave the largest pieces as markers.' },
      { id: 'drift-nine-lamps', name: 'The Nine Lamps', p: at(-2300, 1900, 13400), verb: 'Read the Nine Lamps', xp: 50, discovery: 'Nine dead buoys, one for each family on the closed register, still holding their old formation.' },
      { id: 'drift-quiet-hull', name: 'The Quiet Hull', p: at(-5200, 200, 14100), verb: 'Survey the Quiet Hull', xp: 50, discovery: 'A passenger skiff, empty and swept clean, with a note on the seat: "All ashore. Keep her."' },
    ],
    reward: { credits: 520, xp: 95, faction: 'traders', standing: 3 }, briefing: 'One of our lamp buoys has slipped its mooring and is telling everyone the wrong thing. Fly out, slow down beside it, and bring me its log.' });
  const here = p => G.zone === HORBIT && G.mode === 'foot' && G.api.dockedAt() === DRIFT.id && G.player?.alive && !G.prologueActive && G.player.pos.distanceTo(p) < 4.3;
  const stopRun = why => { if (!run) return; run.ring.remove(); run = null; if (why) ui.toast(why, 'info'); };
  function brae() {
    const isle = cleanIsle(G.flags.corrowmere), s = state(), n = s.day === dayKey() ? s.n : 0;
    unlock('threadneedle-light');
    ui.choose({ name: 'Brae Corrow', sub: 'Keeper of the light \u00b7 ' + stage('habes-brae'), text: (isle.step === 8 ? { audit: 'My great-aunt read the whole levy out loud, I hear. She has been waiting eighty years for somebody to hand her a page.', trust: 'Three keys and one box. That is the most Corrowmere thing I have ever heard.', quiet: 'Five lamps, from up here. I am not going to ask.' }[isle.choice] : 'On a clear pass I can see Corrowmere from here. Four lamps along the shore. I always look for five; I could not tell you why.') + ` The thread is the old way through the edge of the Drift: nine gates, and the glow plays tricks between them. Under ${DAY_PAY[0][1]} seconds is what my grandmother called "adequate".` + (s.best ? ` Your best is ${s.best.toFixed(1)}.` : ''), opts: [
      { t: run ? 'Give up the thread' : 'Fly the thread', f: () => { if (!here(SPOT.keeper)) return; if (run) return stopRun('The gates go dark'); run = { ring: G.api.ringSet(THREAD.map(p => p.clone())), t: 0, live: false }; ui.banner('The Pilots\u2019 Thread', 'Launch, then fly the nine gates in order'); } }, ...(n >= 2 ? [{ t: 'Ask about pay', f: () => ui.choose({ name: 'Brae Corrow', sub: 'Keeper of the light', text: 'Two full purses a day, then petty cash. We are a lamp, not a bank.', opts: [{ t: 'Leave' }] }) }] : []), { t: 'Leave' }] });
  }
  function finish() {
    const s = state(), t = run.t, n = s.day === dayKey() ? s.n : 0, pay = threadPay(t, n); stopRun();
    grant({ credits: pay.credits }); addXp(n < 2 ? 60 : 15, 'The Pilots\u2019 Thread'); if (!n) bump('jobs'); nudge('habes-brae', 8, 'thread-' + pay.tier.toLowerCase());
    G.flags.habesThread = { day: dayKey(), n: Math.min(99, n + 1), best: s.best ? Math.min(s.best, t) : t }; note(`Flew the Pilots\u2019 Thread in ${t.toFixed(1)} seconds.`); G.api.save(); ui.banner(`The Pilots\u2019 Thread: ${pay.tier}`, `${t.toFixed(1)} s \u00b7 +${pay.credits} credits`);
  }
  const chart = () => ui.choose({ name: 'The drift table', sub: DRIFT.name, text: ['Pinpricks of light under a sheet of old glass: every buoy, wreck and shoal of the Lantern Drift, corrected by hand for three centuries. The newest correction is this morning\u2019s.', 'In the corner, very small, someone has marked a skiff, and beside it: "Me. Lost. Wonderful."'], opts: [{ t: 'Leave' }] });
  return {
    survey,
    load() { if (mounted) return; mounted = true; survey.load(); keeper = makePerson({ ...LOOKS.jinx, coat: 0x2f5670, coat2: 0xffd58a, vest: 0xb98f49 }); keeper.position.copy(SPOT.keeper); zoneRoot(HORBIT).add(keeper);
      for (const [p, label, f] of [[SPOT.store, 'Browse Threadneedle Stores', () => G.api.shop(STORE)], [SPOT.keeper, 'Talk to Brae Corrow', brae], [SPOT.chart, 'Study the drift table', chart]]) handles.push(G.api.interact({ zone: HORBIT, footOnly: true, pos: p, r: 3.2, label, mapNpc: p === SPOT.keeper ? { name: 'Brae Corrow', role: 'Station keeper', location: DRIFT.name } : undefined, f: () => { if (here(p)) f(); } })); },
    unload() { if (!mounted) return; mounted = false; stopRun(); survey.unload(); handles.forEach(h => h.remove()); handles = []; if (keeper?.userData.cloth) keeper.userData.j.hips.children[0].geometry.dispose(); keeper?.removeFromParent(); keeper = null; },
    refresh() { survey.refresh(); stopRun(); },
    update(dt) { if (!mounted) return; survey.update(); if (keeper) { keeper.visible = G.player?.pos.distanceTo(keeper.position) < 120; if (keeper.visible && dt > 0) animatePerson(keeper, {}, dt); }
      if (!run) return; if (G.zone !== HORBIT || !G.player?.alive || G.skip) return stopRun('The gates go dark'); if (run.ring.next > 0) run.live = true; if (run.live) run.t += dt; if (run.ring.done) finish(); else if (run.t > 240) stopRun('The gates go dark'); },
    raceMarker: () => (run ? { pos: run.ring.pts[Math.min(run.ring.next, run.ring.pts.length - 1)], zone: HORBIT, kind: 'job', title: 'The Pilots\u2019 Thread', label: `Gate ${run.ring.next + 1} of ${run.ring.pts.length}${run.live ? ' \u00b7 ' + run.t.toFixed(0) + ' s' : ''}` } : null),
    chart: () => survey.chart(),
  };
}
