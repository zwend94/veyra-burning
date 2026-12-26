// Orbital station data and access without a renderer. The real station model
// contributes dock geometry; the registry supplies orbit identity and policy.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next) {
  return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : next(s,c);
}`));
const { V3 } = await import('../js/core.js');
const { buildCapital } = await import('../js/capitals.js');
const { registerOrbit } = await import('../js/universe.js');
const { makeDockPlace, chartFacility, findOrbitalCapital, findOrbitalLandmark, dockDecision,
  facilityAccess, orbitPresentation } = await import('../js/orbit-facilities.js');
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
