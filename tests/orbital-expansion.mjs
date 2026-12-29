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
const { registerKharuunOrbit, KHARUUN_ORBIT, createWaystationContact, WAYSTATION_CONTACT } = await import('../js/kharuun-orbit.js');
const { dockDecision, makeDockPlace } = await import('../js/orbit-facilities.js');
const { buildCapital } = await import('../js/capitals.js');
const { veyraOperations, patienceYard } = await import('../js/veyra-orbit-ops.js');
const { ui } = await import('../js/ui.js');
const { merchant } = await import('../js/merchants.js');
const { listing, buy } = await import('../js/commerce.js');
const { VEH } = await import('../js/ships.js');
const { shipOffer, buyHull, spec, fitOf } = await import('../js/fleet.js');
const { upgrade, stow, unstow } = await import('../js/saves.js');
const { rpgLoad, rpgSave, itemCount, CAP } = await import('../js/rpg.js');
const { cleanOrbitalOps, advanceOperation, operationStage, encounterCleared } = await import('../js/orbital-ledger.js');

const globe = new THREE.Group(), center = V3(26000, 1800, -9000);
registerOrbit({ zone: 'space' });
registerKharuunOrbit(() => globe);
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
const dialogs=[]; ui.choose=q=>dialogs.push(q); // no DOM in this deterministic state/collision fixture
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
assert.equal(G.places.length, 4);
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
const copper = G.places[2]; assert.equal(copper.id,'copper-ledger');
assert.ok(dockDecision(copper,G).ok && copper.pads.length===3 && !copper.noHangar);
assert.equal(savedPlace(G.places,copper.id,KHARUUN_ORBIT),copper);
assert.equal(savedPlace(G.places,copper.id,'space'),undefined);
assert.equal(copper.folk,10);
assert.ok(kn.chart().places.some(q=>q.id===copper.id && q.arrival));
assert.equal(new Set(kn.chart().places.map(q=>q.id)).size,kn.chart().places.length);
assert.ok(kn.chart().geo.lanes.length>=3);
const wayRow=kn.chart().places.find(q=>q.id==='kharuun-waystation-contact');
assert.ok(wayRow?.noTaxi&&!wayRow.arrival,'existing waystation is chart-selectable, never skip/dock eligible');
assert.equal(savedPlace(G.places,wayRow.id,KHARUUN_ORBIT),undefined,'observation does not register a dock or new place');
const chartRow=id=>kn.chart().places.find(q=>q.id===id);
assert.ok(!chartRow('water-manifest'),'unaccepted dispatch stays off the chart');
assert.equal(chartRow('talc-seam').what,'Uncollected prospect');
assert.match(chartRow('talc-seam').blurb,/3 free cargo units.*90 m.*48 m\/s/);
assert.ok(!chartRow('last-gauge').blurb.includes('still ticking without a receiver'),'unvisited chart does not disclose discovery');
const originalProspectArrival=chartRow('last-gauge').arrival.toArray();
for(let z=18;z>=-68;z--){
  assert.equal(groundAt(copper.x,copper.y+2,copper.pos.z+z),copper.y,'Copper Ledger corridor has continuous floor');
  assert.equal(solid(copper.x,copper.y+1,copper.pos.z+z,.32,.8).length,0,'Copper Ledger corridor is clear');
}
const baselineChildren = zoneRoot(KHARUUN_ORBIT).children.length;
kn.load(); kn.refresh();
assert.ok(G.handles.find(h=>h.label==='Observe the waystation'&&h.zone===''),'unmounted hub is not interactable');
const office = G.handles[0];
G.player.pos.copy(office.pos);
assert.equal(solid(office.pos.x, office.pos.y + 1, office.pos.z, .32, .8).length, 0, 'dispatch counter approach is clear');
const launchCredits = G.credits;
assert.equal(shipOffer(G, VEH, 'heron', place).price, VEH.heron.price, 'public yard before any job');
office.f(); office.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 1);
assert.equal(kn.operations.marker().title, 'Water Manifest');
assert.equal(chartRow('water-manifest').what,'Dispatch active');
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
assert.equal(chartRow('water-manifest').what,'Recovery ready');
const collect = G.handles[1];
G.veh.vel.x = 49;
collect.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 2, 'no high-speed recovery');
G.veh.vel.x = 0;
collect.f(); collect.f();
assert.equal(operationStage(G.flags, KHARUUN_ORBIT, 'water-manifest'), 3);
assert.equal(chartRow('water-manifest').what,'Manifest recovered');
assert.equal(G.credits, launchCredits, 'no payout before docking');
G.mode = 'foot'; G.player.pos.copy(office.pos);
assert.equal(solid(office.pos.x, office.pos.y + 1, office.pos.z, .32, .8).length, 0, 'dispatch counter approach is clear');
office.f(); office.f();
assert.equal(G.credits, launchCredits + 850, 'one payout');
assert.equal(chartRow('water-manifest').what,'Manifest settled');
assert.equal(dialogs.at(-1).sub,'Manifest settled');
dialogs.at(-1).opts.find(o=>o.t==='Review survey archive').f();
assert.match(dialogs.at(-1).text[0],/0 of 2/);
assert.equal(dialogs.at(-1).text.length,1,'empty archive cannot reveal unearned observations');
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
assert.equal(chartRow('talc-seam').what,'Salvage collected');
assert.equal(chartRow('last-gauge').what,'Survey recorded');
assert.match(chartRow('last-gauge').blurb,/still ticking without a receiver/);
assert.deepEqual(chartRow('last-gauge').arrival.toArray(),originalProspectArrival,'collected site remains physically navigable');
const afterProspects={credits:G.credits,paid,cargo:{...G.cargo},rpg:rpgSave()};
G.mode='foot';G.player.pos.copy(office.pos);office.f();
dialogs.at(-1).opts.find(o=>o.t==='Review survey archive').f();
assert.match(dialogs.at(-1).text[0],/2 of 2/);
assert.match(dialogs.at(-1).text[1],/bright mineral seam/);
assert.match(dialogs.at(-1).text[2],/still ticking without a receiver/);
dialogs.at(-1).opts.find(o=>o.t==='Back to dispatch').f();
assert.deepEqual({credits:G.credits,paid,cargo:{...G.cargo},rpg:rpgSave()},afterProspects,'archive reading does not change rewards or progression');
const old = upgrade({ v:2, flags:{}, story:0, owned:['kestrel'], ship:'kestrel', last:'cinder' }, VEH);
assert.equal(old.last, 'cinder');
assert.equal(old.flags.orbitalOps, undefined);
const save = upgrade(JSON.parse(JSON.stringify({ v:2, story:0, ship:'heron', owned:G.owned, mods:G.mods, flags:G.flags, last:place.id,lastZone:place.zone })), VEH);
assert.equal(save.lastZone, KHARUUN_ORBIT);
assert.equal(operationStage(save.flags, KHARUUN_ORBIT, 'water-manifest'), 4);
assert.deepEqual(save.mods, ['surveyCradle']);
const currentFlags=G.flags;G.flags=save.flags;
assert.equal(chartRow('last-gauge').what,'Survey recorded');
assert.equal(chartRow('water-manifest').what,'Manifest settled');
G.flags=currentFlags;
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

