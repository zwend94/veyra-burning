// Expansion access, resident counts and byte limits remain owned by the
// expansion registry. Importers are local code and are never read from saves.
import { createExpansionLeases } from './galactic-expansions.js';
import { createScopedAcquire } from './asset-catalog.js';
import { createMountScope } from './world-lifecycle.js';

export function createExpansionWorldPackages(registry, importers, { acquireAsset, sharedAssets = [] }) {
  const shared = new Set(sharedAssets);
  return createExpansionLeases(registry, async (world, { owner, signal, reserveAsset }) => {
    if (!Object.hasOwn(importers, world)) throw new Error(`Missing world package: ${world}`);
    const module = await importers[world]();
    signal.throwIfAborted();
    if (typeof module.loadWorld !== 'function') throw new Error(`Invalid world package: ${world}`);
    const permitted = new Set(registry.registered(owner).assets);
    const scope = createMountScope(world);
    const scoped = createScopedAcquire({
      scope, signal, acquire: acquireAsset, label: 'world package', reserveAsset,
      permits: id => permitted.has(id) || shared.has(id),
    });
    try {
      const resource = await module.loadWorld({ world, signal, acquire: scoped.acquire });
      if (typeof resource?.dispose !== 'function') throw new Error(`Missing world disposal: ${world}`);
      return {
        value: resource.value,
        assetBytes: scoped.totalBytes(),
        dispose() {
          if (!scope.open) return;
          try { resource.dispose(); } finally { scope.dispose(); }
        },
      };
    } catch (error) {
      scope.dispose();
      throw error;
    }
  });
}
