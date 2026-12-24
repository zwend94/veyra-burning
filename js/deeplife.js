// Life in the deep levels: the Brass Hand and the Gutter Choir (a boss, a fence and two at the door each), the tea stall,
// the pump warden and the automaton by the far door; two repeatable jobs (a debt to collect, the Drowned Gallery to drain)
// and the dens' tables (Undertow with Tarrow or Saffi, bones with Saffi). Same H helpers as siltlife.js, plus H.shop
// ({ gear, supply } option makers from missions.js, optional); it reaches the engine only through G.api.
import { G, V3 } from './core.js';
import { audio } from './audio.js';
import { PERSONAS } from './cards.js';
import { VENDOR, SUPPLIES, WARES } from './rpg.js';

const IDS = ['sumpward', 'cross', 'stillwater'];
// name, title, home, story-stage chat: newcomer, joined, deep in, after the win (as NPC in missions.js)
const NPC = {
  tarrow: ['Ambrose Tarrow', 'Keeps the Brass Hand', 'stillwater', 'New face. I lend to new faces at a special rate. It is special for me.', 'Kindling. You lot borrow like you mean to win. I respect it. I charge for it.', 'The Dominion asked for my ledgers. I lent them a copy. At interest.', 'Peace is terrible for lending. Everyone pays on time. It is unnatural.'],
  tibbet: ['Tibbet Marr', 'Fence, the Brass Hand', 'stillwater', 'Show me. No, closer. No, that is your hand. The other thing.', 'Amber pilots bring me the nicest dents.', 'Officer\'s buttons are up this week. Do not ask me why. I know why.', 'Prices are down. Honesty is up. I blame the weather.'],
  knuckle: ['Knuckle', 'On the door, the Brass Hand', 'stillwater', 'Hands where Tarrow can see them. He likes to count them.', 'Kindling, eh. Wipe your feet. Not for us. For the floor.', 'Busy night. Everyone owes everyone.', 'Quiet lately. I have started reading. Do not tell anyone.'],
  sorrel: ['Sorrel', 'On the door, the Brass Hand', 'stillwater', 'In or out. The draught costs extra.', 'We had a Kindling in last week. Paid in full. Shocking.', 'Tarrow says smile at customers. This is me smiling.', 'Nobody has started a fight in a month. My knuckles have gone soft.'],
  saffi: ['Saffi Corrow', 'Leads the Gutter Choir', 'sumpward', 'The toll on this stretch is a song. You may pay it in credits instead. Most do.', 'Kindling. We sang for your lot once. The Dominion did not clap.', 'Somebody upstairs is paying the Dominion to listen to us. We have changed key.', 'We sang the night they fell. People upstairs say they heard it through the floors.'],
  brine: ['Brine', 'Fence, the Gutter Choir', 'sumpward', 'I buy. I do not ask. If you tell me anyway, I charge for listening.', 'Amber pilot. You sell me salvage, I sell you silence. Fair trade.', 'Customs are hungry this month. That makes me fat.', 'Everybody is selling their medals. Lovely enamel, terrible resale.'],
  gast: ['Gast', 'Bass, the Gutter Choir', 'sumpward', 'Mmmmm. That is not a threat. That is a low E.', 'Kindling. We could use a tenor. Can you hold a note? Can you hold a door?', 'Saffi wants us loud this week. The patrols upstairs do not like loud.', 'We are learning a new hymn. It is mostly about soup.'],
  wren: ['Wren', 'Descant, the Gutter Choir', 'sumpward', 'Hum if you are friendly. Do not hum if you are not. We can tell.', 'Amber pilot. Saffi says to be nice to you. I am being nice. This is it.', 'I hit a note last night that cracked a pipe. Yarrow is still angry.', 'The acoustics improved after the war. Fewer boots overhead.'],
  pellam: ['Pellam Dusk', 'Tea and lamps', 'cross', 'Tea? It is mostly hot. That is the main thing it has going for it.', 'Kindling, are you? I keep a lamp lit for your lot. It is the dim one. For discretion.', 'Patrols have been down the culvert twice. They left without tea. Their loss.', 'Lamp oil came down the lift this week. Real oil. I nearly wept into it.'],
  yarrow: ['Yarrow Pike', 'Pump warden', 'cross', 'Mind the water. It does not mind you.', 'Amber pilot. Pumps take three hands and a bad temper. I have the temper.', 'The city upstairs flushes when the Dominion has a parade. We are always the last to know.', 'Forty-one times I have drained that gallery. I keep a tally. The tally is wet.'],
  hessel: ['Hessel', 'Listening', 'stillwater', 'Shh. Not you. The door.', 'You are louder than most. Not in your mouth. Somewhere further in.', 'The door has changed its hum this week. I believe it is impatient. I am not.', 'I heard a great many people being glad, a long way up. It was a good sound to file.'],
};
const DEEDS = { deepdebt: [0], deepflood: [1, ['traders', 2]] }; // the debt's choice does its own judging
const DEBTORS = [['Osk Farrow', 'who sells boots on Rag Row in Sumpward Reach', 'debtor_a', 'brawl_a'], ['Hennet Lowe', 'who sleeps in the Pipe Chapel off Culvert Cross', 'debtor_b', 'brawl_b'], ['Ida Brack', 'who waits by the freight lift in Stillwater', 'debtor_c', 'brawl_c']];
const PUMPS = [['pump1', 'copper'], ['pump2', 'slate'], ['pump3', 'green']];

