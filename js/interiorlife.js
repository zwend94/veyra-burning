// Life indoors (js/interiors.js builds the rooms): barkeeps, regulars, musicians and card players in the three cantinas,
// clerks at the two shop counters, and the garrison's squads. Figures are rigs of the room's own, drawn and animated only
// while the player is in that room; standing patrons are the room's crowd walkers (crowd.js populate).
import { G, pick } from './core.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { spawnTroops, removeEnts } from './combat.js';
import * as L from './liberation.js';
import * as R from './rpg.js';
import { bump, note } from './journal.js';
import { PERSONAS } from './cards.js';
import { RUMOURS } from './lines.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { ambientFallback } from './npc-ambient-schema.js';

// ---------------------------------------------------------------- the cast
Object.assign(LOOKS, {
  hawser_keep: { ...LOOKS.brannik, species: 'human', skin: 0x9a6a4c, hair: 0x6a625c, hairStyle: 2, coat: 0x2f4a5a, coat2: 0xe8dcc0, apron: 0x5a4a3a, bare: false, height: 1.78, build: 1.05 },
  hawser_a: { ...LOOKS.rebel, gun: false, poncho: 0x5f6468, coat: 0x44505a, lens: 0, hairStyle: 0, hair: 0x2a1c12 },
  hawser_b: { ...LOOKS.trader, species: 'horned', skin: 0x8a4a5e, robe: false, coat: 0x6a4a3c, coat2: 0xc4562a, hairStyle: -1 },
  hawser_band: { ...LOOKS.hob, skin: 0x9c5a44, coat: 0x2b6e73, apron: 0x8a3a30, height: 1.7 },
  hawser_cards: { ...LOOKS.marsh, hat: 'cap', hatColor: 0x2f4a5a, coat: 0x2f4a5a, coat2: 0xd9a441, beard: true },
  kettles_keep: { ...LOOKS.wenna, skin: 0x5f8fa0, coat: 0x2b6e73, coat2: 0xe8dcc0, robe: true, height: 1.7 },
  kettles_a: { ...LOOKS.tobin, pack: false, coat: 0x7a3a6a, coat2: 0xffd860 },
  kettles_b: { ...LOOKS.ngozi, coat: 0x376d92, coat2: 0xe85d9a, hatColor: 0xe85d9a },
  kettles_band: { ...LOOKS.oriel, coat: 0x6a3a48, coat2: 0xffd860, sash: 0xffd860 },
  kettles_cards: { ...LOOKS.cassius, coat: 0x2a3440, coat2: 0x58d8d0, scarf: 0xe85d9a },
  drip_keep: { ...LOOKS.grist, species: 'crested', skin: 0x7e8f86, coat: 0x3a3f35, coat2: 0x7dff5a, vest: 0x2a2420, beard: false, height: 1.84 },
  drip_a: { ...LOOKS.thug, gun: false, hatColor: 0x3a5a2c, coat2: 0x3a5a2c },
  drip_b: { ...LOOKS.mirel, coat: 0x4a4a3a, hatColor: 0x3a3a2c, poncho: 0x3a3a2c },
  drip_band: { ...LOOKS.ames, skin: 0x8f959c, coat: 0x3a3f35, coat2: 0x8a5230, glow: 0x9dff5a },
  drip_cards: { ...LOOKS.moth, hatColor: 0x2f3a2c, poncho: 0x2f3a2c, coat: 0x3a3f35 },
  grist_clerk: { ...LOOKS.grist, skin: 0x8a6050, beard: false, height: 1.62, build: .92, pad: 0, vest: 0x8a4a32 },
  cobb_clerk: { ...LOOKS.cobb, skin: 0x8a5a42, hair: 0x17110e, hairStyle: 3, beard: false, hat: 'band', hatColor: 0xffa04a, height: 1.7, build: .9 },
});
// who: the name over each role in each room; keep: the bar's menu; band: what the musician plays; cards: a persona for cards.js
const CREW = {
  hawser: {
    keep: ['Ilse Marrow', 'Keeper of the Slack Hawser', ['Sit anywhere that is not wet. Nowhere is not wet.', 'Dockers drink here, so drink like you have a shift in the morning.', 'If a captain offers you work at that table, count your fingers after.']],
    menu: [['Deckhand rum', 14, 'Restores some health', 35], ['Hawser chowder', 26, 'Full health', 999], ['A round for the dock', 80, 'Next job tips 5% more', 'tip']],
    band: ['Old Tock', 'drummer', ['"Haul Away the Weather"', '"Nine Days Becalmed"', '"The Bosun\'s Cat"']],
    cards: ['Captain Brell', 'brell', 1],
  },
  kettles: {
    keep: ['Mother Quessa', 'Keeper of the Seven Kettles', ['Sit. Breathe. Choose a kettle by how your day went.', 'The fourth kettle is for bad news. It has been busy.', 'Nobody shouts in here. The tea goes bitter.']],
    menu: [['Ember tea', 10, 'Restores some health', 25], ['A seven-pot pour', 30, 'Full health', 999], ['Tea for the room', 70, 'Next job tips 5% more', 'tip']],
    band: ['Yoli Fenn', 'zither player', ['"Lanterns over Water"', '"Market Rain"', '"A Slow Song for Fast People"']],
    cards: ['Scholar Imbry', 'imbry', 2],
  },
  drip: {
    keep: ['Hask', 'Keeper of the Drip', ['What. No, I heard you. What.', 'The leak is load-bearing. Do not fix it.', 'Pay first. Everybody pays first. That is the whole system.']],
    menu: [['Sump gin', 8, 'Burns. Restores a little health', 20], ['Mystery stew', 18, 'Restores health, probably', 60], ['Drinks on you', 60, 'Next job tips 5% more', 'tip']],
    band: ['Bellows', 'squeezebox automaton', ['"Steam in the Low Streets"', '"Pipe Dreams, Literally"', '"Song for a Broken Valve"']],
    cards: ['Mags Tallow', 'tallow', 0],
  },
  gristshed: { clerk: ['Nim', "Grist's niece"], vendor: 'grist' },
  cobbspares: { clerk: ['Ottilie Brack', "Cobb's partner"], vendor: 'cobb' },
};
Object.assign(PERSONAS, {
  brell: { liar: .2, doubt: .3, open: 'Stakes on the table, sea legs under it.', call: ['Steady as she goes.', 'That is what the chart says.'], sure: 'I have heard storms tell that lie.', meet: 'Aye, I will answer.', win: 'Fair winds, mostly mine.', lose: 'Well sailed. Next round is on the tide.' },
  imbry: { liar: -.2, doubt: .5, open: 'A small wager sharpens the mind. A large one sharpens the purse.', call: ['A modest claim, carefully weighed.', 'I have done the arithmetic. You may check it.'], sure: 'The figures disagree with you.', meet: 'Very well. Let us test the hypothesis.', win: 'As predicted, broadly.', lose: 'An instructive result.' },
  tallow: { liar: .6, doubt: -.2, open: 'Cards. Down here we play for keeps and for spite.', call: ['Honest as the Sump.', 'Would I lie? Constantly. Not now though.'], sure: 'Pull the other one.', meet: 'Go on then.', win: 'Lovely. Ta.', lose: 'You cheated. Well done.' },
});
export const LINES = {
  hawser: ['The tide clock in here is wrong. Everybody sets their watch by it anyway.', 'I came in for one. That was a different shift.', 'Brell has lost three ships at that table. Won two back.'],
  kettles: ['Try the fourth kettle. Actually, do not.', 'This is the only quiet room in the Market. I come here to hear myself think, then I leave.', 'Yoli plays the same song slower every year. Nobody minds.'],
  drip: ['Do not stand under the third pipe.', 'Bellows used to be a pump. Now it plays requests. Mostly the same one.', 'Hask has never smiled. He tried once. It went badly.'],
  gristshed: ['Grist does not know half of what is back here. Nim knows all of it.', 'The good parts are behind the counter, which is the point.'],
  cobbspares: ['Everything here was part of something that flew. Mind your feet.', 'Ottilie keeps the books. Cobb keeps the faith.'],
};
export function who(id, role = 'keep') { const c = CREW[id]; return c?.[role]?.[0] || 'the keeper'; }
export function doorLabel(rm) {
  if (rm.kind === 'garrison') return cleared(rm) ? `Go into the empty ${rm.name}` : `Force the door of the ${rm.name}`;
  return `Go into ${rm.name}`;
}

