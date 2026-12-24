// Life in the Undercroft: the den's two folk and three linked jobs (pump cocks, a parcel, the shut door).
// Takes the same H helpers as siltlife.js and reaches the engine only through G.api.
import { G, V3 } from './core.js';
import { audio } from './audio.js';

// name, title, home, story-stage chat: newcomer, joined, deep in, after the win (as NPC in missions.js)
const NPC = {
  lusk: ['Corvina Lusk', 'Proprietor of the den', 'deeps', 'You found the stairs. That is either talent or bad luck, and I charge for both.', 'Kindling. I sell to you, I sell to them. I simply sell to them slower.', 'Dominion came asking. I offered them a price list. They left to think about it.', 'Half my customers have gone respectable. It is ruinous.'],
  ferrin: ['Dob Ferrin', 'Pump keeper', 'deeps', 'Mind the pumps. They are resting. They have been resting for nine years.', 'Amber pilot, eh. Can you turn a wheel? Most of you only press things.', 'Water is coming up. Or the city is coming down. I have no instrument for which.', 'Somebody offered to fix the pumps. I have asked him to leave.'],
};
const DEEDS = { damp: [1, ['traders', 2]], parcel: [0], hall: [0] }; // the last two judge their own choices
const COCKS = [['cock3', 'west'], ['cock1', 'east'], ['cock2', 'middle']]; // in the order of their chalk strokes: one, two, three
const WEIGHTS = [['weight1', 'left', true], ['weight2', 'middle', false], ['weight3', 'right', true]]; // true: must end up pulled

