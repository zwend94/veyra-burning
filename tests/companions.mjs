// Field companions: gating, state, damage, line pacing and bond caps. The drawn and physical modules are stubbed.
import assert from 'node:assert/strict';
import { register } from 'node:module';
const stubs = { './world.js': 'groundAt,lineClear,moveBody,solid', './combat.js': 'hostile,route,walkable', './people.js': 'animatePerson', './fx.js': 'bolt,sparks,flash', './audio.js': 'audio', './factionlife.js': 'spots' };
register('data:text/javascript,' + encodeURIComponent(`const S=${JSON.stringify(stubs)};export async function resolve(s,c,n){if(s==='three')return{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true};if(c.parentURL?.endsWith('/js/companions.js')&&S[s])return{url:'data:text/javascript,'+encodeURIComponent(S[s].split(',').map(x=>'export const '+x+'=()=>{};').join('')),shortCircuit:true};return n(s,c)}`));
const { G } = await import('../js/core.js'), Rel = await import('../js/relations.js'), C = await import('../js/companions.js'), { CREW } = await import('../js/companion-lines.js'), { upgrade } = await import('../js/saves.js');
const fresh = () => { G.flags = {}; G.joined = false; G.story = 0; };

fresh();
assert.deepEqual(C.read(), { who: null, wait: false, stance: 'close', met: {}, seen: {}, done: {} });
assert.equal(G.flags.crew, undefined, 'reading writes nothing into an old save');
for (const bad of [7, 'x', [], null, { who: 'varro', stance: 9, seen: 4, done: [] }]) { G.flags = { crew: bad }; assert.equal(C.read().who, null); assert.equal(C.read().stance, 'close'); assert.deepEqual(C.read().done, {}); }

// gating: story first, then bond, then one at a time
fresh();
assert.match(C.gate('tamsin'), /does not know/); assert.match(C.gate('deke'), /not in it/); assert.match(C.gate('ilse'), /no reason/);
G.joined = true; assert.match(C.gate('deke'), /ally/);
Rel.nudge('deke', 10, 't'); assert.equal(C.gate('deke'), '');
G.flags.act1 = { route: 1, sanctuaryStep: 1 }; Rel.nudge('ilse', 12, 't'); assert.equal(C.gate('ilse'), '');
G.flags.act1 = { sanctuaryStep: 1 }; assert.match(C.gate('ilse'), /no reason/, 'the older route never met her in Act I');
G.flags.crew = { who: 'tamsin' }; assert.match(C.gate('deke'), /Tamsin is with you/);

// damage: scaled, kneels at zero, takes nothing more, gets up
const m = { hp: 100, max: 200, take: .5, down: 0, since: 9 };
assert.equal(C.wound(m, 40), false); assert.equal(m.hp, 80); assert.equal(C.wound(m, 500), true); assert.equal(m.hp, 0); assert.equal(m.down, C.DOWN);
assert.equal(C.wound(m, 50), false); assert.equal(m.hp, 0); C.recover(m); assert.equal(m.down, 0); assert.equal(m.hp, 120);

// one line per gap; quiet drops it; an answer to the player may come inside the gap
const said = [], v = C.makeVoice((w, t) => said.push(t));
assert.ok(v.say('tamsin', 'rain')); assert.equal(v.say('tamsin', 'night'), null); v.tick(C.GAP - 1); assert.equal(v.say('tamsin', 'night'), null); v.tick(1.1); assert.ok(v.say('tamsin', 'night'));
v.tick(60); assert.equal(v.say('tamsin', 'rain', true), null); assert.ok(v.say('tamsin', 'wait', false, true)); assert.equal(said.length, 3);
for (const id of C.IDS) {
  const lines = Object.entries(CREW[id]).filter(([k]) => !['name', 'verb'].includes(k)).flatMap(([, x]) => (Array.isArray(x) ? x : [x]));
  assert.ok(lines.length >= 14, id); assert.equal(Object.keys(CREW[id]).filter(k => k.startsWith('d:')).length, 8, id);
  assert.equal(new Set(lines.map(String)).size, lines.length, id + ' repeats itself');
}

// bond: each key once, 30 points at most from company
fresh();
let n = 0; while (C.bond('deke', 'walk')) n++; while (C.bond('deke', 'fight')) n++;
assert.equal(n, C.WALK_KEYS + C.FIGHT_KEYS); assert.equal(Rel.value('deke'), 30); assert.ok(!Rel.atLeast('deke', 'confidant'));

// the dialog rows, and a save round trip
fresh(); G.api = {};
const crew = C.createCompanions({ later: f => () => f?.(), running: () => null });
assert.deepEqual(crew.services('varro'), []);
let [row] = crew.services('tamsin'); assert.equal(row.t, 'Walk with me'); assert.equal(row.off, true); assert.match(row.note, /does not know/);
G.joined = true; Rel.nudge('tamsin', 12, 't'); [row] = crew.services('tamsin'); assert.equal(row.off, false);
assert.equal(crew.greet('ilse'), undefined); G.flags.crew = { done: { ilse: 'cracked' } }; assert.equal(crew.greet('ilse'), CREW.ilse.cracked);
assert.deepEqual(Object.keys(crew.jobs), ['crew_bowl']); Rel.nudge('ilse', 40, 't'); assert.equal(crew.services('ilse').length, 1, 'errand is not offered twice');
delete G.flags.crew.done.ilse; assert.equal(crew.services('ilse').at(-1).t, 'The second bowl');
G.flags.crew = { who: 'deke', wait: false, stance: 'ahead', met: {}, seen: { 'deke:sump': 1 }, done: {} };
const save = upgrade({ v: 2, credits: 1, story: 0, ship: 'kestrel', owned: ['kestrel'], flags: JSON.parse(JSON.stringify(G.flags)) }, { kestrel: {} });
assert.deepEqual(C.read(save.flags), C.read());
console.log('ok companion gating, damaged state, damage and recovery, line pacing and content, bond caps, dialog rows, save round trip');
