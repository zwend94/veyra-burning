// The fleet as it is played: escorts by flagship tier, formations and orders you can see, fighters that keep their
// names, damage and losses in the save, boarding and prizes, defenders that answer, and a beaten flagship.
import assert from 'node:assert/strict';
import { G, V3, C, S, rig, done, deck, combat, tactics, theatres, models } from './fleet-rig.mjs';
import { imp } from './node-dom.mjs';
const { upgrade, stow } = await imp('saves.js'), { VEH } = await imp('ships.js'), clone = v => JSON.parse(JSON.stringify(v));
const reload = () => upgrade(clone(stow({ v: 2, step: 0, credits: G.credits, story: G.story, flags: G.flags, ship: 'kestrel' })), VEH).flags;
// Freeze the fixture's combat spread/AI choices so the unchanged 170-second
// operation-result assertion is reproducible, not a random retry lottery.
// Independent profiles and actual browser battles still exercise live randomness.
let testSeed = 0x56455952;
Math.random = () => { testSeed = (Math.imul(testSeed, 1664525) + 1013904223) >>> 0; return testSeed / 4294967296; };
const wing = (hull, mods, base = 500) => Array.from({ length: C.fighterCap(hull, mods) }, (_, i) => ({ id: base + i, k: ['superiority', 'bomber', 'interceptor', 'recon'][i % 4] }));
const kit = (hull, mods = [], more = {}) => ({ hulls: { [hull]: { mods, wing: wing(hull, mods) } }, next: 5000, ...more });

// Escort places by tier, filled past the brim: only what the flagship can command ever sails.
for (const [hull, caps] of [['sentinel', [0, 0, 0, 0]], ['pathfinder', [1, 0, 0, 0]], ['horizon', [3, 3, 0, 0]], ['ark', [4, 4, 2, 0]], ['eternity', [6, 6, 4, 2]]]) {
  const escorts = ['sentinel', 'aegis', 'horizon', 'ark'].flatMap((h, r) => Array.from({ length: Math.min(6, caps[r] + 1) }, (_, i) => ({ id: r * 10 + i + 1, hull: h }))).slice(0, 24);
  const r = rig(hull, { command: kit(hull, [], { escorts }) }); r.sim(14);
  const sailing = C.sailingEscorts(G), want = caps.map((c, i) => Math.min(c, escorts.filter(e => C.rankOf(e.hull) === i + 1).length));
  assert.deepEqual([1, 2, 3, 4].map(k => sailing.filter(e => C.rankOf(e.hull) === k).length), want, hull);
  assert.equal(r.fleet.own.length + r.fleet.report().queue, sailing.length + 1); assert.ok(r.fleet.own.length <= 16);
  assert.equal(r.fleet.own.length, new Set(r.fleet.own.map(v => v.id)).size); done(r);
}
assert.equal(models.fleetModelsHeld(), 0);

// Formations are places in space; the escorts go to them and keep them under way.
let r = rig('horizon', { command: kit('horizon', [], { escorts: [{ id: 1, hull: 'sentinel' }, { id: 2, hull: 'bastion' }, { id: 3, hull: 'aegis' }] }) }); r.sim(4);
const seen = {}, f = r.fleet;
for (const form of Object.keys(C.FLEET_FORMATIONS)) { assert.ok(f.setForm(form)); r.sim(60); const spots = f.own.slice(1).map((v, i) => { const p = tactics.placeOf(form, i, 3, f.flag, V3()); assert.ok(Math.hypot(v.at.x - p.x, v.at.z - p.z) < 260, `${form} ${v.name}`); return v.at.clone().sub(f.flag.at); }); seen[form] = spots; for (let i = 0; i < 3; i++) for (let j = 0; j < i; j++) assert.ok(f.own[i + 1].at.distanceTo(f.own[j + 1].at) > 200, form + ' keeps ships apart'); }
assert.ok(new Set(Object.values(seen).map(s => s.map(p => Math.round(p.x / 100) + ',' + Math.round(p.z / 100)).join())).size === 6, 'six formations, six shapes'); assert.equal(C.capitalCommand(G).form, 'column');
r.input.y = 1; r.helm.start(); r.sim(25); r.input.y = 0; const from = f.flag.at.clone(); r.sim(20); assert.ok(f.flag.at.distanceTo(from) > 200); for (const v of f.own.slice(1)) assert.ok(v.at.distanceTo(tactics.placeOf('column', f.own.indexOf(v) - 1, 3, f.flag, V3())) < 700, v.name + ' sails with the flagship'); done(r);

