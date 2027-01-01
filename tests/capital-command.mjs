// Fleet command contracts: the owner's tier table, purchase limits, modules, repairs and a hostile save.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const C = await imp('capital-command.js'), S = await imp('capital-state.js'), { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { upgrade, stow } = await imp('saves.js'), { VEH } = await imp('ships.js');
const clone = v => JSON.parse(JSON.stringify(v)), yard = { id: 'cinder', zone: 'space' };
const state = (hull, credits = 1e8) => ({ flags: { capitalFleet: { owned: { [hull]: { owned: true } }, active: hull } }, credits, zone: 'space', cargo: {} });

// The table as directed: base fighters, fighters with the hangar extension, escorts by tier.
const TABLE = { corvette: [1, 1, 1, [0, 0, 0, 0]], frigate: [2, 2, 3, [1, 0, 0, 0]], cruiser: [3, 3, 5, [3, 3, 0, 0]], carrier: [4, 6, 9, [4, 4, 2, 0]], dreadnought: [5, 12, 18, [6, 6, 4, 2]], supercarrier: [6, Infinity, Infinity, Array(5).fill(Infinity)] };
const seen = new Set();
for (const [hull, d] of Object.entries(CAPITAL_HULLS)) {
  const [rank, base, most, escorts] = TABLE[d.tier]; seen.add(d.tier);
  assert.equal(C.rankOf(hull), rank); assert.equal(C.fighterCap(hull), base); assert.equal(C.fighterCap(hull, ['hangar']), most);
  assert.deepEqual([...C.escortCaps(hull)], escorts);
  assert.equal(C.auxiliaryCap(hull), base); assert.equal(C.auxiliaryCap(hull, ['hangar']), most);
}
assert.equal(seen.size, 6); assert.equal(C.tierLabel('carrier'), 'Battlecruiser');

// Combat and auxiliary allocations fill independently; the extension raises each.
for (const [tier, hull] of [['corvette', 'sentinel'], ['frigate', 'resolute'], ['cruiser', 'horizon'], ['carrier', 'ark'], ['dreadnought', 'colossus']]) {
  const s = state(hull), [, base, most] = TABLE[tier];
  const fill = () => { let n = 0; while (C.buyFighter(s, hull, 'interceptor', yard).ok) n++; return n; };
  assert.equal(fill(), base, hull);
  const fillAux = () => { let n = 0; while (C.buyFighter(s, hull, 'recon', yard).ok) n++; return n; };
  assert.equal(fillAux(), base, hull + ' auxiliary');
  if (tier === 'corvette') { assert.equal(C.fitModule(s, hull, 'hangar', yard).ok, false); continue; }
  assert.ok(C.fitModule(s, hull, 'hangar', yard).ok); assert.equal(fill(), most - base, hull + ' extension');
  assert.equal(fillAux(), most - base, hull + ' auxiliary extension');
  assert.equal(C.capitalCommand(s).hulls[hull].wing.length, 2 * most);
  assert.equal(C.removeModule(s, hull, 'hangar', yard).ok, false, 'a full hangar cannot be cut back');
}

