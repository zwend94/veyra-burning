// Corrowmere, the pilots' isle: people, work and one story about who pays for
// the lights. Everything here goes through the game's own dialogue, commerce,
// relationship, residence and journal systems. State is G.flags.corrowmere.
// The Hush and the wider war are never mentioned: nobody here knows of them.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { CODEX, unlock, note, bump } from './journal.js';
import { grant, spend } from './commerce.js';
import { addXp, addStanding, takeItem, itemCount, XP } from './rpg.js';
import { registerMerchant } from './merchants.js';
import { registerMarket, lasting } from './economy.js';
import { registerContact, nudge, stage } from './relations.js';
import { registerResidence, visitRegisteredResidence } from './safehouse.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { zoneRoot } from './world.js';
import { dayKey } from './contracts.js';
import { populate, linkNodes } from './crowd.js';
import { createCorrowmereScene } from './corrowmere-scene.js';
import { C, W, SPOTS, spotXZ, LAMPS, ISLE_PLACES, FINDS, GOALS, cleanIsle, isleAct, isleHeight, isleDry, roundLamps, roundPay, ROUND_TIERS, blendDay, SKIFF, skiffAct, LESSONS, CALLS, lessonChain } from './corrowmere-data.js';
import { homeHeight } from './habes-data.js';

const ZONE = 'habes', TESSIVAR = [388, 268], FARE = 15, SOAK = 20, TREAT = 40;
const ground = ([x, z]) => V3(x, isleHeight(x, z) ?? 0, z), at = k => ground(spotXZ(k));

for (const [id, name] of [['habes-ansa', 'Ansa Corrow'], ['habes-perrin', 'Perrin Lathe'], ['habes-imre', 'Doctor Imre Sallow'], ['habes-cathal', 'Cathal Ashvale'], ['habes-juno', 'Juno Tarrant'], ['habes-vesna', 'Vesna Holt'], ['habes-tully', 'Tully Marr'], ['habes-ines', 'Ines Roake']]) registerContact(id, name, 'Habes');
export const LOFT = 'habes-lanthorn-loft', CHANDLERY = 'habes-lanthorn-chandlery', KETTLE = 'habes-roll-and-kettle', CELLAR = 'habes-sallow-cellar';
registerResidence({ id: LOFT, zone: ZONE, name: 'Pilots\u2019 Loft', price: 1750, blurb: 'Two rooms on Lanthorn\u2019s second street, over the harbour. The last tenant left the kettle and a very detailed chart of the ceiling cracks.' });
registerMarket({ who: CHANDLERY, world: ZONE, zone: ZONE, place: 'lanthorn', name: 'Corrow Chandlery', mul: { lumen: .84, coolant: .95, filters: 1.1, silk: 1.12 } });
registerMarket({ who: CELLAR, world: ZONE, zone: ZONE, place: 'emberwell', name: 'Sallow Cellar', mul: { spice: 1.18, saltroot: 1.2, medgel: .92 } });
const shop = (id, name, spec, place, spot, more) => registerMerchant({ id, who: id, name, spec, place, zone: ZONE, world: ZONE, spot: at(spot).toArray(), faction: 'traders', ...more });
shop(CHANDLERY, 'Corrow Chandlery', 'general', 'lanthorn', 'chandlery', { goods: true, mul: .98, purse: 1500, buys: ['material', 'utility', 'component'], stock: [['repair_kit', 5], ['dock_resin', 8], ['circuit', 4], ['weave_fibre', 6], ['boost_charge', 2]], services: ['repair', 'craft'] });
shop(KETTLE, 'The Roll and Kettle', 'food', 'lanthorn', 'inn', { mul: 1, purse: 700, buys: ['food', 'drink'], stock: [['compass_pie', 8], ['night_coffee', 6], ['culvert_tea', 6], ['sunfruit', 4]], services: ['food'] });
shop(CELLAR, 'Sallow Cellar', 'general', 'emberwell', 'cellar', { goods: true, mul: 1.04, purse: 1100, buys: ['food', 'drink', 'medical', 'material'], stock: [['bitterleaf', 8], ['botanicals', 6], ['sunfruit', 8], ['quiet_salts', 3]], services: [] });

const place = (id, title, text) => (CODEX[id] = { id, cat: 'places', title, text });
place('corrowmere', 'Corrowmere', 'The pilots\u2019 isle, joined to Habes proper by the Long Mole. For nine generations its families read the Lantern Drift from memory, and were paid for it. Then the charter opened the register, and they were thanked.');
const FIND = {
  maze: ['ashvale-maze-heart', 'The Lost Child\u2019s Sundial', 'Read the sundial', 'The dial at the heart of the Ashvale maze has no hour marks. It says: "Mirren, aged seven, asked not to be found until supper." Someone has kept the brass polished.'],
  struckline: ['struck-names', 'The Struck Line', 'Read the cut stone', 'Nine lines of names, each cut away with one straight stroke. The mason who did it signed the back, and under the signature carved all nine lines again, very small.'],
  wreck: ['last-crossing', 'The Last Crossing', 'Search the wreck', 'Not a storm wreck. The keel is worn flat from being hauled up the same beach for sixty years. The family rowed her out once more after the register closed, then left her where the tide would notice.'],
  grotto: ['answering-water', 'The Answering Water', 'Listen at the grotto', 'Say a word here and it comes back a half-tone lower. Pilots\u2019 children were brought to learn the lamp calls, on the theory that a rock would correct them more patiently than a parent.'],
  etched: ['wardens-tally', 'The Warden\u2019s Tally', 'Read the scratches on the wall', 'Eleven wardens have kept a tally on this wall of nights the Struck Quay lamp did not burn. The marks run to ten thousand and stop. Below, in Juno\u2019s hand: "Started again at one. Felt better."'],
};
for (const [id, title, , text] of Object.values(FIND)) place(id, title, text);
place('dark-lamp', 'The Dark Lamp', 'The Struck Quay lamp was unlit for thirty years while its levy was collected in full. The money kept eight beds open in Lanthorn. Both facts are now on the same page of the register.');