// ---------------------------------------------------------------- figures
function dress(rm) {
  if (rm.rigs) return; rm.rigs = [];
  for (const s of rm.seats) { if (s.role === 'regular' && G.quality === 0) continue; const g = makePerson(LOOKS[s.look] || LOOKS.rebel); g.position.set(s.x, s.y, s.z); g.rotation.y = s.yaw; g.traverse(m => { if (m.isMesh) m.castShadow = false; }); rm.group.add(g); rm.rigs.push({ g, s, yaw: s.yaw, talk: 0 }); }
}
export function enter(rm) {
  dress(rm);
  if (rm.kind === 'garrison') garrisonIn(rm);
}
export function leave(rm) { if (rm.kind === 'garrison') garrisonOut(rm); }
export function tick(rm, dt) {
  const p = G.player.pos;
  for (const r of rm.rigs || []) {
    const s = r.s, dx = p.x - (rm.x + s.x), dz = p.z - (rm.z + s.z), near = Math.hypot(dx, dz) < 4.5;
    // barkeeps and clerks turn to whoever walks up; everyone else keeps to their table
    if (!s.sit) { const want = near ? Math.atan2(dx, dz) : s.yaw; let d = want - r.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); r.yaw += d * Math.min(1, dt * 4); r.g.rotation.y = r.yaw; }
    r.talk = Math.max(0, r.talk - dt);
    animatePerson(r.g, { speed: 0, sit: s.sit, talk: r.talk > 0 || (s.role === 'band' && (G.time % 6) < 4) || (s.role === 'regular' && (G.time + s.x) % 9 < 3) }, dt);
  }
  if (rm.kind === 'garrison') garrisonTick(rm, dt);
}
const chat = (rm, role) => { for (const r of rm.rigs || []) if (r.s.role === role) r.talk = 4; };

