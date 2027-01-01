// Ground, sky and camera choices for the kit pictures. Design review only:
// a world that uses a kit brings its own.
export const LOOKS = {
  watch: { ground: 0x7d8378, sky: 0xb4c3cb },
  refuge: { ground: 0x9a8f78, sky: 0xc9d0cc },
  lesson: { ground: 0x77805a, sky: 0xb9cfc6 },
  seat: { ground: 0x6a5f57, sky: 0xb3a596, sun: 0xffdcae },
  stair: { ground: 0x9a907c, sky: 0xbccbd2 }, drybed: { ground: 0xc2a67c, sky: 0xd6c9ab, sun: 0xfff0d2 },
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
};
