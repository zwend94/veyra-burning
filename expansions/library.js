// The kits' own asset library: the game's loader pointed at this folder. Its
// manifests, leases and memory counts are separate from the main registry's.
import { createAssetLibrary } from '../js/asset-library.js';
export const createExpansionLibrary = options => createAssetLibrary({ root: new URL('./', import.meta.url), ...options });
