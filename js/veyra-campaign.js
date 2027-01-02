// After the Fire / The Quiet War. Imported after the eight unchanged Act I
// definitions; all flight, combat, quest and persistence are shared systems.
import { G } from './core.js';
import * as R from './rpg.js';
import * as rel from './relations.js';
import { note } from './journal.js';
import { grant } from './commerce.js';
import { ACT_I_END, campaignEndingOptions } from './veyra-campaign-state.js';
import { createValech } from './valech-campaign.js';
import { campaignTools } from './veyra-campaign-tools.js';
import { liberationSceneReplayOptions } from './mission-cues.js';

const state = () => G.flags.veyraCampaign;
const companions = () => (state() ? state().companions ||= {} : null);
const record = (id, delta, key) => rel.nudge(id, delta, `veyra:${key}`);
const NAME = { halden: 'Halden Terrace', glass: 'Glass Market', canopy: 'Canopy Gardens', sump: 'the Sump', anchorage: 'Anchorage', court: 'Sovereign Court' };
const TOWNS_A = ['halden', 'glass', 'canopy'];
const TOWNS_B = ['sump', 'anchorage', 'court'];
const END = {
  charter: ['The Open Charter', 'Kindling', 'The carrier keeps the sky and Veyra gets an open charter. Varro has the fastest means to restore supply. He also has the biggest ship, and a charter is only as strong as the people still willing to read it aloud.', [['kindling', 22], ['traders', 5], ['dominion', -12]], -3],
  council: ['Every Name Counted', 'Floor and Traders', 'The count reopens at the bottom. A Floor seat goes into the charter, with the Traders paying to hold the lifts. Some ships go hungry waiting. For the first time, their passengers can see the order in which the water is coming.', [['traders', 24], ['kindling', 6], ['dominion', -6]], 5],
  continuity: ['The Water Keeps Running', 'Meter under audit', 'The Meter keeps the allocation desks under public audit. The water runs tonight. Tomorrow the people whose stamps were on the warrants are still at their desks, and the new auditors have to keep looking.', [['dominion', 19], ['traders', 9], ['kindling', -12]], 1],
};
export function createVeyraCampaign(H) {
  const { converse, choose, toast, stands, sway, banner } = H;
  const tools = campaignTools(H), valech = createValech(H, tools);
  const { at, named, use, listen, read, decide, wait, enter, fight, resonance } = tools;
  const contact = named('odessa', 'halden'), vane = named('vane', 'tether'), tamsin = named('tamsin', 'halden');
  const council = named('hale', 'court');
  const dusk = () => state()?.disposition === 'teach';
  const teachingRecall = () => ({
    teach: 'You offered the safe cuts to the public. I will ask the people who heard the lesson to witness the next count, not to agree with us.',
    keep: 'You kept the safe cuts with the pump crews. We should ask for their practical testimony without exposing the work they agreed to protect.',
  }[state()?.disposition] || 'The people who maintain the mains deserve a chance to speak before we decide their future.');
  const mandateRecall = () => ({
    charter: 'Varro’s carrier has promised open allocation records. We need to see whether its next delivery reaches the people waiting below.',
    council: 'The Floor delegate is collecting missed deliveries. It is your neighbours’ turn to bring facts to the council.',
    continuity: 'The Meter is keeping the allotments running. Its auditors have to hear the accounts of people whose water was withheld.',
  }[state()?.ending] || 'The allocation desks need a public account, whatever happens next.');
  const allies = () => {
    const c = state()?.companions;
    return ['tamsin', 'deke', 'moth', 'vane'].find(id => c?.[id] === 'kept' && rel.value(id) >= 10);
  };
  const announce = (title, line) => { banner(title, line); note(`${title}: ${line}`); };
  const town = id => wait(`Free ${NAME[id]}: clear and take its three Dominion posts`, at(id), NAME[id],
    () => G.api.onFoot() && (G.flags.posts?.[id] & 7) === 7, {
      sub: () => ['Checkpoint', 'Comms mast', 'Barracks'].filter((_, n) => !((G.flags.posts?.[id] | 0) & 1 << n)).join(' · '),
    });
  const arriveAtVane = use('Find the keeper of Odessa’s dark buoy at Tether Spire', vane, 'Talk to Vane', s => {
    converse([
      ['Vane', 'I keep the lamp because there are rules for a lamp. The water below does not have such simple rules.', 'Odessa sent me.'],
      ['Vane', 'The violet in those old panels was ours before it was theirs. I know where three halls still answer. I can show you how to ask. I cannot promise you will like what answers.', 'Show me.'],
    ], () => { state().metVane = 1; record('vane', 10, 'lesson'); s.done = true; });
  });
  const hearth = at('hollow', 'spawn'), gallery = at('hollow', 'gallery');
  const lesson = use('Climb the broken gallery in the Hollow and hear the mains', gallery, 'Hear the gallery', s => {
    converse([['Vane, on the radio', 'That hum travels down the city’s drains. Not a collection of pipes. One instrument. You can hear it from here if you stop trying to name it.', 'Do not name it.']], () => {
      state().hollow = 1; note('Vane showed me how the Hollow and the long drain carry a note.'); s.done = true;
    });
  });
  const thirdGear = () => grant({ items: [['tether_key', 1]] }, 'veyra_second_keystone');
  const cut = () => use('At the workstone, cut the second keystone', at('counterhall', 'cut'), 'Cut and listen', s => {
    choose('Vane’s workstone', 'Second keystone', 'The blank catches the hall’s note. Cut it once, listen, cut it again.', [
      { t: 'Make the first cut, then listen', f: () => converse([
        ['Vane', 'That difference was already in the blank. The first cut only found it.', 'Make the second cut.'],
      ], () => { if (s.done || state().keystone) return; const given = thirdGear();
        if (!given.ok && !G.flags.granted?.veyra_second_keystone) { toast('The keystone is not yet ready.', 'info'); return; }
        state().keystone = 1; record('vane', 12, 'cut'); toast('Second keystone stored in your kit or locker.', 'good'); s.done = true;
      }) }, { t: 'Not yet' },
    ]);
  }, { done: () => state().keystone === 1 });
  const DEF = [
    { title: 'After the Fire: The Dark Buoy', reward: 450, steps: () => [
      listen(contact, 'Odessa', 'The Meridian fell, but the clerks kept their desks. I heard a frequency on the workshop receiver that I had not heard since the old buoy was brought in. Vane keeps the lamp at Tether Spire. Ask him what he remembers; do not ask him to prove it.', 'Find Vane.'),
      arriveAtVane,
      fight('On the Hollow’s landing approach, stop the Silencer tailing you', 'hollow', hearth, ['silencer'], {
        label: 'Quiet Office tracker', open: () => G.api.radio('Vane', 'They recruit where the noise is thinnest. An adept from the deep city, taught to be ashamed of what they hear. Take your time.'),
        complete: () => G.api.clearHeat(),
      }),
    ] },
    { title: 'After the Fire: The Hollow', reward: 470, steps: () => [
      resonance('The west alcove: face the sounding plate and Push', at('hollow', 'echo1'), 'push', state, 'hollowPush', 'The first plate answers under your feet.'),
      resonance('Farther down the nave, face the second alcove and Pull', at('hollow', 'echo2'), 'pull', state, 'hollowPull', 'An answering vibration travels along the water channel.'),
      lesson,
      valech.live(),
    ] },
    { title: 'After the Fire: Still Water', reward: 550, steps: () => [
      listen(named('hessel', 'stillwater'), 'Hessel', 'This door has no handle. Push where it hears you. On the far side there is a weight waiting to be called home. A traveller who can attend may cross.', 'Hear the Hall.'),
      wait('Open the Hall of Still Water with Push, raise its bridge with Pull, then Leap to the echo', at('stillwater', 'echo'), 'Still Water echo',
        () => !!G.flags.deepl?.echo, { sub: () => !G.flags.deepl?.door ? 'Push the sealed door' : !G.flags.deepl?.bridge ? 'Pull the counterweight' : !G.flags.deepl?.stone ? 'Work the stone into its socket' : 'Leap across the final gap' }),
      use('Take the note back to Hessel', named('hessel', 'stillwater'), 'Compare the note', s => {
        converse([['Hessel', 'Matched to a pressure room under the Foundry. Two weights, two plates, no tune written down. I can mark its door; the rest is listening.', 'Mark it.']], () => { state().stillwater = 1; s.done = true; });
      }),
    ] },
    { title: 'After the Fire: The Counterweight', reward: 680, steps: () => [
      enter('counterhall', 'the Hall of the Counterweight'),
      resonance('Face the left plate inside the Foundry hall and Push', at('counterhall', 'push'), 'push', state, 'counterPush', 'The near grille clears the floor.'),
      resonance('On the other side, face the right weight and Pull', at('counterhall', 'pull'), 'pull', state, 'counterPull', 'The counterweight frees the second grille.'),
      cut(),
      decide('Decide what to do with the teaching', vane, 'Vane',
        'The last time people heard what the halls could do, the powerful took notes and the people below paid. You have what I can teach. Who else should hear it?', state, 'disposition', () => [
          { id: 'teach', label: 'Teach the safe cuts in public', note: 'More voices, less control', line: 'The Foundry lesson will be held with witnesses.', effect: () => { sway(6); stands([['traders', 7]]); record('vane', 5, 'teaching'); } },
          { id: 'keep', label: 'Keep the cuts with the people who use the mains', note: 'Control, but fewer witnesses', line: 'The cuts stay with pump crews.', effect: () => { sway(-6); stands([['syndicate', 5]]); record('vane', 8, 'teaching'); } },
        ]),
    ] },
    { title: 'The Quiet War: The Drowning', reward: 720, steps: () => [
      use('Ask Vane what happened below the Foundry', vane, 'Hear Vane’s account', s => {
        converse([
          ['Vane', 'I used to tell people we stopped the mains so the Meter could no longer listen into private rooms. That is only half of what happened. We knew the lower levels would take the pressure. I was one of the people who agreed.', 'Did people know?'],
          ['Vane', 'The families below the Foundry were never asked. Afterwards we said a public explanation could teach the next authority to listen. It was easier to keep silent than face the families. I can tell you my account of the Drowning; I cannot tell you what every Listener knew.', 'Then there has to be an answer now.'],
        ], () => { state().truth = 1; note('Vane’s account of the Drowning: the order shut the mains to stop the listening. Nobody asked the Floor.'); s.done = true; });
      }),
      use('Ask Tamsin how survivors can be heard', tamsin, 'Talk to Tamsin', s => {
        converse([['Tamsin', teachingRecall()+' Before the hearing, those families need streets where they can come out without a warrant being written against them.', 'Open the streets for the hearing.']], () => { s.done = true; });
      }),
      ...TOWNS_A.map(town),
    ] },
    { title: 'The Quiet War: The Last Violet Flag', reward: 880, steps: () => [
      ...TOWNS_B.map(town),
      listen(council, 'Hale', 'You have the doors. People still need water in the pipes. The Quiet Office captain intends to make your public count an example. They went below the Foundry. The new hall.', 'The Counterweight.'),
    ] },
    { title: 'The Quiet War: A Public Count', reward: 1400, steps: () => [
      enter('counterhall', 'the Hall of the Counterweight'),
      fight('Confront the Silencer captain beyond the second grille', 'counterhall', at('counterhall', 'boss'), ['silencer', 'marksman'], {
        label: 'Quiet Office captain', name: 'Captain Levrin', slots: ['guard1', 'guard2'],
        get ally() { return allies(); },
        open: () => G.api.radio('Captain Levrin', 'Have you ever counted the people who would drown if you got your way? I have. The office gives me the number before every shift.'),
        complete: () => G.api.clearHeat(),
      }),
      decide('Set the terms of Veyra’s public count', council, 'The public count',
        'Three mandates are on the desk. The carrier can restore supplies quickly but must answer for its power. The Floor can gain a seat at the table but the change will delay some deliveries. Keeping the Meter can preserve today’s allotments under audit, but the people who signed the old warrants remain in office. Which promise will you ask Veyra to hold?', state, 'ending', () => {
          const s = R.rpgState(), ok = campaignEndingOptions({ align: s.align, ...s.standing, published: dusk(), tamsin: rel.value('tamsin') });
          return Object.entries(END).map(([id, [label, who, _, standing, align]]) => ({
            id, label, note: ok[id] ? who : `Need support from ${who}, or the matching approach in earlier decisions`, off: !ok[id],
            effect: () => { stands(standing); sway(align); record('tamsin', id === 'council' ? 12 : id === 'continuity' ? -5 : 3, 'mandate'); },
          }));
        }),
      valech.testimony(),
      use('Return to Tamsin and hear what the mandate means on Halden', tamsin, 'Talk to Tamsin', s => {
        converse([['Tamsin', mandateRecall()+' The count is posted on the street. People can challenge it in public now; that is a beginning, not a victory we can keep without them.', 'I will return to see how it works.']], () => { s.done = true; });
      }),
    ], done: () => { const e = END[state()?.ending]; if (e) { announce(e[0], e[2]); choose(e[0], 'After the Quiet War', [e[2], valech.epilogue()].filter(Boolean).join(' '), [{ t: 'Keep flying' }], true); } } },
  ];
  const arc = [
    ['tamsin', 'halden', 'Berth Four', {
      intro: 'Berth Four was supposed to take the people from Halden. A clerk told me it was full, but the list at Sovereign Court has missing entries. Compare it with the carrier manifest in Anchorage. I want to know who actually got off Veyra before I ask anyone to come forward.',
      desc: 'Compare the rejected berth register in Sovereign Court with the survivor manifest at Anchorage.',
      clues: [
        ['court', 'terminal', 'Read the Berth Four refusal register at Sovereign Court', 'A berth log with a clerk’s initials shows who was turned away.'],
        ['anchorage', 'spawn', 'Compare the carrier manifest at Anchorage', 'A carrier manifest offers a route to the survivors.'],
      ],
      reply: 'So the refusal was not the end of every story. You found people whose names I thought I had lost. I can ask them what happened without handing their names to the first official who asks.',
    }],
    ['deke', 'patience', 'The Empty Roll', {
      intro: 'I counted hatches, not faces, when the haulers came in. There is a pilot in the Sump lift ledger who never made my roll, and the tally at Anchorage does not name everyone who arrived. Bring both back. A family deserves more than a number scratched into my log.',
      desc: 'Compare the missing pilot’s Sump lift entry with Anchorage’s survivor tally, then return to Deke aboard Long Patience.',
      clues: [
        ['sump', 'spawn', 'Read the missing pilot’s lift entry in the Sump', 'The lift ledger counts the pilot who did not come back.'],
        ['anchorage', 'spawn', 'Check Anchorage’s survivor tally', 'A second tally lists the people who made it onto the hauler.'],
      ],
      reply: 'I can explain the empty berth to their family now. Someone should read the names to them, not just the number. I will do it myself.',
    }],
    ['moth', 'sump', 'A Name Unfiled', {
      intro: 'The Quiet Works list has a name I stopped using a long time ago. I could tell you why, but I want to know whether the record can really identify me first. Compare the entry in the Annex with the old witness at Cross. Please do not mistake a name on a page for permission to use it.',
      desc: 'Compare a restricted subject-list entry in the Quiet Works Annex with testimony at Cross.',
      clues: [
        ['quietannex', 'files', 'Examine the subject-list entry in the Quiet Works Annex', 'A subject-list entry gives a birth name and no consent.'],
        ['cross', 'tea', 'Compare the entry with the witness at Cross', 'An old witness can place that name on the Floor.'],
      ],
      reply: 'They recognise me. That was what I needed to know. Let me decide when I tell the next person who I was; the paper does not give anyone that right.',
    }],
    ['vane', 'tether', 'Three of the Six Cuts', {
      intro: 'I used to check three cuts on my rounds: the Hollow, Still Water, and a tag I threw away in the Silt. I cannot leave the lamp for that long. Trace what remains and tell me what time did to the marks. Knowing where an old cut survives is not knowing why it was made.',
      desc: 'Inspect three existing marks in the Hollow, Still Water and the Silt, then report back to Vane at Tether Spire.',
      clues: [
        ['hollow', 'echo2', 'Inspect the worn mark in the Hollow', 'The Hollow’s cut still carries the wear of a hand.'],
        ['stillwater', 'echo', 'Inspect the stream-worn mark at Still Water', 'The stream has rounded the Still Water cut without erasing it.'],
        ['silt', 'spawn', 'Find the wheel’s tag in the Silt', 'The wheel’s tag identifies the cut Vane once threw into the Silt.'],
      ],
      reply: 'The Silt wheel brought the last one back. I thought the marks had gone with their keepers. Thank you for recording what is actually there, not what I hoped would be there.',
    }],
  ];
  const jobs = {};
  for (const [id, home, title, {intro: briefing, desc, clues, reply}] of arc) {
    jobs['vc_' + id] = () => {
      const official = named(id, home), who = { tamsin: 'Tamsin', deke: 'Deke', moth: 'Moth', vane: 'Vane' }[id];
      const finder = ([pl, spot, objective, line]) => read(objective, at(pl, spot), 'Examine the lead', line);
      const intro = H.talkNpc
        ? H.talkNpc(id, 'Ask ' + who + ' about the records', [[who, briefing, 'I’ll look.']], { cp: true })
        : listen(official, who, briefing);
      const steps = [intro, ...clues.flatMap(clue => [...(clue[0] === 'quietannex' ? [enter('quietannex', 'the Quiet Works Annex')] : []), finder(clue)])];
      const close = opt => converse([[who, reply, 'That is your choice.']], opt);
      // Deke lives in orbit; the native named dialogue handles that zone.
      if (id === 'deke' && H.talkNpcChoice) steps.push(H.talkNpcChoice(id, 'Bring Deke the roll', close, () => companions()?.[id], key => {
        if (companions() && !companions()[id]) { companions()[id] = key; record(id, key === 'kept' ? 28 : 10, 'personal'); }
      }));
      else steps.push(decide('Report what the records actually say', official, who, reply, companions, id, () => [
        { id: 'kept', label: 'Keep their confidence and ask for help', note: 'An ally who can cover the last fight', effect: () => record(id, 28, 'personal') },
        { id: 'released', label: 'Leave the decision with them', note: 'A relationship, not an obligation', effect: () => record(id, 10, 'personal') },
      ]));
      return { title, reward: 375, desc, steps: () => steps };
    };
  }
  // A small post-campaign callback: the mandate has practical consequences in
  // Halden, and the player may decline to decide without losing any progress.
  const liftRecord = {
    totals: { label: 'Post the totals without household names', line: 'The queue can check the numbers without handing anyone a list of addresses. We will have to find other ways to challenge a missing entry.', standing: [['traders', 3]], trust: 4 },
    witnesses: { label: 'Let willing households sign their own testimony', line: 'Nobody signs for a neighbour. We may get fewer names, but the ones on the board can stand up in their own words.', standing: [['kindling', 3]], trust: 6 },
  };
  const liftContext = {
    charter: 'The carrier has promised new lift allocations, and the dock wants proof that its charter reaches Halden.',
    council: 'The new Floor delegate wants to take Halden’s late deliveries to the council, but has only a stack of anonymous complaints.',
    continuity: 'The Meter has kept the lifts running. Its new auditor wants a public record of the deliveries that still arrive late.',
  };
  const liftReady = () => G.story >= ACT_I_END + DEF.length && Object.hasOwn(liftContext, state()?.ending);
  function liftMeeting() {
    if (!liftReady()) return;
    const s = state(), previous = liftRecord[s.liftRecord];
    if (previous) {
      return converse([['Tamsin', previous.line + ' The board is posted. If the lifts miss another delivery, we have somewhere to start.', 'I’ll look in on the neighbourhood.']]);
    }
    choose('Tamsin', 'The lift noticeboard', liftContext[s.ending] + ' I have the delivery figures and a packet of testimony. Some families still fear their names on a list. What should we put on the public board?', [
      ...Object.entries(liftRecord).map(([id, option]) => ({ t: option.label, f: () => {
        // Guard stale/duplicate callbacks and do not pay campaign rewards again.
        if (!liftReady() || state() !== s || s.liftRecord) return;
        s.liftRecord = id;
        stands(option.standing); record('tamsin', option.trust, 'lift-record');
        note('Halden lift noticeboard: ' + option.label + '. ' + option.line);
        G.api.save();
        converse([['Tamsin', option.line, 'Let’s see if the next delivery is on time.']]);
      } })),
      { t: 'Let me think about it' },
    ]);
  }
  return {
    chapters: DEF, jobs,
    options(id) {
      const v = valech.options(id);
      const flags = G.flags;
      if (liberationSceneReplayOptions(id, G).length) v.push({
        t: 'Review Liberation story scenes',
        f: () => {
          if (G.flags !== flags) return;
          const scenes = liberationSceneReplayOptions(id, G);
          if (scenes.length) choose('Liberation of Veyra', 'Chapter scenes', 'Choose a scene to watch again.', [...scenes, { t: 'Leave' }]);
        },
      });
      if (id === 'tamsin' && liftReady()) v.push({ t: state()?.liftRecord ? 'Ask about the lift noticeboard' : 'Help Tamsin with the lift noticeboard', note: 'After the Quiet War', f: liftMeeting });
      if (id === 'hale' && state()?.ending && valech.epilogue()) v.push({ t: 'How is the receipt settlement working?', note: 'Public-count consequence', f: valech.recap });
      return v;
    },
    start() {
      if (G.story !== ACT_I_END || !G.flags.won || !G.flags.hush || state()?.started) return false;
      G.flags.veyraCampaign = { started: 1 }; return true;
    },
    ready: () => G.story === ACT_I_END && !!G.flags.won && !state()?.started,
    personal: id => arc.some(([who]) => who === id) && !!state()?.metVane && !companions()?.[id] &&
      (id !== 'moth' || (G.flags.ug?.ch || 0) >= 5) && (id !== 'vane' || !!state()?.stillwater),
    greeting: id => {
      const ending = END[state()?.ending];
      if (ending && ['tamsin', 'deke', 'odessa', 'hale'].includes(id)) return `People are reading the terms of ${ending[0]} at the lifts. Everyone has a different line they want changed.`;
      return null;
    },
  };
}
