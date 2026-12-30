// Zone routing: preparation before departure, stale requests, rollback, cooldown.
import assert from 'node:assert/strict';
import { createZoneSession } from '../js/zone-session.js';

const log = [], errors = [], state = { zone: 'city' };
let clock = 0, broken = null;
const world = id => ({ load() { log.push('load ' + id); if (broken === id) throw new Error(id + ' failed'); }, unload() { log.push('unload ' + id); }, refresh() { log.push('refresh ' + id); } });
const worlds = { city: world('city'), dune: world('dune'), reef: world('reef') };
const waiting = {}, ready = new Set(['city']);
const prepare = z => ready.has(z) ? null : new Promise((ok, no) => { waiting[z] = { ok: () => { ready.add(z); ok(); }, no }; });
const zones = createZoneSession({ state, describe: z => worlds[z], prepare, clock: () => clock, onError: (z, e, quiet) => errors.push([z, e.message, !!quiet]), hooks: {
  depart: z => log.push('depart ' + z), mount: z => log.push('mount ' + z), settled: (z, changed) => log.push(`settled ${z} ${changed}`) } });
const took = () => log.splice(0);

{ // nothing is torn down while code is on its way
  const going = zones.request('dune');
  assert.deepEqual(took(), []); assert.equal(state.zone, 'city');
  waiting.dune.ok(); await going;
  assert.equal(state.zone, 'dune');
  assert.deepEqual(took(), ['depart city', 'unload city', 'mount dune', 'load dune', 'refresh dune', 'settled dune true']);
  zones.enter('dune');
  assert.deepEqual(took(), ['mount dune', 'refresh dune', 'settled dune false'], 're-entering refreshes without reloading');
  assert.equal(zones.request('city'), undefined, 'a prepared zone is entered at once'); assert.equal(state.zone, 'city'); took();
}
{ // the player went elsewhere, came back, or the save changed: the old request is void
  const stale = zones.request('reef'), { ok } = waiting.reef;
  zones.enter('dune'); zones.enter('city'); took();
  ready.delete('reef'); ok(); assert.equal(await stale, false); assert.equal(state.zone, 'city'); assert.deepEqual(took(), []);
  ready.delete('reef');
  const replaced = zones.request('reef', { valid: () => false }); waiting.reef.ok();
  assert.equal(await replaced, false); assert.deepEqual(took(), []); ready.delete('reef');
}
{ // a failed import reports, leaves the world alone and can be retried
  let failed = 0;
  const lost = zones.whenReady('reef', () => assert.fail('must not run'), { failed: () => failed++ });
  waiting.reef.no(new Error('offline')); assert.equal(await lost, false);
  assert.equal(failed, 1); assert.deepEqual(errors.splice(0), [['reef', 'offline', false]]); assert.equal(state.zone, 'city');
  const held = zones.prepare('reef'); waiting.reef.no(new Error('offline')); assert.equal(await held, false);
  assert.equal(zones.blocked('reef'), true); clock = 8000; assert.equal(zones.blocked('reef'), false); errors.length = 0;
  const again = zones.prepare('reef'); waiting.reef.ok(); assert.equal(await again, true); assert.equal(await zones.prepare('reef'), true);
}
{ // a destination that cannot load returns the player to the world they left
  broken = 'reef';
  assert.throws(() => zones.enter('reef'), /reef failed/);
  assert.equal(state.zone, 'city');
  assert.deepEqual(took(), ['depart city', 'unload city', 'mount reef', 'load reef', 'unload reef', 'mount city', 'load city', 'refresh city', 'settled city true']);
  broken = null; zones.enter('reef'); assert.equal(state.zone, 'reef');
}
console.log('zone session: order, stale requests, retry, cooldown and rollback ok');
