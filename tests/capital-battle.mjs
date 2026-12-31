// Ship against ship: where systems stand on every hull, shields by side, what losing each system costs, guns with
// ranges and arcs, broadsides on command, damage that survives a save, and shells that are given back.
import assert from 'node:assert/strict';
import { G, V3, THREE, C, S, combat, createCapitalBattle, battleStations, WEAPONS, models } from './fleet-rig.mjs';
import { imp } from './node-dom.mjs';
const { CAPITAL_HULLS } = await imp('capital-catalog.js');
Object.assign(G, { zone: 'space', mode: 'foot', sheltered: true, story: 3, joined: false, places: [], vehicles: [], cargo: {}, credits: 0, flags: {}, time: 0, slow: 1, quality: 2, heat: 0, ents: [], cam: new THREE.PerspectiveCamera(), player: { alive: true, faction: 'player', pos: V3(0, 9e4, 0), vel: V3(), r: 1, hit() {} }, api: {} });
const events = [], battle = createCapitalBattle({ onEvent: (k, v) => events.push(k + ':' + v.name) });
const at = (x, z) => V3(x, 1800, z), add = (model, faction, pos, o = {}) => battle.add({ name: model + '-' + faction, model, paint: faction === 'player' ? 'own' : 'dominion', faction, pos, ...o });
const run = (sec, each = () => {}) => { for (let t = 0; t < sec; t += .05) { G.time += .05; battle.update(.05); combat.updateCombat(.05); each(); } };
const count = (v, kind) => v.parts.filter(p => p.kind === kind).length, wipe = () => { battle.clear(); combat.removeEnts([...G.ents]); };

// Every hull of all five tiers: a full set of systems, inside its own outline, growing with the class.
const tiers = {};
for (const id of Object.keys(CAPITAL_HULLS)) {
  const v = add(id, 'dominion', at(0, 0)), rank = C.rankOf(id), box = v.shape.box.clone().expandByScalar(40);
  assert.ok(v.parts.length <= 24 && count(v, 'core') === 1 && new Set(v.parts.map(p => p.id)).size === v.parts.length, id);
  for (const p of v.parts) assert.ok(box.containsPoint(V3(...p.pos)), `${id} ${p.id} stands on the hull`);
  assert.equal(count(v, 'hangar'), rank > 1 ? 1 : 0); tiers[rank] = { guns: count(v, 'turret') + count(v, 'battery'), hull: v.parts.find(p => p.kind === 'core').hull, max: Math.max(tiers[rank]?.max || 0, v.max), turn: v.turn, face: v.faceMax };
  battle.remove(v);
}
for (let r = 2; r <= 5; r++) assert.ok(tiers[r].guns > tiers[r - 1].guns && tiers[r].hull > tiers[r - 1].hull && tiers[r].face > tiers[r - 1].face && tiers[r].max < tiers[1].max && tiers[r].turn < tiers[r - 1].turn, 'tier ' + r + ' trades handling for weight');

// Shields stand on four sides and only the side that is hit gives way.
let a = add('horizon', 'player', at(0, 0)), b = add('horizon', 'dominion', at(0, -1500)); battle.setHot(true);
assert.equal(G.ents.filter(e => e.kind === 'sub').length, a.parts.length * 2);
const core = battle.core(b), full = core.hull, face = b.faceMax, shot = (v, e, n, dir) => e.hit(n, battle.of(a, 'turret')[0], dir);
shot(b, core, face * .5, V3(0, 0, -1)); assert.deepEqual(b.faces.map(Math.round), [face, face * .5, face, face], 'a shell flying north strikes the stern of a ship facing north'); assert.equal(core.hull, full);
shot(b, core, face, V3(0, 0, -1)); assert.equal(b.faces[1], 0); assert.ok(core.hull < full && events.includes('face:horizon-dominion'));
const was = core.hull; shot(b, core, 100, V3(-1, 0, 0)); assert.equal(core.hull, was, 'the starboard side still holds');

// Each system does a job, and losing it costs that job.
const lose = (v, ...kinds) => { for (const e of battle.of(v, ...kinds)) { v.faces.fill(0); e.hit(1e5, battle.of(a, 'turret')[0], V3(0, 0, -1)); } battle.update(.01); };
const eng = battle.of(b, 'engine'); assert.equal(eng.length, 2); b.faces.fill(0); eng[0].hit(1e5, null, V3(0, 0, -1)); battle.update(.01); assert.equal(b.power, .5);
lose(b, 'sensor'); assert.equal(b.eyes, 0); lose(b, 'hangar'); assert.equal(b.hangar, 0);
b.faces.fill(0); b.faceHit.fill(99); lose(b, 'shield'); const held = [...b.faces]; b.faceHit.fill(99); battle.update(1); assert.deepEqual(b.faces, held, 'no emitter, no recharge');
assert.equal(b.disabled, false); lose(b, 'engine', 'turret', 'battery'); assert.ok(b.disabled && b.alive && events.includes('disabled:horizon-dominion')); assert.equal(battle.foes(a).length, 0, 'nobody wastes shells on a dead ship');
const shares = battle.shares(b); assert.ok(shares['engine-1'] === 0 && shares.core > 0 && shares.core < 1 && Object.keys(shares).length <= 24);
// What was broken stays broken for the next battle.
battle.setHot(false); assert.equal(G.ents.filter(e => e.kind === 'sub').length, 0, 'at peace a hull costs no targets'); battle.setHot(true);
assert.ok(battle.core(b).hull < full && !battle.of(b, 'engine').some(e => e.alive) && b.disabled);
lose(b, 'core'); assert.ok(!b.alive && battle.shares(b).core === 0 && events.includes('destroyed:horizon-dominion')); run(6); assert.equal(battle.wrecks.length, 1); assert.ok(!battle.vessels.includes(b)); wipe();

