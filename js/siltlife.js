// Life in the Silt: its three folk, their services, and three linked jobs (sluices, sifting, a name tag).
// Built from the step helpers missions.js passes in, like aloftjobs.js; it reaches the engine only through G.api.
import { G, V3 } from './core.js';
import { audio } from './audio.js';

// name, title, home, story-stage chat: newcomer, joined, deep in, after the win (as NPC in missions.js)
const NPC = {
  vessa: ['Vessa Crome', 'Dredge master', 'silt', 'Stand clear of the wheel. It does not know you and it would not care if it did.', 'Kindling, are you? The wheel digs for anyone. So do I, at a price.', 'Dominion wants the dredge logs. I send them the mud instead. By weight.', 'They pulled their stakes out. I have kept a few. Good kindling, funnily enough.'],
  tallant: ['Odo Tallant', 'Keeper of the tally house', 'silt', 'Name, please. No, not for any reason. I simply like to have it before I need it.', 'I have entered you as a visitor. It is the vaguest column I own.', 'People are asking me to lose certain pages. I have never lost a page in my life.', 'A quiet year in prospect. I may finally index the left shoes.'],
  sprat: ['Sprat', 'Sorter, belt three', 'silt', 'Finders keep. Sorters keep more. Do not tell Tallant.', 'Amber pilot. You drop things, I will find them. I will not promise to give them back.', 'Lot of Dominion buttons on the belt lately. Nobody loses that many buttons on purpose.', 'They cheered so hard up top that we had hats for a week.'],
};
const DEEDS = { sluice: [1, ['traders', 2]], sift: [0, ['syndicate', 2], ['traders', 1]], drowned: [0] }; // the tag's choice does its own judging
const WHO = ['vessa', 'tallant', 'sprat'];
const VALVES = ['red', 'white', 'green'];