// ---------------------------------------------------------------- the bar, the band, the cards, the counter
const AMBIENT_BAR = Object.freeze({ hawser: 'dock-shift', kettles: 'quiet-tea', drip: 'old-pipes' });
const pay = n => { if (G.credits < n) return false; G.credits -= n; audio.sfx('buy'); return true; };
export function bar(rm, said) {
  const c = CREW[rm.id]; if (!c?.keep) return; chat(rm, 'keep');
  const [name, title, hello] = c.keep;
  const pending = !!G.flags.tip;
  ui.choose({ name, sub: `${title}. ${G.credits} cr`, text: said || (pending ? 'The extra thanks for your next job is already arranged. Make the delivery first, then come back for another round.' : pick(hello)), opts: [
    ...c.menu.map(([t, price, nb, fx]) => ({ t: `${t} (${price} cr)`, note: fx==='tip'&&pending?'Already arranged for your next job; cannot stack.':nb,
      off: G.credits < price || (fx==='tip'&&pending), f: () => {
      // The existing bonus is deliberately one-use. Do not take another
      // payment for an already-pending benefit, even from a stale dialogue.
      if(fx==='tip'&&G.flags.tip)return bar(rm,'The next job already carries the extra thanks. Keep your credits until it is done.');
      if (!pay(price)) return; if (fx === 'tip') G.flags.tip = 1; else G.api.heal?.(fx); G.api.save?.();
      bar(rm, `${t}, coming up. ${fx==='tip'?'The next job will tip five percent more. '+pick(RUMOURS):pick(RUMOURS)}`);
    } })),
    { t: 'What is the talk?', f: () => bar(rm, pick(RUMOURS)) },
    ...(Object.hasOwn(AMBIENT_BAR, rm.id) ? [{ t: 'Ask about local life (optional AI)', note: 'Sends only a fixed ambient topic; authored fallback if unavailable.', f: () => {
      const context = AMBIENT_BAR[rm.id]; chat(rm, 'keep');
      ui.choose({ name, sub: title + ' · Ambient talk', text: ambientFallback(context), ambientContext: context,
        opts: [{ t: 'Back to drinks', f: () => bar(rm) }, { t: 'Leave' }] });
    } }] : []),
    { t: 'Leave' }] });
}
export function tip(rm) {
  const b = CREW[rm.id]?.band; if (!b) return;
  if (!pay(5)) { audio.sfx('deny'); return ui.toast('Not even five credits. The music carries on regardless.', 'bad'); }
  chat(rm, 'band'); ui.toast(`${b[0]} plays ${pick(b[2])} for you`, 'good'); G.api.save?.();
}
export function cards(rm) {
  const c = CREW[rm.id]?.cards; if (!c) return; chat(rm, 'cards');
  G.api.cards?.(c[1], { name: c[0], skill: c[2] });
}
export function shop(rm) { const c = CREW[rm.id]; if (!c) return; chat(rm, 'clerk'); ui.toast(`${c.clerk[0]}, ${c.clerk[1]}: "Same prices as out front. Better light."`, 'info'); G.api.talk?.(c.vendor); }

