// Sevenbridge, Chandra's canal city: its people, its tied ward council, its
// undelivered letters and its bridges. Everything goes through the game's own
// dialogue, commerce, relationship, residence and journal systems, and all of
// it lives in G.flags.sevenbridge. The Hush is not mentioned: nobody here knows
// more about it than the visitor does.
import { G, V3 } from './core.js';
import { ui } from './ui.js';
import { unlock, note, bump } from './journal.js';
import { grant, spend } from './commerce.js';
import { addXp, addStanding, XP } from './rpg.js';
import { lasting } from './economy.js';
import { nudge, stage } from './relations.js';
import { visitRegisteredResidence } from './safehouse.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { zoneRoot } from './world.js';
import { dayKey } from './contracts.js';
import { populate, linkNodes } from './crowd.js';
import { createSevenScene } from './chandra-seven-scene.js';
import { MARKET, TEA, TILES, BOATS, FLAT, WHO, FIND } from './chandra-seven-catalog.js';
export { MARKET, TEA, TILES, BOATS, FLAT } from './chandra-seven-catalog.js';
import { ZONE, height } from './chandra-data.js';
import { C, SPOTS, spotXZ, PLACES, BRIDGES, REACH, MOTIONS, PROMISES, PURSE, LETTERS, FINDS, TRAM, WALKED, bridgeAt, walkCross, walkPay, cleanSeven, promise, strike, deliver, woodAct, callVote, dueWho, settleDue, DUE_COST, spent, votes, backers, sceneFor, canalAt, bankOf, cityDist, BANKS } from './chandra-seven-data.js';

