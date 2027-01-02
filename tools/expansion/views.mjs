// Ground, sky and camera choices for the kit pictures. Design review only:
// a world that uses a kit brings its own.
export const LOOKS = {
  watch: { ground: 0x7d8378, sky: 0xb4c3cb },
  refuge: { ground: 0x9a8f78, sky: 0xc9d0cc },
  lesson: { ground: 0x77805a, sky: 0xb9cfc6 },
  seat: { ground: 0x6a5f57, sky: 0xb3a596, sun: 0xffdcae },
  stair: { ground: 0x9a907c, sky: 0xbccbd2 }, drybed: { ground: 0xc2a67c, sky: 0xd6c9ab, sun: 0xfff0d2 },
  gallery: { ground: 0x7e8c66, sky: 0xbccbd6 }, yard: { ground: 0x8a6a55, sky: 0xbfa890, sun: 0xffe2b8 },
  loom: { ground: 0x7a7d78, sky: 0xaab6c2 }, lull: { ground: 0x8c9490, sky: 0xb7c4c6, fog: 300 },
  berth: { ground: 0x1c232c, sky: 0x2a3440, sun: 0xfff3e0 }, convoy: { ground: 0x1c232c, sky: 0x2a3440, sun: 0xfff3e0 },
  roost: { ground: 0x8b8478, sky: 0xaebfcc, sun: 0xffe7c4 },
  orbit: { ground: null, sky: 0x101823, sun: 0xfff3e0, fill: 1.5, fog: 2000 }, // open space: no ground plane, no haze
  lagoon: { ground: 0x7f9a90, sky: 0xbfd6da }, rootfold: { ground: 0x6c6c4e, sky: 0xa9b6a6, fog: 220 },
};
// Eye x, y, z then target x, y, z.
export const VIEWS = {
  'night-watch-base': [[34, 16, 40, -4, 2, -4], [-20, 2.6, 24, -20, 3, -10]],
  'tidy-camp': [[-10, 9, 44, 2, 2, -4], [-11, 1.8, -3, 20, 2, -4]],
  'open-school': [[20, 14, 36, 0, 2, -10], [0, 2, 12, 0, 3, -30]],
  'last-seat': [[6, 5, 60, 0, 6, 20], [0, 2.4, 7, 0, 5, -20]],
  'vertical-capital': [[38, 22, 66, -2, 12, -16], [0, 2, 33, 0, 3.2, 12]],
  'salt-town': [[26, 15, 46, -2, 2, -4], [3, 2, 23, -3, 3, -10]],
  'canal-court': [[30, 15, 44, -4, 3, -6], [9, 2, 16, -4, 4.5, -12]],
  'longwick-hollow': [[24, 13, 42, -2, 4, -6], [1, 2, 20, -4, 5, -12]],
  'great-house': [[-20, 12, 42, 5, 4, -4], [0, 2, -10, 0, 2.6, -34]],
  'ship-yard': [[6, 14, 46, 2, 4, -10], [0, 2.2, 14, 0, 3.6, -14]],
  'loom-command': [[10, 13, 44, -2, 4, -10], [0, 2, -12, 0, 2, -26]],
  'long-berth': [[58, 34, 62, 2, -2, 0], [-3.6, 2.1, -4.6, 3.2, 1.9, -17]],
  'moored-city': [[34, 30, 58, 0, 4, -4], [-.6, 9.7, 24, -1, 9.4, -10]],
  'lived-in-towers': [[-34, 15, 34, -1, 8, -6], [-4.6, 13.8, -11, 3, 12.6, -15], [-11.6, 2.1, -19.6, -6.5, 1.2, -18.6], [-11.4, 10.1, -8.2, -6.4, 9, -9.3], [-13.4, 6, -8, -7.2, 5.1, -9.2], [13, 9.9, 5.5, 14, 9.4, -8]],
  'sorted-shore': [[22, 13, 44, -1, 3, -4], [-9, 2, 27, -14, 1.2, 8]],
};