// Escorts stop at the class limits, the flagship is not one of them, and an escort adds no room.
for (const [hull, escorts] of [['sentinel', [0, 0, 0, 0]], ['aegis', [1, 0, 0, 0]], ['imperium', [3, 3, 0, 0]], ['citadel', [4, 4, 2, 0]], ['eternity', [6, 6, 4, 2]]]) {
  const s = state(hull), kinds = ['sentinel', 'pathfinder', 'horizon', 'ark'];
  assert.deepEqual(kinds.map(k => { let n = 0; while (C.buyEscort(s, k, yard).ok) n++; return n; }), escorts, hull);
  assert.equal(C.buyEscort(s, 'colossus', yard).ok, false, 'a dreadnought is never an escort');
  assert.equal(C.sailingEscorts(s).length, escorts.reduce((a, b) => a + b, 0));
}
{
  // Changing to a smaller flagship keeps every escort but only those with a place sail.
  const s = state('eternity'); s.flags.capitalFleet.owned.aegis = { owned: true };
  for (const k of ['sentinel', 'wayfarer', 'ark']) assert.ok(C.buyEscort(s, k, yard).ok);
  const spent = s.credits; s.flags.capitalFleet.active = 'aegis';
  assert.deepEqual(C.sailingEscorts(s).map(e => e.hull), ['sentinel']);
  assert.equal(C.capitalCommand(s).escorts.length, 3); assert.equal(s.credits, spent);
  assert.equal(C.stationEscort(s, 1, true).ok, true); assert.deepEqual(C.sailingEscorts(s).map(e => e.hull), ['wayfarer']);
  assert.equal(C.stationEscort(s, 1, false).ok, false, 'its place is taken');
}
{
  // Purchases are atomic and need a yard, a flagship in this orbit and the money.
  const s = state('ark', 10);
  for (const r of [C.buyEscort(s, 'sentinel', yard), C.buyFighter(s, 'ark', 'bomber', yard), C.fitModule(s, 'ark', 'flak', yard)]) assert.equal(r.ok, false);
  s.credits = 1e7;
  for (const r of [C.buyEscort(s, 'sentinel', { id: 'nowhere', zone: 'space' }), C.buyFighter(s, 'ark', 'bomber', null), C.buyFighter(s, 'ark', '__proto__', yard), C.fitModule(s, 'ark', 'constructor', yard)]) assert.equal(r.ok, false);
  assert.equal(s.credits, 1e7); assert.equal(s.flags.capitalCommand, undefined);
  const e = C.buyEscort(s, 'horizon', yard); assert.equal(s.credits, 1e7 - 300000);
  assert.ok(C.buyFighter(s, e.id, 'escort', yard).ok, 'an escort cruiser carries its own fighters');
  const f = C.capitalCommand(s).escorts[0].wing[0].id;
  assert.ok(C.moveFighter(s, e.id, 'ark', f).ok); assert.equal(C.capitalCommand(s).hulls.ark.wing[0].id, f);
  C.fighterOut(s, 'ark', f, true, .5); assert.equal(C.sellFighter(s, 'ark', f, yard).ok, false, 'not while it is flying');
  C.fighterOut(s, 'ark', f, false);
  // Damage survives, is priced and is repaired once.
  C.keepDamage(s, 'ark', { core: .4, 'turret-1': 0, sensor: 1 });
  assert.deepEqual(C.capitalCommand(s).hulls.ark.dmg, { core: .4, 'turret-1': 0 });
  const price = C.repairPrice(s, 'ark'); assert.ok(price > 0);
  const before = s.credits; assert.equal(C.repairVessel(s, 'ark', yard).price, price); assert.equal(s.credits, before - price);
  assert.equal(C.capitalCommand(s).hulls.ark.dmg, undefined); assert.equal(C.repairVessel(s, 'ark', yard).ok, false);
  // Losses are final, except what the rescue wing pays back.
  assert.equal(C.loseFighter(s, 'ark', f), 0); assert.ok(C.loseEscort(s, e.id)); assert.equal(C.capitalCommand(s).escorts, undefined);
  C.fitModule(s, 'ark', 'medical', yard); const g = C.buyFighter(s, 'ark', 'bomber', yard).id;
  assert.equal(C.loseFighter(s, 'ark', g), 8000);
  // Supplies run down, never below nothing, and are bought back.
  C.spendSupply(s, 1000); assert.equal(C.capitalSupply(s).now, 0); assert.ok(C.resupplyFleet(s, yard).ok); assert.equal(C.capitalSupply(s).now, 100);
  C.keepHelm(s, 1.25, .5); assert.deepEqual([C.capitalPose(s).h, C.capitalPose(s).t], [1.25, .5]);
  // Save and Continue keep all of it.
  C.buyEscort(s, 'aegis', yard); C.renameEscort(s, C.capitalCommand(s).escorts[0].id, 'Long Patience'); C.setFleet(s, 'form', 'wedge');
  const saved = upgrade(clone(stow({ v: 2, story: 3, credits: 0, flags: s.flags, last: S.CAPITAL_BERTH, lastZone: 'space' })), VEH);
  assert.deepEqual(saved.flags.capitalCommand, s.flags.capitalCommand);
  // A passage to another orbit leaves the old heading behind.
  S.relocateCapital({ flags: saved.flags }, 'habes-orbit'); assert.equal(C.capitalPose({ flags: saved.flags }).h, 0);
}
{
  // A damaged or edited save cannot mint ships, exceed a limit or repeat a fighter.
  const fleet = { owned: { resolute: { owned: true } }, active: 'resolute' };
  const wing = Array.from({ length: 40 }, () => ({ id: 7, k: 'bomber', hp: -4 }));
  const c = C.cleanCapitalCommand({ next: -3, form: 'constructor', focus: 'guns', supply: NaN, helm: { hull: 'resolute', zone: 'space', h: Infinity, t: 0 },
    hulls: { resolute: { mods: ['hangar', 'hangar', 'batteries', 'x', 'flak', 'repair', 'armour'], wing, dmg: { core: -1, BAD: .2, ok: 'x' } }, eternity: { mods: ['flak'] } },
    escorts: [{ id: 7, hull: 'colossus' }, { id: 8, hull: 'sentinel', wing, order: 'toString', name: 'x'.repeat(90) }, { id: 8, hull: 'aegis' }, null, { id: 1.5, hull: 'aegis' }] }, fleet);
  assert.equal(c.hulls.eternity, undefined); assert.equal(c.hulls.resolute.mods.length, 3); assert.ok(!c.hulls.resolute.mods.includes('batteries'));
  assert.deepEqual(c.hulls.resolute.wing, [{ id: 7, k: 'bomber', hp: .05 }]); assert.deepEqual(c.hulls.resolute.dmg, { core: 0 });
  assert.equal(c.escorts.length, 1); assert.equal(c.escorts[0].wing, undefined); assert.equal(c.escorts[0].order, undefined); assert.equal(c.escorts[0].name.length, 28);
  assert.equal(c.helm, undefined); assert.equal(c.supply, undefined); assert.equal(c.focus, 'guns');
  assert.deepEqual(C.cleanCapitalCommand(c, fleet), c, 'cleaning twice changes nothing');
  for (const bad of [null, 3, [], 'x']) assert.deepEqual(C.cleanCapitalCommand(bad, fleet), {});
}
// Tiers differ in more than health: a module changes only what it says.
const plain = C.capitalProfile('ark'), full = C.capitalProfile('ark', ['armour', 'engines', 'batteries', 'jamming']);
assert.ok(full.toughness > plain.toughness && full.heavy > plain.heavy && full.jam > plain.jam && full.shield === plain.shield);
console.log('PASS capital command: tier, fighter and escort limits, atomic purchases, modules, damage, losses, supplies and hostile-save cleaning');

