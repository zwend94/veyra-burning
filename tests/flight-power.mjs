// Power and shield allocation, flare rules and gun lead: plain figures, no browser.
import assert from 'node:assert/strict';
import { balanced, cleanPower, feed, ratings, faceScale, nextFace, PIPS, MOST, SYSTEMS } from '../js/flight-power.js';
import { leadTime } from '../js/targeting.js';

// an even split changes nothing, so existing handling and balance stay as they were
assert.deepEqual(ratings(balanced()), { speed: 1, accel: 1, charge: 1, cool: 1, regen: 1 });
let p = balanced();
for (let i = 0; i < 6; i++) { p = feed(p, 'wpn'); assert.equal(p.eng + p.wpn + p.shd, PIPS); assert.ok(SYSTEMS.every(k => p[k] >= 0 && p[k] <= MOST)); }
assert.deepEqual([p.eng, p.wpn, p.shd], [1, 4, 1]);
const guns = ratings(p); assert.ok(guns.cool > 1 && guns.speed < 1 && guns.accel < 1 && guns.regen < 1);
const engines = ratings(feed(feed(balanced(), 'eng'), 'eng')); assert.ok(engines.speed > 1 && engines.accel > 1 && engines.cool < 1 && engines.regen < 1);
const shields = ratings(feed(feed(balanced(), 'shd'), 'shd')); assert.ok(shields.regen > 1 && shields.cool < 1);

assert.deepEqual(cleanPower(null), balanced());
assert.deepEqual(cleanPower({ eng: 4, wpn: 4, shd: 4, face: 'up' }), balanced());
assert.deepEqual(cleanPower({ eng: 4, wpn: 2, shd: 0, face: 'aft' }), { eng: 4, wpn: 2, shd: 0, face: 'aft' });

assert.equal(nextFace(nextFace(nextFace('even'))), 'even');
assert.equal(faceScale('even', true), 1);
assert.equal(faceScale('fore', null), 1);
assert.ok(faceScale('fore', true) < 1 && faceScale('fore', false) > 1 && faceScale('aft', false) < 1 && faceScale('aft', true) > 1);

// the bolt and the target are at the same place when the lead time is up, for any gun speed
for (const speed of [760, 1000, 2200]) {
  const rel = { x: 300, y: -40, z: -900 }, vel = { x: 120, y: 10, z: 30 }, t = leadTime(rel, vel, speed);
  assert.ok(Math.abs(Math.hypot(rel.x + vel.x * t, rel.y + vel.y * t, rel.z + vel.z * t) - speed * t) < 1e-6);
}
assert.equal(leadTime({ x: 0, y: 0, z: -500 }, { x: 0, y: 0, z: 0 }, 1000), .5);
assert.ok(Number.isFinite(leadTime({ x: 0, y: 0, z: -500 }, { x: 0, y: 0, z: -2000 }, 1000)));
// The optional Format-2 table is canonicalized by the existing saved-table
// registry: valid settings survive, malformed values never affect the craft,
// older saves remain without the flag, and the input save is not mutated.
const {imp}=await import('./node-dom.mjs'),{stow,upgrade}=await imp('saves.js');
const round=flags=>upgrade(JSON.parse(JSON.stringify(stow({v:2,story:1,step:0,last:'halden',lastZone:'city',ship:'kestrel',credits:123,flags}))),{kestrel:1});
const allocation={eng:4,wpn:2,shd:0,face:'aft'},valid=round({flightPower:allocation,kept:{value:1}});
assert.deepEqual(valid.flags.flightPower,allocation);assert.deepEqual(valid.flags.kept,{value:1});assert.equal(valid.credits,123);
const malformed={eng:4,wpn:4,shd:4,face:'bad'},before=JSON.stringify(malformed);
assert.deepEqual(round({flightPower:malformed}).flags.flightPower,balanced());assert.equal(JSON.stringify(malformed),before);
assert.equal(round({flightPower:[]}).flags.flightPower,undefined);assert.equal(round({}).flags.flightPower,undefined);
console.log('flight power and optional Format-2 normalization ok');
