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

// Exercise the actual native callback, not just the pure selector. The
// chapter is constructed before the decision, and the existing interaction
// callback must read the decided value (including when resumed from JSON).
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c);}`));
const noop = () => {}, any = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()),
  apply: () => any(), construct: () => any(), set: () => true,
});
Object.assign(globalThis, { document: any(), window: globalThis,
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  matchMedia: () => ({ matches: false, addEventListener: noop }),
  requestAnimationFrame: noop, AudioContext: function () { return any(); }, addEventListener: noop });
const { G, V3 } = await import('../js/core.js');
const { log } = await import('../js/journal.js');
const { createVeyraUnderground } = await import('../js/veyra-underground.js');
G.zone = 'city';
G.flags = { ug: { ch: 8, witness: 'records', pillar: 'floor' } };
G.api = { onFoot: () => true, playerPos: () => V3(0, 0, 0), npcPos: () => V3(0, 0, 0) };
let offered, spoken;
const ug = createVeyraUnderground({
  step: (text, config) => ({ text, ...config }),
  converse: (lines, done) => { spoken = lines; done(); },
  choose: (speaker, title, line, opts) => { offered = opts; },
  toast: noop, stands: noop, sway: noop, banner: noop, uiOpen: () => false,
});
const steps = ug.jobs.ug9().steps();
function interact(step) {
  let handle;
  const state = { d: {}, done: false };
  step.tick(state, { interact: entry => (handle = entry) });
  assert(handle?.f, 'native step created a reachable ordinary interaction');
  handle.f();
  return state;
}
const vote = interact(steps[2]);
const protect = offered.find(o => o.t.includes('name out of the file'));
assert(protect && !protect.off);
const logBefore = log().length;
protect.f();
assert.equal(G.flags.ug.dannet, 'protected');
assert.equal(vote.done, true);
assert.equal(log().length, logBefore + 1);
assert.match(log().at(-1).text, /testimony protected/);
assert.doesNotMatch(log().at(-1).text, /Dannet/);
protect.f();
assert.equal(log().length, logBefore + 1, 'duplicate stale callback cannot duplicate journal evidence');
assert.equal(interact(steps[3]).done, true);
assert.match(spoken[0][1], /without the lamp fitter’s name/);
assert.doesNotMatch(spoken[0][1], /Dannet/);
G.flags = JSON.parse(JSON.stringify(G.flags));
const resumed = ug.jobs.ug9().steps();
assert.equal(interact(resumed[3]).done, true);
assert.match(spoken[0][1], /without the lamp fitter’s name/);
G.flags = { ug: { ch: 12, ending: 'treaty', spratWitness: 'released' } };
assert.match(ug.greeting('sprat'), /do not owe anyone/);
assert.notEqual(ug.greeting('sprat'), ug.greeting('vessa'));
console.log('Native chapter-nine callback: saved protected choice, once-only journal, same-stage immediate acknowledgment, JSON resume and contact-specific return passed.');
