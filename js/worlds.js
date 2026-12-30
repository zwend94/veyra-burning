// Every world in the game, in registration order. A new planet is one content
// module added here: it registers its surface, orbit, charts, records, sound and
// saved table itself, and defers the rest (planet-package.js). The order fixes
// chart and merchant order for existing saves, so append.
import './veyra.js';
import './kharuun.js';
import './elyndra.js';
import './chandra.js';
import './habes.js';