// An action: fighters fly by count and by name, orders move ships, the watch fights when you leave the wheel.
r = rig('horizon', { command: kit('horizon', ['hangar'], { escorts: [{ id: 1, hull: 'aegis' }, { id: 2, hull: 'bastion' }] }) });
assert.equal(r.fleet.flag.wing.length, 5, 'three cradles and two more from the hangar extension'); assert.ok(r.fleet.begin('veyra-cordon').ok); assert.equal(r.fleet.begin('veyra-runout').ok, false);
const f2 = r.fleet; r.facility.plot(() => [{ id: 'x', name: 'x', pos: f2.action.at, r: 900 }]); r.helm.start(); r.helm.setCourse('x'); assert.ok(r.sim(60, () => f2.hot)); r.helm.finish(); r.step(); assert.equal(f2.order, 'attack', 'the watch takes the ship into the fight');
f2.setWing('attack'); f2.setOrder('attack', 1); f2.setOrder('defend', 2); let most = 0; const names = new Set();
r.sim(25, () => false, () => { const up = [...f2.wings.up.values()].filter(x => x.v === f2.flag); most = Math.max(most, up.length); for (const x of up) names.add(x.rec.id); assert.equal(new Set(up.map(x => x.rec.id)).size, up.length, 'no craft is two craft'); });
assert.ok(most > 2 && most <= 5 && names.size <= 5); assert.ok(C.capitalCommand(G).hulls.horizon.wing.some(x => x.out), 'the ledger knows who is flying');
const foe = f2.enemies()[0], dist = f2.own.slice(1).map(v => v.at.distanceTo(foe.at)); assert.ok(f2.own.find(v => v.ref === 1).goal.distanceTo(f2.own.find(v => v.ref === 2).goal) > 300, 'different orders, different places'); assert.ok(dist.every(Number.isFinite));
// Taking and leaving the wheel in the middle of it touches nothing.
const before = { at: deck.at.clone(), h: deck.heading, hp: f2.battle.shares(f2.flag), ids: f2.battle.vessels.map(v => v.id).join(), up: f2.wings.count };
r.helm.start(); r.helm.finish(); r.helm.start(); r.helm.finish(); assert.ok(deck.at.equals(before.at) && deck.heading === before.h && f2.battle.vessels.map(v => v.id).join() === before.ids && f2.wings.count === before.up); assert.deepEqual(f2.battle.shares(f2.flag), before.hp);
r.sim(170, () => f2.action?.result); const w = C.capitalCommand(G).hulls.horizon.wing || []; assert.ok(w.length <= 5); f2.setWing('recall'); r.sim(14, () => !f2.wings.count);
f2.keep(); const saved = reload(); assert.deepEqual(saved.capitalCommand, C.capitalCommand(G)); assert.ok(r.gains.some(g => g.kind === 'won' || g.kind === 'lost'));
const dmg = C.capitalCommand(G).hulls.horizon.dmg || {}; done(r);
// Continue: the same ships with the same wounds.
const again = rig('horizon', { command: saved.capitalCommand }); again.sim(3); assert.deepEqual(again.fleet.battle.shares(again.fleet.flag), dmg); assert.equal(again.fleet.flag.wing.length, (saved.capitalCommand.hulls.horizon.wing || []).length); assert.ok(!(C.capitalCommand(G).hulls.horizon.wing || []).some(x => x.out), 'nobody is left flying in a save'); done(again);

// Boarding: a disabled ship within reach, cutters that fly there, and a prize that is yours.
r = rig('ark', { command: kit('ark', ['boarding']) }); const f3 = r.fleet, v = f3.battle.add({ model: 'aegis', paint: 'dominion', name: 'Test Prize', faction: 'dominion', pos: f3.flag.at.clone().add(V3(1200, 0, 0)), armed: true });
assert.equal(f3.board().ok, false); f3.setMark(v); f3.provoke(v); r.step(); for (const e of f3.battle.of(v, 'engine', 'turret', 'battery')) { v.faces.fill(0); e.hit(1e5, null, V3(1, 0, 0)); } r.step(); assert.ok(v.disabled); assert.ok(f3.board().ok); assert.equal(f3.board().ok, false, 'one party at a time');
assert.ok(r.sim(70, () => v.taken), 'taken'); const prize = C.capitalCommand(G).escorts.find(e => e.prize); assert.ok(prize && prize.hull === 'aegis' && prize.name === 'Test Prize' && prize.dmg['engine-1'] === 0 && prize.idle); assert.ok(!f3.enemies().includes(v)); done(r);

