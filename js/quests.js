// Five side quests: a heist, a rescue, an investigation, an escort and a rivalry, each with one choice that lasts.
// Built from the step helpers missions.js passes in, like siltlife.js; it reaches the engine only through G.api.
// The outcome of each is one string in G.flags.quests, which saves keep whole.
import { G, V3 } from './core.js';
import { audio } from './audio.js';

// name, title, home, story-stage chat: newcomer, joined, deep in, after the win. These three have no body: they are voices.
const NPC = {
  rilla: ['Rilla Vantry', 'Courier, self-described best', 'glass', 'Oh, were you wanting that job? Sorry. It has been delivered.', 'Amber pilot. Does the colour make you slower, or is that natural?', 'Everyone is shooting at everyone. My rates have never been better.', 'Peace is terrible for couriers. People walk places.'],
  anse: ['Teodor Anse', 'Clinic orderly', 'canopy', 'The dispensary is closed. It is closed even when it is open.', 'I don\'t ask who got hurt, or how. I count what\'s left.', 'We are short of everything except patients.', 'First quiet week in years. I counted the shelves twice for pleasure.'],
  prale: ['Assessor Prale', 'Dominion assessor', 'court', 'Everything you own is a number. I merely find out which.', 'Kindling property is Dominion property with a delay.', 'My ledgers are the only honest thing in this city. That is why they are locked.', 'I have been reassigned. To what, nobody has assessed.'],
};
const DEEDS = { quest_heist: [0], quest_rescue: [3, ['traders', 2]], quest_investigation: [0], quest_escort: [0], quest_rivalry: [0] }; // the choices judge themselves
const TRADERS = ['ngozi', 'trader', 'moth', 'vessa', 'lusk', 'cobb'];

