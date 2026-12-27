// Valech is a civilian logistics commander and material witness, not another
// faction or a source for the Hush. He sets up, but never takes, the vote.
import { G } from './core.js';
import { note } from './journal.js';

const state = () => G.flags.arc?.valech;
const ensure = () => ((G.flags.arc ||= {}).valech ||= {});
const REPORT = {
  witness: 'The pump crews keep their receipts. Each appeal has a named witness and the crews contest delays at the desks. The queue will move more slowly while they learn to do it.',
  public: 'Totals and signatories went up at the lifts. Household names stayed off the boards. People can see who signed, but not always whose application was lost.',
  meter: 'The Meter is processing claims tonight. The appeal copies remain at its desks until the first scheduled audit; nobody outside can examine them yet.',
  declined: 'The assembly heard the admission and sent custody to its next sitting. The witnesses leave with their papers; the dispute remains open.',
};

export function createValech(H, { use, at, named, decide }) {
  const { choose, converse, stands } = H;
  return {
    options: id => id === 'odessa' && G.story >= 1 && G.story < 8 && !state()?.receipt ? [{
      t: 'Read the unacknowledged cargo receipt', note: 'An old workshop dispatch',
      f: () => converse([['Workshop dispatch', 'Dispatch entered. Receipt remains open. Keep the receiver’s copy. — E. Valech', 'Keep a copy.']], () => {
        if (!state()?.receipt) { ensure().receipt = 1; note('A dispatch signed E. Valech is still missing the receiver’s signature.'); G.api.save(); }
      }),
    }] : [],
    live: () => use('Answer the relief relay at Anchorage', at('anchorage', 'spawn'), 'Open the relief channel', s => {
      converse([
        ['Commander Edrin Valech, live', state()?.receipt
          ? 'You kept the receiver’s copy. Good. I can prove it left. I can’t prove it arrived.'
          : 'Edrin Valech. I signed the convoy allocation. I can prove it left. I can’t prove it arrived.', 'Who countersigned it?'],
        ['Valech', 'Same mark, two shifts. The upper desks think that makes two deliveries. The pump crew down below tells me it was one.', 'Show me the lower tally.'],
        ['Valech', 'If the crew can read it back at a hearing, the allocation office will have to answer. If we publish it with their names, that same office will know which doors to open at night.', 'Do not put the household names on that channel.'],
      ], () => { ensure().contact = 1; note('Valech showed me an allocation counted twice at the upper desks; the receiving crew only saw it once.'); s.done = true; });
    }, { done: () => state()?.contact === 1 }),
    testimony: () => decide('Hear Valech’s testimony and settle custody of the receipts', named('hale', 'court'), 'Edrin Valech, called as a witness',
      'Hale reads the duplicate allocation into the count. Valech lays down the receiving copy. “The exception is mine. It was temporary twice. The second signature is the one I don’t have an excuse for.” You can settle custody without endorsing any government.',
      ensure, 'custody', () => [
        { id: 'witness', label: 'Let witnesses keep their own copies', note: 'Case-level appeals, slower processing', line: REPORT.witness, effect: () => stands([['traders', 3]]) },
        { id: 'public', label: 'Publish totals and signatories, not names', note: 'Public scrutiny, weaker individual review', line: REPORT.public, effect: () => stands([['kindling', 3]]) },
        { id: 'meter', label: 'Grant Meter custody until the first audit', note: 'Immediate processing, delayed scrutiny', line: REPORT.meter, effect: () => stands([['dominion', 3]]) },
        { id: 'declined', label: 'Defer custody to the next public sitting', note: 'Do not lock the choice to a government', line: REPORT.declined },
      ]),
    epilogue: () => REPORT[state()?.custody] || null,
    recap: () => {
      const line = REPORT[state()?.custody];
      if (line) choose('Hale', 'Public count: receipts', line, [{ t: 'Leave' }]);
    },
  };
}