// The orbit's own squadron: hails a stranger, minds its business, answers fire, and is missed when it is sunk.
for (const zone of theatres.defendedOrbits()) { const q = rig('sentinel', { zone }), d = theatres.defenceFor(zone), [ax, ay, az] = q.facility.anchor(zone), g = q.fleet; G.mode = 'fly'; G.player.pos.set(ax + d.at[0] + 3500, ay + 60, az + d.at[1]); q.sim(4); G.player.alive = true;
  assert.equal(g.guard.ships.length, d.patrol.length, zone); assert.ok(g.guard.ships.every(s => s.faction === d.owner)); assert.equal(g.hot, false, zone + ' is at peace'); const lead = g.guard.ships[0], p0 = lead.at.clone(); q.sim(25); assert.ok(lead.at.distanceTo(p0) > 60, 'they patrol');
  G.player.pos.copy(lead.at).add(V3(0, 700, 500)); q.sim(1); assert.ok(g.hot && lead.stations, 'near enough to shoot at'); g.provoke(lead); g.setMark(lead); q.sim(32); assert.ok(g.guard.mind && g.guard.called, zone + ' calls for help'); done(q); }

// A full low-tier fleet may not consume the authored convoy's places; friendly wings remain neutral and
// attacking a neutral carrier in the ordinary small craft provokes its entire local squadron even through shields.
{
  const escorts = Array.from({length: 6}, (_, i) => ({id:i+1,hull:'aegis'}));
  const q = rig('eternity', {zone:'habes-orbit', quality:0, command:kit('eternity', [], {escorts})}), g = q.fleet;
  q.sim(14); for (const v of g.guard?.ships || []) g.battle.remove(v); q.sim(4); assert.equal(g.own.length, 7, 'all seven player vessels occupy Low after local patrol clears');
  assert.ok(g.begin('habes-lanterns').ok); q.sim(2); const a = g.action;
  assert.equal(a.line.length, 0, 'all initial authored participants have been admitted');
  assert.equal(a.wards.length, 3); assert.equal(a.allies.length, 3); assert.equal(a.foes.length, 4, 'no initial opposing participant discarded');
  assert.ok(g.battle.vessels.length <= 11, 'unchanged Low action hull ceiling');
  assert.equal(C.capitalCommand(G).escorts.length, 6, 'reserve escorts remain owned');
  assert.equal(g.own.length + g.report().queue, 7, 'reserve ledger matches original fleet');
  g.battle.setHot(true); const ally = a.allies.find(v => v.name === 'Evensong'); assert.ok(ally && !ally.angry);
  const fighter = [...g.wings.up].find(([,x])=>x.v===ally)?.[0] || g.wings.launch(ally); assert.ok(fighter, 'ally launches a real wing member');
  assert.equal(combat.hostile(fighter, G.player), false, 'ally wing follows carrier neutrality');
  const total = ally.faces.reduce((x,y)=>x+y,0), core = g.battle.core(ally), hp = core.hull;
  core.hit(1, G.player, V3(1,0,0));
  assert.equal(core.hull,hp,'hit absorbed by shields'); assert.ok(ally.faces.reduce((x,y)=>x+y,0)<total);
  assert.ok(a.allies.every(v=>v.angry && v.stations.list().every(e=>e.angry)), 'player hit provokes same faction ships and stations');
  assert.equal(combat.hostile(fighter, G.player), true, 'already launched wing follows provocation');
  done(q);
}

// A flagship beaten: towed home broken, never deleted; escorts that sink are gone for good.
r = rig('horizon', { command: kit('horizon', [], { escorts: [{ id: 1, hull: 'aegis', wing: [{ id: 9, k: 'bomber' }] }] }) }); r.sim(2); const f4 = r.fleet; f4.begin('veyra-cordon'); f4.battle.setHot(true); f4.action.phase = 'fight'; r.step();
const esc = f4.own[1], sink = x => { x.faces.fill(0); f4.battle.core(x).hit(1e6, null, V3(1, 0, 0)); }; sink(esc); r.sim(1); assert.equal(C.capitalCommand(G).escorts, undefined); assert.equal(f4.own.length, 1);
sink(f4.flag); assert.equal(r.sim(8, () => r.tows.length), true); assert.ok(S.capitalFleet(G).owned.horizon); const c = C.capitalCommand(G); assert.ok(c.hulls.horizon.dmg.core > 0 && c.hulls.horizon.dmg.core < .2 && c.supply === 0); assert.ok(C.repairPrice(G, 'horizon') > 10000); assert.equal(f4.action, null); done(r);
assert.equal(models.fleetModelsHeld(), 0); assert.equal(G.ents.length, 0, 'nothing is left in the sky');
console.log('PASS fleet command: escort places, six formations, orders, named fighters, saved damage, boarding, five defended orbits and a towed flagship');

