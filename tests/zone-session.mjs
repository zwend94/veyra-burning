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
{ // Partially mounted destination resources must depart exactly once on rollback.
  for (const failAt of ['mount', 'load', 'refresh', 'settled']) {
    const state = { zone: 'origin' }, hooksLive = new Set(['origin']), runtimeLive = new Set(['origin']), events = [], reported = [];
    const original = new Error('destination ' + failAt), hookCleanup = new Error('hook cleanup'), runtimeCleanup = new Error('runtime cleanup');
    let broken = true;
    const fault = (z, at) => { if (z === 'destination' && broken && at === failAt) throw original; };
    const acquire = (set, z) => { assert.ok(!set.has(z), 'acquire once'); set.add(z); };
    const release = (set, z) => { assert.ok(set.delete(z), 'release once'); };
    const make = z => ({
      load() { events.push('load ' + z); acquire(runtimeLive, z); fault(z, 'load'); },
      refresh() { events.push('refresh ' + z); fault(z, 'refresh'); },
      unload() {
        events.push('unload ' + z);
        // A mount failure never entered the runtime; unloading an unmounted
        // runtime is intentionally safe.
        if (runtimeLive.has(z)) release(runtimeLive, z);
        if (broken && z === 'destination' && failAt === 'settled') throw runtimeCleanup;
      },
    });
    const world = { origin: make('origin'), destination: make('destination') };
    const zones = createZoneSession({ state, describe: z => world[z], prepare: () => null,
      onError: (z, error, quiet) => reported.push([z, error, quiet]),
      hooks: {
        depart(z) {
          assert.equal(state.zone, z, 'depart runs while its zone owns active state');
          events.push('depart ' + z); release(hooksLive, z);
          if (broken && z === 'destination' && failAt === 'settled') throw hookCleanup;
        },
        mount(z) { events.push('mount ' + z); acquire(hooksLive, z); fault(z, 'mount'); },
        settled(z) { events.push('settled ' + z); fault(z, 'settled'); },
      } });
    assert.throws(() => zones.enter('destination'), e => e === original);
    assert.equal(state.zone, 'origin');
    assert.deepEqual([...hooksLive], ['origin'], failAt + ': only recovered origin hook resources remain');
    assert.deepEqual([...runtimeLive], ['origin'], failAt + ': only recovered origin runtime remains');
    assert.equal(events.filter(e => e === 'depart destination').length, 1);
    assert.equal(events.filter(e => e === 'unload destination').length, 1);
    assert.ok(events.indexOf('depart destination') < events.indexOf('unload destination'));
    assert.ok(events.indexOf('unload destination') < events.indexOf('mount origin'));
    assert.deepEqual(reported, failAt === 'settled' ? [['destination', hookCleanup, true], ['destination', runtimeCleanup, true]] : []);
    broken = false; zones.enter('destination');
    assert.equal(state.zone, 'destination');
    assert.deepEqual([...hooksLive], ['destination']);
    assert.deepEqual([...runtimeLive], ['destination']);
    zones.enter('origin'); assert.deepEqual([...hooksLive], ['origin']); assert.deepEqual([...runtimeLive], ['origin']);
  }
}
{ // a destination that cannot load returns the player to the world they left
  broken = 'reef';
  assert.throws(() => zones.enter('reef'), /reef failed/);
  assert.equal(state.zone, 'city');
  assert.deepEqual(took(), ['depart city', 'unload city', 'mount reef', 'load reef', 'depart reef', 'unload reef', 'mount city', 'load city', 'refresh city', 'settled city true']);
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
