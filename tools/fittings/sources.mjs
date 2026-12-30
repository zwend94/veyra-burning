// Free CC0 building parts for Veyra's walls and roofs. `source` is the Poly Haven slug, `parts` the pieces of it to
// take, together as they stand in the source. `detail` is about how many triangles the largest piece keeps, loose pieces
// under `small` metres are dropped, and only every `every`th wire of a grille stays. Many copies are joined into one mesh
// per district (js/wall-fittings.js), so the counts are far below those of a hand prop.
const fit = (source, parts, detail, title, use, { small = .1, every = 1 } = {}) => ({ source, parts, detail, small, every, title, use });
export const FITTINGS = {
  'wall-aircon': fit('exterior_aircon_unit', ['exterior_aircon_unit'], 190, 'Wall air conditioner', 'Cooling units under upper windows.', { small: .2, every: 3 }),
  'wall-duct': fit('modular_airduct_rectangular_01', ['modular_airduct_rectangular_01_tripple_01'], 60, 'Air duct', 'Straight ducts up walls and over roofs.'),
  'wall-fan': fit('modular_airduct_circular_01', ['modular_airduct_rectangular_vent_fan'], 150, 'Extractor fan', 'Fans on plant walls and roof housings.'),
  'wall-pipe': fit('modular_industrial_pipes_01', ['modular_industrial_pipes_01_pipe02'], 90, 'Flanged pipe', 'Process pipes on plant walls.'),
  'wall-shutter': fit('rollershutter_window_01', ['rollershutter_window_01'], 552, 'Wide roller shutter', 'Closed shop windows and goods hatches.'),
  'wall-shutter-small': fit('rollershutter_window_03', ['rollershutter_window_03'], 560, 'Roller shutter', 'Shuttered single windows.'),
  'wall-cabinet': fit('utility_box_02', ['utility_box_02'], 160, 'Power cabinet', 'Street-level power cabinets against walls.'),
  'wall-lamp': fit('industrial_wall_lamp', ['industrial_wall_lamp'], 110, 'Caged wall lamp', 'Bulkhead lamps beside doors and hatches.'),
};