// what each choice does, applied only when the job is won: calm (+) or fury (-), standing, prices [trader, good, multiplier], extra pay
const ENDS = {
  heist: {
    burned: { sway: 8, stands: [['kindling', 5], ['traders', 5]], prices: TRADERS.map(t => [t, '*', .9]) },
    sold: { sway: -8, stands: [['syndicate', 8], ['traders', -6]], prices: TRADERS.map(t => [t, '*', 1.15]), bonus: 1 },
  },
  rescue: {
    den: { stands: [['syndicate', -4], ['traders', 4], ['kindling', 3]], prices: [['lusk', '*', 1.2]] },
    seed: { stands: [['syndicate', 5], ['traders', -3]], prices: [['moth', 'saltroot', 1.25], ['vessa', 'saltroot', 1.25]] },
  },
  investigation: {
    exposed: { sway: 2, stands: [['traders', 6]], prices: [['ngozi', 'medgel', .8]] },
    covered: { sway: -4, stands: [['syndicate', 4], ['traders', -3]], prices: [['ngozi', 'medgel', 1.15]], bonus: .6 },
  },
  escort: {
    market: { sway: -2, stands: [['traders', 7]], prices: [['ngozi', 'saltroot', .85], ['cobb', 'saltroot', .85]], bonus: .5 },
    hungry: { sway: 8, stands: [['kindling', 6], ['traders', 2]], prices: [['moth', 'saltroot', .8], ['vessa', 'saltroot', .8]] },
  },
  rivalry: {
    humbled: { sway: -6, stands: [['syndicate', 4], ['traders', -3]], prices: [['trader', 'coolant', 1.15]], bonus: .3 },
    partner: { sway: 3, stands: [['traders', 5]], prices: [['cobb', 'lumen', .85]] },
    spared: { sway: 8, stands: [['kindling', 4], ['traders', 2]], prices: [['cobb', 'coolant', .9]] },
  },
};
// the giver, once it is over: [button, line, reply] by outcome
const AFTER = {
  heist: ['lusk', 'Corvina Lusk', {
    burned: ['About those ledgers', 'You burned a fortune in my own stove. I was warm for a whole minute. I resent it.', 'You looked cosy.'],
    sold: ['How are the ledgers?', 'Earning. Half the city owes me now and the other half is queueing. Prices reflect my joy.', 'So I noticed.'] }],
  rescue: ['ferrin', 'Dob Ferrin', {
    den: ['How is the crew?', 'Dry. Hetty sends a pie. Lusk sends the bill for her cellar, to me, in red.', 'Keep the pie coming.'],
    seed: ['How is the crew?', 'Dry. The seed racks are not. Saltroot will be dear and Pardew says he is sorry about it.', 'He is worth a few roots.'] }],
  investigation: ['marsh', 'Marsh', {
    exposed: ['How is the medgel?', 'Full strength. Ngozi checks every seal now and charges less to prove she is not the one.', 'Good.'],
    covered: ['How is the medgel?', 'Still thin. Still dear. I plant more aloe and do not ask you anything.', 'Wise.'] }],
  escort: ['ngozi', 'Ngozi', {
    market: ['How did the grain sell?', 'Briskly. Bread came down and my margin survived. A rare double.', 'Save me a loaf.'],
    hungry: ['About that grain', 'Gave it away. Gave! The Sump is fed and saltroot is cheap down there. I need to sit down.', 'You are sitting down.'] }],
  rivalry: ['jinx', 'Jinx', {
    humbled: ['Heard from Vantry?', 'She dropped her coolant run and took up sulking. She is very good at it. Professionally.', 'She will recover.'],
    partner: ['Heard from Vantry?', 'You two share a ledger now. She says you owe her lunch. I have it in writing.', 'I always pay lunch.'],
    spared: ['Heard from Vantry?', 'She told me you could have gloated and did not. She sounded ill about it.', 'Give her my regards.'] }],
};
const OFFER = {
  quest_heist: ['lusk', 'Anything of the assessor\'s you fancy?', 'His ledgers. Everything he\'s seized, and everyone who owes him. Bring them back and we\'ll talk.'],
  quest_rescue: ['ferrin', 'You look worried. More than usual.', 'My crew are behind the bulkheads, and the water\'s coming in. Hurry. Politely, but hurry.'],
  quest_investigation: ['marsh', 'Something wrong with the clinic?', 'Someone\'s watering down the medgel. I can smell it. Find out who, and be sure.'],
  quest_escort: ['ngozi', 'Why the long face?', 'One barge of grain, a hungry week, and scrappers on the road to Halden. See it home.'],
  quest_rivalry: ['jinx', 'Who keeps taking your best runs?', 'Rilla Vantry. Fast, rude, insured. Somebody should settle it, and I\'m only a marshal.'],
};
// Vantry's voice turns up on later work, in a tone set by how it ended
const RIVAL = {
  humbled: 'Vantry here. Just listening in. Carry on, champion. Mind your paintwork.',
  partner: 'Partner. If there is lunch on this run, half of it is legally mine.',
  spared: 'Vantry. Heard you were working. I\'m not helping. I\'m just nearby, in case.',
};

