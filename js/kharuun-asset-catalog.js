// The canonical models the Kharuun surface may lease: its placed rows, which
// include the Ashwater hab building. Orbit leases are not part of this package.
import {KHARUUN_PLACES} from './khdressing.js';

export const KHARUUN_SURFACE_ASSET_IDS=Object.freeze([...new Set(KHARUUN_PLACES.map(r=>r.id))].sort());