export function createSilt(H) {
  const { step, kill, worth, posOf, toast, converse, choose, sway, stands } = H;
  const done = () => (G.flags.silt ||= {});
  const spotOf = k => { const s = G.api.place('silt')?.spots?.[k]; return s ? V3(s.x, s.y, s.z) : posOf('silt'); };
  const npcOf = id => { const p = G.api.npcPos(id); return p ? V3(p.x, p.y, p.z) : posOf('silt'); };
  const mark = (pos, label) => ({ zone: 'city', pos, label });
  const land = () => step('Set down at the Silt', { marker: () => mark(posOf('silt'), 'The Silt'), tick: () => G.api.dockedAt() === 'silt' });
  // Handles at points; a point counts only when use() calls ok, so a dialogue closed early can be opened again
  const visit = (text, keys, at, label, use, tag) => {
    const s = step(text, {
      start: (s, b) => {
        s.d.h = keys.map(k => {
          const h = b.interact({ zone: 'city', pos: at(k), label: label(k), r: 3.4, f: () => use(k, () => { if (h.took) return; h.took = 1; h.remove(); audio.sfx('pickup'); if (++s.hits >= keys.length) s.done = true; }) });
          return h;
        });
      },
      sub: s => (keys.length > 1 ? `${s.hits} of ${keys.length}` : ''),
    });
    s.marker = () => mark(at(keys[Math.max(0, s.d?.h?.findIndex(h => !h.took) ?? 0)]), tag);
    return s;
  };

  const JOBS = {
    sluice(r) {
      const order = [...VALVES]; for (let i = order.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
      const [a, b, c] = order, cap = w => w[0].toUpperCase() + w.slice(1);
      // two facts fix the order without reading it out
      const clue = `${cap(c)} goes last. ${cap(a)} goes before ${b}.`;
      const turn = step(`Turn the three sluice valves. ${clue}`, {
        marker: () => mark(spotOf('valve_white'), 'Sluices'),
        start: (s, bag) => {
          for (const v of VALVES) bag.interact({ zone: 'city', pos: spotOf('valve_' + v), label: `Turn the ${v} valve`, r: 3, f: () => {
            if (s.done) return;
            if (v !== order[s.hits]) { s.hits = 0; audio.sfx('deny'); return toast('The channel burps and every gate slams shut. Start again.'); }
            audio.sfx('dock'); if (++s.hits >= order.length) s.done = true;
          } });
        },
        sub: s => `${s.hits} of 3 gates open`,
      });
      return { title: 'Sluice shift', reward: worth(140, 1400), desc: `The settling tanks are backing up. Open the three sluices in order. ${clue}`,
        steps: () => [land(), turn], win: () => { done().sluice = 1; } };
    },
    sift() {
      const gang = () => [1, 2, 3].map(i => spotOf('ambush' + i));
      const dig = (text, keys) => visit(text, keys, spotOf, () => 'Dig out the find', (k, ok) => ok(), 'Marked find');
      return { title: 'Sifting the flats', reward: worth(210, 1400), desc: 'Sprat has flagged four finds out on the flats and would rather somebody else got muddy. Other people read flags too.',
        steps: () => [land(), dig('Dig out the marked finds on the mud flats', ['dig1', 'dig2', 'dig3']), dig('Dig out the last find', ['dig4']),
          kill('Somebody else wants the finds', { hot: true, zone: 'city', range: 90, at: () => spotOf('dig4'), label: 'Claim jumpers', spawn: b => { G.api.radio('Sprat', 'Company. They did not bring shovels.'); return b.troops(['thug', 'trooper', 'thug'], 'pirate', gang()); } })],
        win: () => { done().sift = 1; } };
    },
    drowned() {
      let sold = false;
      const ASK = {
        vessa: [['Vessa Crome', 'Ilse Marran. Tag off a tram satchel. The wheel brought that tram up eight years back and I parked it where it lies.', 'Who rode it?'], ['Vessa Crome', 'One who did not get off and one small one who did. Ask the man with the ledgers. I only dig.', 'I will.']],
        tallant: [['Odo Tallant', 'Page two hundred and six. Marran, Ilse. Travelling with one child. One strongbox declared, never recovered.', 'And the child?'], ['Odo Tallant', 'Entered as "kept, fed, not mine to say". That is Sprat\'s hand. Dreadful spelling.', 'Thank you.']],
        sprat: [['Sprat', 'Where did you get that? No. I know where. It was my mum\'s.', 'There was a box.'], ['Sprat', 'Under the back seat. I never went in. I am small, not brave. You go. Bring it here.', 'All right.']],
      };
      const j = { title: 'The name on the tag', reward: worth(300, 1600), desc: 'A tag from the wall of names has nobody to claim it. Tallant would like it off his conscience and onto yours.' };
      const decide = (k, ok) => choose('Sprat', 'The strongbox', 'Papers, a child\'s shoe, and a coil of old Listener silver that would buy a small house. Sprat has not looked inside yet.', [
        { t: 'Give her the box', note: 'Calm', f: () => { ok(); sway(8); stands([['traders', 4]]); converse([['Sprat', 'She kept my other shoe. Right. I have got something in my eye. It is mud. It is all mud.', 'Keep it safe.']]); } },
        { t: 'Sell the silver yourself', note: 'Fury', f: () => { ok(); sold = true; sway(-8); stands([['syndicate', 3], ['traders', -4]]); converse([['Sprat', 'Course you are. Finders keep. I taught the whole belt that.', 'Business.']]); } },
        { t: 'Not yet', f: () => { } }]);
      j.steps = () => { sold = false; return [land(),
        visit('Ask around about the name Ilse Marran', WHO, npcOf, k => `Show ${NPC[k][0]} the tag`, (k, ok) => converse(ASK[k], ok), 'Ask about the tag'),
        visit('Recover the box from the drowned tram', ['tram'], spotOf, () => 'Reach under the back seat', (k, ok) => ok(), 'Drowned tram'),
        visit('Decide what happens to the box', ['sprat'], npcOf, () => 'Show Sprat the box', decide, 'Sprat')]; };
      j.bonus = () => (sold ? j.reward : 0);
      j.win = () => { done().drowned = 1; };
      return j;
    },
  };
  // Kinds the job board must not offer yet, or ever again
  const locked = kind => kind === 'drowned' && !(G.flags.silt?.sluice && G.flags.silt?.sift && !G.flags.silt?.drowned);
  // Services of the Silt's folk; fee and work are missions.js's own option builders
  function services(id, fee, work) {
    switch (id) {
      case 'vessa': return [work('Anything that needs turning?', 'sluice', 'Three things, in the right order.'), ...(G.flags.ug?.ch ? [] : [work('What do you make of this?', 'ug1', 'Three satchels off the belt. Violet stamps, and no names filled in.')])];
      case 'sprat': return [fee('A tin of pump-house broth', 14, 'Restores some health', () => G.api.heal(40)), work('Found anything you cannot reach?', 'sift', 'Funny. Four things.')];
      case 'tallant': return locked('drowned') ? [] : [work('Anything unclaimed?', 'drowned', 'As it happens, one name has been bothering me.')];
      default: return null;
    }
  }
  return { npc: NPC, names: { silt: 'the Silt' }, deeds: DEEDS, jobs: JOBS, services, locked, ids: ['silt'] };
}
