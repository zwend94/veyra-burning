// Orbital station data and access without a renderer. The real station model
// contributes dock geometry; the registry supplies orbit identity and policy.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const { V3, THREE } = await import('../js/core.js');
const { buildCapital } = await import('../js/capitals.js');
const { registerOrbit } = await import('../js/universe.js');
const { makeDockPlace, chartFacility, findOrbitalCapital, findOrbitalLandmark, dockDecision,
  facilityAccess, orbitPresentation, orbitalFootDeck } = await import('../js/orbit-facilities.js');
const model = buildCapital('station');
const cap = { name: 'Fixture station', pos: V3(500, 200, -800), dock: model.dock,
  boxes: model.boxes, faction: 'traders', alive: true, r: model.r || model.length / 2 };
const secondCap = { ...cap, name: 'Second station', pos: V3(-800, 40, 250) };
const data = { blurb: 'Fixture', access: { faction: 'traders', minRank: 2, minStanding: 15, minStory: 2 } };
registerOrbit({ zone: 'first-orbit', capitals: () => ({ station: cap }), landmarks: () => ({ belt: { name:'First belt' } }) });
registerOrbit({ zone: 'second-orbit', capitals: () => ({ station: secondCap }), landmarks: () => ({ belt: { name:'Second belt' } }) });
const dock = makeDockPlace('first-orbit', 'station', cap, data);
const otherDock = makeDockPlace('second-orbit', 'station', secondCap, { blurb: 'Open port' });
assert.deepEqual(dock.mouth.toArray(), [cap.pos.x + cap.dock.mouth[0], cap.pos.y + cap.dock.floorY + 12, cap.pos.z + cap.dock.mouth[2]]);
assert.ok(dock.pads.every(p => p.y === dock.y));
assert.equal(dock.nodes.length, cap.dock.nodes.length);
assert.equal(dock.zone, 'first-orbit');
assert.equal(otherDock.zone, 'second-orbit');
assert.notDeepEqual(dock.mouth.toArray(), otherDock.mouth.toArray());
assert.equal(makeDockPlace('first-orbit', 'none', { alive: true }, {}), null);
const chart = chartFacility('station', cap, data, { approachDistance: 950 });
assert.deepEqual(chart.arrival.toArray(), [
  cap.pos.x + cap.dock.mouth[0], cap.pos.y + cap.dock.mouth[1] + 40, cap.pos.z + cap.dock.mouth[2] + 950,
]);
assert.equal(chart.skipRadius, cap.r);
assert.equal(chartFacility('station', { ...cap, alive: false }, data), null);
assert.equal(chart.liveArrival, undefined, 'public station keeps its static chart arrival');
const owned = { ...cap, ownedHull: 'sentinel', pos: V3(50, 20, -80), at: V3(250, 70, -190),
  group: { quaternion: new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI / 2) } };
