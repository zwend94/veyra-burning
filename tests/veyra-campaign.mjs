// Real mission runner and save parser with stubbed world/input. This verifies
// story state, activation, choices and rewards; it is not a browser playtest.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c);}`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()), apply: () => any(), construct: () => any(), set: () => true });
Object.assign(globalThis, { document: any(), window: globalThis, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop }), requestAnimationFrame: noop, AudioContext: function () { return any(); }, addEventListener: noop });

const { G, V3 } = await import('../js/core.js'), { missions: M } = await import('../js/missions.js'), { ui } = await import('../js/ui.js');
const R = await import('../js/rpg.js'), { upgrade, stow, unstow } = await import('../js/saves.js');
const rel = await import('../js/relations.js');
const { log, journalSave, journalLoad } = await import('../js/journal.js');
const { campaignEndingOptions } = await import('../js/veyra-campaign-state.js');

let dialog, here, handles, entered, quitEncounter, passedTurn, autosaves, resumedRoom, valechIntro, keystoneGrants;
const me = V3(0, 0, 0), player = { pos: me, camYaw: 0, pushCd: 0, pullCd: 0, focus: 100, alive: true };
const by = new Map(), names = new Map(), np = new Map();
const home = { odessa: 'halden', vane: 'tether', hessel: 'stillwater', hale: 'court', tamsin: 'halden', deke: 'patience', moth: 'sump',
  vessa: 'silt', tallant: 'silt', sprat: 'silt', lusk: 'deeps', dessa: 'footings', saffi: 'sumpward', tarrow: 'stillwater', mabry: 'footings' };
