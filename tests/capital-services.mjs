// Ship services on real mounted berths: hiring and posts, upkeep, livery, warehouse, once-a-passage
// comforts, save cleaning and Continue. Native rules and geometry; menus are driven through ui.choose.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js'), { ui } = await imp('ui.js');
const { buildSpace, caps, CAPS } = await imp('space.js');
const { createCapitalFacility } = await imp('capital-facility.js');
const { createCapitalInterior } = await imp('capital-interior.js');
const { protectedCrew, advanceCrewDuty } = await imp('capital-crew.js');
const { solid } = await imp('world.js');
const { addStation,initCrowd,updateCrowd,scare,personOnRay,others } = await imp('crowd.js');
const { spawnTroops,removeEnts,updateBolts } = await imp('combat.js');
const { bolt } = await imp('fx.js');
const { THREE } = await imp('core.js');
const S = await imp('capital-state.js'), { CAPITAL_HULLS } = await imp('capital-catalog.js');
const { registerOrbit } = await imp('universe.js'), R = await imp('rpg.js'), { upgrade, stow } = await imp('saves.js'), { VEH } = await imp('ships.js');
const noop = () => {}, clone = v => JSON.parse(JSON.stringify(v));

registerOrbit({ zone: 'space', name: 'Veyra orbit', capitals: () => caps, dockPolicy: pl => ({ ok: pl.cap.faction === 'civil' }) });
buildSpace();
let asked, toasts = [], calls = [];
ui.choose = m => { asked = m; }; ui.toast = t => toasts.push(t);
const pick = text => { const o = asked.opts.find(o => o.t.startsWith(text)); assert.ok(o, `no option ${text} in ${asked.opts.map(o => o.t)}`); assert.ok(!o.off, text + ' is disabled'); o.f?.(); };
const tick = () => new Promise(r => setTimeout(r, 5));
Object.assign(G, { zone: 'space', mode: 'foot', story: 3, prologueActive: false, crossing: false, fight: 0, heat: 0, places: G.places || [], handles: [], cargo: { coolant: 30, quiet: 2 }, credits: 2000000,
  player: { alive: true, hp: 10, maxHp: 100, focus: 0, focusMax: 100, charges: 0, chargeMax: 3 },
  api: { dockedAt: () => 'owned-capital-berth', removeEnts: noop, interact: o => ({ ...o, remove: noop }), save: () => calls.push('save'), busy: () => false, repair: () => calls.push('repair'), contracts: () => calls.push('contracts'), shop: (m, t) => calls.push(m + ':' + t), placeAtPoint: (x, y, z) => calls.push('lift') } });
R.rpgLoad(undefined); R.rpgState().bag = [];
const own = (...ids) => ({ owned: Object.fromEntries(ids.map(id => [id, { owned: true }])), active: ids[0] });
G.flags = { capitalFleet: own('imperium', 'pathfinder') };
const facility = createCapitalFacility({ caps, definitions: CAPS, state: G, fitOut: ({berth})=>createCapitalInterior({berth,acquire:async()=>({scene:new THREE.Group(), release:noop})}) });
assert.ok(facility.sync('space'));
const use = label => { const h = G.handles.find(h => h.label === label); assert.ok(h, 'no prompt ' + label); h.f(); };

// hiring is orbit-bound and paid; a hand stands at a post
use("Open the ship's office"); pick('Crew'); await tick();
assert.ok(asked.opts.some(o => o.t.startsWith('Sign on Ilse Varn')));
assert.ok(!asked.opts.some(o => o.t.startsWith('Sign on Maru Okel')), 'hands from other orbits are not listed');
assert.equal(S.hireCapitalHand(G, 'okel').why, 'They are in another orbit.');
pick('Sign on Ilse Varn'); await tick();
assert.equal(G.credits, 2000000 - 2800);
assert.deepEqual(G.flags.capitalCrew, { varn: 'imperium' });
assert.equal(S.hireCapitalHand(G, 'varn').why, 'Already signed on.');
assert.equal(facility.berth.pl.people.filter(p => p.crewId === 'varn').length, 1);
pick('Stand down Ilse Varn'); await tick();
assert.equal(facility.berth.pl.people.filter(p => p.crewId).length, 0);
pick('Bring aboard Ilse Varn'); await tick();
assert.equal(facility.berth.pl.people.filter(p => p.crewId).length, 1);

// warehouse: contraband refused, capacity honoured, round trip exact
use('Open the warehouse');
assert.ok(!asked.opts.some(o => o.t.includes('Quiet')));
pick('Store 30');
assert.deepEqual(G.flags.capitalStores, { imperium: { coolant: 30 } });
assert.deepEqual(G.cargo, { quiet: 2 });
assert.equal(S.moveCapitalFreight(G, 'imperium', 'quiet', 2, 99).ok, false);
assert.equal(S.moveCapitalFreight(G, 'imperium', 'coolant', -30, 0).why, 'Your hold is full.');
assert.equal(S.moveCapitalFreight(G, 'imperium', 'coolant', -10, 99).ok, true);
assert.equal(G.cargo.coolant, 10); assert.equal(G.flags.capitalStores.imperium.coolant, 20);
assert.equal(S.capitalWarehouseRoom(G, 'pathfinder'), 0);

