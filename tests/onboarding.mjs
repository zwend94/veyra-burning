// Node check of the first-time player experience (no browser): node tests/onboarding.mjs (ok or FAIL lines, exits 1 on failure)
// Not a playtest. Part 1 drives js/coach.js (the tips) with made-up states: input-specific words, mastery, suppression,
// a second showing, dismissal, the Settings switch, reload and old saves. Part 2 drives the real js/missions.js with the page
// and engine stubbed, as tests/jobplay.mjs does: a new game's first objective, Odessa's talk, the Court form choice at Marsh
// and what it changes, its survival through a save, a reload in the middle of it, the move into chapter 2, and a board job
// taken in the middle of the opening. Says nothing about how any of it looks or plays: docs/BROWSER_VERIFICATION.md.
import { register } from 'node:module';
const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify('file://' + root + '/js/vendor/three/build/three.module.min.js')}, shortCircuit: true } : n(s, c); }`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()), apply: () => any(), construct: () => any(), set: () => true });
Object.assign(globalThis, { document: any(), window: globalThis, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop }), requestAnimationFrame: noop, AudioContext: function () { return any(); }, addEventListener: noop });
const { G, V3 } = await import(root + '/js/core.js');
const C = await import(root + '/js/coach.js');
const { upgrade } = await import(root + '/js/saves.js');
const { VEH } = await import(root + '/js/ships.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// ---------------------------------------------------------------- part 1: the tips
const base = o => ({ foot: true, city: true, story: 0, step: 0, near: null, far: 0, flying: false, saved: false, walked: 0, turned: 0, ran: 0, dashed: false, gifts: false, standing: false, foe: false, hurt: false, medkits: false, points: false, full: false, ...o });
const run = (c, secs, dev = 'keys') => { let t = null; for (let i = 0; i < secs * 10; i++) t = C.coachTick(.1, c, dev); return t; };
const fresh = () => { G.flags = {}; G.story = 0; G.hints = true; C.resetCoach(); };

fresh();
let t = run(base(), 3);
ok(t?.id === 'move' && t.keys[0][0] === 'W A S D', 'a new game first shows how to walk, in keyboard words');
fresh(); t = run(base(), 3, 'pad'); ok(t?.keys[0][0] === 'Left stick', 'with a gamepad the same tip names the stick');
fresh(); t = run(base(), 3, 'touch'); ok(t?.keys[0][0] === 'Left thumb', 'on a touch screen it names the thumb');
fresh(); run(base(), 3); t = run(base({ walked: 7 }), .3);
ok(t?.id !== 'move' && G.flags.tips.move === 'done', 'walking six metres puts the walking tip away for good');
t = run(base({ walked: 7 }), 3); ok(t?.id === 'look', 'then the camera tip, once the player is moving');
t = run(base({ walked: 7, turned: 2 }), 3); ok(t?.id !== 'look' && G.flags.tips.look === 'done', 'looking around puts that away too');
run(base({ walked: 0, turned: 0 }), 20); ok(G.flags.tips.move === 'done' && G.flags.tips.look === 'done', 'a mastered tip never comes back, whatever the state');

fresh(); run(base(), 3); run(base(), 16); // shown, ignored until it timed out
ok(G.flags.tips.move === 1, 'a tip that runs out unanswered is counted, not marked learnt');
run(base(), 4); ok(G.flags.tips.move === 2, 'it comes back once more');
run(base(), 16); t = run(base(), 6); ok(t?.id !== 'move', 'and not a third time');

fresh(); run(base(), 3); C.coachDismiss(); t = run(base(), 6);
ok(G.flags.tips.move === 'done' && t?.id !== 'move', 'Got it puts a tip away for good');
fresh(); G.hints = false; ok(run(base(), 5) === null, 'Settings can turn the tips off');

fresh(); C.coachDid('talk'); t = run(base({ step: 1, near: 'talk', walked: 7, turned: 2 }), 4);
ok(t?.id !== 'talk', 'a player who has already talked is not told how to');
fresh(); Object.assign(G.flags, { tips: { move: 'done', look: 'done' } }); t = run(base({ near: 'talk', walked: 7, turned: 2 }), 3);
ok(t?.id === 'talk' && t.keys[0][0] === 'E', 'standing by someone shows the talk key');
fresh(); G.flags.tips = {move:'done',look:'done'};
run(base({walked:7,turned:2}),3);
for(let i=0;i<2;i++) { run(base({near:'talk',walked:7,turned:2}),.2); run(base({walked:7,turned:2}),2); }
ok((G.flags.tips.talk||0)===0,'two transient interaction prompts do not exhaust the contextual Talk reminder');
t=run(base({near:'talk',walked:7,turned:2}),3);
ok(t?.id==='talk'&&G.flags.tips.talk===1,'standing at the NPC shows the readable contextual Talk tip');
C.coachDid('talk'); t = run(base({ near: 'talk', walked: 7, turned: 2 }), .5); ok(t?.id !== 'talk' && G.flags.tips.talk === 'done', 'talking puts it away');
t = run(base({ near: 'board', walked: 7, turned: 2, step: 1 }), 3); ok(t?.id === 'board' && /Call/.test(t.keys[1][1]), 'beside the ship: board it, or call it');
t = run(base({ near: null, flying: true, foot: false, walked: 7, turned: 2, step: 2 }), .5); ok(G.flags.tips.board === 'done', 'boarding puts the boarding tip away');

// reload: what was learnt rides in the save, through the save checks
const saved = upgrade(JSON.parse(JSON.stringify({ v: 2, story: 0, step: 1, flags: G.flags })), VEH);
ok(saved && saved.flags.tips.move === 'done' && saved.flags.tips.talk === 'done', 'learnt tips survive a save and its checks');
ok(upgrade({ v: 2, story: 0, flags: { tips: 'x' } }, VEH).flags.tips === undefined, 'a damaged tips record is dropped, not trusted');
G.flags = saved.flags; C.resetCoach(); t = run(base({ walked: 0, turned: 0, step: 1 }), 5); ok(t?.id !== 'move' && t?.id !== 'look', 'after a reload the learnt tips stay quiet');

// saving, and the open city
fresh(); Object.assign(G.flags, { tips: Object.fromEntries(C.tipIds().map(i => [i, 'done'])) }); delete G.flags.tips.saved; delete G.flags.tips.free;
t = run(base({ step: 3, saved: true }), 3); ok(t?.id === 'saved', 'the first save on foot after the flight says that the game saves itself');
run(base({ step: 3, saved: true }), 20); t = run(base({ step: 3, saved: true }), 5); ok(t?.id !== 'saved', 'once');
t = run(base({ story: 1, step: 0 }), 3); ok(t?.id === 'free' && /Nothing is timed/.test(t.keys[1][1]), 'chapter 2 opens by saying the city is free and the story will wait');

// Contextual mobility and local campaigns: no additional campaign flags.
fresh(); G.flags.tips = Object.fromEntries(C.tipIds().map(i => [i, 'done'])); delete G.flags.tips.lift;
t = run(base({ story: 1, near: 'lift' }), 3, 'touch'); ok(t?.id === 'lift' && t.keys[0][0] === 'Use', 'lifts explain the existing interaction in touch words');
C.coachDid('lift'); t = run(base({ story: 1, near: 'lift' }), 3); ok(t?.id !== 'lift', 'using a lift masters the tip');
delete G.flags.tips.drive; t = run(base({ foot: false, driving: true }), 3, 'pad'); ok(t?.id === 'drive' && t.keys[0][0] === 'Left stick', 'first drive teaches movement without a disconnected tutorial');
delete G.flags.tips.dock; t = run(base({ foot: false, flying: true, near: 'dock' }), 20, 'touch'); t = run(base({ foot: false, flying: true, near: 'dock' }), 3, 'touch');
ok(G.flags.tips.dock > 0, 'docking tip is shown when the interaction is available'); C.coachDid('dock');
ok(C.tipById('dock').text.touch[0][0] === 'Dock', 'touch Dock coach names the actual contextual Dock control');
delete G.flags.tips.land; t = run(base({ foot: false, flying: true, near: 'land' }), 3, 'keys');
ok(t?.id === 'land' && t.keys[0][0] === 'E', 'land tip follows the available prompt rather than being always visible'); C.coachDid('land');
delete G.flags.tips.map; t = run(base({ city: false, local: true, story: 0 }), 20, 'touch'); t = run(base({ city: false, local: true, story: 0 }), 3, 'touch');
ok(G.flags.tips.map > 0, 'independent local campaigns can show the map tip before Veyra chapter two');

// Opening the default Hero tab is not spending a point. The existing
// point state remains authoritative and the existing dismissal remains valid.
for (const dev of ['keys','pad','touch']) {
  fresh(); G.flags.tips = Object.fromEntries(C.tipIds().filter(i=>i!=='level').map(i=>[i,'done']));
  const hasPoint = base({ story:1, points:true });
  t = run(hasPoint,3,dev);
  ok(t?.id==='level' && t.keys.flat().some(s=>s.includes('Skills')) && t.keys.flat().includes('Learn'), dev+' skill tip names actual Skills tab and Learn');
  C.coachDid('char'); t = run(hasPoint,.3,dev);
  ok(t?.id==='level' && G.flags.tips.level!=='done', dev+' opening Character alone does not master unspent skill point');
  t = run(base({story:1,points:false}),.3,dev);
  ok(t?.id!=='level' && G.flags.tips.level==='done', dev+' spending existing skill point completes hint');
}
fresh(); G.flags.tips = Object.fromEntries(C.tipIds().filter(i=>i!=='level').map(i=>[i,'done']));
run(base({story:1,points:true}),3,'touch'); C.coachDismiss();
ok(G.flags.tips.level==='done' && run(base({story:1,points:true}),5,'touch')?.id!=='level','explicit dismissal still preserves mastered/dismissed preference for the skill tip');
fresh(); G.flags.tips = Object.fromEntries(C.tipIds().filter(i=>i!=='level').map(i=>[i,'done']));
run(base({story:1,points:true}),3);run(base({story:1,points:true}),16);run(base({story:1,points:true}),4);
ok(G.flags.tips.level===2,'unspent point retains original bounded second reminder');
run(base({story:1,points:true}),16);
ok(run(base({story:1,points:true}),5)?.id!=='level','unspent point does not exceed bounded reminders');

// old saves
G.flags = {}; G.story = 4; C.veteran(); ok(C.tipIds().every(i => G.flags.tips[i] === 'done'), 'a save from before the tips, past the opening, gets none of them');
G.flags = {}; G.story = 0; C.veteran(); ok(!G.flags.tips, 'a new game keeps them');

// ---------------------------------------------------------------- part 2: the story
const { ui } = await import(root + '/js/ui.js');
const { missions } = await import(root + '/js/missions.js');
const combat = await import(root + '/js/combat.js');
const R = await import(root + '/js/rpg.js');
let pending = null, toasts = [], radios = [], banners = [];
ui.choose = o => { pending = o; }; ui.isOpen = () => !!pending; ui.toast = t => toasts.push(String(t)); ui.banner = (a, b) => banners.push(`${a} / ${b}`); ui.radio = (w, t) => radios.push(`${w}: ${t}`); ui.bundle = f => f();
const ids = new Map(), posFor = id => { if (!ids.has(id)) { const n = ids.size + 1; ids.set(id, V3(n * 700, 100, -n * 500)); } return ids.get(id).clone(); };
const api = { playerPos: () => V3(), onFoot: () => true, vehicle: () => null, dockedAt: () => null, save: noop, radio: (w, t) => radios.push(`${w}: ${t}`), capital: () => null, removeEnts: combat.removeEnts,
  place: id => ({ pos: posFor(id), spots: new Proxy({}, { get: () => posFor(id) }), nodes: [posFor(id).toArray()], links: [[]] }), npcPos: id => posFor('npc:' + id), interact: () => ({ remove: noop }),
  spawnTroops: () => [], spawnShips: () => [] };
G.api = new Proxy(api, { get: (tg, k) => (k in tg ? tg[k] : () => null) });
const reset = (story = 0) => { Object.assign(G, { flags: {}, story, zone: 'city', mode: 'foot', credits: 0, rep: 0, heat: 0, joined: false, cargo: {}, mods: [], fleet: {}, ship: 'kestrel', ents: [], vehicles: [], npcs: {}, handles: [] }); R.rpgLoad(undefined); pending = null; toasts = []; radios = []; banners = []; };
// page through whatever is open, taking the option that matches, else the first
const talkThrough = (want, max = 20) => { const seen = []; for (let i = 0; i < max && pending; i++) { const p = pending; pending = null; seen.push(p); const o = (want && p.opts.find(x => want.test(x.t))) || p.opts[0]; o.f(); } return seen; };
const stand = f => R.rpgState().standing[f] || 0;

reset(); missions.start(0);
ok(/Odessa/.test(missions.objective()?.text), 'a new game starts with one plain objective: collect the Kestrel from Odessa');
missions.talkTo('odessa'); const pages = talkThrough();
ok(pages.some(p => /Dominion fines/.test(p.text)) && pages.some(p => /Ledger/.test(p.text)), 'Odessa says what the Dominion does to pilots and where the optional work is');
missions.update(.1); ok(/Board/.test(missions.objective()?.text), 'then the objective is to board');

// optional exploration in the middle of the opening: a board job, then back to the story
missions.talkTo('ledger'); const board = pending; pending = null;
const take = board?.opts.find(o => !o.off && !/Leave|Not/.test(o.t)); take?.f(); talkThrough(/Accept|Take|Yes/);
const jobOn = missions.jobTitle(); ok(!!jobOn, `a board job can be taken before the first flight (${jobOn || 'none offered'})`);
missions.update(.1); ok(/Board/.test(missions.objective()?.text), 'the story still waits at boarding while it runs');
missions.abandonJob(); missions.update(.1); ok(!missions.jobTitle() && /Board/.test(missions.objective()?.text), 'dropping it leaves the opening where it was');

// the choice: tear up the form
reset(); missions.start(3); missions.talkTo('marsh');
const before = stand('kindling'); let seen = talkThrough(/Tear it up/);
ok(seen.some(p => /Court inspector/.test(p.text) && p.opts.length === 2), 'Marsh puts the Court form to the player, with two answers');
ok(G.flags.ibbForm === 'torn' && stand('kindling') > before && stand('dominion') < 0, 'tearing it up is remembered and moves the Kindling and the Dominion');
ok(toasts.some(t => /Sunfruit/i.test(t)), 'and Marsh hands over a reward for it');
missions.update(.1); ok(G.story === 1 && toasts.some(t => /Grease and Gravity complete/.test(t)), 'the chapter then ends and pays');
ok(radios.some(r => /Ibb/.test(r)), 'Captain Ibb answers on the radio');
await new Promise(r => setTimeout(r, 5600)); ok(banners.some(b => /city is open/.test(b)), 'a banner says the city is open and the story will wait');
const keep = upgrade(JSON.parse(JSON.stringify({ v: 2, story: G.story, step: 0, flags: G.flags })), VEH);
ok(keep.flags.ibbForm === 'torn', 'the choice survives a save and its checks');
Object.assign(G, { flags: keep.flags, story: 1 }); missions.start(0);
ok(!G.flags.convergence?.first && /Brannik/.test(missions.objective()?.text || '') && missions.objectiveClass() === 'main', 'Veyra resistance guides naturally after tutorial completion and Continue');
ok(missions.markers().some(m => m.label === 'Brannik' && m.kind === 'story' && m.cls === 'main'), 'chapter 2 is the actual primary map marker');
missions.update(14); ok(!G.flags.convergence?.heard && !radios.some(r=>/212 people aboard has missed/.test(r)), 'later campaign is not automatically announced');
pending = null; missions.talkTo('odessa'); ok(/turnips/.test(pending?.text || ''), 'Odessa speaks of it too');
const { KINDS } = await import('../js/convergence-state.js');
const acceptLater=pending?.opts.find(o=>/opposite of a delivery/.test(o.t)); ok(!!acceptLater&&!acceptLater.off,'the later campaign remains explicitly selectable through its original Odessa option');
pending=null; acceptLater?.f(); talkThrough();
ok(missions.jobKind()==='cv_arrivals' && G.flags.convergence?.first===true, 'accepting the later offer starts its actual original chapter and guidance');
const activeLater=JSON.parse(JSON.stringify({ flags:G.flags, job:missions.jobState() }));
G.flags=activeLater.flags; missions.start(0,{job:activeLater.job});
ok(missions.jobKind()==='cv_arrivals' && /Wedge Antlers/.test(missions.jobObjective()?.text || '') && !missions.objective(), 'a genuine selected chapter at step zero survives actual mission restoration');
missions.abandonJob(); ok(/Odessa/.test(missions.objective()?.text || '') && G.flags.convergence.aside.cv_arrivals===0, 'setting the chosen chapter aside preserves its checkpoint and earlier continuation guidance');
G.flags.convergence = { v: 1, first: true, heard: true, done: [...KINDS], picks: {}, resolution: 'open' }; missions.start(0); missions.update(.1); ok(/Brannik/.test(missions.objective()?.text || ''), 'completed Convergence leaves existing resistance objective intact');
G.flags.convergence = { v: 1, first: true, heard: true, done: [], picks: {} }; missions.start(0);
ok(/Brannik/.test(missions.objective()?.text || '') && G.flags.convergence.first && G.flags.convergence.heard, 'legacy automatic first/heard flags are preserved but do not park the new opening');
missions.talkTo('brannik'); talkThrough(); missions.update(.1);
ok(/Tamsin|booth/i.test(missions.objective()?.text || '') && missions.objective().title !== 'The Convergence', 'or as soon as the player goes to Brannik: ' + missions.objective()?.text);
missions.talkTo('tamsin'); seen = talkThrough(/Not yet/, 1);
ok(/tore up a Court form/.test(seen[0]?.text || ''), "Tamsin's offer in chapter 2 starts from it");
pending = null;

// the other answer
reset(); missions.start(3); missions.talkTo('marsh'); talkThrough(/Sign it/);
ok(G.flags.ibbForm === 'signed' && G.credits >= 150 && stand('dominion') > 0 && stand('kindling') < 0, 'signing pays 150 and pleases the Court');
const cr = G.credits; missions.update(.1); ok(radios.some(r => /impounded/.test(r)), 'and the patrol reports Ibb impounded');
Object.assign(G, { story: 1 }); missions.start(1); missions.talkTo('brannik'); talkThrough(); missions.update(.1); missions.talkTo('tamsin'); seen = talkThrough(/Not yet/, 1);
ok(/named a turnip captain/.test(seen[0]?.text || ''), 'Tamsin knows that too'); pending = null;

// reloaded at Marsh after answering: asked no more, paid no more
const flags = JSON.parse(JSON.stringify(G.flags)); reset(); G.flags = flags; G.credits = 0; missions.start(3); missions.talkTo('marsh'); seen = talkThrough(/Sign it/); missions.update(.1);
console.log('      credits after reload', G.credits);
ok(!seen.some(p => /Court inspector/.test(p.text)) && G.credits === 400, 'a reload after answering does not ask again or pay the 150 twice');

// PT008: actual original Broken Compass story callbacks, including optional
// questions, deferral and checkpoint recovery. The pre-existing native fixture
// provides no live combatants; this tests narrative/progression, not combat.
reset(1); missions.start(0);
missions.talkTo('brannik'); seen=talkThrough();
ok(seen.some(p=>/back booth/i.test(p.text)) && seen.some(p=>/landing permit/i.test(p.text)), 'Brannik establishes where to meet and what is at stake');
missions.update(.1); missions.talkTo('tamsin');
const select = re => { const p=pending; pending=null; const option=p?.opts.find(r=>re.test(r.t)); ok(!!option,`Tamsin offers ${re}`); option?.f(); };
select(/Tell me more/); select(/actually be doing/); select(/decide for myself/);
ok(/Commander Varro/.test(pending?.text||''), 'asking about the work returns to the invitation');
select(/Why should I trust/); select(/disagree with you/); select(/remember that/);
ok(/Commander Varro/.test(pending?.text||''), 'skeptical question returns to the invitation without forcing agreement');
select(/Not yet/); missions.update(.1);
ok(/Tamsin/.test(missions.objective()?.text||'') && G.story===1 && !G.joined && G.credits===0, 'deferral keeps the invitation open without advancing or paying');
const deferred=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,step:missions.step(),flags:G.flags,credits:G.credits})),VEH);
G.flags=deferred.flags; missions.start(deferred.step); missions.talkTo('brannik'); talkThrough(); missions.update(.1);
missions.talkTo('tamsin'); select(/^I am in/); missions.update(.1);
ok(missions.step()===2 && !G.joined && G.credits===0, 'acceptance advances to the same existing checkpoint without premature recruitment or reward');
const accepted=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,step:missions.step(),flags:G.flags,credits:G.credits})),VEH);
G.flags=accepted.flags; missions.start(accepted.step);
const originalPos=api.playerPos; api.playerPos=()=>posFor('cantinaOut');
missions.update(.1); missions.update(.1);
api.playerPos=originalPos;
ok(/Return to Tamsin/.test(missions.objective()?.text||''), 'existing native encounter checkpoint returns to Tamsin');
missions.talkTo('tamsin'); seen=talkThrough();
ok(seen.some(p=>/Dock at the carrier Long Patience.*Commander Varro/.test(p.text)), 'route names the ship, orbit, docking and commander in a single instruction');
missions.update(.1);
ok(G.story===2 && G.joined && G.credits===300, 'Broken Compass completes with the unchanged 300 credits and recruitment');
const done=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,step:missions.step(),flags:G.flags,credits:G.credits,joined:G.joined})),VEH);
G.flags=done.flags; missions.start(done.step); missions.update(.1);
ok(G.story===2 && G.credits===300 && /orbit/i.test(missions.objective()?.text||''), 'Continue starts the original next chapter without duplicate payout');

// PT020/PT045: original carrier report is interactive and its optional
// questions/defer do not silently finish the chapter or award money.
reset(2); G.joined=true; G.zone='space';
const beforeDock=api.dockedAt; api.dockedAt=()=> 'patience';
missions.start(0); missions.update(.1); missions.update(.1); missions.talkTo('varro');
const reportClick=re=>{const p=pending;pending=null;const o=p?.opts.find(v=>re.test(v.t));ok(!!o,`Varro offers ${re}`);o?.f();};
ok(/Tamsin sent you/.test(pending?.text||'')&&/Long Patience/.test(pending?.sub||''),'carrier report acknowledges the existing cantina introduction');
reportClick(/Who needs the Long Patience/); reportClick(/pilot do for them/); reportClick(/I understand/);
ok(/Deke/.test(pending?.text||''),'civilian stakes question returns to the same report');
reportClick(/Why did Tamsin send me/); reportClick(/Deke need from me/); reportClick(/Let me decide/);
const staleReport=pending?.opts.find(o=>/speak to Deke/.test(o.t))?.f;
reportClick(/Not yet/); staleReport?.(); missions.update(.1);
ok(G.story===2 && G.credits===0 && /Varro/.test(missions.objective()?.text||''),'defer and stale report action do not advance or pay');
const reportSave=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,step:missions.step(),flags:G.flags,joined:G.joined,credits:G.credits})),VEH);
G.flags=reportSave.flags; G.story=reportSave.story; G.credits=reportSave.credits; missions.start(reportSave.step); missions.update(.1); missions.update(.1); missions.talkTo('varro');
const restoredReport=pending; staleReport?.(); ok(pending===restoredReport,'stale report does not affect restored interaction');
reportClick(/speak to Deke/); missions.update(.1);
ok(G.story===3 && G.credits===500 && /Deke/.test(missions.objective()?.text||''),'explicit report acceptance pays original chapter once and opens Deke');
const carrierSave=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,step:missions.step(),flags:G.flags,joined:G.joined,credits:G.credits})),VEH);
G.flags=carrierSave.flags; G.story=carrierSave.story; G.credits=carrierSave.credits; missions.start(carrierSave.step); missions.update(.1);
ok(G.story===3 && G.credits===500,'Continue at next original chapter does not repay Varro');
missions.talkTo('deke'); seen=talkThrough();
ok(seen.some(p=>/civilian haulers/.test(p.text)) && seen.some(p=>/launch from the Long Patience.*convoy marker/.test(p.text)),'actual Deke briefing identifies the human reason and next player journey');
missions.update(.1); ok(G.story===3 && missions.step()===1 && G.credits===500 && /convoy/.test(missions.objective()?.text||''),'original existing convoy checkpoint opens without its completion reward');
api.dockedAt=beforeDock;

// QA06: actual existing event runner at the protected Canopy delivery stage.
// Only the deterministic ambient roll/timer/position are controlled; no
// combat, damage, reward or story completion is simulated.
{
 const originalRandom=Math.random,oldApi={...api},oldPlayer=G.player,oldVeh=G.veh;
 const {freshAct1}=await import(root+'/js/act1-state.js');
 const me=V3(100,0,100);let saves=0;
 Object.assign(api,{playerPos:()=>me.clone(),onFoot:()=>true,dockedAt:()=> 'canopy',footing:()=>true,timeOfDay:()=>.2,rain:()=>0,save:()=>saves++});
 G.player={alive:true,pos:me};G.veh=null;Math.random=()=>.99;
 const setup=(chapter,step,revised=false)=>{reset(chapter);me.set(100,0,100);if(revised)G.flags.act1=freshAct1();saves=0;missions.start(step,{step});};
 const mug=()=>missions.markers().find(m=>m.label==='Mugging');
 try{
  for(const revised of [false,true]){
   setup(0,3,revised);missions.update(150);
   ok(!mug()&&!missions.jobTitle()&&saves===0&&G.story===0&&missions.step()===3,'QA06 protected first delivery cannot generate an unsolicited ground event ('+(revised?'revised':'legacy')+')');
  }
  // The revised original step3 also contains its authored first lesson.
  setup(0,3,true);missions.talkTo('marsh');talkThrough(/Tear it up/);missions.update(.1);
  ok(G.story===0&&missions.step()===3&&G.flags.act1.awakeningStep===1,'QA06 actual revised Marsh choice opens existing first lesson in the same step');
  missions.update(150);ok(!mug()&&!missions.jobTitle(),'QA06 first lesson within original delivery checkpoint remains free of unasked street event');
  // Deliberately seed a real pending ambient event outside the protected
  // chapter predicate, then restore the original stage without resetting its
  // runner, solely to exercise the obsolete-event cancellation path.
  setup(0,3);G.story=1;missions.update(150);const stale=mug(),beforeStale=saves;
  ok(!!stale,'QA06 pending-state control produced original random marker');
  G.story=0;if(stale)me.copy(stale.pos);missions.update(.1);
  ok(!mug()&&!missions.jobTitle()&&saves===beforeStale,'QA06 stale street marker cannot start a job after entering protected delivery context ('+missions.jobTitle()+', '+(saves-beforeStale)+' writes)');
  // The ordinary earlier stage and the post-delivery chapter remain eligible.
  setup(0,0);missions.update(150);ok(!!mug(),'QA06 unrelated earlier story stage still rolls ordinary ambient event');
  setup(1,0);missions.update(150);const active=mug(),beforeActivation=saves;ok(!!active,'QA06 post-delivery random marker remains eligible');
  if(active)me.copy(active.pos);missions.update(.1);
  ok(missions.jobTitle()==='Street mugging'&&saves===beforeActivation+1,'QA06 original eligible post-delivery event begins normally ('+missions.jobTitle()+', '+saves+' writes)');
  missions.abandonJob();
  // The gate does not stop an explicitly accepted existing board job.
  Math.random=originalRandom;setup(0,3);missions.talkTo('ledger');let offered=pending;pending=null;
  offered?.opts.find(o=>!o.off&&!/Leave|Not/.test(o.t))?.f();talkThrough(/Accept|Take|Yes/);
  const voluntary=missions.jobTitle();missions.update(.1);
  ok(!!voluntary&&missions.jobTitle()===voluntary,'QA06 explicit existing board job remains active during delivery');
  missions.abandonJob();
  // A first-delivery pilot in the atmosphere keeps the existing air-event roll.
  Math.random=()=>.99;setup(0,3);G.mode='fly';G.veh={pos:me,vel:V3(),D:{space:true}};me.y=1800;
  api.onFoot=()=>false;api.vehicle=()=> 'kestrel';missions.update(150);
  ok(missions.markers().some(m=>m.label==='Smugglers hunted'),'QA06 existing airborne event eligibility unchanged');
  api.onFoot=()=>true;api.vehicle=oldApi.vehicle;G.veh=null;
  // Existing direct diagnostic roll remains intentionally independent.
  setup(0,3);ok(!!missions.eventJump(),'QA06 original event test hook remains available');
 }finally{Math.random=originalRandom;for(const k in api)delete api[k];Object.assign(api,oldApi);G.player=oldPlayer;G.veh=oldVeh;}
}

// Complete the authoritative story chapter through its existing talk/update
// path with fresh ordinary eligibility, not merely a detached helper call.
{
 const {prepareStartingCredits,STARTING_CREDITS_FLAG:k}=await import('../js/starting-credits.js');
 for(const amount of [undefined,2500,0]){
  reset();G.startingCredits=amount;prepareStartingCredits(G.flags,true);
  missions.start(3);missions.talkTo('marsh');talkThrough(/Tear it up/);missions.update(.1);
  const awarded=amount??10_000_000,expected=400+awarded;
  ok(G.story===1&&G.credits===expected&&G.flags[k]?.amount===awarded,'actual native tutorial one-time grant '+awarded+' in addition to unchanged reward');
  const again=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,step:0,flags:G.flags,credits:G.credits})),VEH);
  G.flags=again.flags;G.credits=again.credits;G.startingCredits=77;missions.start(0);missions.update(.1);
  ok(G.credits===expected&&G.flags[k]?.amount===awarded,'Continue and changed preference do not repay '+awarded);
 }
}
// Dead Weight uses the same checkpoint restart for a defeat and the pause
// action. This exercises the actual checkpoint, clamp combat and disposal.
{
  const { openingFlightRetry } = await import('../js/deadweight.js');
  const oldOnFoot = api.onFoot, oldSave = api.save, oldPlayer = G.player, oldCraft = G.veh, oldCamera = G.cam;
  let writes = 0;
  try {
    reset();
    const craft = { owned: true, type: 'kestrel', pos: V3(400, 600, 2030), hull: 42 };
    const player = { alive: true, pos: craft.pos };
    Object.assign(G, { mode: 'fly', player, veh: craft, cam: { position: craft.pos }, credits: 612, cargo: { scrap: 3 }, flags: { dw: 1 } });
    api.onFoot = () => false;
    api.save = () => writes++;
    missions.start(2, { step: 2 });
    missions.update(.1);
    const hull = G.hulk, clamp = G.ents.find(e => e.type === 'clamp');
    const originalHull = hull.group.userData.lit.geometry;
    let retired = 0, ownedGeometries = 0, retiredShared = false;
    for (const mesh of [hull.clamps[0].mesh, clamp.group]) mesh.traverse(node => {
      if (!node.geometry) return;
      ownedGeometries++;
      node.geometry.addEventListener('dispose', () => retired++);
    });
    originalHull.addEventListener('dispose', () => { retiredShared = true; });
    const snapshot = () => JSON.stringify({ flags: G.flags, credits: G.credits, cargo: G.cargo, rpg: R.rpgSave() });
    const before = snapshot();
    clamp.hit(999, player);
    G.target = clamp;
    ok(!clamp.alive && hull.clamps[0].off && snapshot() === before, 'real clamp breaks without a permanent kill payout');
    const guard = openingFlightRetry();
    ok(!!guard && guard(), 'resumable clamp checkpoint offers its own restart');
    G.crossing = true;
    ok(!guard(), 'transition invalidates an offered restart');
    G.crossing = false;
    craft.pos.set(400, 575, 1850);
    ok(!guard(), 'retry cannot spawn the scripted freighter inside the craft');
    craft.pos.set(400, 600, 2030);
    missions.onDeath(); // both paths use the mission runner’s original restart
    ok(!guard() && G.hulk !== hull && !hull.group.parent && ownedGeometries > 0 && retired === ownedGeometries && !retiredShared && !G.target,
      'retry retires only its own hull attachments and invalidates previous callbacks');
    ok(writes === 0 && G.veh === craft && craft.hull === 42 && snapshot() === before,
      'retry keeps current craft, damage, credits, cargo, skills and original Format-2 progress');
    missions.update(.1);
    ok(missions.step() === 2 && G.flags.dw === 1 && G.ents.filter(e => e.type === 'clamp' && e.alive).length === 3,
      'retry remounts exactly three clamps in the same checkpoint');
    G.flags.dw = 2;
    missions.start(2, { step: 2 });
    ok(!openingFlightRetry(), 'ordinary paid patrol combat cannot be restarted from Pause');
    missions.start(3, { step: 3 });
    ok(!openingFlightRetry(), 'later Canopy delivery does not expose the flight checkpoint');
  } finally {
    Object.assign(G, { player: oldPlayer, veh: oldCraft, cam: oldCamera, crossing: false });
    api.onFoot = oldOnFoot;
    api.save = oldSave;
  }
}
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