const berth = makeDockPlace('first-orbit', 'owned-capital-berth', owned, {});
const liveState = { zone: berth.zone, places: [berth], armada: { flag: { ref:'sentinel', vel: V3() } } };
const ownedChart = chartFacility(berth.id, owned, {}, { state:liveState });
assert.deepEqual(ownedChart.liveArrival().arrival.toArray(), ownedChart.arrival.toArray(), 'stationary private hull keeps its rotated approach');
const originalArrival = ownedChart.arrival.clone(), originalMouth = berth.mouth.clone();
owned.at.add(V3(40, 15, -80));
assert.ok(ownedChart.liveArrival().arrival.distanceTo(originalArrival.clone().add(V3(40, 15, -80))) < 1e-6, 'same mounted hull resolves live movement');
liveState.armada.flag.vel.set(150,0,0);
const moving = ownedChart.liveArrival(), regular = chartFacility(berth.id, owned, {}, { state:liveState }).arrival;
assert.ok(Math.abs(moving.arrival.distanceTo(regular)-220) < 1e-6, 'moving berth reserves bounded exit space');
assert.deepEqual(berth.mouth.toArray(),originalMouth.toArray(),'immutable deck/collision mouth is never moved');
liveState.zone='second-orbit'; assert.equal(ownedChart.liveArrival(),null,'cannot redirect a Skip across zones');
liveState.zone=berth.zone; owned.dying=1; assert.equal(ownedChart.liveArrival(),null,'destroying hull cannot receive a Skip');
owned.dying=0; owned.alive=false; assert.equal(ownedChart.liveArrival(),null,'dead hull cannot receive a Skip');
owned.alive=true; liveState.places=[{...berth,cap:{...owned}}]; assert.equal(ownedChart.liveArrival(),null,'replacement reusing berth id cannot receive old Skip');
liveState.places=[berth]; assert.ok(ownedChart.liveArrival(),'bound intact berth is valid');
console.log('ok    moving private chart approach, motion reserve and exact mounted identity');
assert.equal(findOrbitalCapital('station', 'first-orbit').asset, cap);
assert.equal(findOrbitalCapital('station', 'second-orbit').asset, secondCap);
assert.equal(findOrbitalCapital('station', 'outside'), null, 'ambiguous cross-orbit ID does not leak a station');
assert.equal(findOrbitalLandmark('belt','second-orbit').asset.name, 'Second belt');
assert.equal(findOrbitalLandmark('constructor','first-orbit'), null);
const state = { story: 3, flags: { gensDead: true, fac: { in: { traders: 1 } } }, rpg: { standing: { traders: 20 } } };
assert.equal(dockDecision(dock, state).ok, false, 'rank gate applies on this world even with Veyra story flag');
state.flags.fac.in.traders = 2;
state.rpg.standing.traders = 14;
assert.equal(dockDecision(dock,state).ok, false);
state.rpg.standing.traders = 15; assert.equal(dockDecision(dock,state).ok,true);
state.story = 1; assert.equal(dockDecision(dock,state).ok,false);
assert.equal(dockDecision(otherDock, { story: 0, flags: {}, rpg: {} }).ok,true, 'public port is open to independent pilots');
assert.equal(facilityAccess({ minRank: 2 }, state).ok,false);
secondCap.dying = true; assert.equal(dockDecision(otherDock,state).ok,false);
assert.deepEqual(orbitPresentation('second-orbit', false), { orbital:true, radarRange:3000, structureRange:3000, verticalRange:600 });
assert.equal(orbitPresentation('surface', false).radarRange, 900);
assert.equal(orbitPresentation('first-orbit', true).radarRange, 55);
console.log('ok    dock model transforms, scoped asset IDs, orbit radar profile and faction/independent access');
// Actual lower Meridian deck is independent of the high saved Zenith berth.
const meridianModel=buildCapital('dreadnought');
const meridian=makeDockPlace('space','meridian',{name:'Iron Meridian',pos:V3(3200,800,-4000),dock:meridianModel.dock,alive:true},{});
const zenith=makeDockPlace('space','zenith',{name:'Zenith Exchange',pos:V3(-450,1000,2000),dock:model.dock,alive:true},{});
assert.equal(meridian.y,670);assert.ok(meridian.y<zenith.y-45,'old threshold falsely catches legal Meridian feet');
assert.equal(orbitalFootDeck('space',meridian,zenith),meridian);
assert.equal(orbitalFootDeck('space',null,meridian).y-45,625,'real falling threshold tracks local dock, not recovery destination');
assert.equal(orbitalFootDeck('space',zenith,meridian),zenith,'later local facility supersedes the former deck');
assert.equal(orbitalFootDeck('other',null,meridian),null,'no stale deck across orbits');
meridian.cap.alive=false;assert.equal(orbitalFootDeck('space',meridian,meridian),null,'destroyed dock is not a valid fall anchor');
console.log('ok    actual lower orbital deck recovery threshold, true falls and cross-orbit isolation');


// The five registered orbits use two stations, seven tenders, two lighters,
// two frigates, three relays and one each of the remaining large classes.
// Retain all simultaneously, as the real boot path does, and count unique
// backing buffers instead of counting independent BufferAttribute wrappers.
const fleets = [model, ...['carrier','dreadnought','frigate','frigate','relay','relay','relay','wreck',
  'tender','lighter','tender','station','tender','tender','tender','tender','tender','lighter'].map(buildCapital)];
const hulls = m => [m.fore,m.aft,m.spin].filter(Boolean).flatMap(g => {
  const found = []; g.traverse(o => { if(o.geometry) found.push(o.geometry); }); return found;
});
const unique = new Set(), colors = new Set();
let logical = 0, retained = 0;
for(const m of fleets)for(const g of hulls(m))for(const [name,a] of Object.entries(g.attributes)){
  logical += a.array.byteLength;
  if(!unique.has(a.array.buffer)){unique.add(a.array.buffer);retained+=a.array.buffer.byteLength;}
  if(name==='color'){assert.ok(!colors.has(a.array),'each hull retains its own tint');colors.add(a.array);}
}
assert.ok(logical-retained >= 20*1048576, 'five orbits must eliminate >=20 MiB of exactly repeated hull data');
const other = fleets[12]; // second full station in the boot-order fixture
assert.deepEqual(model.boxes,other.boxes); assert.deepEqual(model.dock,other.dock);
assert.notEqual(model.boxes,other.boxes); assert.notEqual(model.dock,other.dock);
const a=hulls(model),b=hulls(other);
assert.equal(a.length,b.length);
for(let i=0;i<a.length;i++){
  assert.notEqual(a[i],b[i]);
  for(const name of ['position','normal']){
    assert.notEqual(a[i].getAttribute(name),b[i].getAttribute(name),'independent GPU attribute lifetime');
    assert.equal(a[i].getAttribute(name).array,b[i].getAttribute(name).array,'exact immutable CPU array reuse');
  }
  let da=0,db=0;a[i].addEventListener('dispose',()=>da++);b[i].addEventListener('dispose',()=>db++);
  a[i].dispose();assert.equal(da,1);assert.equal(db,0);
  b[i].computeBoundingSphere();assert.ok(Number.isFinite(b[i].boundingSphere.radius));
}
model.fore.position.x=33;assert.equal(other.fore.position.x,0,'one station transform must not affect another');
console.log('ok    exact capital geometry reuse; '+(logical/1048576).toFixed(2)+' → '+(retained/1048576).toFixed(2)+' MiB; independent tint, docking, transforms and GPU disposal');