// Copper Ledger uses the original shop logic, a second independent registered
// dispatch and prospect state; no duplicate reward on a reload.
const shop = G.handles.find(h=>h.label==='Browse Copper Ledger Stores');
const witness = G.handles.find(h=>h.label==='Check the water-witness ledger');
const dispatch = G.handles.find(h=>h.label==='Read Copper Ledger dispatch');
assert.ok(shop && witness && dispatch);
for(const h of [shop,witness,dispatch]) {
  assert.equal(groundAt(h.pos.x,h.pos.y+2,h.pos.z),copper.y,'new counter is grounded');
  assert.equal(solid(h.pos.x,h.pos.y+1,h.pos.z,.32,.8).length,0,h.label+' is walkable');
}
G.mode='foot';G.docked='copper-ledger';
let shopId;G.api.shop=id=>{shopId=id;};
G.player.pos.copy(shop.pos);shop.f();
assert.equal(shopId,'copper_ledger_stores');assert.equal(merchant(shopId).zone,KHARUUN_ORBIT);
const wares=listing(shopId), repair=wares.find(q=>q.id==='repair_kit'), oldCash=G.credits;
assert.ok(repair?.ok && buy(shopId,repair.key,1).ok);
assert.equal(G.credits,oldCash-repair.price);
assert.equal(listing(shopId).find(q=>q.id==='repair_kit').left,repair.left-1);
G.player.pos.copy(witness.pos); witness.f();
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'water-witness'),0,'campaign witness awaits actual closed surface account');
G.flags.kharuun={step:5};const beforeWitness=paid;
witness.f();witness.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'water-witness'),4);
assert.equal(paid,beforeWitness+1);
G.player.pos.copy(dispatch.pos);dispatch.f();
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'counterweight-manifest'),1);
const receipt=kn.chart().places.find(q=>q.id==='counterweight-manifest');
assert.ok(receipt?.arrival && receipt?.heading);
G.mode='fly';G.docked=null;G.veh.pos.copy(receipt.p);G.player.pos.copy(receipt.p);kn.update();
const crew=wings.at(-1);kn.refresh();kn.update();assert.notEqual(wings.at(-1),crew);
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'counterweight-manifest'),1);
wings.at(-1).forEach(e=>e.alive=false);kn.update();
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'counterweight-manifest'),2);
const retrieve=G.handles.find(h=>h.pos.distanceToSquared(receipt.p)<1);
G.veh.vel.x=70;retrieve.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'counterweight-manifest'),2);
G.veh.vel.x=0;retrieve.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'counterweight-manifest'),3);
const copperPay=G.credits;G.mode='foot';G.player.pos.copy(dispatch.pos);dispatch.f();dispatch.f();
assert.equal(G.credits,copperPay+620);
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'counterweight-manifest'),4);
G.mode='fly';
const rockField=zoneRoot(KHARUUN_ORBIT).children.find(g=>g.name==='Kharuun industrial field');
assert.ok(rockField?.children[0]?.isInstancedMesh && rockField.children[0].count<=36 && rockField.children[0].count>=20);
for(const id of ['copper-drift','silent-hauler','relay-clock']) {
 const q=kn.chart().places.find(x=>x.id===id);const h=G.handles.find(x=>x.pos.distanceToSquared(q.p)<1);
 G.veh.pos.copy(q.p);
 assert.equal(solid(q.arrival.x,q.arrival.y,q.arrival.z,12,12).length,0,'clear chart approach');
 for(let t=0;t<=1;t+=.1){const pos=q.arrival.clone().lerp(q.p,t);assert.equal(solid(pos.x,pos.y,pos.z,10,10).length,0,'clear prospect recovery lane');}
 const before=paid;h.f();h.f();assert.equal(paid,before+1);
 assert.equal(operationStage(G.flags,KHARUUN_ORBIT,id),4);
}
const copperSave=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,last:copper.id,lastZone:copper.zone})),VEH);
for(const id of ['water-witness','counterweight-manifest','copper-drift','silent-hauler','relay-clock','water-manifest','red-lintel'])assert.equal(operationStage(copperSave.flags,KHARUUN_ORBIT,id),4);
// Sundial Works has a distinct spindle hull, a third independent route with
// no combat requirement, and an optional closed-Act-III transit receipt.
const sundial=G.places.find(q=>q.id==='sundial-works');
assert.ok(sundial && sundial.folk===12 && sundial.pads.length===3 && dockDecision(sundial,G).ok);
assert.equal(savedPlace(G.places,sundial.id,KHARUUN_ORBIT),sundial);
assert.ok(kn.chart().places.some(q=>q.id===sundial.id&&q.arrival));
const routeDesk=G.handles.find(h=>h.label.includes('Three Witnesses'));
const routeClerk=G.handles.find(h=>h.label==='File the Reach transit copy');
const routeShop=G.handles.find(h=>h.label==='Browse Sundial Supply');
const dustCard=()=>kn.chart().places.find(q=>q.id==='dustward-beacon');
const dustHandle=G.handles.find(h=>h.label==='Read Dustward Beacon');
const paleCard=()=>kn.chart().places.find(q=>q.id==='pale-derrick');
const paleHandle=G.handles.find(h=>h.label==='Read Pale Derrick');
const paleRoute=q=>[q.id,q.p.toArray(),q.arrival.toArray(),q.heading.toArray(),q.skipRadius];
const originalPaleRoute=paleRoute(paleCard()),originalDustRoute=paleRoute(dustCard());
assert.ok(paleHandle);
const assertPale=(copy,available)=>{
  const q=paleCard();
  assert.ok(q.blurb.includes(copy),q.blurb);
  assert.deepEqual(paleRoute(q),originalPaleRoute,'Pale Derrick chart route remains unchanged');
  assert.equal(paleHandle.zone,available?KHARUUN_ORBIT:'','card matches native availability');
  if(!available){
    const snapshot=JSON.stringify(G.flags),credits=G.credits,saves=paid;
    paleHandle.f(); // even a stale callback cannot read, save or pay
    assert.equal(JSON.stringify(G.flags),snapshot);
    assert.equal(G.credits,credits);
    assert.equal(paid,saves);
  }
};
const assertDust=(copy,available)=>{
 const q=dustCard();assert.ok(q.blurb.includes(copy),q.blurb);
 assert.deepEqual(paleRoute(q),originalDustRoute,'Dustward chart route remains unchanged');
 assert.equal(dustHandle.zone,available?KHARUUN_ORBIT:'','card matches native availability');
 if(!available){const flags=JSON.stringify(G.flags),funds=G.credits,saves=paid;dustHandle.f();assert.equal(JSON.stringify(G.flags),flags);assert.equal(G.credits,funds);assert.equal(paid,saves);}
};
assertPale('Speak to Nessa at Sundial Works',false);assertDust('Speak to Nessa at Sundial Works',false);
for(const h of [routeDesk,routeClerk,routeShop]){
  assert.equal(groundAt(h.pos.x,h.pos.y+2,h.pos.z),sundial.y,h.label+' grounded');
  assert.equal(solid(h.pos.x,h.pos.y+1,h.pos.z,.32,.8).length,0,h.label+' clear');
}
assert.ok(solid(sundial.pos.x+215,sundial.pos.y+40,sundial.pos.z,2,2).length,'station ring physically blocked');
const mouth=sundial.mouth;
for(let z=mouth.z-15;z>=mouth.z-115;z--){
  assert.equal(groundAt(sundial.x,sundial.y+2,z),sundial.y,'continuous spindle interior');
  assert.equal(solid(sundial.x,sundial.y+1,z,.32,.8).length,0,'clear spindle route');
}
// Native default Kestrel side-egress and parked-ship collision, using
// the same ordinary 5m/s movement simulation as the station survey.
const {moveBody,addProvider}=await import('../js/world.js');
const stationCenter=sundial.cap.pos,sundialPad=sundial.pads[0],D=VEH.kestrel,R=D.r*.5+1.4;
const rel=q=>[q.x-stationCenter.x,q.y-sundial.y,q.z-stationCenter.z];
assert.deepEqual(sundial.pads.map(rel),[[0,0,30],[-24,0,25],[24,0,25]]);
assert.deepEqual(rel(routeDesk.pos),[-15,0,18]);
assert.deepEqual(rel(routeClerk.pos),[7,0,-71]);assert.deepEqual(rel(routeShop.pos),[-9,0,-67]);
assert.equal(G.handles.filter(h=>h.pos.equals(routeDesk.pos)).length,1);
assert.ok(!G.handles.some(h=>h.pos.x===stationCenter.x&&h.pos.z===stationCenter.z-58),'no old dispatch handle');
const exit=V3(sundialPad.x-R,groundAt(sundialPad.x-R,sundialPad.y+D.rest+1,sundialPad.z)+.05,sundialPad.z);
assert.ok(Math.abs(exit.y-sundialPad.y)<.1);assert.equal(solid(exit.x,exit.y+1.3,exit.z,.4,.8).filter(q=>!q.foot).length,0);
const half=D.half??[D.r*.27,D.r*.7],parked={x0:sundialPad.x-half[0],x1:sundialPad.x+half[0],y0:sundialPad.y,y1:sundialPad.y+D.rest+.5,z0:sundialPad.z-half[1],z1:sundialPad.z+half[1]};
const removeParked=addProvider(KHARUUN_ORBIT,(x,z,r,out)=>{if(parked.x1>x-r&&parked.x0<x+r&&parked.z1>z-r&&parked.z0<z+r)out.push(parked);});
const isDeskBox=b=>b.x0===routeDesk.pos.x+1.5&&b.x1===routeDesk.pos.x+2.5&&b.y0===sundial.y&&b.y1===sundial.y+1&&b.z0===routeDesk.pos.z-2.5&&b.z1===routeDesk.pos.z-1.5;
let footprintSamples=0;
for(let dx=0;dx<=4;dx+=.5)for(let dz=-3;dz<=0;dz+=.5){
 const x=routeDesk.pos.x+dx,z=routeDesk.pos.z+dz;footprintSamples++;
 assert.equal(groundAt(x,sundial.y+.2,z),sundial.y,'floor under relocated solid desk');
 assert.ok(!solid(x,sundial.y+.7,z,.25,.69).some(b=>b.y1>sundial.y+.03&&!isDeskBox(b)),'no existing collision overlap');
}
assert.equal(footprintSamples,63);
assert.equal(solid(routeDesk.pos.x+2,sundial.y+.5,routeDesk.pos.z-2,.2,.2).filter(isDeskBox).length,1,'exactly one relocated solid desk');
assert.equal(solid(stationCenter.x+2,sundial.y+.5,stationCenter.z-60,.2,.2).length,0,'old desk collider removed');
function sundialWalk(start,points,radius=0){
 const body={p:start.clone(),v:V3(),w:.35,h:1.72,ground:true};let distance=0,time=0;
 for(let k=0;k<points.length;k++){
  const [x,z]=points[k],target=V3(stationCenter.x+x,sundial.y,stationCenter.z+z),r=k===points.length-1?radius:0;
  for(let i=0;i<5000;i++){
   const dx=target.x-body.p.x,dz=target.z-body.p.z,rem=Math.hypot(dx,dz);if(rem<Math.max(.15,r))break;
   const dt=Math.min(.05,rem/5),before=body.p.clone();body.v.set(dx/rem*5,-.2,dz/rem*5);moveBody(body,dt);
   distance+=Math.hypot(body.p.x-before.x,body.p.z-before.z);time+=dt;
   assert.ok(Math.abs(body.p.y-sundial.y)<.6&&i<4999,'native grounded route remains clear');
  }
 }
 return{body,distance,time};
}
const nearDesk=sundialWalk(exit,[[-15,18]],3),returnTrip=sundialWalk(nearDesk.body.p,[[rel(exit)[0],rel(exit)[2]]]);
assert.ok(nearDesk.distance<=12.8&&nearDesk.time<=2.56&&returnTrip.distance<=12.8&&returnTrip.time<=2.56);
const shopTrip=sundialWalk(exit,[[0,20],[0,-67],[-9,-67]],3),clerkTrip=sundialWalk(exit,[[0,20],[0,-71],[7,-71]],3);
assert.ok(shopTrip.distance<105&&clerkTrip.distance<107);
console.log('Sundial native walker',JSON.stringify({dispatch:[nearDesk.distance,nearDesk.time],return:[returnTrip.distance,returnTrip.time],supply:shopTrip.distance,clerk:clerkTrip.distance,footprintSamples}));
G.mode='foot';G.docked='sundial-works';
G.player.pos.copy(shopTrip.body.p).y+=1.1;routeShop.f();assert.equal(shopId,'sundial_supply');
const purchase=listing(shopId).find(q=>q.id==='repair_kit');assert.ok(purchase.ok&&buy(shopId,purchase.key,1).ok);
G.player.pos.copy(clerkTrip.body.p).y+=1.1;routeClerk.f();
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'reach-transit-copy'),0);
G.flags.kharuun.act3={step:6,choice:'shared',evidence:7};const originalGround=JSON.stringify(G.flags.kharuun);
routeClerk.f();routeClerk.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'reach-transit-copy'),4);
G.player.pos.copy(nearDesk.body.p).y+=1.1;const savesBeforeDispatch=paid;routeDesk.f();routeDesk.f();assert.equal(paid,savesBeforeDispatch+1);
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'three-witnesses'),1);
G.mode='fly';G.docked=null;kn.update();
assertPale('Read Dustward Beacon first.',false);assertDust('within 90 m and at 48 m/s or less.',true);
for(const [i,id] of ['dustward-beacon','pale-derrick'].entries()){
 const site=kn.chart().places.find(q=>q.id===id);assert.ok(site.arrival&&site.heading);
 for(let t=0;t<=1;t+=.1){const p=site.arrival.clone().lerp(site.p,t);assert.equal(solid(p.x,p.y,p.z,10,10).length,0,'clear new witness approach');}
 G.veh.pos.copy(site.p);kn.update();
 const h=G.handles.find(h=>h.pos.distanceToSquared(site.p)<1);
 G.veh.vel.x=60;h.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'three-witnesses'),i+1);
 G.veh.vel.x=0;h.f();h.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'three-witnesses'),i+2);
 G.flags=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,last:sundial.id,lastZone:sundial.zone})),VEH).flags;
 if(i===0){assertPale('In a space-capable ship, read its service register when within 90 m and at 48 m/s or less.',true);assertDust('Read Pale Derrick next.',false);}
 else {assertPale('Return to Sundial Works with both witnesses.',false);assertDust('Return to Sundial Works with both witnesses.',false);}
}
G.mode='foot';G.docked=sundial.id;G.player.pos.copy(nearDesk.body.p).y+=1.1;
const routeCredits=G.credits;routeDesk.f();routeDesk.f();
assert.equal(G.credits,routeCredits+480);
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'three-witnesses'),4);
assertPale('Three Witnesses account is settled.',false);assertDust('Three Witnesses account is settled.',false);
assert.equal(JSON.stringify(G.flags.kharuun),originalGround,'surface state untouched');
for(const choice of ['metered','brokered','freed']){
 G.flags.kharuun.act4={step:5,choice:'audit',receipts:7};G.flags.kharuun.act5={step:4,choice,witnesses:7};
 G.player.pos.copy(routeClerk.pos);kn.update();assert.equal(routeClerk.label,'File the final water settlement receipt');
 const funds=G.credits;routeClerk.f();routeClerk.f();assert.equal(G.credits,funds);assert.equal(G.flags.kharuun.act5.orbitReceipt,true);
 const recovered=upgrade(JSON.parse(JSON.stringify({v:2,story:0,flags:G.flags,last:sundial.id,lastZone:sundial.zone})),VEH);
 assert.equal(recovered.flags.kharuun.act5.orbitReceipt,true);assert.equal(recovered.flags.kharuun.act5.choice,choice);
}
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,'reach-transit-copy'),4);
removeParked();
const civ=[];G.ents=civ;
G.api.spawnShips=(type,faction,n,pos,config)=> {assert.equal(faction,'civil');assert.ok(config.passive&&config.dest);const ships=Array.from({length:n},()=>({type,faction,alive:true,pos,mission:true}));civ.push(...ships);return ships;};
for(let i=0;i<12;i++)kn.ambient(copper.pos,civ);
assert.equal(civ.length,5);assert.deepEqual(new Set(civ.map(e=>e.type)),new Set(['freighter','barge','shuttle','finch']));
assert.ok(civ.every(e=>!e.mission));
kn.unload();
assert.ok(civ.every(e=>!e.alive));G.ents=[];
assert.equal(G.handles.length, 0);
assert.equal(zoneRoot(KHARUUN_ORBIT).children.length, baselineChildren);
assert.equal(globe.parent, null, 'the local globe leaves with its orbit; other worlds see the shared sky instead');
// Archived callbacks must be inert after departure, even if a fresh orbit
// reuses the same coordinates. Preserve the genuine completed playthrough.
const completedFlags=G.flags,completedFunds=G.credits,completedSaves=paid,completedShop=shopId;
const assertRetired=()=>{
 G.flags=JSON.parse(JSON.stringify(completedFlags));G.flags.orbitalOps[KHARUUN_ORBIT]['three-witnesses']=1;
 G.mode='fly';G.docked=null;G.veh.pos.copy(V3(...originalDustRoute[1]));G.veh.vel.set(0,0,0);
 let before=JSON.stringify(G.flags);dustHandle.f();assert.equal(JSON.stringify(G.flags),before,'retired witness cannot advance an active route');
 G.flags.orbitalOps[KHARUUN_ORBIT]['three-witnesses']=3;
 G.mode='foot';G.docked=sundial.id;G.player.pos.copy(routeDesk.pos);before=JSON.stringify(G.flags);routeDesk.f();assert.equal(JSON.stringify(G.flags),before,'retired desk cannot pay or settle');
 G.flags.kharuun.act5.orbitReceipt=false;G.player.pos.copy(routeClerk.pos);before=JSON.stringify(G.flags);routeClerk.f();assert.equal(JSON.stringify(G.flags),before,'retired clerk cannot file a receipt');
 G.player.pos.copy(routeShop.pos);shopId=null;routeShop.f();assert.equal(shopId,null,'retired shop cannot open');
 assert.equal(G.credits,completedFunds);assert.equal(paid,completedSaves);
};
assertRetired();
kn.load();assertRetired();kn.unload(); // previous-generation callbacks stay inert after reload
G.flags=completedFlags;shopId=completedShop;
assert.equal(G.handles.length, 0);
assert.equal(zoneRoot(KHARUUN_ORBIT).children.length, baselineChildren);

