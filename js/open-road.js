// "Water Under Seal": the job that first takes the player off Veyra (docs/LIVING_GALAXY.md). Forty cistern seals
// sit in a Court store while Ashwater, on Kharuun, goes dry. How they get out, where they spend the night and who
// they are handed to each change the next part, and the last choice stays. Optional side work: no story step depends on it.
// State is G.flags.road = { heard, way, got, kept, end }. missions.js hands in its step factories.
import { G, V3 } from './core.js';
import * as F from './factions.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { priceHooks, spend } from './commerce.js';
import { spots } from './factionlife.js';
import { CODEX, unlock, note } from './journal.js';
import { KPOS, SITES } from './khland.js';
import { audio } from './audio.js';
import { createOpenMuster, musterSpent } from './open-muster.js';
import { createZenithIntelligence } from './zenith-intelligence.js';

export const WAYS = ['papers', 'force', 'fee'], ENDS = ['well', 'counter', 'split'], KEPT = ['room', 'grist', 'aboard'];
export const COST = { papers: 250, fee: 500, grist: 80 };
const PAY = 900, COUNTER = 700;
CODEX.road_seals = { id: 'road_seals', cat: 'places', title: 'Water under seal', text: 'Ashwater, on Kharuun, waited two months for forty rubber rings. They were in a Court store the whole time, correctly filed.' };

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), one = (v, list) => (list.includes(v) ? v : null);
// A damaged record reads as a fresh one
export const road = () => { const r = plain(G.flags.road) ? G.flags.road : {}; return { heard: !!r.heard, way: one(r.way, WAYS), got: !!r.got, kept: one(r.kept, KEPT), end: one(r.end, ENDS) }; };
const write = () => (plain(G.flags.road) ? G.flags.road : (G.flags.road = {}));
export const open = () => !!G.joined && G.story >= 2 && !road().end;
const hasRoom = () => Array.isArray(G.flags.homes?.own) && G.flags.homes.own.length > 0;
// How many are waiting above the city: a crate kept in a parked ship is a crate everybody has seen
export const ambush = r => (r.way === 'papers' ? 0 : r.way === 'fee' ? 3 : 4) + (r.kept === 'aboard' ? 2 : 0);

priceHooks.push(m => {
  const end = road().end;
  if (m.id === 'nim') return end === 'well' ? .88 : end === 'split' ? .94 : end === 'counter' ? 1.06 : 1;
  if (m.id === 'ngozi') return end === 'counter' ? .92 : 1;
  return end === 'split' && m.place === 'keelside' ? .92 : 1;
});

const TALK = {
  well: { glass: ['Forty seals went to Ashwater and nobody took a cut. Ngozi is telling people it was her idea.'], halden: ['My cousin writes from Kharuun. She says they turned a tap and everybody stood and watched it.'] },
  counter: { glass: ['Ngozi did well out of Kharuun. Seals, was it? At desert prices. Somebody is washing in that money.'], halden: ['They are selling pipe seals by the piece out at Ashwater. By the piece.'] },
  split: { keelside: ['The Tamarind has water on the lower decks. Ten new seals. Brisk will not say where they fell from.'], glass: ['Forty seals signed for, thirty delivered. Ngozi has decided she cannot count.'] },
};
const GREET = {
  well: 'Hadda Roun wrote. One line. "It holds." From her that is a love letter.',
  counter: 'My favourite kind of pilot. The kind who lets the market set the price.',
  split: 'Thirty of forty. I have entered it as evaporation.',
};

