// Exercising real generated dock/collision, registry, save and fleet offer
// logic in Node. The game UI and player input are separate browser gates.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const { G, V3, THREE } = await import('../js/core.js');
const { zoneRoot, groundAt, solid } = await import('../js/world.js');
const { registerOrbit, registerPlanet, orbitFor, orbitJump, chartedPlanetsFrom, destinationsFrom, descentTarget, planetTransit, savedPlace } = await import('../js/universe.js');
const { registerKharuunOrbit, KHARUUN_ORBIT } = await import('../js/kharuun-orbit.js');
const { dockDecision, makeDockPlace } = await import('../js/orbit-facilities.js');
const { buildCapital } = await import('../js/capitals.js');
const { veyraOperations, patienceYard } = await import('../js/veyra-orbit-ops.js');
const { ui } = await import('../js/ui.js');
const { VEH } = await import('../js/ships.js');
const { shipOffer, buyHull, spec, fitOf } = await import('../js/fleet.js');
const { upgrade, stow, unstow } = await import('../js/saves.js');
const { rpgLoad, rpgSave, itemCount, CAP } = await import('../js/rpg.js');
const { cleanOrbitalOps, advanceOperation, operationStage, encounterCleared } = await import('../js/orbital-ledger.js');

const globe = new THREE.Group(), center = V3(26000, 1800, -9000);
registerOrbit({ zone: 'space' });
registerKharuunOrbit(globe);
const kh = { zone: 'kharuun', orbit: KHARUUN_ORBIT, center, entryRadius: 3100, orbitArrival: center.clone().add(V3(0,0,4100)), depart() {}, arrive() {} };
const ve = { zone: 'city', orbit: 'space', center: V3(0,-40500,0), entryRadius: 36500, orbitArrival: V3(0,-2700,0), depart() {}, arrive() {} };
registerPlanet(ve); registerPlanet(kh);
assert.deepEqual(chartedPlanetsFrom('space'), [ve, kh]);
assert.deepEqual(destinationsFrom('space'), [ve]);
assert.deepEqual(destinationsFrom(KHARUUN_ORBIT), [kh]);
assert.equal(orbitJump('space', kh).zone, KHARUUN_ORBIT);
assert.equal(orbitJump(KHARUUN_ORBIT, ve).zone, 'space');
assert.equal(orbitJump('city', kh), null);
assert.equal(orbitJump('space', { ...kh }), null);
assert.equal(orbitJump(KHARUUN_ORBIT, kh), null);
assert.equal(descentTarget('space', center), null);
assert.equal(descentTarget(KHARUUN_ORBIT, kh.orbitArrival), null);
assert.equal(descentTarget(KHARUUN_ORBIT, center), kh);
assert.equal(planetTransit('space', kh, 'arrive'), null);
assert.equal(planetTransit(KHARUUN_ORBIT, kh, 'arrive').zone, 'kharuun');

