// The canonical models the Habes surface may lease: the court furnishings the
// runtime streams over the authored static ones. No new asset IDs.
import { HABES_MODELS } from './habes-data.js';
import { HABES_CRAFT } from './craft-places.js';

export const HABES_SURFACE_ASSET_IDS = Object.freeze([...new Set(HABES_MODELS.map(m => m.id), ...HABES_CRAFT.map(m => m.id))].sort());
