// Deterministic local campaign integration. Real dialogue handlers, progression,
// save parser and entity removal; player position and combat outcomes are fixtures.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s, c);
}`));
const noop = () => {};
const any = () => new Proxy(function () {}, {
  get: (target, key) => key === Symbol.toPrimitive ? () => '' : any(),
  apply: () => any(), set: () => true,
});
Object.assign(globalThis, { document: any(), addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }) });
const { G, V3 } = await import('../js/core.js');
const { createStory } = await import('../js/khstory.js');
const { createAct2 } = await import('../js/khact2.js');
const { SITES } = await import('../js/khland.js');
const { ui } = await import('../js/ui.js');
const { removeEnts } = await import('../js/combat.js');
const { rpgLoad, rpgSave } = await import('../js/rpg.js');
const { journalLoad, journalSave } = await import('../js/journal.js');
const { createSaves } = await import('../js/saves.js');
const { roots } = await import('../js/world.js');
const ls = new Map();
const disk = createSaves({ ls: { getItem: k => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, v) }, ships: { kestrel: 1 } });
let story, act2, dialog, player, handles, writes=0, starts=0;
const save = () => (writes++, disk.write(1, { v: 2, story: G.story, credits: G.credits, flags: G.flags, last: 'ashwater',
  rpgx: { rpg: rpgSave(), journal: journalSave() } }));
ui.choose = o => { dialog = o; };
ui.isOpen = () => !!dialog;
ui.toast = noop;
G.api = {
  interact(o) { const h = { ...o, remove() { handles.delete(h); } }; handles.add(h); return h; },
  playerPos: () => player, save, removeEnts, addHeat: noop, shop: noop,
  metricMission(event,id){if(event==='start'&&id==='kharuun-main-1')starts++;},
  spawnTroops(looks, faction, pts) {
    const ents = pts.map(p => ({ faction, alive: true, hull: 50, pos: V3(p.x, p.y, p.z), kind: 'troop' }));
    G.ents.push(...ents); return ents;
  },
};
const missionHandles = () => [...handles];
function mount() {
  dialog = null; handles = new Set(); player = V3(0, 0, 0); G.player={alive:true,pos:player}; G.mode='foot';
  act2 = createAct2(); story = createStory({ hadda: () => act2.hadda() });
  const warden=[...handles].find(h=>h.label==='Talk to Warden Hadda Roun');
  assert.deepEqual(warden.pos.toArray(),[SITES.warden.x,0,SITES.warden.z],'native NPC interaction and shared Warden point stay aligned across reload');
}
function unmount() {
  story.dispose(); act2.dispose();
  assert.equal(handles.size, 0, 'local handles removed at departure');
  assert.equal(roots.kharuun.children.length, 0, 'local character models removed at departure');
  dialog = null;
}
function reload(saveFirst=true) {
  if(saveFirst)save(); unmount();
  const s = disk.read(1);
  assert.equal(s.v, 2);
  G.flags = s.flags; G.credits = s.credits; rpgLoad(s.rpgx.rpg); journalLoad(s.rpgx.journal);
  mount();
}
function talk(label) { const h = missionHandles().find(h => h.label.includes(label)); assert.ok(h, label); h.f(); }
function pick(label) {
  const option = dialog?.opts.find(o => o.t === label);
  assert.ok(option, 'expected choice: ' + label);
  dialog = null; option.f?.();
}
function approach(site) { player.set(site.x, 0, site.z); story.update(.01); act2.update(.01); }
const tick = () => { story.update(.01); act2.update(.01); };
const state = () => G.flags.kharuun;
const targets = tag => G.ents.filter(e => e.khTag === tag && e.alive);
const beat = tag => { for (const e of targets(tag)) { e.hull = 0; e.alive = false; } tick(); };
for (const [meter, weir] of [['rigged', 'deal'], ['cut', 'fight']]) {
  G.flags = { unrelated: { safe: true } }; G.story = 4; G.zone = 'kharuun'; G.credits = 1000;
  G.ents = []; rpgLoad(undefined); journalLoad(undefined); mount();
  // Save the pre-acceptance state, then use Hadda's actual interaction at her
  // native point. Do not manually save before reloading the accepted mission.
  const warden=missionHandles().find(h=>h.label==='Talk to Warden Hadda Roun');
  player.copy(warden.pos); save();
  talk('Hadda'); assert.match(dialog.text,/hauler's family/);
  const inquiryFlags=JSON.stringify(G.flags),inquiryCredits=G.credits,inquiryWrites=writes;
  pick('Why is water scarce?');assert.match(dialog.text,/shared cistern, not a spring/);
  pick('Return to Hadda');assert.equal(JSON.stringify(G.flags),inquiryFlags);assert.equal(G.credits,inquiryCredits);assert.equal(writes,inquiryWrites);
  const held=dialog.opts.find(o=>o.t==='What do you need?').f;
  const acceptedBefore=writes, startsBefore=starts;
  player.x+=10; held(); assert.equal(state().step,0); assert.equal(writes,acceptedBefore);
  player.copy(warden.pos); G.mode='fly'; held(); assert.equal(state().step,0); assert.equal(writes,acceptedBefore); G.mode='foot';
  G.zone='city'; held(); assert.equal(state().step,0); assert.equal(writes,acceptedBefore); G.zone='kharuun';
  unmount(); held(); assert.equal(state().step,0); assert.equal(writes,acceptedBefore); mount();
  player.copy(missionHandles().find(h=>h.label==='Talk to Warden Hadda Roun').pos);
  talk('Hadda'); const accepted=dialog.opts.find(o=>o.t==='What do you need?').f; pick('What do you need?'); assert.equal(state().step,1);
  assert.equal(disk.read(1).flags.kharuun.step,1,'ordinary acceptance itself must save the Juno objective before follow-up');
  assert.equal(writes,acceptedBefore+1); assert.equal(starts,startsBefore+1);
  accepted(); assert.equal(writes,acceptedBefore+1); assert.equal(starts,startsBefore+1);
  pick('Leave'); reload(false); assert.match(story.objective().text,/Juno/);
  player.copy(missionHandles().find(h=>h.label==='Talk to Warden Hadda Roun').pos);
  accepted(); assert.equal(state().step,1); assert.equal(writes,acceptedBefore+1); assert.equal(starts,startsBefore+1);

  talk('Juno'); assert.match(dialog.text,/Broken Back coupling/);pick('She said you had something faster than legs');
  assert.equal(state().rover, true); assert.equal(state().step, 2);
  tick(); assert.equal(targets('wreck').length, 3);
  removeEnts(targets('wreck')); tick();
  assert.equal(state().step, 2, 'removed enemies do not complete the local objective');
  assert.equal(targets('wreck').length, 3);
  reload(); tick(); assert.equal(targets('wreck').length, 3);
  beat('wreck'); assert.equal(state().step, 3);
  approach(SITES.mast); assert.match(dialog.text,/public record stays false/);assert.equal(dialog.opts.length,2);pick(meter === 'rigged' ? 'Rig it to read dry' : 'Cut it loose');
  tick(); assert.equal(state().step, 4); assert.equal(state().choice, meter);
  reload(); const start = G.credits;
  talk('Hadda'); assert.match(dialog.text,meter==='cut'?/removed the meter openly/:/out of the public ledger/);pick('For the trouble'); assert.equal(G.credits - start, 600);
  assert.equal(state().step, 5); reload(); talk('Hadda');
  assert.match(dialog.text,meter==='cut'?/owe a public account/:/need honest terms/);
  assert.ok(journalSave().log.some(e=>e.text.includes(meter==='cut'?'removed openly':'allocation remains concealed')),'meter disposition persists in journal');
  assert.ok(!dialog.opts.some(o => o.t === 'For the trouble'), 'Act 1 reward cannot be collected again after reload');
  pick('Where do I find her?'); pick('Leave'); assert.equal(state().act2.step, 1);
  reload(); assert.match(act2.objective().text, /Verdant Wells/);
  talk('Ondrea');assert.match(dialog.text,/claims more springs than I can prove/);pick('Someone?'); pick('I will look into it');
  talk('Pike');assert.match(dialog.text,/both count the same bucket/);pick('I will go and see');
  approach(SITES.tap);
  if (weir === 'deal') { pick('Strike a bargain');assert.match(dialog.text,/bucket a day/);pick('Agreed'); }
  else {
    pick('Drive them off'); assert.equal(targets('tap').length, 4);
    removeEnts(targets('tap')); tick();
    assert.equal(state().act2.step, 3); assert.equal(targets('tap').length, 4);
    reload(); tick(); assert.equal(targets('tap').length, 4); beat('tap');
  }
  tick(); assert.equal(state().act2.step, 4); assert.equal(state().act2.choice, weir);
  reload(); const before = G.credits;
  talk('Ondrea');assert.match(dialog.text,weir==='deal'?/smaller Wells payment/:/larger Wells payment/);pick('And Ashwater?'); pick('I will tell her');
  assert.equal(G.credits - before, weir === 'deal' ? 450 : 700);
  assert.equal(state().act2.step, 5); reload(); talk('Ondrea');
  assert.ok(!dialog.opts.some(o => o.t === 'And Ashwater?')); pick('Leave');
  const prior = G.credits; talk('Hadda'); pick('Give her the terms'); pick('Glad to help');
  assert.equal(G.credits - prior, 350); assert.equal(state().act2.step, 6);
  reload(); talk('Hadda'); assert.match(dialog.text,weir==='deal'?/allotment is on the account/:/no allotment under our agreement/);assert.ok(journalSave().log.some(e=>e.text.includes('disputed spring claims remain unresolved')));assert.ok(!dialog.opts.some(o => o.t === 'Give her the terms'));
  assert.equal(G.credits, prior + 350);
  assert.equal(story.objective(), null); assert.equal(act2.objective(), null);
  assert.equal(state().rover, true); assert.equal(G.flags.unrelated.safe, true);
  G.zone='kharuun';G.mode='foot';
  const recorded=[],seen=new Set(),sceneFlags=JSON.stringify(G.flags),sceneCredits=G.credits;
  G.api.cinematic={register:def=>{recorded.push(def);return true;},play:id=>{seen.add(id);return true;},seen:id=>seen.has(id)};
  talk('Hadda');const cue=dialog.opts.find(o=>o.note==='Optional cinematic');assert(cue);dialog=null;cue.f();await Promise.resolve();
  assert.equal(recorded[0].id,'kharuun.act2.weir.'+weir);
  talk('Hadda');const priorCue=dialog.opts.find(o=>o.note==='Optional cinematic');assert(priorCue);dialog=null;priorCue.f();await Promise.resolve();
  assert.equal(recorded[1].id,'kharuun.act1.receipt.'+meter);assert.equal(JSON.stringify(G.flags),sceneFlags);assert.equal(G.credits,sceneCredits);
  delete G.api.cinematic;
  unmount();
  console.log('ok    ' + meter + '/' + weir + ' campaigns, recovery, persistence and one-time rewards');
}