const keystones = () => [...R.rpgState().inventory, ...(G.flags.locker?.gear || [])].filter(g => g.id === 'tether_key').length;
const key = p => p.toArray().map(Math.round).join(',');
function site(id) {
  if (!by.has(id)) {
    const x = 200 * (1 + by.size), pos = V3(x, 0, -x), spots = {}, node = pos.toArray();
    const door = { front: V3(x + 25, 0, -x) }, room = ['counterhall', 'quietannex'].includes(id);
    spots.spawn = pos;
    by.set(id, { id, pos, name: id, kind: room ? 'campaign' : 'town', spots: new Proxy(spots, { get(t, k) {
      if (!Object.hasOwn(t, k)) t[k] = V3(x + Object.keys(t).length * 2, 0, -x + 12);
      names.set(key(t[k]), id); return t[k];
    } }), nodes: Array.from({ length: 12 }, (_, i) => [node[0] + 6 * Math.cos(i / 2), 0, node[2] + 6 * Math.sin(i / 2)]), door });
    names.set(key(pos), id); names.set(key(door.front), id);
  }
  return by.get(id);
}
function npcPos(id) {
  if (!np.has(id)) {
    const me = site(home[id] || id).pos.clone().add(V3(np.size + 1, 0, 0));
    np.set(id, me); names.set(key(me), home[id] || id);
  }
  return np.get(id).clone();
}
ui.choose = o => { dialog = o; }; ui.isOpen = () => !!dialog;
ui.toast = ui.banner = ui.radio = noop;
ui.bundle = f => f();
const api = {
  place: site, npcPos, playerPos: () => me.clone(), onFoot: () => G.mode === 'foot', dockedAt: () => here,
  save: () => autosaves++, clearHeat: () => (G.heat = 0), footing: () => true, touch: () => false,
  interact(o) { const h = { ...o, remove() { h.dead = true; } }; handles.push(h); return h; },
  capital: () => null, spawnShips: () => [],
  spawnTroops(looks, f, pts, o) {
    const l = pts.map((p, i) => ({ alive: true, hull: 50, faction: f, kind: 'troop', type: looks[i % looks.length], pos: p, opts: o }));
    G.ents.push(...l); return l;
  },
  removeEnts(list) { for (const e of list) { if (e.alive) e.removed = true; e.alive = false; } G.ents = G.ents.filter(e => !list.includes(e)); },
};
G.api = new Proxy(api, { get(t, k) { return Object.hasOwn(t, k) ? t[k] : () => null; } });
function reset(flags = {}) {
  dialog = null; here = null; handles = []; entered = new Set(); quitEncounter = false; passedTurn = false; autosaves = 0; resumedRoom = new Set(); valechIntro = false; keystoneGrants = 0;
  Object.assign(G, { ents: [], vehicles: [], handles: [], npcs: {}, player, story: 8, flags: { won: true, hush: true, blade: true, hushQ: 2, ...flags }, zone: 'city', mode: 'foot', time: 8,
    credits: 1800, rep: 0, heat: 0, joined: true, cargo: {}, mods: [], fleet: {}, ship: 'kestrel', owned: ['kestrel'] });
  R.rpgLoad(undefined); journalLoad(undefined);
  me.set(0, 0, 0);
  Object.assign(player, { camYaw: 0, focus: 100, pushCd: 0, pullCd: 0 });
  M.start(0);
}
function chooseTop(patterns) {
  const o = dialog; dialog = null;
  const buttons = o.opts.filter(p => !p.off);
  const pick = patterns.map(x => buttons.find(b => x.test(b.t))).find(Boolean) || buttons[0];
  assert.ok(pick && !/^Leave$|^Not yet$/.test(pick.t), `No playable option in ${o.text}: ${buttons.map(q=>q.t)}`);
  const prior = G.flags.granted?.veyra_second_keystone, before = keystones();
  pick.f?.();
  if (!prior && G.flags.granted?.veyra_second_keystone) {
    assert.equal(keystones(), before + 1, 'exactly one keystone granted by the workstone; normal chapter loot can award separate gear');
    keystoneGrants++;
  }
  return pick.t;
}
function open(id, option) {
  dialog = null; G.zone = id === 'deke' ? 'space' : 'city'; me.copy(npcPos(id)); here = home[id];
  M.talkTo(id); assert.ok(dialog, `Expected ${id} dialogue`);
  assert.match(chooseTop([option]), option);
}
function snapshot() {
  return upgrade(JSON.parse(JSON.stringify(stow({ v: 2, story: G.story, flags: G.flags, credits: G.credits, step: M.step(), job: M.jobState(), rpgx: { rpg: R.rpgSave(), journal: journalSave() }, mods: G.mods, fleet: G.fleet, owned: G.owned, ship: G.ship }))), { kestrel: {} });
}
function reload() {
  const save = unstow(snapshot(), R.CAP, e => R.def(e?.id)?.kind !== 'quest');
  G.flags = save.flags; G.credits = save.credits; G.mods = save.mods; G.fleet = save.fleet;
  R.rpgLoad(save.rpgx.rpg); journalLoad(save.rpgx.journal);
  M.start(save.step, save); dialog = null;
}
function tick(kind, opts) {
  if (dialog) {
    if (dialog.name === 'Commander Edrin Valech, live') {
      assert.match(dialog.text, G.flags.arc?.valech?.receipt ? /kept the receiver’s copy/ : /I signed the convoy allocation/);
      valechIntro = true;
    }
    chooseTop(opts); return;
  }
  const o = kind === 'story' ? M.objective() : M.jobObjective();
  if (!o) return;
  const mark = M.markers().find(m => m.kind === kind);
  assert.ok(mark, o.text + ' missing marker');
  if (mark.entrance) {
    assert.deepEqual(mark.pos.toArray(), site(mark.entrance).door.front.toArray(), 'resume targets the real exterior instead of the sky');
    here = mark.entrance; me.copy(site(here).spots.spawn);
    resumedRoom.add(here); return;
  }
  here = names.get(key(mark.pos)); G.zone = mark.zone; G.mode = 'foot'; me.copy(mark.pos);
  if (/^Enter /.test(o.text)) { entered.add(here); }
  if (/^Free /.test(o.text)) {
    // Same standing record as shipped liberation; do not simulate setpiece combat here.
    const old = M.step(); M.update(.05);
    if ((G.flags.posts?.[here] & 7) !== 7) { assert.equal(M.step(), old, 'not free yet'); (G.flags.posts ||= {})[here] = 7; }
  }
  if (/^Open the Hall|^Use Push, Pull/.test(o.text)) (G.flags.deepl ||= {}).echo = 1;
  if (/and (Push|Pull)$/.test(o.text)) {
    const verb = o.text.endsWith('Push') ? 'push' : 'pull';
    me.z += 3; player.camYaw = 0; player[verb + 'Cd'] = 0; M.update(.05);
    player[verb + 'Cd'] = verb === 'push' ? 1.2 : .3;
  }
  M.update(.05);
  if (dialog) return;
  const hostiles = G.ents.filter(e => e.alive && e.faction !== 'kindling');
  if (hostiles.length) {
    if (!quitEncounter && /Silencer|cordon/.test(o.text)) {
      const was = M.objective()?.text || M.jobObjective()?.text;
      G.zone = 'kharuun'; M.update(.05); G.zone = 'city';
      // Simulate clearZone on crossing and assert the mission cannot win from it.
      api.removeEnts(hostiles); M.update(.05);
      assert.equal(M.objective()?.text || M.jobObjective()?.text, was);
      assert.ok(G.ents.some(e => e.alive && e.faction !== 'kindling'), 'troops reappear on re-entry');
      quitEncounter = true; return;
    }
    hostiles.forEach(e => { e.alive = false; e.hull = 0; });
    M.update(.05); return;
  }
  if ((kind === 'story' ? M.objective() : M.jobObjective())?.text !== o.text) return;
  const h = handles.find(h => !h.dead && h.zone === G.zone && me.distanceTo(h.pos) < 3);
  if (h) { h.f(); return; }
  const npc = [...np].find(([, p]) => p.distanceTo(mark.pos) < .01);
  if (npc && kind === 'job') M.talkTo(npc[0]);
}
function drive(kind, opts, max = 600) {
  const target = () => kind === 'story' ? M.objective() : M.jobObjective();
  const progress = new Set();
  for (let i = 0; i < max && (target() || dialog); i++) {
    const o = target(), state = kind === 'story' ? G.story + ':' + M.step() : M.jobState()?.i;
    if (o) progress.add(o.text);
    const mark = M.markers().find(m => m.kind === kind);
    // Restart a qualified checkpoint once during each run, not dialogue.
    if (!dialog && here && (here === 'counterhall' || here === 'quietannex') && !resumedRoom.has(here) && !/^Enter /.test(o?.text || '')
      && mark && names.get(key(mark.pos)) === here && !mark.pos.equals(site(here).door.front)) {
      const restore = here; reload();
      here = restore === 'counterhall' ? 'foundry' : 'sumpward';
      const after = M.markers().find(m => m.kind === kind);
      assert.equal(after?.entrance, restore, 'reload inside a sealed room marks its entrance');
    }
    if (!passedTurn && !dialog && (kind === 'story' ? G.story === 10 && M.step() === 1 : state >= 1)) {
      passedTurn = true; reload();
      assert.equal(kind === 'story' ? G.story + ':' + M.step() : M.jobState()?.i, state);
    }
    tick(kind, opts);
  }
  assert.equal(target(), null, JSON.stringify({ chapter: G.story, job: M.jobState(), objective: target(), flags: G.flags }));
  assert.equal(G.ents.filter(e => e.alive).length, 0, 'completed campaign leaves no live mission actors');
  assert.ok(autosaves > 0, 'mission state autosaves');
  return progress;
}