const FARE = 12, ground = ([x, z]) => V3(x, height(x, z), z), at = k => ground(spotXZ(k));
const LETTER = [
  ['a heavy one that rattles', '"For whoever burned the bread and called it glaze. You were right about the colour. I was right about the smoke. I am sending back your thumbprint." There is a chip of fired clay inside.'],
  ['a scented one, unstamped', '"You bowed to the empty seat in the second row, every night for a season. I was behind the pillar. I could not afford the seat. I thought you should know it was not wasted."'],
  ['a thin one, folded small', '"I am told you count them. There were three hundred and eleven when I was a girl, and one of those was mine. Please say hello to it. It leans."'],
  ['a square one with a ring stain', '"You never once asked why I came in every day and ordered nothing. You just put the cup down. I am well now. I have a kitchen. The first cup in it was yours."'],
];
const RECEIVED = {
  berit: 'Berit turns the chip over in the light for a long time. "That is my first glaze. I was eleven. I burned the kitchen down, a little." They put it in their breast pocket and button it.',
  cosimo: 'Cosimo reads it standing, and then sits down on the nearest thing, which is a stage throne. "I bowed to that seat because the bulb over it had gone and I could not see it was empty."',
  wren: '"It leans! I know exactly which one. Everybody wants me to straighten it." Wren is already putting on a coat.',
  mirabel: 'Mirabel reads it, folds it, and pours a cup for the empty chair by the window. "She took it with nothing in," is all they say for a while.',
};
const LOBBY = {
  berit: { name: 'Berit Osk', sub: 'Kilnside, two votes', yaw: 0, say: 'Forty families eat because those kilns are hot. I do not say the smoke is nothing. I have the cough. But I will vote for the kilns to stay unless somebody shows me what my people eat instead.', a: 'Wages for a year? In writing? Then I could look them in the eye with the fires out at night. By day, mind. I did not say closed.', b: 'Osk tile, on a bridge? You are flattering me. Go on.' },
  nela: { name: 'Nela Quist', sub: 'The boats, two votes', yaw: Math.PI, say: 'You see the colour of the Kiln Canal? I have to scrape that off a hull. My people want the kilns gone, and I am not going to be reasonable about it for free.', a: 'Dredged, bank to bank? Well. If the bottom is clean, I could live with smoke in the daytime.', b: 'Night boats! Lamps, music, paying passengers. For that they can burn what they like until dusk. Cosimo will hate it. He says the horns come through the walls.' },
  cosimo: { name: 'Cosimo Hallander', sub: 'The Halcyon Playhouse, two votes', yaw: Math.PI, say: 'My second act is a deathbed scene, and every night on "I can breathe no more" the front row coughs. Fires by day, theatre by night. That is all I ask. It is all anyone has ever asked.', a: 'Silence on the water after ten? For that I would let them fire those kilns in the foyer. Nela will want my head, of course. She has plans for those boats.', b: 'The roof! It rains on the gods. I mean the cheap seats. Mend it and I am theirs, smoke and all.' },
  hestia: { name: 'Hestia Moor', sub: 'The school, two votes', yaw: 0, say: 'I am told I am undecided. I am not. I have decided not to vote on a number nobody will show me. Ask the kilns for the air readings and see how quickly the meeting ends.', a: 'On the school door, every morning, where the parents can read it? Then I can vote to change something, because we will know if it worked.', b: 'A fuel fund means nobody freezes to pay for clean air. Give me that and I will sign for the kilns, even. Not happily.' },
};
const AFTER = {
  berit: { close: 'Three kilns, cold. I still wake at four to feed them. They tell me it passes.', hours: 'Up at dawn, out by dusk. My crew complains that they have evenings now. They do not know what to do with them.', keep: 'Hot as ever, and three towers on the roof humming like aunts. I will take it.' },
  nela: { close: 'I dropped a ring in the Kiln Canal last week and I could see it. I left it there. It looked nice.', hours: 'It clears up by midnight and goes brown by noon. Like most of us.', keep: 'Filters. Very handsome. I am still scraping hulls, so we will see.' },
  cosimo: { close: 'Not one cough on "I can breathe no more". It has ruined the scene. They used to be so involved.', hours: 'We go up at eight and the smoke comes down at seven. It is almost as though somebody thought about it.', keep: 'I have moved the deathbed indoors. It is a comedy now. It is doing very well.' },
  hestia: { close: 'Eleven desks empty. Their parents followed the work. Nobody put that on the ballot, did they.', hours: 'The number on the door goes up at noon and down at night. The children draw it. It looks like a hill.', keep: 'I read the filter tower receipts aloud in arithmetic. The older ones have started asking good questions.' },
};
// What goes wrong with each promise once the ward tries to keep it.
const SHORT = {
  berit: { a: '“The wages. Six names were on the books and eight people worked those kilns. The two apprentices were paid in soup. Are they laid off, or were they never there?”', b: '“Your tile. The first batch crazed in the frost. Osk tile on a bridge needs a second firing, and nobody budgeted for weather.”' },
  nela: { a: '“Your dredger stopped at the old bridge pilings. Lift them and it costs more. Leave them and you have dredged half a canal and a very good story.”', b: '“Your licence came with a footnote. A lamp and a night watch on every boat. Two of mine can pay. The rest are tied up, looking at their licences.”' },
  cosimo: { a: '“Quiet after ten, you said. The boats ring their bells at a quarter past. Muffled bells exist, darling. They are not free.”', b: '“The roofer lifted one tile and fetched a second roofer. The beams are lace. A mend has become a roof.”' },
  hestia: { a: '“You promised the readings on the school door. There is a board. There is nothing on it, because nobody has bought the instrument.”', b: '“The fuel fund ran out with a month of cold to go. I have the list of households. I would rather not have to read it to you.”' },
};
const MET = {
  berit: { paid: '“All eight, then.” Berit writes two names into the book with great care, in ink, and spells one of them twice to be sure.', renegotiated: '“Half now, half at harvest.” Berit thinks. “They have eaten worse promises. Tell them yourself.” You do.', dropped: '“Set aside.” Berit looks at the two apprentices and not at you. “Right. Mind the rack on your way out.”' },
  nela: { paid: '“Paid. Out of your own pocket.” Nela checks the chit against the light. “Do not let it get about. They will all want a stranger.”', renegotiated: '“Half of it now and the rest next season.” Nela spits on a palm and waits until you take it. “That I can sell to my people.”', dropped: '“Ah,” says Nela, and coils a line that was already coiled. “The ward promised. The ward, you see. Not you. Off you go.”' },
  cosimo: { paid: '“You have paid for it? Yourself?” Cosimo is, for once, short of a line. “Sit in the front row. Any night. Forever.”', renegotiated: '“A smaller version. Theatre is nothing but smaller versions. Very well. I shall act the rest.”', dropped: '“A tragedy in one act,” Cosimo says, without any of the voice, and goes back inside.' },
  hestia: { paid: '“That buys it outright.” Hestia has a child fetch chalk. “They will ask who paid. I will tell them to work it out.”', renegotiated: '“Part now, and you say so on the door, with the date the rest is due.” Hestia watches you agree. “Good. They read that door.”', dropped: '“I will take the line off the lesson board, then.” Hestia does it while you stand there, slowly, so that the children can see.' },
};
export function applySevenTerms(flags, s) {
  if (s?.step !== 2) return; const t = { close: [[MARKET, 'silk', .9], [BOATS, 'filters', .82]], hours: [[MARKET, 'spice', .9], [BOATS, 'lumen', .92]], keep: [[MARKET, 'coolant', .86], [BOATS, 'filters', .92]] }[s.motion];
  for (const [who, good, mul] of t) lasting(flags, 'sevenbridge-vote:' + who + ':' + good, who, good, mul);
}
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), bits = n => n.toString(2).replace(/0/g, '').length;

