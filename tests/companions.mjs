// Field companions: gating, state, damage, line pacing and bond caps. The drawn and physical modules are stubbed.
import assert from 'node:assert/strict';
import { register } from 'node:module';
const stubs = { './world.js': 'groundAt,lineClear,moveBody,solid', './combat.js': 'hostile,route,walkable', './people.js': 'animatePerson', './fx.js': 'bolt,sparks,flash', './audio.js': 'audio', './factionlife.js': 'spots' };
register('data:text/javascript,' + encodeURIComponent(`const S=${JSON.stringify(stubs)};export async function resolve(s,c,n){if(s==='three')return{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true};if(c.parentURL?.endsWith('/js/companions.js')&&S[s])return{url:'data:text/javascript,'+encodeURIComponent(S[s].split(',').map(x=>'export const '+x+(x==='spots'?'=()=>[[1,2,3]];':'=()=>{};')).join('')),shortCircuit:true};return n(s,c)}`));
const { G, V3 } = await import('../js/core.js'), Rel = await import('../js/relations.js'), C = await import('../js/companions.js'), { CREW } = await import('../js/companion-lines.js'), { upgrade, createSaves, stow, unstow } = await import('../js/saves.js');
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
assert.deepEqual(Object.keys(crew.jobs), ['crew_bowl']); Rel.nudge('ilse', 40, 't'); assert.ok(!crew.services('ilse').some(row => row.t === 'The second bowl'), 'errand is not offered twice');
assert.equal(crew.services('ilse').at(-1).t, 'How is the bowl?');
delete G.flags.crew.done.ilse; assert.ok(!crew.services('ilse').some(row => row.t === 'The second bowl'), 'friendship alone does not meet Ilse');
G.flags.act1 = { route: 1, sanctuaryStep: 1 }; assert.equal(crew.services('ilse').at(-1).t, 'The second bowl');
G.flags.crew = { who: 'deke', wait: false, stance: 'ahead', met: {}, seen: { 'deke:sump': 1 }, done: {} };
const save = upgrade({ v: 2, credits: 1, story: 0, ship: 'kestrel', owned: ['kestrel'], flags: JSON.parse(JSON.stringify(G.flags)) }, { kestrel: {} });
assert.deepEqual(C.read(save.flags), C.read());
console.log('ok companion gating, damaged state, damage and recovery, line pacing and content, bond caps, dialog rows, save round trip');

// Actual mission and dialogue callbacks: both answers, delayed duplicate/reload, continuation before settlement.
let dialog, rows, offered, running = null, saves = [], broadcasts = [];
const H = { later: f => () => f?.(), step: (text, o) => ({ text, ...o }), worth: n => n,
  running: () => running, choose: (name, sub, text, opts) => { rows = opts; },
  converse: (pages, done) => { dialog = { pages, done }; }, toast: () => {},
  offerJob: (...args) => { offered = args.at(-1); }, makeJob: kind => kind };
const fixture = C.createCompanions(H);
const saveFlags = () => upgrade({ v: 2, credits: 1, story: 0, ship: 'kestrel', owned: ['kestrel'], flags: JSON.parse(JSON.stringify(G.flags)) }, { kestrel: {} }).flags;
const player = V3(0, 0, 0), keeper = V3(6, 0, 0);
const near = [1, 2, 6, 7, 10].map(x => ({ x, pos: V3(x, 0, 0) }));
for (const choice of ['mended','cracked']) {
  fresh(); G.flags.act1 = { route: 1, sanctuaryStep: 1 }; Rel.nudge('ilse', 30, 'met-test');
  running = null; saves = []; broadcasts = [];
  G.api = { save: () => saves.push(saveFlags()), radio: (...args) => broadcasts.push(args) };
  const pick = fixture.services('ilse').find(row => row.t === 'The second bowl'); assert.ok(pick && !pick.off); pick.f(); assert.equal(offered,'crew_bowl');
  running = 'other_job'; offered = null; pick.f(); assert.equal(offered, null, 'stale invitation cannot replace active work');
  running = 'crew_bowl'; const job = fixture.jobs.crew_bowl(() => .5), last = job.steps().at(-1);
  last.onTalk(last); dialog.done(); const [mend, crack, defer] = rows;
  defer.f(); assert.equal(C.bowlChoice(), null); assert.ok(!last.done);
  (choice === 'mended' ? mend : crack).f(); assert.equal(C.bowlChoice(), choice); assert.equal(last.done, true);
  (choice === 'mended' ? crack : mend).f(); assert.equal(C.bowlChoice(), choice, 'old choice cannot be overwritten');
  // Reload prior to settlement: same choice is acknowledged rather than rewritten or the job stranded.
  G.flags = saveFlags(); const resumed = job.steps().at(-1);
  last.done = false; (choice === 'mended' ? crack : mend).f(); assert.equal(last.done, false, 'stale old-save callback cannot complete the step');
  resumed.onTalk(resumed); dialog.done(); assert.equal(resumed.done, true); assert.equal(C.bowlChoice(), choice);
  running = null; job.win(); assert.equal(Rel.value('ilse'), 38); assert.equal(saves.length, 1); assert.equal(broadcasts.length, 1);
  job.win(); assert.equal(Rel.value('ilse'), 38); assert.equal(saves.length, 1); assert.equal(broadcasts.length, 1);
  G.flags = saves[0]; assert.equal(C.bowlChoice(), choice); assert.equal(fixture.greet('ilse'), CREW.ilse[choice]);
  const memory = fixture.services('ilse').find(row => row.t === 'How is the bowl?');
  assert.ok(memory); memory.f(); assert.match(dialog.pages[0][1], choice==='mended' ? /repaired edge/ : /fissure/);
  assert.equal(Rel.value('ilse'), 38, 'return talk does not farm friendship'); assert.equal(saves.length, 1);
  const support = C.bowlSupport(near, player, keeper);
  assert.deepEqual(support.targets.map(e => e.x), choice==='mended' ? [1,2] : [6,7]); assert.equal(support.focus, 28); assert.equal(support.cooldown, 7);
  assert.ok(support.targets.every(e => e.x < 9));
}
fresh();
G.flags.crew = { done: { ilse: 'invalid-import' } }; assert.equal(C.bowlChoice(), null);
let support = C.bowlSupport(near, player, keeper);
assert.deepEqual(support.targets.map(e => e.x), [1]); assert.equal(support.focus, 15); assert.equal(support.cooldown, 9);
console.log('ok Second Bowl callbacks, both distinct outcomes, stale choice protection, settlement/reload, return dialogue and unchanged support budget');

