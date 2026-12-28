// Optional freight trail. Each stop is a native interaction and remains usable
// after Act One. Nothing here completes a story step or starts a second job.
import { G } from './core.js';
import { note } from './journal.js';
import { grant } from './commerce.js';
import { audio } from './audio.js';
import { ui } from './ui.js';
import { addStanding } from './rpg.js';

const here = id => G.mode === 'foot' && G.player?.alive && G.api.dockedAt() === id;
const paid = () => !!G.flags.granted?.watchManifest;
function record(text) {
  note(text); audio.sfx('ring'); G.api.save(); ui.toast(text, 'good');
}

export function fountainSlip() {
  if (!here('halden')) return;
  const f = G.flags;
  ui.choose({ name: 'Lift Nine', sub: 'Halden • dispatch fountain',
    text: paid() ? 'Six damp signatures. Someone added six dry thumbprints underneath.' :
      'A strip of paper turns in the current. Three ships. A hundred bunks on each. The ink on the cargo line reads EMPTY. Someone has scratched a forwarding address into the brass.',
    opts: [{ t: f.watchSlip ? 'Read the address again' : 'Take a rubbing', note: 'Zenith • visitor directory',
      f() {
        if (!here('halden') || f !== G.flags) return;
        if (paid()) return;
        f.watchSlip = true;
        record(f.watchChart ? 'Find Sallow at Cinder Dock with the corrected count.' : 'Zenith directory • three ships, a hundred bunks each. Match the passenger total.');
      } }] });
}

export function census(count) {
  if (!here('zenith') || G.flags.watchSlip !== true || G.flags.watchChart === true || paid()) return;
  if (count !== 300) return 'Rejected. Each of the three ships has a full deck of one hundred bunks.';
  G.flags.watchChart = true;
  record('Lift Nine chart filed • show Sallow at Cinder Dock the corrected count.');
}

export function manifestOptions(id) {
  if (id !== 'bar' || paid()) return [];
  const f = G.flags;
  return [{ t: 'Ask about Lift Nine', note: f.watchChart ? 'Settle the missing manifest' : 'Passenger records',
    f() {
      if (!here('cinder') || f !== G.flags || paid()) return;
      const settle = publicCopy => {
        if (!here('cinder') || f !== G.flags || paid() || f.watchChart !== true) return;
        const amount = publicCopy ? 120 : 260;
        const result = grant({ credits: amount }, 'watchManifest');
        if (!result.ok) return ui.toast('Settlement unavailable', 'bad');
        f.watchPublic = publicCopy;
        if (publicCopy && !convoyAhead) addStanding('kindling', 4);
        record(publicCopy ? 'Cinder • posted the count without names. +120 cr. ' + (convoyAhead ? 'Relief Finch pledged.' : 'Kindling +4.') :
          'Cinder • delivered the only copy to the families. +260 cr.');
      };
      // the pledged pilot flies First Blood (chapter 3); once that convoy is gone the public copy earns standing instead
      const convoyAhead = G.story < 4;
      ui.choose({ name: 'Sallow', sub: 'Cinder Dock • freight bar',
        text: f.watchChart ? 'I know six drivers whose wages are still frozen. Post the count here and I can pay one of them to fly relief. Or take the full fee and put the only copy in their hands.' :
          f.watchSlip ? 'Use a visitor directory on Zenith. The manifest counts passengers, not ships.' : 'Find the copper slips in the fountain at Halden Terrace. Bring the corrected record back here.',
        opts: f.watchChart === true ? [
          { t: 'Post the count. Keep the names private.', note: convoyAhead ? '120 cr • extra convoy escort' : '120 cr • Kindling +4', f: () => settle(true) },
          { t: 'Give the record to the families.', note: '260 cr', f: () => settle(false) },
        ] : [{ t: 'I’ll look into it.' }] });
    } }];
}
