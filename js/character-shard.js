// The character models keep their own manifest, so they do not use up the base
// manifest's rows. Whoever needs a character model waits for this first.
import { addManifestShard, assetManifest } from './asset-library.js';

const FILE = new URL('../assets/manifest-characters.json', import.meta.url), TIMEOUT_MS = 30000;
let listed = null;

// Adds the rows once for everyone. A failure is forgotten, so the next caller asks again.
export function characterManifest({ fetcher = (...a) => fetch(...a), add = addManifestShard } = {}) {
  return listed ??= (async () => {
    const r = await fetcher(FILE, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!r.ok) throw new Error('Character manifest unavailable');
    const v = await r.json();
    if (v?.version !== 1 || !Array.isArray(v.assets)) throw new Error('Character manifest version');
    await add(v.assets);
  })().catch(e => { listed = null; throw e; });
}

// The whole catalogue. Without the character file it is still the base list.
export const fullManifest = async () => { await characterManifest().catch(() => {}); return assetManifest(); };