// The actual published companion service row, earned tier and real slot
// reload, not a helper-only test. A read-only return never farms benefits.
fresh();G.prologueActive=false;G.story=1;G.credits=750;saves=[];broadcasts=[];
G.api={save:()=>saves.push(saveFlags()),radio:(...args)=>broadcasts.push(args)};
const dekeRow=()=>fixture.services('deke').find(row=>row.t==='How is the wing?');
const stored=new Map(),local={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
let slots=createSaves({ls:local,ships:{kestrel:{}}});
const reloadDeke=()=>{slots=createSaves({ls:local,ships:{kestrel:{}}});const s=unstow(slots.read(1),100);G.flags=s.flags;G.joined=s.joined;G.credits=s.credits;};
Rel.nudge('deke',10,'befriended');G.joined=true;assert.equal(dekeRow(),undefined,'ally is not yet a friend');
Rel.nudge('deke',20,'earned-friend');G.joined=false;assert.equal(dekeRow(),undefined,'friendship cannot skip actual joining');
G.joined=true;G.prologueActive=true;assert.equal(dekeRow(),undefined,'no companion memory in prologue');G.prologueActive=false;
const first=dekeRow();assert.ok(first);let unchanged=JSON.stringify(G.flags);
first.f();assert.match(dialog.pages[0][1],/count the wing twice/);assert.equal(JSON.stringify(G.flags),unchanged);assert.equal(G.credits,750);assert.equal(saves.length,0);
const storeDeke=()=>assert.ok(slots.write(1,stow({v:2,story:1,credits:G.credits,joined:G.joined,ship:'kestrel',owned:['kestrel'],flags:G.flags})));
storeDeke();reloadDeke();assert.equal(Rel.stage('deke'),'friend');
dialog=null;first.f();assert.equal(dialog,null,'stale prior-slot friend callback cannot speak');
let current=dekeRow();current.f();assert.match(dialog.pages[0][1],/count the wing twice/);
Rel.nudge('deke',25,'earned-confidant');dialog=null;current.f();assert.equal(dialog,null,'stale lower-tier callback cannot speak');
storeDeke();reloadDeke();assert.equal(Rel.stage('deke'),'confidant');unchanged=JSON.stringify(G.flags);
let confidant=dekeRow();assert.ok(confidant);confidant.f();assert.match(dialog.pages[0][1],/senior pilot/);assert.equal(JSON.stringify(G.flags),unchanged);assert.equal(G.credits,750);assert.equal(saves.length,0);assert.equal(broadcasts.length,0);
assert.equal(fixture.greet('deke'),undefined,'ordinary mission greeting stays authoritative');
Rel.nudge('deke',-30,'falling-out');assert.equal(dekeRow(),undefined);dialog=null;confidant.f();assert.equal(dialog,null,'lost trust refuses old memory callback');
console.log('ok Deke earned friend/confidant actual dialogue, old slot/stage refusal, Format2 reload, no reward or state writes');