const ENDING = {
  audit: { t: 'Publish it. The levy goes back to the lamps', title: 'The Dark Lamp: in the open', text: 'The whole account is read aloud in the Guildhall. The levy returns to the lamps, every penny of it. The infirmary keeps its doors open and starts charging for the beds.', goods: [[CHANDLERY, 'lumen', .86], [CHANDLERY, 'coolant', .9]] },
  trust: { t: 'Split it. A trust for the lamp and the beds', title: 'The Dark Lamp: held in common', text: 'Pilots, growers and the infirmary each hold a key to one box. The lamp burns on half a wick, and the beds stay free on half a budget. Nobody is satisfied, and everybody signs.', goods: [[CELLAR, 'medgel', .86], [CHANDLERY, 'lumen', .94]] },
  quiet: { t: 'Light the lamp and leave the book shut', title: 'The Dark Lamp: a private kindness', text: 'The guild relights the lamp from its own purse. The levy goes on paying for the beds, and the book goes back on its shelf. Four people know. It is a small island, so perhaps nine.', goods: [[CELLAR, 'spice', .88], [CELLAR, 'medgel', .92]] },
};
export function applyIsleTerms(flags, s) { if (s?.step === 8) for (const [who, good, mul] of ENDING[s.choice].goods) lasting(flags, 'corrowmere-levy:' + who + ':' + good, who, good, mul); }
export const treatmentPrice = s => (s.step === 8 && s.choice === 'audit' ? TREAT : 0);
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

