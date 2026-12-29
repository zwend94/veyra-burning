// Expansion access, resident counts and byte limits remain owned by the
// expansion registry. Importers are local code and are never read from saves.
import { createExpansionLeases } from './galactic-expansions.js';

export function createExpansionWorldPackages(registry, importers, { acquireAsset, sharedAssets = [] }) {
  const shared = new Set(sharedAssets);
  return createExpansionLeases(registry, async (world, { owner, signal }) => {
    if (!Object.hasOwn(importers, world)) throw new Error(`Missing world package: ${world}`);
    const module = await importers[world]();
    signal.throwIfAborted();
    if (typeof module.loadWorld !== 'function') throw new Error(`Invalid world package: ${world}`);
    const permitted = new Set(registry.registered(owner).assets);
    const leases = new Set(), sizes = new Map();
    let closed = false;
    function releaseAssets() {
      closed = true;
      for (const lease of leases) lease.release();
      leases.clear();
    }
    try {
      const resource = await module.loadWorld({
        world, signal,
        async acquire(id) {
          if (closed || (!permitted.has(id) && !shared.has(id))) {
            throw new Error(`Asset outside world package: ${id}`);
          }
          signal.throwIfAborted();
          const lease = await acquireAsset(id, { signal });
          if (closed || signal.aborted || !Number.isSafeInteger(lease.bytes) || lease.bytes < 0) {
            lease.release();
            throw signal.reason ?? new Error(`World asset unavailable or unmeasured: ${id}`);
          }
          leases.add(lease);
          sizes.set(id, lease.bytes);
          return lease;
        },
      });
      if (typeof resource?.dispose !== 'function') throw new Error(`Missing world disposal: ${world}`);
      return {
        value: resource.value,
        assetBytes: [...sizes.values()].reduce((a, b) => a + b, 0),
        dispose() {
          if (closed) return;
          try { resource.dispose(); } finally { releaseAssets(); }
        },
      };
    } catch (error) {
      releaseAssets();
      throw error;
    }
  });
}
