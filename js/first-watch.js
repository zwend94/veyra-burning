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
    text: paid() ? (f.watchPublic === true
      ? 'Six damp signatures. Someone added six dry thumbprints underneath. You filed a public count of 300 departures without publishing the household names. This is not an arrival receipt.'
      : f.watchPublic === false
        ? 'Six damp signatures. The only departure record went to the families; there is no public copy of their names at the fountain. This is not an arrival receipt.'
        : 'Six damp signatures. Someone added six dry thumbprints underneath.') :
      f.watchChart ? 'The Zenith directory confirmed 300 recorded departures. There is no arrival receipt here. Sallow is waiting for the corrected record at Cinder Dock.' :
        'A strip of paper turns in the current. Three ships, a hundred bunks on each. Each boarding entry records 100 people aboard, not just bunks available. The cargo column reads EMPTY; the passenger entries do not. Someone has scratched “Zenith visitor directory” into the brass.',
    opts: [{ t: f.watchSlip ? 'Read the address again' : 'Take a rubbing', note: 'Zenith • visitor directory',
      f() {
        if (!here('halden') || f !== G.flags) return;
        if (paid()) return;
        f.watchSlip = true;
        record(f.watchChart ? 'Find Sallow at Cinder Dock with the corrected departure count.' : 'Zenith visitor directory • three boarding entries, 100 people each. Match the recorded departure total, not an arrival count.');
      } }] });
}

export function census(count) {
  if (!here('zenith') || G.flags.watchSlip !== true || G.flags.watchChart === true || paid()) return;
  if (count !== 300) return 'Rejected. Each of the three ships records one hundred people boarded. Add the three boarding entries; available bunks alone are not evidence of travel.';
  G.flags.watchChart = true;
  record('Lift Nine chart filed • 300 recorded departures, not verified arrivals. Show Sallow at the Cinder Dock freight bar.');
}

export function manifestOptions(id) {
  if (id !== 'bar') return [];
  const f = G.flags;
  // The settled grant remains closed. This is a read-only debrief: older
  // saves with no known choice do not acquire a new record or claim.
  if (paid()) {
    if (typeof f.watchPublic !== 'boolean') return [];
    return [{ t: 'Review Lift Nine record', note: 'Departure record • no further payment', f() {
      if (!here('cinder') || f !== G.flags || !paid() || typeof f.watchPublic !== 'boolean') return;
      const text = f.watchPublic ? (G.story < 4
        ? 'Three hundred recorded departures; no household names on the public tally. The relief wing normally forms with three Finches. Your public copy makes one more pilot’s fee possible, so a fourth Finch is pledged when the wing forms. That is a commitment, not proof of launch or arrival.'
        : 'Three hundred recorded departures; no household names on the public tally. When I still had a relief convoy ahead, a public copy made room to pledge a fourth Finch. Once the convoy had flown, the same filing could support the Kindling instead. The departure tally alone does not tell us whether an escort actually flew, returned, or delivered its passengers.')
        : 'The only departure tally went to the families, and you received the full fee. They decide whether anyone else sees their record. This desk made no extra Finch pledge from a public copy. A private departure record is still not an arrival receipt.';
      ui.choose({name:'Sallow',sub:'Cinder Dock • Lift Nine debrief',text,opts:[{t:'Leave'}]});
    } }];
  }
  return [{ t: 'Ask about Lift Nine', note: f.watchChart ? 'Settle the corrected departure record' : 'Passenger records',
    f() {
      if (!here('cinder') || f !== G.flags || paid()) return;
      const settle = publicCopy => {
        if (!here('cinder') || f !== G.flags || paid() || f.watchChart !== true) return;
        const amount = publicCopy ? 120 : 260;
        const result = grant({ credits: amount }, 'watchManifest');
        if (!result.ok) return ui.toast('Settlement unavailable', 'bad');
        f.watchPublic = publicCopy;
        if (publicCopy && !convoyAhead) addStanding('kindling', 4);
        record(publicCopy ? 'Cinder • posted 300 recorded departures without names. +120 cr. ' + (convoyAhead ? 'Relief Finch pledged.' : 'Kindling +4.') :
          'Cinder • delivered the only departure record to the families. No public escort pledge from this copy. No arrival claim. +260 cr.');
      };
      // the pledged pilot flies First Blood (chapter 3); once that convoy is gone the public copy earns standing instead
      const convoyAhead = G.story < 4;
      ui.choose({ name: 'Sallow', sub: 'Cinder Dock • freight bar',
        text: f.watchChart ? (convoyAhead
          ? 'The freight column says empty. The three boarding entries record 300 departures, and six drivers are still waiting on wages. A public total without household names lets me pay one driver to fly the relief convoy. The wing normally forms with three Finches; the pledge makes a fourth available when it forms. Or take the full fee and give the only copy to the families, so they decide what leaves their hands. Neither choice tells us who arrived.'
          : 'The freight column says empty. The three boarding entries record 300 departures, and six drivers are still waiting on wages. The relief convoy has already flown; a public total without household names earns the Kindling’s support instead. Or take the full fee and give the only copy to the families. Neither choice tells us who arrived.') :
          f.watchSlip ? 'At the Zenith visitor directory, add the recorded boarding entries, not the ship capacity. Then bring the corrected departure total to me; do not certify anyone’s arrival.' : 'Find the copper slips in the fountain at Halden Terrace. Read the boarding entries, compare them at the Zenith visitor directory, and bring the corrected departure record here.',
        opts: f.watchChart === true ? [
          { t: 'Post the count. Keep the names private.', note: convoyAhead ? '120 cr • extra convoy escort' : '120 cr • Kindling +4', f: () => settle(true) },
          { t: 'Give the record to the families.', note: '260 cr', f: () => settle(false) },
        ] : [{ t: 'I’ll look into it.' }] });
    } }];
}
