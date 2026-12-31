// Third-party CC0 models taken into the library. `source` is the Poly Haven slug;
// `range` is how near, in metres, the detail variants are drawn.
const prop = (source, title, use, extra = {}) => ({ source, title, use, range: 12, ...extra });
export const SOURCES = {
  'workshop-tool-chest': prop('metal_tool_chest', 'Workshop tool chest', 'Drawered tool chest beside service bays and market repair pitches.'),
  'workshop-generator': prop('portable_generator', 'Portable generator', 'Back-up power beside stalls, pads and service bays.', { range: 16 }),
  'workshop-rack': prop('worn_metal_rack', 'Worn storage rack', 'Open shelving behind trade and repair pitches.', { range: 16 }),
  'workshop-welding-cart': prop('portable_welding_cart', 'Welding cart', 'Repair crews’ gas cart at service bays.'),
  'workshop-trolley': prop('industrial_storage_cart', 'Storage trolley', 'Goods trolley at loading points.'),
  'workshop-barrel': prop('Barrel_01', 'Steel drum', 'Fluid drum at loading points.'),
  'workshop-crate': prop('old_military_crate', 'Weathered stores crate', 'Stacked surplus stores.'),
  'workshop-jerrycan': prop('metal_jerrycan', 'Fuel can', 'Loose fuel cans beside generators and craft.', { range: 9 }),
  'workshop-stool': prop('metal_stool_01', 'Shop stool', 'Seat at repair benches and counters.', { range: 9 }),
  'workshop-radio': prop('vintage_radio_transceiver', 'Field transceiver', 'Operator’s set on benches and counters.', { range: 9 }),
  'quarters-lounge-chair': prop('mid_century_lounge_chair', 'Lounge chair', 'Seating in public waiting corners and quarters.'),
  'quarters-sofa': prop('sofa_02', 'Two-seat sofa', 'Seating in public waiting corners and quarters.'),
  // Public places on Elyndra, Chandra, Habes and Kharuun (rows in js/craft-places.js).
  'shore-lantern': prop('wooden_lantern_01', 'Timber lantern', 'Practical light beside the tide workings.'),
  'shore-bucket': prop('wooden_bucket_01', 'Wooden pail', 'Sample pail at the tide benches.', { range: 9 }),
  'shore-basket': prop('wicker_basket_02', 'Woven basket', 'Gathering basket at the tide benches.', { range: 9, high: 3900 }),
  'court-bench': prop('outdoor_table_chair_set_01', 'Court table and chairs', 'Public seating in civic courts.'),
  'court-planter': prop('planter_box_01', 'Court planter', 'Planting box beside public seating.'),
  'court-stool': prop('folding_wooden_stool', 'Folding stool', 'Spare seat at reading desks.', { range: 9 }),
  'house-table': prop('round_wooden_table_01', 'Round table', 'Household table in hospitality courts.'),
  'house-vase': prop('brass_vase_01', 'Brass vase', 'Ceremonial brass on household tables.', { range: 9, high: 3900 }),
  'house-tea-set': prop('tea_set_01', 'Tea service', 'Service set out for guests.', { range: 9, high: 3900 }),
  'basin-cask': prop('wine_barrel_01', 'Banded cask', 'Water cask at the basin workings.'),
  'basin-pot': prop('brass_pot_01', 'Copper pot', 'Cooking pot by the survey camps.', { range: 9 }),
  'basin-hand-truck': prop('hand_truck', 'Hand truck', 'Sack truck at the freight shelters.'),
};

// Kenney (CC0) vehicles, taken from the pinned shorepine/kenney mirror because kenney.nl refuses
// automated requests. `kit/file` is the path under 3d/. A Car Kit model has texture colour and is
// cut to three tiers; a Space Kit craft is already tiny, so it stays a single flat-colour tier
// (`metal` lists the material-name prefixes that read as metal).
export const KENNEY_COMMIT = '3694c6879e487c108f55677be7dd2ca75b07cc3b';
const car = (file, title, use, extra = {}) => ({ kit: 'car', file, title, use, range: 40, tiers: [700, 1300, 4200], scale: 1.7, facing: '+Z', ...extra });
const craft = (file, title, use, extra = {}) => ({ kit: 'space', file, title, use, range: 40, metal: ['metal'], scale: 1.6, facing: '-Z', ...extra });
// Kenney Nature Kit (CC0, kenney.nl/assets/nature-kit): low-poly trees kept whole as one tier.
const nature = (file, title, use, extra = {}) => ({ kit: 'nature', file, title, use, range: 120, scale: 1, facing: '+Z', ...extra });
export const KENNEY = {
  'ground-courier-van': car('van', 'Courier van', 'Closed civilian van parked at courts, wharves and freight shelters.'),
  'ground-flatbed': car('truck-flat', 'Flatbed truck', 'Open flatbed for hauling crates and ore between depots.'),
  'ground-delivery-box': car('delivery', 'Delivery box truck', 'Box truck serving market streets and warehouse yards.'),
  'ground-field-tractor': car('tractor', 'Field tractor', 'Tractor for orchards, gardens and the green cities.'),
  'ground-refuse-truck': car('garbage-truck', 'Refuse truck', 'Municipal refuse truck at street depots.'),
  'ground-street-taxi': car('taxi', 'Street taxi', 'Hire car waiting at public squares.'),
  'ground-circuit-racer': car('race-future', 'Circuit racer', 'Low sports racer parked at race and trial grounds.'),
  'speeder-runabout': craft('craft_speederA', 'Runabout speeder', 'Open two-seat speeder parked at public landings.'),
  'speeder-wing': craft('craft_speederB', 'Wing speeder', 'Slim courier speeder parked at street landings.'),
  'speeder-twin': craft('craft_speederC', 'Twin-boom speeder', 'Wide twin-boom speeder for canal and plain runs.'),
  'speeder-heavy': craft('craft_speederD', 'Heavy speeder', 'Heavy utility speeder for survey crews.'),
  'speeder-dart': craft('craft_racer', 'Dart racer', 'Narrow single-seat racer for trial grounds.'),
  'speeder-cargo': craft('craft_cargoA', 'Cargo skiff', 'Small hover cargo skiff for dock and yard work.'),
  'speeder-freighter': craft('craft_cargoB', 'Cargo hopper', 'Hover hopper for bulk loads.'),
  'speeder-miner': craft('craft_miner', 'Mining skiff', 'Ore skiff working the Kharuun basins.'),
  "chandra-orchard-tree-a": nature("tree_detailed", "Broadleaf orchard tree", "Canopy tree in the Chandra west orchard, replacing a procedural crown.", { scale: 5 }),
  "chandra-orchard-tree-b": nature("tree_pineRoundA", "Layered orchard tree", "Tiered conifer-form tree in the Chandra west orchard, replacing a procedural spire crown.", { scale: 6 }),
};