assert.match(M.chapter(0), /Grease and Gravity/);
assert.match(M.chapter(7), /Meridian Falls/);
assert.match(M.chapter(8), /Dark Buoy/);
assert.deepEqual(campaignEndingOptions({}), { charter: true, council: false, continuity: true });
assert.equal(campaignEndingOptions({ dominion: -20, align: 20 }).continuity, false);
reset({ hush: false, blade: false });
open('odessa', /After the Fire/);
assert.match(dialog.text, /Sump grate/);
assert.equal(M.objective(), null);
assert.equal(G.flags.veyraCampaign, undefined);
dialog = null; M.talkTo('tamsin'); assert.ok(!dialog.opts.some(o => /lift noticeboard/.test(o.t)));
dialog = null;

reset({ won: false, arc: { prologue: { beacon: 1 } } });
G.story = 3;
open('odessa', /Read the unacknowledged cargo receipt/);
assert.match(dialog.text, /E. Valech/);
chooseTop([/Keep a copy/]);
assert.deepEqual(snapshot().flags.arc, { prologue: { beacon: 1 }, valech: { receipt: 1 } });
assert.equal(G.story, 3, 'Act I receipt neither unlocks nor advances a chapter');

for (const [ending, reply] of [
  ['charter', /The Open Charter/], ['council', /Every Name Counted/], ['continuity', /The Water Keeps Running/],
]) for (const [custody, settle, expected] of [
  ['meter', /Grant Meter custody/, /scheduled audit/],
  ['witness', /Let witnesses keep/, /named witness/],
  ['public', /Publish totals/, /Household names/],
  ['declined', /Defer custody/, /next sitting/],
]) {
  const receipt = custody === 'public' || custody === 'declined';
  reset({ ...(receipt ? { arc: { prologue: { beacon: 1 }, valech: { receipt: 1 } } } : {}),
    orbitalOps: { 'kharuun-orbit': { 'water-manifest': 4, 'talc-seam': 4 } } }); assert.equal(M.objective(), null, 'existing Act I-completed slots are not forcibly enrolled');
  R.addStanding('traders', 35); R.addStanding('kindling', 60);
  open('odessa', /After the Fire/);
  const seen = drive('story', [reply, settle, /Teach the safe cuts/, /Make the first cut/]);
  assert.equal(G.story, 15);
  assert.ok(valechIntro, 'the actual live Act II relay displayed the correct introduction');
  assert.ok(resumedRoom.has('counterhall'), 'actually tested an indoor Continue at Counterweight');
  assert.equal(G.flags.veyraCampaign.ending, ending);
  for (const f of ['hollow', 'stillwater', 'counterPush', 'counterPull', 'keystone', 'truth']) assert.equal(G.flags.veyraCampaign[f], 1, f);
  assert.equal(Object.keys(G.flags.posts).length, 6);
  assert.ok(seen.size >= 23);
  assert.equal(keystoneGrants, 1);
  const count = keystones(); assert.ok(count >= 1);
  const credit = G.credits, rpg = R.rpgState(), xp = rpg.xp, align = rpg.align, standing = { ...rpg.standing }; reload(); M.update(.5);
  assert.deepEqual({ xp: R.rpgState().xp, align: R.rpgState().align, standing: R.rpgState().standing }, { xp, align, standing }, 'RPG progression and standings persist');
  assert.equal(keystones(), count, 'earned keystone persists in actual Format 2 RPG storage');
  assert.equal(keystoneGrants, 1);
  assert.equal(G.credits, credit, 'no repeat completion reward or keystone on Continue');
  assert.equal(snapshot().flags.veyraCampaign.ending, ending);
  assert.deepEqual(snapshot().flags.arc.valech, { ...(receipt ? { receipt: 1 } : {}), contact: 1, custody });
  if (receipt) assert.deepEqual(snapshot().flags.arc.prologue, { beacon: 1 });
  const earlier = snapshot();
  const roundTrip = upgrade(JSON.parse(JSON.stringify(earlier)), { kestrel: {} });
  assert.deepEqual(roundTrip.flags, earlier.flags, 'Format-2 repeated migration is stable');
  assert.deepEqual(roundTrip.flags.orbitalOps, { 'kharuun-orbit': { 'water-manifest': 4, 'talc-seam': 4 } }, 'campaign choices preserve completed off-world operations');
  assert.ok(roundTrip.mods.includes('surveyCradle'), 'earned orbital survey fitting persists with campaign and prologue state');
  G.zone = 'city'; dialog = null;
  open('hale', /How is the receipt settlement working/);
  assert.match(dialog.text, expected);
  dialog = null;
  // Actual NPC path offers the optional earned cinematic, independent from
  // the real mission runner's already committed choices/rewards.
  const filmed=[], known=new Set(), sceneFlags=JSON.stringify(G.flags), sceneCredits=G.credits;
  api.cinematic={register: def=>{filmed.push(def);return true;}, play:id=>{known.add(id);return true;}, seen:id=>known.has(id)};
  M.talkTo('hale'); const first=dialog.opts.find(o=>o.note==='Optional cinematic');assert(first);dialog=null;first.f();await Promise.resolve();
  assert.equal(filmed[0].id,'veyra.act3.receipt.'+custody);
  M.talkTo('hale'); const mandate=dialog.opts.find(o=>o.note==='Optional cinematic');assert(mandate);dialog=null;mandate.f();await Promise.resolve();
  assert.equal(filmed[1].id,'veyra.act3.mandate.'+ending);assert.equal(JSON.stringify(G.flags),sceneFlags);assert.equal(G.credits,sceneCredits);
  delete api.cinematic;
  // Real post-mandate NPC callback: defer, choose, duplicate click, Continue,
  // repeat conversation; no replayed chapter currency/XP or overwritten ending.
  open('tamsin', /Help Tamsin with the lift noticeboard/);
  assert.match(dialog.text, { charter: /carrier has promised/, council: /Floor delegate/, continuity: /Meter has kept/ }[ending]);
  chooseTop([/Let me think/]); assert.equal(G.flags.veyraCampaign.liftRecord, undefined);
  open('tamsin', /Help Tamsin with the lift noticeboard/);
  const totals = custody === 'meter' || custody === 'public', lift = totals ? 'totals' : 'witnesses';
  const button = dialog.opts.find(o => (totals ? /Post the totals/ : /willing households/).test(o.t));
  assert(button); const beforeTrust = rel.value('tamsin'), beforeStanding = { ...R.rpgState().standing }, beforeSave = autosaves;
  dialog = null; button.f(); assert.equal(G.flags.veyraCampaign.liftRecord, lift);
  assert.equal(rel.value('tamsin'), Math.min(100, beforeTrust + (totals ? 4 : 6)));
  assert.equal(R.rpgState().standing[totals ? 'traders' : 'kindling'], Math.min(100, beforeStanding[totals ? 'traders' : 'kindling'] + 3));
  assert.equal(autosaves, beforeSave + 1); assert.match(log().at(-1).text, /Halden lift noticeboard/);
  const settled = JSON.stringify(snapshot()); button.f(); assert.equal(JSON.stringify(snapshot()), settled); assert.equal(autosaves, beforeSave + 1);
  assert.equal(G.credits, sceneCredits); assert.equal(R.rpgState().xp, xp);
  reload(); assert.equal(G.flags.veyraCampaign.liftRecord, lift); assert.equal(G.flags.veyraCampaign.ending, ending);
  open('tamsin', /Ask about the lift noticeboard/); assert.match(dialog.text, /board is posted/);
  assert.equal(log().filter(l => /Halden lift noticeboard/.test(l.text)).length, 1);
  assert.equal(G.credits, sceneCredits); assert.equal(JSON.stringify(snapshot()), settled);
  console.log(`ok   After the Fire / The Quiet War ending ${ending}, custody ${custody}, receipt ${receipt}; ${seen.size} distinct objectives, save/reload and one keystone`);
}
const contacts = { 2: 'vessa', 3: 'tallant', 4: 'lusk', 5: 'dessa', 6: 'lusk', 7: 'hessel', 8: 'dessa', 9: 'vessa', 10: 'mabry', 11: 'hessel', 12: 'vessa' };
for (const [ending, reply, ingress, path] of [
  ['bell', /The Bell/, 'fight', /Clear the intake/], ['treaty', /The Quiet Treaty/, 'papers', /Present signed relief papers/], ['floor', /The Floor Stands/, 'service', /Use the service aisle/],
]) {
  reset({ ug: { ch: 1, done: 1, holder: 'floor' } }); R.addStanding('traders', 20); R.addStanding('syndicate', 20);
  for (let n = 2; n <= 12; n++) {
    G.zone = 'city'; dialog = null;
    const opts = [reply, path, /Read the Choir ledger first/, /Ask Sprat to help/, /Let the Floor keep the list/, /Take the subjects’ list/];
    M.talkTo(contacts[n]); assert.ok(dialog, `offer ${n}`);
    // Identify the campaign row via its title, not the other shop/faction rows.
    const row = dialog.opts.find(o => o.note === 'The City Beneath');
    assert.ok(row && !row.off, `missing City Beneath offer ${n}`);
    dialog = null; row.f(); assert.ok(dialog, 'ordinary job confirmation');
    chooseTop([/^Accept/]);
    assert.equal(M.jobState().kind, 'ug' + n);
    drive('job', opts);
    assert.equal(G.flags.ug.ch, n);
    assert.equal(snapshot().flags.ug.ch, n);
  }
  assert.equal(G.flags.ug.ingress, ingress);
  assert.ok(resumedRoom.has('quietannex'), 'actually tested an indoor Continue at the Annex');
  assert.equal(G.flags.ug.ending, ending);
  assert.equal(G.flags['ug_ending_' + ending], 1);
  assert.equal(M.objective(), null, 'The City Beneath is independent of Acts II–III');
  console.log(`ok   City Beneath 2–12 via ${ingress}, ${ending} ending independently, with saved checkpoints`);
}
for (const id of ['tamsin', 'deke', 'moth', 'vane']) {
  reset({ veyraCampaign: { started: 1, metVane: 1, stillwater: 1 }, ug: { ch: 5, ingress: 'papers' } });
  const before = G.credits;
  G.zone = id === 'deke' ? 'space' : 'city';
  M.talkTo(id);
  const personal = dialog?.opts.find(q => q.note === 'Personal quest');
  assert.ok(personal, `${id} personal quest`);
  dialog = null; personal.f(); chooseTop([/^Accept/]);
  drive('job', [/Keep their confidence/]);
  assert.equal(G.flags.veyraCampaign.companions[id], 'kept');
  assert.ok(G.credits > before);
  console.log(`ok   ${id} personal quest, relationship and payout`);
}
reset({ ug: { ch: 3, witness: 'sprat' }, silt: { drowned: 1 } });
M.talkTo('sprat');
const lookout = dialog?.opts.find(q => q.note === 'Personal quest');
assert.ok(lookout, 'Sprat personal quest requires both the witness and the strongbox');
dialog = null; lookout.f(); chooseTop([/^Accept/]);
drive('job', [/Keep the page private/]);
assert.equal(snapshot().flags.ug.spratWitness, 'kept');
assert.ok(rel.value('sprat') >= 22);
console.log('ok   Sprat keeps the witness page and volunteers lookout help');
const malformed = upgrade({ v: 2, story: 9, flags: { won: true, hullFlag: 1, arc: { prologue: { beacon: 1 }, valech: { contact: 1, receipt: 'no', custody: 'bad' } }, veyraCampaign: { started: 1, ending: 'nope', liftRecord: 'totals', counterPush: 1, counterPull: 'yes', companions: { tamsin: 'kept', deke: ['bad'] } }, ug: { ch: 5, ingress: 'nope', holder: 'floor' } } }, { kestrel: {} });
assert.deepEqual(malformed.flags.veyraCampaign, { started: 1, counterPush: 1, companions: { tamsin: 'kept' } });
assert.deepEqual(malformed.flags.ug, { ch: 5, holder: 'floor' });
assert.equal(malformed.flags.hullFlag, 1);
assert.deepEqual(malformed.flags.arc, { prologue: { beacon: 1 }, valech: { contact: 1 } });
console.log('ok   malformed optional data is discarded without mutating other format-2 progress');