{
  const q = rig('horizon'), g = q.fleet;
  G.owned = ['kestrel', 'stiletto', 'vanguard']; G.ship = 'kestrel';
  G.fleet = { vanguard: { preset: 2, mods: { engine: 'vanes' } } };
  assert.ok(C.commissionFighter(G, 'horizon', 'vanguard').ok);
  assert.ok(C.commissionFighter(G, 'horizon', 'stiletto').ok);
  assert.ok(C.commissionFighter(G, 'horizon', 'kestrel').ok);
  const af = C.commissionedFighter(G, 'vanguard').fighter;
  const wing = C.commissionedFighter(G, 'stiletto').fighter;
  const hero = C.commissionedFighter(G, 'kestrel').fighter;
  g.syncWings();
  assert.equal(g.hot, false, 'a pilot can practice flight operations in a quiet orbit');
  assert.equal(g.launchFighter('horizon', hero.id), false, 'the physical player craft is not also an AI craft');
  assert.ok(g.launchFighter('horizon', af.id));
  assert.equal(g.launchFighter('horizon', af.id), false, 'one entity for a flight');
  const [e, flight] = [...g.wings.up][0];
  assert.equal(flight.rec.id, af.id);
  assert.equal(e.type, 'vanguard');
  assert.equal(e.group.userData.paint, 2);
  assert.ok(e.fitted?.max);
  e.hull = e.hullMax * .61;
  g.keep();
  assert.equal(C.commissionedFighter(G, 'vanguard').fighter.hp, .61);
  assert.ok(C.commissionedFighter(G, 'vanguard').fighter.out);
  assert.ok(g.recallFighter('horizon', af.id));
  assert.equal(e.homing, true);
  e.pos.copy(g.wings.mouthOf(flight.v, V3()));
  g.wings.update(.05);
  assert.equal(C.commissionedFighter(G, 'vanguard').fighter.out, undefined);
  assert.equal(C.commissionedFighter(G, 'vanguard').fighter.hp, .61);
  assert.ok(g.launchFighter('horizon', wing.id));
  const [lost] = [...g.wings.up.keys()];
  lost.alive = false;
  g.wings.update(.05);
  assert.equal(C.commissionedFighter(G, 'stiletto'), null);
  assert.deepEqual(C.capitalCommand(G).fighterLosses, ['stiletto']);
  assert.ok(!G.owned.includes('stiletto'));
  assert.equal(G.fleet.vanguard.preset, 2);
  done(q);
  console.log('PASS fitted real aircraft, single named AI sortie, recall, saved hull and casualty');
}

{
  const q = rig('ark', { command: kit('ark', [], { escorts: [
    { id: 11, hull: 'horizon' }, { id: 12, hull: 'resolute', wing: [{ id: 999, k: 'interceptor' }] },
  ] }) }), g = q.fleet;
  G.owned = ['kestrel', 'stiletto', 'vanguard']; G.ship = 'kestrel';
  // Leave only one combat cradle on Resolute; Ark's previous pooled wing now has one free combat cradle.
  assert.ok(C.buyFighter(G, 'ark', 'interceptor', { id: 'cinder', zone: 'space' }).ok);
  assert.ok(C.commissionFighter(G, 11, 'vanguard').ok);
  assert.ok(C.commissionFighter(G, 11, 'stiletto').ok);
  q.sim(3);
  g.syncWings();
  const saved = C.commissionedFighter(G, 'vanguard').fighter.id;
  const lost = C.commissionedFighter(G, 'stiletto').fighter.id;
  assert.ok(g.launchFighter(11, saved));
  assert.ok(g.launchFighter(11, lost));
  const carrier = g.own.find(v => v.ref === 11), landing = g.own.find(v => v.ref === 12);
  const [survivor] = [...g.wings.up.keys()].filter(e => e.rec.id === saved);
  survivor.hull = survivor.hullMax * .73;
  g.battle.setHot(true);
  carrier.faces.fill(0);
  g.battle.core(carrier).hit(1e6, null, V3(1, 0, 0));
  assert.equal(carrier.alive, false);
  assert.equal(C.commissionedFighter(G, 'vanguard').ref, 12);
  assert.equal(C.commissionedFighter(G, 'vanguard').fighter.id, saved);
  assert.equal(C.commissionedFighter(G, 'vanguard').fighter.hp, .73);
  assert.equal(g.wings.up.get(survivor).v, landing);
  assert.ok(survivor.homing);
  assert.equal(g.wings.up.size, 1);
  assert.equal(C.commissionedFighter(G, 'stiletto'), null);
  assert.ok(C.capitalCommand(G).fighterLosses.includes('stiletto'));
  done(q);
  console.log('PASS carrier loss diverts a surviving fighter to the remaining working berth across the fleet');
}

