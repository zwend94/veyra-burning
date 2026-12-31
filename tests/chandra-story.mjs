// Chandra after the hearing, driven through the real mounted surface: its
// registered prompts, dialogue options, rewards and Format-2 save slots.
// Every remedy and both endings of each personal account, what each answer
// needs, old and damaged saves, and no reward twice. node tests/chandra-story.mjs
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) }; globalThis.matchMedia = () => ({ matches: false, addEventListener: noop }); globalThis.addEventListener = noop;
const { G, V3 } = await import('../js/core.js'), { surfaceFor, prepareZone } = await import('../js/universe.js'); await import('../js/chandra.js');
const D = await import('../js/chandra-data.js'), S = await import('../js/chandra-story-state.js'), P = await import('../js/chandra-story-people.js'), { STORY_SITES } = await import('../js/chandra-story.js');
const { ui } = await import('../js/ui.js'), { solid } = await import('../js/world.js'), { rpgLoad, rpgSave, CAP, def, itemCount, addItem, takeItem } = await import('../js/rpg.js');
const { journalLoad, journalSave, unlocked } = await import('../js/journal.js'), { value, stage } = await import('../js/relations.js'), { createSaves, stow, unstow } = await import('../js/saves.js'), { VEH } = await import('../js/ships.js');
const { narrativeCues } = await import('../js/chandra-narrative.js'), { cinematicDefinition } = await import('../js/campaign-cinematics.js'), { boundedGroundPath } = await import('../js/surface-path.js');
const ok = m => console.log('ok    ' + m), planet = surfaceFor('chandra'), handles = [], pos = V3();
const storage = new Map(), ls = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) };
Object.assign(G, { zone: 'chandra', mode: 'foot', flags: {}, credits: 0, player: { alive: true, pos, hp: 100, maxHp: 100, focus: 60, focusMax: 60 }, places: planet.regions(), handles, vehicles: [], ents: [] }); rpgLoad(); journalLoad();
let sheet = { opts: [], text: '' };
ui.choose = q => { sheet = q; }; ui.banner = noop; ui.toast = noop;
const snapshot = () => stow({ v: 2, story: 1, flags: G.flags, credits: G.credits, owned: ['kestrel'], rpgx: { rpg: rpgSave(), journal: journalSave() } });
let slots = createSaves({ ls, ships: VEH });
const reload = () => { slots = createSaves({ ls, ships: VEH }); const s = unstow(slots.read(1), CAP, e => def(e?.id)?.kind !== 'quest'); G.flags = s.flags; G.credits = s.credits; rpgLoad(s.rpgx.rpg); journalLoad(s.rpgx.journal); };
let disk = '';
// Nothing earned by a prompt or an answer may be left only in memory.
const earned = () => { const s = snapshot(), x = s.flags.chandra || {}; return JSON.stringify([s.credits, s.rpgx, x.delivery, x.threads, x.marks, x.step, s.flags.rel, s.flags.granted, s.flags.econ?.lasting]); };
const kept = (act, what) => { const before = earned(); act(); const after = earned(); if (after !== before) assert.equal(after, disk, 'saved with its rewards: ' + what); };
G.api = { save() { disk = earned(); assert.ok(slots.write(1, snapshot())); }, radio: noop, shop: noop, heal: noop, playerPos: () => pos, dockedAt: () => null, placeAtPoint: noop, removeEnts: noop, interact(d) { const h = { ...d, remove() { const i = handles.indexOf(h); if (i >= 0) handles.splice(i, 1); } }; handles.push(h); return h; } };
await prepareZone('chandra'); planet.load();
const tick = () => planet.campaign.update(1 / 60, pos);
const spot = k => { const [x, z] = STORY_SITES[k] || D.SITES[k]; return V3(x, D.height(x, z), z); };
const PROMPT = { assembly: 'Talk to Clerk Mara Vei', ministry: 'Talk to Auditor Senn Rake', archive: 'Talk to Ione Kelt', university: 'Talk to Professor Neris Aven', embassy: 'Talk to Envoy Pel Orrun', garden: 'Talk to Keeper Essa Fenn', civic: 'Talk to Witness Ren Sova', market: 'Talk to Rill Venn', residence: 'Visit Votive residence', landing: 'Visit the Commonwater pump landing', factor: 'Talk to Factor Corvin Stade', markCivic: 'Read the old pump mark', markLake: 'Read the old pump mark', markOrchard: 'Read the old pump mark' };
const press = k => { pos.copy(spot(k)); tick(); const h = handles.find(h => h.zone === 'chandra' && h.label === PROMPT[k] && h.pos.distanceTo(pos) < h.r); assert.ok(h, 'prompt at ' + k); kept(h.f, k); };
const option = t => sheet.opts.find(o => o.t === t || o.t.startsWith(t));
const pick = t => { const o = option(t); assert.ok(o, `option "${t}" in ${sheet.opts.map(o => o.t).join(' | ')}`); assert.ok(!o.off, 'enabled: ' + t); if (o.f) kept(o.f, t); return o.f; };
const locked = (t, need) => { const o = option(t); assert.ok(o?.off, 'locked: ' + t); assert.match(o.note, need); };
const f = () => G.flags.chandra;
const fresh = (credits = 100) => { G.flags = {}; G.credits = credits; rpgLoad(); journalLoad(); };
const talk = (site, ...topics) => { press(site); pick('Talk with ' + P.PEOPLE[site].first); for (const t of topics) { pick(t); pick('Ask something else'); } };
const hearing = (response, reform) => {
  for (const [site, choice] of [['assembly', 'Take the public commission'], ['ministry', 'Record the two receipts'], ['archive', 'Certify the copy'], ['university', response === 'publish' ? 'Publish the record' : 'Offer a mediated hearing'], ['embassy', 'Record the delegation'], ['garden', 'Compare the watershed account'], ['assembly', reform === 'review' ? 'Recommend independent review' : 'Recommend a sunset clause'], ['civic', 'Witness the proposed reform'], ['assembly', 'Ratify the recommendation']]) { press(site); pick(choice); }
  assert.equal(f().step, 9);
};