export function createDeeps(H) {
  const { step, kill, worth, posOf, toast, converse, choose, sway, stands } = H;
  const done = () => (G.flags.deeps ||= {});
  const spotOf = k => { const s = G.api.place('deeps')?.spots?.[k]; return s ? V3(s.x, s.y, s.z) : posOf('deeps'); };
  const npcOf = id => { const p = G.api.npcPos(id); return p ? V3(p.x, p.y, p.z) : posOf('deeps'); };
  const mark = (pos, label) => ({ zone: 'city', pos, label });
  // from outside, the way in is through the Silt
  const land = () => step('Get down to the Undercroft, by way of the Silt', { marker: () => { const s = G.api.dockedAt() === 'silt' && G.api.place('silt').spots.stair; return s ? mark(V3(s.x, s.y, s.z), 'Stair down') : mark(posOf('silt'), 'The Silt'); }, tick: () => G.api.dockedAt() === 'deeps' });
  // one handle; it stays until use() calls ok, so a dialogue closed early can be opened again
  const reach = (text, at, label, tag, use) => step(text, {
    marker: () => mark(at(), tag),
    start: (s, b) => { const h = b.interact({ zone: 'city', pos: at(), label, r: 3.4, f: () => use(() => { if (s.done) return; h.remove(); audio.sfx('pickup'); s.done = true; }) }); },
  });

  const JOBS = {
    damp() {
      const turn = step('Turn the pump cocks, fewest chalk strokes first', {
        marker: () => mark(spotOf('cock1'), 'Pump cocks'),
        start: (s, b) => {
          for (const [k, name] of COCKS) b.interact({ zone: 'city', pos: spotOf(k), label: `Turn the ${name} cock`, r: 2.6, f: () => {
            if (s.done) return;
            if (name !== COCKS[s.hits][1]) { s.hits = 0; audio.sfx('deny'); return toast('Something bangs in the pipes and the water comes straight back. Start again.'); }
            audio.sfx('dock'); if (++s.hits >= COCKS.length) s.done = true;
          } });
        },
        sub: s => `${s.hits} of 3 turned`,
      });
      return { title: 'Rising damp', reward: worth(160, 1400), desc: 'The den is taking water. Ferrin chalked the cocks in the pump gallery and says to start with the fewest strokes.',
        steps: () => [land(), turn], win: () => { done().damp = 1; } };
    },
    parcel() {
      let skimmed = false;
      const gang = () => [1, 2, 3].map(i => spotOf('ambush' + i));
      const j = { title: 'A parcel for Lusk', reward: worth(230, 1500), desc: 'A parcel is waiting under the cistern grate. Lusk would like it brought to the counter, unopened, preferably by someone who can take a hint.' };
      const hand = ok => choose('Corvina Lusk', 'The parcel', 'It clinks. The seal is wax and a good deal of trust.', [
        { t: 'Hand it over sealed', note: 'Calm', f: () => { ok(); sway(3); stands([['syndicate', 5]]); converse([['Corvina Lusk', 'Unopened. I shall have to think of something else to distrust about you.', 'You are welcome.']]); } },
        { t: 'Skim it first', note: 'Fury', f: () => { ok(); skimmed = true; sway(-5); stands([['syndicate', -4]]); converse([['Corvina Lusk', 'Lighter than I was told. Things do evaporate down here. Once.', 'Damp air.']]); } },
        { t: 'Not yet', f: () => { } }]);
      j.steps = () => { skimmed = false; return [land(),
        reach('Lift the parcel out from under the grate', () => spotOf('drop'), 'Lift the grate', 'The drop', ok => ok()),
        kill('Somebody else was waiting for it', { hot: true, zone: 'city', range: 60, at: () => spotOf('drop'), label: 'Collectors', spawn: b => { G.api.radio('Lusk', 'Those are not mine. Feel free.'); return b.troops(['thug', 'thug', 'thug'], 'pirate', gang()); } }),
        reach('Take the parcel to Lusk', () => npcOf('lusk'), 'Put the parcel on the counter', 'Lusk', hand)]; };
      j.bonus = () => (skimmed ? Math.round(j.reward * .6) : 0);
      j.win = () => { done().parcel = 1; };
      return j;
    },
    hall() {
      let sold = false;
      const set = step('Set the three weights as the carved hands show, then the door will answer', {
        marker: () => mark(spotOf('weight2'), 'Weights'),
        start: (s, b) => {
          if (done().gate) { s.done = true; return; }
          s.d.pulled = [false, false, false];
          WEIGHTS.forEach(([k, name], i) => b.interact({ zone: 'city', pos: spotOf(k), label: `Push or pull the ${name} weight`, r: 1.8, f: () => {
            if (s.done) return;
            const p = (s.d.pulled[i] = !s.d.pulled[i]); audio.sfx('dock'); toast(`The ${name} weight ${p ? 'comes out to meet you' : 'sinks back into the wall'}.`);
            if (WEIGHTS.every((w, n) => w[2] === s.d.pulled[n])) { done().gate = 1; s.done = true; toast('Stone grinds. The door at the end of the tunnel is going up.', 'good'); }
          } }));
        },
      });
      const j = { title: 'The shut door', reward: worth(340, 1600), desc: 'Lusk wants to know what is behind the door at the north end. The weights in the cistern have not moved in living memory.' };
      const decide = ok => choose('The listening cell', 'Small, dry and very quiet', 'Nine mats, one of them worn through. The door was barred from this side, and whoever barred it took the trouble to fold the blankets.', [
        { t: 'Leave it as you found it', note: 'Calm', f: () => { ok(); sway(8); converse([['Corvina Lusk', 'Nothing? A door like that, and nothing. You are a dreadful liar. Fine. Nothing it is.', 'Nothing at all.']]); } },
        { t: 'Sell Lusk the way in', note: 'Fury', f: () => { ok(); sold = true; sway(-8); stands([['syndicate', 6]]); converse([['Corvina Lusk', 'Dry storage, one careful owner. We will move the mats.', 'Pay up.']]); } },
        { t: 'Sit a while longer', f: () => { } }]);
      j.steps = () => { sold = false; return [land(), set, reach('Go in and look', () => spotOf('plinth'), 'Look around the cell', 'The cell', decide)]; };
      j.bonus = () => (sold ? j.reward : 0);
      j.win = () => { done().hall = 1; };
      return j;
    },
  };
  // Kinds the job board must not offer yet, or ever again
  const locked = kind => kind === 'hall' && !(G.flags.deeps?.damp && G.flags.deeps?.parcel && !G.flags.deeps?.hall);
  function services(id, fee, work) {
    switch (id) {
      case 'lusk': return [work('Anything that needs carrying?', 'parcel', 'Something small. Do not rattle it.'), ...(locked('hall') ? [] : [work('What is behind that door?', 'hall', 'You tell me. That is the job.')])];
      case 'ferrin': return [fee('A mug of pipe tea', 12, 'Restores some health', () => G.api.heal(35)), work('Need a hand with the pumps?', 'damp', 'I need two. You have them.')];
      default: return null;
    }
  }
  return { npc: NPC, names: { deeps: 'the Undercroft' }, deeds: DEEDS, jobs: JOBS, services, locked, land, ids: ['deeps'] };
}
