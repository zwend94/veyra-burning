// Regional recipes for natural-kit.js. Data only: each habitat names the families it grows and how each looks.
// A habitat is a look, not a place: where things stand stays with the world that places them.
// Colours are ramps (dark to light) so one recipe reads in shade and in sun without textures.
export const HABITATS = {
  // Kharuun: rose, rust and ochre sandstone, thorn and salt scrub, grey-olive trees bent by wind.
  kharuun: {
    id: 'kharuun',
    lod: { tree: [34, 85, 170, 360], shrub: [20, 50, 110, 230], plant: [14, 34, 76, 150], rock: [30, 80, 170, 380], formation: [70, 190, 420, 900], cover: [9, 22, 50, 100] },
    tree: {
      ashwood: { kind: 'tree', size: [.8, 1.25], trunk: { h: [3.2, 5], r: .17, lean: .32, taper: .6, sides: 6, bark: [0x3c2a20, 0x6a5240, 0x8a6e54], grain: .12 }, crown: { kind: 'umbrella', lobes: 6, spread: 2.1, lobe: 1.5, h: 1, leaf: [0x5a6a3a, 0x7d8a4c, 0xa6a468], rough: .3 }, branches: 4, branchLen: 1.1 },
      emberthorn: { kind: 'tree', size: [.7, 1.1], trunk: { h: [2.2, 3.4], r: .13, lean: .5, taper: .5, sides: 5, bark: [0x2e1e18, 0x5a3c2c], grain: .15 }, crown: { kind: 'lobes', lobes: 4, spread: 1.2, lobe: .95, h: 1, leaf: [0x6a4a2a, 0x9a6a38, 0xc4985a], rough: .4 }, branches: 5 },
      // The Wells and the green districts: kept date palms and a watered shade tree, both dusted by the desert.
      datepalm: { kind: 'tree', size: [.9, 1.2], trunk: { h: [5.6, 7.4], r: .24, lean: .16, taper: .35, sides: 7, bark: [0x4a3524, 0x76583a, 0x9a7a52], grain: .16 }, crown: { kind: 'fronds', fronds: 14, len: 3.3, width: .78, pinnate: 12, droop: 1, leaf: [0x4a5a2c, 0x74833c, 0xa8a862] } },
      courtolive: { kind: 'tree', size: [.9, 1.2], trunk: { h: [3, 4], r: .24, lean: .2, taper: .55, sides: 6, bark: [0x4a3626, 0x6e543c, 0x8c7054], grain: .16 }, crown: { kind: 'lobes', lobes: 6, spread: 1.85, lobe: 1.35, h: 1.9, leaf: [0x46552c, 0x6b7c42, 0x9aa668], rough: .3 }, branches: 5 },
    },
    shrub: {
      saltbush: { kind: 'round', size: [.7, 1.2], r: 1.0, lobes: 4, squat: .62, leaf: [0x5d6a4e, 0x8b9a78, 0xb7bf9c], rough: .3 },
      thorn: { kind: 'thorn', size: [.8, 1.3], h: 1.0, stems: 22, leaf: [0x5a3c24, 0x8a6638, 0xc2a060] },
    },
    plant: {
      spearleaf: { kind: 'rosette', size: [.7, 1.2], h: 1.1, blades: 11, width: .13, leaf: [0x4a5a3a, 0x7a8f58, 0xb2b27a] },
      driedreed: { kind: 'reed', size: [.8, 1.3], h: 1.5, blades: 8, width: .05, spread: .3, leaf: [0x6a5430, 0xa08850, 0xd0b878] },
    },
    rock: {
      sandstone: { kind: 'rock', size: [.7, 1.3], squash: .68, rough: .26, strata: 6, cluster: 2, detail: 2, tone: [0x6e3f33, 0xa35a42, 0xc6845c, 0xdca878] },
      scanRidge: { kind: 'rock', scan: 'rock_07', size: [.9, 1.5], grade: .5, tone: [0x6e3f33, 0xa35a42, 0xc6845c, 0xdca878] },
      scanTumble: { kind: 'rock', scan: 'rock_09', size: [.8, 1.3], grade: .5, tone: [0x6e3f33, 0xa35a42, 0xc6845c, 0xdca878] },
      scanBoulders: { kind: 'rock', scan: 'namaqualand_boulders_01', size: [1.2, 2.2], grade: .5, tone: [0x70453a, 0xa65f45, 0xc98a62, 0xdfae80] },
      caprock: { kind: 'rock', size: [.9, 1.4], squash: .85, rough: .22, strata: 5, detail: 2, tone: [0x7a4838, 0xb06a48, 0xd08c62], cap: [0xc9a56a, 0xe6cb94] },
    },
    formation: {
      hoodoo: { kind: 'spire', size: [.8, 1.3], h: 8, r: 2.1, tiers: 5, sides: 8, tone: [0x70413a, 0xb0654a, 0xd8946a] },
      ledge: { kind: 'terrace', size: [.8, 1.3], h: 5, r: 4.2, tiers: 4, sides: 9, stretch: 1.3, tone: [0x74443a, 0xb46c4c, 0xdca070] },
    },
    cover: {
      drygrass: { kind: 'tuft', size: [.8, 1.3], h: .55, blades: 20, width: .045, leaf: [0x7a6030, 0xb99a58, 0xe0cb8c] },
      gravel: { kind: 'pebbles', size: [.8, 1.4], n: 11, tone: [0x7a5242, 0xb88868, 0xd8b898] },
    },
  },
  // Chandra: violet slate and basalt, ink-dark canopies, pale weathered stone, mossy ground.
  chandra: {
    id: 'chandra',
    lod: { tree: [32, 80, 165, 380], shrub: [20, 50, 105, 230], plant: [13, 32, 72, 150], rock: [28, 75, 165, 380], formation: [70, 190, 420, 900], cover: [9, 22, 50, 100] },
    tree: {
      inkspire: { kind: 'tree', size: [.8, 1.3], trunk: { h: [4, 6.5], r: .19, lean: .05, taper: .7, sides: 5, bark: [0x262a38, 0x3e4254], grain: .1 }, crown: { kind: 'layers', layers: 6, spread: 3.3, h: 8.5, start: .22, sides: 8, leaf: [0x241f38, 0x363052, 0x4a4468] } },
      shadecrown: { kind: 'tree', size: [.8, 1.25], trunk: { h: [3.8, 5.8], r: .22, lean: .12, taper: .6, sides: 6, bark: [0x2e2a36, 0x4c4658, 0x6a5c7c], grain: .12 }, crown: { kind: 'lobes', lobes: 6, spread: 2.2, lobe: 1.55, h: 2.2, leaf: [0x2c2740, 0x453c64, 0x6b6190], rough: .28 }, branches: 4, underlay: [{ n: 4, d: 1.9, y: 3.6, r: 1.1, color: 0x383250 }] },
      // A brighter lake-edge ecotype: overlapping, staggered needle layers
      // read against violet terrain even under the Low-tier morning light.
      lakepine: { kind: 'tree', size: [.9, 1.15], trunk: { h: [4, 5.8], r: .19, lean: .05, taper: .7, sides: 5, bark: [0x655666, 0x938478], grain: .1 }, crown: { kind: 'layers', layers: 8, spread: 3.1, h: 8.2, start: .22, sides: 10, leaf: [0x608d79, 0x95b29d, 0xb2a4c9] } },
      // Cultivated shadecrown saplings keep foliage above the tiny civic
      // planters and retain a shorter, rounder profile than the wild species.
      courtshade: { kind: 'tree', size: [.95, 1.08], trunk: { h: [2.5, 2.8], r: .15, lean: .06, taper: .55, sides: 6, bark: [0x41373d, 0x62534e, 0x786b60], grain: .12 }, crown: { kind: 'lobes', lobes: 5, spread: .84, lobe: .68, h: .85, leaf: [0x394b4b, 0x526c5c, 0x818c6e], rough: .23 }, branches: 3 },
      // Sevenbridge: street blossom, a violet hill conifer, and the glasswood whose crown carries cold light.
      streetbloom: { kind: 'tree', size: [.95, 1.15], trunk: { h: [3, 3.6], r: .2, lean: .1, taper: .6, sides: 6, bark: [0x3a303e, 0x54465a, 0x74647a], grain: .1 }, crown: { kind: 'lobes', lobes: 6, spread: 1.55, lobe: 1.25, h: 1.9, leaf: [0xa9788e, 0xe0b4c0, 0xf6e2e2], rough: .26 }, branches: 4 },
      streetleaf: { kind: 'tree', size: [.95, 1.15], trunk: { h: [3, 3.6], r: .2, lean: .1, taper: .6, sides: 6, bark: [0x3a303e, 0x54465a, 0x74647a], grain: .1 }, crown: { kind: 'lobes', lobes: 6, spread: 1.55, lobe: 1.25, h: 1.9, leaf: [0x41594a, 0x6c8a6a, 0xa2b78e], rough: .26 }, branches: 4 },
      hillspire: { kind: 'tree', size: [.9, 1.2], trunk: { h: [3, 4], r: .2, lean: .05, taper: .6, sides: 5, bark: [0x332a3e, 0x4c4058], grain: .1 }, crown: { kind: 'layers', layers: 7, spread: 2.5, h: 8.4, start: .2, sides: 9, leaf: [0x3c3150, 0x5b4a73, 0x8a78a2] } },
      glasswood: { kind: 'tree', size: [.9, 1.2], trunk: { h: [5.4, 6.8], r: .26, lean: .1, taper: .55, sides: 6, bark: [0x3c3350, 0x574a6b, 0x7c6e92], grain: .1 }, crown: { kind: 'umbrella', lobes: 7, spread: 2.1, lobe: 1.3, h: 1.6, leaf: [0x3a7d98, 0x6cb8d0, 0xb8ecf6], rough: .22 }, branches: 5 },
    },
    shrub: {
      streetrose: { kind: 'round', size: [.9, 1.1], r: .75, lobes: 4, squat: .72, leaf: [0x4a5f52, 0x6c8a6a, 0xa2b78e], bloom: { n: 12, color: 0xe7c5cb } },
      streetbox: { kind: 'round', size: [.9, 1.1], r: .75, lobes: 4, squat: .72, leaf: [0x41594a, 0x66846a, 0x98ae88] },
      ashfern: { kind: 'round', size: [.7, 1.2], r: .95, lobes: 5, squat: .55, leaf: [0x2e2a46, 0x4f4872, 0x7a72a4], rough: .34 },
      lanternberry: { kind: 'round', size: [.7, 1.1], r: .85, lobes: 4, squat: .7, leaf: [0x33304a, 0x544c78, 0x7e76a8], bloom: { n: 7, color: 0xe6d5a4 } },
    },
    plant: {
      // Kept orchard beds use actual upright leaves and pale bloom heads,
      // rather than the rounded wild scrub common to the northern woodland.
      orchardfrond: { kind: 'rosette', size: [.8, 1.0], h: 1.2, blades: 15, width: .25, leaf: [0x698e82, 0x96b39c, 0xc3d4b3] },
      orchardbloom: { kind: 'flower', size: [.85, 1.05], h: 1.0, stems: 9, bloom: 0xe9c2da, leaf: [0x6b8b80, 0x9bbca6] },
      ribbonreed: { kind: 'reed', size: [.8, 1.3], h: 1.4, blades: 9, width: .07, spread: .25, leaf: [0x312c4a, 0x5b5486, 0x938bbe] },
      slatefrond: { kind: 'rosette', size: [.7, 1.2], h: .95, blades: 10, width: .16, leaf: [0x2a2640, 0x4a4470, 0x6e6a9c] },
    },
    rock: {
      slate: { kind: 'rock', size: [.7, 1.3], squash: .6, rough: .2, strata: 7, cluster: 2, detail: 1, tone: [0x2a2c3a, 0x4a4a60, 0x6e6a84, 0x9a90b0] },
      moonA: { kind: 'rock', scan: 'moon_rock_01', size: [.8, 1.4], grade: .7, tone: [0x2a2c3a, 0x4a4a60, 0x6e6a84, 0x9a90b0] },
      moonB: { kind: 'rock', scan: 'moon_rock_03', size: [.8, 1.4], grade: .7, tone: [0x2a2c3a, 0x4a4a60, 0x6e6a84, 0x9a90b0] },
      moonC: { kind: 'rock', scan: 'moon_rock_05', size: [.8, 1.4], grade: .7, tone: [0x2a2c3a, 0x4a4a60, 0x6e6a84, 0x9a90b0] },
      paleboulder: { kind: 'rock', size: [.8, 1.3], squash: .75, rough: .24, strata: 4, detail: 2, tone: [0x7c7088, 0xa89aaa, 0xd0c0cc] },
    },
    formation: {
      shadowspire: { kind: 'spire', size: [.8, 1.3], h: 9, r: 1.9, tiers: 5, sides: 6, tone: [0x2c2a3c, 0x504e68, 0x7a7494] },
      basaltcolumns: { kind: 'column', size: [.8, 1.3], h: 4.6, r: .75, cols: 8, tone: [0x2f323f, 0x4c4f60, 0x717488] },
    },
    cover: {
      moss: { kind: 'moss', size: [.8, 1.4], n: 6, leaf: [0x46425c, 0x686684, 0x9a93ae] },
      violetgrass: { kind: 'tuft', size: [.8, 1.3], h: .5, blades: 22, width: .04, leaf: [0x4a4268, 0x776ba0, 0xaea2cc] },
    },
  },
  // Veyra's streets: planes pollarded by hand, a hardy thorn in blossom, clipped box and whatever somebody waters on the way home.
  veyra: {
    id: 'veyra',
    lod: { tree: [22, 52, 110, 260], shrub: [14, 34, 76, 150], plant: [10, 26, 56, 110], rock: [20, 50, 100, 200], formation: [40, 90, 180, 300], cover: [8, 18, 36, 70] },
    tree: {
      plane: { kind: 'tree', size: [.9, 1.15], trunk: { h: [2.3, 2.9], r: .17, lean: .05, taper: .68, sides: 6, bark: [0x5c5342, 0x7d7460, 0xa29a82], grain: .16 }, crown: { kind: 'lobes', lobes: 6, spread: 1.15, lobe: 1.05, h: 1.5, leaf: [0x2c4a2e, 0x44693a, 0x77974f], rough: .28 }, branches: 4 },
      thorn: { kind: 'tree', size: [.85, 1.1], trunk: { h: [1.9, 2.4], r: .13, lean: .12, taper: .6, sides: 5, bark: [0x3f3128, 0x5e4a3a], grain: .12 }, crown: { kind: 'lobes', lobes: 5, spread: .95, lobe: .85, h: 1.1, leaf: [0x6a3a4c, 0xa8657a, 0xe3b3ae], rough: .28 }, branches: 4 },
      fir: { kind: 'tree', size: [.85, 1.1], trunk: { h: [1.1, 1.5], r: .13, lean: .03, taper: .55, sides: 5, bark: [0x3a2c22, 0x584433], grain: .1 }, crown: { kind: 'column', steps: 5, spread: .85, h: 4, sides: 7, leaf: [0x1d3a32, 0x2c5244, 0x4f7a62] } },
    },
    shrub: {
      box: { kind: 'hedge', size: [.95, 1.1], w: 1.25, h: .62, leaf: [0x24432c, 0x355c34, 0x557d44] },
      pot: { kind: 'round', size: [.8, 1.1], r: .48, lobes: 3, squat: .95, leafy: 40, leaf: [0x2c4f34, 0x47703f, 0x7a9a54] },
    },
    plant: {
      geranium: { kind: 'flower', size: [.8, 1.1], h: .42, stems: 7, bloom: 0xd9573f, leaf: [0x2f5232, 0x4f7a44] },
      paperbell: { kind: 'flower', size: [.8, 1.1], h: .5, stems: 6, bloom: 0xd8c8f0, leaf: [0x35563a, 0x5c8450] },
      marigold: { kind: 'flower', size: [.8, 1.1], h: .44, stems: 7, bloom: 0xe2a63c, leaf: [0x2f5232, 0x547c40] },
    },
    rock: { rubble: { kind: 'rock', size: [.5, .9], squash: .7, rough: .16, strata: 0, cluster: 2, detail: 2, tone: [0x55524d, 0x77736b, 0x98938a] },
      brickheap: { kind: 'rock', size: [.5, .8], squash: .55, rough: .2, strata: 3, cluster: 3, detail: 2, tone: [0x5d3f33, 0x85594a, 0xa57a64] } },
    formation: { heap: { kind: 'terrace', size: [.6, 1], h: 2, r: 2.2, tiers: 3, sides: 8, stretch: 1.2, tone: [0x55524d, 0x77736b, 0x98938a] },
      footings: { kind: 'column', size: [.6, 1], h: 2.4, r: .5, cols: 5, tone: [0x4f4c48, 0x716d66, 0x938e85] } },
    cover: { verge: { kind: 'tuft', size: [.7, 1.1], h: .26, blades: 14, width: .035, leaf: [0x35562f, 0x54783f, 0x86a25a] },
      wallmoss: { kind: 'moss', size: [.6, 1.1], n: 5, leaf: [0x33502f, 0x4f7040, 0x7d9a58] } },
  },
  // Habes: a kept garden world. Cypress and broad crowns, flowering trees, palms, clipped hedges, water-worn stone.
  habes: {
    id: 'habes',
    lod: { tree: [36, 90, 180, 400], shrub: [20, 50, 110, 240], plant: [14, 34, 76, 150], rock: [30, 80, 170, 380], formation: [70, 190, 420, 900], cover: [9, 22, 50, 100] },
    tree: {
      cypress: { kind: 'tree', size: [.85, 1.2], trunk: { h: [1.2, 1.6], r: .2, lean: .02, taper: .5, sides: 5, bark: [0x4e3a2c, 0x6e5038] }, crown: { kind: 'column', steps: 5, spread: 1.15, h: 9, sides: 7, leaf: [0x1c3a22, 0x2a4e2e, 0x437048] } },
      broad: { kind: 'tree', size: [.9, 1.25], trunk: { h: [3.4, 4.6], r: .26, lean: .06, taper: .62, sides: 6, bark: [0x4a3626, 0x6e5038, 0x8a6c4c], grain: .1 }, crown: { kind: 'lobes', lobes: 6, spread: 2.1, lobe: 1.65, h: 2.2, leaf: [0x2b5230, 0x3f6b3a, 0x6a9a4e], rough: .24 }, branches: 4 },
      blossom: { kind: 'tree', size: [.8, 1.15], trunk: { h: [2.8, 3.8], r: .2, lean: .14, taper: .6, sides: 6, bark: [0x4a362a, 0x6e5240], grain: .1 }, crown: { kind: 'lobes', lobes: 6, spread: 1.9, lobe: 1.45, h: 1.8, leaf: [0x6a4c88, 0xb98ad0, 0xe6b9c8], rough: .26 }, branches: 4 },
      palm: { kind: 'tree', size: [.85, 1.2], trunk: { h: [5.5, 7.5], r: .18, lean: .22, taper: .45, sides: 6, bark: [0x6a5638, 0x8a7354, 0xa89070], grain: .08 }, crown: { kind: 'fronds', fronds: 12, len: 3.1, width: .8, pinnate: 12, droop: .95, leaf: [0x2f5c32, 0x4c7a3a, 0x79a650] } },
      pine: { kind: 'tree', size: [.9, 1.2], trunk: { h: [3.2, 4.2], r: .24, lean: .04, taper: .55, sides: 6, bark: [0x3c2c20, 0x5c4532], grain: .1 }, crown: { kind: 'layers', layers: 8, spread: 2.7, h: 9, start: .18, sides: 10, leaf: [0x1c3626, 0x2e5238, 0x557a52] } },
      orchard: { kind: 'tree', size: [.9, 1.1], trunk: { h: [1.7, 2.2], r: .16, lean: .16, taper: .55, sides: 6, bark: [0x4a3626, 0x6e5038], grain: .12 }, crown: { kind: 'lobes', lobes: 5, spread: 1.1, lobe: .95, h: 1.1, leaf: [0x3f6230, 0x5d8a3e, 0x92b45c], rough: .26 }, branches: 4 },
      // Corrowmere: an oak and a fir shorn by the west wind.
      windoak: { kind: 'tree', size: [.9, 1.15], trunk: { h: [2.8, 3.6], r: .26, lean: .42, taper: .6, sides: 6, bark: [0x3e3024, 0x5d4a37, 0x7a6650], grain: .14 }, crown: { kind: 'lobes', lobes: 7, spread: 1.9, lobe: 1.25, h: 1.5, leaf: [0x2f4626, 0x4c6a34, 0x7c9450], rough: .3 }, branches: 5 },
      windfir: { kind: 'tree', size: [.9, 1.15], trunk: { h: [2.4, 3], r: .2, lean: .2, taper: .55, sides: 5, bark: [0x3a2c20, 0x5d4a37], grain: .1 }, crown: { kind: 'layers', layers: 6, spread: 2.2, h: 7.4, start: .2, sides: 9, leaf: [0x1e3426, 0x2f4a37, 0x54705a] } },
    },
    shrub: {
      boxwood: { kind: 'hedge', size: [.9, 1.2], w: 1.5, h: 1.1, leaf: [0x1f4128, 0x2b5230, 0x3f6b3a] },
      flowering: { kind: 'round', size: [.7, 1.1], r: .85, lobes: 4, squat: .75, leaf: [0x2b5230, 0x3f6b3a, 0x5f8a48], bloom: { n: 9, color: 0xe6b9c8 } },
      // Corrowmere: moor heather, and a wired row of vines in fruit.
      heather: { kind: 'round', size: [.8, 1.2], r: .7, lobes: 4, squat: .55, leafy: 40, leaf: [0x3c2f2a, 0x5f4054, 0x93627f] },
      vinerow: { kind: 'vines', size: [.95, 1.1], w: 2.6, h: 1.3, leaf: [0x2f4a22, 0x4f6f34, 0x86a04c], post: 0x6b5038, fruit: 0x4a2a4c },
      topiary: { kind: 'round', size: [1, 1], r: 1.25, lobes: 1, squat: 1.3, rough: .06, leafy: 90, leaf: [0x1f4128, 0x2f5231, 0x4d7444] },
    },
    plant: {
      lily: { kind: 'flower', size: [.8, 1.2], h: .9, stems: 6, bloom: 0xf1e6d2, leaf: [0x2b5a3a, 0x4c8a54] },
      marigold: { kind: 'flower', size: [.8, 1.2], h: .6, stems: 7, bloom: 0xd8b44e, leaf: [0x2b5230, 0x4a7c46] },
      irisbed: { kind: 'flower', size: [.8, 1.2], h: .75, stems: 7, bloom: 0x8a6fb8, leaf: [0x2b5230, 0x4a7c46] },
      rosebed: { kind: 'flower', size: [.9, 1.15], h: .62, stems: 9, bloom: 0xcf6f86, leaf: [0x2b4a2c, 0x4a7040] },
      skyflax: { kind: 'flower', size: [.9, 1.15], h: .7, stems: 9, bloom: 0x8fb6d8, leaf: [0x35563a, 0x5c8450] },
    },
    rock: {
      rivered: { kind: 'rock', size: [.7, 1.3], squash: .62, rough: .12, strata: 0, cluster: 2, detail: 2, tone: [0x6d6b63, 0x8a8478, 0xa8a294] },
      stoneScan: { kind: 'rock', scan: 'stone_01', size: [.8, 1.3], grade: .85, tone: [0x5c5a52, 0x8a8478, 0xa8a294] },
      mossStones: { kind: 'rock', scan: 'rock_moss_set_02', size: [1, 1.7], grade: .25, tone: [0x4e5a54, 0x7a847a, 0xa6b0a0] },
      jadestained: { kind: 'rock', size: [.8, 1.3], squash: .7, rough: .16, strata: 3, detail: 2, tone: [0x4e5a54, 0x7a847a, 0xa6b0a0] },
    },
    formation: {
      terrace: { kind: 'terrace', size: [.8, 1.25], h: 4.5, r: 4.4, tiers: 4, sides: 10, stretch: 1.25, tone: [0x6d6b63, 0x9a9486, 0xc2bba8] },
      pillarrock: { kind: 'column', size: [.8, 1.25], h: 4.2, r: .8, cols: 6, tone: [0x6a685f, 0x8d897b, 0xb2ad9c] },
    },
    cover: {
      lawn: { kind: 'tuft', size: [.8, 1.3], h: .38, blades: 16, width: .04, leaf: [0x2f5a32, 0x4f7a4a, 0x7ea860] },
      clover: { kind: 'moss', size: [.8, 1.3], n: 5, leaf: [0x2f5a32, 0x4c8450, 0x7bb06a] },
      pasture: { kind: 'tuft', size: [.8, 1.35], h: .36, blades: 20, width: .045, leaf: [0x4f7f34, 0x74a548, 0xa8c868] },
    },
  },
  // Elyndra: an ocean world. Salt-glossed blue-green crowns on stilted trunks, sword ferns, tide grass, pale reef stone.
  elyndra: {
    id: 'elyndra',
    lod: { tree: [34, 85, 175, 420], shrub: [20, 50, 110, 240], plant: [14, 34, 76, 150], rock: [30, 80, 170, 380], formation: [70, 190, 420, 900], cover: [9, 22, 50, 100] },
    tree: {
      tidecrown: { kind: 'tree', size: [.9, 1.2], trunk: { h: [4.4, 6], r: .3, lean: .18, taper: .6, sides: 7, bark: [0x45362c, 0x6a5546, 0x917c66], grain: .14 }, crown: { kind: 'umbrella', lobes: 8, spread: 2.5, lobe: 1.35, h: 1.4, leaf: [0x1f5546, 0x3c8264, 0x86bf8c], rough: .28 }, branches: 5, branchLen: .9 },
      saltpalm: { kind: 'tree', size: [.9, 1.2], trunk: { h: [4.8, 6.4], r: .22, lean: .2, taper: .4, sides: 6, bark: [0x54453a, 0x80705c, 0xa89a80], grain: .12 }, crown: { kind: 'fronds', fronds: 13, len: 3, width: .85, pinnate: 11, droop: .9, leaf: [0x1e5c4c, 0x34806a, 0x7cc0a0] } },
    },
    shrub: {
      seagrape: { kind: 'round', size: [.8, 1.2], r: .95, lobes: 4, squat: .7, leaf: [0x24564a, 0x468468, 0x8ec096], rough: .3 },
      coralbush: { kind: 'round', size: [.7, 1], r: .8, lobes: 4, squat: .7, leaf: [0x2c5a50, 0x4f8a72, 0x8fbf9c], bloom: { n: 9, color: 0xf0a890 } },
    },
    plant: {
      swordfern: { kind: 'rosette', size: [.8, 1.25], h: 1, blades: 13, width: .15, leaf: [0x205446, 0x3f8666, 0x8cc890] },
      tidereed: { kind: 'reed', size: [.8, 1.3], h: 1.5, blades: 10, width: .06, spread: .28, leaf: [0x3a6a58, 0x6c9a7c, 0xbcd0a0] },
    },
    rock: {
      reefstone: { kind: 'rock', size: [.7, 1.3], squash: .6, rough: .22, strata: 4, cluster: 2, detail: 2, tone: [0x6a7a74, 0x9aa89c, 0xd0d2bc] },
      mossreef: { kind: 'rock', scan: 'rock_moss_set_02', size: [1, 1.7], grade: .45, tone: [0x3f5e56, 0x789286, 0xb4c0aa] },
    },
    formation: {
      reefstack: { kind: 'terrace', size: [.8, 1.25], h: 4.8, r: 3.8, tiers: 4, sides: 9, stretch: 1.3, tone: [0x5e7068, 0x94a294, 0xc8ccb4] },
      tidepillars: { kind: 'column', size: [.8, 1.25], h: 4.4, r: .8, cols: 6, tone: [0x5a6a66, 0x84948a, 0xb4beac] },
    },
    cover: {
      tidegrass: { kind: 'tuft', size: [.8, 1.3], h: .45, blades: 18, width: .045, leaf: [0x2c6a50, 0x58946c, 0xa8c890] },
      seamoss: { kind: 'moss', size: [.8, 1.3], n: 5, leaf: [0x2e6450, 0x4f8a6a, 0x8cb88c] },
    },
  },
};
export const habitat = id => HABITATS[id];
