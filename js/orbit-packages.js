// The five shipped orbits' civilian content, as data. Positions are system coordinates, clear of the
// orbit's other facilities, the private capital berth and the atmosphere.
import { KPOS } from './khland.js';
import { CENTER as ECENTER } from './elyndra-data.js';
import { CENTER as CCENTER } from './chandra-data.js';
import { HPOS } from './habes-data.js';

const from = (c, x, y, z) => [c[0] + x, c[1] + y, c[2] + z];
const K = [KPOS.x, KPOS.y, KPOS.z];
const lanes = (a, b) => [{ ship: a[0], name: a[1], from: [-1900, 260, 420], to: [1900, 260, 420] }, { ship: b[0], name: b[1], from: [1700, 380, -620], to: [-1700, 380, -620] }];
const supplies = [['repair_kit', 4], ['shield_cell', 3], ['boost_charge', 3], ['circuit', 6]];
const store = name => ({ name, faction: 'traders', purse: 900, stock: supplies, buys: ['utility', 'component', 'material'], services: ['repair', 'craft'] });

export const ORBIT_PACKAGES = Object.freeze([
  { id: 'tallow-reach', zone: 'space', world: 'veyra', theme: 'freight',
    station: { id: 'tallow-transfer', name: 'Tallow Reach Transfer', hull: 'tender', at: [10600, 2100, 6800], folk: 9, blurb: 'A public freight transfer where small haulers split cargo before the long lanes.' },
    register: { title: 'Transfer ledger', text: 'Every hauler that splits a load here signs the ledger. The dock keeps it for the families who ask where a ship was last seen whole.', credits: 120, xp: 25 },
    store: store('Tallow Reach Stores'),
    site: { id: 'tallow-survey-frame', name: 'Adrift Survey Frame', at: [12800, 2600, 3800], blurb: 'A retired measuring frame. Hold within 90 m at 48 m/s or less to read its plate.', found: 'The survey frame off Tallow Reach carries a maker\'s plate and forty years of repair dates, the last one in chalk.', credits: 180, xp: 40 },
    traffic: lanes(['freighter', 'Split-load freighter'], ['shuttle', 'Crew shuttle']) },
  { id: 'saltwright', zone: 'kharuun-orbit', world: 'kharuun', theme: 'salt',
    station: { id: 'saltwright-mooring', name: 'Saltwright Mooring', hull: 'lighter', at: from(K, 7800, 1500, 7200), folk: 7, blurb: 'A repair mooring run by the crews who patch water haulers between Kharuun and the lanes.' },
    register: { title: 'Patch book', text: 'The mooring records each hull patch and who made it. A good weld is signed; a bad one is signed twice.', credits: 110, xp: 25 },
    store: store('Saltwright Parts Counter'),
    site: { id: 'saltwright-dust-marker', name: 'Dust Tide Marker', at: from(K, 10400, 900, 4800), blurb: 'A buoy that warns haulers of drifting grit. Hold within 90 m at 48 m/s or less to check it.', found: 'The dust marker was still counting. Its last reading says the grit comes later each season than the old tables claim.', credits: 170, xp: 40 },
    traffic: lanes(['barge', 'Patch barge'], ['freighter', 'Water hauler']) },
  { id: 'tidegauge', zone: 'elyndra-orbit', world: 'elyndra', theme: 'tide',
    station: { id: 'tidegauge-watch', name: 'Tidegauge Watch', hull: 'lighter', at: from(ECENTER, 8600, 1900, 7600), folk: 6, blurb: 'A volunteer watch over the ocean world\'s weather, open to passing pilots.' },
    register: { title: 'Watch roster', text: 'Volunteers sign for a shift and leave one line about the weather below. Most lines are about tea.', credits: 100, xp: 25 },
    store: store('Watch Room Locker'),
    site: { id: 'tidegauge-cloud-buoy', name: 'Cloud Gauge', at: from(ECENTER, 11400, 1300, 5200), blurb: 'The watch\'s outermost gauge. Hold within 90 m at 48 m/s or less to collect its record.', found: 'The cloud gauge holds a month of storm heights. Someone on the watch has circled the calm days instead.', credits: 190, xp: 40 },
    traffic: lanes(['shuttle', 'Relief shift shuttle'], ['freighter', 'Instrument tender']) },
  { id: 'almonry', zone: 'chandra-orbit', world: 'chandra', theme: 'court',
    station: { id: 'almonry-court', name: 'Almonry Transit Court', hull: 'tender', at: from(CCENTER, 9200, 1700, -7600), folk: 10, blurb: 'A passenger court where travellers wait out connections and settle small accounts.' },
    register: { title: 'Waiting-room book', text: 'Travellers write where they are bound. The clerk copies each line into a second book and says it is the rule.', credits: 110, xp: 25 },
    store: store('Court Kiosk'),
    site: { id: 'almonry-census-light', name: 'Census Light', at: from(CCENTER, 11600, 900, -4800), blurb: 'A traffic counter on the passenger lane. Hold within 90 m at 48 m/s or less to read the count.', found: 'The census light counts hulls, not people. The court clerk has pencilled an estimate of people beside every week.', credits: 180, xp: 40 },
    traffic: lanes(['shuttle', 'Connection shuttle'], ['barge', 'Baggage barge']) },
  { id: 'orchard', zone: 'habes-orbit', world: 'habes', theme: 'orchard',
    station: { id: 'orchard-moorings', name: 'Orchard Moorings', hull: 'lighter', at: from(HPOS, 8800, 1600, -7400), folk: 7, blurb: 'Public moorings for seed and fruit carriers, away from the household berths.' },
    register: { title: 'Seed manifest', text: 'Growers list what they carry and where it was first planted. No rank is recorded, by the moorings\' own custom.', credits: 120, xp: 25 },
    store: store('Moorings Provision Stall'),
    site: { id: 'orchard-drift-frame', name: 'Lost Seed Frame', at: from(HPOS, 11200, 2400, -4600), blurb: 'A growing frame that slipped its mooring. Hold within 90 m at 48 m/s or less to look it over.', found: 'The drifting frame still has living moss on the shaded side. The moorings asked that it be left where it is.', credits: 170, xp: 40 },
    traffic: lanes(['freighter', 'Seed carrier'], ['shuttle', 'Grower\'s shuttle']) },
].map(p => Object.freeze(p)));