let paid = 0;
Object.assign(G, { zone: KHARUUN_ORBIT, mode: 'foot', flags: {}, ships: [], owned: ['kestrel'], credits: 30000, mods: [], cargo: {}, handles: [], places: [], player: { alive: true, pos: V3() } });
ui.toast = ui.banner = () => {};
G.api = {
  save: () => paid++, radio: () => {}, dockedAt: () => G.docked,
  interact(o) { const h = { ...o, remove() { G.handles.splice(G.handles.indexOf(h), 1); } }; G.handles.push(h); return h; },
  spawnShips(type, faction, n) { return Array.from({length:n}, () => ({alive:true, type, faction})); },
  removeEnts(list) { for (const e of list) { if (e.alive) e.removed = true; e.alive = false; } },
};
rpgLoad();
const kn = orbitFor(KHARUUN_ORBIT);
kn.init(); kn.init();
const place = G.places[0];
assert.equal(G.places.length, 2);
const wreck = G.places[1];
assert.equal(wreck.id, 'red-lintel');
assert.ok(wreck.noHangar && wreck.pads.length > 0);
for (let z = 17; z >= -91; z--) {
  assert.equal(groundAt(wreck.x,wreck.y+2,wreck.pos.z+z),wreck.y,'continuous derelict floors');
  assert.equal(solid(wreck.x,wreck.y+1,wreck.pos.z+z,.32,.8).length,0,'deck route with clear collision');
}
assert.equal(place.id, 'dry-measure');
assert.equal(place.zone, KHARUUN_ORBIT);
assert.equal(savedPlace(G.places, place.id, KHARUUN_ORBIT), place);
assert.equal(savedPlace(G.places, place.id, 'space'), undefined);
assert.ok(dockDecision(place, G).ok, 'independent dock does not require Veyra story state');
const pad = place.pads[0];
assert.equal(groundAt(pad.x, pad.y + 2, pad.z), pad.y, 'pad uses actual produced floor collision');
assert.equal(solid(place.spots.spawn.x, place.y + 1, place.spots.spawn.z, .32, .8).length, 0, 'walkable dock spawn');
for (let z = 18; z >= -59; z -= 1) {
  const x = place.x;
  assert.equal(groundAt(x, place.y + 2, place.cap.pos.z + z), place.y, 'continuous hangar and corridor floor');
  assert.equal(solid(x, place.y + 1, place.cap.pos.z + z, .32, .8).length, 0, 'clear walk line through doors');
}
assert.ok(kn.chart().places.some(q => q.name === 'Dry Measure'));
const baselineChildren = zoneRoot(KHARUUN_ORBIT).children.length;
kn.load(); kn.refresh();
const office = G.handles[0];
G.player.pos.copy(office.pos);
assert.equal(solid(office.pos.x, office.pos.y + 1, office.pos.z, .32, .8).length, 0, 'dispatch counter approach is clear');
const launchCredits = G.credits;
assert.equal(shipOffer(G, VEH, 'heron', place).price, VEH.heron.price, 'public yard before any job');
office.f(); office.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 1);
assert.equal(kn.operations.marker().title, 'Water Manifest');
const salvage = kn.chart().places.find(p => p.id === 'water-manifest');
G.mode = 'fly'; G.veh = { D: { space: true }, zone: KHARUUN_ORBIT, pos: salvage.p.clone(), vel: V3() };
G.player.pos.copy(salvage.p);
let wings = [];
const spawn = G.api.spawnShips;
G.api.spawnShips = (...args) => { const result = spawn(...args); if (args[1] === 'pirate') wings.push(result); return result; };
G.prologueActive = true;
kn.update();
assert.equal(wings.length, 0, 'historical scene does not activate current orbital dispatch encounters');
assert.equal(kn.operations.marker(), null);
G.prologueActive = false;
kn.update();
assert.equal(wings.length, 1);
kn.refresh(); // same-zone recovery, not a victory
kn.update();
assert.equal(wings.length, 2);
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 1);
assert.ok(!encounterCleared(wings[0]));
wings[1].forEach(e => { e.alive = false; });
kn.update(); kn.update();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 2);
const collect = G.handles[1];
G.veh.vel.x = 49;
collect.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 2, 'no high-speed recovery');
G.veh.vel.x = 0;
collect.f(); collect.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 3);
assert.equal(G.credits, launchCredits, 'no payout before docking');
G.mode = 'foot'; G.player.pos.copy(office.pos);
assert.equal(solid(office.pos.x, office.pos.y + 1, office.pos.z, .32, .8).length, 0, 'dispatch counter approach is clear');
office.f(); office.f();
assert.equal(G.credits, launchCredits + 850, 'one payout');
assert.deepEqual(G.mods, ['surveyCradle']);
assert.equal(spec(VEH.kestrel, { mods: { utility:'surveyCradle' } }).hold, 4);
assert.equal(shipOffer(G, VEH, 'heron', place).price, Math.floor(VEH.heron.price * .88));
assert.ok(buyHull(G, VEH, 'heron', place).ok);
const cash = G.credits;
assert.ok(!buyHull(G, VEH, 'heron', place).ok);
assert.equal(G.credits, cash);
const mine = G.handles[2];
G.mode = 'fly'; G.veh.pos.copy(mine.pos);
G.cargo = { ore: 12 };
mine.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'talc-seam'), 0, 'full hold cannot consume seam');
G.cargo = {}; mine.f(); mine.f();
assert.deepEqual(G.cargo, { ore: 3 });
const gauge = G.handles[3];
G.veh.pos.copy(gauge.pos); gauge.f(); gauge.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'last-gauge'), 4);
assert.equal(paid, 6, 'each successful transition saves once');
const old = upgrade({ v:2, flags:{}, story:0, owned:['kestrel'], ship:'kestrel', last:'cinder' }, VEH);
assert.equal(old.last, 'cinder');
assert.equal(old.flags.orbitalOps, undefined);
const save = upgrade(JSON.parse(JSON.stringify({ v:2, story:0, ship:'heron', owned:G.owned, mods:G.mods, flags:G.flags, last:place.id,lastZone:place.zone })), VEH);
assert.equal(save.lastZone, KHARUUN_ORBIT);
assert.equal(operationStage(save.flags, KHARUUN_ORBIT, 'water-manifest'), 4);
assert.deepEqual(save.mods, ['surveyCradle']);
const rollback = upgrade({...save,mods:[],fleet:{}},VEH);
assert.deepEqual(rollback.mods,['surveyCradle'],'restore earned licence after a prior build strips the unknown fitting');
assert.equal(rollback.fleet.heron.mods.utility,'bay','do not change the currently fitted bay during recovery');
assert.equal(rollback.credits,save.credits,'licence recovery never repays credits');
assert.deepEqual(cleanOrbitalOps(JSON.parse('{"__proto__":{"pollute":4},"space":{"malformed":[1],"too-far":5,"good":4},"kharuun-orbit":13}')), {space:{good:4}});
assert.equal(advanceOperation(save.flags, KHARUUN_ORBIT, 'water-manifest', 'turnIn'), false);