{
  // Commission canonical owned hulls without adding or charging for an escort.
  const s = state('horizon');
  for (const ref of ['resolute', 'sentinel', 'bastion', 'ark', 'wayfarer']) s.flags.capitalFleet.owned[ref] = { owned: true };
  const starting = s.credits;
  assert.ok(C.fitModule(s, 'sentinel', 'flak', yard).ok);
  C.keepDamage(s, 'sentinel', { core: .7 });
  const afterFit = s.credits;
  assert.ok(afterFit < starting);
  assert.ok(C.assignEscort(s, 'resolute', 'horizon').ok);
  assert.ok(C.assignEscort(s, 'sentinel', 'resolute').ok);
  assert.ok(C.assignEscort(s, 'bastion', 'horizon').ok);
  assert.equal(C.assignEscort(s, 'wayfarer', 'resolute').ok, false);
  assert.equal(C.assignEscort(s, 'sentinel', 'resolute').ok, false);
  assert.equal(C.assignEscort(s, 'resolute', 'sentinel').ok, false);
  assert.equal(C.assignEscort(s, 'ark', 'ark').ok, false);
  assert.equal(C.assignEscort(s, 'colossus', 'ark').ok, false);
  assert.deepEqual(C.sailingEscorts(s).map(e => [e.id, e.commander]),
    [['resolute','horizon'],['sentinel','resolute'],['bastion','horizon']]);
  assert.equal(C.capitalCommand(s).escorts, undefined);
  assert.equal(s.credits, afterFit);
  assert.ok(C.assignEscort(s, 'sentinel', 'horizon').ok);
  assert.ok(C.assignEscort(s, 'sentinel', null).ok);
  assert.ok(C.assignEscort(s, 'sentinel', 'resolute').ok);
  assert.deepEqual(C.vesselKit(C.capitalCommand(s), 'sentinel'), { mods: ['flak'], dmg: { core: .7 } });

  // A different flagship selects its own branch and leaves the old crews assigned.
  s.flags.capitalFleet.active = 'ark';
  assert.deepEqual(C.sailingEscorts(s), []);
  assert.ok(C.assignEscort(s, 'horizon', 'ark').ok);
  assert.deepEqual(C.sailingEscorts(s).map(e => e.id), ['horizon', 'resolute', 'sentinel', 'bastion']);
  const stable = JSON.parse(JSON.stringify(s.flags));
  const damaged = { ...s.flags.capitalCommand, links: [...s.flags.capitalCommand.links,
    { ship: 'sentinel', commander: 'ark' }, { ship: 'ark', commander: 'sentinel' },
    { ship: 'frigate', commander: 'ark' }] };
  assert.deepEqual(C.cleanCapitalCommand(damaged, stable.capitalFleet).links, stable.capitalCommand.links);
  s.flags = upgrade(clone(stow({ v: 2, story: 3, ship: 'kestrel', credits: s.credits, flags: stable })), VEH).flags;
  assert.deepEqual(C.capitalCommand(s).links, stable.capitalCommand.links);
  const travelling = C.sailingEscorts(s).map(e => e.id);
  assert.ok(S.relocateCapital(s, 'kharuun-orbit', travelling));
  assert.equal(S.capitalStoredLocation(s, 'sentinel'), 'kharuun-orbit');
  assert.equal(S.capitalStoredLocation(s, 'wayfarer'), 'space');
  assert.deepEqual(C.sailingEscorts(s).map(e => e.id), travelling);
  assert.ok(S.relocateCapital(s, 'space', travelling));
  assert.ok(C.loseEscort(s, 'sentinel'));
  assert.equal(C.vesselHull(s, 'sentinel'), 'sentinel');
  assert.equal(C.vesselKit(C.capitalCommand(s), 'sentinel').dmg.core, 0);
  assert.ok(C.repairVessel(s, 'sentinel', yard).ok);
  assert.ok(C.assignEscort(s, 'sentinel', 'resolute').ok);
}
console.log('PASS existing hull commissioning, nested limits, transfers, ownership and wreck recovery');