// ---- the new places are clear, apart from other prompts and reachable on foot
{
  pos.copy(spot('arrival')); tick();
  const clear = (x, z) => !D.waterAt(x, z) && solid(x, D.height(x, z) + 1.1, z, .55, .7).length === 0;
  const from = { landing: [D.SITES.shore[0], D.SITES.shore[1] + 4], factor: [-90, -40], markCivic: [-78, 84], markLake: [336, -200], markOrchard: [-350, 236] };
  for (const [k, [x, z]] of Object.entries(STORY_SITES)) {
    assert.ok(clear(x, z), 'clear ' + k);
    const route = boundedGroundPath(from[k], [x, z], { clear, center: [x, z], step: 1.5, extent: 80 }); assert.ok(route?.length, 'walkable ' + k);
    const mine = handles.find(h => h.zone !== undefined && h.pos.x === x && h.pos.z === z); assert.ok(mine, 'registered ' + k);
    for (const h of handles) if (h !== mine && h.zone === 'chandra') assert.ok(h.pos.distanceTo(mine.pos) >= h.r + mine.r, `${k} overlaps ${h.label}`);
  }
  assert.equal(handles.find(h => h.label === PROMPT.factor).zone, '', 'no factor before there is a delivery');
  ok('five new places: clear, separate from every other prompt and reachable on foot');
}
// ---- the landing shows what was decided, and what stands there is solid
{
  const [x, z] = STORY_SITES.landing, at = () => solid(x, D.height(x, z - 3.4) + .5, z - 3.4, .2, .3).length;
  const set = chandra => { G.flags = { chandra }; tick(); return at(); };
  assert.equal(set({ step: 4 }), 0, 'nothing is landed before the hearing ends');
  assert.ok(set({ step: 9 }) > 0, 'crates');
  for (const [outcome, stands] of [['restore', true], ['commons', true], ['accept', true], ['recover', false]]) assert.equal(set({ step: 9, delivery: { at: 4, found: 1, claim: 3, strong: 3, outcome } }) > 0, stands, outcome);
  G.flags = {}; tick();
  ok('crates, pumps or an empty quay follow the saved outcome');
}

