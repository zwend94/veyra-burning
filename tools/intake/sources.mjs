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
};