{
  const s = state('ark');
  for (const ref of ['resolute', 'horizon', 'sentinel']) s.flags.capitalFleet.owned[ref] = { owned: true };
  s.owned = ['kestrel', 'stiletto', 'mule', 'heron', 'vanguard', 'phantom', 'sovereign', 'spectre', 'atlas'];
  s.ship = 'kestrel'; s.mode = 'foot';
  const funds = s.credits;
  const layout = { resolute: ['kestrel'], horizon: ['stiletto', 'vanguard', 'phantom'], ark: ['mule', 'heron', 'sovereign', 'spectre'] };
  for (const [ref, crafts] of Object.entries(layout)) for (const craft of crafts) assert.ok(C.commissionFighter(s, ref, craft).ok);
  assert.equal(C.commissionFighter(s, 'ark', 'kestrel').ok, false, 'one physical fighter, one berth');
  assert.ok(C.commissionFighter(s, 'ark', 'atlas').ok, 'freighter can commission as auxiliary');
  assert.equal(C.wingAllocation(C.commissionedFighter(s, 'atlas').fighter.k), 'auxiliary');
  assert.equal(C.commissionFighter(s, 'ark', 'lancet').ok, false, 'unowned ship cannot commission');
  assert.equal(C.commissionFighter(s, 'sentinel', 'kestrel').ok, false, 'already commissioned fighter cannot duplicate');
  const spare = C.buyFighter(s, 'horizon', 'interceptor', yard); assert.ok(spare.ok);
  const id = craft => C.commissionedFighter(s, craft).fighter.id, key = id('kestrel'), other = id('phantom');
  assert.equal(C.moveFighter(s, 'resolute', 'horizon', key).ok, false, 'a failed transfer keeps the original berth');
  assert.equal(C.commissionedFighter(s, 'kestrel').ref, 'resolute');
  s.flags.capitalFleet.owned.horizon.zone = 'habes-orbit';
  const beforeRemote = clone(s.flags.capitalCommand);
  assert.equal(C.fighterTransferOffer(s, 'horizon', 'ark', other).ok, false, 'remote destinations are unavailable in the sheet');
  assert.equal(C.moveFighter(s, 'horizon', 'ark', other).ok, false, 'a recovered fighter cannot teleport to a different orbit');
  assert.deepEqual(s.flags.capitalCommand, beforeRemote);
  delete s.flags.capitalFleet.owned.horizon.zone;
  assert.ok(C.moveFighter(s, 'horizon', 'ark', other).ok);
  assert.ok(C.sellFighter(s, 'horizon', spare.id, yard).ok);
  assert.ok(C.moveFighter(s, 'resolute', 'horizon', key).ok);
  assert.equal(C.startPilotSortie(s, 'kestrel', 'resolute'), false);
  assert.ok(C.startPilotSortie(s, 'kestrel', 'horizon'));
  C.keepPilotFighter(s, 'kestrel', .65);
  assert.equal(C.decommissionFighter(s, 'horizon', key).ok, false);
  assert.equal(C.moveFighter(s, 'horizon', 'ark', key).ok, false, 'cannot transfer an aircraft in flight');
  let saved = upgrade(clone(stow({ v: 2, story: 3, credits: s.credits, flags: s.flags, owned: s.owned, ship: s.ship, fleet: s.fleet, last: S.CAPITAL_BERTH, lastZone: 'space' })), VEH);
  assert.deepEqual(C.commissionedFighter(saved, 'kestrel'), { ref: 'horizon', fighter: { id: key, k: 'superiority', craft: 'kestrel', hp: .65, out: true, pilot: true } });
  saved.flags.capitalFleet.owned.resolute.zone = 'habes-orbit';
  const pendingSortie = clone(saved.flags.capitalCommand);
  assert.equal(C.recoverPilotSortie(saved, 'kestrel', 'resolute', .53), false, 'invalid remote recovery must not clear airborne pilot or damage');
  assert.deepEqual(saved.flags.capitalCommand, pendingSortie);
  // The same destination becomes valid when the piloted craft has physically travelled there.
  saved.zone = 'habes-orbit';
  assert.ok(C.recoverPilotSortie(saved, 'kestrel', 'resolute', .53));
  delete saved.zone;
  delete saved.flags.capitalFleet.owned.resolute.zone;
  assert.equal(C.commissionedFighter(saved, 'kestrel').fighter.hp, .53);
  assert.ok(C.decommissionFighter(saved, 'resolute', key).ok);
  assert.equal(saved.fleet.kestrel.wear, .53);
  assert.ok(C.commissionFighter(saved, 'resolute', 'kestrel').ok);
  assert.equal(C.commissionedFighter(saved, 'kestrel').fighter.hp, .53);
  assert.equal(C.loseFighter(saved, 'ark', other), 0);
  assert.equal(saved.owned.includes('phantom'), false);
  assert.deepEqual(C.capitalCommand(saved).fighterLosses, ['phantom']);
  assert.equal(C.commissionFighter(saved, 'ark', 'phantom').ok, false);
  assert.equal(saved.credits, funds - 4500, 'commissioning is free; only test fighter purchase and sale cost credits');
  assert.equal(C.cleanCapitalCommand(saved.flags.capitalCommand, saved.flags.capitalFleet, saved.owned).hulls.ark.wing.length, 5);
  console.log('PASS eight owned fighters and auxiliary freighter across three hangars, unique berths, safe transfer, pilot sortie, recovery, losses and Format-2 reload');
}

