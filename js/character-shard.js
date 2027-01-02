// The character models keep their own manifest, so they do not use up the base
// manifest's rows. Whoever needs a character model waits for this first.
import { addManifestShard, assetManifest, fetchManifestShard, loadAssetCatalogue, loadAssetCatalogues, manifestShardDescriptor } from './asset-library.js';

const ROOT = new URL('../assets/', import.meta.url), FILE = 'manifest-characters.json';
let listed = null;

// Adds the rows once for everyone. A failure is forgotten, so the next caller asks again.
export function characterManifest(own) {
  // The library's own catalogue loader, unless a test hands in its own parts.
  if (!own) return loadAssetCatalogue(FILE);
  const { fetcher = (...a) => fetch(...a), add = addManifestShard, describe = manifestShardDescriptor } = own;
  return listed ??= (async () => {
    const descriptor = await describe(FILE);
    await add(await fetchManifestShard(ROOT, descriptor, fetcher));
  })().catch(e => { listed = null; throw e; });
}

export async function fullManifest() {
  const complete = await loadAssetCatalogues().then(() => true, () => false);
  return { rows: await assetManifest(), complete };
}
