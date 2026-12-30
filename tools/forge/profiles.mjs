// Regional design profiles: what a generator needs to know about a place. The
// five worlds follow docs/ART_BIBLE.md section 17; a new world adds one entry.
// Colours are sRGB hex. `cut` scales bevels: small reads machined, large reads
// cast or thrown.
const shared = { rubber: 0x191d1f, seam: 0x2c353a, steel: 0xa3adb2, iron: 0x68747b, glass: 0x35596a,
  warm: 0xffb45e, pale: 0xffe2ae, cool: 0x8edadd, port: 0xff5a48, starboard: 0x6fe39a, hazard: 0xd9a22e, sign: 0xffb45e };
const profile = own => Object.freeze({ ...shared, cut: 1, ...own });

export const PROFILES = Object.freeze({
  // Industrial layers, patched and working.
  veyra: profile({ hull: 0xcfc2a4, hullB: 0xb5a888, trim: 0x9c4f33, accent: 0x2b8781, second: 0xb27a3f, dark: 0x3d4a50, deck: 0x46545a, wood: 0x6d4a33, cloth: 0x7a3b36 }),
  // Copper, earth and repaired plate.
  kharuun: profile({ hull: 0xc79a68, hullB: 0xa97f54, trim: 0x7d4a2f, accent: 0x4f7f66, second: 0xd0a24a, dark: 0x3a2c25, deck: 0x5a4a3e, wood: 0x7b5236, cloth: 0xa85a32, cut: 1.3 }),
  // Pale weathered stone and marine enamel.
  elyndra: profile({ hull: 0xe2dccb, hullB: 0xc6cbbf, trim: 0x2f7f7c, accent: 0x3f9f8f, second: 0xb08a4a, dark: 0x24343a, deck: 0x54666a, wood: 0x8a6a48, cloth: 0x2f6f74, cut: 1.5 }),
  // Pale civic ceramic with bronze.
  chandra: profile({ hull: 0xe6e1da, hullB: 0xcfc6c4, trim: 0x8a6f52, accent: 0x7f7aa8, second: 0xb79257, dark: 0x3a3942, deck: 0x6a6870, wood: 0x7a5f4a, cloth: 0x6f6a96, cut: 1.2 }),
  // Ivory, jade, brass and indigo.
  habes: profile({ hull: 0xe9dfc8, hullB: 0xd2c4a4, trim: 0xb08a3c, accent: 0x3f7f66, second: 0xc8a04c, dark: 0x2a2c4a, deck: 0x55506a, wood: 0x64402c, cloth: 0x38407a, cut: 1.2 }),
  // Zenith's upper city: dark violet structure, pale edges, cold light.
  zenith: profile({ hull: 0x3a3c56, hullB: 0x2c2e45, trim: 0x8e8ea6, accent: 0x6d537e, second: 0xc79a6c, dark: 0x1e1f30, deck: 0x4a4b60, wood: 0x6a4a44, cloth: 0x4d3468, pale: 0xe3dce3, warm: 0xffc890, cool: 0x62e2f0, sign: 0xb66cff, glass: 0x25465a }),
});