// The unregistered Tier VI policy must not expose a purchase, yet supports every lower tier.
assert.equal(C.STRATEGIC_SUPERCARRIER_TIER.rank, 6);
assert.equal(C.STRATEGIC_SUPERCARRIER_TIER.fighters, Infinity);
assert.equal(C.STRATEGIC_SUPERCARRIER_TIER.auxiliary, Infinity);
assert.deepEqual([...C.STRATEGIC_SUPERCARRIER_TIER.escorts], Array(5).fill(Infinity));
assert.equal(S.CAPITAL_AVAILABLE.filter(hull => C.rankOf(hull) === 6).length, 1);
// A maximally filled old mixed carrier loadout retains all stable IDs.
{
  const s = state('ark');
  const wing = Array.from({ length: 9 }, (_, i) => ({ id: i+1, k: 'recon', hp: .75 }));
  const legacy = { hulls: { ark: { mods: ['hangar'], wing } }, next: 9 };
  assert.deepEqual(C.cleanCapitalCommand(legacy, s.flags.capitalFleet), legacy);
  const clean = C.cleanCapitalCommand({ hulls: { ark: { wing: [...wing, ...wing.map(x => ({ ...x, id: x.id+20, k: 'interceptor' }))] } } }, s.flags.capitalFleet);
  assert.equal(C.wingCount(clean.hulls.ark.wing, 'interceptor'), 6);
  assert.equal(C.wingCount(clean.hulls.ark.wing, 'recon'), 6);
}
console.log('PASS separate allocations, legacy auxiliary wing ID preservation, strategic supercarrier policy');