export function createSevenbridge(root) {
  const scene = createSevenScene(root), handles = [], cast = []; let settled = false, walk = null, on = null, dusk = false;
  const state = () => (G.flags.sevenbridge = cleanSeven(G.flags.sevenbridge)), today = () => dayKey(); applySevenTerms(G.flags, state());
  const put = n => { if (!n) return false; G.flags.sevenbridge = n; G.api.save(); return true; };
  const talk = (name, sub, text, opts = []) => ui.choose({ name, sub, text, opts: [...opts, { t: 'Leave' }] });
  const standing = p => G.zone === ZONE && G.mode === 'foot' && G.player?.alive && !G.prologueActive && G.player.pos.distanceTo(p) < 4.4;
  function handle(p, label, f, visible = () => true) { const h = G.api.interact({ zone: ZONE, footOnly: true, pos: p, r: 3.2, label, f: () => { if (standing(p) && visible()) f(p); } }); handles.push({ h, visible }); return h; }
  const here = (k, f) => () => { if (standing(at(k))) f(); };
  function person(k, name, look, coat, coat2, yaw, f) { const g = makePerson({ ...LOOKS[look], coat, coat2 }); g.position.copy(at(k)); g.rotation.y = yaw; zoneRoot(ZONE).add(g); cast.push(g); handle(at(k), 'Talk to ' + name, f); }
  const sub = (role, id) => role + ' \u00b7 ' + stage('chandra-' + id);

  // ---------------------------------------------------------------- The Borrowed Chair
  const purse = p => { const n = PURSE - spent(p); return n === 1 ? 'the ward purse can stretch to one more paid promise' : n ? `the ward purse can stretch to ${n} paid promises` : 'the ward purse is spoken for'; };
  function clerk() {
    const s = state(), who = 'Ottoline Crake', role = sub('Clerk of the ward', 'ottoline');
    if (s.step === 0) return talk(who, role, 'Eight councillors. Four and four, for eleven months, about three chimneys. Our charter says that when the ward is tied, the ninth chair is lent to the first stranger who will sit in it and has nothing to gain. It has not been sat in since my predecessor. There is a cushion now.', [
      { t: 'Sit in the ninth chair', f: here('clerk', () => { if (put({ ...state(), step: 1 })) { G.api.metricMission?.('start', 'chandra-borrowed-chair'); nudge('chandra-ottoline', 6, 'chair'); ui.banner('The Borrowed Chair', 'Hear all four pairs, then call a vote'); talk(who, 'The Borrowed Chair', `They vote in pairs, because they cannot agree to do anything alone. Berit at the tileworks, Nela on her boat by the Cut, Cosimo in the playhouse, Hestia outside the market. You may promise each of them one thing in the ward\u2019s name, and ${purse(s.promises)}. Five votes carries it. And please: whatever you promise, we will have to do.`); } }) },
      { t: 'Ask what the three motions are', f: () => talk(who, role, Object.values(MOTIONS).map((m, i) => `${i + 1}. ${m.t}.`).join('\n') + '\n\nEach has been proposed forty times. The minutes are mostly weather.') }]);
    if (s.step === 1) { const p = s.promises, made = Object.keys(PROMISES).filter(k => p[k]); return talk(who, 'The Borrowed Chair', `If the vote were called now, with your own: ${Object.keys(MOTIONS).map(m => `"${MOTIONS[m].t}" gets ${votes(p, m)} of 9`).join('; ')}. Five carries it.\n\n${made.length ? 'Promised so far: ' + made.map(k => `${LOBBY[k].name.split(' ')[0]}, ${PROMISES[k][p[k]].t.toLowerCase()}`).join('; ') + '. And ' : 'Nothing promised yet, and '}${purse(p)}.`, made.length ? [{ t: 'Strike every promise and begin again', f: here('clerk', () => { if (put(strike(state()))) { nudge('chandra-ottoline', -2, 'strike'); talk(who, 'The Borrowed Chair', 'Struck. I will tell them. I will tell them I was sorry about it.'); } }) }] : []); }
    talk(who, role, { close: 'Carried, for the kilns to go. I have had to buy new ink; the old was made from the soot.', hours: 'Carried, for daylight firing. Both sides claim they lost. It is the healthiest thing I have seen in this room.', keep: 'Carried, for the filters. The invoice has its own chair now.' }[s.motion] + (s.all ? ' Nine to nothing. I had to look up how to write that down.' : ' The ninth chair is empty again. I dust it.') + dueNote(s), [...(dueWho(s) && !s.due ? [{ t: 'Ask how the promises are going', f: here('clerk', () => { const who = dueWho(state()); if (who && !state().due) talk('Ottoline Crake', 'A promise comes due', `"Carried motions are easy. ${LOBBY[who].name.split(' ')[0]} is waiting on what you promised, and it has run short. I did say: whatever you promise, we will have to do."`); }) }] : [])]);
  }
  function dueNote(s) { return !s.due ? '' : ' ' + { paid: `${LOBBY[s.due.who].name} was paid in full. I did not ask where from. I did write it down.`, renegotiated: `${LOBBY[s.due.who].name} agreed to less, to your face. It is in the minutes as "honestly". I had to check we allow adverbs.`, dropped: `The promise to ${LOBBY[s.due.who].name} is "set aside". That is our phrase. I did not write it.` }[s.due.how]; }
  // ---------------------------------------------------------------- A Promise Comes Due
  function meet(k, how) {
    const flags = G.flags; if (G.flags !== flags || dueWho(state()) !== k) return;
    const next = settleDue(state(), how); if (!next || how === 'paid' && !spend(DUE_COST)) return;
    G.flags.sevenbridge = next; nudge('chandra-' + k, { paid: 16, renegotiated: 6, dropped: -18 }[how], 'due'); nudge('chandra-ottoline', { paid: 6, renegotiated: 8, dropped: -8 }[how], 'due');
    addXp({ paid: 120, renegotiated: 100, dropped: 40 }[how], 'A promise comes due'); if (how === 'paid') grant({ items: [['glass_candy', 2]] }, 'chandra-promise-due');
    note(`A Promise Comes Due: ${{ paid: 'paid the difference to', renegotiated: 'agreed a smaller promise with', dropped: 'let the ward set aside the promise to' }[how]} ${LOBBY[k].name}.`); G.api.save();
    talk(LOBBY[k].name, 'A promise comes due', MET[k][how]); ui.banner('A Promise Comes Due', how === 'dropped' ? 'Set aside' : 'Met', 'mission-completed');
  }
  function chair() {
    const s = state(); if (s.step !== 1) return talk('The ninth chair', 'Ward Hall', s.step ? 'White, plain, and slightly warmer than the others. Someone has put a very small plaque on the back. It says only "Thank you, sit up."' : 'A plain white chair among eight coloured ones. The cushion still has its price on.');
    talk('The ninth chair', 'The Borrowed Chair', 'Eight faces. A clock. Which motion will you call? The first to reach five is the law here, and you cannot call it twice.', Object.keys(MOTIONS).map(m => { const n = votes(s.promises, m), who = backers(s.promises, m).map(k => LOBBY[k].name.split(' ')[0]); return { t: `${MOTIONS[m].t} (${n} of 9${who.length ? ': ' + who.join(', ') : ''})`, off: n < 5, f: here('vote', () => carry(m)) }; }));
  }
  function carry(m) {
    const next = callVote(state(), m); if (!next || !grant({ credits: next.all ? 1750 : 1400, items: [['repair_kit', 1], ['glass_candy', 2]] }, 'chandra-borrowed-chair').ok) return; const with_ = backers(next.promises, m); put(next);
    for (const k of Object.keys(PROMISES)) nudge('chandra-' + k, with_.includes(k) ? 14 : next.promises[k] ? -4 : -12, 'vote'); nudge('chandra-ottoline', 12, 'vote'); applySevenTerms(G.flags, state()); G.api.metricMission?.('complete', 'chandra-borrowed-chair');
    addXp(next.all ? 320 : 260, 'The Borrowed Chair'); addStanding('traders', 6); bump('jobs'); note(`Sevenbridge voted. ${MOTIONS[m].t}. ${MOTIONS[m].after}`); G.api.save(); talk('Ottoline Crake', 'The Borrowed Chair', `"${MOTIONS[m].t}." ${votes(next.promises, m)} for. Carried. ${MOTIONS[m].after}`); ui.banner('Carried: ' + MOTIONS[m].t, `+${next.all ? 1750 : 1400} credits`, 'mission-completed');
  }
  function lobby(k) {
    const s = state(), q = LOBBY[k], P = PROMISES[k], opts = letterOpts(k);
    if (s.step === 2) {
      const got = s.promises[k], head = sub(q.sub.split(',')[0], k);
      if (dueWho(s) === k && !s.due) return talk(q.name, head, `${AFTER[k][s.motion]}\n\n${SHORT[k][got]}`, [
        { t: `Pay the difference yourself (${DUE_COST} cr)`, off: G.credits < DUE_COST, f: here(k, () => meet(k, 'paid')) },
        { t: 'Say it plainly and agree a smaller promise', f: here(k, () => meet(k, 'renegotiated')) },
        { t: 'Let the ward quietly set it aside', f: here(k, () => meet(k, 'dropped')) }, ...opts]);
      const kept = !got ? '' : s.due?.who !== k ? ` And you kept your word: ${P[got].t.toLowerCase()}.` : { paid: ' “Paid in full. I tell people that. They do not believe me.”', renegotiated: ' “The smaller promise is being kept. To the day.”', dropped: ' “You will forgive me if I do not ask you for anything.”' }[s.due.how];
      return talk(q.name, head, AFTER[k][s.motion] + kept, opts);
    }
    if (s.step === 0) return talk(q.name, sub(q.sub.split(',')[0], k), { berit: 'Mind the rack. That is a week of somebody\u2019s bathroom. If you are here about the smoke, take it to Ward Hall. If you are here about tiles, you have come to the right cough.', nela: 'Boats, parts, opinions. The opinions are free. If it is the canal you are asking about, go to Ward Hall and ask them why it is brown.', cosimo: 'We are between shows, darling, which is to say we are between disasters. The prompter\u2019s box is empty tonight, if you can read.', hestia: 'I teach the ward\u2019s children. Today we are at the market, learning what things cost. It is going worse than I hoped.' }[k], opts);
    const upset = Object.keys(PROMISES).find(o => s.promises[o] && PROMISES[o][s.promises[o]].upsets === k), mine = s.promises[k];
    talk(q.name, q.sub, upset ? `You promised ${LOBBY[upset].name.split(' ')[0]} "${PROMISES[upset][s.promises[upset]].t.toLowerCase()}"? Then you can count to nine without me.` : mine ? q[mine] : q.say, [...['a', 'b'].filter(w => mine !== w).map(w => { const next = promise(s, k, w); return { t: `Promise: ${P[w].t}${P[w].cost ? ' (paid from the ward purse)' : ''}`, off: !next, f: here(k, () => { if (put(promise(state(), k, w))) { nudge('chandra-' + k, 4, 'promise'); talk(q.name, q.sub, q[w]); } }) }; }), ...opts]);
  }
  // ---------------------------------------------------------------- Dead letters
  function letterOpts(k) {
    const s = state(), i = LETTERS.indexOf(k), flags = G.flags; if (!s.post || i < 0 || s.letters >> i & 1) return [];
    return [{ t: 'Offer an undelivered letter', f: here(k, () => {
      if (flags !== G.flags || !state().post || state().letters >> i & 1) return;
      talk('The letter satchel', 'Dead letters', 'Which one is theirs?', LETTER.map(([t], n) => ({ t, n })).filter(q => !(state().letters >> q.n & 1)).map(q => ({ t: q.t, f: here(k, () => {
        if (flags !== G.flags || !state().post || state().letters >> i & 1) return;
        const next = deliver(state(), k, q.n); if (!next) return talk(WHO[k], 'Dead letters', 'They read the first line, shake their head and hand it back with some care. "That is somebody else\u2019s. I hope you find them."');
        const last = next.letters === 15; if (!grant({ credits: 120 }, 'chandra-dead-letter-' + q.n).ok) return;
        // Persist the validated delivery and its earned personal consequences together.
        G.flags.sevenbridge = next; addXp(45, 'A letter delivered'); nudge('chandra-' + k, 12, 'letter'); note('Delivered a letter that had no address, to ' + WHO[k] + '.'); G.api.save();
        talk(WHO[k], 'Dead letters', RECEIVED[k]); ui.toast(last ? 'All four delivered. Tell Anselm at the letter office' : `Delivered \u00b7 ${4 - bits(next.letters)} still in the satchel`, 'good');
      }) })));
    }) }];
  }
  function anselm() {
    const s = state(), flags = G.flags, who = 'Anselm Tidewell', role = sub('Dead letter clerk', 'anselm');
    if (!s.post) return talk(who, role, 'Nine thousand and some. No address, no sender, or an address that has since been turned into a canal. I am not allowed to open them. I am allowed to notice when they have come open. Four have. I cannot leave the counter, and I know in my heart that all four live here.', [{ t: 'Take the four letters', f: here('anselm', () => { if (flags !== G.flags || state().post) return; G.flags.sevenbridge = { ...state(), post: true }; nudge('chandra-anselm', 6, 'post'); G.api.save(); ui.banner('Dead Letters', 'Read them, and work out whose they are'); satchel(); }) }]);
    if (s.letters === 15) { if (grant({ credits: 520, items: [['compass_pie', 2]] }, 'chandra-dead-letters').ok) { addXp(150, 'Dead Letters'); bump('jobs'); nudge('chandra-anselm', 20, 'done'); note('Four dead letters in Sevenbridge were not dead after all.'); G.api.save(); ui.banner('Dead Letters', '+520 credits', 'mission-completed'); } return talk(who, role, 'Four! I have moved the sign. It said "Dead Letter Office". Now it says "Letter Office", and there is a gap in front where people can use their imagination.'); }
    talk(who, 'Dead letters', `${4 - bits(s.letters)} to go. Think about who would keep a thing like that to themselves.`, [{ t: 'Read the letters again', f: satchel }]);
  }
  const satchel = () => talk('The letter satchel', 'Dead letters', LETTER.map(([t, text], i) => `${state().letters >> i & 1 ? 'Delivered: ' : ''}${t[0].toUpperCase() + t.slice(1)}. ${text}`).join('\n\n'));

  // ---------------------------------------------------------------- The Glasswood
  const POST = ['Three bars cut in the post, lit from behind. "The wood goes dark for a breath, and it goes dark from the top of the hill down." The date on it is every night.', 'Another reading, in the same tidy hand. "Three times. Then a pause. Then it is only trees again. Nothing walks here heavier than a fox."', 'The highest post. "It begins at the great tree. Whoever it is, they fold the cloth when they are finished." After that, in smaller writing: "I have not gone up. I think I would be interrupting."'];
  function wren() {
    const s = state(), w = s.wood, who = 'Wren Alcott', role = sub('Ranger of the Glasswood', 'wren'), opts = letterOpts('wren');
    if (w.step === 0) return talk(who, role, 'Glasswood leaves drink the daylight and pour it out again until about ten. That is just botany. What is not botany is that every evening, at dusk, somebody blinks the whole hill. Three times. The council wants me to call it a fault. A fault in what? It is a wood.', [{ t: 'Offer to follow it up the hill', f: here('wren', () => { if (put(woodAct(state(), 'accept'))) { nudge('chandra-wren', 6, 'asked'); ui.banner('Three Times at Dusk', 'Read the three marker posts'); } }) }, ...opts]);
    if (w.step === 1) return talk(who, 'Three Times at Dusk', `The last ranger left notes on the marker posts. One by the city wall, one halfway up, one near the top. You have read ${bits(w.posts)}.`, opts);
    if (w.step === 2) return talk(who, 'Three Times at Dusk', 'At the great tree? With a cloth? Go and look. I will be here, not looking at my watch.', opts);
    talk(who, role, w.choice === 'tell' ? 'There is a roof over the bench now, and a flask. Some evenings four or five people come up and hold a corner of the cloth. They are very bad at it. It goes on for ages.' : 'You were a long time up there for someone who found nothing. That is all right. I have written "seasonal" in the log. It is a very good word, seasonal.', opts);
  }
  function readPost(i) { const s = state(), w = s.wood; if (w.step === 1 && put(woodAct(s, 'post', i))) { addXp(15, 'Marker post'); ui.toast(state().wood.step === 2 ? 'It begins at the great tree, above you' : `Marker posts read \u00b7 ${bits(state().wood.posts)} of 3`, 'good'); } talk('Marker post', 'The Glasswood', w.step ? POST[i] : 'A stone post with three lit bars cut in it. Somebody has been leaving notes here.'); }
  function tree() {
    const s = state(), w = s.wood; if (w.step !== 2) return talk('The great tree', 'The Glasswood', w.step === 3 ? (w.choice === 'tell' ? 'A small roof, a flask on a hook, and a cloth with a great many hems.' : 'A folded cloth on the bench. You leave it as it is.') : 'The oldest glasswood on the hill, bright enough to read by. There is a bench. There is a very large cloth, folded on the bench.');
    talk('The man on the bench', 'Three Times at Dusk', 'He is eighty, in an old tram driver\u2019s jacket, and he does not get up. "Six years I had the last tram. Her window is on the fourth floor at Lakecrest; she can see this hill and not much else. We used to blink the porch lamp when one of us got home." He pats the cloth. "So. I get home." He looks at your boots. "Are you from the council?"', [
      { t: 'Ask if the ranger may know. He could use some help up here', f: here('glasstree', () => settle_('tell')) }, { t: 'No. Just out for a walk', f: here('glasstree', () => settle_('keep')) }]);
  }
  function settle_(c) {
    if (!grant(c === 'tell' ? { credits: 480 } : { credits: 260, items: [['quiet_salts', 2], ['glass_candy', 1]] }, 'chandra-glasswood').ok || !put(woodAct(state(), 'choose', c))) return; addXp(150, 'Three Times at Dusk'); bump('jobs'); unlock('sevenbridge-goodnight'); nudge('chandra-wren', c === 'tell' ? 18 : 8, 'tree'); note(c === 'tell' ? 'The ranger of the Glasswood knows who blinks the hill, and has taken up a flask.' : 'Found who blinks the Glasswood at dusk, and said nothing.'); G.api.save();
    talk('The man on the bench', 'Three Times at Dusk', c === 'tell' ? '"The ranger? With the counting? I thought they would laugh." He thinks about it. "Tell them to bring something hot."' : '"Lovely evening for it," he says. He stands, shakes out the cloth, and hands you a corner without asking. Three times. Far off and very small, one window goes dark, and light, and dark, and light.'); ui.banner('Three Times at Dusk', c === 'tell' ? '+480 credits' : '+260 credits', 'mission-completed');
  }

  // ---------------------------------------------------------------- The Seven Bridge Walk
  function plaque() {
    const s = state(), n = s.walk.day === today() ? s.walk.n : 0;
    if (walk) return talk('The bridge tablet', 'The Seven Bridge Walk', `${bits(walk.mask)} of 7 crossed.`, [{ t: 'Give up the walk', f: here('plaque', () => endWalk('Walk abandoned')) }]);
    talk('The bridge tablet', 'The Seven Bridge Walk', `Seven small bridges in brass on a brass city. "Cross every bridge. Cross none twice. You may begin on any bank." Underneath, in a different century\u2019s lettering: "You may not begin on ANY bank."${s.walk.best ? ` Your best is ${clock(s.walk.best)}.` : ''}${n >= 2 ? ' You have been paid twice today; after that it is pocket money.' : ''}`, [{ t: 'Begin the walk', f: here('plaque', () => { walk = { mask: 0, t: 0 }; on = null; ui.banner('The Seven Bridge Walk', 'The clock starts on your first bridge'); }) }, { t: 'Look at the map more closely', f: () => talk('The bridge tablet', 'The Seven Bridge Walk', BRIDGES.map(b => `${b.name}: ${BANKS[b.banks[0]]} to ${BANKS[b.banks[1]]}.`).join('\n')) }]);
  }
  function endWalk(why) { walk = null; on = null; if (why) ui.toast(why, 'info'); }
  function stepWalk(dt) {
    if (!walk) return; if (!G.player?.alive || G.zone !== ZONE) return endWalk('The walk is over'); if (G.mode !== 'foot') return endWalk('The walk is done on foot'); if (walk.mask || on) walk.t += dt; if (walk.t > 900) return endWalk('The lamps are lit. The walk is over');
    const p = G.player.pos, q = bridgeAt(p.x - C[0], p.z - C[1]); if (q) { if (!on || on.i !== q[0]) on = { i: q[0], from: Math.sign(q[1]) || 1, a: q[1] }; else on.a = q[1]; return; }
    if (!on) return; const { i, from, a } = on; on = null; if (Math.sign(a) === from || Math.abs(a) < REACH * .6) return; // turned back
    const next = walkCross(walk.mask, i); if (next == null) return endWalk(`${BRIDGES[i].name}, twice. The walk is broken`); walk.mask = next;
    if (next !== WALKED) return ui.toast(`${BRIDGES[i].name} \u00b7 ${bits(next)} of 7 \u00b7 ${clock(walk.t)}`, 'good');
    const s = state(), t = walk.t, n = s.walk.day === today() ? s.walk.n : 0, pay = walkPay(t, n), first = !s.walk.done; endWalk(); grant({ credits: pay.credits + (first ? 300 : 0) }); addXp(first ? 140 : n < 2 ? 45 : 10, 'The Seven Bridge Walk'); if (!n) bump('jobs');
    put({ ...s, walk: { day: today(), n: Math.min(99, n + 1), best: s.walk.best ? Math.min(s.walk.best, t) : t, done: true } }); if (first) note('Crossed all seven bridges once each. It does matter where you begin.'); ui.banner(`Seven Bridge Walk: ${pay.tier}`, `${clock(t)} \u00b7 +${pay.credits + (first ? 300 : 0)} credits`);
  }
  // ---------------------------------------------------------------- the rest of the city
  function prompter() {
    const s = state(), q = sceneFor(today()); if (s.prompt.day === today()) return talk('The prompter\u2019s box', 'The Halcyon Playhouse', 'A stool, a shaded lamp and a script with a great many fingerprints. Tomorrow is another play.');
    talk('The prompter\u2019s box', q.play, [`The house is full. On stage, the lead gets this far, and stops:`, ...q.cue, 'They look down at you with enormous calm. What is the line?'], q.lines.map((t, i) => ({ t, f: here('prompter', () => {
      const n = state(); if (n.prompt.day === today()) return; const right = i === q.right; if (!grant({ credits: right ? 180 : 45 }).ok) return; addXp(right ? 40 : 10, 'The prompter\u2019s box'); if (right) { bump('jobs'); nudge('chandra-cosimo', 6, 'prompt-' + Math.min(4, n.prompt.good)); } put({ ...n, prompt: { day: today(), good: n.prompt.good + (right ? 1 : 0) } });
      talk('Cosimo Hallander', 'The Halcyon Playhouse', right ? 'They took it from you like a glass of water. Nobody in the house knew. That is the whole job, and you will never be thanked for it. Here is some money.' : 'Well! It did not rhyme and it did not scan, and they delivered it as if it were scripture. Two people wept. Take your fee and tell no one.');
    }) })));
  }
  function tram(from) {
    const go = (name, p, sc) => ({ t: `Ride to ${name} (${FARE} cr)`, off: G.credits < FARE, f: () => { if (!standing(from) || walk && (endWalk('The walk is done on foot'), false) || !spend(FARE)) return; if (sc) scene.complete(); G.api.placeAtPoint(p.x, p.y, p.z); ui.banner(name, 'The civic tram'); G.api.save(); } });
    const home = from.z < 900; talk(home ? 'Civic tram stop' : 'Teodor Finch', home ? 'The Sevenbridge line' : sub('Tram conductor', 'teodor'), home ? 'A white post, a bell and a timetable with one city on it.' : 'Votive, Lakecrest, Orchard Rise. We are never late, because we have never printed when we are coming. I had a colleague who drove the last car for thirty years. Takes a lot of evening walks now.', home ? [go('Sevenbridge', at('tram'), true)] : TRAM.map(([n, p]) => go(n, ground(p))));
  }
  function find(k) {
    const [id, title, , text] = FIND[k], i = FINDS.indexOf(k), s = state();
    if (!(s.finds >> i & 1)) {
      // The discovery count, earned Codex/XP and final reward belong to one save.
      const next = { ...s, finds: s.finds | 1 << i }; G.flags.sevenbridge = next;
      if (unlock(id)) { addXp(XP.discovery, 'Sevenbridge discovery'); note('Discovered ' + title); }
      if (next.finds === 15 && grant({ credits: 340, items: [['glass_candy', 3]] }, 'chandra-sevenbridge-finds').ok) { addXp(80, 'Sevenbridge, looked at properly'); ui.banner('Sevenbridge, looked at properly', 'Four discoveries \u00b7 +340 credits'); }
      G.api.save();
    } else if (unlock(id)) G.api.save(); // older partial saves: recover the earned entry on the actual revisit, never pay twice
    talk(title, 'Sevenbridge', text);
  }
  const notices = () => { const s = state(); talk('Station Square notices', 'Sevenbridge', [s.step === 2 ? `RESOLVED BY THE WARD: ${MOTIONS[s.motion].t}.` : 'THE WARD IS TIED. A stranger is sought. Apply at Ward Hall, Stage Island. Cushion provided.', 'HALCYON PLAYHOUSE. A prompter needed nightly. Must be able to whisper loudly.', 'LETTER OFFICE, Kilnside. If you are expecting nothing, please call in.', 'GLASSWOOD. The hill is NOT faulty. Signed, the Ranger.', 'THE WALK: see the brass tablet by the fountain.', `Pinned below, "Four things nobody looks at". You have looked at ${bits(s.finds) || 'none'}.`].join('\n\n')); };

  // Mirabel hears the ward's public decision from the people who sit at her
  // counter. The private letter is her own memory, only after delivery.
  function mirabelTalk() {
    const s = state(), welcome = 'Sit anywhere. If you do not know what you want, that is a perfectly good order and I have a cup for it.';
    const civic = s.step === 2 ? {
      close: 'Since the kilns closed, the canal is clear. I miss the kiln shift at this counter. Some families have moved; their usual cups are still up there on the shelf.',
      hours: 'We used to serve kiln hands at midnight. Now I pour for the playhouse crowd when the fires go out at dusk. Everybody gets a turn at the good seats.',
      keep: 'The filter towers are humming and the kiln hands still come for tea. I wash less dust off the outside tables, though not nearly as little as the makers promised.',
    }[s.motion] : '';
    const letter = s.post && (s.letters >> LETTERS.indexOf('mirabel') & 1) ? 'I keep that letter folded beside the till. Sometimes a thank-you takes years to arrive. Yours did not.' : '';
    talk(WHO.mirabel, sub('The Upstream Tea House', 'mirabel'), [welcome, civic, letter].filter(Boolean).join('\n\n'), [{ t: 'Browse the menu', f: here('mirabel', () => G.api.shop(TEA)) }, ...letterOpts('mirabel')]);
  }

  person('clerk', WHO.ottoline, 'quill', 0x44617f, 0xe9dfca, Math.PI, clerk); person('berit', WHO.berit, 'brannik', 0x7c4a34, 0xe3e6e2, Math.PI, () => lobby('berit')); person('nela', WHO.nela, 'tamsin', 0x2f5f63, 0xdcc081, Math.PI / 2, () => lobby('nela')); person('cosimo', WHO.cosimo, 'cassius', 0x6e2f3c, 0xdcc081, Math.PI, () => lobby('cosimo')); person('hestia', WHO.hestia, 'odessa', 0x6e5673, 0xe9dfca, Math.PI, () => lobby('hestia'));
  person('anselm', WHO.anselm, 'fennimore', 0x55705f, 0xefe6d2, Math.PI, anselm); person('wren', WHO.wren, 'pim', 0x3f7d72, 0x9fe6ff, 0, wren); person('mirabel', WHO.mirabel, 'ilse', 0x3f7d72, 0xe9dfca, 0, mirabelTalk); person('tram', WHO.teodor, 'ossel', 0xc87a50, 0xe9dfca, Math.PI / 2, () => tram(at('tram')));
  handle(at('vote'), 'Sit in the ninth chair', chair); handle(at('letters'), 'Read the letters in your satchel', satchel, () => state().post && state().letters !== 15); handle(at('prompter'), 'Take the prompter\u2019s stool', prompter); handle(at('notice'), 'Read the square\u2019s notices', notices); handle(at('plaque'), 'Read the bridge tablet', plaque);
  handle(at('jun'), 'Browse the Lantern Market', () => G.api.shop(MARKET)); handle(at('tilework'), 'Browse Osk Tileworks', () => G.api.shop(TILES)); handle(at('ferrywoman'), 'Browse Quist Boats', () => G.api.shop(BOATS));
  handle(at('flat'), 'Visit Last Light Flat', p => { const pl = G.places.find(q => q.zone === ZONE && q.id === PLACES[0].id); if (pl) visitRegisteredResidence(FLAT, pl, p); });
  ['post1', 'post2', 'post3'].forEach((k, i) => handle(at(k), 'Read the marker post', () => readPost(i))); handle(at('glasstree'), 'Approach the great tree', tree); for (const [k, f] of Object.entries(FIND)) handle(at(k), f[2], () => find(k)); for (const [n, p] of TRAM) handle(ground(p), 'Take the tram to Sevenbridge', q => tram(q));

  function settle(built) {
    if (built && unlock('sevenbridge')) { addXp(XP.discovery, 'Sevenbridge'); note('Came to Sevenbridge, where the bridges were built by committee.'); }
    for (const d of PLACES) {
      const p = G.places.find(q => q.zone === ZONE && q.id === d.id); if (!p) continue; p.people = []; p.nodes = []; p.links = []; if (!built || !d.folk) continue;
      const nodes = [], near = []; for (let x = p.x - d.ext; x <= p.x + d.ext; x += 12) for (let z = p.z - d.ext; z <= p.z + d.ext; z += 12) { if (d.id !== PLACES[3].id && cityDist(x - C[0], z - C[1]) > 0 || canalAt(x, z) || bankOf(x - C[0], z - C[1]) !== bankOf(p.x - C[0], p.z - C[1])) continue; const y = height(x, z); if (Math.abs(y - p.y) > 6) continue; near.length = 0; scene.provide(x, z, 1.2, near); if (near.some(b => b.y0 < y + 1.7 && b.y1 > y + .1 && x > b.x0 - .9 && x < b.x1 + .9 && z > b.z0 - .9 && z < b.z1 + .9)) continue; nodes.push([x, y, z]); }
      p.nodes = nodes; p.links = linkNodes(nodes, scene.boxes(), 17); p.folk = d.folk; populate(p);
    }
  }
  const goal = () => { const s = state(), w = s.wood; if (s.step === 1) { const next = Object.keys(PROMISES).find(k => !s.promises[k]), won = Object.keys(MOTIONS).some(m => votes(s.promises, m) >= 5); return won ? ['The Borrowed Chair', 'You have five votes. Call one from the ninth chair, or keep bargaining', 'vote'] : ['The Borrowed Chair', next ? `Hear what ${LOBBY[next].name} wants` : 'Ask the clerk how the votes stand', next || 'clerk']; }
    if (w.step === 1) { const i = [0, 1, 2].find(i => !(w.posts >> i & 1)); return ['Three Times at Dusk', 'Read the marker posts up the Glasswood', 'post' + (i + 1)]; } if (w.step === 2) return ['Three Times at Dusk', 'Go to the great tree', 'glasstree'];
    if (s.post && s.letters !== 15) return ['Dead Letters', `Find who the letters are for: ${bits(s.letters)} of 4`, null];
    const who = dueWho(s); if (who && !s.due) return ['A Promise Comes Due', `What you promised ${LOBBY[who].name.split(' ')[0]} has run short`, who]; return null; };
  const near = () => { const p = G.player?.pos; return !!p && Math.hypot(p.x - C[0], p.z - C[1]) < 1000; };
  return {
    scene, provide: (x, z, r, out) => scene.provide(x, z, r, out), get near() { return near(); },
    objective() { if (walk) return { title: 'The Seven Bridge Walk', text: `${bits(walk.mask)} of 7 crossed, none twice \u00b7 ${clock(walk.t)}` }; const q = goal(); return q ? { title: q[0], text: q[1] } : null; },
    marker() { if (walk) return null; const q = goal(); return q?.[2] ? { pos: at(q[2]), label: q[1] } : null; },
    light(env) { dusk = Math.abs((env?.t ?? 0) - .5) < .27; },
    update(dt) {
      const p = G.mode === 'foot' || !G.veh ? G.player?.pos : G.veh.pos; if (p) scene.update(dt, p.x, p.z); if (scene.ready !== settled) { settled = scene.ready; settle(settled); }
      const s = state(); scene.fires(!(s.step === 2 && (s.motion === 'close' || s.motion === 'hours' && dusk))); stepWalk(dt); for (const q of handles) q.h.zone = q.visible() ? ZONE : '';
      for (const g of cast) { g.visible = settled && G.player?.pos.distanceTo(g.position) < 150; if (g.visible) animatePerson(g, {}, dt); }
    },
    dispose() { settle(false); handles.forEach(q => q.h.remove()); for (const g of cast) { if (g.userData.cloth) g.userData.j.hips.children[0].geometry.dispose(); g.removeFromParent(); } scene.dispose(); },
  };
}