// prices by standing, stock, and how each host plays Undertow
Object.assign(VENDOR, { tarrow: 'syndicate', tibbet: 'syndicate', saffi: 'syndicate', brine: 'syndicate', pellam: 'traders', yarrow: 'traders' });
Object.assign(SUPPLIES, { tibbet: ['medkit', 'stim', 'cool_gel'], brine: ['focus_tonic', 'shield_cell', 'repair_kit'] });
Object.assign(WARES, { tibbet: [['gun', 'coat'], 1], brine: [['ship', 'gun', 'blade'], 2] });
Object.assign(PERSONAS, {
  tarrow: { liar: .2, doubt: .3, open: 'Sit. The chair is free. The rest is not.', call: ['I hold what I say I hold. I say it with interest.', 'Read it as a promissory note.'], sure: 'I have heard that voice from people who owe me.', meet: 'Very well. Let us settle up.', win: 'Added to your account. You do not have an account. You do now.', lose: 'Paid in full. How novel.' },
  saffi: { liar: .45, doubt: 0, open: 'Cards. Like singing, but nobody can hear you lie.', call: ['That one is in tune.', 'Hear that? Neither did I.'], sure: 'Flat. You went flat. Doubt it.', meet: 'Then we harmonise.', win: 'The Choir thanks you for your contribution.', lose: 'Bravo. Encore, please. I insist.' },
});