// ---- conversations: questions, trust earned once, trusted questions, old lines replaced
{
  fresh();
  press('assembly'); assert.match(sheet.text, /Same pumps, same lot number/); assert.ok(option('Take the public commission'));
  press('garden'); assert.doesNotMatch(sheet.text, /docket is open/);
  talk('assembly'); assert.ok(!option('What would you change'), 'trusted question waits');
  pick('Where did you grow up?'); assert.equal(value('chandra-mara'), 6); pick('Ask something else'); pick('Where did you grow up?'); assert.equal(value('chandra-mara'), 6, 'once');
  pick('Ask something else'); pick('What do you think happens next?'); assert.equal(stage('chandra-mara'), 'ally');
  pick('Ask something else'); assert.ok(option('What would you change')); pick('Back to business'); assert.ok(option('Take the public commission'));
  for (const site of Object.keys(P.PEOPLE)) { assert.ok(P.greeting(site, G.flags).length > 20, site); assert.ok(P.TOPICS[site].length >= 2, site); for (const q of P.TOPICS[site]) assert.ok(q.text(G.flags).length > 30, site + q.key); }
  press('residence'); assert.ok(option('Talk with Tovan') && option('Buy apartment (900)'));
  hearing('publish', 'review');
  assert.equal(value('chandra-ione'), 8); assert.equal(value('chandra-pel'), -4); assert.equal(value('chandra-essa'), 6); assert.equal(value('chandra-ren'), 12, 'review and witness');
  press('archive'); assert.match(sheet.text, /your receipt/); ok('eleven people answer questions, trust is counted once, and choices change how they greet you');
}


// ---- all four existing hearing combinations: actual prompts remember prior
// decisions and reject stale dialogue callbacks after Format-2 Continue.
for (const response of ['publish', 'mediate']) for (const reform of ['review', 'sunset']) {
  fresh();
  for (const [site, choice] of [['assembly','Take the public commission'],['ministry','Record the two receipts'],['archive','Certify the copy']]) { press(site); pick(choice); }
  assert.equal(f().step, 3);
  press('university');
  const responseChoice = response === 'publish' ? 'Publish the record' : 'Offer a mediated hearing';
  const stale = option(responseChoice).f;
  reload(); // Exact same stage, a different Format-2 session object.
  const before = earned();
  stale();
  assert.equal(f().step, 3, 'old hearing callback cannot advance a reloaded session');
  assert.equal(earned(), before);
  press('university');
  const live = pick(responseChoice);
  assert.equal(f().response, response);
  const once = earned();
  live(); assert.equal(earned(), once, 'repeated choice cannot duplicate the record or reward');
  assert.match(journalSave().log.at(-1).text, response === 'publish' ? /published the duplicate payment record/ : /requested a mediated hearing/);
  assert.match(planet.campaign.objective().text, /Pel.*Liaison Court/);
  press('embassy');
  assert.match(sheet.text, response === 'publish' ? /copy you published/ : /mediated hearing/);
  pick('Record the delegation');
  press('garden');
  assert.match(sheet.text, response === 'publish' ? /published receipts/ : /mediated settlement/);
  pick('Compare the watershed account');
  press('assembly');
  assert.match(sheet.text, response === 'publish' ? /published receipt/ : /mediated account/);
  pick(reform === 'review' ? 'Recommend independent review' : 'Recommend a sunset clause');
  assert.match(journalSave().log.at(-1).text, reform === 'review' ? /independent review/ : /expiry date/);
  assert.match(planet.campaign.objective().text, reform === 'review' ? /reviewer appointments/ : /service after expiry/);
  reload();
  press('civic');
  assert.match(sheet.text, reform === 'review' ? /who appoints the reviewers/ : /who keeps the pumps running/);
  pick('Witness the proposed reform');
  assert.match(journalSave().log.at(-1).text, reform === 'review' ? /appointment of reviewers/ : /service after expiry/);
  press('assembly');
  assert.match(sheet.text, response === 'publish' ? /published receipt remains/ : /mediated account must remain/);
  assert.match(sheet.text, reform === 'review' ? /objection about appointments/ : /objection about service after expiry/);
  pick('Ratify the recommendation');
  assert.equal(f().step, 9);
  assert.equal(f().response,response);
  assert.equal(f().reform,reform);
  assert.match(journalSave().log.at(-1).text, /next delivery remains to be checked/);
  reload();
  const office = reform === 'review' ? 'archive' : 'ministry';
  press(office);
  assert.match(sheet.text,reform === 'review' ? /independent countersignature/ : /statutory date/);
  assert.ok(option(reform === 'review' ? 'Witness the independent review docket' : 'Enter the sunset deadline'));
  press('civic');
  assert.doesNotMatch(sheet.text,/vendor appealed the publication|Every party has signed the mediated account|The review office has the ledger/);
  assert.match(sheet.text,/signed that you made your recommendation honestly/);
  assert.equal(S.cleanDelivery(f().delivery).at, 0, 'no replacement-pump story advance from the hearing');
}
ok('four existing public-hearing branches remember prior choices, point to the actual office and record dissent, reject stale/repeated callbacks, survive Continue and retain individual citizen greetings');

