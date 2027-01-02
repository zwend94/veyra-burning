// One look per expansion family: what the recipes bake into vertex colour. sRGB
// hex, same fields as tools/forge/profiles.mjs. Violet stays the Dominion's and
// sick green the syndicate's (docs/ART_BIBLE.md section 2), so neither is used here.
const shared = { rubber: 0x191d1f, seam: 0x2c353a, steel: 0xa3adb2, iron: 0x68747b, glass: 0x35596a,
  warm: 0xffb45e, pale: 0xffe2ae, cool: 0x8edadd, port: 0xff5a48, starboard: 0x6fe39a, hazard: 0xd9a22e, sign: 0xffb45e };
const look = own => Object.freeze({ ...shared, cut: 1, ...own });

export const LOOKS = Object.freeze({
  // Night pilots: slate paint, cream panels, lamp amber.
  watch: look({ hull: 0x7d8c96, hullB: 0x5f6d78, trim: 0xd8cdb4, accent: 0xc98a35, second: 0x9a5a3a, dark: 0x2b353d, deck: 0x49545c, wood: 0x6d5340, cloth: 0x8a5a34 }),
  // Emptied ports and camps: canvas, tin and numbered white tags.
  refuge: look({ hull: 0xc9c0a8, hullB: 0xa9a48f, trim: 0x6f7f86, accent: 0x5a7f94, second: 0xb5774a, dark: 0x3c4348, deck: 0x6a655a, wood: 0x84664a, cloth: 0xb9a987, pale: 0xf3ead2 }),
  // Old schools: grey-gold stone, moss, rope and still water.
  lesson: look({ hull: 0xb3a588, hullB: 0x948a72, trim: 0x6f6a58, accent: 0x5f7a4a, second: 0x9a7a4c, dark: 0x3a3a32, deck: 0x857c67, wood: 0x6b4f38, cloth: 0x4f7a78, leaf: 0x55703a, leafB: 0x6f8748, moss: 0x8f9468, bark: 0x5d4b3a }),
  // The quarry seat: black basalt, rust veins, tallow light.
  seat: look({ hull: 0x4a4644, hullB: 0x383536, trim: 0x5f3e33, accent: 0x85583a, second: 0x6d6258, dark: 0x1f1d1f, deck: 0x55504c, wood: 0x4c382c, cloth: 0x7a3226, warm: 0xff9a4a }),
  // The one road: pale stone, bronze, verdigris and lit glass.
  stair: look({ hull: 0xcfc3aa, hullB: 0xa99c86, trim: 0x8a6b45, accent: 0xb0563c, second: 0x4f8580, dark: 0x36322e, deck: 0x938a78, wood: 0x6e4f38, cloth: 0x9c4a3c, leaf: 0x56713c, leafB: 0x718a4c }),
  // Towns on the sea floor: clay, bleached hull planks, faded marine paint.
  drybed: look({ hull: 0xcaa77e, hullB: 0xa88462, trim: 0x6d8f92, accent: 0xb25f38, second: 0x3f7078, dark: 0x3d332c, deck: 0xa48a68, wood: 0x80603f, cloth: 0xdcc796, leaf: 0x7d8450, leafB: 0x979a62 }),
  // Canal palaces: cream plaster, rose brick, green copper.
  lagoon: look({ hull: 0xe6dac2, hullB: 0xc59d86, trim: 0x5d8d84, accent: 0xc58a48, second: 0x3d7c88, dark: 0x3b3a3a, deck: 0xb7a990, wood: 0x76543a, cloth: 0xa8485a, leaf: 0x4f7340, leafB: 0x6e8f50 }),
  // Forest ruins: wet stone, dark bark, ochre fibre.
  rootfold: look({ hull: 0x8d877a, hullB: 0x6e695f, trim: 0xa07a4a, accent: 0x9a4d38, second: 0x5c7d78, dark: 0x2c2a26, deck: 0x6f6250, wood: 0x6b5240, cloth: 0xbd9452, leaf: 0x566b42, leafB: 0x78854f, moss: 0x77854f, bark: 0x59473a }),
  // Great houses: white plaster, gilt, midnight blue and garnet.
  gallery: look({ hull: 0xe6e0d3, hullB: 0xb9b0a0, trim: 0xb58a3e, accent: 0xa0323f, second: 0x2c4564, dark: 0x22242c, deck: 0x8f8778, wood: 0x5a3626, cloth: 0x8a2a3a, leaf: 0x4a6a3a, leafB: 0x658348 }),
  // Yards: red oxide, weathered steel, hazard ochre, furnace light.
  yard: look({ hull: 0x8f4a35, hullB: 0x6f6a66, trim: 0xb9b2a4, accent: 0xd0922c, second: 0x3f5a66, dark: 0x2a2826, deck: 0x6d5f54, wood: 0x6a4f3a, cloth: 0x9a8768, warm: 0xff9c48 }),
  // Woven cities: slate, undyed wool, indigo, one saffron thread.
  loom: look({ hull: 0x8b95a0, hullB: 0x5f6b78, trim: 0xd9a441, accent: 0xd9a441, second: 0x37496e, dark: 0x232a35, deck: 0x6b6f73, wood: 0x5b4b42, cloth: 0xd8d0bd, leaf: 0x66745c, leafB: 0x7f8a70 }),
  // Grown places: bone, coral and slate water. Nothing in it is built with a corner.
  lull: look({ hull: 0xd9cdb6, hullB: 0xb19f8a, trim: 0xb96e58, accent: 0xc98a6a, second: 0x4c6874, dark: 0x2f343a, deck: 0x8d8375, wood: 0x8a6f5a, cloth: 0xe6dcc8, warm: 0xffc890, leaf: 0x6f8a86, leafB: 0x8aa39c }),
  // Orbital docks: pale panel, graphite, harbour teal, amber where people wait.
  berth: look({ hull: 0xcfd2d0, hullB: 0x7f878c, trim: 0x4c555c, accent: 0xd2803a, second: 0x2f6a72, dark: 0x252a30, deck: 0x5d656b, wood: 0x6f5a48, cloth: 0x8c9aa0 }),
  // Lived-in towers: worn plaster, warm boards, brass; somebody has painted one wall.
  roost: look({ hull: 0xc4baa6, hullB: 0x8d8678, trim: 0x8a6d42, accent: 0xb4583a, second: 0x3f6f73, dark: 0x2c2a2b, deck: 0x8a8272, wood: 0x7d5a3c, cloth: 0xd9c9a2, leaf: 0x567a3e, leafB: 0x76964e }),
});