// Decode the three actual registered assets with production's regional
// resolver in an isolated lease fixture. The live route reuses this mounting
// and cleanup path; no renderer/physical-device measurements are claimed.
const {createWitnessRoute}=await import('../js/kharuun-orbit-survey.js');
const {createAssetLibrary,acquireRegional}=await import('../js/asset-library.js');
const {KHARUUN_VARIANTS}=await import('../js/regional-asset-variants.js');
const {readFile}=await import('node:fs/promises');
const {KPOS}=await import('../js/khland.js');
const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const file=await readFile(new URL('../'+u.pathname.slice(1),import.meta.url));return{ok:true,json:async()=>JSON.parse(file.toString()),arrayBuffer:async()=>file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)};}});
const acquire=acquireRegional(KHARUUN_VARIANTS,lib.get,{listing:lib.listing}),pending=[],leases=[];
const leasedRoute=createWitnessRoute(KHARUUN_ORBIT,(x,y,z)=>[KPOS.x+x,KPOS.y+y,KPOS.z+z],id=>{
 const promise=acquire(id).then(lease=>{leases.push({id,lease});return lease;});pending.push(promise);return promise;
});
globalThis.document={};leasedRoute.load();await Promise.all(pending);await Promise.resolve();delete globalThis.document;
assert.equal(leases.length,3);
for(const id of ['witness-terminal','receipt-returns']){
 const {lease}=leases.find(q=>q.id===id);
 assert.ok(lease.scene.parent,'actual authored model mounted');
 assert.deepEqual(rel(lease.scene.position),[-13,id==='witness-terminal'?0:.9,16].map((v,i)=>i===1?lease.scene.position.y-sundial.y:v));
 assert.ok(Math.abs(lease.scene.position.y-sundial.y-(id==='witness-terminal'?0:.9))<1e-6);
 assert.equal(lease.scene.scale.x,id==='witness-terminal'?1:.65);
}
assert.ok(lib.usage().bytes>0);leasedRoute.unload();
assert.equal(lib.usage().bytes,0,'all actual leases released');
assert.ok(leases.every(q=>q.lease.scene.parent===null),'all models detached on release');
assert.equal(G.handles.length,0);
assert.equal(zoneRoot(KHARUUN_ORBIT).children.length,baselineChildren);
assert.equal(solid(routeDesk.pos.x+2,sundial.y+.5,routeDesk.pos.z-2,.2,.2).length,0,'new desk collider removed upon unload');

