// Which kits serve which planned world and campaign, and what the game already
// has that fits. Planning data: nothing here activates a world or a campaign.
// World and campaign ids are those of docs/data/galactic-campaign-catalogue.json.

// Kit families. Every one has models here.
export const KITS = Object.freeze({
  watch: 'Pilot schools, bases and command posts', refuge: 'Emptied ports, camps and the ships that empty them',
  lesson: 'Old schools, archives and practice grounds', seat: 'Quarry tombs and the schools that fear them',
  stair: 'Vertical capitals and their chambers', drybed: 'Towns on a sea floor that went dry', lagoon: 'Canal palaces and painted harbours', rootfold: 'Forest ruins that are still growing',
  gallery: 'Great houses and their courtly fleets', yard: 'Shipyards and foundries', loom: 'Woven cities, border watches and command', lull: 'Grown places, tidied by something else',
  berth: 'Orbital docks, concourses and stations', convoy: 'Large ships, one look for each people',
  roost: 'Towers people live in: floors, rooms, bridges and hanging squares',
});
// Registered models of the main game that carry over, grouped so that a world can
// name a group. Recovered before anything was drawn.
export const REUSE = Object.freeze({
  ruins: ['ruin-arch', 'ruin-wall', 'ruin-column', 'ruin-stela'], school: ['listener-gate', 'listener-tower', 'listener-hall', 'listener-archive', 'listener-cell', 'listener-practice', 'listener-chime'],
  city: ['tower-podium', 'tower-shaft-warm', 'tower-shaft-glass', 'tower-crown', 'tower-far', 'residence-stack', 'market-arcade', 'skywalk-span', 'monorail-span', 'transit-lift'], civic: ['metro-civic-colonnade', 'civic-monument', 'civic-plaza-pool'],
  orbit: ['station-hub', 'station-ring', 'docking-arm', 'fleet-gantry', 'fleet-dish', 'fleet-radiator'], deck: ['corridor-section', 'bulkhead-door', 'holo-table', 'command-chair', 'command-console'],
  workshop: ['workshop-tool-chest', 'workshop-generator', 'workshop-rack', 'workshop-welding-cart', 'workshop-barrel', 'workshop-crate'], home: ['house-table', 'house-vase', 'house-tea-set', 'quarters-sofa', 'basin-pot', 'basin-cask'],
  harbour: ['shore-lantern', 'shore-bucket', 'shore-basket', 'skyport-pad', 'ashwater-supply-skiff'], desert: ['kharuun-windpump', 'kharuun-cistern', 'kharuun-condenser', 'kharuun-stall', 'glass-outcrop', 'redscar-spire'],
  court: ['court-bench', 'court-planter', 'court-stool', 'habes-tea-pavilion', 'habes-court-barge'], vehicles: ['relief-shuttle', 'cargo-tug', 'speeder-cargo', 'ground-flatbed'],
});
const world = (kits, reuse, note) => ({ kits, reuse, note });
export const WORLDS = Object.freeze({
  'anvil-deep': world(['yard', 'seat'], ['workshop', 'orbit'], 'Foundry halls; quarry walls for the pit'), hearthward: world(['stair', 'gallery', 'roost'], ['home', 'city'], 'Terraces stacked indoors'),
  'slow-lantern': world(['stair', 'lesson', 'roost'], ['city'], 'Towers in haze; waypoint houses'), 'saltglass-shelf': world(['lesson', 'drybed'], ['ruins', 'desert'], 'Flooded schoolroom on salt flats'),
  'tolling-gap': world(['stair', 'drybed', 'roost'], ['school', 'city'], 'Canyon terraces; the chimes'), 'verrin-stair': world(['stair', 'roost'], ['city', 'civic'], 'The whole family at once'),
  commonlock: world(['berth', 'yard', 'stair', 'roost'], ['orbit', 'deck'], 'Dock shell round a station'), 'pale-orchard': world(['lagoon', 'gallery'], ['court', 'civic'], 'Orchard parterres'),
  candlemark: world(['stair', 'lagoon', 'roost'], ['harbour', 'city'], 'River city; crowns carry the lamps'), 'threnody-falls': world(['gallery', 'lesson'], ['school', 'ruins'], 'A council room behind water'),
  gild: world(['stair', 'yard', 'roost'], ['city', 'civic'], 'Scaffold as architecture'), aldritch: world(['refuge', 'yard', 'berth'], ['workshop'], 'Cold store rows; depots in orbit'),
  'brindle-shoal': world(['lagoon', 'drybed'], ['harbour'], 'High town, low decks'), 'tamsel-yards': world(['yard', 'berth', 'roost'], ['workshop', 'vehicles'], 'Workshops in hull ribs'),
  fairweather: world(['rootfold', 'yard', 'roost'], ['workshop'], 'Cloud engines over valleys'), briarhame: world(['rootfold'], ['ruins'], 'Root arches over gorges'),
  'farren-sound': world(['lagoon'], ['harbour', 'court'], 'Painted quays'), glassbarrow: world(['seat', 'lagoon'], ['ruins'], 'Lit caverns; crypt bays'),
  cadence: world(['stair', 'lesson', 'roost'], ['home', 'city'], 'Hanging streets'), 'marrow-channel': world(['watch', 'refuge'], ['harbour', 'ruins'], 'One bank armed, one emptied'),
  dovetail: world(['convoy', 'berth', 'refuge'], ['orbit', 'deck'], 'Streets of moored ships'), ilmere: world(['lagoon'], ['harbour', 'court'], 'Drowned lower storeys'),
  skerrit: world(['refuge'], ['harbour', 'home'], 'The Tidy; cabins put away'), 'hale-moor': world(['rootfold', 'refuge'], ['ruins', 'deck'], 'A village on a ship’s plan'),
  moorlight: world(['lagoon', 'refuge'], ['harbour', 'home'], 'Cottages with one lit window'), quarrel: world(['lesson', 'lagoon'], ['harbour', 'ruins'], 'Causeways that are seabed half the day'),
  'ravenn-reach': world(['drybed'], ['desert', 'vehicles'], 'Hull-roofed towns and mail posts'), 'broken-moor': world(['rootfold', 'lesson'], ['ruins'], 'Causeways over burning peat'),
  'lack-s-table': world(['gallery'], ['court', 'home'], 'A house with a thousand rooms'), 'glass-expanse-north': world(['drybed', 'seat'], ['desert'], 'Fused dunes, quarry walls'),
  ironmould: world(['yard', 'drybed', 'roost'], ['workshop', 'vehicles'], 'Towns on rails'), yevane: world(['refuge', 'rootfold'], ['harbour'], 'Borrowed boats over drowned farms'),
  longwick: world(['rootfold'], ['ruins'], 'Loom trees that lean in to listen'), sparrowfall: world(['lesson', 'rootfold'], ['ruins'], 'Needle peaks; practice rings'),
  'hollow-tide': world(['lagoon', 'lull'], ['harbour'], 'Hanging islands'), 'bright-nothing': world(['lull', 'gallery'], ['home'], 'Houses always falling'),
  bargemoor: world(['drybed', 'rootfold'], ['vehicles'], 'Land sleds behind the herds'), wrack: world(['yard', 'convoy', 'watch'], ['orbit', 'vehicles'], 'A reef of ships; the tender works here'),
  undermist: world(['refuge'], ['deck', 'home'], 'A hull with its doors taken off'), 'the-laid-table': world(['gallery', 'rootfold'], ['home', 'court'], 'Lit windows that disagree'),
  dabren: world(['lesson', 'lagoon'], ['school'], 'The quiet school and its water stairs'), 'olt-fen': world(['rootfold', 'lesson'], ['ruins'], 'Causeways to one hill'),
  'mute-reef': world(['lull', 'lesson'], ['ruins'], 'Still towers'), 'high-loom': world(['loom'], ['deck'], 'Cloth bridges between cliffs'),
  'berryl-anchorage': world(['loom', 'lagoon'], ['harbour', 'home'], 'Patched stone and nets'), 'the-waiting-fields': world(['refuge', 'loom'], ['home'], 'Neat rows and nowhere to go'),
  'fourth-gate': world(['loom', 'watch'], ['deck'], 'Border watches'), 'sedge-current': world(['lull'], [], 'Reed towers, no up'),
  'the-tidied-place': world(['lull', 'refuge'], ['home'], 'Fields of doors and chairs'), 'slack-water': world(['lull'], [], 'A wave that takes a year'),
});
// Campaigns with a kit setting, first the ones already in play. A setting here is
// a dormant module; the campaign keeps running where it runs today.
export const CAMPAIGNS = Object.freeze([
  { id: 'lantern-section', kits: ['watch'], setting: 'night-watch-base' }, { id: 'shift-of-borrowed-names', kits: ['watch', 'yard'], setting: 'night-watch-base' },
  { id: 'an-unlicensed-lesson', kits: ['lesson'], setting: 'open-school' }, { id: 'old-desks-new-users', kits: ['lesson', 'refuge'], setting: 'open-school' }, { id: 'the-terms-of-listening', kits: ['lesson'], setting: 'open-school' },
  { id: 'the-last-named-seat', kits: ['seat'], setting: 'last-seat' }, { id: 'what-help-costs', kits: ['refuge'], setting: 'tidy-camp' },
  { id: 'the-beneficiary-list', kits: ['refuge', 'loom'], setting: 'tidy-camp' }, { id: 'the-passengers-of-dovetail', kits: ['convoy', 'refuge'], setting: 'moored-city' }, { id: 'one-signature-too-many', kits: ['refuge', 'loom'], setting: 'tidy-camp' },
  { id: 'a-different-medium', kits: ['lull', 'refuge'], setting: 'sorted-shore' }, { id: 'houses-outside-the-clock', kits: ['gallery', 'stair'], setting: 'great-house' }, { id: 'the-family-on-paper', kits: ['stair'], setting: 'vertical-capital' },
  { id: 'a-guest-for-winter', kits: ['gallery'], setting: 'great-house' }, { id: 'houses-of-the-high-loom', kits: ['loom'], setting: 'loom-command' }, { id: 'attention-to-the-ordinary', kits: ['loom', 'lagoon'], setting: 'loom-command' },
  { id: 'the-salt-before-names', kits: ['lesson', 'drybed'], setting: 'salt-town' },
  // Planned campaigns set on worlds whose kit is ready.
  { id: 'route-below-the-number', kits: ['stair'], setting: 'vertical-capital' }, { id: 'no-quarter-on-paper', kits: ['stair'], setting: 'vertical-capital' }, { id: 'the-partition-of-commons', kits: ['roost', 'stair'], setting: 'lived-in-towers' },
  { id: 'a-cargo-of-office-hours', kits: ['drybed'], setting: 'salt-town' }, { id: 'a-seal-on-forwarding', kits: ['drybed'], setting: 'salt-town' },
  { id: 'the-token-kept-safe', kits: ['lagoon'], setting: 'canal-court' }, { id: 'previous-occupants', kits: ['lagoon', 'refuge'], setting: 'canal-court' }, { id: 'the-public-rate', kits: ['lagoon', 'loom'], setting: 'canal-court' },
  { id: 'a-measure-of-return', kits: ['rootfold'], setting: 'longwick-hollow' }, { id: 'the-seats-we-make', kits: ['rootfold'], setting: 'longwick-hollow' }, { id: 'a-bridge-every-season', kits: ['rootfold'], setting: 'longwick-hollow' },
  { id: 'the-anchorage-without-a-door', kits: ['gallery'], setting: 'great-house' }, { id: 'a-better-use-of-hours', kits: ['gallery'], setting: 'great-house' }, { id: 'the-first-houses-time', kits: ['gallery'], setting: 'great-house' }, { id: 'light-from-an-unsigned-room', kits: ['gallery'], setting: 'great-house' },
  { id: 'a-hangar-without-credit', kits: ['yard'], setting: 'ship-yard' }, { id: 'three-ways-to-close-a-yard', kits: ['yard'], setting: 'ship-yard' }, { id: 'the-quiet-tow', kits: ['yard'], setting: 'ship-yard' }, { id: 'the-work-of-leaving', kits: ['yard'], setting: 'ship-yard' },
  { id: 'the-fourth-route-hearing', kits: ['loom'], setting: 'loom-command' }, { id: 'an-authority-to-abstain', kits: ['loom'], setting: 'loom-command' }, { id: 'when-the-chair-is-empty', kits: ['loom'], setting: 'loom-command' }, { id: 'a-prediction-on-someones-shift', kits: ['loom'], setting: 'loom-command' },
  { id: 'first-contact-at-sedge-current', kits: ['lull'], setting: 'sorted-shore' }, { id: 'touch-before-translation', kits: ['lull'], setting: 'sorted-shore' }, { id: 'where-a-yes-comes-from', kits: ['lull'], setting: 'sorted-shore' },
  { id: 'terms-of-being-carried', kits: ['refuge'], setting: 'tidy-camp' }, { id: 'among-borrowed-voices', kits: ['refuge'], setting: 'tidy-camp' },
  { id: 'the-council-of-empty-rooms', kits: ['lesson'], setting: 'open-school' }, { id: 'hearing-with-an-empty-chair', kits: ['lesson'], setting: 'open-school' },
  { id: 'rates-after-the-tide', kits: ['lagoon'], setting: 'canal-court' },
  { id: 'dues-before-dawn', kits: ['rootfold'], setting: 'longwick-hollow' },
  { id: 'the-spare-flight', kits: ['watch'], setting: 'night-watch-base' }, { id: 'training-on-a-borrowed-wing', kits: ['watch'], setting: 'night-watch-base' },
  { id: 'common-ledger-of-roads', kits: ['convoy'], setting: 'moored-city' }, { id: 'aldritch-cold-store', kits: ['berth', 'refuge'], setting: 'long-berth' }, { id: 'a-treaty-of-borrowed-boats', kits: ['berth', 'convoy'], setting: 'long-berth' },
  { id: 'an-office-between-ports', kits: ['berth'], setting: 'long-berth' }, { id: 'shore-leave-for-hire', kits: ['berth', 'yard'], setting: 'long-berth' }, { id: 'inheritance-without-a-doorstep', kits: ['berth'], setting: 'long-berth' },
  { id: 'the-work-between-shifts', kits: ['roost'], setting: 'lived-in-towers' }, { id: 'use-of-an-ordinary-key', kits: ['roost', 'stair'], setting: 'lived-in-towers' },
]);