// ---- the next delivery, each remedy, what it needs and what stays
const BASE = 420;
const settle = id => ({ restore: 'Have the vendor rebuild', commons: 'Hand the pumps to', recover: 'Claw back', accept: 'Keep these pumps' })[id];
function deliver({ response, reform = 'sunset', outcome, checks, answers, marks = [], trust = [], kit = false }) {
  fresh(); for (const [site, ...topics] of trust) talk(site, ...topics); hearing(response, reform);
  for (const k of marks) press(k);
  press('assembly'); pick('Ask about the replacement pumps'); pick('Stand at the receiving'); assert.equal(f().delivery.at, 1);
  assert.equal(planet.campaign.objective().title, 'The Next Delivery'); assert.equal(planet.campaign.marker().pos.distanceTo(spot('landing')), 0);
  reload(); assert.equal(S.cleanDelivery(f().delivery).at, 1, 'accepted delivery survives a reload');
  press('landing'); locked('Count the crates', /Rill/); locked('Prime a pump', /Essa/); assert.ok(!option('Take what you have'), 'nothing to take yet');
  if (checks.includes('count')) { press('market'); pick('Ask for the porters’ count'); }
  if (checks.includes('pressure') && !kit) { press('garden'); pick('Borrow the reservoir gauge'); }
  for (const c of checks) {
    press('landing');
    if (c === 'pressure' && kit) { addItem('repair_kit', 1); press('landing'); const n = itemCount('repair_kit'), rig = pick('Rig your own gauge'); assert.equal(itemCount('repair_kit'), n - 1); rig(); assert.equal(itemCount('repair_kit'), n - 1, 'one kit, once'); }
    else pick({ plates: 'Open a crate', count: 'Count the crates', pressure: 'Prime a pump' }[c]);
  }
  press('landing'); pick('Take what you have'); assert.equal(f().delivery.at, 2); assert.equal(planet.campaign.marker().pos.distanceTo(spot('factor')), 0);
  let strong = 0;
  for (const [i, [answer, holds]] of answers.entries()) {
    reload(); press('factor'); assert.match(sheet.sub, new RegExp('claim ' + (i + 1)));
    const held = pick(answer); strong += holds; assert.equal(f().delivery.claim, i + 1); assert.equal(f().delivery.strong, strong);
    held(); assert.equal(f().delivery.claim, i + 1, 'one answer per claim');
  }
  assert.equal(f().delivery.at, 3);
  press('assembly'); pick('Put a pump remedy');
  const ready = S.remedyOptions(G.flags).filter(r => r.ready).map(r => r.id); assert.ok(ready.includes(outcome), outcome + ' open: ' + ready);
  for (const r of S.remedyOptions(G.flags)) assert.equal(!!option(settle(r.id)).off, !r.ready, r.id);
  const before = G.credits, kits = itemCount('repair_kit'), civic = f().civic;
  pick(settle(outcome)); assert.equal(G.credits, before, 'the cost is shown first'); const move = pick('Move it');
  assert.equal(f().delivery.outcome, outcome); assert.equal(G.credits - before, BASE); assert.equal(itemCount('repair_kit'), kits + 1); assert.ok(f().civic > civic); assert.ok(unlocked('chandra-next-delivery'));
  assert.equal(G.flags.econ.lasting['chandra-next-delivery'].good, 'saltroot');
  move(); assert.equal(G.credits - before, BASE, 'no second payment');
  reload(); assert.equal(f().delivery.outcome, outcome); assert.equal(G.flags.econ.lasting['chandra-next-delivery'].who, 'chandra-ceramics');
  press('assembly'); assert.ok(!option('Put a pump remedy') && !option('Ask about the replacement pumps'));
  const cue = narrativeCues(f(), 'assembly').find(q => q.id === 'chandra.next-delivery.' + outcome); assert.ok(cue && cinematicDefinition(cue), 'a scene for ' + outcome);
  press('landing'); assert.ok(!option('Stand at the receiving') && !option('Open a crate')); press('factor'); assert.ok(!sheet.opts.some(o => o.t.startsWith('Then')));
  assert.notEqual(P.greeting('garden', G.flags), P.greeting('garden', {}));
  // Even a record wiped by hand cannot earn the reward again.
  delete f().delivery; const paid = G.credits; G.flags.chandra.delivery = { at: 3, found: 7, claim: 3, strong: 3 }; press('assembly'); pick('Put a pump remedy'); pick(settle('recover')); pick('Move it'); assert.equal(G.credits, paid);
}
deliver({ response: 'publish', outcome: 'restore', checks: ['plates', 'count', 'pressure'], answers: [['The maker’s plates', 1], ['The porters counted', 1], ['At two-thirds pressure', 1]] });
deliver({ response: 'mediate', outcome: 'commons', checks: ['count'], answers: [['Then you will welcome', 0], ['The porters counted', 1], ['The harm is that', 0]] });
deliver({ response: 'publish', outcome: 'recover', checks: ['pressure'], kit: true, answers: [['Then you will welcome', 0], ['Then show me nine', 0], ['At two-thirds pressure', 1]] });
deliver({ response: 'mediate', outcome: 'accept', checks: ['plates'], answers: [['Then you will welcome', 0], ['Then show me nine', 0], ['The harm is that', 0]] });
ok('four remedies from four kinds of evidence, saved at every stage, paid once');

