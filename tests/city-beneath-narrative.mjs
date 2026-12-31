import assert from 'node:assert/strict';
import { undergroundVoice, undergroundGreeting } from '../js/veyra-underground-voice.js';

// These are existing Format-2 choice values, not new flags.
const cases = [
  ['tallant', 'leadsFirst', ['hand', 'choir']],
  ['hand-parley', 'witness', ['sprat', 'records']],
  ['choir-parley', 'witness', ['sprat', 'records']],
  ['annex-choice', 'parley', ['floor', 'syndicate', 'kindling']],
  ['venn-evidence', 'evidence', ['schedule', 'subjects', 'staff']],
  ['hessel-custody', 'venn', ['release', 'detain']],
  ['pillar-choice', 'hearing', ['share', 'seal', 'sell']],
  ['lusk-vote', 'pillar', ['floor', 'kindling', 'syndicate']],
  ['tallant-vote', 'witness', ['sprat', 'records']],
  ['vessa-vote', 'dannet', ['named', 'protected']],
  ['lift-decision', 'spratWitness', ['kept', 'released']],
  ['damper-decision', 'lift', ['hold', 'isolate', 'yield']],
  ['vessa-final', 'dannet', ['named', 'protected']],
  ['sprat-page', 'witness', ['sprat']],
];
let variants = 0;
for (const [scene, key, values] of cases) {
  const legacy = undergroundVoice(undefined, scene);
  assert.equal(typeof legacy, 'string');
  assert.equal(undergroundVoice({ [key]: 'not-a-save-choice' }, scene), legacy);
  const lines = new Set([legacy]);
  for (const value of values) {
    const state = Object.freeze({ [key]: value });
    const before = JSON.stringify(state);
    const voice = undergroundVoice(state, scene);
    assert(voice.length > 30, `${scene}/${value}`);
    assert(!lines.has(voice), `${scene}/${value} must acknowledge the decision`);
    lines.add(voice);
    assert.equal(JSON.stringify(state), before);
    // A genuine JSON save/reload does not alter authored context.
    assert.equal(undergroundVoice(JSON.parse(before), scene), voice);
    variants++;
  }
}
assert.equal(undergroundVoice({}, '__unknown__'), null);
assert.match(undergroundVoice({ parley: 'syndicate' }, 'annex-choice'), /Brass Hand cover/);
assert.match(undergroundVoice({ evidence: 'subjects' }, 'venn-evidence'), /not the right to repeat/);
for (const scene of ['vessa-vote','vessa-final']) {
  assert.match(undergroundVoice({ dannet: 'named' }, scene), /Dannet/);
  assert.doesNotMatch(undergroundVoice({ dannet: 'protected' }, scene), /Dannet/);
}
const contacts = ['vessa','dessa','sprat','lusk'];
const endings = ['bell','treaty','floor'];
const returns = new Set();
for (const ending of endings) {
  for (const id of contacts) {
    assert.equal(undergroundGreeting({ ch: 11, ending }, id), null);
    const state = Object.freeze({ ch: 12, ending });
    const line = undergroundGreeting(state, id);
    assert(line && !returns.has(line), `${ending}/${id}`);
    returns.add(line);
    assert.equal(undergroundGreeting(JSON.parse(JSON.stringify(state)), id), line);
    assert.equal(undergroundGreeting({ ch: 12, ending }, 'missing'), null);
  }
  const legacy = undergroundGreeting({ ch: 12, ending }, 'sprat');
  const kept = undergroundGreeting({ ch: 12, ending, spratWitness: 'kept' }, 'sprat');
  const released = undergroundGreeting({ ch: 12, ending, spratWitness: 'released' }, 'sprat');
  assert.doesNotMatch(legacy, /own terms|owe anyone/);
  assert.match(kept, /own terms/);
  assert.match(released, /do not owe anyone/);
  assert.notEqual(kept, released);
}
assert.equal(undergroundGreeting({ ch: 12, ending: '__unknown__' }, 'vessa'), null);
console.log(`Verified ${variants} saved-decision dialogue variants, ${returns.size} distinct ending/contact returns, legacy fallbacks, witness consent and JSON persistence without state mutation.`);