// First Watch exercises real numeric checkpoint and format-2 storage.
{
  reset(); G.flags = {}; G.story = 2; G.zone = 'space'; G.mode = 'fly';
  api.vehicle = () => ({});
  M.start(0); M.update(.1);
  assert.match(M.objective().text, /first distress/);
  me.copy(M.markers()[0].pos); M.update(1); M.update(.6);
  assert.equal(G.flags.watchBearing, 1);
  reload(); assert.match(M.objective().text, /second distress/);
  me.copy(M.markers()[0].pos); M.update(1); M.update(.6);
  assert.match(M.objective().text, /Dock/);
  here = 'patience'; G.mode = 'foot'; M.update(.1);
  assert.equal(G.flags.watchBearing, undefined);
  reload(); assert.match(M.objective().text, /Report to Commander Varro/);
  G.story = 3; M.start(0);
  open('deke', /reserve/); M.update(.1); reload();
  assert.equal(G.flags.watchCover, 'wing');
  assert.match(M.objective().text, /convoy/);
  for (const covered of [false, true]) {
    G.story = 5; G.zone = 'city'; G.heat = 0; here = 'court';
    G.flags.watchCopy1 = G.flags.watchCopy3 = covered;
    api.addHeat = n => { G.heat += n; };
    M.start(0);
    const h = handles.findLast(h => h.label === 'Copy the access codes');
    h.f(); const stale = dialog.opts[1];
    chooseTop([/Warn/]); M.update(.1); stale.f();
    assert.equal(G.heat, covered ? 2 : 4);
    assert.ok(h.dead && G.flags.watchAlert);
    G.heat = 0; M.update(.1); reload();
    assert.equal(G.flags.watchAlert, true);
    assert.match(M.objective().text, /Moth/);
  }
  console.log('ok   First Watch echoes, escort choice, terminal cover, stale action and saves');
}

