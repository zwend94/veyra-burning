// Lifetime contracts for anything that mounts and unmounts: worlds, orbital
// facilities, settlements, buildings and interiors. No scene or gameplay
// imports, so every content layer may depend on this module.

function releaserOf(resource, release) {
  if (typeof release === 'function') return () => release(resource);
  if (typeof resource === 'function') return resource;
  for (const name of ['dispose', 'release', 'remove']) {
    if (typeof resource?.[name] === 'function') return () => resource[name]();
  }
  throw new TypeError('A mount scope can only own something it can release');
}
const report = error => { globalThis.VBTelemetry?.capture('world-dispose', error); };

// One mount. Everything it owns is released newest first, exactly once. A
// release that throws is reported and does not strand the ones behind it.
// Work that arrives after disposal is released at once, so a cancelled load
// never leaves a resource behind.
export function createMountScope(name = 'mount', { onError = report } = {}) {
  const controller = new AbortController(), held = [];
  let open = true;
  const run = release => { try { release(); } catch (error) { onError(error); } };
  const scope = {
    name,
    signal: controller.signal,
    get open() { return open; },
    get size() { return held.length; },
    own(resource, release) {
      const drop = releaserOf(resource, release);
      if (open) held.push(drop); else run(drop);
      return resource;
    },
    // Own the result of asynchronous work. Resolves to null once disposed.
    async adopt(pending, release) {
      const resource = await pending;
      if (resource == null) return null;
      scope.own(resource, release);
      return open ? resource : null;
    },
    child(childName = name) {
      const inner = createMountScope(childName, { onError });
      const disposeInner = inner.dispose;
      inner.dispose = () => {
        const i = held.indexOf(inner.dispose);
        if (i >= 0) held.splice(i, 1);
        disposeInner();
      };
      if (open) held.push(inner.dispose); else inner.dispose();
      return inner;
    },
    dispose() {
      if (!open) return;
      open = false;
      controller.abort();
      while (held.length) run(held.pop());
    },
  };
  return scope;
}

// Deferred code plus one mount at a time: cold, preparing, ready, mounted.
// The importer prepares code only. load(scope) builds; unload() and the scope
// release. A failed import can be retried; a failed load rolls back to ready.
export function createRuntimeSlot(name, importer) {
  const limit = 3; // initial canonical import plus at most two explicit retry URLs
  let pending = null, runtime = null, scope = null, failedImports = 0, lastFailure;
  const exhausted = () => Object.assign(new Error(`${name} scene import retries exhausted; reload to retry`, { cause: lastFailure }), { code: 'world-import-exhausted' });
  return Object.freeze({
    name,
    get state() { return scope ? 'mounted' : runtime ? 'ready' : pending ? 'preparing' : 'cold'; },
    get mounted() { return scope ? runtime : null; },
    // null once the code is present, otherwise the shared pending import.
    prepare() {
      if (runtime) return null;
      if (pending) return pending;
      if (failedImports >= limit) return Promise.reject(exhausted());
      // A failed browser module URL can remain rejected for the document.
      // The importer chooses a fresh fixed-origin retry URL from this bounded attempt.
      return pending = Promise.resolve().then(() => importer(failedImports)).then(module => {
        if (typeof module?.load !== 'function' || typeof module?.unload !== 'function') {
          throw new Error(`Invalid world runtime: ${name}`);
        }
        runtime = module;
      }).catch(error => {
        lastFailure = error;
        if (++failedImports >= limit) throw exhausted();
        throw error;
      }).finally(() => { pending = null; });
    },
    load() {
      if (scope) return;
      if (!runtime) throw new Error(`World runtime not prepared: ${name}`);
      const next = createMountScope(name);
      try {
        runtime.load(next);
        scope = next;
      } catch (error) {
        try { runtime.unload(); } catch (cleanup) { report(cleanup); } finally { next.dispose(); }
        throw error;
      }
    },
    unload() {
      if (!scope) return;
      const last = scope;
      scope = null;
      try { runtime.unload(); } finally { last.dispose(); }
    },
  });
}