export function createOpenRoad(H) {
  const { step, kill, converse, choose, toast, later, posOf, off, npcMark, makeJob, startJob, uiOpen } = H;
  const mark = (pos, label, zone = 'city') => ({ zone, pos: V3(pos.x, pos.y || 0, pos.z), label });
  const rel = (id, n, key) => { const now = Rel.nudge(id, n, key); if (now) toast(`${id[0].toUpperCase() + id.slice(1)}: ${Rel.STAGE_NAME[now].toLowerCase()}`, now === 'estranged' ? 'bad' : 'good'); };
  const pass = test => ({ text: '', start() {}, tick: test, end() {} });
  // One step whose content is picked when it starts, so the number of steps, which a save counts, never changes
  const fork = make => {
    let c = null; const now = () => (c ||= make());
    return { cp: true, get text() { return now().text; }, get talk() { return now().talk; }, get hot() { return now().hot; }, get fight() { return now().fight; }, failed: null,
      sub: () => now().sub?.() || '', marker: () => now().marker?.(), onTalk: () => now().onTalk?.(),
      start() { this.failed = null; c = make(); c.start(); }, tick(dt) { const ok = now().tick(dt); this.failed = c.failed; return ok; }, end() { c?.end(); } };
  };
  const done = pass(() => true);

  // ---- getting them out
  const pay = (s, n, why) => { if (!spend(n)) { audio.sfx('deny'); toast(`${why} costs ${n} credits.`, 'bad'); return; } audio.sfx('buy'); s.done = true; };
  const papers = () => step('See Moth about a better class of paperwork', { talk: 'moth', marker: () => npcMark('moth'),
    onTalk: s => converse([['Moth', 'Forty rubber rings. People will steal anything. No, I respect it.', 'They need to be somebody else\'s rings.'],
      ['Moth', 'Then they were condemned last week, and sold as floor mats, and a boy of mine wheeled them to the Sump by mistake. That is the story. Stories cost.', 'How much?']],
      () => choose('Moth', 'A story for forty seals', 'A clean set in your pocket would do as well. I would only have to change the name.', [
        { t: `Pay ${COST.papers} credits`, off: G.credits < COST.papers, f: later(() => pay(s, COST.papers, 'The story')) },
        { t: 'Hand over your clean papers', note: `You have ${R.itemCount('clean_papers')}`, off: !R.itemCount('clean_papers'), f: later(() => { if (R.takeItem('clean_papers')) s.done = true; }) },
        ...(Rel.atLeast('moth', 'friend') ? [{ t: 'Ask it as a favour', note: 'Friend', f: later(() => { s.done = true; }) }] : []),
        { t: 'Not yet', f: later() }])) });
  const fee = () => step('Pay the release fee to Inspector Hale', { talk: 'hale', marker: () => npcMark('hale'),
    onTalk: s => converse([['Inspector Hale', 'Item: seals, cistern, forty. Held for a stamp. You are not the consignee.', 'I am the person paying.'],
      ['Inspector Hale', 'That is very nearly the same thing. The release will be posted on the public board, as they all are. I cannot help who reads it.', 'Of course not.']],
      () => choose('Inspector Hale', 'Release of goods', 'Sign here, and here, and do not enjoy it.', [
        { t: `Pay ${COST.fee} credits`, off: G.credits < COST.fee, f: later(() => pay(s, COST.fee, 'The release')) }, { t: 'Not yet', f: later() }])) });
  const force = r => { const at = spots('court', r, 3); return kill('Clear the guard off the Court store', { cp: true, hot: true, zone: 'city', range: 60, at: () => at[0], label: 'Court store',
    spawn: b => { G.api.radio('Store guard', 'Goods are released on Thursdays. It is not Thursday.'); return b.troops('trooper', 'dominion', at); } }); };
  const OUT = { papers, fee, force };

  // ---- the night
  const night = s => choose('Forty seals', 'Where do they spend the night?', 'The tide of traffic over the Spire is wrong until morning. Two crates, no markings, and a lot of people who can count to two.', [
    { t: 'In your own room', note: hasRoom() ? 'Nobody knows they exist' : 'You do not own a room yet. They are for sale in five districts', off: !hasRoom(), f: later(() => settle(s, 'room')) },
    { t: `Under a tarpaulin in Grist's yard (${COST.grist} cr)`, note: 'It looks like everything else there', off: G.credits < COST.grist, f: later(() => { if (spend(COST.grist)) settle(s, 'grist'); }) },
    { t: 'Aboard your ship', note: 'Free, and on a public pad. Expect more company', f: later(() => settle(s, 'aboard')) }]);
  const settle = (s, where) => { write().kept = where; s.done = true; toast({ room: 'The crates go under your bed.', grist: 'Grist throws a tarpaulin over them and forgets on purpose.', aboard: 'The crates stay in the hold. Somebody on the pad is counting.' }[where]); };

  // ---- the way up
  const LANE = V3(500, -900, 700);
  const inspection = () => {
    const s = step('Hold level beside the Court cutter while it reads your papers', { marker: () => mark(s.d?.ship?.alive ? s.d.ship.pos : LANE, 'Court cutter', 'space'),
      tick: (s, b, dt) => {
        if (G.zone !== 'space') { if (s.d.ship) { b.clear(); s.d.ship = null; } s.d.read = 0; return false; }
        const flying = !G.api.onFoot() && !!G.api.vehicle(); if (!flying) return false;
        if (!s.d.ship) { [s.d.ship] = b.ships('lancet', 'civil', 1, LANE, { spread: 5, name: 'Court cutter' }); if (!s.d.ship) return false; s.d.ship.passive = true; G.api.radio('Court cutter', 'Freight, hold beside me. Floor mats, is it. Slowly, please.'); }
        if (!s.d.ship.alive) { s.failed = 'The cutter is gone, and so is the story.'; G.api.addHeat(2); return false; }
        s.d.read = Math.max(0, (s.d.read || 0) + (G.api.playerPos().distanceTo(s.d.ship.pos) < 220 ? dt : -dt * .5));
        if (s.d.read < 5) return false;
        G.api.radio('Court cutter', 'Mats. Forty. Condemned. My condolences to the floor. Carry on.'); return true;
      }, sub: s => `Within 220 m. ${Math.min(100, Math.round((s.d?.read || 0) / 5 * 100))}%` });
    return s;
  };
  const break_ = () => { const r = road(), n = ambush(r), court = r.way === 'force'; return kill(court ? 'Break through the Court patrol' : 'Beat off the crews who read the release board', { cp: true, hot: true, zone: 'space', range: 2600, at: () => LANE, label: court ? 'Court patrol' : 'Scrappers',
    spawn: b => {
      if (court) { for (const e of b.ships('finch', 'kindling', 2, off(LANE, -350, 60, 250), { spread: 90 })) e.keep = 1; G.api.radio('Deke', 'You robbed the Court for plumbing. I am in. Two of us, high and left.'); }
      else G.api.radio('Scrapper', 'Forty seals, one ship. It was on the board, love. Everybody can read.');
      return b.ships(court ? 'lancet' : 'scrapper', court ? 'dominion' : 'pirate', n, off(LANE, 200, 40, -200), { spread: 140, skill: .25 });
    } }); };

  // ---- the other world
  const cross = () => step('Take the seals to Kharuun', { marker: () => (G.zone === 'space' ? mark(KPOS, 'Kharuun: open the chart', 'space') : mark(G.zone === 'kharuun-orbit' ? KPOS : LANE, 'Kharuun', G.zone === 'kharuun-orbit' ? G.zone : 'space')),
    tick: () => G.zone === 'kharuun', sub: () => (G.zone === 'kharuun-orbit' ? 'Fly at the planet to descend' : 'In orbit, open the chart, pick Kharuun and skip') });
  const WELL = V3(SITES.well.x - 5, 0, SITES.well.z + 4);
  const settleSeals = (s, end) => { write().end = end; s.done = true; };
  const deliver = () => step('Carry the seals to the well at Ashwater', { marker: () => mark(WELL, 'Ashwater well', 'kharuun'), sub: () => (G.zone === 'kharuun' ? '' : 'On Kharuun'),
    tick: (s, b) => { if (G.zone !== 'kharuun') { if (s.d.h) { b.clear(); s.d.h = null; } } else if (!s.d.h) s.d.h = b.interact({ zone: 'kharuun', pos: WELL, r: 3.4, label: 'Set down the seals', footOnly: true, f: () => arrive(s) }); return false; } });
  const arrive = s => converse([
    ['Warden Hadda Roun', 'I wrote four letters. I had started on the fifth. It was not going to be polite.', 'Forty seals. I counted.'],
    ['Warden Hadda Roun', { papers: 'It says here these are floor mats.', force: 'There is a scorch on this crate the shape of a man.', fee: 'You paid them. For our own seals. I am going to sit down.' }[road().way] || 'They are here. That is enough.', 'They will hold water. That is all I promised.'],
    ['Warden Hadda Roun', 'Nim will offer you money for them. Good money. I would like to say I could match it.', 'Let me think.']],
    () => choose('Forty seals', 'Ashwater', 'The whole town has found a reason to stand near the well. One soup deck on Veyra has been catching its water in pans since winter.', [
      { t: 'Give all forty to the well', note: 'Ashwater remembers, and sells to you as its own', f: later(() => settleSeals(s, 'well')) },
      { t: 'Thirty here, ten for Keelside', note: 'Less for each, and something for both', f: later(() => settleSeals(s, 'split')) },
      { t: `Sell them across Nim's counter (+${COUNTER} cr)`, note: 'By the piece. Ngozi will be delighted', f: later(() => settleSeals(s, 'counter')) },
      { t: 'Not yet', f: later() }]));

  const FINISH = {
    well() { R.lean(6, 'mercy'); R.stand('traders', 3); rel('tamsin', 6, 'seals'); note('Forty seals went to the well at Ashwater.'); },
    split() { R.lean(3, 'mercy'); R.stand('traders', 1); rel('tamsin', 8, 'seals'); note('Thirty seals for Ashwater, and ten for the soup deck at Keelside.'); },
    counter() { R.lean(-5, 'cruelty'); R.stand('traders', 6); rel('tamsin', -6, 'seals'); G.credits += COUNTER; note('Sold forty seals across a counter in a town with no water.'); },
  };

  const jobs = {
    road_seals(r) {
      const spot = {}, where = () => (road().way === 'papers' ? 'sump' : 'court'), at = () => (spot[where()] ||= spots(where(), () => .37, 1)[0]);
      return { title: 'Water Under Seal', reward: PAY, xp: 260, roams: true, desc: 'Forty cistern seals for Ashwater, on Kharuun. They have been in a Court store for two months, waiting for a stamp.',
        steps: () => [
          fork(() => { const q = road(); return q.got ? done : (OUT[q.way] || fee)(r); }),
          fork(() => (road().got ? done : step('Collect the two crates of seals', { marker: () => mark(at(), 'Seal crates'),
            start: (s, b) => { const h = b.interact({ zone: 'city', pos: at(), r: 3, label: 'Lift the seal crates', footOnly: true, f: () => { h.remove(); audio.sfx('pickup'); write().got = 1; s.done = true; } }); } }))),
          fork(() => (road().kept ? done : step('Decide where the seals spend the night', { tick: (s, b, dt) => { if (!uiOpen() && !(G.heat > 0) && (s.d.w = (s.d.w || 0) + dt) > 1.2) { s.d.w = -6; night(s); } return false; }, sub: () => (G.heat > 0 ? 'Lose the patrols first' : '') }))),
          fork(() => (ambush(road()) ? break_() : inspection())),
          fork(cross),
          fork(deliver),
        ],
        win: () => { const end = road().end; FINISH[end]?.(); unlock('road_seals'); G.api.radio('Ngozi', { well: 'All forty. And you gave them away. I will tell people it was my idea.', split: 'Thirty? I had forty. No, do not tell me. I have a friend in Keelside too.', counter: 'By the piece! Oh, we are going to get along.' }[end] || 'Delivered. Good.'); G.api.save(); } };
    },
  };

  function offer() {
    const r = road(), go = way => later(() => { const w = write(); if (way) w.way = way; startJob(makeJob('road_seals')); });
    if (r.way) return choose('Ngozi', 'Water under seal', 'Ashwater still has a dry cistern, and you still have a plan. I liked the plan.', [{ t: 'Carry on with it', f: go() }, ...(r.got ? [] : [{ t: 'Think of another way', f: later(() => { delete write().way; offer(); }) }]), { t: 'Not now', f: later() }]);
    converse([
      ['Ngozi', 'You have a ship that leaves the air. Have you ever pointed it at anything further than the Cinder Dock?', 'Where did you have in mind?'],
      ['Ngozi', 'Kharuun. Dust, and one town with a well in it. I sold them forty cistern seals. The Court has had them in a store for two months, waiting for a stamp that nobody makes any more.', 'And the town?'],
      ['Ngozi', 'Is drinking what is left. I am a trader, I do not do causes. But I do hate a late delivery. There are three ways to get a crate out of a Court store.', 'Go on.']],
      () => choose('Ngozi', 'Three ways out of a store', 'Pick one you can live with. It will follow you up.', [
        { t: 'New papers, from Moth', note: `${COST.papers} cr or a clean set. No shooting, one inspection`, f: go('papers') },
        { t: 'Take them', note: 'Fight at Sovereign Court, then a patrol in orbit. Deke will come', f: go('force') },
        { t: 'Pay the release fee', note: `${COST.fee} cr. Legal, and posted where thieves can read it`, f: go('fee') },
        { t: 'Not now', f: later() }]));
  }

  // the arc goes on from here: "The Muster" and "The Writ" (js/open-muster.js)
  const muster = createOpenMuster(H), intelligence=createZenithIntelligence(H);
  let tick = 0, calm = 0;
  return {
    // Read-only, for the journal: Ngozi's chapter while it is open or being worked, and once it has ended
    offers: () => [...(open() && !G.prologueActive ? [{ kind: 'road_seals', title: 'Water Under Seal', who: 'ngozi', hint: 'Forty cistern seals for Ashwater, on Kharuun' }] : []), ...intelligence.offers()],
    finished: () => [...(road().end ? [{ kind: 'road_seals', title: 'Water Under Seal' }] : []), ...intelligence.finished()],
    jobs: { ...jobs, ...muster.jobs, ...intelligence.jobs }, spent:kind=>musterSpent(kind)||intelligence.spent(kind), deeds: { road_seals: [0], ...muster.deeds, ...intelligence.deeds },
    services: (id, busy) => [...(id === 'ngozi' && open() ? [{ t: road().way ? 'The seals for Ashwater' : 'Ask about work off-world', note: 'Water Under Seal', off: busy, f: later(offer) }] : []), ...muster.services(id, busy), ...intelligence.services(id,busy)],
    greet: id => muster.greet(id) ?? (id === 'ngozi' ? GREET[road().end] : undefined),
    talk: place => [...(TALK[road().end]?.[place] || []), ...muster.talk(place)],
    update(dt, quiet) {
      muster.update(dt, quiet);
      if (quiet || G.zone !== 'city' || !open() || road().heard) { calm = 0; return; }
      if ((tick += dt) < 1) return; calm += tick; tick = 0;
      if (calm < 25) return;
      write().heard = 1; G.api.radio('Ngozi', 'Pilot. Glass Market, when you have a minute. I have a delivery that is two months late and a very long way down the road.'); G.api.save();
    },
  };
}