{
  const s = state('ark');
  for (const ref of ['horizon','resolute','sentinel','bastion']) s.flags.capitalFleet.owned[ref] = { owned: true };
  const funds = s.credits;
  assert.ok(C.assignEscort(s,'horizon','ark').ok);
  assert.ok(C.assignEscort(s,'resolute','horizon').ok);
  assert.ok(C.assignEscort(s,'sentinel','resolute').ok);
  assert.ok(C.assignEscort(s,'bastion','ark').ok);
  assert.ok(C.commissionFighter({ ...s, owned: ['atlas'] }, 'horizon', 'atlas').ok);
  s.owned = ['atlas'];
  C.keepDamage(s,'horizon',{core:.7});
  const before = clone(C.capitalCommand(s).hulls.horizon);
  assert.ok(C.setEscortStowed(s,'horizon',true).ok);
  assert.deepEqual(C.sailingEscorts(s).map(e=>e.id), ['bastion']);
  assert.deepEqual(C.transportedEscortRefs(s), ['bastion'], 'ordinary carrier cannot transport stowed hulls');
  assert.deepEqual(C.collectStoredCommandRefs(C.capitalCommand(s),'ark'), ['horizon','resolute','sentinel','bastion']);
  assert.deepEqual(C.capitalCommand(s).hulls.horizon,before);
  assert.equal(C.escortCommander(C.capitalCommand(s),'sentinel'),'resolute');
  assert.equal(C.escortRoom(s).find(x=>x.rank===3).used,1,'held assignment still occupies its class slot');
  assert.equal(C.setEscortStowed(s,'ark',true).ok,false,'not an assignment');
  assert.equal(C.setEscortStowed({...s,armada:{hot:true}},'horizon',false).ok,false);
  const saved = upgrade(clone(stow({v:2,story:3,credits:s.credits,flags:s.flags,owned:s.owned,ship:'kestrel',last:S.CAPITAL_BERTH,lastZone:'space'})),VEH);
  assert.ok(C.escortStowed(C.capitalCommand(saved),'horizon'));
  assert.deepEqual(C.sailingEscorts(saved).map(e=>e.id),['bastion']);
  assert.ok(C.setSquadronStowed(saved,'ark',true).ok);
  assert.deepEqual(C.sailingEscorts(saved),[]);
  assert.ok(C.setSquadronStowed(saved,'ark',false).ok);
  assert.deepEqual(C.sailingEscorts(saved).map(e=>e.id),['horizon','resolute','sentinel','bastion']);
  assert.deepEqual(C.capitalCommand(saved).hulls.horizon,before);
  assert.equal(saved.credits,funds);
}
{
  // The future carrier storage traversal is metadata-only and excludes a remote subtree.
  const links = Array.from({ length: 2048 },(_,i)=>({ ship:i+1,commander:'carrier',stowed:true }));
  links.push({ship:'remote',commander:'carrier',stowed:true},{ship:4000,commander:'remote'});
  assert.equal(C.collectStoredCommandRefs({links},'carrier',ref=>ref!=='remote').length,2048);
  assert.equal(C.collectStoredCommandRefs({links},'carrier').length,2050);
}
console.log('PASS persistent stowed command branches, unchanged allocations, same-orbit transport and 2,048 stored reference traversal');