// comforts and counters on the decks
use('Use the workshop');
assert.ok(!G.handles.some(h => h.label === "Browse the ship's stores"), 'this hull has no market deck');
assert.deepEqual(calls.filter(c => c.startsWith('capital_stores')), ['capital_stores:equipment']);

// livery changes hull vertices and returns them exactly
const colours = () => { const out = []; for (const g of [facility.berth.cap.fore, facility.berth.cap.aft]) g.traverse(o => { const c = o.geometry?.getAttribute('color'); if (c) out.push(Array.from(c.array)); }); return out; };
const yard = colours();
use("Open the ship's office"); pick('Livery'); await tick();
const before = G.credits; pick('Ember rust');
assert.equal(G.credits, before - S.CAPITAL_PAINT_FEE);
assert.equal(G.flags.capitalFleet.owned.imperium.paint, 'ember');
assert.notDeepEqual(colours(), yard);
assert.ok(facility.berth.cap.paintable.reduce((n, [, hits]) => n + hits.length, 0) > 500, 'paint covers the hull');
use("Open the ship's office"); pick('Livery'); await tick(); pick('Yard colours');
assert.equal(G.credits, before - S.CAPITAL_PAINT_FEE, 'going back is free');
assert.deepEqual(colours(), yard, 'yard colours return exactly');
use("Open the ship's office"); pick('Livery'); await tick(); pick('Night blue');

// passages wear the ship; overdue takes services offline but never stops the passage
const hop = () => { const to = S.capitalLocation(G) === 'space' ? 'kharuun-orbit' : 'space'; assert.ok(S.relocateCapital(G, to)); G.zone = to; };
for (let i = 1; i <= 3; i++) { hop(); assert.equal(S.capitalServiceLeft(G, 'imperium'), 3 - i); }
assert.ok(S.capitalOverdue(G, 'imperium')); hop(); assert.equal(G.flags.capitalFleet.owned.imperium.wear, 4);
if (G.zone !== 'space') hop();
facility.clear(); assert.ok(facility.sync('space'));
assert.equal(facility.berth.pl.people.filter(p => p.crewId).length, 1, 'crew return to their posts');
toasts = []; calls = []; use('Use the workshop'); assert.deepEqual(calls, []); assert.match(toasts.at(-1), /overdue/);
const fee = S.capitalServiceFee(G, 'imperium'); assert.equal(fee, Math.ceil(CAPITAL_HULLS.imperium.upkeep * .5), 'engineer halves it');
const paid = G.credits; use("Open the ship's office"); pick('Service the ship');
assert.equal(G.credits, paid - fee); assert.equal(G.flags.capitalFleet.owned.imperium.wear, undefined);
use('Use the workshop'); assert.ok(calls.includes('capital_stores:equipment'));

// trouble blocks services; leaving the ship kills stale prompts
G.heat = 1; calls = []; use('Use the workshop'); assert.deepEqual(calls, []); G.heat = 0;

// Continue keeps everything and cleans junk
const save = { v: 2, story: 3, credits: G.credits, flags: clone(G.flags), cargo: G.cargo, owned: ['kestrel'], ship: 'kestrel', last: 'owned-capital-berth', lastZone: 'space' };
const loaded = upgrade(clone(stow(save)), VEH);
assert.deepEqual(loaded.flags.capitalCrew, G.flags.capitalCrew);
assert.deepEqual(loaded.flags.capitalStores, G.flags.capitalStores);
assert.equal(loaded.flags.capitalFleet.owned.imperium.paint, 'midnight');
const bad = upgrade(clone(stow({ ...save, flags: { capitalFleet: { owned: { imperium: { owned: true, wear: -3, paint: 'gold' } }, active: 'imperium' }, capitalCrew: { varn: 'eternity', ghost: 'imperium' }, capitalStores: { pathfinder: { coolant: 5 }, imperium: { quiet: 4, coolant: -1 } } } })), VEH);
assert.deepEqual(bad.flags.capitalFleet.owned.imperium, { owned: true });
assert.deepEqual(bad.flags.capitalCrew, { varn: '' });
assert.equal(bad.flags.capitalStores, undefined);