const lock = G.handles.at(-1);
G.mode = 'foot'; G.docked = 'red-lintel'; G.player.pos.copy(lock.pos);
let boardingFoes = [];
G.api.spawnTroops = (type, faction, points) => (boardingFoes = points.map(pos => ({type, faction, alive:true, pos})));
kn.update();
assert.equal(boardingFoes.length, 2);
assert.equal(kn.operations.marker().title,'Red Lintel');
assert.equal(groundAt(lock.pos.x,wreck.y+1,lock.pos.z), wreck.y, 'reachable derelict lockbox');
for (const foe of boardingFoes) assert.equal(solid(foe.pos.x,foe.pos.y+1,foe.pos.z,.35,.8).length,0,'guard positions clear');
lock.f();
assert.equal(itemCount('spent_core'),0,'guards must be clear');
kn.refresh(); kn.update();
for (const foe of boardingFoes) foe.alive = false;
kn.update();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'red-lintel'),2);
const secured = upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,last:wreck.id,lastZone:wreck.zone})),VEH).flags;
kn.unload(); kn.load(); kn.load();
G.flags = secured;
kn.update();
const restoredLock = G.handles.at(-1);
assert.equal(restoredLock.zone, KHARUUN_ORBIT, 'cleared deck stays cleared through reload');
restoredLock.f(); restoredLock.f();
assert.equal(itemCount('spent_core'),1,'lockbox pays once, through ordinary pack');
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'red-lintel'),4);
Object.assign(fitOf(G,'heron'), {pattern:3,colors:[0x927c65,0x43232a,0x88dcda],mods:{utility:'surveyCradle'}});
const postBoard = unstow(upgrade(JSON.parse(JSON.stringify(stow({
  v:2, story:0, flags:G.flags, cargo:G.cargo, owned:G.owned, ship:'heron', last:wreck.id,
  lastZone:wreck.zone, mods:G.mods, fleet:G.fleet, rpgx:{rpg:rpgSave()},
}))),VEH),CAP);
rpgLoad(postBoard.rpgx.rpg);
assert.equal(itemCount('spent_core'),1,'locker salvage survives the real stow and load path');
assert.equal(savedPlace(G.places,postBoard.last,postBoard.lastZone),wreck);
assert.deepEqual(postBoard.cargo,{ore:3},'mined materials survive a format-2 round trip');
assert.equal(postBoard.fleet.heron.mods.utility,'surveyCradle');
assert.equal(postBoard.fleet.heron.pattern,3,'the purchased ship keeps its paint');
assert.equal(operationStage(postBoard.flags,KHARUUN_ORBIT,'red-lintel'),4);
kn.unload();
assert.equal(G.handles.length, 0);
assert.equal(zoneRoot(KHARUUN_ORBIT).children.length, baselineChildren);
assert.equal(globe.parent, null, 'the local globe leaves with its orbit; other worlds see the shared sky instead');
kn.load(); kn.unload(); // repeat lifecycle without leaving leaked handles or extra orbit meshes
assert.equal(G.handles.length, 0);
assert.equal(zoneRoot(KHARUUN_ORBIT).children.length, baselineChildren);

const b = buildCapital('carrier');
const patrol = { ...b, id:'patience', name:'Long Patience', faction:'kindling', pos:V3(-3000,500,-2400) };
G.places.push(makeDockPlace('space', 'patience', patrol, { shipyard: patienceYard }));
G.zone = 'space'; G.mode='foot'; veyraOperations.load();
G.player.pos.copy(G.handles[0].pos);
G.handles[0].f();
assert.equal(operationStage(G.flags, 'space', 'loose-ledger'), 0, 'faction dispatch does not accept independent pilot');
assert.equal(shipOffer(G, VEH, 'mule', G.places.at(-1)).price, VEH.mule.price);
G.flags.fac = { in:{ kindling:2 } }; G.rpg.standing.kindling = 25;
G.handles[0].f();
assert.equal(operationStage(G.flags, 'space', 'loose-ledger'), 1);
assert.equal(shipOffer(G, VEH, 'mule', G.places.at(-1)).price, Math.floor(VEH.mule.price * .85));
veyraOperations.unload();
assert.equal(G.handles.length, 0);
console.log('ok    distinct orbits, real tender hangar continuity, encounter recovery, once-only salvage/mining, boarding recovery, format-2 persistence and faction rebates');