{
  // Pure boarding-route contract is independent of the unavailable future native berth.
  const carrier='sovereign-carrier', fleet={owned:{[carrier]:{owned:true},horizon:{owned:true},sentinel:{owned:true},wayfarer:{owned:true}}};
  const rank=id=>({[carrier]:6,horizon:3,sentinel:1,wayfarer:1})[id]||0;
  const command={links:[{ship:'horizon',commander:carrier,stowed:true},{ship:'sentinel',commander:'horizon'}]};
  assert.equal(C.strategicBoardingRoute(fleet,command,carrier,'sentinel',rank),true);
  assert.equal(C.strategicBoardingRoute(fleet,command,'sentinel',carrier,rank),true);
  assert.equal(C.strategicBoardingRoute(fleet,command,carrier,'wayfarer',rank),false);
  assert.equal(C.strategicBoardingRoute(fleet,command,carrier,42,rank),false);
  assert.equal(C.strategicBoardingRoute(fleet,command,'sentinel','horizon',rank),false);
  fleet.owned.horizon.zone='habes-orbit';
  assert.equal(C.strategicBoardingRoute(fleet,command,carrier,'sentinel',rank),false,'remote intermediate parent breaks docking route');
  delete fleet.owned.horizon.zone;
  fleet.owned.sentinel.zone='habes-orbit';
  assert.equal(C.strategicBoardingRoute(fleet,command,carrier,'sentinel',rank),false);
  assert.equal(C.strategicBoardingOffer(state('sentinel'),carrier).ok,false,'no dormant boarding activation');
}
console.log('PASS dormant strategic boarding route, ownership, locality and nested return policy');
{
  const s=state('ark');
  s.flags.capitalFleet.owned.sentinel={owned:true};
  const escort=C.buyEscort(s,'horizon',yard).id;
  assert.ok(C.assignEscort(s,escort,'ark').ok);
  assert.ok(C.assignEscort(s,'sentinel',escort).ok);
  assert.ok(C.setEscortStowed(s,escort,true).ok);
  assert.equal(C.vesselKit(C.capitalCommand(s),escort).zone,'space');
  const refs=C.transportedEscortRefs(s);
  assert.deepEqual(refs,[]);
  assert.ok(S.relocateCapital(s,'habes-orbit',refs));
  C.relocateEscortMoorings(s,'space','habes-orbit',refs);
  assert.equal(C.vesselKit(C.capitalCommand(s),escort).zone,'space');
  assert.equal(S.capitalStoredLocation(s,'sentinel'),'space');
  assert.equal(C.setEscortStowed(s,escort,false).ok,false,'held numeric parent is not teleported by ordinary passage');
  assert.deepEqual(C.sailingEscorts(s),[]);
  s.zone='habes-orbit';
  const save=upgrade(clone(stow({v:2,story:3,credits:s.credits,flags:s.flags,ship:'kestrel',last:S.CAPITAL_BERTH,lastZone:'habes-orbit'})),VEH);
  assert.equal(C.setEscortStowed(save,escort,false).ok,false,'physical hold survives reload');
  assert.ok(S.relocateCapital(save,'space',[]));
  assert.ok(C.setEscortStowed(save,escort,false).ok);
  assert.deepEqual(C.sailingEscorts(save).map(e=>e.id),[escort,'sentinel']);
}
console.log('PASS held numeric escort and nested canonical child remain at their physical orbit through ordinary passage and reload');