// Guns: a broadside bears abeam and not ahead, waits for the word at the wheel, and cannot reach forever.
a = add('ark', 'player', at(0, 0)); b = add('ark', 'dominion', at(0, -1700)); battle.setHot(true); a.manned = true; a.target = b; b.hold = true; run(.1);
let side = battle.broadside(a); assert.ok(side.range && side.bearing === 0, 'nothing bears dead ahead'); a.heading = Math.PI / 2; run(6); side = battle.broadside(a); assert.equal(side.bearing, 2); assert.equal(side.ready, 1);
const loaded = battle.of(a, 'battery').map(e => e.cd <= 0); a.volley = 1; run(1); assert.ok(loaded.some(Boolean) && battle.broadside(a).ready < 1, 'fires on the order'); b.at.z = -6000; run(.1); assert.equal(battle.broadside(a).range, false); wipe();
assert.ok(WEAPONS.flak.small && WEAPONS.battery.big && WEAPONS.flak.range < WEAPONS.turret.range && WEAPONS.turret.range < WEAPONS.battery.range);

// A live manual battery has to obey a new priority on its next volley, even
// if the previous subsystem and the marked ship are both still operational.
a = add('sentinel', 'player', at(0, 0));
b = add('horizon', 'dominion', at(300, -1100));
battle.setHot(true);
a.manned = true;
a.target = b;
b.hold = true;
run(2);
a.focus = 'shields';
a.primaryVolley = .65;
run(.15);
assert.equal(a.aim?.type, 'shield');
const emitter = a.aim;
run(2);
assert.ok(emitter.alive);
a.focus = 'core';
a.primaryVolley = .65;
run(.15);
assert.equal(a.aim?.id, battle.core(b).id, 'manual gunners follow the changed targeting priority');
assert.ok(battle.of(a, 'turret').some(mount => mount.cd > 0), 'mounts fired after switching priority');
wipe();

// Modules reach the ship that carries them.
const plain = add('horizon', 'player', at(0, 0)), fitted = add('horizon', 'player', at(3000, 0), { mods: ['shields', 'engines', 'sensors', 'batteries'] });
assert.ok(fitted.faceMax > plain.faceMax && fitted.max > plain.max && fitted.turn > plain.turn && fitted.profile.reach > plain.profile.reach && fitted.profile.heavy > plain.profile.heavy); wipe();
// A bolt or a craft meets the hull and not a sphere round it.
a = add('eternity', 'dominion', at(0, 0)); battle.setHot(true); battle.update(.01); const c = battle.core(a);
assert.ok(c.hits(V3(2000, 1800, 0), V3(-1, 0, 0), 2100, 1) > 1700 && c.hits(V3(2000, 2600, 0), V3(-1, 0, 0), 2100, 1) < 0);
const p = a.at.clone().add(V3(0, a.shape.half.y - 1, 0)); assert.ok(battle.pushOut(p, 6)); assert.ok(p.y >= a.at.y + a.shape.half.y); wipe();
assert.equal(models.fleetModelsHeld(), 0, 'every shell is handed back');
console.log('PASS capital battle: fifteen hulls, sided shields, systems with consequences, arcs and ranges, broadsides on command, disabling, sinking and saved damage');

