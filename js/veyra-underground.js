// The City Beneath, chapters 2–12. Chapter 1 and its Registry holder remain
// in underground.js. These make ordinary seeded jobs, not a second runner.
import { G } from './core.js';
import { note } from './journal.js';
import * as R from './rpg.js';
import * as rel from './relations.js';
import { campaignTools } from './veyra-campaign-tools.js';
import { undergroundVoice, undergroundGreeting } from './veyra-underground-voice.js';

const U = () => (G.flags.ug ||= {});
const ENDS = {
  bell: ['The Bell', 'The damper is dead. The Footings flood when the channel swings. The people you brought up to the lift can hear the bell. They can also see the water coming.', [['kindling', 16], ['traders', -12]], -8],
  treaty: ['The Quiet Treaty', 'The damper keeps a limited licence and the Floor gets a seat in the count. Hessel stays behind the sealed listening chamber. Dannet’s choice goes into the record with yours.', [['traders', 16], ['dominion', 9], ['syndicate', -8]], 8],
  floor: ['The Floor Stands', 'The Floor shuts the supply lift on its own terms. The Syndicate keeps the border. Lift crews name the price of anything from above, including a way up.', [['syndicate', 17], ['traders', 8], ['kindling', -8], ['dominion', -9]], 2],
};
const chapter = [
  null, null,
  ['The Long Drain', 310, 'Read the Hand and Choir ledgers in your chosen order and trace the scrip.'],
  ['Ledger of the Low', 320, 'Walk the pump survey and decide whether Sprat comes along.'],
  ['A Seat at the Table', 350, 'Bring the claims to Lusk and make one workable agreement.'],
  ['The Quiet Works', 470, 'Investigate the Quiet Works Annex by its service aisle, signed papers or the guarded intake; choose one record to take to Archivist Venn.'],
  ['Archivist Venn', 410, 'Find out what Venn calls consent, then choose her fate.'],
  ['Hear the Door', 490, 'Reach the real Listener echo and learn what Hessel can translate.'],
  ['Ground Truth', 540, 'Break the cordon around the Footings pillar and decide who keeps it.'],
  ['The Floor Votes', 480, 'Bring the proof to the Floor and let Dannet decide whether to be named.'],
  ['Last Lift Down', 630, 'Hold the approach for the last crew and choose who can use the supply lift.'],
  ['The Bell', 780, 'Return through the Annex and decide whether the damper sings, is licensed, or is cut off.'],
  ['Floor and Sky', 400, 'Walk the new boundary and tell the people who will live with the answer.'],
];
const contacts = {
  2: s => s.holder === 'kindling' ? 'dessa' : s.holder === 'syndicate' ? 'lusk' : 'vessa',
  3: () => 'tallant', 4: () => 'lusk', 5: () => 'dessa', 6: () => 'lusk', 7: () => 'hessel',
  8: () => 'dessa', 9: () => 'vessa', 10: () => 'mabry', 11: () => 'hessel', 12: () => 'vessa',
};
export function createVeyraUnderground(H) {
  const C = campaignTools(H), { at, named, read, listen, use, decide, wait, enter, fight } = C;
  const { choose, converse, toast, stands, sway, banner } = H;
  const tallant = named('tallant', 'silt'), vessa = named('vessa', 'silt'), sprat = named('sprat', 'silt');
  const lusk = named('lusk', 'deeps'), dessa = named('dessa', 'footings'), hessel = named('hessel', 'stillwater');
  const choir = named('saffi', 'sumpward'), hand = named('tarrow', 'stillwater'), ann = k => at('quietannex', k);
  const ford = at('cross', 'spawn'), den = at('footings', 'den'), damper = ann('damper');
  const say = scene => undergroundVoice(U(), scene);
  const listenNow = (f, who, scene, reply = 'Go on') => use(`Speak to ${who}`, f, `Talk to ${who}`, step => {
    converse([[who, say(scene), reply]], () => { step.done = true; });
  });
  const choice = (id, label, note, standing, align, effect, line) => ({
    id, label, note, line,
    effect: () => { if (standing) stands(standing); if (align) sway(align); effect?.(); },
  });
  function ledger(which) {
    const other = which ? 'choir' : 'hand';
    const key = () => which ? other === U().leadsFirst ? 'hand' : 'choir' : U().leadsFirst || 'hand';
    const to = () => (key() === 'hand' ? hand() : choir());
    return use(which ? 'Read the other faction’s ledger across the long drain' : 'Read the ledger in the territory you picked first',
      to, 'Compare the scrip', s => {
        const k = key(), name = k === 'hand' ? 'Ambrose Tarrow' : 'Saffi Corrow';
        const line = k === 'hand' ? 'Not our money. We would have charged to carry it. The Ratchets were paid before the names went off the wall.' :
          'The stamp is Dominion. The Hand did not sing the lamp out. Someone paid for a hush we do not know how to make.';
        converse([[name, line, 'Leave the ledger here.']], () => { note(line); s.done = true; });
      });
  }
  const pressure = (label, pos, id) => read('Trace the working line through Culvert Cross', pos, label,
    [null, 'Pump 1: a shift ended and a lamp name vanished at the same mark. Keep the tag beside the reading.', 'Pump 2: the same interruption appears here. These are two readings of a matched interruption, not proof of how many people were taken.', 'Pump 3: a third pressure mark agrees with the first two. Bring the pattern to the parley; the logs show a connection, not who authorized it.'][id]);
  const hall = () => !!G.flags.deepl?.echo;
  function lampIngress() {
    return use('Take the service aisle and turn off the intake lamp', ann('service'), 'Isolate the intake lamp', s => {
      if (G.heat >= 1) return toast('The alarm is still on. Lose the patrol before using the service aisle.');
      note('The intake moves to its night log. The listening room is accessible.'); s.done = true;
    }, { done: () => U().ingress !== 'service' });
  }
  function holdLift() {
    const k = fight('Hold the Footings lift approach while the last crew crosses', 'footings', den, ['trooper', 'bulwark', 'trooper'], {
      label: 'Lift interception', get ally() { return U().spratWitness === 'kept' ? 'rebel' : null; },
      open() { G.api.radio('Dessa', U().spratWitness === 'kept' ? 'The lookout gave us a warning. One cage left. Keep the approach clear until it goes.' : 'One cage left. Keep them off the landing until it goes.'); },
      complete: () => G.api.clearHeat(),
    });
    return k;
  }
  const defs = {
    2: () => [
      decide('Choose which territory to cross first', ford, 'Tace Dray',
        'Two crews blame each other. The missing fitters did not leave a forwarding address. I want to know who paid the Ratchets and who can call another cage if we bring somebody home. Which ledger shall we read first?', U, 'leadsFirst', () => [
          choice('hand', 'Read the Hand ledger first', 'Hand witnesses see you approach them first', [['syndicate', 3]], -2),
          choice('choir', 'Read the Choir ledger first', 'Choir witnesses see you approach them first', [['traders', 3]], 2),
        ]),
      ledger(0), ledger(1),
      read('Compare both ledgers at the Culvert Cross rail', ford, 'Trace the seal', 'The same Dominion scrip paid the Ratchets. Neither the Hand nor the Choir signed the order.'),
    ],
    3: () => [
      listenNow(tallant, 'Odo Tallant', 'tallant'),
      ...[1, 2, 3].map(n => pressure(`Read pump ${n}`, at('cross', `pump${n}`), n)),
      decide('Decide whether Sprat comes to the parley', sprat, 'Sprat',
        'I know which path does not flood. I know the names on the tags. I can help you read them, or you can take the papers without me. Either way, the names still belong to the people on them.', U, 'witness', () => [
          choice('sprat', 'Ask Sprat to help with the ledgers', 'Sprat comes as a witness', null, 3, () => rel.nudge('sprat', 25, 'ug:ledgers')),
          choice('records', 'Keep Sprat out of the hearing', 'Carry the papers yourself', null, -2, () => rel.nudge('sprat', -5, 'ug:ledgers')),
        ]),
    ],
    4: () => [
      listenNow(hand, 'Ambrose Tarrow', 'hand-parley'),
      listenNow(choir, 'Saffi Corrow', 'choir-parley'),
      decide('At Lusk’s table, back a rescue agreement', lusk, 'Corvina Lusk',
        'The Floor knows the missing by name. The Syndicate can hold a crossing, for a price. The Kindling can bring tools and will ask us for a favor later. Ask one first; do not confuse its help with all the answers.', U, 'parley', () => [
          choice('floor', 'Let the Floor keep the list', 'More witnesses, fewer guns', [['traders', 8]], 4),
          choice('syndicate', 'Buy the Syndicate’s cover (120 cr)', 'Brass Hand passage', [['syndicate', 9]], -2, () => { G.credits -= 120; }),
          choice('kindling', 'Ask Tace to cut an opening', 'Tools and a debt', [['kindling', 9]], -4),
        ].map(o => o.id === 'syndicate' ? { ...o, off: G.credits < 120 } : o)),
    ],
    5: () => [
      decide('Choose how to get into the Quiet Works', C.door('quietannex'), 'Tace Dray',
        say('annex-choice'), U, 'ingress', () => [
          choice('service', 'Use the service aisle', 'Follow the lamp cable', null, 3),
          { ...choice('papers', 'Present signed relief papers', 'Requires Dominion tolerance or Brass Hand cover', [['traders', 2]], 0), off: R.rpgState().standing.dominion < -14 && U().parley !== 'syndicate' },
          choice('fight', 'Clear the intake', 'Live encounter', null, -4),
        ]),
      enter('quietannex', 'the Quiet Works Annex'),
      lampIngress(),
      fight('Clear the Quiet Works intake guards', 'quietannex', ann('intake'), ['trooper', 'bulwark', 'officer'], {
        slots: ['guard1', 'guard2', 'guard3'], skip: () => U().ingress !== 'fight', complete: () => G.api.clearHeat(),
      }),
      use('Hear Dannet’s intake recording from the files', ann('files'), 'Play the intake slip', s => {
        converse([['Dannet Rove', 'They asked what I heard, not what I knew. The room went on listening after they had gone. I heard more than one person breathe, but I could not see who else was there.', 'We need a record that can answer that.']], () => { s.done = true; });
      }),
      decide('Choose which evidence leaves the Annex', ann('files'), 'Quiet Works files',
        'Three records are open on the intake shelf; there is time to copy only one during this lamp cycle. The schedule is a clock, the subject list names people, and the staff roster records offices and signatures. Each answers a different question. None proves who consented or who returned home.', U, 'evidence', () => [
          choice('schedule', 'Take the damper schedule', 'Operating times; no occupant identities', [['kindling', 4]], 0, null, 'Quiet Works: retain the damper schedule as evidence of its operation.'),
          choice('subjects', 'Take the subjects’ list', 'Private names; not consent to disclose', [['traders', 4]], 3, null, 'Quiet Works: retain the list privately; its presence is evidence, not consent to publish.'),
          choice('staff', 'Take the staff roster', 'Signed offices; testimony still required', [['syndicate', 4]], -3, null, 'Quiet Works: retain the signed staff roster; responsibility still needs testimony.'),
        ]),
    ],
    6: () => [
      enter('quietannex', 'the Quiet Works Annex'),
      use('Hear the archivist’s account in the reading room', ann('venn'), 'Speak to Maren Venn', s => {
        converse([
          ['Maren Venn', say('venn-evidence'), 'What if the choice was a room or the street?'],
          ['Maren Venn', say('venn-followup'), 'The record must leave room for a witness.'],
        ], () => { s.done = true; });
      }),
      decide('Decide whether Venn leaves the Annex', ann('venn'), 'Maren Venn',
        'I will testify if I can leave. If you hold me here, the archive will say I disappeared and put another name over my desk. You have the choice I wrote into the forms.', U, 'venn', () => [
          choice('release', 'Release on condition of testimony', 'A witness who can speak', [['dominion', 6], ['traders', 3]], 5, null, 'Maren Venn: released on condition of testimony, not declared innocent.'),
          choice('detain', 'Hold Venn for a public hearing', 'Evidence in custody', [['kindling', 6], ['dominion', -8]], -5, null, 'Maren Venn: held for a public hearing; her testimony is not presumed.'),
        ]),
    ],
    7: () => [
      listenNow(hessel, 'Hessel', 'hessel-custody'),
      wait('Use Push, Pull and the Hush Leap to reach Still Water’s echo', at('stillwater', 'echo'), 'Still Water echo',
        hall, { sub: () => !G.flags.hush ? 'Complete What the Noise Hides, the Hush calling at the Sump' : 'Use the actual hall path and cross the final gap' }),
      use('Return to Hessel and hear the record', hessel, 'Ask Hessel to translate', s => {
        converse([
          ['Hessel', 'The authority listened through the mains. The Listeners closed the mains deliberately. The order knew who was below the Foundry. The order did not ask them.', 'And the damper?'],
          ['Hessel', 'It can be heard from here. If you drive the channel the other way it will stop. The water will not stop with it.', 'Record that part too.'],
        ], () => { note('Hessel translated the record of the Drowning and the damper’s reverse channel.'); s.done = true; });
      }),
      decide('Decide how to safeguard the way of hearing', hessel, 'Hessel',
        'I can translate what the hall records, not promise what a person will do with it. A public witness can contest the reading, a sealed copy can be kept here, or a broker can ask terms for it. Who should hold it?', U, 'hearing', () => [
          choice('share', 'Share it with a public witness', 'A public witness can contest the reading', [['traders', 7]], 5),
          choice('seal', 'Seal it with Hessel', 'Hessel holds the only copy', [['dominion', 3]], 1),
          choice('sell', 'Give the Choir broker the only copy', 'The broker can bargain with the only copy', [['syndicate', 8]], -5),
        ]),
    ],
    8: () => [
      fight('Break the cordon by the Footings pillar', 'footings', den, ['officer', 'marksman', 'trooper'], { label: 'Pillar detachment', complete: () => G.api.clearHeat() }),
      read('Check the feed below the pillar', at('footings', 'lamp3'), 'Check the second feed', 'The second heart takes its pressure from the pillar line. It can be supervised without being owned.'),
      decide('Decide who guards the feed', dessa, 'Dessa',
        say('pillar-choice'), U, 'pillar', () => [
          choice('floor', 'Let the Floor hold it', 'Accountable to the lamps', [['traders', 8]], 5),
          choice('kindling', 'Give Tace the watch', 'Kindling crews', [['kindling', 8]], -2),
          choice('syndicate', 'Give the Hand the watch', 'Control of the crossings', [['syndicate', 8]], -3),
        ]),
    ],
    9: () => [
      listenNow(lusk, 'Corvina Lusk', 'lusk-vote'),
      listenNow(tallant, 'Odo Tallant', 'tallant-vote'),
      decide('Hear what Dannet wants at the Footings', dessa, 'Dannet Rove',
        'I want my name to stay mine. I can speak in the room, or you can enter the testimony with the name omitted. Tell me if you think the room is unsafe; do not write that I agreed to something I never heard.', U, 'dannet', () => [
          choice('named', 'Invite Dannet to speak for himself', 'Named testimony', [['traders', 7]], 4, null, 'Floor vote: invited named testimony in the witness’s own words.'),
          choice('protected', 'Keep the lamp fitter’s name out of the file', 'Private witness', [['kindling', 3]], -2, null, 'Floor vote: testimony protected; the witness’s name stays out of the record.'),
        ]),
      listenNow(vessa, 'Vessa', 'vessa-vote'),
    ],
    10: () => [
      holdLift(),
      decide('Set the rules for the last supply cage', dessa, 'Dessa',
        say('lift-decision'), U, 'lift', () => [
          choice('hold', 'Hold open the public lift', 'Keep access for the Floor', [['traders', 8]], 5, null, 'Last Lift Down: public access is the standing commitment.'),
          choice('isolate', 'Isolate the Quiet Works feed', 'Keep local exits, lose its intake line', [['syndicate', 6]], -4, null, 'Last Lift Down: local exits remain, separated from the Quiet Works intake.'),
          choice('yield', 'Negotiate passage for the last crew', 'Trade for oversight', [['dominion', 6]], 1, null, 'Last Lift Down: passage for the last crew was negotiated under oversight.'),
        ]),
    ],
    11: () => [
      enter('quietannex', 'the Quiet Works Annex'),
      fight('Get the last Annex detachment off the damper console', 'quietannex', damper, ['officer', 'bulwark', 'wisp'], {
        slots: ['guard1', 'guard2', 'guard3'], label: 'Last Annex detachment', complete: () => G.api.clearHeat(),
      }),
      decide('Set the damper outcome', damper, 'The Quiet Works damper',
        say('damper-decision'), U, 'ending', () => {
          const st = R.rpgState().standing, u = U();
          return Object.entries(ENDS).map(([id, [label, line, standing, align]]) => ({
            ...choice(id, label, id === 'bell' ? 'No lasting damper; water goes into the Footings' : id === 'treaty' ? 'Public oversight' : 'Local autonomy, tighter borders',
              standing, align, () => { G.flags['ug_ending_' + id] = 1; note(line); }),
            note: id === 'bell' ? 'Destroy the damper; water reaches the Footings' : id === 'treaty' ? (st.traders < 12 && u.lift !== 'yield' ? 'Requires Traders standing 12 or negotiated lift passage' : 'Public oversight; listening chamber stays sealed') : (st.syndicate < 10 && u.lift !== 'isolate' ? 'Requires Syndicate standing 10 or isolated lift feed' : 'Local autonomy; tighter borders'),
            off: id === 'bell' ? false : id === 'treaty' ? st.traders < 12 && u.lift !== 'yield' : st.syndicate < 10 && u.lift !== 'isolate',
          }));
        }),
    ],
    12: () => [
      use('Return to the Footings and tell Dessa the result', dessa, 'Tell the lift crew', s => {
        const e = ENDS[U().ending]; if (!e) return toast('Settle the damper first.');
        converse([['Dessa', e[1], 'Tell the tally house too.']], () => { s.done = true; });
      }),
      listenNow(vessa, 'Vessa', 'vessa-final'),
    ],
  };
  const jobs = {};
  for (let n = 2; n < chapter.length; n++) jobs['ug' + n] = () => ({
    title: chapter[n][0], reward: chapter[n][1], desc: chapter[n][2], steps: defs[n],
    win() {
      if ((U().ch || 0) < n) U().ch = n;
      if (n === 12 && ENDS[U().ending]) {
        const [title, line] = ENDS[U().ending]; banner(title, line); note(`${title}: ${line}`);
      }
    },
  });
  jobs.ug_sprat = () => ({
    title: 'The Name on the Other Side', reward: 290, desc: 'Bring the returned strongbox’s witness page to the lamp crew and let Sprat say how it is filed.',
    steps: () => [
      listenNow(sprat, 'Sprat', 'sprat-page'),
      read('Compare the witness page at the tally house', tallant, 'Read the second witness line', 'Ilse Marran is entered as a passenger. Sprat is entered by choice, not by ownership.'),
      listen(dessa, 'Dessa', 'Tell Sprat the lift crews have a way to warn us if someone turns a lamp off again. A person can help without owing anyone a fight.'),
      decide('Give Sprat control of the witness page', sprat, 'Sprat', 'You read the page. Now let me decide which name we use. I can help with a lookout, if we keep the account private. Or I can take the page and owe you nothing. Either way, it must be mine.', U, 'spratWitness', () => [
        choice('kept', 'Keep the page private and ask for lookout help', 'The lamp crew will arrive sooner', [['traders', 3]], 4, () => rel.nudge('sprat', 22, 'ug:box')),
        choice('released', 'Give Sprat the page without asking for more', 'Respect the witness’s terms', null, 3, () => rel.nudge('sprat', 14, 'ug:box')),
      ]),
    ],
  });
  return {
    jobs,
    personal: id => id === 'sprat' && G.flags.ug?.witness === 'sprat' && !!G.flags.silt?.drowned && !G.flags.ug.spratWitness ? 'ug_sprat' : null,
    next(id) { const n = (G.flags.ug?.ch || 0) + 1; return n >= 2 && n <= 12 && contacts[n](G.flags.ug) === id ? 'ug' + n : null; },
    greeting: id => undergroundGreeting(G.flags.ug, id),
  };
}