// Trust and exploration open answers that nothing else does.
// A review keeps Essa’s trust; a sunset clause, which they dislike, would cost it.
deliver({ response: 'publish', reform: 'review', outcome: 'restore', checks: ['plates'], marks: ['markCivic', 'markLake'], trust: [['garden', 'How long have you watched', 'Is the emergency reserve'], ['archive', 'Do you read everything']], answers: [['Old pumps all over', 1], ['Ione has both payments', 1], ['Essa’s reserve', 1]] });
deliver({ response: 'mediate', outcome: 'commons', checks: ['plates'], trust: [['embassy', 'Who are you really', 'What do the households']], answers: [['The maker’s plates', 1], ['Pel holds your signature', 1], ['The harm is that', 0]] });
{
  fresh(); hearing('publish', 'review'); press('assembly'); pick('Ask about the replacement pumps'); pick('Stand at the receiving'); press('landing'); pick('Open a crate'); press('landing'); pick('Take what you have'); press('factor');
  locked('Old pumps all over', /pump marks/); assert.ok(!option('Pel holds'), 'the other route’s paper is not offered');
  pick('The maker’s plates'); pick('Hear the next claim'); locked('The porters counted', /porters/); locked('Ione has both', /Ione/); pick('Then show me nine'); press('factor'); locked('At two-thirds', /pressure/); locked('Essa’s reserve', /Essa/); pick('The harm is that');
  press('assembly'); pick('Put a pump remedy'); locked('Have the vendor rebuild', /two/); locked('Hand the pumps to', /porters or Pel/); assert.ok(!option('Claw back').off && !option('Keep these pumps').off);
  ok('a hearing answered badly still ends, with two honest remedies left open');
}