for (const kit of ['traffic', 'tuner']) {
  reset(); G.story = 0; G.flags = {}; M.start(0);
  open('odessa', kit === 'traffic' ? /traffic/ : /distress/);
  M.update(.1); reload(); assert.equal(G.flags.watchKit, kit);
  assert.match(M.objective().text, /Board/);
  G.story = 1; api.spot = id => id === 'cantinaOut' ? npcPos('tamsin') : null; M.start(2); me.copy(npcPos('tamsin'));
  M.update(.1); assert.equal(G.ents.length, 6);
  me.x += 10; M.update(.5); assert.equal(G.flags.watchBooth, undefined);
  me.copy(npcPos('tamsin'));
  for(let n=0;n<180;n++) M.update(.1);
  assert.equal(G.flags.watchBooth, true); assert.equal(G.ents.length, 0);
  assert.match(M.objective().text, /route from Tamsin/);
  console.log('ok   Odessa '+kit+' kit survives reload and booth hold clears patrol');
}

for (const alert of [false, true]) {
  reset(); G.story = 6; G.flags = {watchAlert:alert}; G.zone = 'space'; here = 'meridian';
  M.start(2); me.copy(M.markers()[0].pos); M.update(.1);
  assert.equal(G.ents.length, alert ? 8 : 10);
  M.update(.1);
  const lift = handles.findLast(h => h.label === 'Plant charge');
  assert.ok(lift.footOnly); lift.f(); chooseTop([/Hold the lift/]); M.update(.1);
  assert.equal(M.objective().sub, alert ? '1:20' : '1:15');
  assert.equal(M.step(), 2);
  G.story = 7; M.start(0); M.talkTo('varro');
  while (dialog) chooseTop([/Save two/]);
  M.update(.1); reload();
  assert.equal(G.flags.watchReserve, true);
  assert.match(M.objective().text, /Dominion screen/);
  console.log('ok   last lift, alert '+alert+', and reserve flight order');
}

const {fountainSlip,census,manifestOptions} = await import('../js/first-watch.js');
for (const publicCopy of [true,false]) {
  reset(); G.story = 2; G.flags = {}; M.start(0); here = 'halden';
  fountainSlip(); chooseTop([/rubbing/]); reload();
  assert.equal(G.flags.watchSlip,true);
  census(300); assert.equal(G.flags.watchChart,undefined);
  G.zone = 'space'; here = 'zenith';
  assert.match(census(100),/Rejected/); assert.equal(G.flags.watchChart,undefined);
  census(300); reload(); assert.equal(G.flags.watchChart,true);
  M.update(.1); M.update(.1); assert.match(M.objective().text,/second distress/);
  here = 'cinder'; const money = G.credits;
  manifestOptions('bar')[0].f();
  const stale = dialog.opts[0];
  chooseTop([publicCopy ? /Post/ : /families/]); stale.f(); reload();
  assert.equal(G.credits, money + (publicCopy ? 120 : 260));
  assert.equal(G.flags.watchPublic,publicCopy);
  assert.deepEqual(manifestOptions('bar'),[]);
  console.log('ok   fountain, Zenith rejection and correction, Cinder settlement once, public '+publicCopy);
}