{
  // Actual resident fleet projection follows the persisted reserve tree, not the storage count.
  const q=rig('ark',{quality:0}), g=q.fleet;
  for(const ref of ['horizon','resolute','sentinel']) G.flags.capitalFleet.owned[ref]={owned:true};
  assert.ok(C.assignEscort(G,'horizon','ark').ok);
  assert.ok(C.assignEscort(G,'resolute','horizon').ok);
  assert.ok(C.assignEscort(G,'sentinel','resolute').ok);
  g.refit(); q.sim(3);
  const list=()=>g.own.map(v=>v.ref);
  assert.deepEqual(list(),['ark','horizon','resolute','sentinel']);
  const before=JSON.stringify(C.capitalCommand(G).links);
  assert.ok(C.setEscortStowed(G,'horizon',true).ok);
  g.refit(); q.sim(3);
  assert.deepEqual(list(),['ark']);
  assert.equal(g.report().queue,0);
  assert.ok(C.setEscortStowed(G,'horizon',false).ok);
  g.refit(); q.sim(3);
  assert.deepEqual(list(),['ark','horizon','resolute','sentinel']);
  assert.equal(JSON.stringify(C.capitalCommand(G).links),before);
  assert.ok(g.battle.vessels.length<=7);
  done(q);
  assert.equal(models.fleetModelsHeld(),0);
}
console.log('PASS stored fleet branch releases and redeploys actual native hulls within unchanged Low residency ceiling');

{
  const carrier='sovereign-carrier',q=rig(carrier,{quality:0}),g=q.fleet;
  for(const ref of ['sentinel','bastion','resolute','horizon','ark','colossus'])G.flags.capitalFleet.owned[ref]={owned:true};
  for(const ref of ['sentinel','bastion','resolute','horizon','ark','colossus'])assert.ok(C.assignEscort(G,ref,carrier).ok);
  for(let i=0;i<48;i++)assert.ok(C.buyEscort(G,['sentinel','resolute','horizon','ark','colossus'][i%5],{id:'cinder',zone:'space'}).ok);
  for(let i=0;i<32;i++){assert.ok(C.buyFighter(G,carrier,'interceptor',{id:'cinder',zone:'space'}).ok);assert.ok(C.buyFighter(G,carrier,'freighter',{id:'cinder',zone:'space'}).ok);}
  g.refit();q.sim(3);
  assert.equal(g.own.length,1,'54 stored lower hull identities cost no additional resident model');
  assert.equal(g.report().queue,0);
  assert.ok(C.setSquadronStowed(G,carrier,false).ok);
  g.refit();q.sim(6);
  assert.ok(g.battle.vessels.length<=7,'unchanged Low hull residency ceiling');
  assert.equal(g.own.length+g.report().queue,55,'queued metadata retains every explicitly deployed lower hull');
  g.syncWings();
  for(const row of g.flag.wing)g.launchFighter(carrier,row.id);
  assert.equal(g.wings.count,5,'unchanged Low wing residency cap even with 64 owned craft');
  const auxiliaries=[...g.wings.up.keys()].filter(e=>e.type==='atlas');assert.ok(auxiliaries.length&&auxiliaries.every(e=>e.choose(e)===null),'actual auxiliary freighters launch but seek no targets');
  g.wings.stow();
  assert.ok(C.setSquadronStowed(G,carrier,true).ok);
  g.refit();q.sim(3);
  assert.equal(g.own.length,1);assert.equal(g.report().queue,0);
  assert.equal(C.capitalCommand(G).escorts.length,48);
  assert.equal(C.capitalCommand(G).hulls[carrier].wing.length,64);
  done(q);assert.equal(models.fleetModelsHeld(),0);
}
console.log('PASS actual Tier VI stored/deployed fleet and wing limits, unchanged Low residency and disposal');