// ---- two people's own accounts, both endings, only once trusted
for (const [senn, mara] of [['Put it in the register', 'File it in your own name'], ['Stay, and add', 'I will read it']]) {
  fresh(); press('ministry'); assert.ok(!option('Ask what Senn suspected')); hearing('mediate', 'sunset'); press('ministry'); assert.ok(!option('Ask what Senn suspected'), 'not before Senn trusts you');
  talk('ministry', 'Why accounts?', 'How did the second payment'); press('ministry'); pick('Ask what Senn suspected'); assert.equal(f().threads.senn.at, 1); assert.equal(planet.campaign.objective().title, 'The Second Signature');
  reload(); press('archive'); pick('Ask for the payment register'); press('ministry'); pick('Decide the second signature');
  let before = G.credits; const chose = pick(senn); chose(); assert.equal(G.credits - before, 150); assert.equal(f().threads.senn.at, 3);
  talk('assembly', 'Where did you grow up?'); press('assembly'); pick('Ask about the low-water wards'); assert.equal(planet.campaign.marker().pos.distanceTo(spot('landing')), 0);
  press('landing'); pick('Read the old low-water line'); press('assembly'); pick('Tell Mara the line'); const salts = itemCount('quiet_salts'), own = pick(mara); own(); assert.equal(itemCount('quiet_salts'), salts + 2);
  reload(); assert.equal(f().threads.mara.choice, mara.startsWith('File') ? 'own' : 'unnamed'); assert.equal(f().threads.senn.choice, senn.startsWith('Put') ? 'open' : 'second');
  press('assembly'); assert.ok(!option('Ask about the low-water') && !option('Tell Mara the line')); press('ministry'); assert.ok(!option('Decide the second'));
  assert.match(P.greeting('ministry', G.flags), senn.startsWith('Put') ? /free auditor/ : /two signatures/);
}
ok('Senn’s signature and Mara’s page: both endings of each, earned by trust, saved and paid once');

// ---- old pump marks, the adviser and the public record
{
  fresh(); for (const k of ['markCivic', 'markLake', 'markOrchard']) { press(k); press(k); }
  assert.equal(f().marks, 7); assert.equal(G.credits, 190); reload(); press('markLake'); assert.equal(G.credits, 190);
  press('archive'); pick('Open the public record'); assert.match(sheet.name + sheet.sub, /1 of 19/); assert.ok(!option('Enter four'));
  hearing('publish', 'review'); f().accountability = 'review'; f().liaison = 'done';
  press('archive'); pick('Open the public record'); const credits = G.credits, kits = itemCount('repair_kit'), claim = pick('Enter four finished works'); assert.equal(G.credits - credits, 200); assert.equal(itemCount('repair_kit'), kits + 2); claim(); assert.equal(G.credits - credits, 200);
  assert.ok(!option('Enter four')); reload(); press('archive'); pick('Open the public record'); assert.ok(!option('Enter four') && !option('Enter nine'));
  f().adviser = true; press('assembly'); pick('Ask about the replacement pumps'); pick('Stand at the receiving'); press('landing'); assert.match(sheet.text, /Neris, at your shoulder/);
  f().adviser = false; press('landing'); assert.doesNotMatch(sheet.text, /Neris/);
  assert.equal(S.RECORD.length, 19); assert.equal(S.recordDone({}).filter(q => q.done).length, 0);
  ok('three pump marks, the adviser’s asides, and record milestones paid once');
}

// ---- older and damaged saves
{
  // A finished hearing from before any of this: nothing is owed or assumed, and it is all on offer.
  G.flags = { chandra: { step: 9, response: 'publish', reform: 'sunset', civic: 40, trust: 30, immersion: { hearing: { at: 3, choice: 'record' } } } }; G.credits = 50; rpgLoad(); journalLoad(); G.api.save(); reload();
  assert.equal(planet.campaign.objective(), null); press('assembly'); assert.ok(option('Ask about the replacement pumps'));
  assert.deepEqual([S.cleanDelivery(f().delivery).at, S.threadOf(G.flags, 'senn').at, S.marksOf(G.flags), G.credits], [0, 0, 0, 50]);
  G.flags = { chandra: { step: 4, response: 'publish' } }; press('assembly'); assert.ok(!option('Ask about the replacement pumps')); assert.equal(S.deliveryAct(G.flags, 'accept'), null);
  for (const bad of [null, 7, 'x', [], { at: 99 }, { at: 4 }, { at: 4, outcome: '__proto__', found: 7 }, { at: 2, found: 0 }, { at: 3, found: -1, strong: 9 }]) {
    const d = S.cleanDelivery(bad); assert.ok(d.at >= 0 && d.at <= 3 && d.strong <= d.claim && d.outcome === null, JSON.stringify(bad));
    for (const id of ['senn', 'mara']) assert.ok(S.cleanThread(id, bad).at <= 3 && S.cleanThread(id, bad).choice === null);
  }
  assert.equal(S.marksOf({ chandra: { marks: 99 } }), 0);
  ok('old saves keep their money and progress, and damaged records read as not started');
}
planet.unload(); assert.equal(handles.length, 0); ok('every prompt released on departure');
console.log('PASS  Chandra story');