{
  const { bolts, clearBolts } = await imp('fx.js');
  const { PRIMARY_COMMAND, ORDNANCE } = await imp('flagship-ordnance.js');
  a = add('horizon', 'player', at(0, 0));
  b = add('horizon', 'dominion', at(0, -920));
  battle.setHot(true);
  a.manned = true;
  a.target = b;
  b.hold = true;
  run(3);
  const before = [...b.faces];
  a.primaryVolley = 1;
  run(.05);
  const primary = bolts.find(shot => shot.on && shot.core && shot.own.vessel === a);
  assert.equal(primary.dmg, WEAPONS.turret.dmg * PRIMARY_COMMAND.damage);
  assert.equal(primary.w, WEAPONS.turret.w * PRIMARY_COMMAND.scale);
  assert.equal(primary.len, WEAPONS.turret.len * PRIMARY_COMMAND.scale);
  assert.equal(primary.own.type, 'turret');
  run(2);
  assert.ok(b.faces.some((hp, i) => hp < before[i]), 'primary crosses the gap and hits a shield');

  let target = battle.core(b);
  const ionBefore = b.faces.reduce((n, hp) => n + hp, 0);
  assert.equal(battle.secondary(a, 'ion', target, true).why, '');
  assert.match(battle.secondary(a, 'ion', target, true).why, /Cycling/);
  run(.7);
  const ionLoss = ionBefore - b.faces.reduce((n, hp) => n + hp, 0);
  assert.ok(ionLoss >= ORDNANCE.ion.damage * 2.5);
  // An intact shield absorbs ion damage before an exposed hardware disruption.
  const shieldedGun = battle.of(b, 'turret')[0]; b.faces.fill(b.faceMax);
  shieldedGun.cd = 0; const shieldedHull = shieldedGun.hull;
  shieldedGun.hit(1, battle.of(a, 'turret')[0], V3(0, 0, -1), 'ion');
  assert.equal(shieldedGun.cd, 0);
  assert.equal(shieldedGun.hull, shieldedHull);
  b.faces.fill(0);
  const targetGun = battle.of(b, 'turret').find(e => e.alive);
  targetGun.cd = 0;
  const gunBefore = targetGun.hull;
  targetGun.hit(ORDNANCE.ion.damage, battle.of(a, 'turret')[0], V3(0, 0, -1), 'ion');
  assert.ok(targetGun.cd >= 2.4 && gunBefore - targetGun.hull < ORDNANCE.ion.damage * .4);

  assert.equal(battle.secondary(a, 'missile', target, true).why, '');
  const missile = bolts.find(shot => shot.on && shot.ordnance === 'missile');
  assert.equal(missile.home, target);
  assert.ok(missile.turn > 0 && missile.turn < 1);
  const hullBefore = target.hull;
  run(3);
  assert.ok(target.hull < hullBefore, 'guided ordnance uses the vessel hitbox');

  const sentinel = add('sentinel', 'player', at(3000, 0));
  assert.equal(battle.secondary(sentinel, 'torpedo', target, true).why, 'No compatible mount');
  a.heading = Math.PI / 2;
  run(.15);
  assert.equal(battle.secondary(a, 'torpedo', target, true).why, '');
  const heavy = bolts.find(shot => shot.on && shot.ordnance === 'torpedo');
  assert.equal(heavy.own.type, 'battery');
  assert.ok(heavy.turn < missile.turn && heavy.dmg > missile.dmg);
  const targetHealth = b.stations.list().reduce((n, station) => n + station.hull, 0);
  run(4);
  assert.ok(b.stations.list().reduce((n, station) => n + station.hull, 0) < targetHealth, 'torpedo hits exposed systems or hull on its physical path');
  clearBolts();
  wipe();
  console.log('PASS mounted emerald volley, ion absorption and subsystem disruption, guided missiles, anti-capital torpedo and cooldown');
}

// Manual aimed primary must not silently snap to a different contact when the selected target is out of range.
{
  const { bolts, clearBolts } = await imp('fx.js');
  a = add('horizon', 'player', at(0, 0));
  b = add('horizon', 'dominion', at(0, -8000));
  const unrelated = add('horizon', 'dominion', at(1000, -80));
  b.hold = unrelated.hold = true;
  battle.setHot(true);
  a.manned = true; a.target = b;
  run(3); clearBolts();
  for (const gun of battle.of(a, 'turret')) gun.cd = 0;
  a.primaryVolley = .65;
  run(.05);
  const fired = bolts.filter(shot => shot.on && shot.core && shot.own.vessel === a);
  assert.ok(fired.length, 'valid forward mounts still fire: '+JSON.stringify({alive:a.alive,manned:a.manned,hot:battle.hot,turrets:battle.of(a,'turret').map(e=>({cd:e.cd,out:e.out.toArray(),alive:e.alive})),q:a.q.toArray()}));
  assert.ok(fired.every(shot => shot.v.clone().normalize().dot(V3(0, 0, -1)) > .95), 'all manual shots follow the forward bore rather than the unrelated lateral hull');
  clearBolts(); wipe();
  console.log('PASS manual target isolation: an out-of-range selection cannot snap firing toward a different hull');
}

// A real existing hull outline exercises the finite sixth-class system policy. This is not
// evidence of a registered Tier VI hull: its future distinct factory must pass these same checks.
{
  const { FACE_SHIELD }=await imp('capital-battle.js');
  const probe=add('dominion','player',at(0,0));
  const rows=battleStations(6,probe.shape), prior=battleStations(5,probe.shape);
  assert.ok(rows.length<=24,'unchanged persisted damage record limit');
  assert.equal(new Set(rows.map(p=>p.id)).size,rows.length);
  assert.ok(rows.every(p=>Number.isFinite(p.hull)&&p.hull>0&&p.pos.every(Number.isFinite)&&probe.shape.box.clone().expandByScalar(40).containsPoint(V3(...p.pos))));
  assert.ok(rows.find(p=>p.kind==='core').hull>prior.find(p=>p.kind==='core').hull);
  assert.ok(FACE_SHIELD[5]>FACE_SHIELD[4]);
  wipe(); assert.equal(models.fleetModelsHeld(),0);
}
console.log('PASS dormant sixth-class finite subsystem policy within existing 24-station save limit');