// Every hull has a functional protected regular watch; duty placement respects actual fit-out.
let count=0, patrollers=0, consoleCrew=0;const navigatorNames=new Set();
G.civHurt=()=>{throw new Error('Protected crew reported harm');};
// every hull can be repainted, older decks included, and every deck offers its office
for (const id of Object.keys(CAPITAL_HULLS)) {
  facility.clear(); G.flags = { capitalFleet: { owned: { [id]: { owned: true, paint: 'tideglass' } }, active: id } };
  assert.ok(facility.sync('space'), id);
  assert.ok(facility.berth.cap.paintable.reduce((n, [, hits]) => n + hits.length, 0) > 200, id + ' livery reaches the hull');
  const p = facility.berth.pl.spots.briefCapitalOffice;
  assert.ok(G.handles.some(h => h.label === "Open the ship's office"));
  assert.ok(facility.berth.pl.spots.briefCapitalHangar.distanceTo(p) > 8 && facility.berth.pl.spots.briefCapitalNav.distanceTo(p) > 6, id + ' office prompt is separate');
  const {pl}=facility.berth;
  navigatorNames.add(pl.people.find(q=>q.capitalDuty.role==='navigator').name);
  assert.ok(pl.people.length>=6, id+' has six core watchkeepers: '+pl.people.map(q=>q.capitalDuty?.role));
  for(const role of ['navigator','engineer','weapons','communications','security','deckchief'])assert.ok(pl.people.some(q=>q.capitalDuty.role===role),id+' has '+role);
  for(const person of pl.people){
    count++;if(person.capitalDuty.workstation)consoleCrew++;assert.ok(protectedCrew(person));
    assert.equal(solid(person.x,person.y+1,person.z,.45,.8).length,0,id+' crew clearance '+person.job);
    assert.ok(Object.entries(pl.spots).filter(([key])=>key.startsWith('briefCapital')).every(([,spot])=>Math.hypot(spot.x-person.x,spot.z-person.z)>3.2),id+' no blocked services');
    const hp=person.hp;person.talk=4;person.hit(999999,G.player);assert.equal(person.hp,hp);assert.equal(person.hurt,0);assert.equal(person.down,0);assert.equal(person.talk,4);
    person.crewTalk();assert.match(asked.sub,new RegExp(person.job));assert.ok(!asked.opts.some(o=>/hand over your credits|got any work|for your trouble/i.test(o.t)), 'crew cannot be extorted');
    if(person.capitalDuty.route){patrollers++;const before=[person.x,person.z];for(let t=0;t<60;t++)advanceCrewDuty(person,{x:person.x+100,z:person.z+100},.1);assert.notDeepEqual([person.x,person.z],before);assert.equal(solid(person.x,person.y+1,person.z,.45,.8).length,0,id+' patrol clearance');}
  }
  let smallest=Infinity;for(let step=0;step<120;step++){for(const person of pl.people)advanceCrewDuty(person,{x:1e9,z:1e9},.1);for(let a=0;a<pl.people.length;a++)for(let b=a+1;b<pl.people.length;b++)smallest=Math.min(smallest,Math.hypot(pl.people[a].x-pl.people[b].x,pl.people[a].z-pl.people[b].z));}
  assert.ok(smallest>=.65,id+' crew stations/routes maintain pedestrian clearance '+smallest);
  console.log(id,pl.people.map(q=>q.capitalDuty.role).join(', '));
}
facility.clear();
G.flags={capitalFleet:own('eternity'),capitalCrew:Object.fromEntries(Object.keys(S.CAPITAL_RECRUITS).map(id=>[id,'eternity']))};
assert.ok(facility.sync('space'));assert.deepEqual(facility.berth.pl.people.filter(p=>p.crewId).map(p=>p.crewId).sort(),Object.keys(S.CAPITAL_RECRUITS).sort(),'all twelve hired hands retain an accessible assigned post');
facility.clear();
assert.ok(patrollers>=15,`${patrollers} patrols`);
let harms=0;G.civHurt=()=>harms++;const civilian=addStation({id:'public-station',people:[]},{name:'Control',job:'civilian',x:0,y:0,z:0});assert.ok(!protectedCrew(civilian));civilian.hit(3,G.player);assert.equal(civilian.hp,27);assert.equal(harms,1,'ordinary non-crew civilian reaction remains active');
const boarder=spawnTroops('trooper','pirate',[V3(0,0,0)],{alert:true})[0],boarderHp=boarder.hull;assert.ok(!protectedCrew(boarder));boarder.hit(15,G.player);assert.equal(boarder.hull,boarderHp-15,'hostile boarding actor remains damageable');removeEnts([boarder]);
assert.ok(navigatorNames.size>=12,'different ships have distinct resident watch identities');
assert.ok(consoleCrew>=45,`${consoleCrew} console crew`);
console.log(`PASS ${count} protected crew across every hull; ${patrollers} patrol routes; ${consoleCrew} actual console assignments`);
console.log('PASS capital services: crew posts, orbit-bound hiring, warehouse, livery, upkeep, deck prompts and Continue');