export function createDeepLife(H) {
  const { step, kill, worth, posOf, toast, converse, choose, sway, stands } = H;
  const done = () => (G.flags.deepl ||= {});
  const spotOf = k => { for (const id of IDS) { const s = G.api.place(id)?.spots?.[k]; if (s) return V3(s.x, s.y, s.z); } return posOf('cross'); };
  const npcOf = id => { const p = G.api.npcPos(id); return p ? V3(p.x, p.y, p.z) : posOf(NPC[id]?.[2] || 'cross'); };
  const mark = (pos, label) => ({ zone: 'city', pos, label });
  const here = () => [...IDS, 'deeps'].includes(G.api.dockedAt());
  // the nearest way down: a lift top in the Sump, Keelside or Halden, or the stair in the Silt
  const ways = () => {
    const w = G.api.place('sumpward')?.spots || {}, e = G.api.place('stillwater')?.spots || {};
    return [[w.top_sump, 'Lift down'], [w.top_keelside, 'Lift down'], [e.top_halden, 'Freight lift down'], [G.api.place('silt')?.spots?.stair, 'Stair down']].filter(q => q[0]);
  };
  const land = () => step('Get down to the deep levels', { tick: here, marker: () => {
    const p = G.api.playerPos(); let best = null, bd = Infinity;
    for (const [s, label] of ways()) { const d = (s.x - p.x) ** 2 + (s.z - p.z) ** 2; if (d < bd) { bd = d; best = mark(V3(s.x, s.y, s.z), label); } }
    return best || mark(posOf('sump'), 'The Sump');
  } });
  // one handle; it stays until use() calls ok, so a dialogue closed early can be opened again
  const reach = (text, at, label, tag, use) => step(text, {
    marker: () => mark(at(), tag),
    start: (s, b) => { const h = b.interact({ zone: 'city', pos: at(), label, r: 3.4, f: () => use(() => { if (s.done) return; h.remove(); audio.sfx('pickup'); s.done = true; }) }); },
  });

  const JOBS = {
    deepdebt(r) {
      const [name, about, key, gang] = DEBTORS[Math.floor(r() * DEBTORS.length)], owed = 120 + Math.floor(r() * 9) * 30, friends = r() < .5;
      let fight = false, leaned = false, covered = false;
      const j = { title: 'A debt in the drain', reward: worth(220, 1500), desc: `${name}, ${about}, owes the Brass Hand ${owed} cr. Tarrow would like it back. How is up to you.` };
      const ask = ok => choose(name, `Owes the Brass Hand ${owed} cr`, friends ? 'Tarrow sent you? Of course he did. I have it. Mostly. Some of it is spoken for by large friends.' : 'Tarrow sent you? I have it here. Most of it. All of it, if you squint.', [
        { t: 'Ask for the money', f: () => { ok(); fight = friends; converse([[name, friends ? 'Here. And here come the friends. They do not like Tarrow either.' : 'There. Count it twice; he will.', friends ? 'Lovely.' : 'Thanks.']]); } },
        { t: `Pay it for them (${owed} cr)`, note: 'Calm', off: G.credits < owed, f: () => { if (G.credits < owed) return; G.credits -= owed; ok(); covered = true; sway(5); stands([['syndicate', 1]]); converse([[name, 'You did what? Why would anyone... Thank you. I will not forget it, which down here is a threat as well.', 'Pass it on.']]); } },
        { t: 'Lean on them', note: 'Fury', f: () => { ok(); fight = leaned = true; sway(-4); stands([['syndicate', 3], ['traders', -2]]); converse([[name, 'All right! All right. You will get it. Lads? LADS.', 'Here we go.']]); } },
        { t: 'Not yet', f: () => { } }]);
      const settle = ok => { ok(); converse([['Ambrose Tarrow', covered ? `Paid in full, and in your handwriting. Generous. I shall assume you are up to something.` : leaned ? 'All of it, and a little extra in bruises. The Hand is grateful. The Hand does not say so twice.' : fight ? 'Friends, was it? Then you earned the interest. Here.' : 'All there. Tidy. I do like tidy.', 'Pleasure.']]); };
      j.steps = () => { fight = leaned = covered = false; done().debtor = key; return [land(),
        reach(`Find ${name}, ${about}`, () => spotOf(key), `Talk to ${name}`, name, ask),
        kill('Deal with whoever turns up', { hot: true, zone: 'city', range: 60, at: () => spotOf(key), label: 'Debt crew', spawn: b => {
          if (!fight) return [];
          G.api.radio(name, 'They are with me. Mostly against you.');
          return b.troops(['thug', 'baton', 'thug'], 'pirate', [0, 1, 2].map(i => spotOf(gang + i)));
        } }),
        reach('Take the money to Tarrow', () => npcOf('tarrow'), 'Settle up with Tarrow', 'Tarrow', settle)]; };
      j.bonus = () => (leaned ? Math.round(j.reward * .3) : 0);
      j.win = () => { const d = done(); d.debts = (d.debts | 0) + 1; delete d.debtor; };
      return j;
    },
    deepflood(r) {
      const order = [...PUMPS]; for (let i = order.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
      const [a, b, c] = order.map(p => p[1]), cap = w => w[0].toUpperCase() + w.slice(1), rats = r() < .5;
      const clue = `${cap(c)} goes last. ${cap(a)} goes before ${b}.`;
      const prime = step(`Crank the three gallery pumps. ${clue}`, {
        marker: () => mark(spotOf('pump2'), 'Pumps'),
        start: (s, bag) => {
          done().flood = 1; delete done().debtor;
          for (const [k, band] of PUMPS) bag.interact({ zone: 'city', pos: spotOf(k), label: `Crank the ${band} pump`, r: 2.8, f: () => {
            if (s.done) return;
            if (band !== order[s.hits][1]) { s.hits = 0; done().flood = 1; audio.sfx('deny'); return toast('The pipes cough and the water surges back. Start again.'); }
            audio.sfx('dock'); s.hits++; done().flood = 1 - s.hits / 3;
            if (s.hits >= order.length) { s.done = true; toast('The gallery drains with a long, rude noise.', 'good'); }
          } });
        },
        sub: s => `${s.hits} of 3 running`,
      });
      const rat = kill('Drain rats rode in on the water', { hot: true, zone: 'city', range: 80, at: () => spotOf('pump2'), label: 'Drain rats', spawn: bag => {
        if (!rats) return [];
        G.api.radio('Yarrow Pike', 'Company. They strip the copper off the pumps. Do not let them.');
        return bag.troops(['thug', 'thug', 'thug'], 'pirate', [0, 1, 2].map(i => spotOf('rat' + i)));
      } });
      return { title: 'The Drowned Gallery', reward: worth(180, 1400), desc: `The gallery off Culvert Cross has taken water again. Yarrow needs the three pumps cranked in the right order. ${clue}`,
        steps: () => [land(), prime, rat, reach('Tell Yarrow it is dry', () => npcOf('yarrow'), 'Report to Yarrow', 'Yarrow', ok => { ok(); converse([['Yarrow Pike', rats ? 'Dry, and the copper still on. You are hired. You were already hired. Hired harder.' : 'Dry. For now. The city will flush again; it always does.', 'Any time.']]); })],
        win: () => { const d = done(); d.flood = 0; d.drained = (d.drained | 0) + 1; } };
    },
  };

  // bones at the Gutter Choir: two dice each, the high total wins, doubles pay double, the house keeps ties
  function bones(text) {
    choose('Saffi Corrow', `Bones. ${G.credits} cr`, text || 'Two bones each. High total takes it, doubles pay double, and the Choir keeps ties. It is in the hymn.', [
      ...[25, 100, 250].map(n => ({ t: `Bet ${n}`, off: G.credits < n, f: () => roll(n) })), { t: 'Leave', f: () => { } }]);
  }
  function roll(n) {
    if (G.credits < n) return bones('Come back when your pockets sing.');
    const d = () => 1 + Math.floor(Math.random() * 6), me = [d(), d()], her = [d(), d()], a = me[0] + me[1], b = her[0] + her[1]; audio.sfx('dice');
    let said;
    if (a > b) { const w = me[0] === me[1] ? n * 2 : n; G.credits += w; audio.sfx('win'); said = me[0] === me[1] ? `Doubles. ${w} cr to you, and a dirty look.` : `Yours. ${w} cr.`; }
    else { G.credits -= n; said = a === b ? 'A tie. The Choir keeps ties. It is in the hymn.' : 'Mine. Thank you for your support of the arts.'; }
    G.api.save?.(); bones(`You: ${me.join(' and ')}. Saffi: ${her.join(' and ')}. ${said}`);
  }
  const cards = (who, skill) => ({ t: 'Play Undertow', note: 'Cards, for credits', f: () => G.api.cards?.(who, { name: NPC[who][0], skill }) });
  const fence = who => [...(H.shop?.gear ? [H.shop.gear(who)] : []), ...(H.shop?.supply ? [H.shop.supply(who)] : []), { t: 'Sell from your pack', note: 'Valuables, supplies and gear', f: () => G.api.pack?.(who) }];
  const listen = () => converse(G.flags.hush ? [
    ['Hessel', 'The door is not locked. It is waiting to be pushed by someone who does not use their hands.', 'Like this?'],
    ['Hessel', 'Past it, I am told, a bridge comes when it is called and a stone goes where it is sent. And the last gap is crossed by trusting the quiet.', 'Told by whom?'],
    ['Hessel', 'By the door. It has been telling me for eleven years. I am a very patient listener.', 'Thank you, Hessel.']] : [
    ['Hessel', 'A hum, very low. The Listeners built that door to open for one of their own. Nobody here has been one of their own for a long time.', 'And you?'],
    ['Hessel', 'I am an archive. I file what I hear. If you ever hear it back, come and tell me. I will file you too.', 'I will.']]);
  function services(id, fee, work) {
    switch (id) {
      case 'tarrow': return [work('Anyone owe you money?', 'deepdebt', 'Somebody always does. Here is today\'s somebody.'), cards('tarrow', 2)];
      case 'tibbet': case 'brine': return fence(id);
      case 'saffi': return [{ t: 'Play bones', note: 'Dice, for credits', f: () => bones() }, cards('saffi', 1), fee('Buy a verse from the Choir', 30, 'They sing you out of trouble: one less heat', () => G.api.addHeat(-1), G.heat <= 0)];
      case 'pellam': return [fee('A cup of culvert tea', 10, 'Restores some health', () => G.api.heal(35))];
      case 'yarrow': return [work('Need a hand at the pumps?', 'deepflood', 'Two hands. Three if you have them.')];
      case 'hessel': return [{ t: 'What are you listening to?', f: listen }];
      case 'knuckle': case 'sorrel': case 'gast': case 'wren': return [];
      default: return null;
    }
  }
  return { npc: NPC, names: { sumpward: 'Sumpward Reach', cross: 'Culvert Cross', stillwater: 'Stillwater' }, deeds: DEEDS, jobs: JOBS, services, locked: () => false, land, ids: IDS };
}