export function createCorrowmere(root) {
  const scene = createCorrowmereScene(root), handles = [], cast = []; let round = null, settled = false, seed = 0;
  const state = () => (G.flags.corrowmere = cleanIsle(G.flags.corrowmere)), today = () => dayKey();
  applyIsleTerms(G.flags, state());
  const put = n => { if (!n) return false; G.flags.corrowmere = n; G.api.save(); return true; };
  const advance = (action, arg) => put(isleAct(state(), action, arg));
  const talk = (name, sub, text, opts = []) => ui.choose({ name, sub, text, opts: [...opts, { t: 'Leave' }] });
  const standing = p => G.zone === ZONE && G.mode === 'foot' && G.player?.alive && !G.prologueActive && G.player.pos.distanceTo(p) < 4.4;
  // `f` checks the visitor is still standing here, and so does every choice made from it.
  function handle(p, label, f, visible = () => true, footOnly = true) {
    const h = G.api.interact({ zone: ZONE, footOnly, pos: p, r: 3.2, label: typeof label === 'function' ? label() : label, f: () => { if (standing(p) && visible()) f(p); } });
    handles.push({ h, visible, label: typeof label === 'function' ? label : null }); return h;
  }
  const here = (k, f) => () => { if (standing(at(k))) f(); };
  function person(k, name, look, coat, coat2, yaw, f) { const g = makePerson({ ...LOOKS[look], coat, coat2 }); g.position.copy(at(k)); g.rotation.y = yaw; zoneRoot(ZONE).add(g); cast.push(g); handle(at(k), 'Talk to ' + name, f); }
  const pilots = () => G.flags.habesCourt?.pilots;

  // ---------------------------------------------------------------- The Dark Lamp
  function ansa() {
    const s = state(), who = 'Ansa Corrow', sub = 'Eldest of the pilot families \u00b7 ' + stage('habes-ansa');
    if (s.step === 0) return talk(who, sub, 'You walked the whole mole? Most people stop at the halfway lamp and decide they have seen us. Sit, if you like. We light five shore lamps on this island. I have paid the levy on five all my life. And from my window, on a clear night, I count four.', [
      { t: 'Offer to find out why', f: here('ansa', () => { if (advance('accept')) { G.api.metricMission?.('start', 'habes-dark-lamp'); nudge('habes-ansa', 6, 'asked'); ui.banner('The Dark Lamp', 'Read the lamp levy roll'); } }) },
      { t: 'Maybe she miscounts', f: () => talk(who, sub, 'I flew the Drift for forty years by counting lights in the dark. But you may be right. Do come back when you have counted them yourself.') }]);
    if (s.step === 6) return talk(who, 'The Dark Lamp', 'So. Thirty years of our lamp money, and it bought beds. I buried a brother off the Struck Quay, on a night with no light there. And Imre delivered both his grandchildren in that ward. I am too close to this. What should be done?', Object.entries(ENDING).map(([id, e]) => ({ t: e.t, f: here('ansa', () => decide(id)) })));
    if (s.step === 7) return talk(who, 'The Dark Lamp', 'Then go and light it. You found it. I would only stand there and make a speech.');
    if (s.step === 8) return talk(who, sub, ({ audit: 'It is right, and it is lonely. Imre nods to me in the street now, the way you nod to a customs officer.', trust: 'Half a wick. Do you know, from the window you cannot tell? Five. I count twice, for the pleasure of it.', quiet: 'Five lamps. If anyone asks, the guild found some oil. I have become a liar at eighty-one, and I sleep like a stone.' }[s.choice]) + ({ seat: ' And a pilot\u2019s chair at the council. My mother would have asked who dusts it.', role: ' They tell me we have a written role now. I have had it read to me twice, looking for the role.', refuse: ' The charter still says two houses. Well. We were here before it.' }[pilots()] ?? ''));
    return talk(who, 'The Dark Lamp', ['', 'The levy roll is on the end wall, under our names. Perrin will hover. Let them.', 'Juno has the glass up on Lampfell. You can see every lamp from there, or not see it.', 'The Struck Quay. We do not go there much. Mind the steps, there are fewer than there were.', 'An Ashvale seal? Then the book is in the Ashvale study. Cathal will let you in. They always let you in. It is how they win.', 'Imre? No. No, I would have heard. Go and ask, then.'][s.step]);
  }
  function decide(id) {
    if (!advance('decide', id)) return; const e = ENDING[id];
    nudge('habes-ansa', { audit: 14, trust: 16, quiet: 10 }[id], 'dark-lamp'); nudge('habes-imre', { audit: -18, trust: 12, quiet: 20 }[id], 'dark-lamp'); nudge('habes-perrin', { audit: 20, trust: 12, quiet: -10 }[id], 'dark-lamp'); nudge('habes-cathal', { audit: -10, trust: 14, quiet: 16 }[id], 'dark-lamp'); nudge('habes-juno', 12, 'dark-lamp');
    talk('Ansa Corrow', 'The Dark Lamp', { audit: 'Read aloud, then. I will do the reading. Go and give us a lamp to read it by.', trust: 'Three keys and one box. We will argue about it until the sun goes out. Good. Go and light it.', quiet: 'Kept between us. I did wonder if you would say so. Take the oil from the harbour store and light it before I change my mind.' }[id]);
    ui.toast(e.title, 'info');
  }
  function deadLamp() {
    const s = state();
    if (s.step === 3) return talk('The Struck Quay lamp', 'The Dark Lamp', 'Nothing is broken. The glass is whole, the wick is trimmed, the hinges have been oiled. Someone has looked after this lamp for years without ever lighting it. The oil valve is shut under a lead seal: a hawthorn branch, the Ashvale mark.', [{ t: 'Copy the seal', f: here('dead', () => { if (advance('inspect')) note('The Struck Quay lamp works. Its oil was shut off under an Ashvale seal.'); }) }]);
    if (s.step === 7) return talk('The Struck Quay lamp', 'The Dark Lamp', 'The seal snaps like a biscuit. Oil ticks down the pipe. After thirty years the wick takes a while to believe it.', [{ t: 'Light the lamp', f: here('dead', light) }]);
    return talk('The Struck Quay lamp', 'Shore lamp five of five', s.step === 8 ? 'It burns. From the water it lines up with the wreck of the old jetty, and shows exactly where not to go.' : 'A shore lamp on a broken quay. It is not lit.');
  }
  function light() {
    const s = state(); if (s.step !== 7) return; const e = ENDING[s.choice];
    if (!grant({ credits: 1450, items: [['compass_pie', 2], ['repair_kit', 1]] }, 'habes-dark-lamp').ok) return;
    if (!advance('relight')) return; applyIsleTerms(G.flags, state()); G.api.metricMission?.('complete', 'habes-dark-lamp');
    addXp(260, 'The Dark Lamp'); addStanding('traders', 6); bump('jobs'); unlock('dark-lamp'); note(e.text); G.api.save(); ui.banner(e.title, '+1450 credits', 'mission-completed');
  }
  const LAMP_VIEW = { gate: ['The Mole Gate lamp', 'Bright and steady at the landfall. A ferry is using it to be early.'], quay: ['The harbour lamp', 'Burning over the net racks. You can see somebody asleep under it.'], point: ['The Ashvale Point lamp', 'Lit, and very clean. The estate sends a boy up with vinegar on Thursdays.'], steam: ['The Emberwell lamp', 'It fades in and out behind the steam from the baths, but it burns.'] };
  function glass() {
    const s = state(); if (s.step !== 2) return talk('The Lampfell glass', 'Drift station', s.step === 8 ? 'Five lights on the shore. A thin haze of the Lantern Drift above them, and a ship picking its way down.' : 'Brass, heavy, and pointed at the harbour. Somebody has scratched a tiny arrow on the mount: "tide".');
    const look = k => () => { if (k === 'struck') { if (advance('sight', k)) { nudge('habes-juno', 5, 'glass'); talk('The Lampfell glass', 'East, below the fell', 'A broken quay, and a lamp standing on it. Glass intact. No light. That is the fifth.'); note('From Lampfell, the Struck Quay lamp is dark.'); } } else talk(LAMP_VIEW[k][0], 'Through the glass', LAMP_VIEW[k][1], [{ t: 'Turn the glass again', f: here('glass', glass) }]); };
    return talk('The Lampfell glass', 'The Dark Lamp', 'The whole island is under you. Five lamps should be burning along the shore. Which way will you turn the glass?', [['gate', 'West, to the head of the mole'], ['quay', 'Down into Lanthorn harbour'], ['struck', 'East, past the last of the road'], ['point', 'South, beyond the estate'], ['steam', 'To the steam over Emberwell']].map(([k, t]) => ({ t, f: here('glass', look(k)) })));
  }
  function study() {
    if (state().step === 4) return talk('The Ashvale house book', 'The Dark Lamp', 'One line a quarter, thirty years of them, in three different hands. "Struck Quay lamp levy, received. Paid over, the same day: Lanthorn Infirmary, eight beds." The first entry is Mirren\u2019s mother\u2019s. The last is Mirren\u2019s own, four weeks ago.', [{ t: 'Copy the entries', f: here('study', () => { if (advance('book')) note('The Ashvales have passed the Struck Quay lamp levy to the Lanthorn infirmary for thirty years.'); }) }]);
    return talk('The Ashvale house book', 'Household accounts', state().step > 4 ? 'The levy page has a ribbon in it now.' : 'Roof slates, candles, a harpsichord nobody admits to buying. The lamp pages are further back.');
  }
  function imre() {
    const s = state(), who = 'Doctor Imre Sallow', fee = treatmentPrice(s), hurt = G.player.hp < (G.player.maxHp ?? 100);
    if (s.step === 5) return talk(who, 'The Dark Lamp', 'I stopped asking where it came from in my second winter. A hawthorn seal, every quarter, and never a note. If it goes back to the lamps I lose five beds of eight, and I can tell you the names of the people in them. I would like you to know that. I would also like you to know that I guessed.', [{ t: 'Take the account to Ansa Corrow', f: here('imre', () => { if (advance('hear')) { nudge('habes-imre', 6, 'heard'); note('Doctor Sallow guessed where the infirmary money came from, and took it.'); } }) }]);
    return talk(who, 'Lanthorn Infirmary \u00b7 ' + stage('habes-imre'), s.step === 8 ? { audit: 'Eight beds, five of them with a price on. I do not blame you. I do think about you when I fill in the slips.', trust: 'Half the money, all of the beds, and a growers\u2019 collection on market days. We manage. I have learned to make soup.', quiet: 'The envelope still comes. I have started writing thank-you notes and not sending them.' }[s.choice] : 'Do you need a bed or an answer? I have more of the first.', hurt ? [{ t: fee ? `Be patched up (${fee} cr)` : 'Be patched up (free)', off: fee > G.credits, f: here('imre', () => { if (fee && !spend(fee)) return; G.api.heal(G.player.maxHp ?? 100); ui.toast('Patched up at Lanthorn Infirmary', 'good'); G.api.save(); }) }] : []);
  }

  // ---------------------------------------------------------------- the rest of the island
  function perrin() { const s = state(); talk('Perrin Lathe', 'Guild clerk \u00b7 ' + stage('habes-perrin'), s.step === 8 ? { audit: 'Every column balances. I have been to look at it several times.', trust: 'Three keys, three signatures, one box. I have drawn a diagram. Nobody has asked for it yet.', quiet: 'There is an entry I have been told not to question. So I have entered that I was told.' }[s.choice] : s.step > 1 ? 'Five lamps on the levy. If there are four on the shore, then one of us is wrong, and I have receipts.' : 'The roll is open to anyone. Please do not lean on it. People lean on it.'); }
  function roll() {
    if (state().step === 1) return talk('The lamp levy roll', 'The Dark Lamp', 'Gate, Harbour, Ashvale Point, Emberwell, Struck Quay. Five lamps, five payments, every quarter, back to a date three decades ago. The fifth line is always in slightly fresher ink.', [{ t: 'Copy the roll', f: here('roll', () => { if (advance('roll')) note('The levy roll charges for five shore lamps, Struck Quay included.'); }) }]);
    talk('The roll of pilots', 'Lanthorn Guildhall', 'Eighty-one names under nine family headings, the closed register complete. Beside the last one, somebody has left a peppermint.');
  }
  function juno() {
    const s = state(), opts = []; if (round) return talk('Juno Tarrant', 'Lamp warden', 'You are on the clock. Why are you up here?', [{ t: 'Give up the round', f: here('warden', () => { round = null; ui.toast('Lamp round abandoned', 'info'); }) }]);
    const lamps = roundLamps(s.step), n = s.round.day === today() ? s.round.n : 0;
    opts.push({ t: `Run the lamp round (${lamps.length} lamps, against the clock)`, f: here('warden', () => { round = { t: 0, seen: 0, lamps, n }; ui.banner('The lamp round', 'Trim every lit shore lamp, in any order'); }) });
    talk('Juno Tarrant', 'Lamp warden \u00b7 ' + stage('habes-juno'), (s.step === 2 ? 'The glass is yours. It sticks a little to the left, like me. ' : s.step === 8 ? 'Five! I had to buy a bigger notebook. ' : '') + `Every lamp wants trimming before the tide turns. Walk it, drive it, I do not mind. Under ${clock(ROUND_TIERS[0][1])} and I will be insufferable about you in the inn.` + (s.round.best ? ` Your best is ${clock(s.round.best)}.` : '') + (n >= 2 ? ' They are already trim today, so it is pocket money from here.' : ''), opts);
  }
  function trim(i) {
    if (!round || round.seen >> i & 1) return; round.seen |= 1 << i; const done = round.lamps.filter((_, k) => round.seen >> k & 1).length;
    if (done < round.lamps.length) return ui.toast(`${round.lamps[i].name} trimmed \u00b7 ${done} of ${round.lamps.length} \u00b7 ${clock(round.t)}`, 'good');
    const s = state(), t = round.t, five = round.lamps.length > 4, limit = five ? t * .82 : t, n = s.round.day === today() ? s.round.n : 0, pay = roundPay(limit, n, five); round = null; // the fifth lamp adds distance, so its times are judged a little kindly
    grant({ credits: pay.credits }); addXp(n < 2 ? 45 : 10, 'The lamp round'); if (!n) bump('jobs'); nudge('habes-juno', 6, 'round-' + pay.tier.toLowerCase());
    put({ ...s, round: { day: today(), n: Math.min(99, n + 1), best: s.round.best ? Math.min(s.round.best, t) : t } }); ui.banner(`Lamp round: ${pay.tier}`, `${clock(t)} \u00b7 +${pay.credits} credits`);
  }
  function vesna() {
    const s = state(), q = blendDay(today()), done = s.blend.day === today();
    talk('Vesna Holt', 'Sallow cooperative \u00b7 ' + stage('habes-vesna'), done ? 'Today\u2019s order is barrelled and gone. Come tomorrow; somebody always wants something.' : `Forty growers, one press, and every one of them is certain which cask is best. I need a stranger\u2019s tongue. Today\u2019s order is for ${q.who}. The casks are on the pergola table.`, s.step === 8 && s.choice === 'trust' ? [{ t: 'Ask about the infirmary collection', f: () => talk('Vesna Holt', 'Sallow cooperative', 'A cup from every barrel goes in the infirmary jug. We complained for a week. Then Old Pell got sick, and we stopped complaining.') }] : []);
  }
  function blend() {
    const s = state(), q = blendDay(today()); if (s.blend.day === today()) return talk('The blending table', 'Sallow Terraces', 'Three empty cups and a ring on the wood. The next order comes tomorrow.');
    talk('The blending table', 'Today\u2019s order', `Three casks for ${q.who}. You taste each one.`, q.casks.map((c, i) => ({ t: `Cask ${i + 1}: ${c.join(', ')}`, f: here('blend', () => {
      const n = state(); if (n.blend.day === today()) return; const right = i === q.right;
      if (!grant(right ? { credits: 170, items: [['sunfruit', 1]] } : { credits: 40 }).ok) return; addXp(right ? 40 : 10, 'The Sallow blend'); if (right) { nudge('habes-vesna', 7, 'blend-' + Math.min(4, n.blend.good)); bump('jobs'); }
      put({ ...n, blend: { day: today(), good: n.blend.good + (right ? 1 : 0) } });
      talk('Vesna Holt', 'Sallow cooperative', right ? 'That one. Yes. I would have argued for another half an hour and then picked that one.' : `Hm. It is good wine. It is not good wine for ${q.who.split(':')[0]}. Here, for your trouble.`);
    }) })));
  }
  function cathal() { const s = state(); talk('Cathal Ashvale', 'Steward of Ashvale House \u00b7 ' + stage('habes-cathal'), s.step === 4 ? 'The study? Of course. My cousin the Regent insists the house is open. The book you want is on the desk. I moved it there this morning, when I heard who was asking.' : s.step === 8 ? { audit: 'My aunt meant it kindly, you know. That will not be the part they read aloud.', trust: 'We are to give up one key of three. Mirren laughed for the first time in a month.', quiet: 'You could have made a great deal of noise. The family will not forget that you did not.' }[s.choice] : 'Please, walk where you like. The gallery is through the left-hand door, the study through the right. If you go into the maze, tell someone. We found a surveyor in there last spring.'); }
  function linnet() { const day = state().finds & 1; talk('Linnet', 'Orangery gardener', day ? 'You found the sundial! Did you see the little bench on the left? That was for the nurse. She was in on it.' : 'Everyone keeps a hand on one hedge and thinks they are clever. It does work, I am sorry to say. The Regent hid in there as a child. She was very good at it.', [{ t: 'Ask what grows here', f: () => talk('Linnet', 'Orangery gardener', 'Sunfruit, mostly. One lemon, from before the charter. It has never fruited and it has its own line in the household accounts.') }]); }
  function baths() { const hurt = G.player.hp < (G.player.maxHp ?? 100) || G.player.focus < (G.player.focusMax ?? 0); talk('Sabra Lune', 'Emberwell Baths', 'Hot pool, hotter pool, and a cold one outside for people with something to prove. The springs do not close, so neither do we.', [{ t: `Soak a while (${SOAK} cr)`, off: G.credits < SOAK || !hurt, f: here('baths', () => { if (!spend(SOAK)) return; G.api.heal(G.player.maxHp ?? 100); if (G.player.focusMax) G.player.focus = G.player.focusMax; ui.banner('Emberwell', 'Rested. Health and focus restored'); G.api.save(); }) }, { t: 'Ask about the grotto', f: () => talk('Sabra Lune', 'Emberwell Baths', 'Up the slope behind us, a split in the rock. Go in and say something you are sure of. It tends to come back sounding less sure.') }]); }
  function tully() {
    const s = state(), k = s.skiff, who = 'Tully Marr', sub = 'Boatwright \u00b7 ' + stage('habes-tully');
    if (k.step === 0) return talk(who, sub, 'She is the last hull laid down for the closed register. My mother drew her. Then the register opened and nobody needed a boat that only nine families could steer. I could finish her in a week. I have been not finishing her for six years.', [{ t: 'Ask what she still needs', f: here('tully', () => { if (put({ ...state(), skiff: skiffAct(state().skiff, 'accept') })) { nudge('habes-tully', 5, 'asked'); talk(who, 'The Last Skiff', 'A name. The plate from her sister is still on the wreck, on the west strand. Bring me that, two tins of dock resin, and an opinion about what she is for.'); } }) }]);
    if (k.step === 1) return talk(who, 'The Last Skiff', 'West strand, below the point. The plate is on the sternpost, if the sea has not had it.');
    if (k.step === 2) { const have = itemCount('dock_resin') >= 2; return talk(who, 'The Last Skiff', have ? 'That is the plate. "Patience." My mother had a sense of humour, then. And the resin. So what is she for?' : 'That is the plate. "Patience." My mother had a sense of humour, then. I still need two tins of dock resin. The chandlery has it.', have ? Object.entries(SKIFF).map(([id, q]) => ({ t: q.label, f: here('tully', () => launch(id)) })) : []); }
    return talk(who, sub, SKIFF[k.choice].text);
  }
  function launch(id) {
    const s = state(), next = skiffAct(s.skiff, 'launch', id); if (!next || itemCount('dock_resin') < 2) return;
    if (!grant({ credits: 420 }, 'habes-last-skiff').ok) return; takeItem('dock_resin', 2); put({ ...s, skiff: next }); addXp(120, 'The Last Skiff'); bump('jobs');
    nudge('habes-tully', 18, 'skiff'); nudge('habes-ines', id === 'school' ? 15 : 2, 'skiff'); nudge('habes-ansa', id === 'roll' ? 10 : 4, 'skiff'); note(SKIFF[id].text); ui.banner('The Last Skiff', id === 'ferry' ? '+420 credits \u00b7 The strait ferry is free to you' : '+420 credits', 'mission-completed');
  }
  function ines() {
    const s = state(), k = s.lesson; if (k >= LESSONS) return talk('Ines Roake', 'Schoolteacher \u00b7 ' + stage('habes-ines'), 'You have the calls by heart. I have written your name on the board under "adults who listened". It is a short list.' + (s.skiff.choice === 'school' ? ' The skiff is out most afternoons. So far we have hit the quay only from one side.' : ''));
    talk('Ines Roake', 'Schoolteacher \u00b7 ' + stage('habes-ines'), 'Before charts, a pilot learned the lamps as a tune: long, short, long. We still teach it. It costs nothing, and it makes them listen. Would you like to be nine years old for a minute?', [{ t: `Learn call ${k + 1} of ${LESSONS}`, f: here('ines', () => lesson(k)) }]);
  }
  function lesson(k) {
    const chain = lessonChain(k, seed++ + (G.credits | 0));
    ui.choose({ name: 'The Drift by heart', sub: `Call ${k + 1} of ${LESSONS}`, text: ['Ines knocks it out on the desk. Listen once; she does not repeat herself.', ...chain.map((c, i) => `${i + 1}. ${CALLS[c]}.`), 'Now you.'], opts: [{ t: 'Repeat it back', f: here('ines', () => answer(k, chain, 0)) }, { t: 'Leave' }] });
  }
  function answer(k, chain, i) {
    talk('The Drift by heart', `Lamp ${i + 1} of ${chain.length}`, i ? 'The class is watching your hands.' : 'What came first?', CALLS.map((c, n) => ({ t: c, f: here('ines', () => {
      if (n !== chain[i]) return talk('Ines Roake', 'Schoolteacher', 'And that is a reef. Never mind. Everyone hits that reef.', [{ t: 'Try a new call', f: here('ines', () => lesson(k)) }]);
      if (i + 1 < chain.length) return answer(k, chain, i + 1);
      const s = state(); if (s.lesson !== k) return; if (!grant({ credits: 60 + k * 45 }, 'habes-lamp-call-' + k).ok) return; put({ ...s, lesson: k + 1 }); addXp(30 + k * 15, 'The Drift by heart'); nudge('habes-ines', 8, 'lesson-' + k);
      talk('Ines Roake', 'Schoolteacher', k + 1 < LESSONS ? 'Home, dry, and with the cargo. The next one is longer.' : 'That is the full harbour call. In my grandmother\u2019s day you would have been handed a tiller.');
    }) })));
  }
  function crossing(k) {
    const free = state().skiff.choice === 'ferry', to = k === 'ferry' ? TESSIVAR : W(...SPOTS.ferry), name = k === 'ferry' ? 'Tessivar Quay' : 'Lanthorn';
    talk('The strait ferry', free ? 'Aboard the Patience' : 'Harbour stage', free ? 'The Patience runs whenever there is someone to run for. There is a cushion on your seat.' : 'A flat boat, a patient boatman, and four crates of cabbages. It saves the walk along the mole.', [{ t: `Cross to ${name} (${free ? 'free' : FARE + ' cr'})`, off: !free && G.credits < FARE, f: () => { if (round) return ui.toast('Finish the lamp round first', 'info'); if (!free && !spend(FARE)) return; if (k !== 'ferry') scene.complete(); const p = ground(to); G.api.placeAtPoint(p.x, k === 'ferry' ? homeHeight(p.x, p.z) : p.y, p.z); ui.banner(name, 'The strait ferry'); G.api.save(); } }]);
  }
  function find(k) {
    const [id, title, , text] = FIND[k], i = FINDS.indexOf(k), s = state();
    // The discovery flag, journal, XP and any final bonus belong in one
    // synchronous disk checkpoint. Older saves may already contain the bit
    // but lack its Codex entry; the existing unlock guard repairs that once.
    let changed = false;
    if (!(s.finds >> i & 1)) { G.flags.corrowmere = { ...s, finds: s.finds | 1 << i }; changed = true; }
    if (unlock(id)) { addXp(XP.discovery, 'Corrowmere discovery'); note('Discovered ' + title); changed = true; }
    // A saved fifth bit without the old reward is also recoverable. The
    // commerce once-key remains the authority even on revisits/reloads.
    if (state().finds === 31 && grant({ credits: 380, items: [['quiet_salts', 2]] }, 'habes-corrowmere-finds').ok) {
      addXp(90, 'All of Corrowmere\u2019s small secrets'); ui.banner('Corrowmere, end to end', 'Five discoveries \u00b7 +380 credits'); changed = true;
    }
    if (changed) G.api.save();
    const opts = []; if (k === 'wreck' && state().skiff.step === 1) opts.push({ t: 'Take the nameplate from the sternpost', f: here('wreck', () => { if (put({ ...state(), skiff: skiffAct(state().skiff, 'plate') })) { note('Took the nameplate "Patience" from the wreck.'); ui.toast('Bring the plate to Tully Marr', 'good'); } }) });
    talk(title, 'Corrowmere', text, opts);
  }
  function board() { const s = state(), n = s.finds.toString(2).replace(/0/g, '').length; talk('Lanthorn notice board', 'The square', ['LAMP ROUND. Runners wanted daily. Ask the warden, Lampfell. Bring your own knees.', 'SALLOW COOPERATIVE. A stranger\u2019s opinion, paid.', 'SCHOOL. Adults welcome at the back. ' + (s.lesson >= LESSONS ? '(Someone has added a small star beside your name.)' : ''), 'FERRY to Tessivar from the long pier. No livestock. Again: no livestock.', `Under these, a child\u2019s map of "five secret places". ${n ? `You have found ${n}.` : 'You know none of them.'}`].filter(Boolean).join('\n\n')); }

  person('ansa', 'Ansa Corrow', 'ilse', 0x2f4f63, 0xd9b56a, -Math.PI / 2, ansa); person('perrin', 'Perrin Lathe', 'quill', 0x4a5a49, 0xe6dcc6, -Math.PI / 2, perrin); person('imre', 'Doctor Imre Sallow', 'ngozi', 0xe7e4da, 0x5b8f78, 0, imre);
  person('cathal', 'Cathal Ashvale', 'ossel', 0x355f5c, 0xc39a4e, Math.PI, cathal); person('linnet', 'Linnet', 'pim', 0x6d8a4c, 0xe3d3ad, -Math.PI / 2, linnet); person('warden', 'Juno Tarrant', 'tamsin', 0xa8493a, 0xffd58a, 0, juno); person('vesna', 'Vesna Holt', 'brisk', 0x6a3a52, 0xc9a05c, Math.PI, vesna);
  person('tully', 'Tully Marr', 'cobb', 0x4c5d6b, 0x8d6b45, -Math.PI / 2, tully); person('ines', 'Ines Roake', 'odessa', 0x3f6b74, 0xe9e4d6, -Math.PI / 2, ines); person('baths', 'Sabra Lune', 'bar', 0x4f8a7c, 0xe9e4d6, Math.PI, baths);
  person('inn', 'Odo Fenn', 'hob', 0x8a4a32, 0xe8dcc0, Math.PI, () => talk('Odo Fenn', 'The Roll and Kettle', state().step === 8 ? 'You will be the one who counted the lamps, then. First cup is on the house. The second is where I make it back.' : 'The roll is upstairs in the Guildhall. The kettle is here. We kept the better half.', [{ t: 'Browse provisions', f: here('inn', () => G.api.shop(KETTLE)) }]));
  handle(at('roll'), 'Read the roll', roll); handle(at('glass'), 'Look through the Lampfell glass', glass); handle(at('dead'), () => (state().step === 7 ? 'Light the lamp' : 'Inspect the Struck Quay lamp'), deadLamp, () => !round); handle(at('study'), 'Read the Ashvale house book', study);
  handle(at('chandlery'), 'Browse the Corrow Chandlery', () => G.api.shop(CHANDLERY)); handle(at('cellar'), 'Browse the Sallow Cellar', () => G.api.shop(CELLAR)); handle(at('blend'), 'Taste the day\u2019s casks', blend); handle(at('board'), 'Read the notice board', board);
  handle(at('loft'), 'Visit the Pilots\u2019 Loft', p => { const pl = G.places.find(q => q.zone === ZONE && q.id === 'lanthorn'); if (pl) visitRegisteredResidence(LOFT, pl, p); });
  handle(at('ferry'), 'Take the strait ferry', () => crossing('ferry')); handle(V3(TESSIVAR[0], 0, TESSIVAR[1]), 'Take the ferry to Corrowmere', () => crossing('tessivar'));
  for (const [k, f] of Object.entries(FIND)) handle(at(k), f[2], () => find(k));
  handle(at('bell'), 'Ring the landfall bell', () => { if (unlock('corrowmere')) { addXp(XP.discovery, 'Corrowmere'); note('Rang in at Corrowmere.'); G.api.save(); } talk('The landfall bell', 'Corrowmere', 'One note, a little flat. Down in the town, somebody rings a spoon against a pot in answer. That is apparently the custom.'); });
  LAMPS.forEach(l => { const p = ground(W(...l.at)); handle(p, 'Trim the ' + l.name, () => { const i = round?.lamps.indexOf(l) ?? -1; if (i >= 0) trim(i); }, () => !!round && round.lamps.includes(l) && !(round.seen >> round.lamps.indexOf(l) & 1)); });

  // Townsfolk walk the open ground between the walls once the walls exist.
  function settle(on) {
    for (const d of ISLE_PLACES) {
      const p = G.places.find(q => q.zone === ZONE && q.id === d.id); if (!p) continue; p.people = []; p.nodes = []; p.links = []; if (!on || !d.folk) continue;
      const reach = Math.min(d.ext, 130), nodes = [], near = []; for (let x = p.x - reach; x <= p.x + reach; x += 12) for (let z = p.z - reach; z <= p.z + reach; z += 12) { if (!isleDry(x, z)) continue; const y = isleHeight(x, z); if (Math.abs(y - p.y) > 22) continue; near.length = 0; scene.provide(x, z, 1.2, near); if (near.some(b => b.y0 < y + 1.7 && b.y1 > y + .1 && x > b.x0 - .9 && x < b.x1 + .9 && z > b.z0 - .9 && z < b.z1 + .9)) continue; nodes.push([x, y, z]); }
      p.nodes = nodes; p.links = linkNodes(nodes, scene.boxes(), 17); p.folk = d.folk; populate(p);
    }
  }
  const lampPos = () => { const l = round.lamps.filter((_, i) => !(round.seen >> i & 1)); return l.map(q => [q, ground(W(...q.at))]).sort((a, b) => a[1].distanceToSquared(G.player.pos) - b[1].distanceToSquared(G.player.pos))[0]; };
  const goal = () => { const s = state(); return s.step >= 1 && s.step <= 7 ? ['The Dark Lamp', ...GOALS[s.step]] : s.skiff.step === 1 ? ['The Last Skiff', 'Find the nameplate on the west strand wreck', 'wreck'] : s.skiff.step === 2 ? ['The Last Skiff', 'Bring Tully the plate and two dock resin', 'tully'] : null; };
  return {
    scene, provide: (x, z, r, out) => scene.provide(x, z, r, out), get near() { const p = G.player?.pos; return !!p && Math.hypot(p.x - C[0], p.z - C[1]) < 1000; },
    objective() { if (round) { const n = round.lamps.filter((_, i) => round.seen >> i & 1).length; return { title: 'The lamp round', text: `Trim the shore lamps: ${n} of ${round.lamps.length} \u00b7 ${clock(round.t)}` }; } const q = goal(); return q ? { title: q[0], text: q[1] } : null; },
    marker() { if (round) { const q = lampPos(); return q ? { pos: q[1], label: q[0].name } : null; } const q = goal(); return q ? { pos: at(q[2]), label: q[1] } : null; },
    update(dt) {
      const p = G.mode === 'foot' || !G.veh ? G.player?.pos : G.veh.pos; if (p) scene.update(p.x, p.z); if (scene.ready !== settled) { settled = scene.ready; settle(settled); }
      const s = state(); scene.light((1 << LAMPS.length) - 1 & ~(s.step === 8 ? 0 : 1 << LAMPS.findIndex(l => l.late)));
      if (round) { round.t += dt; if (round.t > 900 || !G.player?.alive) { round = null; ui.toast('The tide has turned. The round is over', 'info'); } }
      for (const q of handles) { q.h.zone = q.visible() ? ZONE : ''; if (q.label) q.h.label = q.label(); }
      for (const g of cast) { g.visible = settled && G.player?.pos.distanceTo(g.position) < 150; if (g.visible) animatePerson(g, {}, dt); }
    },
    dispose() { settle(false); handles.forEach(q => q.h.remove()); for (const g of cast) { if (g.userData.cloth) g.userData.j.hips.children[0].geometry.dispose(); g.removeFromParent(); } scene.dispose(); },
  };
}