export function createQuests(H) {
  const { step, worth, posOf, off, npcMark, flying, gone, clock, converse, choose, sway, stands, lasting, land } = H;
  const vec = a => V3(a[0], a[1], a[2]);
  const spotOf = k => { const s = G.api.place('deeps')?.spots?.[k]; return s ? V3(s.x, s.y, s.z) : posOf('deeps'); };
  const npcOf = id => { const p = G.api.npcPos(id); return p ? V3(p.x, p.y, p.z) : npcMark(id).pos; };
  const mark = (pos, label) => ({ zone: 'city', pos, label });
  const linked = pid => { const pl = G.api.place(pid); return pl ? { pl, N: pl.nodes.filter((n, i) => pl.links[i]?.length) } : { N: [] }; };
  // the walk node nearest an offset from the middle of a place: raw points can land inside walls
  const node = (pid, dx, dz) => {
    const { pl, N } = linked(pid); if (!N.length) return posOf(pid);
    const x = pl.pos.x + dx, z = pl.pos.z + dz;
    return vec(N.reduce((a, n) => (Math.hypot(n[0] - x, n[2] - z) < Math.hypot(a[0] - x, a[2] - z) ? n : a)));
  };
  // n walk nodes close to someone but spread out, so their prompts do not fight
  const around = (pid, from, n, avoid = [], gap = 8) => {
    const out = [], taken = [from, ...avoid], d = (p, q) => Math.hypot(p[0] - q.x, p[2] - q.z);
    for (const a of linked(pid).N.filter(a => Math.abs(a[1] - from.y) < 3).sort((a, b) => d(a, from) - d(b, from))) {
      if (taken.every(q => d(a, q) >= gap)) { const v = vec(a); out.push(v); taken.push(v); if (out.length >= n) break; }
    }
    while (out.length < n) out.push(off(from, out.length * 4 + 4, 0, 0));
    return out;
  };

  let picked = null; // the choice made in the running job
  // one handle; it stays until use() calls ok, so a dialogue closed early can be opened again
  const reach = (text, at, label, tag, use, o = {}) => step(text, {
    ...o, marker: () => mark(at(), tag),
    start: (s, b) => { const h = b.interact({ zone: 'city', pos: at(), label, r: 3.4, f: () => use(() => { if (s.done) return; h.remove(); audio.sfx('pickup'); s.done = true; }, s) }); o.start?.(s, b); },
  });
  // several handles in any order: items are { at(), label, use(ok) }
  const visit = (text, tag, items, o = {}) => {
    const s = step(text, {
      ...o,
      start: (s, b) => {
        o.start?.(s, b); if (s.done) return;
        s.d.h = items.map(it => {
          const h = b.interact({ zone: 'city', pos: it.at(), label: it.label, r: 3.4, f: () => it.use(() => { if (h.took) return; h.took = 1; h.remove(); audio.sfx('pickup'); if (++s.hits >= items.length) s.done = true; }, s) });
          return h;
        });
      },
      sub: s => (o.sub ? o.sub(s) : `${s.hits} of ${items.length}`),
    });
    s.marker = () => mark(items[Math.max(0, s.d?.h?.findIndex(h => !h.took) ?? 0)].at(), tag);
    return s;
  };
  // the deciding dialogue; 'Not yet' leaves the handle where it was
  const decide = (who, head, body, opts) => ok => choose(who, head, body, [...opts.map(([key, t, note, pages]) => ({ t, note, f: () => { picked = key; ok(); converse(pages); } })), { t: 'Not yet', f: () => { } }]);
  const board = text => step(text, {
    marker: () => ({ zone: G.zone, pos: V3().copy(G.vehicles.find(v => v.owned && v.zone === G.zone)?.pos || G.api.playerPos()), label: 'Your ship' }),
    tick: () => flying(), sub: () => 'Walk to your ship and climb in',
  });
  const setDown = (text, id, label) => step(text, { marker: () => mark(posOf(id), label), tick: () => G.api.dockedAt() === id, sub: () => `Land on a pad at ${label}` });

  // shared shape of a quest: state reset on start, the choice settled on the win
  function quest(name, base, dist, title, desc, build) {
    const j = { title, desc, reward: worth(base, dist) };
    j.steps = () => {
      picked = null;
      const list = build(), first = list[0], begin = first.start, past = G.flags.quests?.rivalry;
      if (past && name !== 'rivalry') first.start = () => { begin(); G.api.radio('Vantry', RIVAL[past]); };
      return list;
    };
    j.bonus = () => Math.round(j.reward * (ENDS[name][picked]?.bonus || 0));
    j.win = () => {
      const e = ENDS[name][picked]; if (!e) return;
      (G.flags.quests ||= {})[name] = picked;
      if (e.sway) sway(e.sway); stands(e.stands);
      for (const [who, good, mul] of e.prices) lasting(`${name}_${who}`, who, good, mul);
    };
    return j;
  }

  const JOBS = {
    // Heist: get past (or through) the assessor's guards, lift the ledgers, burn them or sell them
    quest_heist: () => quest('heist', 380, 1600, 'The assessor\'s ledgers', 'Assessor Prale keeps every seizure and every debt in a strongroom off the pump gallery. Lusk would like a read.', () => {
      let loud = false;
      const cords = visit('Pull the lamp cords while the guards argue', 'Lamp cords', [
        { at: () => node('deeps', -27, -4), label: 'Pull the gallery lamp cord', use: ok => ok() },
        { at: () => node('deeps', -34, -11), label: 'Pull the back lamp cord', use: ok => ok() },
      ], { start: s => { if (loud) s.done = true; }, sub: s => `${s.hits} of 2 lamps out. Nobody sees you in the dark` });
      const guards = step('Deal with the strongroom guards', {
        hot: true, marker: () => mark(node('deeps', -34, -4), 'Guards'),
        start: (s, b) => {
          if (!loud) { s.done = true; return; }
          G.api.radio('Assessor Prale', 'Intruder. I have assessed you at very little.');
          s.d.foes = b.troops(['baton', 'trooper', 'trooper'], 'dominion', [node('deeps', -34, 6), node('deeps', -41, -4), node('deeps', -34, -11)]);
        },
        // guards taken away unbeaten (leaving the city clears it) are back on return; that is not beating them
        tick: (s, b) => {
          if (s.d.foes?.some(e => e.removed)) { b.clear(); s.d.foes = G.zone === 'city' ? b.troops(['baton', 'trooper', 'trooper'], 'dominion', [node('deeps', -34, 6), node('deeps', -41, -4), node('deeps', -34, -11)]) : s.d.foes; return false; }
          return !!s.d.foes && gone(s.d.foes);
        },
        sub: s => (s.d.foes ? `Shoot the guards: ${s.d.foes.filter(e => e.alive).length} left` : ''),
      });
      return [land(),
        reach('Find a way past the guards on the pump gallery', () => node('deeps', -20, -4), 'Peer into the gallery', 'Gallery door', ok => choose('Gallery door', 'Three Dominion guards, one fuse board', 'Two lamp cords run the whole gallery. Or you have a gun and an optimistic nature.', [
          { t: 'Cut the lamps', note: 'Quiet', f: () => { loud = false; ok(); } },
          { t: 'Walk in shooting', note: 'Loud', f: () => { loud = true; ok(); } },
          { t: 'Not yet', f: () => { } }])),
        cords, guards,
        reach('Lift the ledgers out of the strongroom', () => node('deeps', -34, 6), 'Open the strongroom', 'Strongroom', ok => { ok(); G.api.radio('Lusk', 'Is that them? Bring them to the counter. Do not read ahead.'); }),
        reach('Take the ledgers to Lusk\'s counter, by the stove', () => spotOf('counter'), 'Set down the ledgers', 'The counter', decide('Corvina Lusk', 'Seized goods, and who owes what', 'My stove is lit. My purse is open. These are not the same offer.', [
          ['burned', 'Burn them in the stove', 'Calm. Prices ease everywhere', [['Corvina Lusk', 'All those debts. All that lovely paper. You animal.', 'Warm, though.'], ['Dob Ferrin', 'Half the city just stopped owing money. They will not know whom to thank.', 'Good.']]],
          ['sold', 'Sell them to Lusk', 'Fury. She profits, prices rise', [['Corvina Lusk', 'Splendid. I shall be gentle with these people. Gentle, and regular.', 'Pay up.']]],
        ]))];
    }),
    // Rescue: two of the pump crew, one cock that must be given up, and a clock
    quest_rescue: () => quest('rescue', 340, 1500, 'Below the waterline', 'Two of Ferrin\'s pump crew are behind jammed bulkheads and the water is rising. One cock will drain it. Something else will not survive that.', () => {
      let first = '';
      const out = (who, line) => ok => { first ||= who; ok(); G.api.radio(who, line); };
      const haul = visit('Haul both bulkheads open before the water tops them', 'Bulkhead', [
        { at: () => node('deeps', -41, -4), label: 'Haul open the gallery bulkhead', use: out('Hetty', 'Out. I have my boots, my life and Pardew\'s sandwich.') },
        { at: () => node('deeps', 0, -24), label: 'Haul open the north bulkhead', use: out('Pardew', 'Out. I was not worried. I wrote several wills for practice.') },
      ], { hot: true, start: s => { first = ''; G.api.radio('Ferrin', 'Cock is open. That buys two minutes and a bit. Both doors, any order.'); }, sub: s => `${s.hits} of 2 open. Water in ${clock(Math.max(0, 130 - s.t))}` });
      const tick = haul.tick;
      haul.tick = dt => { const ok = tick(dt); if (!ok && haul.t > 130) haul.failed = 'The water got there first. Ferrin pumps them out, barely. Try again.'; return ok; };
      return [land(),
        reach('Rap on the pipe and find out who is down there', () => node('deeps', -20, -4), 'Rap on the pipe', 'Speaking pipe', ok => { ok(); converse([
          ['Hetty', 'Gallery side. Water at my knees. Pardew is at the north end being brave at me.', 'Hold on.'],
          ['Pardew', 'One cock drains us. It has to drain somewhere. Pick something you do not love.', 'I will look.']]); }),
        reach('Choose where the flood goes, at the chalk board', () => spotOf('cock2'), 'Read the chalk board', 'Chalk board', decide('Dob Ferrin', 'Two ways to drain it', 'West floods Lusk\'s cellar: her stock, her temper. East floods the seed racks: next season\'s saltroot.', [
          ['den', 'Open the west cock', 'Lusk\'s cellar. Her prices rise', [['Dob Ferrin', 'That is her cellar. I will be hiding when she finds out.', 'Hide after.']]],
          ['seed', 'Open the east cock', 'Seed racks. Saltroot gets dear', [['Dob Ferrin', 'That is next year\'s greens. Right. People first, salad later.', 'Agreed.']]],
        ])),
        haul,
        reach('Tell Ferrin they are both out', () => npcOf('ferrin'), 'Report to Ferrin', 'Ferrin', ok => { ok(); converse([['Dob Ferrin', `Both of them. ${first || 'Hetty'} says you came to them first and will not let it drop.`, 'It was on the way.']]); })];
    }),
    // Investigation: three statements, one crate, one accusation
    quest_investigation: () => quest('investigation', 320, 1400, 'Thin medicine', 'The clinic\'s medgel has been watered down. Three people handle it. One of them is lying about the seals.', () => {
      const [tamber, anse, crate] = around('canopy', npcOf('marsh'), 3, [npcOf('ngozi')]);
      const say = (who, a, b) => ok => { ok(); converse([[who, a, 'Go on.'], [who, b, 'Noted.']]); };
      const notes = 'Ngozi: sells it sealed. Tamber: seals whole, white wax. Anse: often broken on arrival, never opens early.';
      return [
        visit('Question the three who handle the medgel', 'Witness', [
          { at: () => npcOf('ngozi'), label: 'Question Ngozi', use: say('Ngozi', 'I sell it as it comes. Tamber carries it, Anse signs for it and locks it in the cold store.', 'Water it? I sell water. It has a much better margin labelled as water.') },
          { at: () => tamber, label: 'Question Bo Tamber at the crate lift', use: say('Bo Tamber', 'Six crates at dawn, seals whole. White wax, all six. I count because I get fined.', 'Never seen inside the cold store. No key. No coat either, and it is freezing.') },
          { at: () => anse, label: 'Question Anse at the dispensary hatch', use: say('Teodor Anse', 'Tamber drops them. Half the seals arrive broken. I sign anyway, I am soft.', 'And I never open a crate until a patient needs it. Never. Ask anyone.') },
        ]),
        reach('Look at a crate still waiting in the cold store', () => crate, 'Examine the sealed crate', 'Cold store', ok => { ok(); converse([
          ['Carnivorous', 'Nobody has asked for this crate yet. The white seal is there, cut through, under a fresh green one.', 'Hm.'],
          ['Marsh', 'Green is the clinic\'s wax. It never leaves the dispensary.', 'So somebody opened it early.']]); }),
        reach('Tell Marsh who did it', () => npcOf('marsh'), 'Name the culprit', 'Marsh', (ok, s) => {
          const wrong = who => ({ t: `It was ${who}`, f: () => { s.failed = `It was not ${who}. ${who} is now not speaking to you. Think again and ask Marsh.`; } });
          choose('Marsh', 'Who watered it?', notes, [wrong('Ngozi'), wrong('Bo Tamber'), { t: 'It was Anse', f: () => { ok(); converse([['Teodor Anse', 'Half strength for twice the patients. And some I sold. My sister owes Prale.', 'Both?'], ['Marsh', 'Both. Now what do we do with him?', 'Let me think.']]); } }, { t: 'Not yet', f: () => { } }]);
        }),
        reach('Decide what happens to Anse', () => anse, 'Decide Anse\'s fate', 'Dispensary', decide('Teodor Anse', 'He has stopped lying, mostly', 'Tell the ward and he loses his post. Keep quiet and he keeps it, and pays you to.', [
          ['exposed', 'Tell the whole ward', 'Medgel gets cheaper', [['Teodor Anse', 'Yes. All right. I will hand Marsh the key.', 'Today.']]],
          ['covered', 'Cover it up, for a fee', 'Fury. Medgel stays dear', [['Teodor Anse', 'Here. It was for the next instalment. Do not tell me you needed it for lunch.', 'I needed it for lunch.']]],
        ]))];
    }),
    // Escort: a slow barge, two small waves of scrappers, and then who gets the grain
    quest_escort: () => quest('escort', 440, 2600, 'The grain run', 'A grain barge must cross from the Canopy to Halden in a hungry week. Scrappers have noticed. So has everyone\'s stomach.', () => {
      const run = step('Keep the grain barge alive to Halden', {
        hot: true,
        marker: s => { const e = s.d.foes?.find(e => e.alive); return { zone: 'city', pos: e?.pos || s.d.barge?.pos || off(posOf('canopy'), 0, 380, 0), label: e ? 'Scrappers' : 'Grain barge' }; },
        tick: (s, b) => {
          const wave = () => { const at = s.d.barge.pos, side = s.d.waves++ ? -1 : 1; const l = b.ships('scrapper', 'pirate', 2, off(at, 420 * side, 60, -380), { target: s.d.barge, skill: .1, spread: 60 }); s.d.foes.push(...l); G.api.radio('Ngozi', side > 0 ? 'Scrappers. Two of them. That is my supper they are looking at.' : 'Two more. Do they not eat breakfast first?'); };
          if (!s.d.barge) {
            if (!flying() || G.zone !== 'city') return false;
            const a = posOf('canopy'), z = posOf('halden'), from = V3((a.x + z.x) / 2, 640, (a.z + z.z) / 2), to = V3(z.x, 640, z.z);
            // a kindling hull, because scrappers leave civil ships alone
            s.d.barge = b.ships('barge', 'kindling', 1, from, { spread: 0, dest: to, passive: true, name: 'Grain barge' })[0]; s.d.barge.hull = s.d.barge.hullMax = 2200; s.d.foes = []; s.d.waves = 0; s.d.t = s.t;
            G.api.radio('Barge', 'Grain barge, heading for Halden at a dignified crawl. Do stay close.');
            return false;
          }
          const barge = s.d.barge, t = s.t - s.d.t;
          if (!barge.alive) { s.failed = 'The barge went down, and supper with it.'; return false; }
          if ((!s.d.waves && t > 14) || (s.d.waves === 1 && (barge.arrived || (t > 34 && gone(s.d.foes))))) wave();
          return !!barge.arrived && s.d.waves > 1 && gone(s.d.foes);
        },
        sub: s => { if (!s.d.barge) return 'Take off and join the barge on the lane from the Canopy'; const n = s.d.foes.filter(e => e.alive).length; return `${n ? `Shoot down ${n} scrapper${n > 1 ? 's' : ''}` : 'Stay with the barge'}. Barge hull ${Math.ceil(s.d.barge.hull / s.d.barge.hullMax * 100)}%`; },
      });
      const dock = around('halden', npcOf('brannik'), 1)[0];
      return [board('Get to your ship: the barge is loaded'), run, setDown('Set down at Halden to meet the unloaders', 'halden', 'Halden Terrace'),
        reach('Tell the unloaders where the grain goes', () => dock, 'Instruct the unloaders', 'Unloading dock', decide('Unloading foreman', 'Forty tonnes and two queues', 'Ngozi\'s market pays and keeps the stalls stocked. The soup line at the Sump pays in thanks.', [
          ['market', 'Send it to the market', 'Paid. Cheaper at the stalls', [['Ngozi', 'Sensible. A share for you, and bread that costs what bread should.', 'Lovely.']]],
          ['hungry', 'Send it to the soup line', 'Calm. No extra pay', [['Ngozi', 'Free. You said free, out loud, near my grain.', 'Have some soup.']]],
        ]))];
    }),
    // Rivalry: tag her in the air, make her yield, then decide what winning is for
    quest_rivalry: () => quest('rivalry', 420, 1800, 'Beaten to it', 'Rilla Vantry keeps taking your runs. Catch her, outfly her, and then decide what kind of winner you are.', () => {
      const centre = () => off(posOf('glass'), 0, 580, 0);
      const chase = step('Catch Vantry and stay on her tail', {
        hot: true, marker: s => ({ zone: 'city', pos: s.d.her?.pos || centre(), label: 'Vantry' }),
        tick: (s, b, dt) => {
          const c = centre();
          if (G.zone !== 'city') return false;
          if (!s.d.her || s.d.her.removed) {
            if (!flying()) return false;
            s.d.her = b.ships('stiletto', 'civil', 1, off(c, 420, 0, 0), { spread: 0, passive: true, name: 'Rilla Vantry' })[0]; s.d.near = 0;
            s.d.her.hull = s.d.her.hullMax = 5000; // this half is a race, so a stray shot must not end it
            G.api.radio('Vantry', 'You again. Catch me if your lunch allows.');
          }
          // a mark a short way ahead on the circle keeps her at a pace a new pilot can match
          const e = s.d.her, a = Math.atan2(e.pos.z - c.z, e.pos.x - c.x) + .7;
          e.dest = V3(c.x + Math.cos(a) * 500, c.y, c.z + Math.sin(a) * 500); e.arrived = false;
          if (G.api.playerPos().distanceTo(e.pos) < 220) s.d.near += dt;
          return s.d.near >= 8;
        },
        sub: s => (s.d.her ? `Stay within 220 m of her: ${Math.floor(s.d.near || 0)} of 8 s` : 'Take off; she is circling above the Glass Market'),
      });
      const duel = step('Vantry wants it settled. Shoot until she yields', {
        hot: true, marker: s => ({ zone: 'city', pos: s.d.her?.pos || centre(), label: 'Vantry' }),
        tick: (s, b) => {
          if (G.zone !== 'city') return false;
          if (!s.d.her || s.d.her.removed) {
            if (!flying()) return false;
            const e = s.d.her = b.ships('stiletto', 'pirate', 1, off(centre(), -350, 40, 200), { spread: 40, skill: .1, name: 'Rilla Vantry' })[0];
            e.hull = e.hullMax = 260; e.shield = e.shieldMax = 40;
            G.api.radio('Vantry', 'A tag is not a win. Guns. First to cry.');
            return false;
          }
          const e = s.d.her; if (e.alive && e.hull > e.hullMax * .5) return false;
          G.api.radio('Vantry', 'Enough! Enough. I yield. Meet me at the Glass Market and do not be smug.'); return true;
        },
        sub: s => (s.d.her ? `Shoot her down to half: hull ${Math.ceil(Math.max(0, s.d.her.hull) / s.d.her.hullMax * 100)}%` : 'Take off to face her'),
      });
      const meet = around('glass', npcOf('ngozi'), 1)[0]; // not Jinx: Jinx stands a district away, at the Canopy
      return [board('Get to your ship: Vantry is already up'), chase, duel, setDown('Set down at the Glass Market', 'glass', 'Glass Market'),
        reach('Meet Vantry and settle it', () => meet, 'Face Vantry', 'Vantry', decide('Rilla Vantry', 'Smoke in her hair, chin up', 'Go on. You won. Say whatever winners say.', [
          ['humbled', 'Tell the whole market she lost', 'Fury. She quits a run', [['Rilla Vantry', 'Lovely. Everyone heard. Enjoy it, I shall be remembering it for both of us.', 'I will.']]],
          ['partner', 'Offer to split the runs', 'Lumen gets cheaper', [['Rilla Vantry', 'Partners? Sixty, forty. Fine, fifty. You drive a hard lunch.', 'Deal.']]],
          ['spared', 'Say nothing and let her go', 'Calm', [['Rilla Vantry', 'No speech? That is the cruellest thing you could do. Thank you.', 'Fly safe.']]],
        ]))];
    }),
  };

  function services(id, work) {
    const out = [];
    for (const [kind, [who, t, line]] of Object.entries(OFFER)) {
      if (who !== id) continue;
      const name = kind.slice(6), done = G.flags.quests?.[name];
      if (!done) { out.push(work(t, kind, line)); continue; }
      const [, speaker, by] = AFTER[name], [label, said, reply] = by[done] || Object.values(by)[0];
      out.push({ t: label, f: () => converse([[speaker, said, reply]]) });
    }
    return out;
  }
  // Read live (not copied at boot): she heckles these kinds of work once the rivalry is over
  const heckle = () => { const c = G.flags.quests?.rivalry; return c ? ['Vantry', RIVAL[c]] : undefined; };
  const hail = { get courier() { return heckle(); }, get fare() { return heckle(); }, get race() { return heckle(); } };
  return { jobs: JOBS, deeds: DEEDS, npc: NPC, services, hail };
}