// Actual existing library station modules, not a fabricated contact or dock.
// Mount through the same placement contract used by Kharuun's live orbit.
const {KHARUUN_ORBIT_PLACES}=await import('../js/khdressing.js'),{placeAssets}=await import('../js/asset-places.js'),{chartTravel}=await import('../js/mapdata.js');
const {createSaves}=await import('../js/saves.js'),{journalSave,journalLoad}=await import('../js/journal.js');
const hub=KHARUUN_ORBIT_PLACES[0],rows=KHARUUN_ORBIT_PLACES.slice(0,10);
assert.equal(hub.id,'station-hub');assert.equal(rows.length,10);
const hubPosition=V3(hub.at[0],hub.y,hub.at[1]);
assert.deepEqual(hubPosition.toArray(),[KPOS.x+2400,KPOS.y+600,KPOS.z+5200]);
const visibleWaystation=placeAssets({parent:zoneRoot(KHARUUN_ORBIT),zone:KHARUUN_ORBIT,rows,acquire,manifest:lib.listing});
const contact=createWaystationContact(()=>visibleWaystation);
const q=contact.chart();assert.ok(q.p.equals(wayRow.p)&&q.p.equals(hubPosition.clone().add(V3(0,140,170))));
assert.ok(!q.arrival&&q.noTaxi&&!chartTravel({...q,dist:20000},true,true),'never introduces new skip travel');
G.mode='fly';G.docked=null;G.veh={D:{space:true},zone:KHARUUN_ORBIT,pos:q.p.clone(),vel:V3()};G.player.pos.copy(q.p);
contact.load();const observe=G.handles.find(h=>h.label==='Observe the waystation');assert.ok(observe&&observe.zone==='');
const balance=G.credits,xp=G.rpg.xp,originalSave=G.api.save,store=new Map(),disk=createSaves({ls:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},ships:VEH});
const initialSaves=paid;
G.api.save=()=>{originalSave();assert.ok(disk.write(1,stow({v:2,story:1,ship:'kestrel',last:sundial.id,lastZone:KHARUUN_ORBIT,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave(),journal:journalSave()}})));};
observe.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,WAYSTATION_CONTACT),0,'no invisible model interaction');
visibleWaystation.update(.04,q.p);await visibleWaystation.ready;contact.update();
assert.ok(visibleWaystation.group.children.some(m=>m.visible&&m.position.equals(hubPosition)&&m.userData.placementId==='station-hub'));
assert.equal(observe.zone,KHARUUN_ORBIT);assert.ok(lib.usage().bytes>0);
for(let dy=-70;dy<=70;dy+=70)for(let dz=-70;dz<=70;dz+=70){
 const p=q.p.clone().add(V3(0,dy,dz));assert.equal(solid(p.x,p.y,p.z,8,8).length,0,'stand-off has clear native collision margin');
}
G.veh.vel.x=60;observe.f();G.veh.vel.x=0;
G.veh.pos.x+=120;observe.f();G.veh.pos.copy(q.p);
G.mode='foot';observe.f();G.mode='fly';G.crossing=true;observe.f();G.crossing=false;
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,WAYSTATION_CONTACT),0);assert.equal(paid,initialSaves);
observe.f();observe.f();assert.equal(operationStage(G.flags,KHARUUN_ORBIT,WAYSTATION_CONTACT),4);assert.equal(paid,initialSaves+1);
assert.equal(G.rpg.xp,xp+40);assert.equal(G.credits,balance);assert.ok(contact.chart().blurb.includes('Observation recorded'));
const snapshot=unstow(disk.read(1),CAP,e=>true);G.flags=snapshot.flags;G.credits=snapshot.credits;rpgLoad(snapshot.rpgx.rpg);journalLoad(snapshot.rpgx.journal);
assert.equal(operationStage(G.flags,KHARUUN_ORBIT,WAYSTATION_CONTACT),4);assert.equal(G.rpg.xp,xp+40);
assert.ok(journalSave().log.some(entry=>entry.text.includes('Kharuun waystation: observed')));
contact.unload();visibleWaystation.dispose();assert.equal(lib.usage().bytes,0);assert.equal(G.handles.length,0);
observe.f();assert.equal(paid,initialSaves+1);G.api.save=originalSave;
assert.equal(G.places.filter(p=>p.zone===KHARUUN_ORBIT).length,4,'same formal facility coverage');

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
