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
{ // a rejected deferred request cannot recover/reload a newer world or save
  let failed = 0, ran = 0;
  const run = () => ran++, recover = () => failed++;
  const navigation = zones.whenReady('reef', run, { failed: recover }), rejectNavigation = waiting.reef.no;
  zones.enter('dune'); zones.enter('city'); took();
  rejectNavigation(new Error('stale after navigation'));
  assert.equal(await navigation, false); assert.equal(state.zone, 'city');
  assert.equal(failed, 0, 'a stale rejection after a zone turn must not recover a newer world');
  assert.deepEqual(errors.splice(0), [], 'a stale rejection must not report a current-world load error');
  assert.deepEqual(took(), []);

  let flags = {}, captured = flags;
  const replacement = zones.whenReady('reef', run, { valid: () => flags === captured, failed: recover });
  flags = {};
  waiting.reef.no(new Error('stale after save replacement'));
  assert.equal(await replacement, false); assert.equal(state.zone, 'city');
  assert.equal(failed, 0, 'stale save rejection must not invoke the old recovery callback');
  assert.deepEqual(errors.splice(0), []); assert.deepEqual(took(), []);

  assert.equal(zones.whenReady('city', run, { valid: () => false, failed: recover }), false);
  assert.equal(ran, 0, 'invalid immediate requests must not execute either');
  assert.equal(failed, 0); assert.deepEqual(took(), []); assert.deepEqual(errors.splice(0), []);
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
{ // a world that fails to unload still lets the player leave it
  log.length = errors.length = 0; const { unload } = worlds.reef;
  worlds.reef.unload = () => { log.push('unload reef'); throw new Error('stuck'); };
  zones.enter('city'); worlds.reef.unload = unload;
  assert.equal(state.zone, 'city'); assert.deepEqual(errors.splice(0), [['reef', 'stuck', true]]);
  assert.deepEqual(took(), ['depart reef', 'unload reef', 'mount city', 'load city', 'refresh city', 'settled city true']);
}
{ // work that fails after the wait, or with no wait, reaches the caller's recovery
  const seen = [], failed = e => seen.push(e.message), run = () => { throw new Error('start'); };
  assert.equal(zones.whenReady('reef', run, { failed }), false);
  ready.delete('reef'); const later = zones.whenReady('reef', run, { failed }); waiting.reef.ok(); assert.equal(await later, false);
  assert.deepEqual(seen, ['start', 'start']); assert.deepEqual(errors.splice(0), [['reef', 'start', false], ['reef', 'start', false]]);
  assert.throws(() => zones.whenReady('reef', run), /start/); assert.equal(state.zone, 'city'); errors.length = 0;
}
{ // a stalled download does not hold a crossing for ever
  ready.delete('reef'); assert.equal(await zones.prepare('reef', { limit: 5 }), false);
  assert.match(errors.splice(0)[0][1], /too long/); assert.equal(zones.blocked('reef'), true);
  waiting.reef.ok(); assert.equal(await zones.prepare('reef', { limit: 5 }), true, 'the late code is used next time');
}
console.log('zone session: order, stale requests, retry, cooldown and rollback ok');
