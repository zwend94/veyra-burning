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
    signs: [
      ['GREASE & GASKET', '#ffb45e'], ['HOT BROTH', '#ff7a4a'], ['RIVET ROW', '#ffd79a'], ['SECOND-HAND HELMS', '#58e0d8'],
      ['BRASS KETTLE', '#ffb02e'], ['NIGHT BUNKS', '#9fd0ff'], ['STITCH & PATCH', '#ff7a8a'], ['CELLS CHARGED', '#59d8ff'],
      ['KEYS CUT', '#e8dcc0'], ['HULL SEALANT', '#ff9a3a'], ['LANTERN OIL', '#ffd36b'], ['PELL FREIGHT', '#e8dcc0'],
      ['SALTROOT BY THE CRATE', '#a6e86a'], ['DOCK BOOTS', '#ffb45e'], ['PAWN & LOAN', '#ff6a5a'], ['STEAM WASH', '#8ff2ea'],
    ],
    posters: ['#8a3a2a', '#2b4a52', '#7a5a22', '#3a2a4a'],
  },
};
