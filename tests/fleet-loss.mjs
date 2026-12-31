// What a fight may not lose, leave behind or hand to somebody else: dying in it, leaving it, losing the flagship
// and loading another save.
import assert from 'node:assert/strict';
import { rig, done, G, C, combat, caps } from './fleet-rig.mjs';
import { imp } from './node-dom.mjs';
const { registerPlanet } = await imp('universe.js'), { V3 } = await imp('core.js'); for (const [zone, orbit] of [['city', 'space'], ['habes', 'habes-orbit']]) registerPlanet({ zone, orbit, center: V3(9e5, 0, 9e5), entryRadius: 1 });
const W = await imp('fleet-war.js'); W.openFleetWars();
const wing = ['superiority', 'interceptor', 'bomber'].map((k, i) => ({ id: i + 1, k })), command = () => ({ hulls: { horizon: { wing: structuredClone(wing) } }, escorts: [{ id: 21, hull: 'aegis' }, { id: 22, hull: 'aegis' }], next: 22 });
const start = () => { const r = rig('horizon', { command: command() }), f = r.fleet; r.sim(4); assert.ok(f.begin('veyra-cordon').ok); f.action.at.copy(f.flag.at).x += 2600; f.setOrder('attack'); f.setOrder('attack', f.flag.ref); f.setWing('attack'); assert.ok(r.sim(60, () => f.action?.phase === 'fight' && f.wings.count > 1 && f.action.foes.some(v => v.hullShare < 1))); return r; };
// Shot down and put back on deck: everything small is swept from the orbit, and the fight goes on with its wounds.
{ const r = start(), f = r.fleet, hurt = f.action.foes.map(v => [v, v.hullShare]), clock = f.action.clock;
  f.sweep(); combat.clearZone(); r.sim(.5); assert.ok(f.battle.hot && f.action.phase === 'fight' && f.action.clock >= clock);
  for (const v of f.battle.vessels) if (v.alive) assert.ok(v.stations?.list().some(e => e.alive && G.ents.includes(e)), v.name + ' has her guns and can be hit');
  for (const [v, was] of hurt) if (v.alive) assert.ok(v.hullShare <= was + .01, 'no enemy is mended by it');
  r.sim(8); assert.ok(f.wings.count > 0, 'fighters go up again'); const ids = [...f.wings.up.values()].map(x => x.v.id + '/' + x.rec.id); assert.equal(new Set(ids).size, ids.length, 'nobody twice');
  assert.ok(r.sim(700, () => W.fleetWar(G, 'space').record.turn), 'and it can be finished'); done(r); }
// Leaving in the middle is a loss; it is written once.
{ const r = start(); G.flags.militaryOperations = null; G.zone = 'habes-orbit'; r.fleet.update(.05); assert.equal(W.fleetWar(G, 'space').record.turn, 1); assert.equal(r.gains.filter(g => g.kind === 'lost').length, 1); assert.equal(W.fleetWar(G, 'habes-orbit').record.turn, 0); done(r); }
// A lost flagship is broken in the ledger at once: no Continue brings her back whole.
{ const r = start(), f = r.fleet, core = f.battle.core(f.flag); f.flag.faces.fill(0); for (let i = 0; i < 400 && f.flag.alive; i++) { core.hit(1e5, null); r.step(); }
  assert.ok(!f.flag.alive); const kit = C.capitalCommand(G).hulls.horizon; assert.ok(kit.dmg.core <= .08 && kit.dmg['engine-1'] <= .25); assert.equal(C.capitalSupply(G).now, 0); r.sim(6); assert.equal(r.tows.length, 1); assert.ok(C.capitalCommand(G).hulls.horizon.dmg.core <= .08); done(r); }
// Another save is loaded over a running fight: not a scratch of it lands there.
{ const r = start(); r.sim(20); const other = { capitalFleet: { owned: { horizon: { owned: true } }, active: 'horizon' }, capitalCommand: command() }, clean = JSON.stringify(C.cleanCapitalCommand(other.capitalCommand, other.capitalFleet)); G.flags = other; r.step(); r.step(); assert.equal(JSON.stringify(C.capitalCommand(G)), clean); assert.ok(!other.militaryOperations); done(r); }
// Work at the yard neither doubles the pickets nor waits for the next voyage.
{ const r = rig('horizon', {}); const f = r.fleet; r.sim(2);
  // (the pickets themselves are registered by main.js; two musters of one hull must give one target)
  const a = f.battle.fort(caps.vigil), b = f.battle.fort(caps.vigil); assert.equal(a, b); assert.equal(f.battle.forts.filter(q => q.cap === caps.vigil).length, 1);
  r.helm.start(); r.input.y = 1; r.sim(30); const slow = Math.abs(r.helm.readout().speed); f.keep(); assert.ok(C.fitModule(G, 'horizon', 'engines', { id: 'cinder', zone: 'space' }).ok); f.reread(); r.sim(30); assert.ok(Math.abs(r.helm.readout().speed) > slow * 1.1, 'new drives push at once'); done(r); }
console.log('PASS fleet loss: death in a fight, leaving it, a lost flagship, another save, and work at the yard');
