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