// ---------------------------------------------------------------- the garrison
// Each zone's squad wakes when the player walks into its room. All squads down, the duty roster can be wiped at the office
// terminal: the garrison is cleared for good (G.flags.forts[id]) and the Ward's barracks post outside falls with it.
const forts = () => (G.flags.forts && typeof G.flags.forts === 'object' ? G.flags.forts : (G.flags.forts = {}));
export const cleared = rm => !!forts()[rm.id];
let fort = null; // { rm, woke: {zone: true}, foes: [] }
function garrisonIn(rm) {
  fort = { rm, woke: {}, foes: [] }; if (cleared(rm)) return;
  wake(fort, rm.def.zones[0]);
  G.api.radio?.('Dominion channel', pick(['Intruder in the hall. All sections, wake up.', 'Contact at the front desk. Seal the armoury.', 'Somebody just walked into the garrison. On purpose.']));
}
function garrisonOut() { if (!fort) return; removeEnts(fort.foes.filter(e => e.alive)); fort = null; }
function wake(F, zn) {
  F.woke[zn.id] = true;
  const at = zn.at.map((_, i) => F.rm.spots[zn.id + i]).map(s => ({ x: s.x, y: s.y, z: s.z }));
  const got = spawnTroops(zn.squad, 'dominion', at, { alert: true }); for (const e of got) { e.angry = true; e.fort = F.rm.id; }
  F.foes.push(...got);
}
const inRect = (rm, r, p) => p.x > rm.x + r[0] - .5 && p.x < rm.x + r[1] + .5 && p.z > rm.z + r[2] - .5 && p.z < rm.z + r[3] + .5;
function garrisonTick(rm) {
  if (!fort || fort.rm !== rm || cleared(rm)) return; const p = G.player.pos;
  for (const zn of rm.def.zones) if (!fort.woke[zn.id] && inRect(rm, zn.r, p)) wake(fort, zn);
  for (const e of fort.foes) if (e.alive) e.angry = true; // a cleared wanted level must not calm the garrison
}
const quiet = () => !!fort && fort.rm.def.zones.every(z => fort.woke[z.id]) && fort.foes.every(e => !e.alive || e.hull <= 0);
export function rosterLabel() {
  if (!fort) return 'Duty terminal';
  if (cleared(fort.rm)) return 'Duty terminal: roster wiped';
  return quiet() ? 'Wipe the duty roster' : 'Duty terminal: locked while the garrison stands';
}
export function roster(rm) {
  if (cleared(rm)) return ui.toast('Nothing on the roster but your own handiwork.', 'info');
  if (!quiet()) { audio.sfx('deny'); return ui.toast('The terminal wants an officer\'s hand. Clear every room first.', 'bad'); }
  forts()[rm.id] = 1; G.credits += 500; bump('earned', 500); R.addXp(220, 'garrison'); audio.sfx('win');
  ui.banner(`${rm.name} emptied`, 'The roster is blank. Nobody will be posted here again.'); note(`${rm.name}: garrison cleared`);
  // the Ward's barracks post (liberation.js kind 2) falls with it, once the Kindling are fighting
  const town = rm.home;
  if (G.joined && !L.taken(town, 2)) { if (L.takePost) L.takePost(town, 2); else { const f = (G.flags.posts && typeof G.flags.posts === 'object' ? G.flags.posts : (G.flags.posts = {})); f[town] = (f[town] | 0) | 4; ui.toast('The barracks post outside stands empty now', 'good'); } }
  ui.toast('+500 cr', 'good'); G.api.save?.();
}
// read-only view for tests
export const fortState = () => fort && { id: fort.rm.id, woke: Object.keys(fort.woke), foes: fort.foes.length, alive: fort.foes.filter(e => e.alive).length };
