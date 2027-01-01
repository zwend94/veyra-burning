// Per-district art direction: numbers and words only. The systems that read them are in urban.js (districts, city).
// A district with no entry here is drawn as before. To give one the urban treatment, add an entry; docs/URBAN_KIT.md says what each field does.
export const LOOKS = {
  halden: {
    seed: 1871,
    surface: { grime: 1, brick: [0.62, 0.24], paving: 1.5, puddles: 0.55 },
    // multipliers on the city-wide light while the camera is in the district; night values apply at midnight
    air: { fogDay: 0xd9b291, fogNight: 0x3a2440, tint: 0.45, density: 1.18, sunDay: 1.22, hemiDay: 0.84, hemiNight: 1.12, exposure: 0.98, reflect: 0.45 },
    pool: { lamp: 0xff9a45, shop: 0xffb86a, strength: 0.5 },
    cloth: [0x9c4a2c, 0x2b6e73, 0xb9873a, 0x6b2a2e, 0xd9cfb4],
    metal: [0x5a5c62, 0x7d6a5a, 0x4a5458, 0x8a4a32],
    stock: [0xe0622d, 0xd9a441, 0x6fae58, 0x58d8d0, 0xe8dcc0],
    leaf: [0x5a8440, 0x74943e, 0x4a7240, 0x92a04a],
    // Ordered cells are the native shutter and market counter identities.
    signs: [
      ['GREASE & GASKET', '#ffb45e'], ['HOT BROTH', '#ff7a4a'], ['RIVET ROW', '#ffd79a'], ['SECOND-HAND HELMS', '#58e0d8'],
      ['BRASS KETTLE', '#ffb02e'], ['NIGHT BUNKS', '#9fd0ff'], ['STITCH & PATCH', '#ff7a8a'], ['CELLS CHARGED', '#59d8ff'],
      ['KEYS CUT', '#e8dcc0'], ['HULL SEALANT', '#ff9a3a'], ['LANTERN OIL', '#ffd36b'], ['PELL FREIGHT', '#e8dcc0'],
      ['SALTROOT BY THE CRATE', '#a6e86a'], ['DOCK BOOTS', '#ffb45e'], ['PAWN & LOAN', '#ff6a5a'], ['STEAM WASH', '#8ff2ea'],
    ],
    posters: ['#8a3a2a', '#2b4a52', '#7a5a22', '#3a2a4a'],
  },

  // The rest dress only what they already build: kit geometry stays off (triangle budget); colour, surface, air and light carry them.
  court: {
    seed: 2203, kit: {},
    surface: { grime: 0.25, brick: [2.4, 1.1], paving: 3, puddles: 0.5, damp: 0.6, gloss: 0.8, panel: [3.2, 1.4, 0.45] },
    air: { fogDay: 0xaaa6c4, fogNight: 0x17132a, tint: 0.85, density: 1.25, sunDay: 0.85, hemiDay: 1.1, hemiNight: 1.3, exposure: 1, reflect: 0.8, sun: 0xdcdae8, fill: 0xb0afc0 },
    pool: { lamp: 0x8a62ff, shop: 0x8a62ff, strength: 0.45, under: 6 },
    cloth: [0x2e2648], metal: [0x3a3a44], stock: [0x8f8aa0], leaf: [0x2f4a48, 0x3a524c], signs: [], posters: ['#2e2648'],
  },
  canopy: {
    seed: 3109, kit: {},
    surface: { grime: 0.12, brick: [1.2, 0.5], paving: 2.2, puddles: 0.2, panel: [2.4, 1.2, 0.18] },
    air: { fogDay: 0xcfe6f2, fogNight: 0x1c3550, tint: 0.8, density: 0.6, sunDay: 1.12, hemiDay: 1.1, hemiNight: 1.3, exposure: 1.02, reflect: 0.5, sun: 0xfff4e0, fill: 0xbfe0f4 },
    pool: { lamp: 0xffe2a8, shop: 0xffe6b0, strength: 0.3, under: 5 },
    cloth: [0x3f8a72, 0xe8dcc0], metal: [0x4f9a82], stock: [0x6fae58, 0xf2d060], leaf: [0x4f9a44, 0x6cb84e, 0x3c8a56, 0x86c45a],
    signs: [['ORCHID ROOMS', '#bff0d8'], ['SPRING WATER', '#cdf6ff'], ['THE LONG TABLE', '#ffe6b0'], ['SEED BANK', '#a6e86a']], posters: ['#2f6a5a'],
  },
  sump: {
    seed: 4421, kit: { blade: 0.3 },
    surface: { grime: 1.3, brick: [0.5, 0.2], paving: 1.2, puddles: 0.95, damp: 0.55, panel: [1.8, 2.6, 0.5], moss: [0x45601c, 0.75] },
    air: { fogDay: 0x8ea054, fogNight: 0x15301a, tint: 0.85, density: 1.45, sunDay: 0.9, hemiDay: 1.35, hemiNight: 1.6, exposure: 1.1, reflect: 0.6, sun: 0xd8e890, fill: 0x8aa860 },
    pool: { lamp: 0xffa62a, shop: 0xffb030, strength: 0.75, under: 7 },
    cloth: [0x6a7a2a, 0x8a5230], metal: [0x7a4a30], stock: [0x9dff62, 0xffa53d], leaf: [0x6a7a2a, 0x56702a],
    signs: [['SPARE PARTS', '#9dff62'], ['BOILED EEL', '#ffa53d'], ['FILTERS CUT', '#46e8ff'], ['NO QUESTIONS', '#ff4fa8'], ['SCRAP BOUGHT', '#ffd36b'], ['PUMP REPAIR', '#9dff62']], posters: ['#4a5a22'],
  },
  glass: {
    seed: 5507, kit: { blade: 0.6 },
    surface: { grime: 0.4, brick: [0.42, 0.42], paving: 0.9, puddles: 0.5, damp: 0.35, gloss: 0.35, glaze: 1, panel: [1, 1, 0.45] },
    air: { fogDay: 0xd9a8c4, fogNight: 0x0e3844, tint: 0.75, density: 1.05, sunDay: 1, hemiDay: 1, hemiNight: 1.7, exposure: 1.06, reflect: 0.7, sun: 0xffd8e0, fill: 0x8ad0d8 },
    pool: { lamp: 0x62e8dc, shop: 0xff7aa8, strength: 0.85, under: 10 },
    cloth: [0x2b6e73, 0x7a3a6a, 0xd9607a], metal: [0x2b6e73], stock: [0x6ff0e0, 0xff7ab8, 0xffd36b], leaf: [0x2f8a6a, 0x4aa888],
    signs: [['ROSEWATER', '#ff8ab8'], ['BLOWN GLASS', '#7ff5e8'], ['SPICE BY WEIGHT', '#ffd1e6'], ['TEA & RUMOUR', '#6ff0e0'], ['FINE LENSES', '#9fd0ff'], ['SILKS', '#ff6aa0'], ['NIGHT PEARLS', '#e8dcff'], ['MONEY CHANGED', '#7ff5e8']], posters: ['#5a2a52', '#1f5560'],
  },
  anchorage: {
    seed: 6011, kit: {},
    surface: { grime: 0.45, brick: [0.9, 0.4], paving: 4.5, puddles: 0.25, panel: [3, 2.2, 0.3] },
    air: { fogDay: 0x93c0c2, fogNight: 0x123640, tint: 0.85, density: 1.05, sunDay: 1.05, hemiDay: 1.05, hemiNight: 1.3, exposure: 0.98, reflect: 0.45, sun: 0xfff0d4, fill: 0x9cc8cc },
    pool: { lamp: 0xffd090, shop: 0xffc070, strength: 0.5, under: 9 },
    cloth: [0x2f8f8a, 0xd9861f], metal: [0x8a9aa0], stock: [0xd9861f, 0xe8dcc0], leaf: [0x4a8a6a],
    signs: [['LAST CALL NOODLES', '#ffc070'], ['LOST LUGGAGE', '#7ff0e0'], ['CUSTOMS FORMS', '#e8dcc0'], ['BERTH TICKETS', '#ffa53d']], posters: ['#2f6a70'],
  },
  foundry: {
    seed: 7013, kit: {},
    surface: { grime: 1.2, brick: [0.7, 0.3], paving: 2.6, puddles: 0.15, plate: 1, panel: [2, 1.4, 0.55], moss: [0x0d0b0a, 0.6] },
    air: { fogDay: 0x8c6a2c, fogNight: 0x2c1606, tint: 0.85, density: 1.5, sunDay: 0.85, hemiDay: 0.85, hemiNight: 1.15, exposure: 1, reflect: 0.4, sun: 0xffc060, fill: 0x9a7a4a },
    pool: { lamp: 0xff6a14, shop: 0xff7a1a, strength: 1, under: 11 },
    cloth: [0x5a3a22], metal: [0x34302e], stock: [0xff6a1a], leaf: [0x5a5a30],
    signs: [['QUENCH TEA', '#ffa53d'], ['SHIFT MEALS', '#ffd36b'], ['GLOVES & VISORS', '#ff7a3a'], ['BURN SALVE', '#ffe0a0']], posters: ['#5a3018'],
  },
  pier: {
    seed: 8017, kit: {},
    surface: { grime: 0.55, brick: [0.6, 0.2], paving: 1.1, puddles: 0.3, panel: [0.4, 3, 0.4] },
    air: { fogDay: 0xc99ac8, fogNight: 0x2e1660, tint: 0.8, density: 0.95, sunDay: 1, hemiDay: 1, hemiNight: 1.4, exposure: 1.03, reflect: 0.55, sun: 0xffc8c0, fill: 0xa488e0 },
    pool: { lamp: 0xffbe66, shop: 0xffb45e, strength: 0.85, under: 8 },
    cloth: [0xd9705f, 0x7fc0a0, 0xeadfc2], metal: [0x8a5a68], stock: [0xffd79a, 0xff7ab8, 0x6ff0e0], leaf: [0x5a8a60],
    signs: [['THREE THROWS', '#ff8a7a'], ['FRIED DOUGH', '#ffd79a'], ['YOUR FUTURE, CHEAP', '#c9a0ff'], ['PRIZES, SOME', '#8ff2c8'], ['SPUN SUGAR', '#ff9ac8']], posters: ['#8a3a4a', '#2a6a5a'],
  },
  collegium: {
    seed: 9019, kit: {},
    surface: { grime: 0.2, brick: [0.9, 0.34], paving: 1.8, puddles: 0.15, panel: [1.6, 0.6, 0.3] },
    air: { fogDay: 0xe4cc94, fogNight: 0x2e2440, tint: 0.75, density: 0.85, sunDay: 1.15, hemiDay: 0.95, hemiNight: 1.25, exposure: 1, reflect: 0.45, sun: 0xffdea0, fill: 0xe0d8c0 },
    pool: { lamp: 0xffd98a, shop: 0xffd98a, strength: 0.35, under: 6 },
    cloth: [0x3f8a7a, 0x8a5a48], metal: [0x3f8a7a], stock: [0xffd98a], leaf: [0x5c9a3c, 0x7aaa46, 0x4a8440],
    signs: [['INK & PAPER', '#ffd98a'], ['QUIET, PLEASE', '#e8dcc0'], ['STRONG TEA', '#ffb45e'], ['NOTES COPIED', '#9fe8d8']], posters: ['#7a5a22', '#2f6a5a'],
  },
  ward: {
    seed: 10021, kit: {},
    surface: { grime: 0.2, brick: [1.6, 0.8], paving: 3.6, puddles: 0.1, gloss: 0.25, panel: [3.6, 2.4, 0.3] },
    air: { fogDay: 0xc2d4ee, fogNight: 0x243654, tint: 0.9, density: 1.35, sunDay: 0.85, hemiDay: 1.2, hemiNight: 1.55, exposure: 1.02, reflect: 0.5, sun: 0xdceaff, fill: 0xbcd4ff },
    pool: { lamp: 0x9cc0ff, shop: 0x9cc0ff, strength: 0.8, under: 12 },
    cloth: [0x8a8e98], metal: [0x8a8e98], stock: [0xdfe2ff], leaf: [0x5a7a70], signs: [], posters: ['#3a3a52'],
  },
  keelside: {
    seed: 11027, kit: {},
    surface: { grime: 0.7, brick: [1.1, 0.5], paving: 2, puddles: 0.45, plate: 0.6, panel: [3.6, 2.4, 0.5], moss: [0x3f6a68, 0.45] },
    air: { fogDay: 0x7d8cb4, fogNight: 0x1c2a4c, tint: 0.85, density: 1.1, sunDay: 1.05, hemiDay: 1.2, hemiNight: 2.1, exposure: 1.18, reflect: 0.5, sun: 0xffd0b0, fill: 0x98acdc },
    pool: { lamp: 0xffa04a, shop: 0xffb45e, strength: 1, under: 10 },
    cloth: [0xb05a3a, 0x3f6a64, 0xd9cfb4], metal: [0x8a4a3a], stock: [0xffb45e, 0x7ad8c0], leaf: [0x5a8440],
    signs: [['ROOMS IN CABIN C', '#ffb45e'], ['NET MENDING', '#7ad8c0'], ['SOUP DECK', '#ffd79a'], ['SALVAGE TRADED', '#ff8a6a']], posters: ['#7a3a2a'],
  },
};
