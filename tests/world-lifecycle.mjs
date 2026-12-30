// Mount scopes and runtime slots: the lifetime contracts every streamed layer uses.
import assert from 'node:assert/strict';
import { createMountScope, createRuntimeSlot } from '../js/world-lifecycle.js';

{ // newest first, once, and a failing release does not strand the rest
  const log = [], errors = [], scope = createMountScope('order', { onError: e => errors.push(e.message) });
  scope.own(() => log.push('function'));
  scope.own({ dispose: () => log.push('dispose') });
  scope.own(() => { throw new Error('broken'); });
  scope.own({ remove: () => log.push('remove') });
  assert.equal(scope.own({ id: 7 }, r => log.push(r.id)).id, 7);
  assert.throws(() => scope.own({}), /can release/);
  assert.equal(scope.size, 5); assert.equal(scope.signal.aborted, false);
  scope.dispose(); scope.dispose();
  assert.deepEqual(log, [7, 'remove', 'dispose', 'function']);
  assert.deepEqual(errors, ['broken']);
  assert.equal(scope.open, false); assert.equal(scope.signal.aborted, true); assert.equal(scope.size, 0);
  scope.own(() => log.push('late'));
  assert.equal(log.at(-1), 'late'); assert.equal(scope.size, 0);
}
{ // children end with their parent, or on their own
  const log = [], parent = createMountScope('parent');
  parent.own(() => log.push('parent'));
  const a = parent.child('a'), b = parent.child('b');
  a.own(() => log.push('a')); b.own(() => log.push('b'));
  a.dispose(); assert.deepEqual(log, ['a']); assert.equal(parent.size, 2);
  parent.dispose(); assert.deepEqual(log, ['a', 'b', 'parent']); assert.equal(b.signal.aborted, true);
  const orphan = parent.child('late'); assert.equal(orphan.open, false);
}
{ // a result that arrives after cancellation is released, not leaked
  let released = 0, finish;
  const scope = createMountScope('async'), pending = scope.adopt(new Promise(r => { finish = r; }), () => released++);
  scope.dispose(); finish({}); assert.equal(await pending, null); assert.equal(released, 1);
  const live = createMountScope('live'), value = {};
  assert.equal(await live.adopt(Promise.resolve(value), () => released++), value); assert.equal(released, 1);
  assert.equal(await live.adopt(Promise.resolve(null)), null); assert.equal(live.size, 1);
  await assert.rejects(live.adopt(Promise.reject(new Error('refused'))), /refused/);
  live.dispose(); assert.equal(released, 2);
}
{ // cold, preparing, ready, mounted; retry after a failed import; rollback after a failed load
  let imports = 0, mounts = 0, unloads = 0, released = 0, fail = true;
  const attempts = [];
  const module = {
    load(scope) { scope.own(() => released++); if (fail) throw new Error('scene failed'); mounts++; },
    unload() { unloads++; },
  };
  const slot = createRuntimeSlot('slot', async attempt => { attempts.push(attempt); if (++imports === 1) throw new Error('offline'); return module; });
  assert.equal(slot.state, 'cold'); assert.throws(() => slot.load(), /not prepared/);
  const first = slot.prepare(); assert.equal(slot.state, 'preparing'); assert.equal(slot.prepare(), first);
  await assert.rejects(first, /offline/); assert.equal(slot.state, 'cold');
  await slot.prepare(); assert.equal(slot.state, 'ready'); assert.equal(slot.prepare(), null); assert.equal(slot.mounted, null);
  assert.throws(() => slot.load(), /scene failed/);
  assert.equal(slot.state, 'ready'); assert.equal(unloads, 1); assert.equal(released, 1);
  fail = false;
  for (let i = 0; i < 10; i++) { slot.load(); slot.load(); assert.equal(slot.mounted, module); slot.unload(); slot.unload(); }
  assert.equal(mounts, 10); assert.equal(unloads, 11); assert.equal(released, 11); assert.equal(slot.state, 'ready');
  assert.deepEqual(attempts, [0, 1], 'one canonical import, one failed-import retry; no re-import after load failure or unload');
  const invalid = createRuntimeSlot('invalid', async () => ({}));
  await assert.rejects(invalid.prepare(), /Invalid world runtime/);
}
{ // exhausted document-local failures never manufacture an unbounded request loop
  const attempts = [];
  const slot = createRuntimeSlot('offline zone', async attempt => { attempts.push(attempt); throw new Error('offline'); });
  for (let i = 0; i < 2; i++) {
    const pending = slot.prepare(); assert.equal(slot.prepare(), pending);
    await assert.rejects(pending, /offline/);
    assert.equal(slot.state, 'cold');
  }
  const exhausted = e => e.code === 'world-import-exhausted' && /reload to retry/.test(e.message) && e.cause?.message === 'offline';
  await assert.rejects(slot.prepare(), exhausted);
  await assert.rejects(slot.prepare(), exhausted);
  assert.deepEqual(attempts, [0, 1, 2], 'exactly three requests; later prepares instruct reload without another import');
  assert.equal(slot.state, 'cold'); assert.equal(slot.mounted, null);
  assert.throws(() => slot.load(), /not prepared/);
}
console.log('world lifecycle: scopes, late arrivals, slots, retry and rollback ok');