{
  const carrier='sovereign-carrier',s=state('colossus',1e9);
  for(const id of Object.keys(CAPITAL_HULLS))if(id!==carrier)s.flags.capitalFleet.owned[id]={owned:true};
  assert.ok(S.buyCapital(s,carrier,yard).ok);
  assert.equal(C.rankOf(S.activeCapital(s)),6);
  const lower=Object.keys(CAPITAL_HULLS).filter(id=>id!==carrier);
  for(const id of lower)assert.ok(C.assignEscort(s,id,carrier).ok);
  // Newly purchased numeric escorts retain their own identities and are initially stored.
  for(let i=0;i<64;i++)assert.ok(C.buyEscort(s,['sentinel','resolute','horizon','ark','colossus'][i%5],yard).ok);
  assert.equal(C.capitalCommand(s).escorts.length,64);
  for(let i=0;i<64;i++){assert.ok(C.buyFighter(s,carrier,'interceptor',yard).ok);assert.ok(C.buyFighter(s,carrier,'freighter',yard).ok);}
  assert.equal(C.capitalCommand(s).hulls[carrier].wing.length,128);
  assert.deepEqual(C.sailingEscorts(s),[]);
  assert.ok(C.assignEscort(s,'sentinel','resolute').ok);
  C.keepDamage(s,'sentinel',{core:.7});const before=C.capitalCommand(s).hulls.sentinel;
  const refs=C.transportedEscortRefs(s);
  assert.equal(refs.length,129);
  assert.ok(S.relocateCapital(s,'habes-orbit',refs));
  assert.ok(C.relocateEscortMoorings(s,'space','habes-orbit',refs));
  assert.ok(lower.every(id=>S.capitalStoredLocation(s,id)==='habes-orbit'));
  assert.ok(C.capitalCommand(s).escorts.every(row=>row.zone==='habes-orbit'));
  assert.equal(C.escortCommander(C.capitalCommand(s),'sentinel'),'resolute');
  const saved=upgrade(clone(stow({v:2,story:3,credits:s.credits,flags:s.flags,ship:'kestrel',last:S.CAPITAL_BERTH,lastZone:'habes-orbit'})),VEH);
  assert.equal(C.capitalCommand(saved).escorts.length,64);
  assert.equal(C.capitalCommand(saved).hulls[carrier].wing.length,128);
  assert.deepEqual(C.capitalCommand(saved).hulls.sentinel,before);
  assert.equal(saved.credits,s.credits);
  assert.ok(C.setSquadronStowed(saved,carrier,false).ok);
  assert.equal(C.sailingEscorts(saved).length,128,'child retains its individual stored status');
  assert.ok(C.setSquadronStowed(saved,'resolute',false).ok);
  assert.equal(C.sailingEscorts(saved).length,129);
  assert.ok(C.setSquadronStowed(saved,carrier,true).ok);
  assert.deepEqual(C.sailingEscorts(saved),[]);
}
console.log('PASS Tier VI purchase, unlimited ledger with 129 lower-capital assignments and 128 craft, transport, nested hold/deploy and Format-2 persistence');

{
  const s=state('ark');s.flags.capitalFleet.owned.sentinel={owned:true};s.owned=['kestrel'];s.ship='kestrel';s.mode='foot';
  assert.ok(C.commissionFighter(s,'ark','kestrel').ok);
  const id=C.commissionedFighter(s,'kestrel').fighter.id;
  s.vehicles=[{owned:true,parked:true,zone:'space',type:'kestrel',hull:73,hullMax:100}];
  assert.ok(C.moveParkedShuttle(s,'sentinel').ok);
  assert.deepEqual(C.commissionedFighter(s,'kestrel'),{ref:'sentinel',fighter:{id,k:'superiority',craft:'kestrel',hp:.73}});
  assert.ok(C.moveParkedShuttle(s,'ark').ok);
  const save=upgrade(clone(stow({v:2,story:3,credits:s.credits,flags:s.flags,owned:s.owned,ship:'kestrel',last:S.CAPITAL_BERTH,lastZone:'space'})),VEH);
  assert.deepEqual(C.commissionedFighter(save,'kestrel'),{ref:'ark',fighter:{id,k:'superiority',craft:'kestrel',hp:.73}});
}
console.log('PASS same personally parked commissioned shuttle transfers with updated hull damage and stable ID through Continue');
